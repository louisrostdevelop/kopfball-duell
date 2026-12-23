// Kühlschrankbild: Das Tor hängt als Kinderzeichnung am Kühlschrank. Der Gegner malt sich heimlich größer, über den Blattrand
// bis hinauf aufs Gefrierfach, und wird mitten im Umhang-Ausmalen ertappt: vom Schützen, der oben auf der Leiter seinem Bild
// gerade einen Fleißstern verpasst.
import * as K from "../kit.js";
const { INK, TAU, COL, GOAL_W, W, at, aus, back, box, blit, clamp, drawHead, drawWornShoe, einmal, ell, eo, feld, inside, layer, lin, linX, mix, poly, shape, smooth, star, staub, strich } = K;
const X = 452, B = 232, H = 592, TEIL = -408, BX = -198, BY = -352, BB = 242, BH = 284;    // Kühlschrank (Mitte, halbe Breite, Höhe, Fuge zum Gefrierfach), Blatt darauf
const ROT = "#e8453c", BLAU = "#1f57c8", GELB = "#f7b500", GRUEN = "#3aa655";
const startX = (s, i) => (s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir / s.gr;
const hand = (c, x, y, r = 15, w = 0) => at(c, x, y, w, 1, () => { shape(c, ell(0, 0, r, r * 0.92), "#fff", INK, 4.5); c.beginPath(); for (const k of [-1, 1]) { c.moveTo(r * 0.25, k * r * 0.28); c.lineTo(r * 0.85, k * r * 0.24); } strich(c, 3, INK); });
const figur = (c, ch, col, r, o = {}) => { drawHead(c, ch, 0, -r, r, { dir: 1, look: 0, t: 1, ...o }); drawWornShoe(c, undefined, (o.dir || 1) * r * 0.16, -r * 0.08, r * 0.4, o.dir || 1, col, 0, 1); };

// ---------- Wachsstift: wackelige Linie, die sich bis k (0..1) von selbst malt ----------
const fein = pts => { const l = []; for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 7)); for (let k = 0; k < n; k++) l.push([mix(x0, x1, k / n), mix(y0, y1, k / n)]); } l.push(pts[pts.length - 1]); return l.map(([x, y], i) => [x + Math.sin(i * 1.7 + x * 0.05) * 1.1, y + Math.cos(i * 1.3 + y * 0.07) * 1.1]); };
function wachs(c, pts, col, w = 8, k = 1) {
  if (k <= 0) return; const f = pts.f ||= fein(pts), n = Math.max(2, Math.ceil(f.length * Math.min(1, k)));
  const zug = (dx, dy) => { c.beginPath(); for (let i = 0; i < n; i++) (i ? c.lineTo(f[i][0] + dx, f[i][1] + dy) : c.moveTo(f[i][0] + dx, f[i][1] + dy)); };
  c.save(); c.lineCap = c.lineJoin = "round"; zug(0, 0); strich(c, w, col);
  c.setLineDash([2, 7, 5, 9]); c.lineCap = "butt"; c.globalAlpha *= 0.42; zug(w * 0.22, -w * 0.12); strich(c, w * 0.22, "#fff"); c.setLineDash([4, 11, 1, 6]); zug(-w * 0.26, w * 0.18); strich(c, w * 0.18, "#fff"); c.restore();
}
const kreis = (x, y, r, von = -1.6, um = 6.7, ry = r) => Array.from({ length: 25 }, (_, i) => { const a = von + um * i / 24, q = r + Math.sin(i * 1.9) * r * 0.035; return [x + Math.cos(a) * q, y + Math.sin(a) * (ry + Math.sin(i * 1.4) * r * 0.03)]; });
/** Zickzack zum Ausmalen zwischen linkem und rechtem Rand */
const zick = (l, r, n) => Array.from({ length: n + 1 }, (_, i) => { const q = i / n, s = i % 2 ? r : l, z = q * (s.length - 1), k = Math.min(s.length - 2, Math.floor(z)); return [mix(s[k][0], s[k + 1][0], z - k), mix(s[k][1], s[k + 1][1], z - k)]; });
const teil = (k, a, b) => clamp((k - a) / (b - a), 0, 1);

