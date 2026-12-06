if (typeof window !== "undefined") throw new Error("Staff repository is server-only");

// Neon SQL-over-HTTPS keeps this single lookup usable in the Worker without a driver dependency.
export async function findStaffBySubject(subject) {
  // `subject` may be one value or every form the identity could be stored under; the lookup is
  // a single query either way, so call counts stay honest.
  const candidates = (Array.isArray(subject) ? subject : [subject]).filter((v) => typeof v === "string" && v.length > 0);
  if (candidates.length === 0) return null;
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("Staff repository not configured");

  const database = URL.parse(connectionString);
  // Local disposable PostgreSQL uses the same parameterized lookup as Neon.
  // This is a transport choice, not an identity bypass.
  if (database && ["postgres:", "postgresql:"].includes(database.protocol) &&
      ["localhost", "127.0.0.1", "[::1]"].includes(database.hostname)) {
    const { withDatabase } = await import("./db.mjs");
    return withDatabase(async db => {
      const { rows } = await db.query("SELECT id, auth_subject, role, active FROM academy.staff WHERE auth_subject = ANY($1::text[])", [candidates]);
      if (!rows.length) return null;
      if (rows.length !== 1) throw new Error("Invalid staff lookup response");
      const row = rows[0];
      return { id: row.id, subject: row.auth_subject, role: row.role, active: row.active === true };
    });
  }
  if (!database || !["postgres:", "postgresql:"].includes(database.protocol) ||
      !database.hostname.endsWith(".neon.tech")) {
    throw new Error("Staff repository requires a Neon connection string");
  }

  const suffix = database.hostname.slice(database.hostname.indexOf("."));
  const response = await fetch(`https://api${suffix}/sql`, {
    method: "POST",
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(5000),
    headers: {
      "Content-Type": "application/json",
      "Neon-Connection-String": connectionString,
      "Neon-Raw-Text-Output": "true",
      "Neon-Array-Mode": "true",
    },
    body: JSON.stringify({
      query: "SELECT id, auth_subject, role, active FROM academy.staff WHERE auth_subject = ANY($1::text[])",
      params: [candidates],
    }),
  });
  if (!response.ok) throw new Error("Staff lookup unavailable");

  const { rows } = await response.json();
  if (!Array.isArray(rows)) throw new Error("Invalid staff lookup response");
  if (rows.length === 0) return null;
  if (rows.length !== 1 || !Array.isArray(rows[0]) || rows[0].length !== 4) {
    throw new Error("Invalid staff lookup response");
  }

  const [id, authSubject, role, active] = rows[0];
  return { id, subject: authSubject, role, active: active === "t" };
}
