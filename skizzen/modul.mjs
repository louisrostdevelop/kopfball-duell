// Fertiges Tor-Modul (js/inhalte/tore/<id>) aus einem Worktree als Kontaktbogen (und Video) ansehen:
//   node /home/user/wt/skizzen/skizzen/modul.mjs --root <worktree> <id> <ziel.jpg> [--seite 1] [--groesse 844x390] [--ruhe] [--niedrig]
//     [--chars kalle,nala] [--pos 460,700] [--arena strand] [--ball klassik] [--zeiten 0.1,0.3,…] [--spalten 3] [--breite 640] [--mp4 film.mp4] [--messen]
//   Zeiten in Sekunden nach dem Tor (Schluss bei 1.6). --messen: Bildzeit gegen vorhandene Szenen (Verhältnis zu drache, tresor, choreo).
import { mkdirSync, mkdtempSync, rmSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { chromium } from "playwright";
const A = process.argv.slice(2), opt = (n, d) => { const i = A.indexOf("--" + n); return i < 0 ? d : A.splice(i, 2)[1]; }, flag = n => { const i = A.indexOf("--" + n); if (i < 0) return false; A.splice(i, 1); return true; };
const root = resolve(opt("root", ".")), seite = +opt("seite", 0), [w, h] = opt("groesse", "1280x720").split("x").map(Number), chars = opt("chars", "kalle,nala").split(","), pos = opt("pos", "460,700").split(",").map(Number);
const arena = opt("arena", "stadion"), ball = opt("ball", "klassik"), zeiten = opt("zeiten", "0.08,0.2,0.35,0.5,0.65,0.8,0.95,1.1,1.25,1.4,1.5,1.58").split(",").map(Number), sp = +opt("spalten", 3), breite = +opt("breite", 640), mp4 = opt("mp4");
const ruhe = flag("ruhe"), niedrig = flag("niedrig"), messen = flag("messen"), [modul, ziel] = A;
const { serve } = await import(join(root, "tools/serve.mjs")), { server, url } = await serve(0), browser = await chromium.launch(), tmp = mkdtempSync(join(tmpdir(), "schau-"));
try {
  const page = await browser.newPage({ viewport: { width: w, height: h }, reducedMotion: ruhe ? "reduce" : "no-preference" });
  let fehler = 0; page.on("pageerror", e => { fehler++; console.error("FEHLER", e.stack); }); page.on("console", m => m.type() === "error" && console.error("Konsole:", m.text()));
  for (const [pfad, datei, typ] of [["/schau/", "index.html", "text/html"], ["/skizzen/seite.js", "seite.js", "text/javascript"]]) await page.route(url + pfad, r => r.fulfill({ contentType: typ, body: readFileSync(join(import.meta.dirname, datei), "utf8") }));
  await page.goto(url + "/schau/"); await page.waitForFunction(() => window.S, null, { timeout: 20000 });
  const name = modul;
  const o = { seite, chars, pos, arena };
  await page.evaluate(([b, q]) => { S.ball = b; if (q) S.qualitaet("low"); }, [ball, niedrig]);
  if (messen) {
    const r = await page.evaluate(([n, q]) => { const l = [n, "drache", "tresor", "choreo", "ohne"], v = l.map(() => []); for (let k = 0; k < 5; k++) l.forEach((x, i) => { const m = S.messen(x, q); if (k) v[i].push(m); }); return l.map((x, i) => [x, +v[i].toSorted((a, b) => a - b)[1].toFixed(2)]); }, [name, o]);
    const ref = (r[1][1] + r[2][1] + r[3][1]) / 3; console.log(r.map(x => x.join(" ")).join(" ms | ") + " ms | Verhältnis Bildzeit " + (r[0][1] / ref).toFixed(2) + ", nur Szene " + ((r[0][1] - r[4][1]) / (ref - r[4][1])).toFixed(2));
  }
  if (ziel) {
    mkdirSync(dirname(resolve(ziel)), { recursive: true });
    await page.evaluate(([n, q]) => S.tor(n, q), [name, o]);
    const clip = { x: 0, y: 0, width: w, height: h }, dateien = []; let f = 0;
    const wann = mp4 ? Array.from({ length: 48 }, (_, k) => (k + 1) * 2) : zeiten.map(z => Math.round(z * 60)), wahl = new Set(zeiten.map(z => Math.round(z * 60 / (mp4 ? 2 : 1)) * (mp4 ? 2 : 1)));
    for (const [k, b] of wann.entries()) { await page.evaluate(n => S.bis(n), b - f); f = b; const p = join(tmp, String(k).padStart(3, "0") + ".jpg"); await page.screenshot({ path: p, clip, type: "jpeg", quality: 90 }); if (wahl.has(b)) dateien.push([p, b]); }
    execFileSync("montage", [...dateien.flatMap(([p, b]) => ["-label", (b / 60).toFixed(2) + " s", p]), "-tile", sp + "x", "-geometry", breite + "x+4+4", "-background", "white", "-quality", "86", ziel]);
    if (mp4) execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", "30", "-i", join(tmp, "%03d.jpg"), "-pix_fmt", "yuv420p", "-vf", "scale=trunc(iw/2)*2:trunc(ih/2)*2", mp4]);
    console.log(ziel, readFileSync(ziel).length >> 10, "KB");
  }
  if (fehler) process.exitCode = 1;
} finally { await browser.close(); server.close(); rmSync(tmp, { recursive: true, force: true }); }
