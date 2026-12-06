import pg from "pg";

export class DatabaseNotConfiguredError extends Error {
  code = "database_not_configured";

  constructor() {
    super("DATABASE_URL is required.");
  }
}

const inWorker = globalThis.navigator?.userAgent === "Cloudflare-Workers";
let pool;

export function getPool() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new DatabaseNotConfiguredError();
  if (pool) return pool;

  try {
    const url = new URL(connectionString);
    if (!["postgres:", "postgresql:"].includes(url.protocol) || !url.hostname || url.hostname.includes("%")) {
      throw new Error("Expected a PostgreSQL host.");
    }
    // Connection-string SSL options override pg's TLS object.
    for (const key of ["ssl", "sslmode", "sslcert", "sslkey", "sslrootcert", "uselibpqcompat", "sslnegotiation", "host"]) {
      url.searchParams.delete(key);
    }
    // Managed Postgres (Neon) requires TLS; a local test database has none. Forcing SSL
    // against localhost fails with "server does not support SSL connections", which is
    // what stopped the CI rendering gate before it could render a page.
    const isLocal = ["localhost", "127.0.0.1", "::1"].includes(url.hostname);

    const configuredPool = new pg.Pool({
      connectionString: url.toString(),
      ...(isLocal ? {} : {
        // pg verifies the certificate chain and the database hostname (verify-full).
        ssl: { rejectUnauthorized: true },
        sslnegotiation: "postgres",
      }),
      max: 3,
      connectionTimeoutMillis: 5000,
    });
    // Idle client failures are removed by the pool. Never log connection details.
    configuredPool.on("error", () => {});
    if (!inWorker) pool = configuredPool;
    return configuredPool;
  } catch {
    throw new Error("Invalid database configuration.");
  }
}

// Worker sockets belong to the request that opened them.
export async function withDatabase(work) {
  const db = getPool();
  try {
    return await work(db);
  } finally {
    if (inWorker) await db.end();
  }
}


// Single-statement operations use the same Neon HTTPS transport as staff auth.
// Interactive authoring transactions retain the existing PostgreSQL pool.
export async function queryDatabase(sql, values = []) {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new DatabaseNotConfiguredError();
  const url = URL.parse(connectionString);
  if (!url || !["postgres:", "postgresql:"].includes(url.protocol)) {
    throw new Error("Invalid database configuration.");
  }
  if (!url.hostname.endsWith(".neon.tech")) {
    return withDatabase(db => db.query(sql, values));
  }
  const suffix = url.hostname.slice(url.hostname.indexOf("."));
  const params = values.map(value => value == null ? null :
    typeof value === "object" ? JSON.stringify(value) : String(value));
  const response = await fetch(`https://api${suffix}/sql`, {
    method: "POST",
    redirect: "manual",
    signal: AbortSignal.timeout(10000),
    headers: {
      "Content-Type": "application/json",
      "Neon-Connection-String": connectionString,
      "Neon-Raw-Text-Output": "true",
      "Neon-Array-Mode": "true",
    },
    body: JSON.stringify({ query: sql, params }),
  });
  if (!response.ok || response.redirected) {
    // Never forward credentials through a redirect or disclose raw DB errors.
    let detail;
    if (response.status === 400) {
      try { detail = await response.json(); } catch {}
    }
    const error = new Error("Database query unavailable.");
    if (typeof detail?.code === "string" && /^[0-9A-Z]{5}$/.test(detail.code)) {
      error.code = detail.code;
      const known = ["Active staff required", "Independent reviewer required", "Syllabus mapping required",
        "Complete checklist required", "Revision not found", "Invalid transition", "Cannot publish stale revision",
        "Owner teacher and draft required"];
      if (detail.code === "P0001" && known.includes(detail.message)) error.message = detail.message;
    }
    throw error;
  }
  const result = await response.json();
  if (!Array.isArray(result.rows) || !Array.isArray(result.fields) ||
      result.fields.some(field => typeof field.name !== "string" || !Number.isInteger(field.dataTypeID))) {
    throw new Error("Invalid database query response.");
  }
  const fields = result.fields;
  const rows = result.rows.map(row => {
    if (!Array.isArray(row) || row.length !== fields.length ||
        row.some(value => value !== null && typeof value !== "string")) {
      throw new Error("Invalid database query row.");
    }
    return Object.fromEntries(fields.map((field, index) => [
      field.name, row[index] === null ? null : pg.types.getTypeParser(field.dataTypeID, "text")(row[index]),
    ]));
  });
  return { rows, rowCount: Number.isInteger(result.rowCount) ? result.rowCount : null };
}

export const queryableDatabase = { query: queryDatabase };
