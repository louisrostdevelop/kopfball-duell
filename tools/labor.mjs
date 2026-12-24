// Labor für Inhalte (docs/inhalte.md):
//   npm run labor                                Seite zum Ansehen und Spielen, http://localhost:8765/tools/labor/
//   npm run labor -- bilder <art>/<id> <ziel>    je Szene ein Bild in 1280x720, 844x390 und 568x320 (oder nur --groesse), dazu
//                                                film.mp4 und uebersicht.jpg
//   npm run labor -- bogen <ziel.jpg> <art>[/<id>] …   Kontaktbogen mit Nummer und Name (Art = alle ihrer Inhalte)
//   npm run labor -- film <art>/<id> <ziel.mp4>  nur das Video
//   npm run labor -- balance koepfe/<id> | arenen/<id>  Siegquote, Treffer des Supers, Tore und Kontakte je Layout
//   npm run labor -- messen [<art>[/<id>] …]     Bildzeit im Verhältnis zu vorhandenen Inhalten derselben Art
// Weitere Angaben: --ruhig (weniger Bewegung), --schnell (niedrige Grafik), --groesse 568x320
import { mkdirSync, writeFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { serve } from "./serve.mjs";
import { inhalte } from "./inhalte/lesen.mjs";

/** Bühne in Chromium öffnen: { page, fehler, close } */
export async function buehne({ breit = 1280, hoch = 720, ruhig = false, fest = true, url = null, browser = null } = {}) {
  const { chromium } = await import("playwright"), s = url ? null : await serve(0), b = browser || await chromium.launch();
  const page = await b.newPage({ viewport: { width: breit, height: hoch } }), fehler = [];
  page.on("pageerror", e => fehler.push(e.message)); page.on("console", m => { if (m.type() === "error") fehler.push(m.text()); });
  await page.goto(`${url || s.url}/tools/labor/buehne.html?${fest ? "fest=1" : ""}${ruhig ? "&ruhig=1" : ""}`); await page.waitForFunction(() => window.labor, null, { timeout: 30000 });
  return { page, fehler, close: async () => { await page.close(); if (!browser) await b.close(); s?.server.close(); } };
}
const jpeg = async (page, was, arg) => Buffer.from((await page.evaluate(was, arg)).split(",")[1], "base64");
const FOTO = ({ art, id, k, hoch }) => { const L = window.labor, s = L.szenen(art, id)[k]; L.foto(s, { hoch }); return L.cv.toDataURL("image/jpeg", 0.92); };
const szenen = (page, art, id) => page.evaluate(([a, i]) => window.labor.szenen(a, i).map(s => ({ name: s.name, takte: s.takte })), [art, id]);

/** Alle Szenen eines Inhalts hintereinander als mp4, 30 Bilder je Sekunde, höchstens 60 s */
export async function film(page, art, id, ziel, hoch = true) {
  const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", "30", "-c:v", "mjpeg", "-i", "-", "-vf", "scale=trunc(iw/2)*2:trunc(ih/2)*2", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "23", "-movflags", "+faststart", ziel], { stdio: ["pipe", "inherit", "inherit"] });
  const fertig = new Promise((ok, no) => { ff.on("close", c => (c ? no(new Error("ffmpeg: " + c)) : ok())); ff.on("error", no); });
  let n = 0;
  for (const [k, s] of (await szenen(page, art, id)).entries()) {
    await page.evaluate(([a, i, q, h]) => { const L = window.labor; window.sz = L.szenen(a, i)[q]; L.beginne(window.sz, { hoch: h }); }, [art, id, k, hoch]);
    for (let t = 0; t < s.takte && n < 1800; t += 20, n += 10) {
      const bilder = await page.evaluate(() => Array.from({ length: 10 }, () => { window.labor.weiter(window.sz, 2, 2); return window.labor.cv.toDataURL("image/jpeg", 0.88); }));
      for (const b of bilder) if (!ff.stdin.write(Buffer.from(b.split(",")[1], "base64"))) await new Promise(ok => { ff.stdin.once("drain", ok); });
    }
  }
  ff.stdin.end(); await fertig;
}
/** Kontaktbogen: Nummer und Name unter jedem Bild. liste: [{ name, bild (Buffer) }] */
export async function kontaktbogen(page, liste, ziel, spalten = Math.min(5, Math.ceil(Math.sqrt(liste.length)))) {
  const daten = liste.map(x => ({ name: x.name, src: "data:image/jpeg;base64," + x.bild.toString("base64") }));
  writeFileSync(ziel, await jpeg(page, async ([l, sp]) => {
    const w = 384, h = 216, z = 34, c = document.createElement("canvas"); c.width = sp * (w + 12) + 12; c.height = Math.ceil(l.length / sp) * (h + z + 8) + 12;
    const x = c.getContext("2d"); x.fillStyle = "#0d1b3e"; x.fillRect(0, 0, c.width, c.height); x.font = "800 18px Nunito"; x.textBaseline = "middle";
    for (const [i, q] of l.entries()) { const im = new Image(); im.src = q.src; await im.decode(); const X = 12 + (i % sp) * (w + 12), Y = 12 + Math.floor(i / sp) * (h + z + 8), k = Math.min(w / im.width, h / im.height); x.drawImage(im, X + (w - im.width * k) / 2, Y + (h - im.height * k) / 2, im.width * k, im.height * k); x.fillStyle = "#ffe14d"; x.fillText(String(i + 1), X + 4, Y + h + z / 2); x.fillStyle = "#fff"; x.fillText(q.name, X + 34, Y + h + z / 2, w - 40); }
    return c.toDataURL("image/jpeg", 0.88);
  }, [daten, spalten]));
}
/**
 * Rechenzeit je Bild (Median), abwechselnd mit allen anderen gemessen, geteilt durch den Median der vorhandenen Inhalte
 * derselben Art (Spielmodi: der Arenen). ids: zu messende; Vergleich: höchstens sechs aktive
 */
export async function messen(page, art, ids, runden = 5) {
  const andere = inhalte().filter(x => x.art === (art === "modi" ? "arenen" : art) && x.status === "aktiv" && !ids.includes(x.id)).map(x => x.id), mass = andere.filter((_, i) => i % Math.max(1, Math.ceil(andere.length / 6)) === 0);
  const ms = await page.evaluate(async ([a, alle, n]) => {
    const L = window.labor, jetzt = window.labEcht || performance.now.bind(performance), px = L.cv.getContext("2d"), werte = Object.fromEntries(alle.map(i => [i, []])), med = l => l.toSorted((x, y) => x - y)[l.length >> 1];
    for (let r = 0; r <= n; r++) for (const id of alle) for (const s of L.szenen(a === "modi" && !L.jeder(a).some(d => d.id === id) ? "arenen" : a, id)) {
      L.beginne(s); L.weiter(s, Math.max(1, s.bild - 10), 4); px.getImageData(0, 0, 1, 1);
      const t = jetzt(); for (let k = 0; k < 10; k++) L.weiter(s, 1, 1); px.getImageData(0, 0, 1, 1); if (r) werte[id].push((jetzt() - t) / 10);
      await new Promise(ok => { setTimeout(ok, 0); });
    }
    return Object.fromEntries(alle.map(i => [i, med(werte[i])]));
  }, [art, [...ids, ...mass], runden]);
  const basis = mass.map(i => ms[i]).sort((x, y) => x - y)[mass.length >> 1];
  return { basis, werte: ids.map(id => ({ id, ms: ms[id], verhaeltnis: basis ? ms[id] / basis : 1 })) };
}

const waehle = muster => { const [art, id] = muster.split("/"), l = inhalte().filter(x => x.art === art && (!id || x.id === id)); if (!l.length) { console.error("Gibt es nicht: " + muster); process.exit(1); } return l; };
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2).filter(a => a !== "--"), hat = f => { const i = args.indexOf(f); if (i < 0) return false; args.splice(i, 1); return true; };
  const g = args.indexOf("--groesse"), [breit, hoehe] = (g < 0 ? "1280x720" : args.splice(g, 2)[1]).split("x").map(Number);
  const ruhig = hat("--ruhig"), hoch = !hat("--schnell"), [befehl, ...r] = args;
  if (befehl === "balance") { const { balance } = await import("./inhalte/balance.mjs"), [{ art, id }] = waehle(r[0] || ""); if (!["koepfe", "arenen"].includes(art)) { console.error("Balance gibt es für koepfe und arenen"); process.exit(1); } await balance(art, id, +(r[1] || 6)); process.exit(0); }
  if (!befehl) { const { url } = await serve(8765).catch(() => serve(0)); console.log(`Labor: ${url.replace("127.0.0.1", "localhost")}/tools/labor/`); }
  else {
    if (["bilder", "bogen", "film", "messen"].includes(befehl) && r.some(x => x.startsWith("toene"))) { console.error("Töne haben keine Bilder: im Labor unter „Töne“ anhören"); process.exit(1); }
    const b = await buehne({ breit, hoch: hoehe, ruhig }), { page } = b;
    try {
      if (befehl === "bilder") {
        const [{ art, id }] = waehle(r[0]), ziel = r[1] || `labor-${id}`; mkdirSync(ziel, { recursive: true }); const bogen = [];
        for (const [w, h] of g < 0 ? [[1280, 720], [844, 390], [568, 320]] : [[breit, hoehe]]) { await page.setViewportSize({ width: w, height: h }); for (const [k, s] of (await szenen(page, art, id)).entries()) { const bild = await jpeg(page, FOTO, { art, id, k, hoch }); writeFileSync(join(ziel, `${s.name}-${w}x${h}.jpg`), bild); bogen.push({ name: `${s.name} ${w}x${h}`, bild }); } }
        await kontaktbogen(page, bogen, join(ziel, "uebersicht.jpg")); await page.setViewportSize({ width: 1280, height: 720 }); await film(page, art, id, join(ziel, "film.mp4"), hoch); console.log(`${ziel}: ${bogen.length} Bilder, uebersicht.jpg, film.mp4`);
      } else if (befehl === "bogen") {
        const [ziel, ...muster] = r; mkdirSync(dirname(ziel), { recursive: true }); const l = [];
        for (const x of muster.flatMap(waehle)) l.push({ name: x.id, bild: await jpeg(page, FOTO, { ...x, k: x.art === "koepfe" ? 1 : 0, hoch }) });
        await kontaktbogen(page, l, ziel); console.log(`${ziel}: ${l.length} Inhalte`);
      } else if (befehl === "film") { const [{ art, id }] = waehle(r[0]); await film(page, art, id, r[1] || `${id}.mp4`, hoch); console.log("geschrieben"); }
      else if (befehl === "messen") {
        const l = (r.length ? r : ["arenen", "koepfe", "tore", "baelle"]).flatMap(waehle);
        for (const art of [...new Set(l.map(x => x.art))]) { const m = await messen(page, art, l.filter(x => x.art === art).map(x => x.id)); console.log(`${art}: Vergleich ${m.basis?.toFixed(2)} ms`); console.table(m.werte.map(x => ({ id: x.id, ms: +x.ms.toFixed(2), "Verhältnis": +x.verhaeltnis.toFixed(2) }))); }
      } else { console.error("Unbekannt: " + befehl); process.exitCode = 1; }
      if (b.fehler.length) { console.error("Fehler in der Seite:\n  " + [...new Set(b.fehler)].join("\n  ")); process.exitCode = 1; }
    } finally { await b.close(); }
  }
}
