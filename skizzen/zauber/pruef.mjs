// node skizzen/zauber/pruef.mjs  -> detail.png und Messwerte (Grenzen, Pfadbefehle, Bahn)
import { serve } from "../../tools/serve.mjs"; import { playwright } from "../../tests/e2e/lib.mjs";
const { chromium } = await playwright(), { server, url } = await serve(0), b = await chromium.launch();
try { const p = await b.newPage({ viewport: { width: 1700, height: 1750 } }); p.on("pageerror", e => console.error(e.message));
  await p.goto(`${url}/skizzen/zauber/pruef.html`); await p.waitForFunction(() => window.fertig, null, { timeout: 60000 });
  const f = await p.evaluate(() => window.fertig); if (f !== 1) { console.error("FEHLER", f); process.exitCode = 1; } else console.log((await p.evaluate(() => window.werte)).join("\n"));
  await p.screenshot({ path: new URL("detail.png", import.meta.url).pathname });
} finally { await b.close(); server.close(); }
