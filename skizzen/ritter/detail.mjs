// node skizzen/ritter/detail.mjs -> detail.png (Preis, Super groß, Bereich, Klappern, kleine Größen) und Messwerte
import { serve } from "../../tools/serve.mjs"; import { playwright } from "../../tests/e2e/lib.mjs";
const { chromium } = await playwright(), { server, url } = await serve(0), b = await chromium.launch();
try { const p = await b.newPage({ viewport: { width: 1600, height: 1375 } }); p.on("pageerror", e => console.error(e.message));
  await p.goto(`${url}/skizzen/ritter/detail.html`); await p.waitForFunction(() => window.fertig, null, { timeout: 60000 }); console.log(await p.evaluate(() => window.fertig));
  await p.screenshot({ path: new URL("detail.png", import.meta.url).pathname });
} finally { await b.close(); server.close(); }
