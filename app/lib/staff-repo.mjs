if (typeof window !== "undefined") throw new Error("Staff repository is server-only");

// Neon SQL-over-HTTPS keeps this single lookup usable in the Worker without a driver dependency.
export async function findStaffBySubject(subject) {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("staff_database_not_configured");

  const database = URL.parse(connectionString);
  // Local disposable PostgreSQL uses the same parameterized lookup as Neon.
  // This is a transport choice, not an identity bypass.
  if (database && ["postgres:", "postgresql:"].includes(database.protocol) &&
      ["localhost", "127.0.0.1", "[::1]"].includes(database.hostname)) {
    const { withDatabase } = await import("./db.mjs");
    return withDatabase(async db => {
      const { rows } = await db.query("SELECT id, auth_subject, role, active FROM academy.staff WHERE auth_subject = $1", [subject]);
      if (!rows.length) return null;
      if (rows.length !== 1) throw new Error("staff_lookup_response_invalid");
      const row = rows[0];
      return { id: row.id, subject: row.auth_subject, role: row.role, active: row.active === true };
    });
  }
  if (!database || !["postgres:", "postgresql:"].includes(database.protocol) ||
      !database.hostname.endsWith(".neon.tech")) {
    throw new Error("staff_database_url_invalid");
  }

  const suffix = database.hostname.slice(database.hostname.indexOf("."));
  let response;
  try {
    response = await fetch(`https://api${suffix}/sql`, {
    method: "POST",
    redirect: "manual",
    signal: AbortSignal.timeout(5000),
    headers: {
      "Content-Type": "application/json",
      "Neon-Connection-String": connectionString,
      "Neon-Raw-Text-Output": "true",
      "Neon-Array-Mode": "true",
    },
    body: JSON.stringify({
      query: "SELECT id, auth_subject, role, active FROM academy.staff WHERE auth_subject = $1",
      params: [subject],
    }),
    });
  } catch {
    throw new Error("staff_lookup_transport_failed");
  }
  if (!response.ok || response.redirected) throw new Error(`staff_lookup_http_${response.status}`);

  let rows;
  try { ({ rows } = await response.json()); } catch { throw new Error("staff_lookup_response_invalid"); }
  if (!Array.isArray(rows)) throw new Error("staff_lookup_response_invalid");
  if (rows.length === 0) return null;
  if (rows.length !== 1 || !Array.isArray(rows[0]) || rows[0].length !== 4) {
    throw new Error("staff_lookup_response_invalid");
  }

  const [id, authSubject, role, active] = rows[0];
  return { id, subject: authSubject, role, active: active === "t" };
}
