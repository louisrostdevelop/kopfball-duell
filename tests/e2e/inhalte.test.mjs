// Vertrag der Inhalte im Browser (docs/inhalte.md), automatisch für jeden Ordner in js/inhalte: jede Szene des Labors
// zeichnet ohne Fehler in allen Größen und Grafikstufen, blitzt nicht, räumt den Canvas auf und kostet nicht viel mehr
// als Vergleichbares. Aktive Inhalte laufen verkürzt, Vorrat vollständig. Nur einen: KD_INHALT=tore/ente
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { start, openPage } from "./lib.mjs";
import { buehne, messen } from "../../tools/labor.mjs";
import { ARTEN, inhalte } from "../../tools/inhalte/lesen.mjs";

const NUR = process.env.KD_INHALT || "", ALLE = inhalte().filter(x => !NUR || NUR === `${x.art}/${x.id}`);
if (!ALLE.length) throw new Error("KD_INHALT gibt es nicht: " + NUR);
let env; before(async () => { env = await start(); }); after(() => env.close());
const oeffne = o => buehne({ ...o, url: env.url, browser: env.browser });

/** Szene bis zum Foto: ist etwas zu sehen, ist der Canvas danach wieder im Grundzustand? */
const PROBE = ([art, id, hoch, alle]) => {
  const L = window.labor, out = [], c = L.cv.getContext("2d");
  const klein = document.createElement("canvas"); klein.width = 32; klein.height = 18; const k = klein.getContext("2d", { willReadFrequently: true });
  const szenen = L.szenen(art, id);
  for (const s of alle ? szenen : [szenen[0], szenen.at(-1)]) {
    try {
      L.foto(s, { hoch }); k.drawImage(L.cv, 0, 0, 32, 18); const d = k.getImageData(0, 0, 32, 18).data, farben = new Set(); for (let i = 0; i < d.length; i += 4) farben.add((d[i] >> 4) * 256 + (d[i + 1] >> 4) * 16 + (d[i + 2] >> 4));
      if (farben.size < 6) out.push(`${s.name}: fast einfarbig (${farben.size} Farben)`);
      if (c.globalAlpha !== 1 || c.globalCompositeOperation !== "source-over" || c.filter !== "none" || c.getLineDash().length) out.push(`${s.name}: lässt globalAlpha, Mischmodus, Filter oder Strichelung verstellt zurück`);
    } catch (e) { out.push(`${s.name}: ${e.message} ${(e.stack || "").split("\n")[1]}`); }
  }
  // Stehende Bilder in Karten und Listen kommen ohne Zeit
  try { L.standbild(art, id); } catch (e) { out.push(`Standbild ohne t: ${e.message}`); }
  return out;
};
/**
 * Blitze (wie WCAG 2.3.1): Hell-dunkel-hell um mindestens 10 % der größten Helligkeit auf einem Viertel des Bildes. Liefert
 * die höchste Zahl in einer Sekunde
 */
const BLITZE = ([art, id]) => {
  const L = window.labor, k = document.createElement("canvas").getContext("2d", { willReadFrequently: true }), N = 16 * 9; k.canvas.width = 16; k.canvas.height = 9;
  const lin = v => (v <= 10 ? v / 3294 : ((v / 255 + 0.055) / 1.055) ** 2.4); let schlimm = 0, wo = "";
  for (const s of L.szenen(art, id)) {
    L.beginne(s); const reihe = [];
    for (let t = 0; t < Math.min(s.takte, 150); t += 2) { L.weiter(s, 2, 2); k.drawImage(L.cv, 0, 0, 16, 9); const d = k.getImageData(0, 0, 16, 9).data; reihe.push(Array.from({ length: N }, (_, i) => 0.2126 * lin(d[i * 4]) + 0.7152 * lin(d[i * 4 + 1]) + 0.0722 * lin(d[i * 4 + 2]))); }
    // je Feld die Umkehrpunkte mit genug Hub, dann je Bild zählen, wie viele Felder gleichzeitig umkehren
    const kehr = reihe.map(() => 0);
    for (let i = 0; i < N; i++) { let ext = reihe[0][i], dir = 0; for (let n = 1; n < reihe.length; n++) { const v = reihe[n][i]; if (dir >= 0 && v > ext) ext = v; else if (dir <= 0 && v < ext) ext = v; const hub = Math.abs(v - ext); if (hub >= 0.1 && Math.min(v, ext) < 0.8) { kehr[n]++; dir = v > ext ? 1 : -1; ext = v; } } }
    for (let n = 0; n < kehr.length; n++) { let w = 0; for (let q = n; q < Math.min(kehr.length, n + 30); q++) { const um = kehr[q] + (kehr[q + 1] || 0); if (um >= N / 4) { w++; q++; } } if (w / 2 > schlimm) { schlimm = w / 2; wo = s.name; } }
  }
  return { schlimm, wo };
};

