// Klappbuch: Riesenbuch landet zwischen den beiden, der Deckel kippt nach vorn, der Schütze plumpst auf eine Ziehharmonika und
// wird zu Pappe. Der Gegner zieht an der Lasche: Da schnellt der Pappkopf hoch, die Pappfans jubeln, und auch der kleine
// Papier-Gegner muss klatschen. Dann reißt die Lasche ab.
import * as K from "../kit.js";
const { INK, TAU, COL, GOAL_W, W, at, aus, back, box, blit, clamp, drawHead, drawWornShoe, einmal, ell, eo, feld, glow, inside, layer, lin, mix, poly, shape, smooth, star, staub, strich } = K;
const XZU = 462, XAUF = 352, HY = -52, B = 220, H = 266;           // Buchmitte zu und offen, Falz, halbe Breite, Höhe der Rückseite
const CREME = "#fff3dc", KORALLE = "#ff7f6b", KTIEF = "#d9543f", BLAU = "#a9cdea", BTIEF = "#6f9fcb", WIESE = "#a8d8a0", KANTE = "#fffdf6";
const startX = (s, i) => (s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir / s.gr;

/** Papierteil: harter Schatten, dunkle Kontur, weiße Schnittkante, Fläche */
function teil(c, path, fill, sh = 9, rand = 7) {
  if (sh) { c.save(); c.translate(sh, sh * 0.6); c.beginPath(); path(c); c.fillStyle = "rgba(38,50,98,.3)"; c.fill(); c.restore(); }
  c.beginPath(); path(c); strich(c, rand * 2 + 7, INK); strich(c, rand * 2, KANTE); c.fillStyle = fill; c.fill();
}
/** Zeichnung als ausgeschnittener Aufsteller mit weißem Rand */
const aufsteller = (key, x0, y0, x1, y1, fn, rand = 8) => layer(key, x0, y0, x1, y1, k => {
  const q = 2.4, neu = () => { const v = document.createElement("canvas"); v.width = (x1 - x0) * q; v.height = (y1 - y0) * q; return v; }, bild = neu(), d = bild.getContext("2d");
  d.setTransform(q, 0, 0, q, -x0 * q, -y0 * q); d.lineJoin = d.lineCap = "round"; fn(d);
  const ton = (col, r) => { const v = neu(), e = v.getContext("2d"); e.drawImage(bild, 0, 0); e.globalCompositeOperation = "source-in"; e.fillStyle = col; e.fillRect(0, 0, v.width, v.height); for (let i = 0; i < 36; i++) k.drawImage(v, x0 + Math.cos(i / 36 * TAU) * r, y0 + Math.sin(i / 36 * TAU) * r, x1 - x0, y1 - y0); };
  ton(INK, rand + 4); ton(KANTE, rand); k.drawImage(bild, x0, y0, x1 - x0, y1 - y0);
});
const wolke = q => { q.moveTo(-56, 20); q.bezierCurveTo(-86, 18, -80, -18, -50, -16); q.bezierCurveTo(-44, -48, 2, -50, 12, -26); q.bezierCurveTo(38, -42, 62, -20, 54, -4); q.bezierCurveTo(80, 0, 74, 22, 52, 20); q.closePath(); };
const hand = (c, x, y, r = 15, w = 0) => at(c, x, y, w, 1, () => { shape(c, ell(0, 0, r, r * 0.92), "#fff", INK, 4.5); c.beginPath(); for (const k of [-1, 1]) { c.moveTo(r * 0.25, k * r * 0.28); c.lineTo(r * 0.85, k * r * 0.24); } strich(c, 3, INK); });
const figur = (c, ch, col, r, o = {}) => { drawHead(c, ch, 0, -r, r, { dir: 1, look: 0, t: 1, ...o }); drawWornShoe(c, undefined, (o.dir || 1) * r * 0.16, -r * 0.08, r * 0.4, o.dir || 1, col, 0, 1); };

const deckel = c => {   // Vorderseite, 0,0 = Falzmitte
  shape(c, box(-B - 14, -H - 14, 2 * B + 28, H + 18, 16), KORALLE, INK, 7);
  inside(c, box(-B - 14, -H - 14, 2 * B + 28, H + 18, 16), () => { c.fillStyle = "#ff9d88"; c.fillRect(-B - 14, -H - 14, 700, 14); c.fillStyle = KTIEF; c.fillRect(-B - 14, -30, 700, 40); c.globalAlpha = 0.16; c.fillStyle = "#fff"; for (let k = 0; k < 12; k++) { c.beginPath(); c.moveTo(0, -158); c.arc(0, -158, 480, k / 12 * TAU, k / 12 * TAU + 0.26); c.fill(); } c.globalAlpha = 1; });
  c.beginPath(); box(-B + 8, -H + 8, 2 * B - 16, H - 52, 12)(c); strich(c, 7, "#ffe08a");
  for (const [x, y, w] of [[-B + 2, -H + 2, 0]]) at(c, x - 8 * Math.sign(x) * -1, y - 8, w, 1, () => shape(c, poly([[-10, -10], [58, -10], [-10, 58]]), COL.gold, INK, 5));
  shape(c, ell(0, -162, 98), "#fff3dc", INK, 6); shape(c, ell(0, -162, 80), COL.gold, INK, 6);
  inside(c, ell(0, -162, 77), () => { c.fillStyle = "#fff0a0"; c.beginPath(); c.ellipse(-26, -204, 50, 26, -0.5, 0, TAU); c.fill(); c.fillStyle = "#d98a10"; c.beginPath(); c.arc(0, -162, 80, 0.2, 2.2); c.arc(-14, -178, 82, 2.1, 0.4, true); c.fill(); });
  shape(c, poly([0, 1, 2, 3, 4].map(k => [Math.sin(k / 5 * TAU) * 30, -162 - Math.cos(k / 5 * TAU) * 30])), INK, null);
  for (let k = 0; k < 5; k++) { const a = k / 5 * TAU, q = [Math.sin(a), -Math.cos(a)]; c.beginPath(); c.moveTo(q[0] * 28, -162 + q[1] * 28); c.lineTo(q[0] * 58, -162 + q[1] * 58); strich(c, 6, INK); shape(c, poly([[-0.3, 78], [-0.18, 57], [0.18, 57], [0.3, 78]].map(([w, r]) => [Math.sin(a + w) * r, -162 - Math.cos(a + w) * r])), INK, null); }
};
const ruecken = c => {   // Buchrücken (im Bild links) mit Goldringen
  const p = box(B - 38, -H - 20, 62, H + 30, [20, 26, 26, 20]);
  shape(c, p, KTIEF, INK, 7); inside(c, p, () => { c.fillStyle = "#ff9d88"; c.fillRect(B - 26, -H - 20, 15, H + 40); c.fillStyle = "#a83a30"; c.fillRect(B + 10, -H - 20, 20, H + 40); for (const y of [-H + 22, -H + 44, -70, -48]) { c.fillStyle = COL.gold; c.fillRect(B - 40, y, 70, 10); c.fillStyle = "#c98612"; c.fillRect(B + 8, y, 30, 10); } }); shape(c, p, null, INK, 7);
};
const block = c => {   // geschlossenes Buch: hinterer Deckel, gewölbte Seiten, Lesebändchen
  shape(c, box(-B - 44, -H + 10, 2 * B + 62, H + 48, 14), KTIEF, INK, 7);
  const p = q => { q.moveTo(B, 42); q.quadraticCurveTo(0, 30, -B - 34, 42); q.quadraticCurveTo(-B - 14, -H / 2, -B - 34, -H + 22); q.lineTo(B, -H + 22); q.closePath(); };
  shape(c, p, CREME, INK, 5); inside(c, p, () => { c.beginPath(); for (let k = 0; k < 4; k++) { c.moveTo(B, 10 + k * 8); c.quadraticCurveTo(0, -1 + k * 8, -B - 10 - k * 6, 10 + k * 8); c.quadraticCurveTo(-B + 6 - k * 6, -H / 2, -B - 10 - k * 6, -H + 20); } strich(c, 2.5, "#c9ae88"); });
  shape(c, q => { q.moveTo(-150, 0); q.lineTo(-150, 74); q.lineTo(-136, 62); q.lineTo(-122, 74); q.lineTo(-122, 0); q.closePath(); }, "#4f86d9", INK, 5);
};
const rueck = c => {   // aufgestellte Seite: Himmel
  shape(c, box(-B - 14, -H - 14, 2 * B + 28, H + 18, 16), KTIEF, INK, 7);
  for (let k = 2; k >= 0; k--) shape(c, box(-B - k * 3, -H - k * 3, 2 * B + k * 6, H + 4, 8), CREME, "#b59a78", 2);
  inside(c, box(-B + 14, -H + 14, 2 * B - 28, H - 14, 6), () => {
    c.fillStyle = lin(c, -H, 0, [[0, "#8fbce2"], [1, "#d8ecf6"]]); c.fillRect(-B, -H, 2 * B, H);
    c.fillStyle = "rgba(255,255,255,.3)"; for (let k = 0; k < 14; k++) { c.beginPath(); c.moveTo(0, -80); c.arc(0, -80, 520, k / 14 * TAU, k / 14 * TAU + 0.22); c.fill(); }
  });
};
const vorn = (c, k) => {   // liegende Seite: Rasen. k: Tiefe
  const y = 100 * k, b1 = B + 14, b2 = B + 14 + 44 * k, r = (a, u) => { const v = u / 100, bb = mix(B, B + 42, v); return [a * bb, u * k]; };
  shape(c, poly([[-b1, 0], [b1, 0], [b2, y + 12], [-b2, y + 12]]), KTIEF, INK, 7);
  shape(c, poly([[-B, 0], [B, 0], r(1, 100), r(-1, 100)]), CREME, "#b59a78", 3);
  for (let j = 0; j < 8; j++) shape(c, poly([r(-0.95 + j * 0.2375, 5), r(-0.95 + (j + 1) * 0.2375, 5), r(-0.95 + (j + 1) * 0.2375, 92), r(-0.95 + j * 0.2375, 92)]), j % 2 ? WIESE : "#bfe5b2", null);
  c.beginPath(); [r(-0.9, 12), r(0.9, 12), r(0.9, 84), r(-0.9, 84)].forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); strich(c, 5, "#fff");
};
const FANS = [[-146, "#8d5a3c", "#2c2440"], [146, "#ffd9b5", "#b5532f"]];
/** Pappfan im Teamhemd: weiße Schnittkante, Knick in der Mitte */
const fan = (x, hemd, haut, haar) => layer("kb-fan" + x + hemd, -44, -96, 44, 64, c => {
  const rumpf = q => { q.moveTo(-29, 60); q.lineTo(-27, -6); q.quadraticCurveTo(0, -24, 27, -6); q.lineTo(29, 60); q.closePath(); }, kopf = ell(0, -42, 26, 27);
  for (const [w, col] of [[14, INK], [8, KANTE]]) for (const p of [rumpf, kopf]) { c.beginPath(); p(c); strich(c, w, col); }
  shape(c, rumpf, hemd, null); c.fillStyle = "#fff"; c.fillRect(-8, 6, 16, 60); shape(c, kopf, haut, INK, 3); inside(c, rumpf, () => { c.fillStyle = "rgba(90,20,20,.22)"; c.fillRect(0, -30, 40, 100); });
  shape(c, q => { q.arc(0, -42, 26, Math.PI * 1.02, -0.06); q.quadraticCurveTo(0, -62, -26, -44); }, haar, INK, 3);
  c.fillStyle = INK; for (const f of [-1, 1]) { c.beginPath(); c.arc(f * 9.5, -40, 3.8, 0, TAU); c.fill(); }
  shape(c, q => { q.arc(0, -33, 10, 0, Math.PI); q.closePath(); }, "#a5303c", INK, 2.5);
});
/** Pappkarton-Arm aus einem Stück mit Hand, hängt an einer goldenen Musterklammer (0,0) */
const arm = (hemd, haut) => layer("kb-arm" + hemd + haut, -34, -26, 34, 126, c => {
  const a = q => { q.moveTo(-13, 0); q.arc(0, 0, 13, Math.PI, 0); q.lineTo(11, 80); q.lineTo(-11, 80); q.closePath(); }, h = q => { q.arc(0, 90, 19, 0, TAU); }, d = q => q.ellipse(15, 80, 8, 12, -0.6, 0, TAU);
  for (const [w, col] of [[15, INK], [8, KANTE]]) for (const p of [a, h, d]) { c.beginPath(); p(c); strich(c, w, col); }
  for (const p of [a, h, d]) shape(c, p, haut, null); inside(c, a, () => { c.fillStyle = hemd; c.fillRect(-30, -20, 60, 62); c.fillStyle = "#fff"; c.fillRect(-30, 36, 60, 7); }); shape(c, ell(0, 0, 6), COL.gold, INK, 3);
});
/** Klebelasche: liegt auf der Seite, gestrichelte Falzlinie */
const lasche = (c, x, y, b) => { shape(c, poly([[x - b, y], [x + b, y], [x + b + 6, y + 15], [x - b + 4, y + 15]]), CREME, INK, 3.5); c.setLineDash([7, 6]); c.beginPath(); c.moveTo(x - b + 3, y + 3); c.lineTo(x + b - 3, y + 3); strich(c, 2.5, "#b59a78"); c.setLineDash([]); };
/** Deckel kippt um den Falz nach vorn: in Streifen gezeichnet, die nahe Kante wird breiter */
function kippdeckel(c, phi) {
  const l = layer("kb-deckel", -B - 30, -H - 30, B + 40, 20, k => { deckel(k); ruecken(k); }), n = phi > 0.02 ? 26 : 1, ho = H + 30, y = u => u * (-ho * Math.cos(phi) + 100 * Math.sin(phi));
  for (let k = 0; k < n; k++) { const u0 = k / n, u1 = (k + 1) / n, y0 = y(u0), sy = (y(u1) - y0) / (-ho / n); if (sy < 0.01) continue; c.save(); c.translate(0, y0); c.scale(1 + 0.3 * u0 * Math.sin(phi), sy); c.translate(0, ho * u0); c.beginPath(); c.rect(-B - 60, -ho * u1 - 0.8, 2 * B + 120, ho / n + 1.6 + (k ? 0 : 20)); c.clip(); blit(c, l); c.restore(); }
}
const STREIFEN = 60;   // Höhe der Papierschiene auf der liegenden Seite (unter dem Falz)
export default {
  name: "Klappbuch", satz: "Das Tor wird ein Klappbuch. Wer an der Lasche zieht, bedient den Jubel für den anderen.",
  momente: [0.32, 0.7, 1.15],
  szene: {
    dur: K.ENDE, still: 1.15, hoch: 345, react: { opp: ["kbWeg", 0], me: ["kbWeg", 0] }, reaktionen: { kbWeg: () => ({ feet: true, dy: 5000 }) },
    // Pointe im Rampenlicht: Tribüne gedimmt, Videowürfel aus, warmer Kegel hinter dem Pappkopf
    back(c, s, a) {
      const k = smooth((s.t - 0.78) / 0.14) * aus(s, 0.2); if (k <= 0) return;
      c.fillStyle = `rgba(8,13,48,${0.5 * k})`; c.fillRect(-900, -900, W + 1800, 900 + K.FT);
      c.save(); c.globalAlpha *= k; shape(c, box(W / 2 - 148, 8, 296, 142, 8), "#0c1536", null); c.restore();
      feld(c, s, () => { c.save(); c.beginPath(); c.rect(-900, -900, 2600, 900 - 310 / s.gr); c.clip(); glow(c, XAUF, -390, 300, "255,214,130", 0.6 * k); c.restore(); });
    },
    front(c, s, a) {
      const t = s.t, ende = aus(s, 0.2), i = s.i, kP = s.col, kG = i ? COL.p1 : COL.p2, r0 = 54 / s.gr;
      const fall = clamp(t / 0.17, 0, 1) ** 2, auf = clamp((t - 0.44) / 0.28, 0, 1) ** 1.5, phi = auf * Math.PI / 2, rutsch = smooth((t - 0.4) / 0.2), X = mix(XZU, XAUF, rutsch);
      const klapp = t0 => 0.42 * smooth((t - 0.56) / 0.12) + 0.58 * back((t - t0) / 0.2);   // erst halb gefaltet, dann springt es auf
      const sq = t > 0.17 && t < 0.34 ? 1 - 0.07 * Math.sin((t - 0.17) / 0.17 * Math.PI) : 1;
      const ruck = smooth((t - 0.88) / 0.16), zug = ruck + (t > 1.04 && t < 1.24 ? Math.sin((t - 1.04) * 17) * 0.06 : 0), riss = clamp((t - 1.24) / 0.22, 0, 1), wipp = riss > 0 ? Math.sin(riss * 11) * 0.1 * (1 - riss * 0.5) : 0;
      einmal(s, "rums", 0.17, () => { a.shake(16); staub(s, a, XZU, 280, 22, "rgba(255,248,230,.85)"); });
      einmal(s, "klapp", 0.72, () => { a.shake(10); staub(s, a, XAUF, 290, 12, "rgba(255,248,230,.8)"); });
      feld(c, s, () => {
        const oben = -(H + 30) * Math.cos(phi) + 100 * Math.sin(phi), weg = smooth((t - 0.07) / 0.15) * ende, huepf = t < 0.23 && t > 0.07 ? -Math.sin((t - 0.07) / 0.16 * Math.PI) * 60 : 0;
        // der Luftzug des Buchs schubst beide zur Seite
        const gx0 = mix(startX(s, 1 - i), XZU + B + 98, weg), px0 = mix(startX(s, i), XZU - B - 88, weg), q = clamp((t - 0.42) / 0.2, 0, 1);
        const imBuch = fn => { c.save(); c.translate(X, HY * ende - 640 * (1 - fall) - Math.sin(rutsch * Math.PI) * 26); c.scale((2 - sq) * (0.4 + 0.6 * ende), sq * ende); fn(); c.restore(); };
        imBuch(() => {
          c.fillStyle = "rgba(0,10,30,.3)"; c.beginPath(); c.ellipse(0, 58 + 50 * auf, B + 66, 22, 0, 0, TAU); c.fill();
          if (auf < 0.6) at(c, 0, 0, 0, 1, () => blit(c, layer("kb-block", -B - 60, -H - 30, B + 40, 90, block)), 1 - auf / 0.6);
          if (auf > 0.02) blit(c, layer("kb-rueck", -B - 30, -H - 30, B + 30, 20, rueck));
          if (oben > 4) vorn(c, oben / 100);
          const steh = (t0, y, fn) => { const k = klapp(t0); if (k > 0.02) at(c, 0, y, 0, 1, fn, k); };
          if (oben > 0) {
            // Sonne und geflickte Wolke ragen über die Buchecken
            steh(0.8, -40, () => at(c, -B + 4, -H + 62, Math.sin(t * 5) * 0.1, 0.92, () => { teil(c, star(0, 0, 42, 60, 12), "#ffd166", 9, 5); shape(c, ell(0, 0, 33), "#ffe9a8", "#e8a33c", 3); c.fillStyle = INK; for (const f of [-1, 1]) { c.beginPath(); c.arc(f * 11, -5, 4, 0, TAU); c.fill(); } c.beginPath(); c.arc(0, 2, 13, 0.3, Math.PI - 0.3); strich(c, 4, INK); }));
            steh(0.82, -40, () => at(c, B + 2, -H + 60, 0.06 + Math.sin(t * 6) * 0.03, 0.95, () => {
              teil(c, wolke, "#fff", 9, 5); inside(c, wolke, () => { c.fillStyle = "#cfe2f0"; c.beginPath(); c.moveTo(14, -60); c.lineTo(4, 40); c.lineTo(100, 40); c.lineTo(100, -60); c.fill(); }); c.beginPath(); c.moveTo(13, -28); c.lineTo(5, 20); strich(c, 3, BTIEF);
              at(c, 9, -6, -0.35, 1, () => shape(c, poly([[-34, -10], [-29, -5], [-34, 0], [-29, 5], [-34, 10], [34, 10], [29, 5], [34, 0], [29, -5], [34, -10]]), "#ffe28c", INK, 3));
            }));
            // schlichtes weißes Papiertor, hinten und klein
            steh(0.86, 4, () => {
              const tor = q => { q.moveTo(-70, 0); q.lineTo(-70, -104); q.lineTo(70, -104); q.lineTo(70, 0); q.lineTo(57, 0); q.lineTo(57, -91); q.lineTo(-57, -91); q.lineTo(-57, 0); q.closePath(); };
              c.fillStyle = "#4d67a3"; c.fillRect(-58, -92, 116, 92); c.beginPath(); for (let k = -2; k < 3; k++) { c.moveTo(k * 23, -92); c.lineTo(k * 23, 0); } for (let k = 1; k < 4; k++) { c.moveTo(-58, -k * 23); c.lineTo(58, -k * 23); } strich(c, 2.5, "rgba(255,255,255,.5)");
              shape(c, tor, "#fff", INK, 5);
            });
            // je Seite ein großer Pappfan im Teamhemd, davor die Bande mit Klebelaschen
            steh(0.82, 6, () => {
              const w = mix(0.3, 2.66, clamp(zug, 0, 1.1)) + wipp * 2;
              for (const [x, ha, hr] of FANS) {
                const y = -94 - 12 * ruck; at(c, x, y, 0, 1.56, () => blit(c, fan(x, kP, ha, hr)));
                for (const f of [-1, 1]) at(c, x + f * 36, y + 2, -f * (w + (x > 0 ? 0.08 : -0.06)), f * 0.98, () => blit(c, arm(kP, ha)), 0.98);
              }
              for (const f of [-1, 1]) { const x0 = f < 0 ? -B + 8 : 82, p = box(x0, -54, B - 90, 54, 6); lasche(c, x0 + (B - 90) / 2, 0, 46); teil(c, p, "#6fa3d6", 6, 5); inside(c, p, () => { c.fillStyle = "#a9cdea"; for (let k = -1; k < 4; k++) { c.beginPath(); c.moveTo(x0 + k * 52, 0); c.lineTo(x0 + k * 52 + 26, 0); c.lineTo(x0 + k * 52 + 46, -54); c.lineTo(x0 + k * 52 + 20, -54); c.fill(); } c.fillStyle = "rgba(20,40,90,.16)"; c.fillRect(x0 + (B - 90) / 2, -54, B, 54); }); }
            });
          }
        });
        if (oben <= 4) imBuch(() => kippdeckel(c, phi));

        // Lasche: eine Papierschiene führt von ihr quer über die Seite bis unter die Feder
        const raus = back((t - 0.54) / 0.12) * smooth(ende * 2.5 - 1.5), lx = X + B + 26, L = 46 + 100 * zug, y = HY + STREIFEN * mix(0.55, 1, auf), rx = riss > 0 ? eo(riss) * 170 : 0, gx = lx + L + 158;
        if (raus > 0.02) {
          const sch = (x0, x1, q0 = 0, q1 = 0) => { const p = [[x0, y - 14], [x1, y - 14], [x1 + q1, y - 5], [x1 - q1, y + 4], [x1, y + 14], [x0, y + 14], [x0 - q0, y + 4], [x0 + q0, y - 5]]; teil(c, poly(p), CREME, 6, 3); c.setLineDash([12, 10]); c.lineDashOffset = -100 * zug; c.beginPath(); c.moveTo(x0 + 14, y); c.lineTo(x1 - 12, y); strich(c, 3.5, KTIEF); c.setLineDash([]); };
          c.save(); c.globalAlpha *= Math.min(1, raus);
          if (oben > 50) sch(X, riss > 0 ? lx + 30 : lx + L, 0, riss > 0 ? 9 : 0); else sch(lx - 20, lx + L);
          if (oben > 50) for (const x of [X + 106, X + 196]) teil(c, box(x - 9, y - 24, 18, 48, 4), KORALLE, 4, 3);   // Papierschlaufen halten die Schiene
          c.restore();
          at(c, lx + L + 44 + rx * 1.1, y - Math.sin(riss * Math.PI) * 70, riss * 0.5, raus, () => {
            if (riss > 0) teil(c, poly([[-104, -14], [-40, -14], [-40, 14], [-104, 14], [-94, 4], [-112, -5]]), CREME, 5, 3);
            teil(c, box(-56, -40, 116, 80, 20), KORALLE, 8, 6); shape(c, poly([[-40, -12], [0, -12], [0, -30], [44, 0], [0, 30], [0, 12], [-40, 12]]), "#fff", INK, 4.5);
          }, 1);
        }

        // kleiner Papier-Gegner klappt mit auf und muss klatschen
        const mini = back((t - 0.94) / 0.14) * ende; if (mini > 0.03) at(c, X - 148, HY + 74, 0, 1, () => {
          lasche(c, 0, 0, 26); blit(c, aufsteller("kb-mini" + s.gegner, -90, -130, 90, 24, k => figur(k, s.gegner, kG, 42, { dir: 1, mood: "angry", look: -0.5 }), 6));
          const kl = a.calm ? 0.2 : Math.abs(Math.sin((t - 0.94) * 13)); for (const f of [-1, 1]) at(c, f * (8 + 20 * kl), -5, f * (0.1 + 0.5 * kl), 1, () => shape(c, ell(0, 0, 11, 15), "#fff", INK, 4));
        }, Math.min(1.1, mini));

        // Schütze: hüpft ins Buch, plumpst auf die Ziehharmonika und schnellt als Pappkopf weit über den Buchrand
        const schat = x => { c.fillStyle = "rgba(0,10,30,.25)"; c.beginPath(); c.ellipse(x, 4, 50, 7, 0, 0, TAU); c.fill(); };
        if (ende < 1) at(c, mix(startX(s, i), X, ende), mix(0, -296, ende), 0, 1, () => figur(c, s.ch, kP, r0 * mix(1, 1.3, ende), { dir: -1, mood: "happy" }));
        else {
          const feder = back((t - 0.88) / 0.19) + (t > 1.07 && !riss ? Math.sin((t - 1.07) * 17) * 0.025 : 0) + wipp, plumps = t > 0.62 && t < 0.88 ? Math.sin((t - 0.62) * 26) * Math.exp(-(t - 0.62) * 9) : 0;
          const y0 = HY + (STREIFEN - 4) * clamp(oben / 90, 0, 1), hy = mix(y0 - 66 + plumps * 20, -292, feder), n = 10, dx = (Math.sin(t * 7) * 5) * clamp(feder, 0, 1) + wipp * 120, b = mix(42, 26, feder), za = mix(13, 9, feder), eng = clamp(1 - feder, 0, 1);
          if (q >= 0.8 && oben > 0) {
            const pt = f => Array.from({ length: n + 1 }, (_, k) => [X + dx * (k / n) ** 2 + f * b + (k % 2 ? za : -za), mix(y0, hy + 6, k / n)]), li = pt(-1), re = pt(1);
            shape(c, ell(X, y0 + 4, 60, 17), KTIEF, INK, 6); shape(c, ell(X, y0 - 1, 53, 13), "#ffa593", null);
            c.beginPath(); [...li, ...re.slice().reverse()].forEach(([u, v], k) => (k ? c.lineTo(u, v) : c.moveTo(u, v))); c.closePath(); strich(c, 13, INK);
            for (let k = 0; k < n; k++) shape(c, poly([li[k], re[k], re[k + 1], li[k + 1]]), k % 2 ? "#ffe45c" : "#ff9a1f", eng > 0.5 ? "#a8480c" : INK, 2.5 - eng);
          }
          if (q < 1) { if (q < 0.4) schat(mix(px0, XAUF, smooth(q))); const x = mix(px0, XAUF, smooth(q)), y = mix(huepf, HY - 20, q) - Math.sin(q * Math.PI) * 200; at(c, x, y, 0, 1, () => at(c, 0, -r0, -0.4 * Math.sin(q * Math.PI), 1, () => { c.translate(0, r0); figur(c, s.ch, kP, r0, { dir: q > 0 ? 1 : 1, mood: "happy" }); })); }
          else { const g = mix(0.7, 1, clamp(feder, 0, 1)); at(c, X + dx, hy, Math.sin(t * 7) * 0.04 + wipp, g * (1 + plumps * 0.12), () => blit(c, aufsteller("kb-held" + s.ch, -160, -290, 160, 50, k => figur(k, s.ch, kP, 84, { mood: "happy" }), 10)), g * (1 - plumps * 0.16 + (t > 0.88 && t < 1 ? 0.12 * Math.sin((t - 0.88) / 0.12 * Math.PI) : 0))); }
        }

        // Gegner an der Lasche
        const lauf = smooth((t - 0.46) / 0.16) * ende, gX = ende < 1 ? mix(startX(s, 1 - i), gx + rx, ende) : mix(gx0, gx + rx, lauf), h = huepf + (lauf > 0 && lauf < 1 ? -Math.abs(Math.sin(lauf * Math.PI)) * 30 : 0) - Math.sin(riss * Math.PI) * 60, dreh = 0.3 * ruck * ende + eo(riss) * (TAU - 0.3) * (ende >= 1 ? 1 : 0);
        schat(gX);
        at(c, gX, h + 4 - r0 * 1.12, dreh, 1.12, () => { c.translate(0, r0); figur(c, s.gegner, kG, r0, { dir: t > 0.5 && ende > 0.9 ? -1 : 1, mood: t < 0.44 || riss > 0.1 ? "sad" : ruck > 0.3 ? "angry" : "", look: t > 0.5 ? Math.PI + 0.45 : 0, t }); });
        if (raus > 0.5 && ende > 0.9) { const hx = gx - 52 + rx, hh = riss * 40; hand(c, hx, y - 20 - hh, 17, Math.PI); hand(c, hx + 6, y + 20 - hh, 17, Math.PI); if (ruck > 0.3 && riss < 0.3) { c.beginPath(); for (const [u, v] of [[74, -104], [88, -76], [92, -48]]) { c.moveTo(gx + u - 6, v); c.lineTo(gx + u + 22, v - 5); } strich(c, 11, INK); strich(c, 5, "#fff"); } }
      });
    },
  },
};
