// Dauerwelle: Das Tor sitzt als Kundin im Friseurstuhl; aus dem glatten Netz wird eine riesige Lockenpracht, der Gegner ist als Nächster dran.
import * as K from "../kit.js";
const { INK, TAU, COL, GOAL_W, W, at, aus, back, blit, box, clamp, drawBall, drawHead, drawWornShoe, einmal, ell, eo, feld, inside, layer, lin, linX, mix, poly, shape, smooth, staub, strich } = K;
const startX = (s, i) => (s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir / s.gr;
/** Figur mit etwas angehobenem Kopf, damit der Schuh den Mund frei lässt */
const figur = (c, ch, col, r, o = {}) => { const d = o.dir || 1; drawWornShoe(c, undefined, d * r * 0.1, -r * 0.14, r * 0.4, d, col, 0, 1); drawHead(c, ch, 0, -r * 1.3, r, { dir: 1, look: 0, t: 1, ...o }); };
const hand = (c, x, y, r = 16) => { shape(c, ell(x, y, r, r * 0.92), "#fff", INK, 4.5); c.beginPath(); c.moveTo(x - r * 0.3, y - r * 0.1); c.lineTo(x - r * 0.3, y + r * 0.6); c.moveTo(x + r * 0.3, y - r * 0.1); c.lineTo(x + r * 0.3, y + r * 0.6); strich(c, 2.8, INK); };
const X = 488, B = 138, OBEN = -226, UNTEN = -86, GX = 902, MAST = 776;     // Tor-Kundin: Mitte, halbe Breite, Latte, Pfostenfuß; Platz des Gegners; Haubenständer
const ROSE = "#ff8fb0", RHELL = "#ffc4d3", RTIEF = "#d95a85", MINT = "#8fe3cd", MHELL = "#c9f7ea", MTIEF = "#4fb39c", CREME = "#fff4de", BLOND = "#ffe9a6", BHELL = "#fffbe6", BTIEF = "#e6b45a", CHROM = "#d6deec", CTIEF = "#8a97b4";

// ---------- Haarpracht: fünf große Massen, 0,0 = Lattenmitte. Jede hat unten Schatten, dünne goldbraune Strähnen und ein breites Glanzlicht ----------
const STRAEHNE = "#b98236", zieh = (c, l) => { for (const [x, y, ...k] of l) { c.moveTo(x, y); for (let j = 0; j < k.length; j += 6) c.bezierCurveTo(...k.slice(j, j + 6)); } };
/** Seitenwelle: fällt neben dem Pfosten und schwingt unten nach außen (rechte Seite, links gespiegelt) */
const welle = q => { q.moveTo(60, -86); q.bezierCurveTo(160, -160, 274, -96, 262, 2); q.bezierCurveTo(256, 50, 216, 62, 222, 100); q.bezierCurveTo(228, 136, 284, 132, 288, 74); q.bezierCurveTo(336, 128, 298, 200, 226, 196); q.bezierCurveTo(152, 190, 120, 130, 130, 60); q.lineTo(120, -20); q.closePath(); };
/** Seitenrolle über dem Pfosten */
const rolle = q => { q.moveTo(212, -92); q.bezierCurveTo(222, -34, 172, 6, 118, 4); q.bezierCurveTo(56, 2, 18, -40, 30, -98); q.bezierCurveTo(42, -160, 196, -174, 212, -92); q.closePath(); };
/** Tolle in der Mitte: eine einzige große Woge, die sich nach vorn einrollt */
const tolle = q => { q.moveTo(-128, -52); q.bezierCurveTo(-176, -176, -62, -222, 28, -206); q.bezierCurveTo(140, -188, 152, -72, 88, -28); q.bezierCurveTo(40, 6, -96, 10, -128, -52); q.closePath(); };
const masse = (c, p, y0, y1, dunkel, linien, glanz, br) => {
  shape(c, p, lin(c, y0, y1, [[0, BHELL], [0.3, BLOND], [0.68, "#ffd671"], [1, BTIEF]]), null);
  inside(c, p, () => { c.beginPath(); zieh(c, dunkel); c.fillStyle = "rgba(196,126,40,.5)"; c.fill(); c.beginPath(); zieh(c, linien); strich(c, 3.4, STRAEHNE); c.beginPath(); zieh(c, glanz); strich(c, br, "#fffdf0"); });
  shape(c, p, null, INK, 7);
};
const TEIL = {
  welle: c => masse(c, welle, -130, 210, [[130, 60, 136, 130, 200, 176, 250, 168, 300, 160, 312, 120, 296, 86, 350, 150, 300, 230, 226, 210, 120, 200, 100, 120, 130, 60], [150, -50, 210, -40, 236, 20, 196, 60, 160, 90, 150, 40, 150, -50]], [[120, -96, 206, -104, 238, -50, 226, 8, 216, 52, 182, 70, 188, 112, 194, 158, 250, 172, 290, 140], [130, -66, 190, -72, 208, -30, 198, 10, 188, 46, 158, 66, 164, 114, 170, 150, 196, 172, 226, 178]], [[236, -58, 250, -30, 246, 0, 240, 22]], 17),
  rolle: c => {
    masse(c, rolle, -160, 10, [[222, -80, 210, -14, 160, -20, 116, -22, 70, -24, 40, -46, 30, -84, 0, 40, 200, 60, 222, -80]], [[190, -92, 190, -48, 158, -20, 120, -22, 84, -24, 58, -48, 62, -86], [168, -90, 166, -58, 146, -42, 120, -44, 98, -46, 84, -62, 86, -84]], [[62, -118, 88, -146, 140, -150, 170, -126]], 19);
    c.beginPath(); zieh(c, [[212, -92, 196, -128, 92, -132, 88, -82, 88, -48, 142, -44, 144, -76, 144, -92, 128, -98, 118, -90]]); strich(c, 6, INK);
  },
  tolle: c => {
    masse(c, tolle, -215, 0, [[-134, -60, -90, -14, 40, -20, 84, -60, 120, -90, 130, -110, 128, -140, 190, -40, 60, 40, -40, 20, -90, 10, -130, -20, -134, -60]], [[-106, -56, -128, -148, -50, -184, 22, -172, 96, -160, 112, -86, 66, -56], [-78, -44, -96, -118, -38, -150, 18, -140, 66, -130, 78, -86, 46, -66], [-46, -34, -56, -86, -26, -116, 10, -110]], [[-96, -150, -70, -184, -16, -192, 34, -184]], 22);
    c.beginPath(); zieh(c, [[-128, -52, -60, -8, 62, -28, 62, -84, 62, -122, 4, -126, 0, -92, -2, -76, 14, -66, 28, -76]]); strich(c, 6.5, INK);
  },
};
/** Reihenfolge von hinten nach vorn: Name, Seite, Verzögerung */
const HAAR = [["welle", 1, 0.05], ["welle", -1, 0.06], ["rolle", 1, 0.025], ["rolle", -1, 0.035], ["tolle", 1, 0]], FORM = { welle, rolle, tolle };
/** Ganze Pracht; q(k): Größe je Masse (1 = voll), w(k): Wippen. Erst der weiße Rand ringsum, dann die Massen */
const pracht5 = (c, q, w) => { const je = fn => HAAR.forEach(([n, f], k) => { const g = q(k); if (g > 0.03) at(c, 0, 0, w(k) * f, g * f, () => fn(n), g); }); je(n => { c.beginPath(); FORM[n](c); strich(c, 25, "#fff"); }); je(n => blit(c, layer("dw-" + n, -185, -230, 325, 210, TEIL[n]))); };
/** Salonspiegel als ruhiger Grund hinter der Kundin, 0,0 = Mitte am Boden */
const salon = c => {
  const bogen = (d, u = 0) => q => { q.moveTo(-330 + d, -8 - u); q.lineTo(-330 + d, -330); q.bezierCurveTo(-330 + d, -500 + d * 0.4, -230, -552 + d, 0, -552 + d); q.bezierCurveTo(230, -552 + d, 330 - d, -500 + d * 0.4, 330 - d, -330); q.lineTo(330 - d, -8 - u); q.closePath(); };
  shape(c, bogen(0), lin(c, -548, 0, [[0, "#ffb0c8"], [0.5, ROSE], [1, RTIEF]]), INK, 8); shape(c, bogen(44, 0), lin(c, -500, 0, [[0, "#17405c"], [0.6, "#1f6377"], [1, "#2b8288"]]), INK, 7);
  inside(c, bogen(48), () => { c.fillStyle = "rgba(190,255,245,.09)"; for (const x of [-190, 60]) { c.beginPath(); c.moveTo(x, -560); c.lineTo(x + 90, -560); c.lineTo(x - 110, 0); c.lineTo(x - 200, 0); c.fill(); } });
  const L = [], P = [[-308, -330], [-308, -491], [-215, -530], [0, -530]]; for (const y of [-60, -137, -214, -291]) L.push([-308, y], [308, y]);
  for (const u of [0.13, 0.33, 0.55, 0.77, 1]) { const v = 1 - u, [x, y] = [0, 1].map(m => v ** 3 * P[0][m] + 3 * v * v * u * P[1][m] + 3 * v * u * u * P[2][m] + u ** 3 * P[3][m]); L.push([x, y]); if (x < -1) L.push([-x, y]); }
  for (const [x, y] of L) { c.fillStyle = "rgba(255,240,170,.45)"; c.beginPath(); c.arc(x, y, 21, 0, TAU); c.fill(); shape(c, ell(x, y, 13), "#fff6c8", INK, 4.5); }
};
const schleife = c => {
  for (const f of [-1, 1]) { shape(c, q => { q.moveTo(f * 8, 10); q.lineTo(f * 58, 76); q.lineTo(f * 34, 70); q.lineTo(f * 22, 88); q.lineTo(-f * 4, 20); q.closePath(); }, "#e01668", INK, 6); }
  for (const f of [-1, 1]) { const p = q => { q.moveTo(0, 0); q.bezierCurveTo(f * 26, -62, f * 104, -66, f * 104, -12); q.bezierCurveTo(f * 106, 52, f * 34, 50, 0, 0); }; shape(c, p, "#ff2f86", INK, 7); inside(c, p, () => { c.fillStyle = "#d3125f"; c.beginPath(); c.ellipse(f * 62, 40, 58, 22, -f * 0.2, 0, TAU); c.fill(); }); c.beginPath(); c.moveTo(f * 52, -34); c.quadraticCurveTo(f * 74, -44, f * 88, -26); strich(c, 9, "#ff9cc6"); shape(c, p, null, INK, 7); c.beginPath(); c.moveTo(f * 38, -8); c.lineTo(f * 58, -12); c.moveTo(f * 38, 8); c.lineTo(f * 54, 14); strich(c, 5, "#a30a48"); }
  c.fillStyle = INK; c.beginPath(); c.arc(0, 0, 45, 0, TAU); c.fill(); shape(c, ell(0, 0, 33), "#ff5ba0", null);
};
const wickler = c => { shape(c, box(-24, -14, 48, 28, 9), ROSE, INK, 5); c.fillStyle = RHELL; c.fillRect(-20, -9, 40, 6); c.fillStyle = RTIEF; for (const [x, y] of [[-13, 4], [0, 4], [13, 4], [-7, -5], [7, -5]]) { c.beginPath(); c.arc(x, y, 2.6, 0, TAU); c.fill(); } for (const f of [-1, 1]) shape(c, box(f * 24 - 5, -16, 10, 32, 5), "#ff6f98", INK, 4); };
const kamm = c => { shape(c, q => { q.moveTo(-34, -9); q.lineTo(34, -9); q.lineTo(34, 12); for (let k = 0; k < 7; k++) { const x = 34 - k * 9.5; q.lineTo(x - 5, 12); q.lineTo(x - 5, 0); q.lineTo(x - 9.5, 0); q.lineTo(x - 9.5, 12); } q.lineTo(-34, 12); q.closePath(); }, "#7a5cff", INK, 4); c.beginPath(); c.moveTo(-28, -4); c.lineTo(28, -4); strich(c, 3, "#b7a6ff"); };
const haube = c => {   // Trockenhaube, 0,0 = Mitte des unteren Randes
  const d = q => { q.moveTo(-152, 0); q.bezierCurveTo(-162, -112, -96, -164, 0, -164); q.bezierCurveTo(96, -164, 162, -112, 152, 0); q.closePath(); };
  shape(c, d, lin(c, -164, 0, [[0, MHELL], [0.45, MINT], [1, MTIEF]]), INK, 7);
  inside(c, d, () => { c.beginPath(); c.moveTo(-122, -30); c.bezierCurveTo(-122, -96, -84, -132, -36, -142); strich(c, 15, "rgba(255,255,255,.75)"); c.fillStyle = "rgba(20,90,90,.22)"; c.beginPath(); c.ellipse(120, -40, 60, 110, 0.3, 0, TAU); c.fill(); });
  for (const x of [-46, 0, 46]) shape(c, box(x - 7, -112, 14, 40, 7), "#2f8d7b", INK, 4);
  shape(c, box(-164, -16, 328, 27, 13), CHROM, INK, 6); c.beginPath(); c.moveTo(-148, -8); c.lineTo(100, -8); strich(c, 5, "#fff");
};
const stuhl = c => {   // Fuß, Lehnen, Umhang; 0,0 = Mitte am Boden
  shape(c, ell(0, -2, 82, 13), CHROM, INK, 6); c.beginPath(); c.ellipse(-12, -6, 48, 4, 0, 0, TAU); c.fillStyle = "#fff"; c.fill(); shape(c, box(-15, -40, 30, 36, 5), linX(c, -15, 15, [[0, "#fff"], [0.5, CHROM], [1, CTIEF]]), INK, 5);
  shape(c, box(-142, -112, 284, 92, 26), RTIEF, INK, 6);
  for (const f of [-1, 1]) shape(c, box(f * 160 - 22, -86, 44, 24, 12), ROSE, INK, 5);
  const u = q => { q.moveTo(-B - 8, -96); q.bezierCurveTo(-160, -76, -170, -46, -172, -22); for (let k = 0; k < 8; k++) q.quadraticCurveTo(-172 + 43 * k + 21, -4, -172 + 43 * (k + 1), -22); q.bezierCurveTo(170, -46, 160, -76, B + 8, -96); q.closePath(); };
  shape(c, u, MINT, INK, 6);
  inside(c, u, () => { c.fillStyle = "rgba(20,110,100,.28)"; c.fillRect(-200, -36, 400, 40); for (let j = 0; j < 4; j++) for (let k = -5; k < 6; k++) { c.fillStyle = "#fff"; c.beginPath(); c.ellipse(k * 36 + (j % 2) * 18, -90 + j * 23, 6.5, 6, 0, 0, TAU); c.fill(); } c.beginPath(); for (const x of [-100, -40, 34, 96]) { c.moveTo(x * 0.8, -88); c.quadraticCurveTo(x, -50, x * 1.18, -14); } strich(c, 5, "rgba(30,130,115,.5)"); });
  shape(c, u, null, INK, 6);
};
const pfosten = (q, d = 0) => { q.moveTo(-B + d, UNTEN); q.lineTo(-B + d, OBEN + d); q.lineTo(B - d, OBEN + d); q.lineTo(B - d, UNTEN); };
const rahmen = c => {   // Tor als Gesicht, 0,0 = Mitte am Boden
  const f = box(-B, OBEN, 2 * B, UNTEN - OBEN, 4); shape(c, f, "#ffb9c4", null);
  inside(c, f, () => { const netz = () => { c.beginPath(); for (let k = -9; k < 10; k++) { c.moveTo(k * 34 - 72, OBEN); c.lineTo(k * 34 + 72, UNTEN); c.moveTo(k * 34 + 72, OBEN); c.lineTo(k * 34 - 72, UNTEN); } }; c.save(); c.translate(2, 3); netz(); strich(c, 5, "rgba(190,60,105,.45)"); c.restore(); netz(); strich(c, 4.5, "#fff"); c.fillStyle = "rgba(170,50,95,.28)"; c.fillRect(-B, OBEN, 2 * B, 34); });
};
const latte = c => { c.lineCap = "butt"; c.lineJoin = "miter"; c.beginPath(); pfosten(c); strich(c, 44, INK); c.beginPath(); pfosten(c); strich(c, 31, "#fff"); c.beginPath(); pfosten(c, 9); strich(c, 9, "#c3cde4"); c.lineCap = c.lineJoin = "round"; c.beginPath(); c.moveTo(-B - 16, UNTEN); c.lineTo(-B + 16, UNTEN); c.moveTo(B - 16, UNTEN); c.lineTo(B + 16, UNTEN); strich(c, 7, INK); };
const spiegel = (c, froh) => {   // Handspiegel, 0,0 = Griffende
  shape(c, box(-9, -52, 18, 58, 9), RTIEF, INK, 5); shape(c, ell(0, -100, 56, 60), ROSE, INK, 6); shape(c, ell(0, -100, 43, 47), "#dff6ff", INK, 5);
  inside(c, ell(0, -100, 41, 45), () => { if (froh) { c.fillStyle = "#ffd3d6"; c.fillRect(-24, -104, 48, 60); at(c, 0, -104, 0, 0.17, () => pracht5(c, () => 1, () => 0)); c.beginPath(); c.arc(-9, -90, 5, 3.4, 6); c.moveTo(14, -91); c.arc(9, -90, 5, 3.4, 6); c.moveTo(-6, -77); c.quadraticCurveTo(0, -71, 6, -77); strich(c, 3.4, INK); } c.beginPath(); c.moveTo(-34, -88); c.lineTo(-6, -138); c.moveTo(-26, -76); c.lineTo(10, -138); strich(c, 7, "rgba(255,255,255,.55)"); });
};

export default {
  name: "Dauerwelle", satz: "Das Tor bekommt eine Dauerwelle, und der Gegner ist als Nächster dran.",
  momente: [0.5, 0.79, 1.24],
  szene: {
    dur: K.ENDE, still: 1.24, hoch: 384, ball: true, react: { opp: ["daWeg", 0], me: ["daWeg", 0] }, reaktionen: { daWeg: () => ({ feet: true, dy: 5000 }) },
    back(c, s) { const g = back((s.t - 0.03) / 0.26) * aus(s, 0.2); if (g > 0.02) feld(c, s, () => at(c, X, 0, 0, mix(0.8, 1, g), () => blit(c, layer("dw-salon", -345, -560, 345, 6, salon)), g)); },
    front(c, s, a) {
      const t = s.t, ende = aus(s, 0.2), i = s.i, kP = s.col, kG = i ? COL.p1 : COL.p2, r0 = 54 / s.gr, ruhig = a.calm;
      const da = back(t / 0.24), zu = eo((t - 0.55) / 0.13), auf = smooth((t - 0.9) / 0.2), pracht = clamp((t - 0.93) / 0.24, 0, 1);
      /** Jede Locke springt für sich heraus und federt nach */
      const feder = d => { const z = t - 0.93 - d; if (z <= 0) return 0; if (ruhig) return 1; const k = clamp(z / 0.13, 0, 1); return smooth(k) * (1 + Math.sin(Math.max(0, z - 0.09) * 26) * 0.17 * Math.exp(-Math.max(0, z - 0.09) * 9)); };
      einmal(s, "klapp", 0.66, () => a.shake(7)); einmal(s, "puff", 0.95, () => { a.shake(12); staub(s, a, X, 190, 12, "rgba(255,236,190,.75)"); });
      const ruckel = zu >= 1 && auf <= 0 && !ruhig ? Math.sin(t * 46) * 3 : 0;
      feld(c, s, () => {
        const g = da * ende; if (g <= 0.02) return;
        // Karierter Salonboden
        const mb = 520 * eo(t / 0.25) * ende, MX = 532; inside(c, ell(MX, 6, mb, 36 * ende), () => { c.fillStyle = CREME; c.fillRect(MX - 500, -40, 1000, 90); c.fillStyle = RHELL; for (let j = 0; j < 4; j++) for (let k = -10; k < 10; k++) if ((j + k) & 1) { const y0 = -30 + j * 18, y1 = y0 + 18, q = y => 1 + (y + 30) / 260; c.beginPath(); c.moveTo(MX + k * 50 * q(y0), y0); c.lineTo(MX + (k + 1) * 50 * q(y0), y0); c.lineTo(MX + (k + 1) * 50 * q(y1), y1); c.lineTo(MX + k * 50 * q(y1), y1); c.fill(); } }); shape(c, ell(MX, 6, mb, 36 * ende), null, INK, 6);
        // Haube: erst offen, dann über der Kundin, am Ende senkt sie sich schon über den Gegner
        const hx = mix(mix(GX + 20, X, zu), GX, auf), hy = mix(mix(-236, OBEN + 8, zu), -196, auf) - Math.sin(auf * Math.PI) * 70 - (zu < 1 ? Math.sin(zu * Math.PI) * 50 : 0) + ruckel * 0.4 + (auf >= 1 && !ruhig ? Math.sin((t - 1.1) * 9) * 5 : 0), hr = mix(mix(0.42, 0, zu), 0.07, auf), hs = mix(mix(0.66, 1.04, zu), 0.74, auf);
        const dome = () => { const oy = hy - 150 * hs; c.beginPath(); c.moveTo(MAST, -10); c.lineTo(MAST, oy + 46); c.quadraticCurveTo(MAST, oy - 14, mix(MAST, hx, 0.45), oy - 12); c.quadraticCurveTo(hx, oy - 12, hx, oy + 12); strich(c, 23, INK); strich(c, 13, CHROM); shape(c, ell(MAST, -8, 40, 8), CHROM, INK, 5); at(c, hx, hy, hr + ruckel * 0.006, hs, () => blit(c, layer("dw-haube", -175, -175, 175, 22, haube))); };
        c.save(); c.translate(0, (1 - g) * 60); c.globalAlpha *= clamp(g * 2, 0, 1);
        // Gegner: sitzt eingedreht daneben und schielt bang zur Haube hinauf
        const gl = smooth((t - 0.04) / 0.26), gx = mix(startX(s, 1 - i), GX, gl * ende), rG = mix(r0, 62, gl * ende), bang = t > 0.95, zitter = bang && !ruhig ? Math.sin(t * 50) * 1.6 * ende : 0;
        const gegner = () => at(c, gx + zitter, -Math.sin(gl * Math.PI) * 70 * (gl < 1 ? 1 : 0), 0, 1, () => {
          figur(c, s.gegner, kG, rG, { dir: -1, mood: "", look: bang ? -Math.PI / 2 + 0.05 : Math.PI + 0.4, t });
          const mx = -rG * 0.14, my = -rG * 0.88, mr = rG * 0.34;
          if (bang) { shape(c, q => { q.moveTo(mx - mr, my + 8); q.quadraticCurveTo(mx - mr * 0.9, my - 9, mx, my - 9); q.quadraticCurveTo(mx + mr * 0.9, my - 9, mx + mr, my + 8); q.quadraticCurveTo(mx + mr * 0.5, my + 2, mx, my + 9); q.quadraticCurveTo(mx - mr * 0.5, my + 2, mx - mr, my + 8); }, "#fff", INK, 5); c.beginPath(); for (const x of [-0.5, 0, 0.5]) { c.moveTo(mx + mr * x, my - 7); c.lineTo(mx + mr * x, my + 4); } strich(c, 3, INK); const sw = clamp((t - 1.02) / 0.1, 0, 1) * ende; if (sw > 0) at(c, rG * 1.42, -rG * 1.3, 0.25, sw * 1.2, () => shape(c, q => { q.moveTo(0, -20); q.bezierCurveTo(16, 2, 12, 16, 0, 16); q.bezierCurveTo(-12, 16, -16, 2, 0, -20); }, "#8fe0ff", INK, 5)); }
          [[-47, -2.2, -0.5], [47, -2.2, 0.5], [0, -2.5, 0]].forEach(([x, y, w], k) => { const q = back((t - 0.66 - k * 0.05) / 0.1) * ende; if (q > 0.02) at(c, x, y * rG, w, q * 1.12, () => { c.beginPath(); c.moveTo(-12, 12); c.lineTo(-15, 28); c.moveTo(12, 12); c.lineTo(15, 28); strich(c, 9, INK); wickler(c); }); });
        });
        if (auf > 0) gegner();
        if (auf > 0 || zu <= 0) dome();
        const nah = 1 + 0.26 * (1 - smooth((t - 0.52) / 0.12)); at(c, X, 0, (1 - da) * 0.3, g * nah, () => {
          // Haarpracht: Masse für Masse springt heraus und federt nach
          if (pracht > 0) at(c, 0, OBEN + 6, 0, 1, () => pracht5(c, k => feder(HAAR[k][2]), k => ruhig ? 0 : Math.sin(t * 14 + k * 1.7) * (k < 2 ? 0.022 : 0.012)));
          blit(c, layer("dw-stuhl", -200, -125, 200, 20, stuhl));
          blit(c, layer("dw-rahmen", -B - 4, OBEN - 4, B + 4, UNTEN + 4, rahmen));
          // Gesicht: erst betrübt hinter Zotteln, dann geschmeichelt
          const froh = pracht > 0.35, zwink = froh && !ruhig ? clamp(Math.sin((t - 1.02) * 15), 0, 1) ** 3 : 0;
          for (const f of [-1, 1]) at(c, f * 50, OBEN + 62, 0, 1.08, () => {
            shape(c, ell(0, 0, 25, 28), "#fff", INK, 5); inside(c, ell(0, 0, 23, 26), () => { const bx = froh ? 9 : Math.sin(t * 5) * 3, by = froh ? 1 : 9; c.fillStyle = "#3fae9a"; c.beginPath(); c.arc(bx, by, 15, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(bx, by, 9.5, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(bx + 5, by - 6, 5, 0, TAU); c.fill(); const l = froh ? -19 + zwink * 42 : -8, bg = froh ? 9 * (1 - 2 * zwink) : -5 * -f; const lid = q => { q.moveTo(-30, l + bg); q.quadraticCurveTo(0, l - (froh ? bg : 0), 30, l + (froh ? bg : -bg)); }; c.beginPath(); c.moveTo(-30, -50); lid(c); c.lineTo(30, -50); c.lineTo(-30, -50); c.fillStyle = ROSE; c.fill(); c.beginPath(); lid(c); strich(c, 5, INK); });
            if (froh) { const ly = -10 + zwink * 24; c.beginPath(); for (const k of [-1, 0, 1]) { const x0 = f * (17 + k * 5), yy = ly + k * 5; c.moveTo(x0, yy); c.quadraticCurveTo(x0 + f * 10, yy - 1, x0 + f * (17 + k * 2), yy - 13 + zwink * 20 + k * 5); } strich(c, 6, INK); }
            shape(c, ell(0, 0, 25, 28), null, INK, 5);
            c.fillStyle = "rgba(255,70,115,.6)"; c.beginPath(); c.ellipse(f * 34, 36, 14, 9, 0, 0, TAU); c.fill();
          });
          at(c, 0, OBEN + 108, 0, 1.12, () => froh ? shape(c, q => { q.moveTo(-27, -7); q.quadraticCurveTo(-10, -13, 0, -6); q.quadraticCurveTo(10, -13, 27, -7); q.quadraticCurveTo(0, 26, -27, -7); }, "#ef3f63", INK, 4.5) : (c.beginPath(), c.moveTo(-19, 7), c.quadraticCurveTo(0, -11, 19, 7), strich(c, 7, "#a81f4a")));
          // Glattes Netz: fällt als zerzauste Zotteln ins Gesicht, die Augen lugen hervor
          const glatt = 1 - smooth((t - 0.62) / 0.07); if (glatt > 0.02) {
            const Z = [[-104, 158, -20, 30], [104, 150, 22, 30], [-20, 70, -20, 25], [38, 54, 16, 25]], o = OBEN + 6;
            for (const [x, l0, dx, br] of Z) { const l = l0 * glatt, w = dx + (ruhig ? 0 : Math.sin(t * 9 + x) * 4), p = q => { q.moveTo(x - br, o); q.quadraticCurveTo(x - br * 1.1, o + l * 0.6, x + w - 5, o + l); q.lineTo(x + w * 0.7 + 1, o + l * 0.8); q.lineTo(x + w + 10, o + l * 0.93); q.quadraticCurveTo(x + br * 1.1, o + l * 0.5, x + br, o); q.closePath(); }; shape(c, p, lin(c, o, o + l, [[0, "#c79a55"], [0.4, "#e6cd92"], [1, "#d8b46c"]]), INK, 5); c.beginPath(); c.moveTo(x - br * 0.2, o + 10); c.quadraticCurveTo(x, o + l * 0.4, x + w * 0.5, o + l * 0.68); strich(c, 3.5, "#a87838"); }
          }
          blit(c, layer("dw-latte", -B - 26, OBEN - 26, B + 26, UNTEN + 8, latte));
          if (glatt > 0.02) { const z = () => { c.beginPath(); for (const [x, u, v] of [[-70, -106, -34], [4, 26, -44], [70, 112, -30]]) { c.moveTo(x, OBEN + 4); c.quadraticCurveTo(x, OBEN + v * glatt, u, OBEN - 12 + v * glatt); } }; z(); strich(c, 19, INK); z(); strich(c, 10, "#e6cd92"); }
          // Lockenwickler
          const wk = 1 - smooth((t - 0.94) / 0.05); if (t > 0.6 && wk > 0) for (let k = 0; k < 7; k++) { const q = back((t - 0.62 - (k % 5) * 0.02) / 0.09) * wk, x = -126 + k * 42; if (q > 0.02) at(c, x, OBEN + 26, x * 0.0022, q, () => blit(c, layer("dw-wickler", -34, -20, 34, 20, wickler))); }
          // Der Ball hüpft von Locke zu Locke und bleibt als Haarspange in der Schleife
          if (t > 0.97) {
            const bt = clamp((t - 0.98) / 0.2, 0, 1), W3 = [[210, -40], [120, -170], [10, -230], [-104, -128]], j = Math.min(2, Math.floor(bt * 3)), z = bt * 3 - j, bx = mix(W3[j][0], W3[j + 1][0], z), by = OBEN + mix(W3[j][1], W3[j + 1][1], z) - Math.sin(z * Math.PI) * 58 * (bt < 1 ? 1 : 0);
            const sp = clamp(back((t - 1.05) / 0.14), 0, 2); if (sp > 0.02) at(c, -104, OBEN - 128, -0.3, sp * 0.9, () => blit(c, layer("dw-schleife", -112, -75, 112, 98, schleife)));
            at(c, bx, by, 0, 1, () => { drawBall(c, s.skin, 0, 0, 34, 0.4 + (1 - bt) * 6); c.beginPath(); c.arc(0, 0, 27, 3.7, 4.5); strich(c, 7, "#fff"); });
            const gz = back((t - 1.17) / 0.08) * ende; if (gz > 0.02) at(c, -136, OBEN - 160, t * 0.8, gz, () => shape(c, K.star(0, 0, 8, 27, 4), "#fff", INK, 4.5));
          }
        });
        if (auf <= 0 && zu > 0) dome();
        if (auf <= 0) gegner();
        c.restore();
        // Dampfkringel
        if (t > 0.66 && t < 1.05) for (let k = 0; k < 6; k++) { const q = ((t - 0.64) * 2.2 + k / 6) % 1, x = X + (k % 2 ? 1 : -1) * (165 + k * 9) + Math.sin(q * 7 + k) * 10, y = OBEN - 10 - q * 130, r = 9 + q * 15; c.save(); c.globalAlpha *= (1 - q) * clamp((t - 0.66) * 8, 0, 1) * (1 - smooth((t - 0.95) / 0.1)); c.beginPath(); for (let j = 0; j <= 22; j++) { const w = j / 22 * 8, rr = r * (1 - j / 30); (j ? c.lineTo : c.moveTo).call(c, x + Math.cos(w) * rr, y + Math.sin(w) * rr); } strich(c, 13, "rgba(40,60,110,.55)"); strich(c, 7, "#fff"); c.restore(); }
        // Schütze als Friseur: Kamm hinterm Ohr, hält der Kundin den Spiegel hin
        const lauf = smooth(t / 0.24), px = mix(startX(s, i), 30, lauf * ende), vorn = 34 * lauf * ende, rP = mix(r0, 58, lauf * ende), hops = t > 1 ? Math.abs(Math.sin((t - 1) * 11)) * 11 * ende : Math.sin(lauf * Math.PI) * 60 * (lauf < 1 ? 1 : 0), arb = t > 0.55 && t < 0.94;
        at(c, px, vorn - hops, arb && !ruhig ? Math.sin(t * 22) * 0.05 : 0, 1, () => { figur(c, s.ch, kP, rP, { dir: 1, mood: arb ? "" : "happy", look: -0.6, t }); if (lauf > 0.6 && ende > 0.7) at(c, -rP * 0.5, -rP * 1.85, -0.62, 1.15, () => kamm(c)); });
        if (lauf > 0.9 && ende > 0.7) { if (arb) { const y = -128 + Math.sin(t * 24) * 14; at(c, px + 84, y, 0.3, 1.25, () => wickler(c)); hand(c, px + 66, y + 14); } else if (t >= 0.94) { const sm = back((t - 0.98) / 0.16); at(c, px + 62, vorn - hops - 74, 0.1 + (ruhig ? 0 : Math.sin(t * 8) * 0.03), clamp(sm, 0.01, 2) * 1.05, () => spiegel(c, true)); hand(c, px + 62, vorn - hops - 80, 17); } }
      });
    },
  },
};
