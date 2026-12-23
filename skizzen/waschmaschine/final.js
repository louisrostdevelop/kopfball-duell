// Schleudergang: eine lebendige Waschmaschine plumpst aufs Feld, schlürft den Gegner ein, schleudert ihn durch und
// spuckt ihn als riesige Fusselkugel wieder aus. Eine Fluse kitzelt ihn, er niest ihr den ganzen Flausch ins Gesicht: Jetzt trägt sie Vollbart
import { GOAL_W, INK, TAU, W, at, back, blit, box, clamp, drawHead, einmal, ell, eo, feld, glow, inside, layer, mix, poly, rand, rng, shape, smooth, strich, welt } from "/skizzen/h.js";

const R = 86, CY = -122, D = 272, KY = -152, KOPF = 74;   // Trommel: Radius und Höhe; Kugel: Abstand zur Maschine, Höhe, Kopfradius
const RUMS = 0.16, SCHLUCK = 0.19, ZU = 0.36, DRUCK = 0.6, AUF = 0.72, FLUSE = 0.84, LUFT = 0.99, NIES = 1.12, KLATSCH = 1.28;
const FARBE = [["#ee6a14", "#ff9838", "#ffc861"], ["#0c9fc4", "#35d6f0", "#a4f4ff"]], WEISS = ["#8fa8d0", "#cfdef5", "#fff"];   // Flausch in der Farbe des Gegners; Staub, Dampf und Fluse
const feldX = (s, k) => (s.pos.length ? (s.pos[k] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir / s.gr : k === s.i ? 300 : 650);
/** 0 bis 1 in der Zeit von a bis b */
const zeit = (s, a, b) => clamp((s.t - a) / (b - a), 0, 1);
/** Das Standbild erscheint und geht als Ganzes: halb durchsichtig schiene das Feld durch die Figuren */
const ganz = (c, s, fn) => { if (s.deck >= 0.5) feld(c, s, () => { c.globalAlpha = 1; fn(); }); };
/** Alles steht relativ zur Maschine; die Kugel fliegt immer nach rechts, s.f spiegelt */
const buehne = (c, s, fn) => ganz(c, s, () => { c.translate(s.X, 0); c.scale(s.f, 1); fn(); });
const schatten = (c, x, b) => { c.fillStyle = "rgba(0,0,20,.28)"; c.beginPath(); c.ellipse(x, 3, Math.max(0, b), 12, 0, 0, TAU); c.fill(); };

// ---------- Flausch ----------
/** Bauschiger Rand: n ungleiche Wülste zwischen r0 und r1 */
const bausch = (n, r0, r1, seed) => c => {
  const z = rng(seed), l = Array.from({ length: n }, (_, i) => (i + z(-0.22, 0.22)) / n * TAU), p = (u, r) => [Math.cos(u) * r, Math.sin(u) * r];
  c.moveTo(...p(l[0], r0));
  l.forEach((u, i) => { const v = i < n - 1 ? l[i + 1] : l[0] + TAU, h = r0 + (r1 - r0) * 1.33 * z(0.7, 1.15); c.bezierCurveTo(...p(mix(u, v, -0.12), h), ...p(mix(u, v, 1.12), h), ...p(v, r0)); });
  c.closePath();
};
/** Wolkenhaufen aus Kreisen [x, y, r]: Kontur, Fläche, helle Oberseite */
const haufen = (c, l, dunkel, hell, linie, lw, ein) => {
  const zug = (o, d) => { c.beginPath(); for (const [x, y, r] of l) { c.moveTo(x + r - d, y - o); c.arc(x, y - o, r - d, 0, TAU); } };
  zug(0, 0); strich(c, lw * 2, linie); c.fillStyle = dunkel; c.fill(); zug(ein * 0.6, ein); c.fillStyle = hell; c.fill();
};
/** Flocke in drei Tönen f, etwa r groß; Krümel unter 5 fallen weg */
const fussel = (c, f, x, y, r, rot) => r > 5 && at(c, x, y, rot, r / 24, () => blit(c, layer("wm-fussel" + f[1], -34, -34, 34, 34, k => {
  haufen(k, [[-11, -7, 12], [7, -11, 13], [13, 6, 11], [-3, 11, 13], [-14, 6, 9], [0, 0, 12]], f[1], f[2], INK, 3.5, 5);
  k.beginPath(); for (const [x0, y0, o] of [[-8, -5, 0.2], [8, -7, -0.3], [2, 9, 0.4]]) { k.moveTo(x0 + Math.cos(o) * 6, y0 + Math.sin(o) * 6); k.arc(x0, y0, 6, o, o + 2.6); } strich(k, 2.5, f[0]);
}, 2)));
/** Staub am Boden: Wölkchen quellen nach beiden Seiten weg, k 0 bis 1 */
const wolken = (c, x, b, k) => { if (k > 0 && k < 1) for (let i = 0; i < 6; i++) { const v = i % 2 ? 1 : -1, j = i >> 1; fussel(c, WEISS, x + v * (b * (0.72 + j * 0.1) + eo(k) * (24 + j * 34)), -12 - j % 2 * 12 - k * 14, (32 - j * 6) * Math.sin(Math.PI * k ** 0.6), v * k * 2 + i); } };
const socke = c => blit(c, layer("wm-socke", -40, -52, 60, 48, k => {
  const p = q => { q.moveTo(-26, -40); q.lineTo(14, -40); q.lineTo(12, 2); q.quadraticCurveTo(48, 2, 48, 24); q.quadraticCurveTo(46, 40, 18, 40); q.lineTo(-8, 40); q.quadraticCurveTo(-30, 38, -27, 12); q.closePath(); };
  shape(k, p, "#ff4f7d", null); inside(k, p, () => { k.fillStyle = "#fff"; k.fillRect(-40, -24, 80, 11); k.fillRect(-40, -3, 80, 11); k.beginPath(); k.ellipse(48, 26, 16, 20, 0, 0, TAU); k.ellipse(-24, 36, 16, 16, 0, 0, TAU); k.fill(); });
  shape(k, p, null, INK, 5); shape(k, box(-32, -48, 52, 15, 6), "#fff", INK, 4.5);
}));
const schuh = (c, col) => blit(c, layer("wm-schuh" + col, -36, -36, 46, 8, k => {
  shape(k, q => { q.moveTo(-24, -28); q.lineTo(2, -30); q.quadraticCurveTo(10, -18, 26, -16); q.quadraticCurveTo(42, -12, 40, 0); q.lineTo(-26, 0); q.closePath(); }, col, INK, 4.5);
  shape(k, box(-28, -6, 70, 9, 4), "#fff", INK, 3.5); k.beginPath(); k.moveTo(2, -20); k.lineTo(12, -26); k.moveTo(11, -14); k.lineTo(20, -20); strich(k, 4, "#fff");
}));

// ---------- Maschine ----------
const korpus = c => blit(c, layer("wm-korpus", -136, -266, 136, 8, k => {
  for (const x of [-84, 84]) shape(k, box(x - 24, -20, 48, 24, 8), "#3a2f63", INK, 5);
  const p = box(-124, -254, 248, 240, 34);
  shape(k, p, "#8e6bff", null); inside(k, p, () => { k.fillStyle = "#6a47d8"; k.fillRect(-124, -40, 248, 30); k.fillRect(98, -254, 30, 250); k.fillStyle = "#bba6ff"; k.fillRect(-124, -254, 248, 12); });
  shape(k, p, null, INK, 7); shape(k, box(-112, -238, 44, 22, 7), "#fff", INK, 4); k.beginPath(); k.moveTo(-100, -227); k.lineTo(-80, -227); strich(k, 4, INK);
}));
/** Blick in die Trommel; voll: so weit füllt der Flausch sie aus */
function trommel(c, s, w, drin, voll) {
  inside(c, ell(0, 0, R), () => {
    at(c, 0, 0, w * 0.6, 1, () => blit(c, layer("wm-trommel", -90, -90, 90, 90, k => {
      shape(k, ell(0, 0, 90), "#6fa3dd", null); k.fillStyle = "#4a78b8"; k.beginPath(); for (let i = 0; i < 3; i++) for (let j = 0; j < 6 + i * 6; j++) { const r = 22 + i * 24, u = j / (6 + i * 6) * TAU, x = Math.cos(u) * r, y = Math.sin(u) * r; k.moveTo(x + 5, y); k.arc(x, y, 5, 0, TAU); } k.fill();
      for (let i = 0; i < 3; i++) at(k, 0, 0, i / 3 * TAU + 0.5, 1, () => shape(k, poly([[66, -12], [94, -18], [94, 18], [66, 12]]), "#c9defa", INK, 4));
    })));
    if (!drin) { const g = c.createRadialGradient(0, 0, R * 0.2, 0, 0, R); g.addColorStop(0, "rgba(16,20,60,.72)"); g.addColorStop(1, "rgba(16,20,60,.25)"); c.fillStyle = g; c.fillRect(-R, -R, 2 * R, 2 * R); return; }
    c.fillStyle = "#38b6ff"; c.beginPath(); c.moveTo(-R, R); for (let i = 0; i <= 8; i++) c.lineTo(-R + i * R / 4, 28 + Math.sin(i * 1.4 + s.t * 14) * 8 + (i - 4) * 4 * Math.sin(s.t * 17)); c.lineTo(R, R); c.fill();
    at(c, Math.cos(w + 2.6) * 60, Math.sin(w + 2.6) * 60, w + 1, 0.8, () => socke(c));
    if (voll > 0) at(c, 0, 0, w * 0.3, voll, () => shape(c, bausch(11, 74, 100, 3), FARBE[1 - s.i][1], INK, 5));
    at(c, Math.cos(w) * 12, Math.sin(w) * 12, voll > 0.6 ? 0 : w + 1.6, 1, () => drawHead(c, s.gegner, 0, 0, 54, { dir: 1, mood: "sad", look: w * 2, t: s.t }), 1 + voll * 0.12);
    if (voll > 0.3) return;
    c.fillStyle = "#fff"; c.beginPath(); for (let i = 0; i < 9; i++) { const u = Math.PI * (0.06 + i * 0.11), r = 13 + i * 5 % 9; c.moveTo(Math.cos(u) * 82 + r, Math.sin(u) * 80); c.arc(Math.cos(u) * 82, Math.sin(u) * 80 + Math.sin(s.t * 13 + i * 2) * 5, r, 0, TAU); } c.fill();
  });
}
/** Tür mit Scharnier links: auf 0 zu, 1 offen. Offen steht sie schmal neben der Maschine, ihr Glas deckt dann, was dahinter liegt */
const tuer = (c, auf) => {
  const k = Math.cos(auf * 1.95), b = Math.max(4, Math.abs(k) * (R + 9)), x = (k - 1) * (R + 9) - 5 * auf, bogen = (r, a, e) => { c.beginPath(); c.ellipse(x, 0, b * r, (R + 9) * r, 0, a, e); };
  bogen(1, 0, TAU); c.fillStyle = k > 0 ? "rgba(200,240,255,.14)" : "#9fd6f2"; c.fill(); strich(c, 31, INK); strich(c, 20, "#fff");
  bogen(0.97, 0.3, 1.9); strich(c, 6, "#c9d2ee"); bogen(0.72, 3.5, 4.3); strich(c, 8, "#fff");
  shape(c, box(x + k * (R + 9) - 8, -17, 16, 34, 6), "#ffe14d", INK, 4);
};
/** Froschaugen auf dem Deckel: dx, dy Blick; auf 0 zugekniffen, 1 normal, größer: erschrocken; lid: so weit hängt es stolz herab */
function augen(c, dx, dy, auf, pup, lid = 0) {
  for (const f of [-1, 1]) at(c, f * 31, -256, 0, 1, () => {
    const g = 0.85 + 0.15 * auf; shape(c, ell(0, 0, 29 * g, 31 * g), auf < 0.3 ? "#8e6bff" : "#fff", INK, 5);
    if (auf < 0.3) { c.beginPath(); c.moveTo(-f * 13, -12); c.lineTo(f * 11, 0); c.lineTo(-f * 13, 12); strich(c, 6, INK); return; }
    shape(c, ell(dx * 13, dy * 14, pup), INK, null); shape(c, ell(dx * 13 + pup * 0.35, dy * 14 - pup * 0.4, pup * 0.34), "#fff", null);
    if (lid) { inside(c, ell(0, 0, 29 * g, 31 * g), () => shape(c, box(-40, -60, 80, 29 + 62 * lid, 0), "#8e6bff", INK, 5)); shape(c, ell(0, 0, 29 * g, 31 * g), null, INK, 5); }
  });
}

// ---------- Gesicht ----------
/** Verdatterte Miene über dem Kopf mit Radius r (dir -1): Glubschaugen schauen auf den Punkt bx, by; mund 0 bis 1 offen */
function miene(c, r, bx, by, zu, mund) {
  const x = -0.14 * r;
  if (!zu) for (const f of [-1, 1]) {
    const ex = x + f * 0.29 * r, ey = -0.1 * r, d = Math.hypot(bx - ex, by - ey) || 1;
    shape(c, ell(ex, ey, 0.27 * r, 0.33 * r), "#fff", INK, 4); shape(c, ell(ex + (bx - ex) / d * 0.13 * r, ey + (by - ey) / d * 0.17 * r, 0.1 * r), INK, null);
    c.beginPath(); c.moveTo(ex - f * 0.14 * r, -0.62 * r); c.quadraticCurveTo(ex + f * 0.06 * r, -0.68 * r, ex + f * 0.22 * r, -0.5 * r); strich(c, 7, INK);
  }
  const p = ell(x, mix(0.5, 0.52, mund) * r, mix(0.2, 0.34, mund) * r, mix(0.17, 0.36, mund) * r);
  shape(c, p, "#7a1f2b", null); if (mund) inside(c, p, () => shape(c, ell(x, 0.88 * r, 0.24 * r, 0.16 * r), "#ff7d8e", null)); shape(c, p, null, INK, 5);
}
/** Der Flausch im Flug: ein Ring, genau so groß wie die Tür */
const kringel = (k, l, d, col) => { k.beginPath(); for (const [x, y, r] of l) { k.moveTo(x + r * d, y); k.arc(x, y, r * d, 0, 3.6); } strich(k, 4.5, col); };
const ring = (c, f) => blit(c, layer("wm-ring" + f[1], -150, -150, 150, 150, k => {
  const l = Array.from({ length: 13 }, (_, i) => [Math.cos(i / 13 * TAU) * 102, Math.sin(i / 13 * TAU) * 102, 29 + i % 2 * 6]);
  haufen(k, l, f[1], f[2], INK, 6, 7); kringel(k, l, 0.4, f[0]);
}));
/** Vollbart mit Zwirbelschnurrbart: Die Trommel bleibt dazwischen als lachender Mund offen */
const bart = (c, f, zwirbel) => {
  blit(c, layer("wm-bart" + f[1], -160, -120, 160, 130, k => {
    const l = Array.from({ length: 11 }, (_, i) => { const v = -0.55 + i / 10 * (Math.PI + 1.1), m = Math.sin(i / 10 * Math.PI); return [Math.cos(v) * 100, Math.sin(v) * 80 + 4, 18 + 22 * m]; });
    haufen(k, l, f[1], f[2], INK, 6, 8); kringel(k, l, 0.42, f[0]);
  }));
  for (const v of [-1, 1]) at(c, 0, -56, v * zwirbel, v, () => blit(c, layer("wm-zwirbel" + f[1], -12, -56, 150, 44, k => {
    shape(k, q => { q.moveTo(-4, -20); q.bezierCurveTo(22, -50, 64, -44, 84, -16); q.bezierCurveTo(98, 2, 118, -10, 112, -42); q.bezierCurveTo(150, -6, 124, 38, 78, 32); q.bezierCurveTo(42, 30, 14, 20, -4, 8); q.closePath(); }, f[2], INK, 6);
    k.beginPath(); k.moveTo(24, -12); k.quadraticCurveTo(56, -18, 74, 6); k.moveTo(20, 4); k.quadraticCurveTo(44, 6, 62, 18); strich(k, 4.5, f[0]);
  })), 1);
};

/** Freudenhüpfer des Schützen: Schreck beim Plopp, Lachen nach dem Niesen */
const huepf = t => (t > NIES + 0.04 ? Math.abs(Math.sin((t - NIES - 0.04) * 15)) * 40 : t > AUF && t < AUF + 0.2 ? Math.sin((t - AUF) / 0.2 * Math.PI) * 26 : 0);
// Für die echten Köpfe: ab wann der Gegner in der Maschine steckt, ob der Schütze beiseitegeht (dann zeichnet ihn die Szene), wohin er schaut
let regie = {};
const WEG = { dy: 4000, feet: true };   // weit unter dem Bild
export const react = {
  schleuder: (p, r, k) => (k > regie.ab && k < 1.6 ? WEG : {}),
  zuschauer: (p, r, k) => (k > 1.6 ? {} : regie.geht ? WEG : { dy: regie.ruhig ? 0 : -huepf(k), feet: true, dir: regie.blick, mood: regie.ruhig || k > AUF ? "happy" : undefined }),
};

export default {
  dur: 1.6, still: 0.97, hoch: 358, react: { opp: "schleuder", me: "zuschauer" },
  start(s, a) {
    // Platz und Richtung nah am Gegner: Tür frei vom Tor, Schütze neben allem im Bild; reicht der Platz nicht, geht er beiseite
    const m = feldX(s, s.i), o = feldX(s, 1 - s.i), breit = 1110 / s.gr, kopf = 58 / s.gr; let best = 1e9;
    for (const f of [1, -1]) for (let x = 200; x <= 900; x += 10) {
      const lo = Math.min(x - f * 185, x + f * 423), hi = Math.max(x - f * 185, x + f * 423); if (lo < 70 || hi > breit + 165 / s.gr) continue;
      for (const q of [m, lo - kopf - 30, hi + kopf + 30]) {
        const k = Math.abs(q - m) + (q === m ? 0 : 400) + Math.max(0, kopf + 35 - Math.max(lo - q, q - hi)) * 5 + Math.abs(x - o) * 0.4;
        if (k < best && q <= breit && q >= Math.min(m, 60) && (q < lo - kopf || q > hi + kopf)) { best = k; Object.assign(s, { X: x, f, platz: q, start: m }); }
      }
    }
    regie = { ab: a.calm ? 0 : SCHLUCK, ruhig: a.calm, geht: s.platz !== m, blick: Math.sign(s.X - m) * s.dir };
    s.von = (o - s.X) * s.f;
  },
  back(c, s, a) {
    const t = s.t, f = FARBE[1 - s.i], fall = zeit(s, 0, RUMS) ** 2, offen = t < ZU - 0.04 || t > AUF, w = 5 + 17 * zeit(s, ZU, AUF) ** 1.3, u = t - AUF, n = t - KLATSCH;
    einmal(s, "rums", RUMS, () => a.shake(16));
    einmal(s, "klapp", ZU, () => a.shake(6));
    einmal(s, "plopp", AUF, () => a.shake(20));
    einmal(s, "hatschi", NIES, () => a.shake(8));
    einmal(s, "klatsch", KLATSCH, () => a.shake(16));
    // Schleudern: drei Hüpfer mit Kippen; dann duckt sie sich, bläht sich auf und spuckt.
    const q = zeit(s, ZU, DRUCK) * 3, ph = q % 1, an = q > 0 && q < 3, hop = an ? Math.sin(ph * Math.PI) * (8 + 3 * Math.floor(q)) : 0, druck = smooth(zeit(s, DRUCK, AUF - 0.03)) * (u < 0 ? 1 : 0), nach = u > 0 ? Math.exp(-u * 8) : 0;
    const wucht = n > 0 ? Math.exp(-n * 9) : 0, geduckt = 0.05 * smooth(zeit(s, LUFT, NIES)) + 0.16 * smooth(zeit(s, 1.4, 1.47)) - 0.18 * smooth(zeit(s, 1.51, 1.58));   // Kopf einziehen vor dem Nieser, am Ende Verbeugung unter dem abziehenden Tor-Band
    const kipp = an ? (Math.floor(q) % 2 ? 1 : -1) * 0.12 * Math.sin(ph * Math.PI) : -0.13 * druck + 0.16 * nach * Math.cos(u * 24) - 0.2 * wucht * Math.cos(n * 26);
    const st = t > RUMS && t < 0.34 ? 0.17 * Math.exp(-(t - RUMS) * 16) * Math.cos((t - RUMS) * 34) : an ? (ph < 0.16 || ph > 0.88 ? 0.07 : 0) : 0.12 * druck - 0.1 * nach * Math.cos(u * 26) + geduckt;
    const zit = a.calm ? 0 : (an ? 2.5 : 4 * druck) * Math.sin(t * 70);
    buehne(c, s, () => {
      schatten(c, 0, 128 * (0.4 + 0.6 * fall) - hop); wolken(c, 0, 150, zeit(s, RUMS, RUMS + 0.3));
      at(c, zit, -hop - 600 * (1 - fall), kipp, 1 + st - geduckt * 0.6, () => {
        korpus(c);
        at(c, 92, -227, w * 0.8, 1, () => { shape(c, ell(0, 0, 15), "#ffe14d", INK, 4.5); c.beginPath(); c.moveTo(0, -1); c.lineTo(0, -10); strich(c, 4.5, INK); });
        at(c, 0, CY, 0, 1 + 0.05 * druck, () => { c.beginPath(); c.arc(0, 0, R + 5, 0, TAU); strich(c, 16, INK); strich(c, 7, "#3a2f63"); trommel(c, s, w, t > ZU - 0.02 && t < AUF, back(zeit(s, DRUCK - 0.04, AUF - 0.02))); tuer(c, t < RUMS ? 0.75 : !offen ? 0 : u > 0 ? back(Math.min(1, u / 0.13)) : 1 - smooth(zeit(s, ZU - 0.04, ZU))); });
        // Blick: zum Gegner, rollt beim Schleudern, kneift zu, staunt über die Kugel, sieht den Flausch kommen; dann stolz auf den Bart
        if (t < ZU) augen(c, clamp(s.von / 160, -0.9, 0.9), 0.5, 1.1, 13);
        else if (t < DRUCK) augen(c, Math.cos(w * 1.5), Math.sin(w * 1.5), 1.1, 12);
        else if (t < AUF + 0.04 || (n > 0 && n < 0.07)) augen(c, 0, 0, 0, 0);
        else if (n > 0) augen(c, 0.45, 0.35, 1.2, 13, 0.42 * smooth((n - 0.07) / 0.06));
        else augen(c, 0.9, 0.1, 1.5, a.calm ? 13 : t > NIES ? 7 : 9);
        if (n > 0) at(c, 0, CY, 0, 1 + 0.3 * Math.exp(-n * 16) * Math.cos(n * 40), () => bart(c, f, 0.09 * Math.sin(n * 24)));
      }, 1 - st);
      // Pling: kurze Strahlen über dem Deckel
      const pl = zeit(s, AUF - 0.08, AUF + 0.1); if (pl > 0 && pl < 1) { c.beginPath(); for (let i = 0; i < 5; i++) { const v = -Math.PI / 2 + (i - 2) * 0.42, r = 114 + 16 * pl; c.moveTo(Math.cos(v) * r, -168 + Math.sin(v) * r); c.lineTo(Math.cos(v) * (r + 20 * (1 - pl)), -168 + Math.sin(v) * (r + 20 * (1 - pl))); } strich(c, 15, INK); strich(c, 8, "#ffe14d"); }
      if (u > 0 && a.hi) glow(c, D, KY, 260, "255,255,255", 0.5 * eo(u / 0.2));
    });
    if (!a.calm && an && Math.floor(t * 30) !== s.takt) { s.takt = Math.floor(t * 30); a.P({ type: "dot", ...welt(s, s.X + rand(-100, 100), rand(-60, -10)), vx: rand(-260, 260), vy: rand(-380, -160), g: 1100, life: 0.45, size: rand(5, 10), col: s.takt % 2 ? "#fff" : "#8fdcff" }); }
  },
  front(c, s, a) {
    const t = s.t, u = t - AUF, n = t - NIES;
    if (regie.geht) ganz(c, s, () => {
      const k = a.calm ? 1 : zeit(s, 0, 0.34), lauf = k < 1 ? Math.abs(Math.sin(k * 9.4)) * 16 : a.calm ? 0 : huepf(t), x = mix(s.start, s.platz, smooth(k));
      schatten(c, x, 44 / s.gr);
      at(c, x, 0, 0, Math.sign(s.X - s.platz) / s.gr, () => { drawHead(c, s.ch, 0, -66 - lauf, 52, { dir: 1, mood: a.calm || u > 0 ? "happy" : undefined, t }); at(c, 2, -lauf, 0, 0.9, () => schuh(c, s.col)); }, 1 / s.gr);
    });
    buehne(c, s, () => {
      // Eingeschlürft: erst Luftsprung, dann lang gezogen in die Trommel
      if (t > SCHLUCK && t < ZU - 0.02) { const k = zeit(s, SCHLUCK, ZU - 0.02), e = k * k, x = mix(s.von, 0, e), y = mix(-62, CY, e) - Math.sin(k * Math.PI) * 66, zug = Math.sin(k * Math.PI) * 0.22, r0 = Math.sign(s.von) * -1.1 * k; at(c, x, y, r0 * 2, mix(1 / s.gr, 1, k) * (1 - zug), () => drawHead(c, s.gegner, 0, 0, 52, { dir: 1, mood: "sad", look: 2, t }), mix(1 / s.gr, 1, k) * (1 + zug)); }
      if (u <= 0) return;
      const raus = eo(u / 0.18), x = mix(20, D, raus);
      // Dampf quillt im Kranz aus der Trommel, die Maschine bleibt dahinter zu sehen
      const da = zeit(s, AUF, AUF + 0.24); if (da < 1) for (let i = 0; i < 8; i++) { const v = i / 8 * TAU + 0.3, r = 34 + eo(da) * (62 + i % 3 * 16); fussel(c, WEISS, Math.cos(v) * r + 30 * da, CY + 16 + Math.sin(v) * r * 0.7, (40 + i % 3 * 7) * Math.sin(Math.PI * da ** 0.5) + 0.1, v + da * 2); }
      if (n < 0) kugel(c, s, a, x, raus); else befreit(c, s, n);
      wolken(c, D, 120, zeit(s, AUF + 0.1, AUF + 0.4));
    });
  },
};

/** Die Fusselkugel: ploppt über ihr Maß hinaus, wabbelt aus; die Fluse segelt ihm auf die Nase, er holt Luft */
function kugel(c, s, a, x, raus) {
  const t = s.t, u = t - AUF, f = FARBE[1 - s.i], col = f[1], luft = smooth(zeit(s, LUFT, NIES - 0.03)), fl = zeit(s, FLUSE, LUFT - 0.03);
  const gr = (1 - 0.75 * Math.exp(-u * 16)) * (1 + luft * 0.09), wab = (a.calm ? 0 : 0.02 * Math.sin(t * 17)) + 0.13 * Math.exp(-u * 7) * Math.sin(u * 30) + luft * 0.06, rot = a.calm ? 0 : Math.sin(t * 9) * 0.035;
  schatten(c, x, 128 * raus);
  if (raus > 0.8) for (const v of [-1, 1]) at(c, x + v * 40 - 7, Math.min(0, (gr - 1) * 146), 0, 1.25, () => schuh(c, col));
  at(c, x + luft * (10 + Math.sin(t * 60) * 2.5), mix(CY, KY, raus) - Math.sin(Math.min(1, u / 0.2) * Math.PI) * 10, luft * 0.12, gr * (1 + Math.max(wab, -0.02)), () => {
    at(c, 0, 0, rot, 1, () => blit(c, layer("wm-flausch" + col, -176, -166, 176, 166, k => {
      shape(k, bausch(17, 118, 146, 21), f[0], INK, 7); k.translate(-4, -7); shape(k, bausch(16, 108, 136, 8), col, null); shape(k, bausch(14, 88, 116, 14), f[2], null);
      const z = rng(6); k.beginPath(); for (let i = 0; i < 17; i++) { const v = i / 17 * TAU + z(-0.1, 0.1), r = z(98, 122), px = Math.cos(v) * r, py = Math.sin(v) * r, b = z(8, 13), o = z(0, TAU); k.moveTo(px + Math.cos(o) * b, py + Math.sin(o) * b); k.arc(px, py, b, o, o + 3.8); } strich(k, 4.5, f[0]);
    })));
    // Die Fluse sinkt neben dem Auge herab und rutscht dann auf die Nasenspitze
    const fx = -12 - 68 * (1 - smooth((fl - 0.55) / 0.45)), fy = mix(-120, 19, smooth(fl / 0.75)), zu = luft > 0.25;
    at(c, 0, 2, -rot * 0.6, 1, () => { drawHead(c, s.gegner, 0, 0, KOPF, { dir: -1, mood: a.calm ? "happy" : "sad", blink: zu, t }); if (!a.calm) miene(c, KOPF, fl > 0 ? fx : -300, fl > 0 ? fy : 20, zu, luft); });
    // Kragen vor dem Kinn: er steckt mittendrin, das Gesicht bleibt frei
    at(c, 0, 0, rot, 1, () => blit(c, layer("wm-kragen" + col, -116, 30, 116, 136, k => {
      const l = [[-80, 58, 24], [-54, 82, 27], [-20, 96, 28], [18, 97, 29], [52, 83, 27], [80, 57, 23]]; haufen(k, l, col, f[2], f[0], 4.5, 7); kringel(k, l, 0.34, f[0]);
    })));
    at(c, 118, -44, 0.75 + Math.sin(t * 12) * 0.07 + wab, 1.05, () => socke(c));
    if (fl > 0 && !a.calm) fussel(c, WEISS, fx, fy, Math.min(1, fl * 6) * mix(20, 12, fl), Math.sin(fl * 9) * 0.8);
  }, gr * (1 - Math.max(wab, -0.02)));
}
/** Hatschi: Der Flauschring fliegt vor der Nieswolke zur Maschine; er prallt zurück, lacht und bekommt die Socke auf den Kopf */
function befreit(c, s, n) {
  const t = s.t, f = FARBE[1 - s.i], niest = n < 0.15, stoss = smooth((0.17 - n) / 0.06), sock = zeit(s, NIES, NIES + 0.19), plumps = zeit(s, NIES + 0.19, NIES + 0.37);
  const x = D + 75 * eo(n / 0.1), y = mix(KY, -84, zeit(s, NIES, NIES + 0.1) ** 2) - (niest ? 0 : Math.abs(Math.sin((n - 0.15) * 17)) * 14), st = 0.16 * Math.exp(-Math.max(0, n - 0.1) * 16) * Math.sin(Math.max(0, n - 0.1) * 40);
  schatten(c, x, 84);
  for (const v of [-1, 1]) at(c, x + v * 26 - 7, Math.min(0, (y + 84) * 0.7), 0, 1.25, () => schuh(c, f[1]));
  at(c, x, y, -0.22 * stoss + (niest ? 0 : Math.sin(n * 22) * 0.06), 1 + st, () => {
    drawHead(c, s.gegner, 0, 0, KOPF, { dir: -1, mood: niest ? "sad" : "happy", blink: niest, t });
    if (niest) miene(c, KOPF, 0, 0, true, 1); else if (sock === 1) at(c, 6, -75, -0.25 + 0.3 * Math.exp(-plumps * 5) * Math.sin(plumps * 16), 1.1, () => socke(c));
  }, 1 - st);
  if (sock < 1) at(c, mix(D + 118, x + 6, sock), mix(KY - 44, -160, sock) - Math.sin(sock * Math.PI) * 40, 0.75 - sock * (TAU + 1), 1.1, () => socke(c));
  const weg = 1 - (1 - zeit(s, NIES, KLATSCH)) ** 1.5, rx = mix(D, 0, weg), ry = mix(KY, CY, weg) - Math.sin(weg * Math.PI) * 14;
  if (weg < 1) {
    // Wölkchen in einer Reihe, vom Mund zum Ring hin immer größer
    for (let i = 4; i >= 0; i--) { const q = mix(0.75 * weg ** 3, 0.95, i / 4); fussel(c, WEISS, mix(x - 82, rx + 20, q), mix(y + 30, ry + 8, q), (16 + i * 9) * smooth(weg / 0.3), i + weg * 3); }
    const zug = Math.sin(weg * Math.PI) ** 0.6; at(c, rx, ry, -0.1 * zug, 1.06 - 0.34 * zug, () => ring(c, f), 1.06 + 0.06 * zug);
  }
  // Klatsch: Fetzen spritzen seitlich und unten vom Rand der Tür, die Augen bleiben frei
  const k = zeit(s, KLATSCH, KLATSCH + 0.2);
  if (k > 0 && k < 1) for (let i = 0; i < 7; i++) { const v = -0.35 + i / 6 * (Math.PI + 0.7), r = 138 + eo(k) * 60; fussel(c, f, Math.cos(v) * r, Math.min(-14, CY + Math.sin(v) * r * 0.9 + k * k * 40), 27 * (1 - k * k), v + k * 3); }
}

export const ton = ({ osc, noise }) => {
  osc("sine", 900, 260, 0.15, 0.14); osc("sine", 110, 42, 0.25, 0.7, RUMS);                                                      // Pfeifen, Rums
  osc("sine", 240, 1100, 0.15, 0.24, SCHLUCK); noise(0.05, 0.4, "bandpass", 1500, 1, ZU);                                        // Schlürf, Tür zu
  for (let i = 0; i < 3; i++) { osc("sine", 120, 65, 0.07, 0.5, ZU + 0.08 * i); noise(0.1, 0.25, "lowpass", 700 + i * 350, 1, ZU + 0.08 * i, 300); }
  osc("sine", 1568, 1568, 0.4, 0.2, AUF - 0.08); osc("sine", 190, 900, 0.11, 0.55, AUF);                                        // Pling, Plopp
  osc("sine", 1300, 700, 0.18, 0.08, FLUSE); noise(0.15, 0.2, "bandpass", 900, 1.5, LUFT, 2400);                                 // Fluse segelt, Luft holen
  noise(0.2, 0.6, "bandpass", 2600, 0.8, NIES, 700); osc("triangle", 620, 240, 0.14, 0.25, NIES);                                // Hatschi
  noise(0.12, 0.6, "lowpass", 900, 1, KLATSCH, 250); osc("sine", 300, 620, 0.09, 0.22, NIES + 0.19);                             // Klatsch, Socke landet
};
