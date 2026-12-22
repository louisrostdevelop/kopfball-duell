// Bilder und Messwerte aus dem Arena-Labor:  node tools/arena-lab/aufnahme.mjs <ziel> [bilder|messen|alles] [muster]
// Playwright kommt aus node_modules; liegt es woanders: PW_MODULE=file:///…/playwright/index.mjs
import { mkdirSync } from "node:fs";
import os from "node:os";
import { join } from "node:path";
import { serve } from "../serve.mjs";
import { playwright } from "../../tests/e2e/lib.mjs";
import { BILDER } from "./bilder.mjs";

os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL);   // der Rechner wird nebenbei benutzt; Chromium erbt das
const [ziel, was = "alles", muster = ""] = process.argv.slice(2);
if (!ziel) { console.error("node tools/arena-lab/aufnahme.mjs <ziel> [bilder|messen|alles] [muster]"); process.exit(2); }
mkdirSync(ziel, { recursive: true });
const { chromium } = await playwright(), { server, url } = await serve(0);
const browser = await chromium.launch({ channel: "chromium", args: was === "messen" ? ["--enable-gpu", "--use-angle=d3d11", "--ignore-gpu-blocklist"] : [] });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on("pageerror", e => console.error("Seitenfehler:", e.message, (e.stack || "").split("\n").slice(1, 4).join(" ")));
  page.on("console", m => { if (m.type() === "error") console.error("Konsole:", m.text()); });
  // fester Zufall: gleiche Bilder bei jedem Lauf
  await page.addInitScript(() => { let n = 42; Math.random = () => (n = (n * 16807) % 2147483647) / 2147483647; });
  await page.goto(url + "/tools/arena-lab/?nackt"); await page.waitForFunction(() => window.labor, null, { timeout: 15000 });
  if (was !== "messen") for (const [name, b] of Object.entries(BILDER)) {
    if (muster && !new RegExp(muster).test(name)) continue;
    const [width, height] = b.gross || [1280, 720]; await page.setViewportSize({ width, height }); await page.waitForTimeout(60);
    await page.evaluate(b.los, b.arg); await page.screenshot({ path: join(ziel, name + ".png") }); console.log(name);
    await page.evaluate(() => document.getElementById("blatt")?.remove());
  }
  if (was !== "bilder") {
    await page.setViewportSize({ width: 1920, height: 1080 }); await page.waitForTimeout(100);
    const r = await page.evaluate(async () => {
      const L = window.labor, cv = document.getElementById("cv"), out = [];
      const dbg = document.createElement("canvas").getContext("webgl"), ext = dbg?.getExtension("WEBGL_debug_renderer_info");
      const gpu = ext ? dbg.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "ohne";
      const probe = document.createElement("canvas"); probe.width = probe.height = 1; const px = probe.getContext("2d", { willReadFrequently: true });
      const fertig = () => { px.drawImage(cv, 0, 0, 1, 1, 0, 0, 1, 1); px.getImageData(0, 0, 1, 1); };   // wartet, bis das Bild wirklich gemalt ist
      const med = l => l.toSorted((x, y) => x - y)[l.length >> 1];
      // Block aus 20 Bildern: Rechenzeit im Skript und Zeit, bis alles gemalt ist, je Bild
      const block = () => { let sum = 0; const a = performance.now(); for (let i = 0; i < 20; i++) { const q = performance.now(); L.frame(false); sum += performance.now() - q; } fertig(); return [sum / 20, (performance.now() - a) / 20]; };
      const lauf = async (id, start) => {
        L.open(id); for (let i = 0; i < 60; i++) L.frame(false); fertig(); const b = []; start?.();
        for (let n = 0; n < (start ? 6 : 12); n++) { b.push(block()); await new Promise(ok => { setTimeout(ok, 0); }); }
        return b;
      };
      const faelle = [...["stadion", "stadion+", "strand", "strand+", "vulkan", "zug", "tisch", "tempel"].map(id => [id, id, null]),
        ["Tor heute", "stadion", () => { L.stage.neu = false; L.tor(0); }], ["Tor neu", "stadion+", () => { L.stage.neu = true; L.tor(0); }], ["Tor neu, Strand", "strand+", () => { L.stage.neu = true; L.tor(0); }],
        ["Super heute", "stadion", () => { L.stage.neu = false; L.superStart(0); }], ["Super neu", "stadion+", () => { L.stage.neu = true; L.superStart(0); }]];
      const werte = new Map(faelle.map(([n]) => [n, []]));
      for (let runde = 0; runde < 5; runde++) for (const [name, id, start] of faelle) { const b = await lauf(id, start); if (runde) werte.get(name).push(b); }   // erste Runde wärmt auf
      // Momente: teuerster Abschnitt (20 Bilder) statt Mittel, je Abschnitt der Median der Runden
      for (const [name, , start] of faelle) { const alle = werte.get(name), q = k => (start ? Math.max(...alle[0].map((_, n) => med(alle.map(b => b[n][k])))) : med(alle.flat().map(b => b[k]))); out.push({ name, js: +q(0).toFixed(2), gesamt: +q(1).toFixed(2) }); }
      return { gpu, groesse: cv.width + "x" + cv.height, out, ebenenMB: +(L.layerPixels() * 4 / 1e6).toFixed(0) };
    });
    console.log(r.gpu, r.groesse, "Ebenen gesamt", r.ebenenMB, "MB"); console.table(r.out);
  }
} finally { await browser.close(); server.close(); }
