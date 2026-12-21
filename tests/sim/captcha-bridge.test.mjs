// Captcha-Brücke (js/bridge/config.js): Test-Site-Key und zusätzliche Herkünfte nur, wenn die Brücke lokal läuft
import { test } from "node:test";
import assert from "node:assert/strict";
import { bridgeConfig } from "../../js/bridge/config.js";
import { BACKEND } from "../../js/content/backend.js";
import { EXTENSION_ORIGINS } from "../../js/content/extension.js";

const at = href => { const u = new URL(href); return { hostname: u.hostname, search: u.search }; };
const Q = "?sitekey=1x00000000000000000000AA&allow=http://localhost:5000&allow=https://evil.example&allow=http://evil.example";

test("live: Site-Key aus backend.js, nur die Erweiterung darf fragen, Parameter wirken nicht", () => {
  assert.deepEqual(bridgeConfig(at("https://headstars.app/captcha.html" + Q)), { siteKey: BACKEND.captchaSiteKey, origins: EXTENSION_ORIGINS });
});

test("localhost: Test-Key und nur lokale Herkünfte dazu", () => {
  for (const host of ["http://localhost:8765", "http://127.0.0.1:8765"]) {
    const c = bridgeConfig(at(host + "/captcha.html" + Q));
    assert.equal(c.siteKey, "1x00000000000000000000AA");
    assert.deepEqual(c.origins, [...EXTENSION_ORIGINS, "http://localhost:5000"]);
  }
  assert.equal(bridgeConfig(at("http://localhost/captcha.html?sitekey=a<b")).siteKey, BACKEND.captchaSiteKey, "nur Key-Zeichen");
});

test("live dürfen nur Erweiterungen fragen, keine Webseiten", () => {
  for (const o of EXTENSION_ORIGINS) assert.match(o, /^chrome-extension:\/\/[^/]+$/);
});
