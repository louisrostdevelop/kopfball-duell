// node .skizzen/bild.mjs <skizze|ref:arena> <zielordner> [muster]   Bilder aller Szenen (1280x720), "klein-*" in 844x390
// Szene: { ...open_-Optionen, vor: Bilder Vorlauf (14), lauf: bool, folge: [n Bilder, Abstand] }
import { mkdirSync } from "node:fs"; import { join } from "node:path";
import { serve } from "../tools/serve.mjs"; import { playwright } from "../tests/e2e/lib.mjs";
const [name, ziel, muster = ""] = process.argv.slice(2); mkdirSync(ziel, { recursive: true });
const { chromium } = await playwright(), { server, url } = await serve(0), br = await chromium.launch();
try {
  const p = await br.newPage({ viewport: { width: 1280, height: 720 } });
  p.on("pageerror", e => console.error("Fehler:", e.message, (e.stack || "").split("\n").slice(1, 4).join(" "))); p.on("console", m => m.type() === "error" && console.error("Konsole:", m.text()));
  await p.goto(`${url}/.skizzen/index.html?${name.startsWith("ref:") ? "ref=" + name.slice(4) : "s=" + name}`); await p.waitForFunction(() => window.bereit, null, { timeout: 30000 });
  for (const [n, o] of Object.entries(await p.evaluate(() => window.szenen_))) {
    if (muster && !new RegExp(muster).test(n)) continue;
    await p.setViewportSize(n.startsWith("klein") ? { width: 844, height: 390 } : { width: 1280, height: 720 }); await p.waitForTimeout(80);
    await p.evaluate(o => { window.open_(o); window.bilder_(o.vor ?? 14, o.lauf); }, o);
    const [k, ab] = o.folge || [1, 0];
    for (let i = 0; i < k; i++) { if (i) await p.evaluate(([ab, l]) => window.bilder_(ab, l), [ab, o.lauf]); await p.screenshot({ path: join(ziel, `${n}${k > 1 ? "-" + i : ""}.png`) }); }
    console.log(n);
  }
} finally { await br.close(); server.close(); }
