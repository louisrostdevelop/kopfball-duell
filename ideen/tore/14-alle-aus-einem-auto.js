// Alle aus einem Auto: Aus dem Kugelauto steigt der Schütze, und zwar neunmal. Als Letztes kommt ein Huhn, und der Gegner trägt den Koffer.
import * as K from "../kit.js";
const { COL, GOAL_W, INK, TAU, W, at, aus, back, box, clamp, drawBall, drawHead, drawWornShoe, ell, eo, feld, glow, inside, lin, mix, poly, rohr, schatten, shape, smooth, star, strich } = K;
const L = 5, BLAU = "#8fd3f7", BLAUL = "#d3f1ff", BLAUD = "#4f9fd6", ROT = "#e8263f", ROTD = "#ab1433", VAN = "#fff0c2", VAND = "#ecd08a", CHROM = "#dfe6f2";
const form = (c, pfad, col, innen, lw = L) => { shape(c, pfad, col, null); if (innen) inside(c, pfad, innen); shape(c, pfad, null, INK, lw); };
const fleck = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
const ort = (s, i) => Math.abs(s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) / s.gr;
const schuh = (c, x, y, r, col, dir = 1, rot = 0) => drawWornShoe(c, undefined, x - dir * r * 0.18, y - r * 0.16, r * 0.4, dir, col, rot, 0);
const hand = (c, x, y, r = 12) => shape(c, ell(x, y, r, r * 0.92), "#fff", INK, 4);

