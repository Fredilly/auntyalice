if (typeof window !== "undefined") throw new Error("Staff identity is server-only");

const devSubject = process.env.STAFF_DEV_IDENTITY;
if (process.env.NODE_ENV === "production" && devSubject !== undefined) {
  throw new Error("STAFF_DEV_IDENTITY is forbidden in production");
}
export const staffDevIdentityEnabled = process.env.NODE_ENV !== "production" && Boolean(devSubject?.trim());

const jwksTtlMs = 5 * 60 * 1000;
const jwksFetchTimeoutMs = 5000;
const encoder = new TextEncoder();
const decoder = new TextDecoder("utf-8", { fatal: true });
const rsaAlgorithm = "RSASSA-PKCS1-v1_5";
let jwksCache;

function decode(segment) {
  return Uint8Array.from(atob(segment.replaceAll("-", "+").replaceAll("_", "/")), char => char.charCodeAt(0));
}

class AccessKeysError extends Error {
  constructor(code) {
    super(code);
    this.code = code;
  }
}

async function fetchKeys(issuer) {
  let response;
  try {
    // Do not rely on runtime-specific fetch cache or redirect-error options.
    // Manual redirect handling refuses every redirect without following it.
    response = await fetch(`${issuer}/cdn-cgi/access/certs`, {
      headers: { Accept: "application/json", "Cache-Control": "no-cache" },
      redirect: "manual",
      signal: AbortSignal.timeout(jwksFetchTimeoutMs),
    });
  } catch (error) {
    const code = error?.name === "TimeoutError" || error?.name === "AbortError"
      ? "access_jwks_timeout" : "access_jwks_fetch_failed";
    throw new AccessKeysError(code);
  }
  if (!response.ok || response.redirected) {
    throw new AccessKeysError(`access_jwks_http_${response.status}`);
  }

  let keys;
  try {
    ({ keys } = await response.json());
  } catch {
    throw new AccessKeysError("access_jwks_json_invalid");
  }
  if (!Array.isArray(keys)) throw new AccessKeysError("access_jwks_shape_invalid");
  const byId = new Map();
  for (const key of keys) {
    if (key?.kty === "RSA" && typeof key.kid === "string" && key.kid &&
        (key.alg === undefined || key.alg === "RS256") &&
        (key.use === undefined || key.use === "sig") &&
        typeof key.n === "string" && typeof key.e === "string") {
      try {
        byId.set(key.kid, await crypto.subtle.importKey(
          "jwk", key, { name: rsaAlgorithm, hash: "SHA-256" }, false, ["verify"],
        ));
      } catch {
        throw new AccessKeysError("access_jwks_import_failed");
      }
    }
  }
  if (byId.size === 0) throw new AccessKeysError("access_jwks_no_usable_keys");
  return byId;
}

async function getKeys(issuer) {
  if (jwksCache?.issuer === issuer && Date.now() < jwksCache.expiresAt) return jwksCache.keys;

  // Workers isolate request-scoped I/O. Never share an in-flight fetch promise
  // between requests; cache only completed, imported public keys.
  const keys = await fetchKeys(issuer);
  jwksCache = { issuer, keys, expiresAt: Date.now() + jwksTtlMs };
  return keys;
}

function validClaims(claims, issuer, audience) {
  const now = Date.now() / 1000;
  const audiences = Array.isArray(claims?.aud) ? claims.aud : [claims?.aud];
  return claims?.iss === issuer && audiences.includes(audience) &&
    typeof claims.sub === "string" && claims.sub.trim().length > 0 &&
    Number.isFinite(claims.exp) && now < claims.exp &&
    Number.isFinite(claims.nbf) && now >= claims.nbf;
}

export async function resolveIdentity(request, onDenial = () => {}) {
  const deny = reason => { onDenial(reason); return null; };
  // A client reaching the Worker directly can fabricate Cf-Access-Authenticated-User-Email.
  // Only the signed assertion establishes a Cloudflare Access identity.
  const token = request.headers.get("Cf-Access-Jwt-Assertion");
  if (token === null) {
    return staffDevIdentityEnabled ? { subject: devSubject, email: null } : deny("access_assertion_missing");
  }

  const issuer = process.env.CF_ACCESS_TEAM_DOMAIN?.replace(/\/$/, "");
  const audience = process.env.CF_ACCESS_AUD;
  if (!issuer || !/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(issuer) || !audience) return deny("access_configuration_invalid");
  if (token.length > 16384 || !/^[\w-]+\.[\w-]+\.[\w-]+$/.test(token)) return deny("access_assertion_malformed");

  let stage = "access_token_decode_failed";
  try {
    const [header, payload, signature] = token.split(".");
    const { alg, kid, crit } = JSON.parse(decoder.decode(decode(header)));
    if (alg !== "RS256" || typeof kid !== "string" || !kid || crit !== undefined) return deny("access_header_invalid");

    const claims = JSON.parse(decoder.decode(decode(payload)));
    if (!validClaims(claims, issuer, audience)) return deny("access_claims_invalid");

    stage = "access_jwks_failed";
    const key = (await getKeys(issuer)).get(kid);
    stage = "access_crypto_verify_failed";
    if (!key || !await crypto.subtle.verify(rsaAlgorithm, key, decode(signature), encoder.encode(`${header}.${payload}`))) {
      return deny("access_signature_invalid");
    }
    if (!validClaims(claims, issuer, audience)) return deny("access_claims_invalid");
    return { subject: claims.sub, email: typeof claims.email === "string" ? claims.email : null };
  } catch (error) {
    return deny(error instanceof AccessKeysError ? error.code : stage);
  }
}
