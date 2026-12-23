// node skizzen/piratin/detail.mjs  -> detail.png (Preis, Super groß, Zustände) und Messwerte
import { serve } from "../../tools/serve.mjs"; import { playwright } from "../../tests/e2e/lib.mjs";
const { chromium } = await playwright(), { server, url } = await serve(0), b = await chromium.launch();
try { const p = await b.newPage({ viewport: { width: 1600, height: 1900 } }); p.on("pageerror", e => console.error(e.message));
  await p.goto(url + "/skizzen/piratin/detail.html"); await p.waitForFunction(() => window.fertig, null, { timeout: 30000 });
  const f = await p.evaluate(() => [window.fertig, window.info]); if (f[0] !== 1) { console.error("FEHLER", f[0]); process.exitCode = 1; } console.log(f[1]);
  await p.screenshot({ path: new URL("detail.png", import.meta.url).pathname });
} finally { await b.close(); server.close(); }
