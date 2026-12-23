// Bildfolge aus dem Worktree, in dem man steht (cwd).
// Bildfolge einer Toranimation: node skizzen/bild.mjs <modul.js|name> <ausgabe.jpg> [--gross 1280x720|844x390|568x320] [--seite 0|1]
//   [--zeiten 0.1,0.3,...] [--ruhig] [--niedrig] [--koepfe kalle,nala] [--pos 460,700] [--arena stadion] [--spalten 3] [--breite 640] [--video aus.mp4]
// Seite 0: Schütze ist links, trifft rechts. Zeit in s seit dem Tor (Ende 1,6).
import { chromium } from "playwright"; import { execFileSync } from "node:child_process"; import { mkdtempSync, rmSync } from "node:fs"; import { tmpdir } from "node:os"; import { join, resolve, relative } from "node:path"; const [ein, aus, ...r] = process.argv.slice(2), a = (n, d) => { const k = r.indexOf("--" + n); return k < 0 ? d : r[k + 1]; }, wurzel = process.cwd(), hier = import.meta.dirname;
const [w, h] = a("gross", "1280x720").split("x").map(Number), video = a("video"), zeiten = video ? Array.from({ length: 48 }, (_, k) => (k + 1) / 30) : a("zeiten", "0.1,0.25,0.4,0.55,0.7,0.85,1.0,1.15,1.3,1.4,1.5,1.58").split(",").map(Number);
const { serve } = await import(join(wurzel, "tools/serve.mjs")), { server, url } = await serve(), b = await chromium.launch(), page = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: r.includes("--ruhig") ? "reduce" : "no-preference" });
const dir = mkdtempSync(join(tmpdir(), "tor-"));
try {
  const fehler = []; page.on("pageerror", e => fehler.push(e.stack || e.message)); page.on("console", m => m.type() === "error" && !/404/.test(m.text()) && fehler.push(m.text()));
  for (const [f, art] of [["seite.html", "text/html"], ["seite.js", "text/javascript"]]) await page.route("**/skizzen/" + f, z => z.fulfill({ path: join(hier, f), contentType: art }));
  await page.goto(url + "/skizzen/seite.html"); await page.waitForFunction(() => window.bereit, null, { timeout: 30000 }).catch(() => { throw new Error("Seite lädt nicht: " + fehler.join("\n")); });
  await page.evaluate(o => window.start(o), { name: ein, modul: ein.endsWith(".js") ? "/" + relative(wurzel, resolve(ein)) : null, seite: +a("seite", 0), niedrig: r.includes("--niedrig"), koepfe: a("koepfe", "kalle,nala").split(","), pos: a("pos", "460,700").split(",").map(Number), arena: a("arena", "stadion") });
  let n = 0; const ms = [], bilder = [];
  for (const [k, z] of zeiten.entries()) { const soll = Math.round(z * 60); ms.push(...await page.evaluate(m => window.weiter(m), soll - n)); n = soll; const f = join(dir, String(k).padStart(3, "0") + ".jpg"); await page.screenshot({ path: f, type: "jpeg", quality: 88 }); bilder.push(f); }
  if (video) execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", "30", "-i", join(dir, "%03d.jpg"), "-pix_fmt", "yuv420p", video]);
  else execFileSync("montage", [...bilder.flatMap((f, k) => ["-label", zeiten[k] + " s", f]), "-tile", a("spalten", "3") + "x", "-geometry", a("breite", "640") + "x+4+4", "-background", "#222", "-fill", "white", "-pointsize", "18", resolve(aus)]);
  ms.sort((x, y) => x - y); console.log(`ok ${aus} Bildzeit Median ${ms[ms.length >> 1].toFixed(1)} ms, Höchstwert ${ms.at(-1).toFixed(1)} ms${fehler.length ? "\nFEHLER:\n" + fehler.join("\n") : ""}`);
} finally { await b.close(); server.close(); rmSync(dir, { recursive: true, force: true }); }