// ---------- Neun Verkleidungen, gezeichnet auf einen Kopf mit Radius 44 um 0,0 ----------
const DEKO = {
  topf(c) { // Blumentopf mit Sonnenblume
    c.beginPath(); c.moveTo(0, -84); c.quadraticCurveTo(-8, -104, 2, -122); strich(c, 13, INK); strich(c, 6, "#3fae55"); for (const f of [-1, 1]) form(c, ell(f * 15, -98, 14, 7, f * -0.5), "#57c966", null, 4);
    for (let i = 0; i < 9; i++) { const w = i / 9 * TAU; shape(c, ell(2 + Math.cos(w) * 15, -132 + Math.sin(w) * 15, 9, 7, w), "#ffd23f", INK, 3.5); } shape(c, ell(2, -132, 11), "#8a4a1e", INK, 3.5);
    form(c, poly([[-27, -76], [27, -76], [34, -34], [-34, -34]].map(([x, y]) => [x * -1, y])), "#d9733a", () => { c.fillStyle = "#b0531f"; c.fillRect(-40, -46, 80, 14); c.fillStyle = "#f29a62"; c.fillRect(-26, -76, 9, 50); }, L); form(c, box(-36, -88, 72, 17, 5), "#ec8a4e", null, L);
  },
  bart(c) { // schmaler gezwirbelter Schnurrbart, das Lachen bleibt frei
    c.beginPath(); for (const f of [-1, 1]) { c.moveTo(7, 10); c.bezierCurveTo(7 + f * 8, 4, 7 + f * 15, 15, 7 + f * 23, 5); } strich(c, 8, INK); c.beginPath(); for (const f of [-1, 1]) { c.moveTo(7, 10); c.bezierCurveTo(7 + f * 8, 4, 7 + f * 15, 15, 7 + f * 23, 5); } strich(c, 3.5, "#a5622f");
  },
  kappe(c) { // Badekappe mit Blüten
    form(c, q => { q.moveTo(-47, -6); q.bezierCurveTo(-54, -66, 54, -66, 47, -6); q.quadraticCurveTo(0, -30, -47, -6); q.closePath(); }, "#ff6fb0", () => { fleck(c, -20, -42, 16, 7, "#ffc3df", -0.4); c.beginPath(); c.moveTo(-48, -14); c.quadraticCurveTo(0, -38, 48, -14); strich(c, 6, "#d63f86"); }, L);
    for (const [x, y, f] of [[-26, -34, "#fff"], [4, -44, "#ffe14d"], [31, -32, "#fff"]]) { for (let i = 0; i < 5; i++) { const w = i / 5 * TAU; shape(c, ell(x + Math.cos(w) * 8, y + Math.sin(w) * 8, 6), f, INK, 2.5); } fleck(c, x, y, 5, 5, "#ff8a1c"); }
  },
  wickler(c) { // Lockenwickler
    for (const [x, y, r, f] of [[-42, -20, -0.9, "#7be0c3"], [-26, -46, -0.45, "#ff8fc0"], [4, -55, 0, "#7be0c3"], [33, -43, 0.5, "#ff8fc0"], [46, -16, 1, "#7be0c3"]]) at(c, x, y, r, 1, () => { form(c, box(-17, -13, 34, 26, 9), f, () => { c.fillStyle = "rgba(255,255,255,.55)"; c.fillRect(-17, -13, 34, 7); c.beginPath(); for (const u of [-8, 0, 8]) { c.moveTo(u, -13); c.lineTo(u, 13); } strich(c, 3, "rgba(30,20,70,.55)"); }, 4.5); });
  },
  brille(c) { // Taucherbrille mit Schnorchel
    rohr(c, q => { q.moveTo(-14, 30); q.bezierCurveTo(-50, 40, -58, 10, -56, -58); }, 9, "#ff8a1c"); shape(c, box(-63, -72, 14, 20, 4), ROT, INK, 4);
    c.beginPath(); c.moveTo(-44, -14); c.lineTo(46, -14); strich(c, 14, INK); form(c, box(-24, -31, 72, 40, 16), "#ffd23f", null, L); c.save(); c.globalAlpha *= 0.55; shape(c, box(-16, -24, 56, 26, 10), "#7fe3ff", null); c.restore(); shape(c, box(-16, -24, 56, 26, 10), null, INK, 4); c.beginPath(); c.moveTo(-6, -4); c.lineTo(6, -20); strich(c, 5, "#fff");
  },
  koch(c) { // Kochmütze
    c.translate(0, -4); c.scale(0.94, 0.8);
    const h = q => { q.moveTo(-32, -30); q.lineTo(-36, -58); q.bezierCurveTo(-66, -66, -50, -102, -24, -92); q.bezierCurveTo(-14, -114, 18, -114, 26, -92); q.bezierCurveTo(52, -100, 64, -66, 36, -58); q.lineTo(32, -30); q.quadraticCurveTo(0, -40, -32, -30); q.closePath(); };
    form(c, h, "#fff", () => { c.fillStyle = "#d5dcf0"; c.fillRect(-60, -52, 120, 30); fleck(c, 40, -72, 20, 24, "#e3e8f6"); }, L); c.beginPath(); for (const x of [-14, 2, 18]) { c.moveTo(x, -58); c.lineTo(x + (x - 2) * 0.1, -78); } strich(c, 3.5, "#9aa6c8");
  },
  schlaf(c) { // Schlafmütze
    form(c, q => { q.moveTo(-46, -18); q.bezierCurveTo(-46, -62, 4, -72, 36, -62); q.bezierCurveTo(74, -60, 84, -30, 78, -4); q.lineTo(64, -6); q.quadraticCurveTo(62, -36, 44, -40); q.lineTo(46, -18); q.closePath(); }, "#7a6cf0", () => { for (const [x, y] of [[-26, -40], [-4, -54], [18, -40], [46, -50], [68, -34]]) shape(c, star(x, y, 4, 9), "#ffe89a", null); }, L);
    form(c, box(-52, -30, 104, 19, 9), "#fff", () => { c.fillStyle = "#d5dcf0"; c.fillRect(-52, -18, 104, 8); }, L); form(c, ell(71, 4, 13), "#fff", null, 4.5);
  },
  zylinder(c) {
    at(c, 0, -26, -0.1, 1, () => { form(c, q => { q.moveTo(-28, 0); q.lineTo(-33, -56); q.quadraticCurveTo(0, -64, 33, -56); q.lineTo(28, 0); q.closePath(); }, "#3a3468", () => { c.fillStyle = "#6a62a6"; c.fillRect(-24, -60, 10, 60); c.fillStyle = ROT; c.fillRect(-40, -18, 80, 14); }, L); form(c, ell(0, 0, 50, 10), "#3a3468", () => fleck(c, -10, -4, 34, 3, "#6a62a6"), L); });
  },
  party(c) {
    at(c, 0, -30, 0.12, 1, () => { form(c, poly([[-29, 4], [0, -66], [29, 4]]), "#ffd23f", () => { for (const y of [-6, -30, -54]) { c.beginPath(); c.moveTo(-40, y + 8); c.lineTo(40, y - 12); strich(c, 9, ROT); } }, L); shape(c, star(0, -68, 8, 17, 7), "#6fe0ff", INK, 4); });
  },
};
// Platz in der Pyramide 5, 3, 1: jeder steht genau auf dem Kopf unter ihm, darum bleibt jedes Gesicht frei.
// In der Mitte flache Verkleidungen, außen die hohen. x, Höhe in Einheiten über dem Brett, Verkleidung; Reihenfolge = Aussteigen
const SP = 118, NEUN = [[0, 0, "wickler"], [SP, 0, "schlaf"], [-SP, 0, "brille"], [2 * SP, 0, "zylinder"], [-2 * SP, 0, "topf"], [SP, 114, "party"], [-SP, 114, "koch"], [0, 114, "kappe"], [0, 222, "bart"]];
const KG = 1.06, SPITZE = 1.24, BO = 397, GRO = 0.09, AUT = 1.22;
const ANK = i => 0.43 + i * 0.053, FLUG = 0.17;

