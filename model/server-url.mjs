// Reference logic for docs/server-url.md. Native code mirrors this
// exactly; the tests in scripts/server-url.test.mjs are the contract.
// Placeholder hosts only — never a real hostname, port, or token here.

export function resolveServerConfig({ baseUrl = "", portOverride = "", defaultPort } = {}) {
  const errors = [];
  if (!Number.isInteger(defaultPort) || defaultPort < 1 || defaultPort > 65535) {
    errors.push("defaultPort must be an integer 1-65535");
  }
  const rawBase = String(baseUrl ?? "").trim().replace(/\/+$/, "");
  const rawOverride = String(portOverride ?? "").trim();

  let override = null;
  if (rawOverride !== "") {
    if (!/^\d+$/.test(rawOverride)) errors.push("port override must be a number");
    else {
      override = Number(rawOverride);
      if (override < 1 || override > 65535) errors.push("port override must be 1-65535");
    }
  }

  // Empty base = not configured yet. Caller prompts; never guess a host
  // and never fail silently against a placeholder.
  if (rawBase === "") {
    return { ok: false, configured: false, errors: errors.length ? errors : ["base URL is empty"], url: null, port: null, portSource: null };
  }

  // A pasted bare host (no scheme) assumes https, so copying just
  // a host name from another app or a browser works.
  const withScheme = rawBase.includes("://") ? rawBase : `https://${rawBase}`;
  let parsed;
  try { parsed = new URL(withScheme); } catch { errors.push("base URL is not a valid URL"); }
  if (parsed) {
    if (!["http:", "https:"].includes(parsed.protocol)) errors.push("base URL scheme must be http or https");
    if (!parsed.hostname) errors.push("base URL needs a host");
    if (parsed.username || parsed.password) errors.push("credentials do not belong in the base URL");
    if (parsed.search || parsed.hash) errors.push("base URL takes no query or fragment");
  }
  if (errors.length || !parsed) return { ok: false, configured: true, errors, url: null, port: null, portSource: null };

  // Precedence, one rule: override field wins, then an explicit port in
  // the base URL, then the app default. Overrides mean overrides.
  const explicit = parsed.port ? Number(parsed.port) : null;
  const port = override ?? explicit ?? defaultPort;
  const portSource = override !== null ? "override" : explicit !== null ? "base-url" : "default";
  parsed.port = String(port);
  const path = parsed.pathname.replace(/\/+$/, "");
  const url = `${parsed.protocol}//${parsed.host}${path}`;
  return { ok: true, configured: true, errors: [], url, port, portSource };
}

export function joinServerPath(config, path) {
  if (!config?.ok) throw new Error("server is not configured");
  const clean = "/" + String(path).replace(/^\/+/, "");
  return config.url + clean;
}