// Das Bild (Koordinaten wie Kühlschrank: 0,0 = Mitte unten)
const HAUT = "#8a5638", TUERKIS = "#12b5b0";
const S = {
  sonneF: zick([[42, -346], [42, -312]], [[-6, -348], [8, -300]], 9), sonne: kreis(46, -352, 60, 1.5, 1.75), strahl: [[[-26, -334], [-52, -328]], [[-18, -310], [-42, -294]], [[0, -290], [-14, -266]]],
  wiese: zick([[-190, -92], [36, -96]], [[-186, -76], [36, -76]], 42),
  tor: [[-184, -94], [-186, -220], [-62, -226], [-58, -94]], netz: [[[-182, -190], [-62, -196]], [[-182, -160], [-62, -164]], [[-182, -128], [-60, -130]], [[-156, -218], [-154, -96]], [[-124, -220], [-122, -96]], [[-92, -222], [-92, -96]]],
  ball: kreis(-148, -128, 24), fleck: [0, 1, 2, 3, 4].map(k => { const w = k / 5 * TAU; return [[-148 + Math.sin(w) * 9, -128 - Math.cos(w) * 9], [-148 + Math.sin(w) * 21, -128 - Math.cos(w) * 21]]; }), flug: [[24, -116], [-10, -158], [-60, -172], [-116, -146]],
  kopf: kreis(-46, -172, 48), haut: zick([[-82, -200], [-92, -170], [-80, -140]], [[-10, -200], [0, -170], [-12, -140]], 15), beine: [[-64, -126], [-68, -90], [-82, -88]], beine2: [[-28, -126], [-24, -90], [-8, -88]],
  haar: [[-92, -188], [-100, -218], [-80, -212], [-70, -234], [-54, -216], [-40, -236], [-28, -214], [-8, -230], [-6, -206], [4, -194]], band: [[-90, -188], [-46, -196], [-2, -188]],
  auge1: kreis(-60, -174, 4), auge2: kreis(-30, -174, 4), mund: [[-70, -160], [-60, -146], [-46, -140], [-32, -146], [-22, -160], [-70, -160]],
  // Selbstbild des Gegners: Kopf um 0,0 (Radius 46), Rumpf ab Hüfte 0,0
  gKopf: kreis(0, 0, 46), gHaut: zick([[-32, -30], [-41, 0], [-28, 32]], [[32, -30], [41, 0], [28, 32]], 12), dutt1: kreis(-41, -46, 22), dutt2: kreis(41, -46, 22), dutt1F: zick([[-56, -56], [-54, -36]], [[-28, -58], [-26, -36]], 6), dutt2F: zick([[28, -58], [26, -36]], [[56, -56], [54, -36]], 6),
  gBand: [[-41, -18], [0, -29], [41, -18]], gZwinker: [[-28, 0], [-18, -8], [-7, 0]], gAuge1: kreis(-17, -3, 4.5), gAuge2: kreis(17, -3, 4.5), gMund: [[-26, 10], [-16, 25], [0, 31], [16, 25], [26, 10], [-26, 10]],
  rumpf: [[-24, 4], [-50, -112], [50, -112], [24, 4], [-24, 4]], rumpfF: zick([[-42, -104], [-20, -4]], [[42, -104], [20, -4]], 13),
  arm1: [[-46, -104], [-84, -86], [-92, -124], [-80, -150]], arm2: [[46, -104], [84, -86], [92, -124], [80, -150]],
};
const HUEFTE = [92, -214], KOPF = [92, -372];
/** Rand der Umhangfläche (Bild links von der Figur, weit weg vom Türgriff) */
const UMHANG = [[52, -322], [132, -322], [168, -262], [206, -176], [214, -118], [188, -132], [168, -104], [144, -128], [118, -104], [100, -132], [78, -196]];
const umhangF = zick([[62, -314], [84, -200], [104, -138]], [[134, -314], [186, -224], [208, -134]], 20).slice(0, 14), SPITZE = umhangF[13], umhangR = [...UMHANG, UMHANG[0]];
function bild(c, t) {   // Kinderzeichnung nach Sekunden: erst Tor, Ball und Sonne, dann malt sich der Schütze davor
  const z = (x, d) => teil(t, x, x + d);
  wachs(c, S.sonneF, GELB, 12, z(0.2, 0.1)); wachs(c, S.sonne, "#f08c00", 8, z(0.18, 0.08)); S.strahl.forEach((p, i) => wachs(c, p, GELB, 10, z(0.26 + i * 0.02, 0.05)));
  S.netz.forEach((p, i) => wachs(c, p, "#9db8e8", 5, z(0.2 + i * 0.015, 0.06))); wachs(c, S.tor, ROT, 13, z(0.16, 0.12)); wachs(c, S.wiese, GRUEN, 10, z(0.17, 0.14));
  if (t < 0.5) { c.save(); c.globalAlpha *= 1 - z(0.36, 0.12); c.setLineDash([14, 12]); wachs(c, S.flug, BLAU, 7, z(0.24, 0.07)); c.restore(); }
  const bl = z(0.27, 0.05); if (bl > 0) { shape(c, ell(-148, -128, 23 * bl), "#fff", null); wachs(c, S.ball, INK, 7, bl); shape(c, poly(S.fleck.map(p => p[0])), INK, INK, 5 * bl); S.fleck.forEach(p => wachs(c, p, INK, 5, z(0.29, 0.04))); }
  const h = z(0.42, 0.06); if (h > 0) { c.save(); c.globalAlpha *= h; shape(c, ell(-46, -172, 46), "#ffe0c2", null); c.restore(); }
  wachs(c, S.haut, "#ffc79a", 10, z(0.44, 0.1)); wachs(c, S.beine, "#ff7a1a", 11, z(0.5, 0.06)); wachs(c, S.beine2, "#ff7a1a", 11, z(0.53, 0.06));
  wachs(c, S.kopf, "#c9572e", 8, z(0.38, 0.12)); wachs(c, S.haar, "#3a2c36", 15, z(0.48, 0.1)); wachs(c, S.band, ROT, 10, z(0.54, 0.06));
  wachs(c, S.auge1, INK, 7, z(0.56, 0.03)); wachs(c, S.auge2, INK, 7, z(0.58, 0.03)); wachs(c, S.mund, INK, 6, z(0.59, 0.06));
}
const gKopf = (c, zwinker) => {   // brauner Kopf, zwei Haarknoten, türkises Stirnband, breites Grinsen
  for (const f of [-1, 1]) shape(c, ell(f * 41, -46, 21), "#3b2a3c", null); wachs(c, S.dutt1F, "#54405a", 10); wachs(c, S.dutt2F, "#54405a", 10); wachs(c, S.dutt1, "#2a1c2c", 8); wachs(c, S.dutt2, "#2a1c2c", 8);
  shape(c, ell(0, 0, 45), HAUT, null); wachs(c, S.gHaut, "#9c6644", 11); wachs(c, S.gKopf, "#4b2a1c", 8); wachs(c, S.gBand, TUERKIS, 13);
  for (const f of zwinker ? [1] : [-1, 1]) shape(c, ell(f * 17, -3, 10, 11), "#fff", null); if (zwinker) wachs(c, S.gZwinker, INK, 7); else wachs(c, S.gAuge1, INK, 6); wachs(c, S.gAuge2, INK, 6); shape(c, poly(S.gMund), "#fff", null); wachs(c, S.gMund, INK, 5);
};
/** Selbstbild: m = 0 kleines Männchen auf dem Blatt, 1 = Riesin bis aufs Gefrierfach. Erst schießen die Beine hoch, dann Muskeln, dann der Umhang */
function selbst(c, m, pump = 0, zwinker = false) {
  const lang = smooth(m / 0.45), rumpf = back((m - 0.3) / 0.3), um = teil(m, 0.55, 1), hx = mix(24, HUEFTE[0], lang), hy = mix(-112, HUEFTE[1], lang), ks = mix(0.5, 1, back((m - 0.1) / 0.4)), kx = mix(24, KOPF[0], lang), ky = mix(hy - 20, KOPF[1], smooth((m - 0.15) / 0.4));
  // Umhang: erst nur der Umriss, dann wird von oben ausgemalt; unten bleibt er leer, weil jemand hinschaut
  if (um > 0) { const f = teil(um, 0.25, 1), y = mix(-322, SPITZE[1] - 24, f); wachs(c, umhangR, "#c92a2a", 9, um / 0.4); if (f > 0) { inside(c, q => q.rect(-300, -340, 700, y + 340), () => shape(c, poly(UMHANG), "#f4564b", null)); wachs(c, umhangF, "#ff5b4e", 14, f); } }
  const w = mix(8, 20, lang), fx = [mix(16, 2, lang), mix(32, 54, lang)];
  // Schatten der Blattkante bleibt hinter den Beinen sichtbar; Beine laufen vom Blatt auf die Tür
  [-1, 1].forEach((f, i) => { const p = [[fx[i], -88], [mix(fx[i], hx + f * 15, 0.5) + 5 * lang, mix(-88, hy, 0.5)], [hx + f * mix(4, 15, lang), hy]]; wachs(c, p, BLAU, w); wachs(c, [[fx[i] + 4, -86], [fx[i] - mix(8, 22, lang), -84]], TUERKIS, w); });
  at(c, hx, hy, 0, Math.max(0.001, mix(0.14, 1, rumpf)), () => {
    if (rumpf > 0.05) for (const [f, l] of [[-1, S.arm1], [1, S.arm2]]) at(c, f * 46, -104, f * pump, 1, () => { c.translate(-f * 46, 104); wachs(c, l, HAUT, 21); shape(c, ell(f * 66, -102, 16, 13, f * -0.4), "#a06a48", null); shape(c, ell(f * 79, -153, 15), HAUT, null); });
    shape(c, poly(S.rumpf), "#3f7bea", null); wachs(c, S.rumpfF, "#6ea2ff", 13); wachs(c, S.rumpf, BLAU, 10);
    if (rumpf > 0.5) shape(c, star(0, -66, 11, 25), GELB, "#e08a00", 4);
  });
  at(c, kx, ky, zwinker ? 0.07 : 0, ks, () => gKopf(c, zwinker));
}
const flocke = (c, x, y, r) => { for (const [w, col] of [[9, INK], [4, "#fff"]]) { c.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.52, q = [Math.cos(a), Math.sin(a)]; c.moveTo(x, y); c.lineTo(x + q[0] * r, y + q[1] * r); for (const f of [-0.6, 0.6]) { c.moveTo(x + q[0] * r * 0.55, y + q[1] * r * 0.55); c.lineTo(x + q[0] * r * 0.55 + Math.cos(a + f) * r * 0.36, y + q[1] * r * 0.55 + Math.sin(a + f) * r * 0.36); } } strich(c, w, col); } };
const kuehl = c => {   // Hochformat: große Tür unten, Gefrierfach oben, links die Seitenwand
  for (const x of [-190, 190, 246]) shape(c, box(x - 20, -14, 40, 20, 5), "#3d4660", INK, 5);
  shape(c, box(-B + 40, -H + 8, 2 * B + 2, H - 18, 46), "#35836f", INK, 8);
  const k = box(-B, -H, 2 * B, H - 10, [50, 50, 18, 18]);
  shape(c, k, "#7fdcc0", INK, 8);
  inside(c, k, () => {
    c.fillStyle = linX(c, -B, B, [[0, "#b4f5df"], [0.14, "#8ce5ca"], [0.8, "#78d8bb"], [1, "#58bda2"]]); c.fillRect(-B, -H, 2 * B, H);
    c.fillStyle = "#d9fff2"; c.beginPath(); c.roundRect(-B + 46, -H + 12, 2 * B - 130, 11, 6); c.fill();
    c.fillStyle = "rgba(255,255,255,.2)"; c.beginPath(); c.moveTo(110, -H); c.lineTo(180, -H); c.lineTo(-10, 0); c.lineTo(-80, 0); c.fill();
    c.fillStyle = "#4fae95"; c.fillRect(-B, TEIL - 22, 2 * B, 18); c.fillStyle = "#c9ffee"; c.fillRect(-B, TEIL + 5, 2 * B, 8);   // Fuge zwischen den Türen
    c.beginPath(); c.moveTo(-B, TEIL); c.lineTo(B, TEIL); strich(c, 9, INK);
    c.fillStyle = "#58bda2"; c.fillRect(-B, -30, 2 * B, 22); c.beginPath(); c.moveTo(-B, -48); c.lineTo(B, -48); strich(c, 6, INK);
  });
  shape(c, k, null, INK, 8); shape(c, box(-80, -36, 160, 13, 6), "#dfe7f5", INK, 4.5); 
};
const griff = c => { for (const [y, h] of [[TEIL - 112, 92], [TEIL + 26, 150]]) { for (const q of [y + 12, y + h - 12]) shape(c, box(-220, q - 9, 22, 18, 5), "#8794b4", INK, 4.5); shape(c, box(-229, y, 21, h, 10), "#dfe7f5", INK, 6); c.fillStyle = "#fff"; c.beginPath(); c.roundRect(-225, y + 7, 5, h - 14, 3); c.fill(); } };
const blatt = c => {
  c.save(); c.translate(12, 11); c.fillStyle = "rgba(6,50,52,.45)"; c.fillRect(BX, BY, BB, BH); c.restore();
  shape(c, poly([[BX, BY], [BX + BB, BY], [BX + BB, BY + BH], [BX, BY + BH]]), "#fffdf4", INK, 5);
};
/** Zwei kleine Magnete, das Gefrierfach bleibt sonst ruhig */
const deko = c => {
  at(c, -40, -500, -0.12, 1, () => { shape(c, ell(0, 0, 27), "#fff", INK, 5); shape(c, poly([0, 1, 2, 3, 4].map(k => [Math.sin(k / 5 * TAU) * 11, -Math.cos(k / 5 * TAU) * 11])), INK, null); for (let k = 0; k < 5; k++) { const w = k / 5 * TAU; c.beginPath(); c.moveTo(Math.sin(w) * 10, -Math.cos(w) * 10); c.lineTo(Math.sin(w) * 24, -Math.cos(w) * 24); strich(c, 4, INK); } });
  flocke(c, -146, -500, 21);
};
const erdbeere = c => { const p = q => { q.moveTo(0, 30); q.bezierCurveTo(-34, 12, -32, -22, 0, -18); q.bezierCurveTo(32, -22, 34, 12, 0, 30); }; shape(c, p, "#f0403f", INK, 5); inside(c, p, () => { c.fillStyle = "#ff8078"; c.beginPath(); c.ellipse(-12, -6, 8, 12, 0.4, 0, TAU); c.fill(); }); c.fillStyle = "#ffe28a"; for (const [x, y] of [[-10, 6], [4, 0], [14, -6], [10, 12], [-2, 17], [-3, -9]]) { c.beginPath(); c.ellipse(x, y, 2, 3.2, 0, 0, TAU); c.fill(); } shape(c, star(0, -19, 7, 19, 5, -Math.PI / 2, 0.6), "#3aa655", INK, 4); };
const stift = ([hell, mitt, dkl]) => c => {   // Wachsmalstift, Spitze bei 0,0, liegt nach rechts
  shape(c, poly([[0, 0], [10, -7], [42, -19], [42, 19], [10, 7]]), hell, INK, 5);
  shape(c, box(40, -24, 176, 48, 7), mitt, INK, 6); inside(c, box(40, -24, 176, 48, 7), () => { c.fillStyle = hell; c.fillRect(40, -24, 180, 12); c.fillStyle = dkl; c.fillRect(40, 13, 180, 12); });
  shape(c, box(66, -24, 122, 48, 2), "#fff3dc", INK, 4); for (const x of [72, 176]) { c.fillStyle = mitt; c.fillRect(x, -22, 7, 44); }
  c.beginPath(); for (let i = 0; i < 24; i++) { const x = 92 + i * 3; (i ? c.lineTo : c.moveTo).call(c, x, Math.sin(i * 0.9) * 9); } strich(c, 5, mitt);
};
const magnet = c => { shape(c, star(0, 0, 30, 58), "#fff", INK, 6); shape(c, star(0, 0, 19, 42), "#ff7a1a", null); shape(c, star(-2, -4, 10, 22), "#ffb067", null); };
/** Trittleiter, Füße bei 0,0, oberste Stufe bei -h */
const leiter = (c, h) => {
  for (const f of [-1, 1]) shape(c, poly([[f * 30, -h], [f * 42, -h], [f * 58, 2], [f * 44, 2]]), "#b9743a", INK, 5);
  for (const k of [0.3, 0.64]) { const b = mix(50, 36, k); shape(c, box(-b, -h * k - 7, 2 * b, 15, 4), "#e8a35a", INK, 5); c.fillStyle = "#ffcf8f"; c.fillRect(-b + 6, -h * k - 4, 2 * b - 12, 4); }
  shape(c, box(-54, -h - 10, 108, 20, 8), "#e8a35a", INK, 6); c.fillStyle = "#ffcf8f"; c.beginPath(); c.roundRect(-46, -h - 6, 92, 6, 3); c.fill();
};
/** Größe des Schranks: passt unter das Band, wächst mit dem Selbstbild, während die Kamera zurückfährt */
const groesse = t => mix(0.77, 0.97, smooth((t - 0.76) / 0.26));
export default {
  name: "Kühlschrankbild", satz: "Das Tor hängt als Kinderbild am Kühlschrank. Der Gegner malt sich heimlich größer.",
  momente: [0.35, 0.7, 1.2],
  szene: {
    dur: K.ENDE, still: 1.2, hoch: 345, react: { opp: ["kuWeg", 0], me: ["kuWeg", 0] }, reaktionen: { kuWeg: () => ({ feet: true, dy: 5000 }) },
    // Der hohe Schrank steht hinter Band und Schrift, damit TOR frei bleibt
    back(c, s, a) {
      const t = s.t, F = groesse(t), ende = aus(s, 0.2), rein = eo(t / 0.17), nach = t > 0.15 ? Math.sin((t - 0.15) * 30) * 0.03 * Math.exp(-(t - 0.15) * 11) : 0, klatsch = clamp((t - 0.1) / 0.07, 0, 1), mehr = clamp((t - 0.74) / 0.38, 0, 1), da = back((t - 0.6) / 0.1);
      einmal(s, "steh", 0.14, () => { a.shake(14); staub(s, a, X, 240, 16); }); einmal(s, "patsch", 0.17, () => a.shake(8));
      feld(c, s, () => {
        c.save(); c.translate(X + (1 - rein) * 1250 + (1 - ende) * 1400, 0); c.scale(F, F); c.rotate((1 - rein) * 0.1 + nach + (1 - ende) * 0.08);
        c.fillStyle = "rgba(0,10,30,.32)"; c.beginPath(); c.ellipse(20, 6, 300, 20, 0, 0, TAU); c.fill();
        blit(c, layer("ku-schrank", -B - 20, -H - 20, B + 60, 20, k => { kuehl(k); deko(k); })); blit(c, layer("ku-griff", -B - 10, TEIL - 130, -B + 50, TEIL + 200, griff));
        if (klatsch > 0) {
          at(c, BX + BB / 2, BY + BH / 2, 0.25 * (1 - klatsch) - 0.014, 1.5 - 0.5 * klatsch, () => { c.translate(-BX - BB / 2, -BY - BH / 2); blit(c, layer("ku-blatt", BX - 10, BY - 10, BX + BB + 24, BY + BH + 24, blatt)); inside(c, q => q.rect(BX + 3, BY + 3, BB - 6, BH - 6), () => (t > 0.66 ? blit(c, layer("ku-bild", BX, BY, BX + BB, BY + BH, k => bild(k, 1), 1.4)) : bild(c, t))); });
          const k = back((t - 0.18) / 0.1); if (k > 0.05) at(c, BX + BB / 2 + 34, BY + 5, 0.12, k * 0.9, () => { c.save(); c.globalAlpha *= 0.25; c.beginPath(); c.ellipse(5, 11, 28, 24, 0, 0, TAU); c.fillStyle = "#063"; c.fill(); c.restore(); erdbeere(c); });
          if (da > 0.03) at(c, 4, -86, 0, Math.min(1, da), () => { c.translate(-4, 86); selbst(c, mehr, t > 1.12 && !a.calm ? Math.sin((t - 1.12) * 16) * 0.13 : 0, t > 1.17); });
        }
        c.restore();
      });
    },
    front(c, s, a) {
      const t = s.t, F = groesse(t), ende = aus(s, 0.2), i = s.i, kP = s.col, kG = i ? COL.p1 : COL.p2, r0 = 54 / s.gr, mehr = clamp((t - 0.74) / 0.38, 0, 1), ertappt = back((t - 1.12) / 0.08) * smooth(ende * 4 - 3);
      feld(c, s, () => {
        const schat = x => { c.fillStyle = "rgba(0,10,30,.28)"; c.beginPath(); c.ellipse(x, 4, 54, 8, 0, 0, TAU); c.fill(); };
        // der Schrank rauscht herein, beide hüpfen zur Seite
        const hops = t > 0.03 && t < 0.21 ? -Math.sin((t - 0.03) / 0.18 * Math.PI) * 70 : 0, platz = smooth((t - 0.03) / 0.18) * ende;
        // ---- Schütze: steigt auf die Trittleiter und klebt einen Fleißstern neben seinen gemalten Kopf
        const LH = 196, hub = smooth((t - 0.76) / 0.13) * ende, pX = mix(startX(s, i), X - B * F - mix(66, 34, hub), platz), ph = hops - (LH + 8) * hub - Math.sin(hub * Math.PI) * 26, hk = back((t - 0.72) / 0.14) * smooth(ende * 3 - 2);
        if (hub < 0.2) schat(pX);
        if (hk > 0.03) at(c, X - B * F - 32, 4, 0, 1, () => leiter(c, LH), hk);
        const sk = clamp((t - 0.92) / 0.12, 0, 1), weg = smooth(ende * 2.5 - 1.5), druck = Math.sin(clamp((t - 1.04) / 0.14, 0, 1) * Math.PI), sx = mix(pX + 40, X - 134 * F, smooth(sk)), sy = mix(ph - 100, -284 * F, smooth(sk)) - Math.sin(sk * Math.PI) * 34;
        at(c, pX, ph + 4, 0.16 * smooth(sk) * ende, 1.18, () => figur(c, s.ch, kP, r0, { dir: 1, mood: t < 1.12 || ende < 0.9 ? "happy" : "", look: t < 1.12 ? -0.35 : -0.1, t }));
        if (sk > 0 && weg > 0.03) {
          at(c, sx, sy, -0.12, (0.92 + druck * 0.16) * weg, () => magnet(c)); hand(c, sx - 40, sy + 26, 23 * weg, -0.5);
          if (t > 1.04 && ende > 0.9) { c.beginPath(); for (const w of [-2.15, -1.6, -1.05]) { c.moveTo(sx + Math.cos(w) * 60, sy + Math.sin(w) * 60); c.lineTo(sx + Math.cos(w) * 76, sy + Math.sin(w) * 76); } strich(c, 11, INK); strich(c, 5, "#ff9a4a"); }
        }

        // ---- Gegner mit dem Riesenstift: malt sich größer, erstarrt mitten im Strich, als er erwischt wird
        const erw = t > 1.12 && ende > 0.9, gX = mix(startX(s, 1 - i), X + (B + 40) * F + mix(62, 74, smooth(mehr)), platz), da = back((t - 0.58) / 0.1) * smooth(ende * 4 - 3);
        const h = hops - 110 * Math.sin(smooth(mehr) * Math.PI) - (erw ? 22 * Math.sin(clamp((t - 1.12) / 0.14, 0, 1) * Math.PI) : 0); schat(gX);
        at(c, gX, h + 4, 0, 1.18, () => figur(c, s.gegner, kG, r0, { dir: t > 0.2 && ende > 0.9 ? -1 : 1, mood: t < 0.5 || erw ? "sad" : "happy", look: erw ? Math.PI + 0.35 : t > 0.2 ? Math.PI + 0.5 : 0, t }));
        if (da > 0.03) {   // Spitze: Beine hoch, Schulter, dann im Zickzack durch den Umhang bis zum abgebrochenen Strich
          const w3 = [[42, -112], [120, -238], [140, -318], SPITZE], z = clamp(mehr / 0.62, 0, 1) * 2, n = mehr < 0.62 ? Math.min(1, Math.floor(z)) : 2, f = mehr < 0.62 ? smooth(z - n) : (mehr - 0.62) / 0.38, wackel = mehr > 0 && mehr < 1 ? Math.sin(t * 70) * (n === 2 ? 14 : 5) : 0;
          const zx = X + F * (mix(w3[n][0], w3[n + 1][0], f) + wackel), zy = F * mix(w3[n][1], w3[n + 1][1], f), hx2 = gX - 6, hy = h - 166, w = Math.atan2(hy - zy, hx2 - zx), d = clamp(Math.hypot(hx2 - zx, hy - zy), 90, 300), rot = mehr > 0.6;
          if (erw) { c.fillStyle = "#ff5b4e"; for (const [u, v, q] of [[6, 20, 4], [-10, 28, 3], [14, 34, 2.6], [-2, 42, 2.2]]) { c.beginPath(); c.arc(zx + u, zy + v + (t - 1.12) * 60, q, 0, TAU); c.fill(); } }
          at(c, zx, zy, w, da, () => { at(c, 0, 0, 0, 1.3, () => blit(c, layer("ku-stift" + rot, -8, -34, 226, 34, stift(rot ? ["#ff8b7c", ROT, "#b52a2a"] : ["#7fb2ff", BLAU, "#1a4797"]), 1.4))); hand(c, d, 24, 23, -Math.PI / 2); });
        }
        if (ertappt > 0.05) {
          at(c, gX + 70, -70, 1.45, ertappt, () => { c.beginPath(); for (const w of [-2.2, -1.57, -0.94]) { c.moveTo(Math.cos(w) * 16, Math.sin(w) * 16); c.lineTo(Math.cos(w) * 42, Math.sin(w) * 42); } strich(c, 13, INK); strich(c, 6, "#fff"); });
          at(c, gX + 54, -84 + (t - 1.12) * 40, 0.15, ertappt * 1.25, () => shape(c, q => { q.moveTo(0, -20); q.quadraticCurveTo(15, 4, 0, 8); q.quadraticCurveTo(-15, 4, 0, -20); }, "#8fdcff", INK, 4));
        }
      });
    },
  },
};