// ---------- Kugelauto: Mitte unten 0,0, etwa 190 breit; Schnauze zum Tor, Kofferraum ins Feld ----------
const rad = (c, x, platt, dreh) => { at(c, x, -19 + platt * 6, 0, 1, () => { shape(c, ell(0, 0, 22 + platt * 6, 22 - platt * 6), "#2a2350", INK, L); at(c, 0, 0, dreh, 1, () => { shape(c, ell(0, 0, 12, 12 - platt * 2), CHROM, INK, 4); c.beginPath(); c.moveTo(-6, 0); c.lineTo(6, 0); c.moveTo(0, -6); c.lineTo(0, 6); strich(c, 3.5, ROT); }); }); };
function auto(c, o) { // o: platt 0..1, tuer 0..1, dreh, fahrer(fn), davor(fn): steigt vorn aus
  const h = mix(1, 0.88, o.platt), lage = fn => { c.save(); c.translate(0, -20 + o.platt * 12); c.scale(1, h); fn(); c.restore(); };
  lage(() => {
    const dach = q => { q.moveTo(-62, -44); q.bezierCurveTo(-62, -122, 58, -122, 60, -44); q.closePath(); };
    form(c, dach, VAN, () => { c.fillStyle = VAND; c.fillRect(-80, -62, 160, 20); fleck(c, -14, -98, 28, 6, "#fff"); }, L + 1);
    const fe = q => { q.moveTo(-50, -48); q.bezierCurveTo(-48, -90, -20, -92, -5, -92); q.lineTo(-5, -48); q.closePath(); q.moveTo(6, -92); q.bezierCurveTo(26, -91, 46, -84, 48, -48); q.lineTo(6, -48); q.closePath(); };
    shape(c, fe, "#2c5b86", null); inside(c, fe, () => { if (o.fahrer) o.fahrer(); c.fillStyle = "rgba(210,245,255,.35)"; c.beginPath(); c.moveTo(-34, -96); c.lineTo(-18, -96); c.lineTo(-40, -44); c.lineTo(-56, -44); c.fill(); }); shape(c, fe, null, INK, 4);
  });
  lage(() => {
    const kar = q => { q.moveTo(-96, 4); q.bezierCurveTo(-106, -36, -88, -60, -52, -54); q.lineTo(52, -54); q.bezierCurveTo(88, -60, 106, -36, 97, 4); q.closePath(); };
    form(c, kar, BLAU, () => { c.fillStyle = BLAUD; c.fillRect(-130, -13, 260, 20); fleck(c, -74, -48, 22, 5, BLAUL, -0.35); c.fillStyle = BLAUL; c.fillRect(-50, -52, 104, 6); c.fillStyle = VAN; c.fillRect(-130, -21, 260, 7); }, L + 1);
    // Kotflügel, Lampe
    for (const f of [-1, 1]) form(c, q => { q.moveTo(f * 57 - 32, 4); q.bezierCurveTo(f * 57 - 32, -36, f * 57 + 32, -36, f * 57 + 32, 4); q.closePath(); }, BLAU, () => { fleck(c, f * 57 - 8, -22, 16, 4, BLAUL); }, L);
    shape(c, ell(-90, -34, 11, 13), "#ffe98a", INK, 4); shape(c, ell(-92, -37, 4, 5), "#fff", null); shape(c, box(88, -20, 13, 13, 4), ROT, INK, 4);
    if (o.tuer > 0.02) {
      const TO = q => { q.moveTo(-34, -2); q.lineTo(-34, -52); q.bezierCurveTo(-32, -84, -20, -92, 0, -92); q.lineTo(24, -92); q.lineTo(24, -2); q.closePath(); };
      shape(c, TO, lin(c, -92, -2, [[0, "#ffe9a0"], [0.6, "#ffb648"], [1, "#e07a2a"]]), null); inside(c, TO, () => { // warm beleuchtet: Sitz und Fußmatte
        form(c, box(6, -58, 30, 60, 9), "#ff6a5a", () => { c.fillStyle = "#ffa694"; c.fillRect(8, -56, 6, 40); }, 4); c.fillStyle = "#b8541c"; c.fillRect(-40, -8, 70, 8);
      }); shape(c, TO, null, INK, L);
      // Tür hängt vorn am Scharnier und steht offen
      const T = o.tuer, tb = 50 * T, tuer = q => { q.moveTo(-34, -4); q.lineTo(-34 - tb, 10); q.lineTo(-34 - tb, -52); q.bezierCurveTo(-34 - tb, -92, -34 - tb * 0.6, -106, -34 - tb * 0.3, -104); q.lineTo(-34, -88); q.closePath(); };
      form(c, tuer, BLAU, () => { c.fillStyle = BLAUD; c.fillRect(-100, -12, 80, 30); c.fillStyle = BLAUL; c.fillRect(-100, -50, 80, 6); }, L);
      if (T > 0.6) { shape(c, poly([[-41, -56], [-41, -82], [-56, -90], [-77, -82], [-77, -54]]), "#bfeaff", INK, 4); shape(c, box(-76, -36, 19, 8, 4), CHROM, INK, 3.5); }
    }
    else { shape(c, box(-25, -48, 50, 46, 8), null, BLAUD, 3.5); shape(c, box(6, -36, 13, 6, 3), CHROM, INK, 3); }
    shape(c, box(-108, 0, 32, 11, 6), CHROM, INK, 4); shape(c, box(78, 0, 32, 11, 6), CHROM, INK, 4);
  });
  rad(c, -57, o.platt, o.dreh); rad(c, 57, o.platt, o.dreh); if (o.davor) o.davor();
}
function huhn(c, t) { // steigt als Letztes aus, mit dem Stirnband des Schützen; schaut nach -x
  const n = Math.sin(t * 9) * 3;
  c.beginPath(); for (const x of [-6, 10]) { c.moveTo(x, -16); c.lineTo(x, -2); c.lineTo(x - 10, 0); } strich(c, 5.5, "#f08a1c");
  form(c, q => { q.moveTo(-32, -66 + n); q.bezierCurveTo(-34, -92 + n, 2, -94 + n, 4, -66); q.bezierCurveTo(8, -48, 24, -48, 42, -64); q.bezierCurveTo(48, -30, 30, -12, 4, -12); q.bezierCurveTo(-24, -12, -34, -34, -32, -66 + n); q.closePath(); }, "#fff", () => { fleck(c, 10, -10, 40, 14, "#d9def0"); }, L);
  form(c, q => { q.moveTo(2, -44); q.quadraticCurveTo(16, -22, 32, -44); q.closePath(); }, "#eef1fb", null, 4);
  shape(c, q => { q.moveTo(-26, -84 + n); q.quadraticCurveTo(-28, -102 + n, -17, -94 + n); q.quadraticCurveTo(-10, -108 + n, -5, -92 + n); q.quadraticCurveTo(6, -98 + n, 0, -80 + n); q.closePath(); }, ROT, INK, 4);
  shape(c, poly([[-31, -68 + n], [-48, -61 + n], [-30, -55 + n]]), "#ffb52e", INK, 4); shape(c, ell(-18, -65 + n, 4, 5), INK, null);
  c.beginPath(); c.moveTo(-31, -76 + n); c.lineTo(3, -76 + n); strich(c, 9, INK); strich(c, 4.5, ROT);
}
function koffer(c) { at(c, 0, 0, 0, 1, () => { c.beginPath(); c.arc(0, -40, 11, Math.PI, 0); strich(c, 13, INK); strich(c, 6, "#7a4a26"); form(c, box(-42, -40, 84, 42, 8), "#c98645", () => { c.fillStyle = "#9c5e2a"; c.fillRect(-42, -10, 84, 14); c.fillStyle = "#7a4a26"; c.fillRect(-28, -42, 9, 46); c.fillRect(19, -42, 9, 46); }, L); shape(c, star(0, -20, 5, 11), VAN, INK, 3); form(c, poly([[42, -8], [58, 2], [54, 12], [38, 0]]), "#ff8fc0", null, 3.5); }); }