for (const [art] of Object.entries(ARTEN)) {
  const da = ALLE.filter(x => x.art === art && art !== "toene"); if (!da.length) continue;
  test(`${art}: jede Szene zeichnet ohne Fehler (hohe und schnelle Grafik, 1280x720 und 568x320, mit und ohne Bewegung)`, async () => {
    const maengel = [];
    for (const [breit, hoch, ruhig, stufe, nurVorrat] of [[1280, 720, false, true, false], [568, 320, false, false, false], [844, 390, true, true, true], [568, 320, true, false, true]]) {
      const liste = da.filter(x => !nurVorrat || NUR || x.status === "vorrat"); if (!liste.length) continue;
      const b = await oeffne({ breit, hoch, ruhig });
      for (const x of liste) { const r = await b.page.evaluate(PROBE, [art, x.id, stufe, !!NUR || x.status === "vorrat"]); r.push(...b.fehler.splice(0)); maengel.push(...r.map(t => `${art}/${x.id} (${breit}x${hoch}${ruhig ? ", ruhig" : ""}${stufe ? "" : ", schnell"}): ${t}`)); }
      await b.close();
    }
    assert.deepEqual(maengel, []);
  });
}

// Bildmaße, in denen die Anzeige tief ins Bild reicht oder kaum Himmel bleibt: Breite, Höhe, Knöpfe unter dem Feld, sicherer
// Bereich oben, weniger Bewegung
const MASSE = [[1280, 170, 0, 0, false], [1280, 170, 0, 0, true], [844, 330, 104, 0, false], [568, 170, 0, 0, true], [2400, 300, 0, 0, false], [390, 844, 104, 59, false], [160, 90, 0, 0, true]];
/** Alle Augenblicke eines Spiels in einem Bildmaß: Ruhe, Jubel beider Seiten, Aufwärmen, Wiederholung, Standbild, Vorschau */
const AUGENBLICKE = ([liste, knoepfe, oben, stufen]) => {
  const L = window.labor, out = [], P = CanvasRenderingContext2D.prototype; let krumm = null;
  // Werte, die keine Zahl sind, verschluckt der Canvas ohne Fehler: dann fehlt etwas im Bild
  if (!window.labWache) { window.labWache = { an: null }; for (const n of Object.getOwnPropertyNames(P)) { const d = Object.getOwnPropertyDescriptor(P, n); if (typeof d.value === "function") P[n] = function (...a) { if (a.some(v => typeof v === "number" && !Number.isFinite(v))) window.labWache.an?.(`${n}(${a.join(", ")})`); return d.value.apply(this, a); }; } }
  window.labWache.an = t => { krumm ??= t + (new Error().stack || "").split("\n")[3]; };
  L.rand(knoepfe, oben);
  for (const [art, id] of liste) for (const hoch of stufen) {
    let wo = ""; const los = (name, f) => { wo = name; krumm = null; try { f(); if (krumm) out.push(`${art}/${id}${hoch ? "" : ", schnell"}, ${wo}: keine Zahl in ${krumm}`); } catch (e) { out.push(`${art}/${id}${hoch ? "" : ", schnell"}, ${wo}: ${e.message} ${(e.stack || "").split("\n").slice(1, 3).join(" ")}`); } };
    const bis = (sek, mehr) => { const n = Math.round(sek * 60); L.lauf(n, n + 1); L.zeichne(sek, mehr); }, jubel = mehr => { for (const i of [0, 1]) { L.tor(i); for (const s of [0.05, 0.3, 0.4, 0.5, 0.8, 1]) bis(s, mehr); } };
    for (const s of L.szenen(art, id)) los(s.name, () => { L.beginne(s, { hoch }); if (s.statt) L.weiter(s, s.bild); else bis(s.bild / 60); });
    const w = { arena: id, layout: art === "arenen" ? 0 : "off", hoch }, klein = { ...w, regeln: { field: 0.82 } }, warm = { bar: oben + 60, under: oben + 110 };
    los("jubel", () => { L.offen(w); jubel(); });
    if (art === "arenen") los("kleines Feld", () => { L.offen(klein); jubel(); });
    los("aufwärmen", () => { L.offen(w); L.zeichne(1 / 60, { warm }); jubel({ warm }); });
    los("wiederholung", () => { L.offen(w); L.tor(0); const replay = Array.from({ length: 40 }, () => { L.lauf(2, 3); return JSON.parse(JSON.stringify(L.B.st)); }); for (const q of [0, 0.5, 1]) L.zeichne(0.5, { replay, replayFrac: q }); });
    los("standbild", () => { L.offen(w); L.zeichne(1 / 60, { still: true, noHud: true }); });
    if (hoch) for (const [b, h] of [[240, 150], [480, 270], [80, 46], [220, 118]]) los(`vorschau ${b}x${h}`, () => { L.arenaThumb(id, b, h); });
  }
  L.rand();
  return out;
};
test("Arenen und Modi zeichnen in jedem Bildmaß: Bildschirmtastatur, Handy im Browser, sehr breite, schmale und winzige Fenster", async () => {
  const liste = ALLE.filter(x => ["arenen", "modi"].includes(x.art)).map(x => [x.art, x.id]), maengel = []; if (!liste.length) return;
  await Promise.all(MASSE.map(async ([breit, hoch, knoepfe, oben, ruhig]) => {
    const b = await oeffne({ breit, hoch, ruhig });
    for (const x of liste) maengel.push(...[...await b.page.evaluate(AUGENBLICKE, [[x], knoepfe, oben, [true, false]]), ...b.fehler.splice(0)].map(t => `${breit}x${hoch}${ruhig ? ", ruhig" : ""}: ${t}`));
    await b.close();
  }));
  assert.deepEqual(maengel, []);
});

