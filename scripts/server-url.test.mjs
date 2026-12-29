import assert from "node:assert";
import { resolveServerConfig, joinServerPath } from "../model/server-url.mjs";
const d = { defaultPort: 8443 };
// Fresh install: unconfigured, prompt — never a silent placeholder host.
assert.equal(resolveServerConfig({ ...d }).configured, false);
// Custom base, default port.
let c = resolveServerConfig({ baseUrl: "https://server.example.com/", ...d });
assert.deepEqual([c.ok, c.url, c.portSource], [true, "https://server.example.com:8443", "default"]);
// A pasted bare host assumes https and the app default port.
c = resolveServerConfig({ baseUrl: "server.example.com", ...d });
assert.deepEqual([c.ok, c.url, c.port, c.portSource], [true, "https://server.example.com:8443", 8443, "default"]);
// A bare host with an explicit port keeps that port.
c = resolveServerConfig({ baseUrl: "server.example.com:9000", ...d });
assert.deepEqual([c.ok, c.url, c.port, c.portSource], [true, "https://server.example.com:9000", 9000, "base-url"]);
// Explicit port in base URL beats default.
c = resolveServerConfig({ baseUrl: "https://server.example.com:9000", ...d });
assert.deepEqual([c.port, c.portSource], [9000, "base-url"]);
// Override field beats both. Overrides mean overrides.
c = resolveServerConfig({ baseUrl: "https://server.example.com:9000", portOverride: " 9100 ", ...d });
assert.deepEqual([c.url, c.portSource], ["https://server.example.com:9100", "override"]);
// Path prefix kept, trailing slash trimmed.
c = resolveServerConfig({ baseUrl: "http://server.example.com/app/", ...d });
assert.equal(joinServerPath(c, "/api/items"), "http://server.example.com:8443/app/api/items");
// Invalid input rejected, no partial config to save over a working one.
for (const bad of [
  { baseUrl: "ftp://server.example.com" },
  { baseUrl: "https://user:pass@server.example.com" },
  { baseUrl: "https://server.example.com?x=1" },
  { baseUrl: "https://server.example.com", portOverride: "abc" },
  { baseUrl: "https://server.example.com", portOverride: "70000" },
  { baseUrl: "https://server.example.com", portOverride: "0" },
]) assert.equal(resolveServerConfig({ ...bad, ...d }).ok, false, JSON.stringify(bad));
console.log("server-url tests pass");