export default {
  name: "Alle aus einem Auto", satz: "Ein winziges Auto hält an, und der Schütze steigt aus. Neunmal.",
  momente: [0.3, 0.72, 1.26],
  szene: {
    dur: K.ENDE, still: 1.26, hoch: 400, ball: true, react: { opp: "gaWeg", me: "gaWeg" }, reaktionen: { gaWeg: () => ({ dy: -9000, feet: true }) },
    start(s, a) { a.shake(6); },
    front(c, s, a) {
      const t = s.t, S = ort(s, s.i), X = ort(s, 1 - s.i), AX = 560, weg = 1;
      K.einmal(s, "brems", 0.24, () => { a.shake(8); K.staub(s, a, AX - 90, 70, 10, "rgba(255,255,255,.75)"); });
      K.einmal(s, "voll", 1.05, () => { a.shake(14); for (let i = 0; i < a.n(34); i++) { const q = K.welt(s, AX + K.rand(-160, 160), -330), w = K.rand(-2.8, -0.35); a.P({ type: i % 4 ? "conf" : "star", ...q, vx: Math.cos(w) * K.rand(100, 480), vy: Math.sin(w) * K.rand(150, 480), life: K.rand(0.5, 0.9), size: K.rand(6, 11), col: [BLAU, ROT, VAN, COL.gold][i % 4], g: 800, vr: K.rand(-9, 9), drag: 1.4 }); } });
      // Zum Schluss wird es ringsum dunkel, ein Scheinwerfer steht auf der Pyramide
      const nacht = smooth((t - 0.9) / 0.14) * aus(s, 0.2), MI = K.welt(s, AX, 0).x;
      if (nacht > 0) { c.save(); c.globalAlpha *= nacht; c.fillStyle = lin(c, -300, 760, [[0, "rgba(6,9,44,.82)"], [0.58, "rgba(6,9,44,.74)"], [0.68, "rgba(6,20,40,.3)"], [1, "rgba(6,20,40,.3)"]]); c.fillRect(-900, -700, W + 1800, 1700);
        c.fillStyle = lin(c, -300, 640, [[0, "rgba(255,232,170,.26)"], [1, "rgba(255,240,190,.12)"]]); c.beginPath(); c.moveTo(MI - 130, -400); c.lineTo(MI + 130, -400); c.lineTo(MI + 500, 650); c.lineTo(MI - 500, 650); c.fill(); c.fillStyle = "rgba(255,244,200,.2)"; c.beginPath(); c.ellipse(MI, 650, 500, 52, 0, 0, TAU); c.fill(); c.restore(); }
      feld(c, s, () => {
        const gr = (1 + GRO * back((t - 0.98) / 0.2)) * Math.max(0.001, aus(s, 0.18)); c.translate(AX * (1 - gr) + 0, 0); c.scale(gr, gr);
        const fahrt = eo(t / 0.28), ax = mix(-190, AX, fahrt), br = clamp((t - 0.24) / 0.16, 0, 1), nick = Math.sin(br * Math.PI) * -0.09;
        const da = NEUN.reduce((n, _, i) => n + smooth((t - ANK(i) - FLUG + 0.02) / 0.05), 0), platt = clamp(da / 9, 0, 1), beb = NEUN.reduce((n, _, i) => { const q = (t - ANK(i) + 0.05) / 0.1; return n + (q > 0 && q < 1 ? Math.sin(q * Math.PI) : 0); }, 0);
        const bl = 1 + 0.3 * Math.min(1.2, beb) * (1 - platt * 0.8), wa = t > 1.04 ? Math.sin((t - 1.04) * 22) * 0.03 * Math.exp(-(t - 1.04) * 4) : 0;
        // Schütze springt dem Auto entgegen und verschwindet durchs Dachfenster
        const ein = clamp(t / 0.17, 0, 1); if (ein < 1) { const x = mix(S, ax + 6, ein), y = -Math.sin(ein * Math.PI) * 120 - 50 * ein, g = mix(1, 0.45, ein ** 3); schatten(c, x, 46, 0.25, 3); at(c, x, y, -ein * 0.6, g, () => { drawHead(c, s.ch, 0, -54, 54, { dir: 1, mood: "happy", t }); schuh(c, 0, 0, 54, s.col); }); }
        // Gegnerin geht hinter das Auto und bekommt dort das Gepäck auf die Haarknoten gestellt
        const col2 = [COL.p1, COL.p2][1 - s.i], geh = smooth((t - 0.08) / 0.26), gx = mix(X, AX + 388, geh), kof = clamp((t - 0.8) / 0.2, 0, 1), stoss = kof >= 1 ? Math.sin(clamp((t - 1) / 0.16, 0, 1) * Math.PI) * 0.12 : 0;
        schatten(c, gx, 52, 0.3, 3);
        at(c, gx, geh > 0 && geh < 1 ? -Math.abs(Math.sin(t * 22)) * 14 : 0, 0, 1.1 * (1 + stoss * 0.5), () => { drawHead(c, s.gegner, 0, -54, 54, { dir: -1, mood: "sad", look: kof > 0 ? Math.PI + 0.7 : Math.PI, t }); schuh(c, 0, 6, 50, col2, -1); }, 1.1 * (1 - stoss));
        if (kof > 0) { const q = eo(kof), x = mix(AX - 10, gx, q), y = mix(-60, -130, q) - Math.sin(kof * Math.PI) * 190 + stoss * 70; at(c, x, y, (1 - kof) * -5 + 0.05 * Math.sin((t - 1) * 12) * (kof >= 1), mix(0.4, 0.92, q), () => koffer(c)); }
        schatten(c, ax, mix(115, 250, platt), 0.36, 3);
        // Ball fliegt vom Tor über das Auto, wird oben gefangen
        const bq = clamp((t - 0.02) / 1.0, 0, 1);
        at(c, ax, 0, nick, AUT * weg * bl, () => auto(c, {
          platt, tuer: smooth((t - 0.36) / 0.05), dreh: -ax / 22,
          fahrer: t < 0.4 && t > 0.13 ? () => drawHead(c, s.ch, -4, -60, 34, { dir: -1, mood: "happy", t }) : null,
          // Als Letztes steht noch ein Huhn in der Tür und steigt gemächlich aus
          davor: t > 1.02 ? () => { const h = back((t - 1.02) / 0.16), n = Math.abs(Math.sin(t * 12)) * 2; at(c, mix(6, 2, h), mix(-6, 8, h) - n, 0, -mix(0.4, 0.84, h), () => huhn(c, t), mix(0.4, 0.84, h)); } : null,
        }), AUT * weg * bl);
        // Druckstriche neben den platten Reifen
        if (platt > 0.9) { const d = 6 * Math.abs(Math.sin(t * 12)); c.beginPath(); for (const f of [-1, 1]) for (const [x, y, u, v] of [[136, -8, 160, -4], [134, -26, 156, -34]]) { c.moveTo(ax + f * (x + d), y); c.lineTo(ax + f * (u + d), v); } strich(c, 6, "#fff"); }
        // Dachgepäckträger: zwei kräftige Streben stehen auf dem Dach und tragen den Balken
        const dachY = (o => -20 + o * 12 - 100 * mix(1, 0.88, o))(platt) * AUT * bl, dachH = -dachY + 28, bieg = 9 * platt, brettY = x => -dachH + (x / 290) ** 2 * bieg, brett = smooth((t - 0.38) / 0.08);
        at(c, AX, 0, wa, weg, () => {
          if (brett > 0) { const b = 300 * brett, strebe = q => { for (const f of [-1, 1]) { q.moveTo(f * 44, dachY + 17); q.lineTo(f * 44 + f * 96 * brett, -dachH + 3); } };
            rohr(c, strebe, 15, CHROM); c.save(); c.translate(0, -4); c.beginPath(); strebe(c); strich(c, 4, "#fff"); c.restore(); for (const f of [-1, 1]) shape(c, box(f * 44 - 19, dachY + 10, 38, 15, 6), ROTD, INK, L);
            const p = q => { q.moveTo(-b, brettY(b)); q.quadraticCurveTo(0, 2 * -dachH - brettY(b), b, brettY(b)); }; rohr(c, p, 18, ROT); c.save(); c.translate(0, -5); c.beginPath(); p(c); strich(c, 4, "#ff8f9b"); c.restore(); for (const f of [-1, 1]) shape(c, ell(f * b, brettY(b), 14), COL.gold, INK, L); }
          // Neun Schützen: obere Reihe zuerst, damit die Hüte vorn stehen
          const zeig = (i, fliegt) => { const [x, r, d] = NEUN[i], q = clamp((t - ANK(i)) / FLUG, 0, 1); if (q <= 0 || (q < 1) !== fliegt) return;
            const zx = x, zy = brettY(x) - r - 11, land = clamp((t - ANK(i) - FLUG) / 0.14, 0, 1), sq = q < 1 ? 1.08 : 1 - 0.16 * Math.sin(land * Math.PI), hx = mix(0, zx, q), hy = mix(-30, zy, q) - Math.sin(q * Math.PI) * (120 - r * 0.1), g = mix(0.5, 1, smooth(q * 1.8)) * KG * (i === 8 ? SPITZE : 1);
            at(c, hx, hy, q < 1 ? (1 - q) * (x < 0 ? -1.4 : 1.4) : 0, g * (2 - sq), () => {
              c.translate(0, -44); drawHead(c, s.ch, 0, 0, 44, { dir: x < 0 ? 1 : -1, mood: i % 3 === 1 ? "" : "happy", look: x < 0 ? 0.4 : Math.PI - 0.4, t }); schuh(c, 0, 47, 39, s.col, x < 0 ? 1 : -1); at(c, 0, 0, 0, 1, () => { if (x > 0) c.scale(-1, 1); DEKO[d](c); });
            }, g * sq); };
          // Ball oben, von den obersten beiden gehalten
          for (const i of [3, 4, 1, 2, 0, 5, 6, 7, 8]) zeig(i, false);
          for (let i = 0; i < 9; i++) zeig(i, true);
          // Der Oberste streckt beide Arme hoch und hält den Ball
          const o = -dachH - BO;
          if (t >= 1.02) { const k = back((t - 1.0) / 0.08), h = -10 * Math.abs(Math.sin((t - 1.02) * 11)) * Math.exp(-(t - 1.02) * 4); glow(c, 0, o, 90, "255,240,170", 0.8); drawBall(c, s.skin, 0, o + h, 34, 0.3); for (const f of [-1, 1]) { rohr(c, q => { q.moveTo(f * 58, o + 112); q.quadraticCurveTo(f * 104, o + 78, mix(f * 60, f * 36, k), mix(o + 90, o + 12 + h, k)); }, 11, s.col); hand(c, mix(f * 60, f * 35, k), mix(o + 90, o + 12 + h, k), 15); } }
          if (t < 1.02) { const k2 = clamp((t - 0.05) / 0.97, 0, 1), h = Math.abs(Math.cos(k2 * Math.PI * 2.5)) * mix(110, 60, k2); drawBall(c, s.skin, mix(-AX - 60, 0, eo(k2 * 1.6)), mix(-150, o, k2 ** 3) - h * (1 - k2 ** 3) * 0.7, 25, t * 9); }
        });
      });
    },
  },
};
