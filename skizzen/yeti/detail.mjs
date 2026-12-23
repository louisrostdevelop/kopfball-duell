// node skizzen/yeti/detail.mjs : Prüfbild detail.png und Prüfung der Bahn
import { serve } from "../../tools/serve.mjs"; import { playwright } from "../../tests/e2e/lib.mjs";
const { chromium } = await playwright(), { server, url } = await serve(0), b = await chromium.launch();
try { const p = await b.newPage({ viewport: { width: 1760, height: 1960 } }); p.on("pageerror", e => console.error(e.message));
  await p.goto(url + "/skizzen/yeti/detail.html"); await p.waitForFunction(() => window.fertig, null, { timeout: 30000 }); console.log(await p.evaluate(() => [window.fertig, window.info]));
  await p.screenshot({ path: "skizzen/yeti/detail.png" });
  console.log(await p.evaluate(async () => { const { bahn, dauer } = await import("/skizzen/yeti/final.js"), F = { W: 1763, G: 640, GOAL_W: 112, latte: 414, dir: 1 }, r = [];
    for (const latte of [414, 480, 350]) for (const x0 of [200, 512, 900, 1300, 1500, 1520, 1600]) for (const y0 of [566, 300]) { const f = { ...F, latte }, D = dauer(x0, y0, f); let ymin = 999, tor = null, sprung = 0, sp = 0, q = null;
      for (let T = 0; T <= D + 1e-9; T += D / 2000) { const a = bahn(T, x0, y0, f), m = bahn(T, F.W - x0, y0, { ...f, dir: -1 }); sp = Math.max(sp, Math.abs(F.W - m.x - a.x), Math.abs(m.y - a.y)); if (q) sprung = Math.max(sprung, Math.hypot(a.x - q.x, a.y - q.y)); if (a.phase === 2) ymin = Math.min(ymin, a.y); if (tor === null && a.x >= 1651) tor = a.y; q = a; }
      r.push([latte, x0, y0, "T", D.toFixed(2), "Scheitel", ymin.toFixed(0), "Torlinie", tor?.toFixed(0), tor === null || tor >= latte + 36 ? "frei" : "LATTE", "Ende", q.x.toFixed(0), q.y.toFixed(0), "Schritt", sprung.toFixed(1), "Spiegel", sp < 1e-6].join(" ")); }
    return r.filter(z => /LATTE|false/.test(z) || / 512 566/.test(z)).join("\n"); }));
} finally { await b.close(); server.close(); }
