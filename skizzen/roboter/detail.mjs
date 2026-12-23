// node skizzen/roboter/detail.mjs : Prüfbild detail.png und Zählung der Zeichenbefehle
import { serve } from "../../tools/serve.mjs"; import { playwright } from "../../tests/e2e/lib.mjs";
const { chromium } = await playwright(), { server, url } = await serve(0), b = await chromium.launch();
try { const p = await b.newPage({ viewport: { width: 1700, height: 2160 } }); await p.goto(`${url}/skizzen/roboter/detail.html`); await p.waitForFunction(() => window.fertig, null, { timeout: 30000 });
  console.log(await p.evaluate(() => window.fertig), JSON.stringify(await p.evaluate(() => window.info))); await p.screenshot({ path: new URL("detail.png", import.meta.url).pathname });
} finally { await b.close(); server.close(); }