test("Ein hoher Ball und sein Pfeil liegen über der Anzeige, nicht unsichtbar dahinter", { skip: !!NUR }, async () => {
  for (const [breit, hoch] of [[1280, 720], [844, 390], [568, 320]]) {
    const b = await oeffne({ breit, hoch, ruhig: true });
    const r = await b.page.evaluate(async () => {
      const L = window.labor, { W } = await import("/js/content/config.js"), c = L.cv.getContext("2d"), out = {};
      for (const arena of ["stadion", "hof", "teppich"]) {
        L.offen({ arena, bots: null }); const { s, oy } = L.viewInfo(), k = L.cv.width / L.viewInfo().cw, mitte = (Math.max(8, 31 - 28 * s) - oy) / s + 28;
        /** Geänderte Bildpunkte auf der Leiste gegenüber einem Ball am Boden */
        const leiste = y => { Object.assign(L.B.st.b, { x: W / 2 + 130, y, vx: 0, vy: 0 }); L.zeichne(); L.zeichne(); return c.getImageData((W / 2 + 100) * s * k, ((mitte - 22) * s + oy) * k, 60 * s * k, 44 * s * k).data; };
        const leer = leiste(500), anders = y => { const d = leiste(y); let n = 0; for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - leer[i]) + Math.abs(d[i + 1] - leer[i + 1]) + Math.abs(d[i + 2] - leer[i + 2]) > 120) n++; return n / (d.length / 4); };
        out[arena] = { ball: anders(mitte), pfeil: anders(-250), frei: anders(300), pfeilhoehe: Math.max(-40, -oy / s) + 26 - mitte };
      }
      return out;
    });
    for (const [arena, q] of Object.entries(r)) {
      const wo = `${arena} ${breit}x${hoch}: ${JSON.stringify(q)}`;
      assert.ok(q.ball > 0.2, wo); assert.ok(q.frei < 0.02, wo); if (Math.abs(q.pfeilhoehe) < 20) assert.ok(q.pfeil > 0.03, wo);
    }
    assert.deepEqual(b.fehler, []); await b.close();
  }
});
test("nichts blitzt öfter als dreimal in der Sekunde", async () => {
  const b = await oeffne({ breit: 640, hoch: 360 }), zu = [];
  for (const x of ALLE.filter(q => q.art !== "toene" && (NUR || q.status === "vorrat" || q.art === "tore"))) { const r = await b.page.evaluate(BLITZE, [x.art, x.id]); if (r.schlimm > 3) zu.push(`${x.art}/${x.id}, ${r.wo}: ${r.schlimm} in einer Sekunde`); }
  await b.close(); assert.deepEqual(zu, []);
});

