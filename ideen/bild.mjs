// Idee zeichnen und ansehen:
//   node ideen/bild.mjs arenen/03-name            → bilder/arenen/03-name.jpg (Blatt 1920 breit) und klein nach /tmp-Vorschau
//   --bogen 0.2,0.6,1 [--tor]  Zeitpunkte als Bogen (Arena, Super; mit --tor die Toranimation)   --film 6 [--tor|--start]  Video
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { createRequire } from "node:module";
import { serve } from "../tools/serve.mjs";
let pw; try { pw = await import("playwright"); } catch { pw = createRequire("/opt/")("playwright"); }
const A = process.argv.slice(2), opt = (n, d) => { const i = A.indexOf("--" + n); return i < 0 ? d : A.splice(i, 2)[1]; }, flag = n => { const i = A.indexOf("--" + n); if (i < 0) return false; A.splice(i, 1); return true; };
const bogen = opt("bogen"), film = opt("film"), ziel0 = opt("ziel"), tor = flag("tor"), st = flag("start"), vorhanden = opt("vorhanden"), sieger = flag("sieger");
const ART = { arenen: "arena", koepfe: "kopf", tore: "tor", welten: "welt" }, AUS = resolve(import.meta.dirname, "../bilder");
const { server, url } = await serve(0), browser = await (pw.chromium || pw.default.chromium).launch();
const raus = (p, u) => { mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, Buffer.from(u.split(",")[1], "base64")); console.log(p); };
let fehler = 0;
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5 });
  page.on("pageerror", e => { fehler++; console.error("FEHLER", e.stack); }); page.on("console", m => m.type() === "error" && console.error("Konsole:", m.text()));
  await page.goto(url + "/ideen/"); await page.waitForFunction(() => window.I, null, { timeout: 30000 });
  if (vorhanden) for (const a of vorhanden.split(",")) raus(join(AUS, "vorhanden", a + ".jpg"), await page.evaluate(x => I.vorhanden(x), a));
  for (const n of A) {
    const [ber, datei] = n.replace(/^ideen\//, "").replace(/\.js$/, "").split("/"), art = ART[ber.replace("sieger-", "")], nr = parseInt(datei) || 0, basis = ziel0 ? resolve(ziel0) : join(AUS, ber, datei);
    if (A.length > 1) { await page.reload(); await page.waitForFunction(() => window.I); }
    const info = await page.evaluate(([p, a, k]) => I.laden(p, a, k), [`/ideen/${ber}/${datei}.js`, art, nr]);
    if (sieger) { // Blatt, Szenenfolge, Handybild und Film in einem
      const filme = [], tmp = mkdtempSync(join(tmpdir(), "film-")); let k = 0; const D = join(AUS, ber, datei), dreh = async (m, N, o) => { await page.evaluate(([a, b]) => I.filmStart(a, b), [m, o]); for (let i = 0; i < N; i++) writeFileSync(join(tmp, String(k++).padStart(4, "0") + ".jpg"), Buffer.from((await page.evaluate(() => I.filmBild())).split(",")[1], "base64")); };
      const l = await page.evaluate(() => I.blatt()); raus(basis + ".jpg", l[0]); if (art === "welt") [null, "arena", "startseite", "tor"].forEach((q, i) => i && raus(join(D, q + ".jpg"), l[i])); if (art === "kopf") raus(join(D, "super.jpg"), l[1]);
      const sz = await page.evaluate(([z, t]) => I.szenen(z, t), [art === "tor" ? info.momente : info.szenen || [1, 2, 3], art === "tor"]); sz.forEach((u, i) => raus(join(D, `szene-${i + 1}.jpg`), u));
      if (art === "tor") { await dreh("tor", 48, {}); await dreh("tor", 48, { seite: 1, chars: ["oma", "tank"], pos: [430, 720] }); await dreh("tor", 96, { langsam: true }); }
      else { await dreh("spiel", Math.round(Math.min(info.filmdauer || 8, 14) * 30), {}); if (art === "welt") { await dreh("start", 90, {}); await dreh("tor", 48, {}); await dreh("tor", 96, { langsam: true }); } }
      execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-threads", "2", "-framerate", "30", "-i", join(tmp, "%04d.jpg"), "-vf", "scale=1280:720", "-pix_fmt", "yuv420p", "-crf", "23", "-movflags", "+faststart", basis + ".mp4"]);
      const n = [0.06, 0.18, 0.3, 0.42, 0.54, 0.66, 0.78, 0.9, 0.97].map(q => join(tmp, String(Math.floor(q * k)).padStart(4, "0") + ".jpg")); execFileSync("montage", [...n, "-tile", "3x", "-geometry", "640x360+3+3", "-quality", "85", basis + "-bogen.jpg"]); rmSync(tmp, { recursive: true });
      const h = await browser.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 }); await h.goto(url + "/ideen/"); await h.waitForFunction(() => window.I); await h.evaluate(([p, a, q]) => I.laden(p, a, q), [`/ideen/${ber}/${datei}.js`, art, nr]); raus(join(D, "handy-844x390.jpg"), await h.evaluate(() => I.handy())); await h.close();
      writeFileSync(basis + ".json", JSON.stringify(info)); console.log(basis + ".mp4", k, "Bilder");
    } else if (bogen) raus(basis + "-bogen.jpg", await page.evaluate(([z, t]) => I.bogen(z, t), [bogen.split(",").map(Number), tor || art === "tor"]));
    else if (film) {
      const tmp = mkdtempSync(join(tmpdir(), "film-")), m = tor || art === "tor" ? "tor" : st ? "start" : "spiel", N = Math.round((m === "tor" ? Math.min(film, 1.6) : film) * 30);
      await page.evaluate(k => I.filmStart(k), m); for (let k = 0; k < N; k++) writeFileSync(join(tmp, String(k).padStart(4, "0") + ".jpg"), Buffer.from((await page.evaluate(() => I.filmBild())).split(",")[1], "base64"));
      mkdirSync(dirname(basis), { recursive: true }); execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-threads", "2", "-framerate", "30", "-i", join(tmp, "%04d.jpg"), "-vf", "scale=1280:720", "-pix_fmt", "yuv420p", "-crf", "20", basis + (m === "spiel" ? "" : "-" + m) + ".mp4"]); rmSync(tmp, { recursive: true }); console.log(basis + ".mp4", N, "Bilder");
    } else {
      const l = await page.evaluate(() => I.blatt()); raus(basis + ".jpg", l[0]); [null, "arena", "startseite", "tor"].forEach((k, i) => art === "welt" && i && raus(join(AUS, ber, datei, k + ".jpg"), l[i])); if (art === "kopf") raus(basis + "-super.jpg", l[1]);
      writeFileSync(basis + ".json", JSON.stringify(info));
    }
  }
} finally { await browser.close(); server.close(); }
if (fehler) process.exitCode = 1;