test("neue Inhalte kosten höchstens das Anderthalbfache vergleichbarer vorhandener", async () => {
  const b = await oeffne({ breit: 844, hoch: 390 }), zu = [];
  for (const art of Object.keys(ARTEN).filter(a => a !== "toene")) {
    const ids = ALLE.filter(x => x.art === art && (NUR || x.status === "vorrat")).map(x => x.id); if (!ids.length) continue;
    let r = await messen(b.page, art, ids, 3); const lang = r.werte.filter(w => w.verhaeltnis > 1.5).map(w => w.id);
    if (lang.length) { r = await messen(b.page, art, lang, 7); zu.push(...r.werte.filter(w => w.verhaeltnis > 1.5).map(w => `${art}/${w.id}: ${w.verhaeltnis.toFixed(2)}-mal so lang (${w.ms.toFixed(1)} ms)`)); }   // Ausreißer nachmessen
  }
  await b.close(); assert.deepEqual(zu, []);
});

test("Karten schneiden Schuhe und Bälle nicht ab (sonst umfang in bild.js eintragen)", async () => {
  const l = ALLE.filter(x => ["schuhe", "baelle"].includes(x.art) && (NUR || x.status === "vorrat")).map(x => [x.art, x.id]); if (!l.length) return;
  const { page, ctx } = await openPage(env, {}, { query: "?inhalte=alle" });
  const zu = await page.evaluate(async liste => {
    const A = await import("/js/ui/render/art.js"), S = await import("/js/ui/screens/shop.js");
    // deckende Bildpunkte in der äußersten Reihe
    const rand = c => { const { width: w, height: h } = c, d = c.getContext("2d").getImageData(0, 0, w, h).data; let n = 0; for (let i = 0; i < w * h; i++) { const x = i % w, y = (i - x) / w; if ((!x || !y || x === w - 1 || y === h - 1) && d[i * 4 + 3] > 90) n++; } return n; };
    return liste.flatMap(([art, id]) => (art === "baelle" ? [60, 84].map(p => S.ballCanvas(id, p)) : [A.shoeCanvas(id, 52), A.shoeShowcase(id, 160, 100)]).filter(c => rand(c) > 0).map(c => `${art}/${id} bei ${c.width}x${c.height}`));
  }, l);
  await ctx.close(); assert.deepEqual(zu, []);
});

test("Freigabe: die normale Seite zeigt nur Aktives, die Testfassung alles; Unbekanntes im Spielstand fällt zurück", { skip: !!NUR }, async () => {
  const zaehle = p => p.evaluate(async () => { const C = await import("/js/content/config.js"), K = await import("/js/content/cosmetics.js"), D = await import("/js/content/bestand.js"), { S } = await import("/js/app/profile.js"); return { koepfe: C.CHARS.length, arenen: C.ARENAS.length, baelle: C.BALLS.length, tore: K.COSMETICS.filter(c => c.kind === "goalfx").length, alle: Object.fromEntries(["koepfe", "arenen", "baelle", "tore"].map(a => [a, D.jeder(a).length])), test: D.TESTFASSUNG, char: S.char, arena: S.arena, besitz: S.chars.length, cos: S.cos }; });
  const soll = Object.fromEntries(["koepfe", "arenen", "baelle", "tore"].map(a => [a, inhalte().filter(x => x.art === a && x.status === "aktiv").length]));
  const a = await openPage(env, {}, { save: { char: "gibtsnicht", arena: "gibtsnicht", ball: "gibtsnicht", chars: ["kalle", "yuki", "bolt", "gibtsnicht"], cos: ["goalfx:gibtsnicht"], equip: { goalfx: "goalfx:gibtsnicht", shoes: "shoes:gibtsnicht", frame: "frame:gibtsnicht", emotes: ["emote:gibtsnicht", null, null, null] } } });
  const n = await zaehle(a.page); assert.equal(n.test, false); for (const k of Object.keys(soll)) assert.equal(n[k], soll[k], k);
  assert.equal(n.char, "kalle"); assert.equal(n.arena, "stadion"); assert.ok(n.cos.includes("goalfx:gibtsnicht"), "Besitz bleibt stehen");
  await a.page.evaluate(async () => { const { startMode } = await import("/js/app/modes.js"); startMode?.("quick"); }); await a.page.waitForTimeout(800);
  assert.deepEqual(a.errors, []); await a.ctx.close();
  const t = await openPage(env, {}, { query: "?inhalte=alle" }), m = await zaehle(t.page);
  assert.equal(m.test, true); for (const k of Object.keys(soll)) assert.equal(m[k], m.alle[k], k); assert.equal(m.besitz, m.alle.koepfe, "Testfassung: alles gehört einem");
  assert.deepEqual(t.errors, []); await t.ctx.close();
});
