// Saugbert (Siegerfassung): kugelrunder Staubsauger mit Schlauchnase. Er zieht den Rasen wie einen Teppich samt Tor zu sich
// heran, ist nach vier Sekunden voll, muss aufstoßen, und alles rutscht zurück. Alles hängt nur von t ab.
import * as K from "../kit.js";
const { drawBall, INK, TAU, W, ell, shape, inside, lin, linX, rng, mix, box, smooth, shade, clamp, poly } = K;
const ROT = "#ee3f2e", STAUB = "#ecd9b4", GUMMI = "#262b3f";

// ---------- Bewegungshilfen ----------
const sanft = (t, a, b) => smooth((t - a) / (b - a));
const lerp = (a, b, k) => Array.isArray(a) ? a.map((q, i) => lerp(q, b[i], k)) : mix(a, b, k);
/** weiche Schlüsselbilder: [[t, Wert], …]; Wert = Zahl oder (verschachtelte) Liste */
const tasten = (t, l) => { if (t <= l[0][0]) return l[0][1]; for (let i = 1; i < l.length; i++) if (t < l[i][0]) return lerp(l[i - 1][1], l[i][1], smooth((t - l[i - 1][0]) / (l[i][0] - l[i - 1][0]))); return l[l.length - 1][1]; };
const bez = (P, u) => { const v = 1 - u, a = v * v * v, b = 3 * v * v * u, c = 3 * v * u * u, d = u * u * u; return [a * P[0][0] + b * P[1][0] + c * P[2][0] + d * P[3][0], a * P[0][1] + b * P[1][1] + c * P[2][1] + d * P[3][1]]; };
const pfad = (c, pts) => { c.beginPath(); pts.forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](x, y)); };
const strich = K.strich;

// ---------- Schlauch mit Rippen und Düse (Maße in der Einheit des Aufrufers) ----------
/** o: rippen, duese (Größe), maul 0..1 (Düse dreht die Öffnung zu uns), beulen [0..1], rand/nurRand (weißer Aufkleber-Rand), grob */
function schlauch(c, P, w, L, o = {}) {
  const n = o.rippen || 11, N = n * 6, li = [], re = [], mi = [], maul = o.maul || 0;
  for (let i = 0; i <= N; i++) {
    const u = i / N, [x, y] = bez(P, u), [x1, y1] = bez(P, Math.max(0, u - 0.01)), [x2, y2] = bez(P, Math.min(1, u + 0.01)), l = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / l, ny = (x2 - x1) / l;
    let g = w * 0.5; for (const q of o.beulen || []) g *= 1 + 0.42 * Math.exp(-((u - q) ** 2) / 0.006); const b = g * (o.grob ? 1 : 1 - 0.045 * Math.cos(TAU * u * n));
    li.push([x + nx * b, y + ny * b]); re.push([x - nx * b, y - ny * b]); mi.push([x, y, nx, ny, b, g]);
  }
  const form = poly(li.concat([...re].reverse())), [ex, ey, nx, ny] = mi[N], a = Math.atan2(-nx, ny);
  const kopf = k => { k.moveTo(-0.05, -0.62); k.lineTo(0.3, -0.62); k.bezierCurveTo(0.5, -0.66, 0.55, -1.3, 0.92, -1.36); k.lineTo(1.12, -1.36); k.lineTo(1.12, 1.36); k.lineTo(0.92, 1.36); k.bezierCurveTo(0.55, 1.3, 0.5, 0.66, 0.3, 0.62); k.lineTo(-0.05, 0.62); k.closePath(); };
  const mund = ell(1.1, 0, 0.02 + 0.36 * maul, 1.4), duese = fn => { c.save(); c.translate(ex, ey); c.rotate(a); const s = w * (o.duese || 1); c.scale(s, s); fn(L / s); c.restore(); };
  if (o.rand || o.nurRand) { c.beginPath(); form(c); strich(c, L * 2.9, "#fff"); duese(q => { c.beginPath(); kopf(c); if (maul > 0.1) mund(c); strich(c, q * 2.9, "#fff"); }); if (o.nurRand) return; }
  const naht = (von, breite, col, s0) => { c.beginPath(); mi.forEach(([x, y, a1, b1, , b], i) => { const s = (b1 > 0 ? 1 : -1) * s0; c[i ? "lineTo" : "moveTo"](x + a1 * b * von * s, y + b1 * b * von * s); }); strich(c, w * breite, col); };
  shape(c, ell(P[0][0], P[0][1], w * 0.5), null, INK, L * 1.9); shape(c, form, null, INK, L * 1.9); shape(c, ell(P[0][0], P[0][1], w * 0.5), "#6d769a", null); shape(c, form, "#c9d0e2", null);
  inside(c, form, () => {
    c.lineCap = "butt"; naht(0.62, 0.42, "#8a93b2", 1); naht(0.95, 0.14, "#5f688a", 1); naht(0.42, 0.3, "#f4f7ff", -1); naht(0.5, 0.12, "#ffffff", -1);
    for (let i = 1; i < n; i++) { const [x, y, a1, b1, b] = mi[i * 6], s = b * 0.34; for (const [d, q, col] of o.grob ? [[0, 0.7, "#3f4866"]] : [[0.035 * w, 0.62, "rgba(255,255,255,.75)"], [0, 0.62, "#434c6a"]]) { const X = x + b1 * d, Y = y - a1 * d; c.beginPath(); c.moveTo(X + a1 * b * 1.12, Y + b1 * b * 1.12); c.quadraticCurveTo(X + b1 * s, Y - a1 * s, X - a1 * b * 1.12, Y - b1 * b * 1.12); strich(c, L * q, col); } }
  });
  duese(q => {
    shape(c, kopf, "#3c4361", null);
    inside(c, kopf, () => { shape(c, k => { k.moveTo(0, -0.5); k.lineTo(0.35, -0.5); k.quadraticCurveTo(0.64, -0.62, 0.88, -1.26); k.lineTo(0.72, -0.3); k.lineTo(0, -0.2); k.closePath(); }, "#7a84a8", null); shape(c, k => { k.moveTo(0.3, 0.7); k.quadraticCurveTo(0.7, 0.7, 0.9, 1.4); k.lineTo(0.92, 0.5); k.quadraticCurveTo(0.7, 0.3, 0.3, 0.42); k.closePath(); }, "#272d47", null); c.fillStyle = ROT; c.fillRect(-0.02, -1, 0.24, 2); c.fillStyle = "#ff9a80"; c.fillRect(-0.02, -0.5, 0.24, 0.18); c.fillStyle = "#a81c26"; c.fillRect(-0.02, 0.36, 0.24, 0.4); c.fillStyle = "#11162c"; c.fillRect(0.95, -2, 0.4, 4); });
    shape(c, kopf, null, INK, q);
    if (maul < 0.98) { c.beginPath(); for (let i = -4; i <= 4; i++) { c.moveTo(1.12, i * 0.3); c.lineTo(1.12 + 0.2 * (1 - maul), i * 0.31); } strich(c, q * 0.8, INK); }
    if (maul > 0.05) { shape(c, mund, "#6b7597", INK, q); inside(c, mund, () => { shape(c, ell(1.02, -0.15, 0.3 * maul, 1.34), "#98a2c4", null); }); const rx = 0.25 * maul, schlund = ell(1.14, 0, rx, 1.17); shape(c, schlund, "#0a0e20", INK, q * 0.7); inside(c, schlund, () => shape(c, ell(1.14 + rx * 0.7, 0.2, rx, 1.0), "#1f2547", null)); }
  });
  return { x: ex, y: ey, a };
}
const wolke = (c, x, y, s, L, a = 1, col = STAUB) => { if (a <= 0.01 || s <= 0) return; L = Math.min(L, s * 0.28); c.save(); c.globalAlpha *= Math.min(1, a); const p = k => { for (const [dx, dy, r] of [[-0.55, 0.12, 0.42], [0, -0.18, 0.55], [0.58, 0.1, 0.44], [0.05, 0.26, 0.5]]) { k.moveTo(x + (dx + r) * s, y + dy * s); k.arc(x + dx * s, y + dy * s, r * s, 0, TAU); } }; c.beginPath(); p(c); strich(c, L * 1.6, INK); c.fillStyle = shade(col, -0.2); c.fill(); inside(c, p, () => { c.fillStyle = col; for (const [dx, dy, r] of [[-0.6, 0.0, 0.4], [-0.04, -0.28, 0.54], [0.52, -0.02, 0.42]]) { c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, TAU); c.fill(); } c.fillStyle = "#fffaf0"; c.beginPath(); c.arc(x - 0.14 * s, y - 0.4 * s, 0.24 * s, 0, TAU); c.fill(); }); c.restore(); };
const socke = (c, x, y, s, rot, L) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); const p = k => { k.moveTo(-0.2, -0.1); k.lineTo(0.2, -0.1); k.lineTo(0.2, 0.55); k.quadraticCurveTo(0.24, 0.68, 0.5, 0.74); k.quadraticCurveTo(0.68, 0.84, 0.56, 1.02); k.quadraticCurveTo(0.3, 1.14, 0, 1.04); k.quadraticCurveTo(-0.2, 0.94, -0.2, 0.62); k.closePath(); }; c.beginPath(); p(c); strich(c, L / s * 2.8, "#fff"); shape(c, p, "#ffd84a", null); inside(c, p, () => { c.fillStyle = "#2fb0c9"; for (const y0 of [0.02, 0.28, 0.54]) c.fillRect(-0.4, y0, 0.8, 0.13); c.beginPath(); c.arc(0.58, 0.92, 0.2, 0, TAU); c.fill(); c.fillStyle = "rgba(20,30,90,.2)"; c.fillRect(0.06, -0.2, 0.2, 0.9); }); shape(c, p, null, INK, L / s); c.restore(); };

// ---------- Figur (Einheit = Radius, Blick nach rechts) ----------
// b Körperbreite/-höhe, auge Radien, pup Pupille, blick, lid = Abstand der Lidkante über der Augenmitte (links, rechts), backe 0..1, voll = Füllanzeige
const LAUNE = {
  "": { b: [1, 1], auge: [0.29, 0.36], ay: -0.1, pup: 0.17, blick: [0.08, 0.03], lid: [[0.2, 0.2], [0.27, 0.24]], backe: 0, gruen: 0, dampf: 0, voll: 0.12, mund: "schief", S: [[0.2, 0.46], [0.74, 0.12], [1.12, 0.3], [1.0, 0.8]], rippen: 10 },
  happy: { b: [0.97, 1.05], auge: [0.29, 0.36], ay: -0.1, pup: 0.17, blick: [0.08, 0.03], lid: [[0.46, 0.46], [0.46, 0.46]], backe: 0, gruen: 0, dampf: 0, voll: 0.3, zu: 1, mund: "lacht", S: [[0.2, 0.46], [1.0, 0.86], [1.42, -0.1], [1.02, -0.82]], rippen: 12 },
  sad: { b: [1.06, 0.88], auge: [0.28, 0.33], ay: -0.02, pup: 0.17, blick: [0.0, 0.1], lid: [[0.0, 0.24], [0.24, 0.0]], backe: 0, gruen: 0, dampf: 0, voll: 0.02, mund: "weint", S: [[0.2, 0.46], [0.66, 0.3], [0.3, 0.98], [0.78, 0.9]], rippen: 9 },
  angry: { b: [1.08, 1], auge: [0.3, 0.35], ay: -0.14, pup: 0.135, blick: [0.1, 0.05], lid: [[0.38, 0.04], [0.04, 0.38]], backe: 0.45, gruen: 0, dampf: 1, voll: 0.62, mund: "zaehne", S: [[0.16, 0.38], [0.5, 0.2], [0.72, 0.36], [1.02, 0.28]], rippen: 8, maul: 1 },
  saugt: { b: [1.12, 1.02], auge: [0.31, 0.38], ay: -0.25, pup: 0.115, blick: [0.11, 0.07], lid: [[0.46, 0.46], [0.46, 0.46]], backe: 1, gruen: 0.55, dampf: 1, voll: 0.8, mund: "gras", S: [[0.1, 0.27], [0.6, 0.3], [0.7, 0.4], [0.9, 0.5]], rippen: 10 },
};
function figur(c, q, t, L, o = {}) {
  const at = Math.sin(t * 2.2), zitt = q.backe > 0.9 ? Math.sin(t * 38) * 0.008 * (o.szene ? 1 : 0) : 0, bw = q.b[0] + zitt, bh = q.b[1], by = 1 - bh, fein = !o.klein, mini = !!o.mini, trau = q.mund === "weint", froh = !!q.zu, S = q.S.map((p, i) => i === 3 ? [p[0] + at * 0.04, p[1]] : p), SW = mini ? 0.42 : 0.32;
  const leib = ell(0, by, bw, bh), rad = s => ell(s * (bw + 0.03), by + 0.04, 0.21, 0.38, s * 0.1), so = { rippen: mini ? 5 : o.klein ? Math.round(q.rippen * 0.7) : q.rippen, maul: q.maul || 0, duese: mini ? 1.1 : 1.02, grob: o.klein };
  const he = k => { k.moveTo(-0.48, by - bh * 0.84); k.bezierCurveTo(-0.5, by - bh - 0.36, 0.44, by - bh - 0.38, 0.48, by - bh * 0.84); }, griff = k => { k.moveTo(-0.24, by - bh - 0.165); k.quadraticCurveTo(0, by - bh - 0.225, 0.22, by - bh - 0.17); };
  // Kabel mit Stecker: steckt nirgends, wedelt wie ein Hundeschwanz
  const wd = (froh ? Math.sin(t * 9) * 0.16 : at * 0.06) + (trau ? 0.16 : 0), px = -1.22, py = 0.62 - (froh ? 0.3 : 0) + wd + (trau ? 0.2 : 0), ka = k => { k.moveTo(-0.6, by + 0.7); k.bezierCurveTo(-0.95, 1.16, -1.36, 1.02, px, py); };
  const st = () => { c.save(); c.translate(px, py); c.rotate(-1.95 + (froh ? 0.3 : trau ? -0.9 : 0) + wd * 2); }, stp = k => { k.roundRect(-0.04, -0.16, 0.3, 0.32, 0.08); };
  // weißer Rand um alles
  for (const p of [leib, rad(-1), rad(1)]) { c.beginPath(); p(c); strich(c, L * 2.9, "#fff"); }
  c.beginPath(); he(c); strich(c, 0.17 + L * 2.9, "#fff"); if (o.stecker) { c.beginPath(); ka(c); strich(c, 0.07 + L * 2.9, "#fff"); st(); c.beginPath(); stp(c); c.rect(0.25, -0.1, 0.16, 0.2); strich(c, L * 2.9, "#fff"); c.restore(); }
  if (!o.ohneSchlauch) schlauch(c, S, SW, L, { ...so, nurRand: true });
  if (froh && !o.ohneSchlauch) for (let i = 0; i < 3; i++) { const u = (t * 0.8 + i / 3) % 1, y = -1.6 - u * 0.55; c.save(); c.globalAlpha *= 1 - u * 0.8; c.beginPath(); c.ellipse(1.04 - u * 0.12, y, 0.2 + u * 0.28, 0.08 + u * 0.09, -0.06, 0, TAU); strich(c, 0.1 + L * 1.5, INK); strich(c, 0.1, "#ffe9bf"); c.restore(); }
  if (q.dampf > 0.05 && !mini) for (const [x, y, s, k] of [[-1.0, -0.78, 0.25, 0], [1.04, -0.78, 0.25, 2], [1.17, -1.16, 0.14, 3], [-1.12, -1.18, 0.15, 1]]) wolke(c, x * (1 + 0.04 * Math.sin(t * 6 + k)), y + by, s * (1 + 0.1 * Math.sin(t * 7 + k * 2)) * q.dampf, L * 0.7, 1, "#cfd3ea");
  if (o.stecker) { c.beginPath(); ka(c); strich(c, 0.075 + L * 1.6, INK); strich(c, 0.08, "#5d6688"); strich(c, 0.025, "#a3adcb"); st(); for (const y of [-0.1, 0.05]) shape(c, box(0.22, y, 0.18, 0.055, 0.02), "#ffd23f", INK, L * 0.55); shape(c, stp, "#444c68", INK, L * 0.85); shape(c, box(0.02, -0.1, 0.16, 0.05, 0.02), "#7e88aa", null); c.restore(); }
  // Henkel: Chrom mit rotem Griff
  c.beginPath(); he(c); strich(c, 0.17 + L * 1.6, INK); strich(c, 0.17, "#9aa5c4"); strich(c, 0.06, "#fff"); if (fein) { c.beginPath(); griff(c); strich(c, 0.24 + L * 0.8, INK); strich(c, 0.2, "#d92f2a"); c.save(); c.translate(-0.01, -0.035); strich(c, 0.05, "#ff9f8a"); c.restore(); }
  // Rollen als Ohren: Reifen, Felge, Speichen
  for (const s of [-1, 1]) { shape(c, rad(s), GUMMI, INK, L); if (!mini) { c.save(); c.translate(s * (bw + 0.1), by + 0.04); c.rotate(s * 0.1); shape(c, ell(0, 0, 0.09, 0.21), "#cdd5e8", INK, L * 0.45); if (fein) { c.beginPath(); for (let i = 0; i < 3; i++) { const a = t * (o.dreh || 0.6) + i * TAU / 6; c.moveTo(-Math.cos(a) * 0.075, -Math.sin(a) * 0.18); c.lineTo(Math.cos(a) * 0.075, Math.sin(a) * 0.18); } strich(c, L * 0.32, "#58628a"); shape(c, ell(0, 0, 0.03, 0.06), ROT, null); } c.restore(); } }
  // Gehäuse
  const g = c.createRadialGradient(-0.38, by - 0.5, 0.06, 0, by, 1.14); g.addColorStop(0, "#ff9a7c"); g.addColorStop(0.3, "#fd5b43"); g.addColorStop(0.68, ROT); g.addColorStop(0.9, "#c4222a"); g.addColorStop(1, "#8f1630");
  shape(c, leib, g, null);
  inside(c, leib, () => {
    shape(c, ell(0, by + bh * 1.32, bw * 1.2, bh * 0.6), "#3a1230", null); shape(c, ell(0, by + bh * 1.36, bw * 1.2, bh * 0.58), "#7d1430", null);            // Stoßleiste
    if (fein) { c.beginPath(); c.ellipse(0, by + bh * 1.32, bw * 1.2, bh * 0.6, 0, Math.PI, TAU); strich(c, 0.03, "rgba(255,170,140,.6)"); for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-0.86 + i * 0.05, by + 0.42 + i * 0.1); c.lineTo(-0.6 + i * 0.04, by + 0.5 + i * 0.1); strich(c, 0.05, "#7d1430"); } }
    if (o.licht) { c.beginPath(); c.arc(-0.09, by - 0.07, bw * 1.0, -0.75, 1.0); strich(c, 0.09, "rgba(150,225,255,.7)"); c.beginPath(); c.arc(0, by - 0.05, bw * 1.0, 0.95, 2.1); strich(c, 0.08, "rgba(255,150,90,.35)");    c.beginPath(); c.arc(0, by, bw * 0.93, Math.PI * 1.04, Math.PI * 1.42); strich(c, 0.05, "rgba(255,226,160,.75)"); } // kühles Kantenlicht rechts, warmes links oben, Dielen von unten
    const y0 = by - bh * 0.5, band = d => { c.beginPath(); c.moveTo(-1.3, y0 + 0.24 + d); c.quadraticCurveTo(0.1, y0 - 0.3 + d, 1.3, y0 + 0.24 + d); };
    band(0); strich(c, 0.29, INK); strich(c, 0.2, "#aab6d2"); band(-0.05); strich(c, 0.07, "#fff"); band(0.05); strich(c, 0.05, "#6a769a"); if (fein) { band(0.085); strich(c, 0.025, "#dfe8ff"); }
    // Glanzlicht wie ein Fenster
    c.save(); c.translate(-0.56, by - bh * 0.6); c.rotate(-0.72); shape(c, ell(0, 0, 0.23, 0.095), "rgba(255,255,255,.85)", null); c.restore(); shape(c, ell(-0.8, by - 0.3, 0.05, 0.07, 0.3), "rgba(255,255,255,.8)", null);
  });
  shape(c, leib, null, INK, L);
  // Füllanzeige auf dem Chromstreifen
  const ax = 0.1, ay = by - bh * 0.61, fv = q.voll, farbe = fv < 0.4 ? "#7ee06a" : fv < 0.72 ? "#ffd84a" : "#ff5a3a";
  if (!fein) shape(c, ell(ax, ay, 0.13, 0.115), farbe, INK, L * 0.7);
  else { shape(c, ell(ax, ay, 0.21, 0.19), "#fff", INK, L * 0.8); for (const [a, b, col] of [[0, 0.42, "#5fd35a"], [0.42, 0.72, "#ffcf3a"], [0.72, 1, "#ff4a33"]]) { c.beginPath(); c.arc(ax, ay + 0.05, 0.125, Math.PI * (1 + a), Math.PI * (1 + b)); c.lineCap = "butt"; strich(c, 0.06, col); } c.lineCap = "round"; const a = Math.PI * (1 + clamp(fv + (fv > 0.7 ? Math.sin(t * 17) * 0.03 : 0), 0, 1.02)); c.beginPath(); c.moveTo(ax, ay + 0.06); c.lineTo(ax + Math.cos(a) * 0.13, ay + 0.06 + Math.sin(a) * 0.13); strich(c, 0.035, INK); shape(c, ell(ax, ay + 0.06, 0.035), INK, null); }
  // ---- Gesicht ----
  const fx = 0.08, ey = q.ay + by * 0.4, my = q.backe > 0.7 ? 0.7 : 0.66, gr = q.gruen;
  if (q.backe > 0.05) for (const s of [-1, 1]) { const k = q.backe, x = s * mix(0.7, 0.84, k) + 0.03, R = mix(0.2, 0.46, k) * (1 + (o.szene ? Math.sin(t * 13 + s) * 0.018 : 0)), gg = c.createRadialGradient(x - 0.14, 0.12, 0.03, x, 0.32, R * 1.12); gg.addColorStop(0, gr > 0.3 ? "#eaffb8" : "#ffc4ae"); gg.addColorStop(0.35, gr > 0.3 ? "#a6d857" : "#ff7458"); gg.addColorStop(1, gr > 0.3 ? "#4f9a3a" : "#d92f2a"); shape(c, ell(x, 0.32, R, R * 0.94), gg, INK, L); shape(c, ell(x - R * 0.36, 0.32 - R * 0.45, R * 0.25, R * 0.14, -0.6), "rgba(255,255,255,.9)", null); }
  else for (const x of [-0.5, 0.72]) shape(c, ell(x, 0.32, 0.15, 0.1), "rgba(255,196,160,.55)", null);
  for (const s of [-1, 1]) {
    const x = fx + s * 0.305, [rx, ry] = q.auge, au = ell(x, ey, rx, ry), lid = q.lid[s < 0 ? 0 : 1];
    if (froh) { shape(c, k => { k.moveTo(x - 0.25, ey + 0.14); k.quadraticCurveTo(x, ey - 0.42, x + 0.25, ey + 0.14); }, null, INK, L * 1.35); continue; }
    shape(c, au, "#fff", INK, L * 0.8);
    inside(c, au, () => {
      if (fein) { c.beginPath(); c.ellipse(x, ey - 0.06, rx, ry, 0, Math.PI, TAU); strich(c, 0.13, "rgba(120,130,190,.35)"); }
      const pr = q.pup, qx = x + q.blick[0], qy = ey + q.blick[1]; shape(c, ell(qx, qy, pr, pr * 1.15), INK, null); shape(c, ell(qx - pr * 0.32, qy - pr * 0.42, pr * 0.38), "#fff", null); if (fein) shape(c, ell(qx + pr * 0.4, qy + pr * 0.5, pr * 0.17), "rgba(255,255,255,.75)", null);
      if (Math.min(...lid) < 0.44) { const lp = poly([[x - 0.35, ey - 0.5], [x + 0.35, ey - 0.5], [x + 0.35, ey - lid[1]], [x - 0.35, ey - lid[0]]]); shape(c, lp, "#d42f2a", INK, L * 0.85); }
    });
    shape(c, au, null, INK, L * 0.8);
  }
  // Mund, unter der Schlauchnase nach links versetzt
  const mx = froh ? -0.18 : -0.24, m = q.mund;
  if (m === "lacht") { const p = k => { k.moveTo(mx - 0.38, my - 0.22); k.quadraticCurveTo(mx, my - 0.04, mx + 0.42, my - 0.12); k.quadraticCurveTo(mx + 0.32, my + 0.28, mx + 0.02, my + 0.27); k.quadraticCurveTo(mx - 0.32, my + 0.22, mx - 0.38, my - 0.22); }; shape(c, p, "#6d0f24", null); inside(c, p, () => { shape(c, ell(mx + 0.04, my + 0.25, 0.2, 0.13), "#ff8f8f", null); shape(c, poly([[mx - 0.4, my - 0.3], [mx + 0.45, my - 0.2], [mx + 0.4, my - 0.03], [mx - 0.02, my + 0.02], [mx - 0.32, my - 0.08]]), "#fff", null); }); shape(c, p, null, INK, L * 0.9); }
  else if (m === "weint") { c.beginPath(); c.moveTo(mx - 0.2, my + 0.08); c.quadraticCurveTo(mx - 0.02, my - 0.14, mx + 0.16, my + 0.06); strich(c, L, INK); }
  else if (m === "zaehne") { shape(c, box(mx - 0.24, my - 0.08, 0.54, 0.22, 0.07), "#fff", INK, L * 0.85); c.beginPath(); for (const p of [-0.07, 0.11]) { c.moveTo(mx + p, my - 0.07); c.lineTo(mx + p, my + 0.13); } strich(c, L * 0.5, INK); }
  else if (m === "gras") { // zusammengepresster Mund, Grashalme aus dem Mundwinkel
    for (const [x, a, h] of [[-0.27, 1.25, 0.36], [-0.26, 0.7, 0.42], [-0.23, 0.15, 0.34]]) { c.save(); c.translate(x, my + 0.02); c.rotate(a + Math.sin(t * 9 + h * 20) * 0.08); shape(c, k => { k.moveTo(-0.1, 0); k.quadraticCurveTo(-0.11, h * 0.6, 0.03, h); k.quadraticCurveTo(0.13, h * 0.5, 0.1, 0); }, "#8df07a", INK, L * 0.6); c.restore(); }
    c.beginPath(); c.moveTo(-0.22, my + 0.03); c.quadraticCurveTo(-0.1, my - 0.09, 0.05, my); c.quadraticCurveTo(0.2, my + 0.08, 0.32, my - 0.01); strich(c, L * 1.25, INK); }
  else if (m === "ruelps") { shape(c, ell(mx + 0.08, my + 0.04, 0.24, 0.22), "#6d0f24", INK, L * 0.9); shape(c, ell(mx + 0.1, my + 0.15, 0.14, 0.08), "#ff8f8f", null); }
  else { c.beginPath(); c.moveTo(mx - 0.28, my - 0.12); c.quadraticCurveTo(mx - 0.02, my + 0.18, mx + 0.32, my - 0.02); strich(c, L * 1.05, INK); shape(c, k => { k.moveTo(mx - 0.04, my + 0.05); k.lineTo(mx + 0.22, my + 0.04); k.quadraticCurveTo(mx + 0.27, my + 0.27, mx + 0.11, my + 0.27); k.quadraticCurveTo(mx - 0.02, my + 0.27, mx - 0.04, my + 0.05); }, "#ff8f8f", INK, L * 0.7); }
  // Schlauch: Ansatzring, Rohr, Düse
  if (!o.ohneSchlauch) { shape(c, ell(S[0][0], S[0][1], 0.31, 0.3), "#dfe5f0", INK, L * 0.85); schlauch(c, S, SW, L, so); if (trau && !mini) socke(c, S[3][0] + 0.44, S[3][1] - 0.06, 0.4, -1.05, L * 0.8); }
  if (trau) { const y = 0.24 + (t * 0.6 % 1) * 0.12; shape(c, k => { k.moveTo(-0.26, y); k.quadraticCurveTo(-0.08, y + 0.28, -0.26, y + 0.31); k.quadraticCurveTo(-0.44, y + 0.28, -0.26, y); }, "#8fe0ff", INK, L * 0.65); }
}
let alpha0 = 1;
const malen = (c, x, y, r, dir, q, t, o = {}) => { const T = c.getTransform(), px = r * Math.hypot(T.a, T.b), L = Math.max(2, r * (px < 30 ? 0.1 : 0.085)) / r; c.save(); c.translate(x, y); c.scale(dir * r, r); c.lineJoin = c.lineCap = "round"; figur(c, q, t, L, { klein: px < 75, mini: px < 30, stecker: px > 75, licht: px > 75, ...o }); c.restore(); };

// ---------- Superbild: eigene Bühne in Bildpunkten 1920 × 1080 über dem Spielbild (Anzeige bleibt darüber) ----------
const BP = W / 1920, LI = -290, RE = 2210;                                                         // seitlich so breit, dass es auch am Handy reicht
const HZ = 372, VO = 985, SX = 272, SY = 742, SR = 150, DX = 636, DY = 762, WEG = 452, X0 = 530;    // Hinterkante, Vorderkante, Saugbert, Düsenmund, Torweg, Abrisskante
const NR = 104, ZUG = 1.9, SCHUSS = 3.72, TREFFER = 4.38, RUELPS = 5.8;
const persp = (x, y) => 960 + (x - 960) * (1 - 0.16 * (VO - y) / (VO - HZ));
/** alles, was sich über die Zeit ändert, an einer Stelle */
function zustand(t) {
  const z = { t };
  z.S = tasten(t, [[ZUG, 0], [2.3, 0.2], [2.48, 0.23], [3.2, 1.03], [3.42, 0.985], [3.62, 1], [RUELPS, 1], [6.24, -0.035], [6.46, 0.012], [6.62, 0]]);   // 0 = Rasen liegt, 1 = Tor steht vor ihm
  z.griff = sanft(t, 1.82, 2.1) * (1 - sanft(t, 6.0, 6.22));                                       // Rasen steckt im Maul
  z.falten = sanft(t, 1.88, 2.9) * (1 - sanft(t, 5.86, 6.3));
  z.sog = sanft(t, 1.55, 2.2) * (1 - sanft(t, 5.35, 5.75));                                        // Wind im Stadion
  z.pust = sanft(t, RUELPS, 5.95) * (1 - sanft(t, 6.4, 7.1));
  z.voll = tasten(t, [[1.6, 0.12], [2.1, 0.2], [5.3, 1], [RUELPS, 1], [6.1, 0.15], [7, 0.12]]);
  z.schub = z.S * 4.9 + (z.griff > 0.5 ? Math.sin(t * 7) * 0.05 * z.sog : 0);                      // Falten wandern mit dem Rasen
  z.rand = mix(2560, 1632, z.S); z.xs = mix(X0 - 28, DX - 20, z.griff);
  z.kipp = tasten(t, [[ZUG, 0], [2.2, 0.075], [2.45, -0.03], [2.85, 0.11], [3.28, -0.1], [3.55, -0.02], [3.8, -0.045], [TREFFER, -0.045], [4.5, 0.05], [4.75, -0.04], [5.0, -0.03], [RUELPS, -0.05], [6.02, -0.16], [6.34, 0.12], [6.58, -0.05], [6.8, 0.018], [7, 0]]) + Math.sin(t * 11) * 0.006 * z.sog * z.falten;
  z.jubel = sanft(t, 4.4, 4.6) * (1 - sanft(t, 5.5, 5.9));
  z.beben = (sanft(t, 1.6, 2.2) * (1 - sanft(t, 3.2, 3.6)) * 0.7 + z.pust) * (1 - sanft(t, 6.3, 6.8));
  return z;
}
const eng = x => Math.sin(clamp((x - DX + 10) / 250, 0, 1) * Math.PI / 2) ** 1.25;
const huelle = (x, z) => { const d = x - DX; return z.falten * (58 + 34 * smooth(d / 110)) * smooth((d + 26) / 36) * (1 - 0.92 * smooth((d - 150) / 330)); };
const phase = (x, z) => Math.log(1 + 0.13 * Math.max(0, x - DX + 24) / 47) / 0.13 + z.schub;
const wulst = p => { const v = Math.abs((p - Math.floor(p)) * 2 - 1); return 0.24 + 0.76 * Math.pow(1 - Math.pow(v, 2.6), 0.6); };
/** nach dem Aufstoßen läuft eine Welle nach rechts durch den Rasen */
const welle = (x, z) => { const u = (z.t - 6.0) * 1750 + 520 - x; return z.t < 6 || z.t > 7.6 ? 0 : 62 * Math.exp(-((u / 130) ** 2)) * (1 - sanft(z.t, 6.2, 7.0)); };
const hoehe = (x, z) => huelle(x, z) * wulst(phase(x, z)) + welle(x, z);
const vorn0 = (x, z) => mix(VO, mix(DY + 64, VO, smooth((x - DX + 24) / 190)), z.griff), vorn = (x, z) => [x, vorn0(x, z) - hoehe(x, z)];
const hint = (x, z) => { const k = eng(x), g = z.griff; return [mix(persp(x, HZ), mix(x, persp(x, HZ), k), g), mix(HZ, mix(DY - 24, HZ + 10, k), g) - hoehe(x, z) * 0.72]; };
const quer = (x, k, z) => { const a = vorn(x, z), b = hint(x, z); return [mix(a[0], b[0], k), mix(a[1], b[1], k)]; };   // k 0 vorn … 1 hinten

// ---------- Stadion ----------
const krone = x => 142 - 104 * ((x - 960) / 1000) ** 2;                                             // Oberkante der Tribüne: zu den Seiten höher
const FANS = (() => { const r = rng(77), l = []; for (let q = 0; q < 4; q++) for (let x = LI + (q % 2) * 24; x < RE; x += 46 + q * 11) { const gang = [330, 1000, 1640].some(g => Math.abs(persp(x, 200) - g) < 26); if (gang) continue; l.push({ q, x: x + r(-5, 5), s: 15 + q * 4, f: Math.floor(r(0, 6)), h: Math.floor(r(0, 5)), k: Math.floor(r(0, 4)), p: r(0, 6.28), schal: r() < 0.16 }); } return l; })();
const HEMD = ["#4b56c8", "#7a45a8", "#c2496a", "#3a7fbf", "#d98a4e", "#5d6cd6"], HAUT = ["#f0c4a0", "#c98d68", "#8a5a42", "#e3ae86", "#6b4636"], HAAR = ["#2a1c3f", "#4a2a2c", "#b98a4a", "#1d2348"];
const REIHE = ["yuki", "tina", "kaiser", "rapper", "oma", "bolt", "kaktus", "rocco", "magnus", "flummi", "gamer", "raver", "tank", "kalle", "emo", "max", "chad", "phantom", "brezel"];
const fanY = (x, q) => mix(krone(x) + 34, 246, q / 3.1);
function himmel(c) {
  c.fillStyle = lin(c, 0, 210, [[0, "#141048"], [0.45, "#4a2788"], [0.8, "#b8437f"], [1, "#ff8a5c"]]); c.fillRect(LI, -60, RE - LI, 480);
  const r = rng(5); c.fillStyle = "#fff"; for (let i = 0; i < 60; i++) { c.globalAlpha = r(0.3, 0.9); c.beginPath(); c.arc(r(LI, RE), r(-10, 70), r(1, 2.6), 0, TAU); c.fill(); } c.globalAlpha = 1;
}
function mast(c, x, z, s) {
  const b = -z.sog * (x > 960 ? 34 : 14) + z.pust * 26, y = 52; c.beginPath(); c.moveTo(x, 260); c.quadraticCurveTo(x, 140, x + b, y); strich(c, 20, INK); strich(c, 9, "#6a74b0");
  c.save(); c.translate(x + b, y); c.rotate(b * 0.004); K.glow(c, 0, 0, 170, "255,244,200", 0.75); shape(c, box(-62, -30, 124, 60, 12), "#39407c", INK, 7); for (let i = 0; i < 8; i++) { shape(c, ell(-43 + (i % 4) * 28.6, i < 4 ? -13 : 13, 10), "#fffbe0", null); } c.restore();
}
/** Lichtkegel vom Mast auf eine Stelle am Boden */
function kegel(c, x, y, zx, zy, br, a) { c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = lin(c, y, zy, [[0, `rgba(255,236,170,${a})`], [1, "rgba(255,236,170,0)"]]); poly([[x - 40, y], [x + 40, y], [zx + br, zy], [zx - br, zy]])((c.beginPath(), c)); c.fill(); c.restore(); }
function tribuene(c, z) {
  const t = z.t, sog = z.sog, P = []; for (let x = LI; x <= RE; x += 50) P.push([x, krone(x)]);
  // Wimpel auf dem Dachrand: zeigen den Wind
  for (let i = 0; i < 15; i++) { const x = LI + 70 + i * 172, y = krone(x), w = mix(Math.sin(t * 2 + i) * 0.35 + 0.15, -1 + Math.sin(t * 13 + i) * 0.1, sog) + z.pust * 1.6; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 40); strich(c, 6, INK); shape(c, k => { k.moveTo(x, y - 40); k.quadraticCurveTo(x + 20 * w, y - 36 + (1 - Math.abs(w)) * 16, x + 40 * w, y - 28 + (1 - Math.min(1, Math.abs(w))) * 26); k.lineTo(x, y - 14); k.closePath(); }, i % 2 ? "#ffd23f" : "#ff5a45", INK, 5); }
  pfad(c, P.concat([[RE, 420], [LI, 420]])); c.fillStyle = lin(c, 60, 330, [[0, "#2c2470"], [1, "#1c1a56"]]); c.fill(); pfad(c, P); strich(c, 24, INK); strich(c, 12, "#6257b8"); c.save(); c.translate(0, -4); strich(c, 3.5, "#ffb48a"); c.restore();
  for (const g of [330, 1000, 1640]) { c.beginPath(); poly([[g - 11, krone(g) + 12], [g + 11, krone(g) + 12], [960 + (g - 960) * 1.09 + 24, 330], [960 + (g - 960) * 1.09 - 24, 330]])(c); c.fillStyle = "#3f3890"; c.fill(); for (let i = 0; i < 8; i++) { const y = krone(g) + 24 + i * 25, x = 960 + (g - 960) * (1 + 0.09 * i / 8); c.beginPath(); c.moveTo(x - 13 - i, y); c.lineTo(x + 13 + i, y); strich(c, 4, "rgba(10,10,50,.5)"); } }
  for (const f of FANS) {
    const x = persp(f.x, 200), s = f.s, y0 = fanY(x, f.q), an = mix(Math.abs(Math.sin(t * 2.4 + f.p)) * 3, Math.abs(Math.sin(t * 8 + f.p)) * 13, z.jubel), le = -sog * (s * 0.75 + Math.sin(t * 9 + f.p) * 2.5) + z.pust * s * 0.7, y = y0 - an, d = 0.5 - f.q * 0.12, L = 3 + f.q * 0.5;
    c.beginPath(); c.moveTo(x - s * 1.12, y + s * 3); c.quadraticCurveTo(x - s * 1.1 + le * 0.5, y + s * 0.85, x + le * 0.7, y + s * 0.75); c.quadraticCurveTo(x + s * 1.1 + le * 0.5, y + s * 0.85, x + s * 1.12, y + s * 3); c.closePath(); c.fillStyle = K.shade(HEMD[f.f], -d * 0.75); c.fill(); strich(c, L, "#0d0f3a");
    if (z.jubel > 0.1 && f.p > 3) for (const k of [-1, 1]) { c.beginPath(); c.moveTo(x + k * s, y + s * 1.4); c.lineTo(x + k * s * 1.4, y + s * mix(1.6, -0.9, z.jubel)); strich(c, s * 0.62, "#0d0f3a"); strich(c, s * 0.34, shade(HAUT[f.h], -d)); }
    shape(c, ell(x + le, y, s * 0.84), shade(HAUT[f.h], -d), "#0d0f3a", L); shape(c, k => { k.arc(x + le, y, s * 0.84, Math.PI * 1.02, Math.PI * 1.98); k.closePath(); }, shade(HAAR[f.k], -d * 0.5), null);
    if (f.q > 1) { c.fillStyle = "#0d0f3a"; for (const k of [-1, 1]) { c.beginPath(); c.arc(x + le - s * 0.16 * sog + k * s * 0.3, y + s * 0.18, s * 0.11, 0, TAU); c.fill(); } if (sog > 0.4 || z.jubel > 0.4) { c.beginPath(); c.arc(x + le - s * 0.14 * sog, y + s * 0.5, s * 0.16, 0, TAU); c.fill(); } }
    if (f.schal) { const l = s * 2.6, w = mix(0.25, 1, sog), wx = -l * w * (1 - z.pust * 2), wy = s * 1 + l * (1 - w) * 0.7; c.beginPath(); c.moveTo(x + le * 0.8 + s * 0.5, y + s * 0.85); c.quadraticCurveTo(x + le, y + s * 1.25, x + le * 0.8 - s * 0.4, y + s * 0.9); c.quadraticCurveTo(x + wx * 0.6, y + s * 0.7 + Math.sin(t * 12 + f.p) * 7, x + wx, y + wy + Math.sin(t * 12 + f.p + 1.4) * 8 * sog); strich(c, s * 0.6 + 6, "#0d0f3a"); strich(c, s * 0.6, "#e2523f"); c.setLineDash([s * 0.5, s * 0.5]); c.lineCap = "butt"; strich(c, s * 0.6, "#f0c25a"); c.setLineDash([]); c.lineCap = "round"; }
  }
  c.fillStyle = lin(c, 40, 330, [[0, "rgba(40,20,100,.45)"], [0.6, "rgba(24,18,84,.25)"], [1, "rgba(16,14,66,.45)"]]); pfad(c, P.concat([[RE, 420], [LI, 420]])); c.fill();
}
/** Stoffbanner in der Kurve: zwei Fans wünschen guten Appetit */
function banner(c, z) {
  const x0 = 1392, w = 372, y0 = 126, h = 66, t = z.t, u = k => [x0 + k * w - Math.sin(k * Math.PI) * 24 * z.sog, y0 - k * 26 + Math.sin(k * 7 - t * (z.sog > 0.5 ? 6 : 2)) * (3 + 5 * z.sog)];
  const P = [], Q = []; for (let i = 0; i <= 16; i++) { const [x, y] = u(i / 16); P.push([x, y]); Q.unshift([x - 6 * z.sog, y + h]); }
  for (const k of [0, 1]) { const [x, y] = u(k); c.beginPath(); c.moveTo(x, y - 12); c.lineTo(x - 2, y + h + 46); strich(c, 15, INK); strich(c, 6, "#c98d5a"); }
  pfad(c, P.concat(Q)); c.closePath(); c.fillStyle = "#fff3dc"; c.fill(); strich(c, 7, INK); c.save(); c.clip(); c.fillStyle = "rgba(90,50,130,.22)"; for (const k of [0.16, 0.5, 0.82]) { const [x, y] = u(k + Math.sin(t * 2) * 0.02); poly([[x, y - 9], [x + 26, y - 9], [x + 12, y + h + 9], [x - 14, y + h + 9]])((c.beginPath(), c)); c.fill(); } c.restore();
  c.font = "46px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "middle"; const s = "GUTEN APPETIT", ges = c.measureText(s).width; let l = 0; for (const b of s) { const br = c.measureText(b).width, k = (l + br / 2) / ges * 0.9 + 0.05, [x, y] = u(k); c.save(); c.translate(x - 3 * z.sog, y + h / 2 + 2); c.rotate(-0.07); c.fillStyle = "#e2392f"; c.fillText(b, 0, 0); c.restore(); l += br; }
}
/** erste Reihe: bekannte Köpfe, darunter die Leuchtbande mit Pfeilen in Saugrichtung */
function ersteReihe(c, z) {
  const t = z.t; REIHE.forEach((id, i) => { const x = LI + 60 + i * 134, j = Math.abs(Math.sin(t * (z.jubel > 0.3 ? 7 : 2.2) + i * 1.7)) * mix(4, 26, z.jubel), r = 43, y = 280 - j; c.save(); c.translate(x - z.sog * 16 + z.pust * 12, y + 40); c.rotate(-z.sog * (0.3 + 0.05 * Math.sin(t * 8 + i)) + z.pust * 0.3); K.drawHead(c, id, 0, -40, r, { dir: x < DX ? 1 : -1, look: Math.atan2(DY - y, DX - x), mood: z.jubel > 0.3 ? "happy" : z.sog > 0.4 ? "sad" : i % 3 ? "" : "happy", t }); c.restore(); });
  c.fillStyle = lin(c, 210, 330, [[0, "rgba(20,16,76,.34)"], [1, "rgba(20,16,76,.62)"]]); c.fillRect(LI, 205, RE - LI, 120);
}
function bande(c, z) {
  const t = z.t, y = 306, h = HZ - y; c.fillStyle = INK; c.fillRect(LI, y - 5, RE - LI, h + 8); c.fillStyle = lin(c, y, HZ, [[0, "#1c2270"], [1, "#10134a"]]); c.fillRect(LI, y + 3, RE - LI, h - 9); c.fillStyle = "#5e68d0"; c.fillRect(LI, y + 3, RE - LI, 4);
  const an = Math.max(z.sog, z.pust * 1.2), lauf = -z.S * 900 - (t < RUELPS ? sanft(t, 3.2, 6.2) * 420 : 420), m = 116;
  for (let i = -1; i < 24; i++) { const x = LI + ((((i * m + lauf) % (24 * m)) + 24 * m) % (24 * m)), yy = y + h / 2 - 1, d = z.pust > 0.3 ? -1 : 1, q = i % 2 ? "#ffd23f" : "#ff6a45";
    if (an < 0.99) { c.globalAlpha = 1 - an; shape(c, K.star(x, yy, 19, 8), q, null); } if (an > 0.01) { c.globalAlpha = Math.min(1, an); for (const e of [0, 26]) { c.beginPath(); c.moveTo(x + d * (12 + e) - 13, yy - 17); c.lineTo(x + d * (-6 + e) - 13, yy); c.lineTo(x + d * (12 + e) - 13, yy + 17); strich(c, 11, q); } } c.globalAlpha = 1; }
}

// ---------- Boden: Dielen, alter Rasenrest, Bühnenkante ----------
function dielen(c) {
  const r = rng(31), br = 112; c.fillStyle = "#c98a4c"; c.fillRect(LI, HZ, RE - LI, VO - HZ + 20);
  for (let i = -4; i < 26; i++) { const a = LI + 40 + i * br, b = a + br, col = ["#dc9f5e", "#cb8a4b", "#e3a968", "#d3944f"][(((i * 7) % 4) + 4) % 4], P = poly([[persp(a, HZ), HZ], [persp(b, HZ), HZ], [b, VO], [a, VO]]); shape(c, P, col, null);
    inside(c, P, () => { c.beginPath(); c.moveTo(persp(a, HZ) + 5, HZ); c.lineTo(a + 6, VO); strich(c, 7, "rgba(255,226,170,.5)"); for (const u of [0.28, 0.5, 0.74]) { let q = r(380, 520); while (q < VO) { const l = r(50, 150), X = y => persp(a + br * u, y); c.beginPath(); c.moveTo(X(q), q); c.quadraticCurveTo(X(q + l / 2) + r(-9, 9), q + l / 2, X(q + l), q + l); strich(c, 3, "rgba(126,68,30,.4)"); q += l + r(60, 190); } } if (r() < 0.4) { const q = r(480, 900), X = persp(a + br * 0.45, q); shape(c, ell(X, q, 13, 20), "rgba(126,68,30,.45)", null); shape(c, ell(X, q, 6, 11), "rgba(84,40,18,.6)", null); } });
    shape(c, P, null, "rgba(74,34,20,.9)", 5);
    for (const q of [r(420, 640), r(700, 950)]) { c.beginPath(); c.moveTo(persp(a, q), q); c.lineTo(persp(b, q), q); strich(c, 5, "rgba(74,34,20,.9)"); for (const u of [0.2, 0.8]) for (const e of [-13, 14]) { shape(c, ell(persp(a + br * u, q + e), q + e, 4.5, 3.6), "#5e2f1a", null); shape(c, ell(persp(a + br * u, q + e) - 1, q + e - 1, 1.6), "#ffd9a0", null); } } }
  // heller Staub, der unter dem Rasen lag, und Licht vom rechten Mast
  for (let i = 0; i < 12; i++) K.glow(c, r(700, 2100), r(460, 940), r(60, 150), "255,232,190", 0.22, 0.4);
  K.glow(c, 1740, 800, 520, "255,238,180", 0.55, 0.55); K.glow(c, 760, 700, 380, "255,220,150", 0.3, 0.6);
  c.fillStyle = lin(c, HZ, HZ + 120, [[0, "rgba(46,12,50,.72)"], [1, "rgba(46,12,50,0)"]]); c.fillRect(LI, HZ, RE - LI, 120);
}
function buehne(c, z) {
  c.fillStyle = "#7c4426"; c.fillRect(LI, VO, RE - LI, 24); c.fillStyle = "#c98650"; c.fillRect(LI, VO, RE - LI, 7); for (let i = -4; i < 26; i++) { c.fillStyle = "#4a2418"; c.fillRect(LI + 38 + i * 112, VO, 5, 24); }
  c.fillStyle = INK; c.fillRect(LI, VO + 22, RE - LI, 8); c.fillStyle = lin(c, VO + 30, 1085, [[0, "#2a2270"], [1, "#0f1038"]]); c.fillRect(LI, VO + 30, RE - LI, 80);
  for (let i = 0; i < 32; i++) { const x = LI + 20 + i * 80, h = 0.55 + 0.45 * Math.sin(z.t * 3 - i * 0.8 * (z.pust > 0.3 ? -1 : 1)); K.glow(c, x, 1052, 44, "255,196,90", 0.5 * h); shape(c, ell(x, 1052, 11), h > 0.5 ? "#fff0b0" : "#ffc45a", INK, 5); }
}
const streifen = m => ((m % 256) + 256) % 256 < 128;
const zacken = (n, r, a, b) => { const l = []; for (let i = 0; i <= n; i++) l.push([(i % 2 ? a : -b) + r(-5, 5), i / n]); return l; };
const RISS = zacken(27, rng(31), 13, 11), RISS2 = zacken(29, rng(12), 26, 3);
function rasenrest(c, z) {
  const auf = z.griff > 0.01, K0 = RISS.map(([d, k]) => { const y = mix(HZ, VO, k); return [persp(X0, y) + d, y]; }), form = poly([[LI, HZ], ...K0, [LI, VO]]);
  if (auf) { pfad(c, K0.map(([x, y]) => [x + 15, y + 7])); strich(c, 26, "rgba(56,18,24,.42)"); }
  shape(c, form, "#2fae5a", null);
  inside(c, form, () => { for (let m = -512; m < 640; m += 128) { poly([[persp(m, HZ), HZ], [persp(m + 128, HZ), HZ], [m + 128, VO], [m, VO]])((c.beginPath(), c)); c.fillStyle = streifen(m) ? "#3cc468" : "#2ba658"; c.fill(); }
    c.fillStyle = lin(c, HZ, VO, [[0, "rgba(10,40,90,.55)"], [0.3, "rgba(10,60,80,.18)"], [0.7, "rgba(190,255,120,.1)"], [1, "rgba(0,60,50,.25)"]]); c.fillRect(LI, HZ, 900, VO - HZ); K.glow(c, 250, 860, 480, "240,255,150", 0.5, 0.5);
    const r = rng(9); for (let i = 0; i < 70; i++) { const y = HZ + 30 + (VO - HZ - 40) * Math.pow(r(), 0.8), x = r(LI, 520), s = mix(5, 13, (y - HZ) / 610); c.beginPath(); c.moveTo(x - s * 0.7, y - s); c.lineTo(x, y); c.lineTo(x + s * 0.2, y - s * 1.3); c.moveTo(x, y); c.lineTo(x + s * 0.9, y - s * 0.8); strich(c, 3, i % 2 ? "rgba(190,255,150,.55)" : "rgba(6,80,56,.45)"); }
    c.beginPath(); c.moveTo(LI, HZ + 46); c.lineTo(700, HZ + 46); strich(c, 8, "rgba(255,255,255,.8)"); });
  c.beginPath(); c.moveTo(LI, VO + 4); c.lineTo(X0 - 10, VO + 4); strich(c, 20, INK); strich(c, 9, "#8a5a34"); pfad(c, Array.from({ length: 62 }, (_, i) => [LI + i * 13, VO - 2 + (i % 2) * 8]).filter(p => p[0] < X0)); strich(c, 6, "#6be07f");
  if (auf) { pfad(c, K0); strich(c, 22, INK); c.save(); c.translate(3, 4); strich(c, 11, "#8a5a34"); c.restore(); strich(c, 8, "#7dec8c"); }
}
/** weicher Schlagschatten auf den Boden, Licht kommt von links oben */
const bodenschatten = (c, pts, a = 0.34) => { c.fillStyle = `rgba(28,8,44,${a})`; poly(pts)((c.beginPath(), c)); c.fill(); };

// ---------- der Rasen als Teppich ----------
function teppich(c, z, imMaul) {
  const P = [], { xs, rand } = z, bis = imMaul ? DX + 160 : rand; for (let x = xs; x < bis; x += 3) P.push(x); P.push(bis);
  const VN = P.map(x => vorn(x, z)), HN = P.map(x => hint(x, z)), kante = imMaul || rand > 2300 ? [quer(bis, 0, z), quer(bis, 1, z)] : RISS2.map(([d, k]) => { const p = quer(bis, k, z); return [p[0] + d * mix(1, 0.7, k), p[1]]; });
  const um = VN.concat(kante, [...HN].reverse()), offen = z.griff > 0.01;
  if (!imMaul && offen) { // Schatten auf den Dielen
    bodenschatten(c, P.map(x => [x + 16, vorn0(x, z) + 12]).concat(kante.map(([x, y]) => [x + 42, y + 12]), [...P].reverse().map(x => { const p = hint(x, z); return [p[0], p[1] + hoehe(x, z) * 0.72 + 8]; })), 0.42);
  }
  // offene Faltenenden: dunkler Tunnel mit Filz
  if (offen || z.t > 6 && z.t < 7.1) { pfad(c, VN.concat([...P].reverse().map(x => [x, vorn0(x, z) + 3]))); c.closePath(); c.fillStyle = "#1c1238"; c.fill(); strich(c, 12, INK); c.save(); c.clip(); pfad(c, VN.map(([x, y]) => [x, y + 10])); strich(c, 20, "#7a4a30"); c.restore(); }
  pfad(c, um); c.closePath(); if (offen) strich(c, 17, INK);
  // Fläche in schmalen Streifen: Licht von links oben, Schatten in den Rinnen, Mähstreifen und Linien wandern mit
  const gx = 1530 - WEG * z.S, M = x => 1530 + (x - gx) * (x < gx ? 1.32 : (2560 - 1530) / (z.rand - gx));
  for (let i = 0; i < P.length - 1; i++) {
    const x = P[i], h0 = hoehe(x, z), h1 = hoehe(P[i + 1], z), n = (h1 - h0) / 3, H = huelle(x, z), m = mix(x, M(x), z.S > 0 ? smooth(z.S * 12) : 0), licht = (0.6 * n + 0.8) / Math.hypot(1, n), a = VN[i], b = VN[i + 1], d = HN[i + 1], e = HN[i];
    const g = (licht - 0.8) * 0.62 * smooth((H + welle(x, z)) / 24) - 0.34 * (1 - (H > 1 ? huelle(x, z) * wulst(phase(x, z)) / H : 1)) * smooth(H / 50);
    c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0] + 0.9, b[1]); c.lineTo(d[0] + 0.9, d[1]); c.lineTo(e[0], e[1]); c.closePath(); c.fillStyle = shade(streifen(m) ? "#3cc468" : "#2ba658", clamp(g, -0.62, 0.42)); c.fill();
    if (m > 955 && m < 967 || m > 1300 && m < 1311 || m > 1500 && m < 1512) { const lang = m < 1000, p = quer(x, lang ? 0.01 : 0.1, z), q = quer(x, lang ? 0.925 : m < 1400 ? 0.72 : 0.5, z); c.beginPath(); c.moveTo(...p); c.lineTo(p[0] + 4, p[1]); c.lineTo(q[0] + 4, q[1]); c.lineTo(...q); c.fillStyle = "rgba(255,255,255,.85)"; c.fill(); }
  }
  if (rand > bis - 1 && !imMaul) { pfad(c, kante.concat([quer(bis - 3, 1, z), quer(bis - 3, 0, z)])); c.closePath(); c.fillStyle = "#35bb63"; c.fill(); }
  c.save(); pfad(c, um); c.closePath(); c.clip();
  if (!imMaul) { c.fillStyle = lin(c, HZ, VO, [[0, "rgba(10,40,90,.5)"], [0.3, "rgba(10,60,80,.16)"], [0.7, "rgba(190,255,120,.08)"], [1, "rgba(0,60,50,.22)"]]); c.fillRect(480, 200, 2000, VO); K.glow(c, 1080, 860, 420, "240,255,150", 0.3 + 0.12 * z.S, 0.45);
    pfad(c, P.filter((x, i) => i % 2 === 0).map(x => quer(x, 1 - 46 / (VO - HZ), z))); strich(c, 8, "rgba(255,255,255,.8)"); }
  c.restore();
  // Faltenkämme: Licht knapp links vom Kamm, tiefe Rinne dazwischen
  for (let i = 2; i < P.length - 2; i++) { const x = P[i], s = smooth(huelle(x, z) / 60); if (s < 0.06) continue; const a = hoehe(P[i - 1], z), b = hoehe(x, z), d = hoehe(P[i + 1], z), l = q => [0.02, 0.35, 0.68, 0.99].map(k => quer(q, k, z)); if (b > a && b >= d) { pfad(c, l(x - 6)); strich(c, 4 + 9 * s, `rgba(214,255,160,${0.75 * s})`); } if (b < a && b <= d) { pfad(c, l(x)); strich(c, 3 + 5 * s, `rgba(10,18,48,${0.95 * s})`); } }
  // Halme an der Vorderkante, Filzkante darunter
  if (!offen) { c.lineCap = "butt"; pfad(c, [[xs, VO + 4], [bis, VO + 4]]); strich(c, 20, INK); strich(c, 9, "#8a5a34"); }
  else { pfad(c, VN); strich(c, 13, INK); }
  c.lineCap = "round";
  const F = []; for (let x = xs, i = 0; x < bis; x += 7, i++) { const p = vorn(x, z), s = 1 - smooth(huelle(x, z) / 30); F.push([p[0], p[1] - 2 + (i % 2) * 5 * s]); } pfad(c, F); strich(c, 7, "#5ed477");
  if (!imMaul && offen) { pfad(c, HN); strich(c, 6, INK); if (rand < 2300) { pfad(c, kante); strich(c, 20, INK); c.save(); c.translate(2, 5); strich(c, 10, "#8a5a34"); c.restore(); strich(c, 7, "#86f294"); } }
}

// ---------- Tor (schräg von vorn, die Öffnung zeigt zu Saugbert) ----------
const TP = { ff: [1076, 748], nf: [1270, 915], nb: [1462, 897], fb: [1278, 734] }, TH = { ff: 372, nf: 404, nb: 322, fb: 296 };
const rohr = (c, a, b, w, d = 0) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * w * 0.24, ny = (b[0] - a[0]) / l * w * 0.24, s = nx + ny * 1.2 > 0 ? 1 : -1, z = (dx, dy, q, col) => { c.beginPath(); c.moveTo(a[0] + dx, a[1] + dy); c.lineTo(b[0] + dx, b[1] + dy); strich(c, q, col); }; z(0, 0, w + 12, INK); z(0, 0, w, shade("#e9effb", -d)); z(nx * s, ny * s, w * 0.36, `rgba(50,60,130,${0.38})`); z(-nx * s, -ny * s, w * 0.28, "#fff"); };
/** Rautennetz auf einem Viereck a b d e (a-b oben, e-d unten), hängt leicht durch; beule = [u, v, dx, dy] */
const netz = (c, a, b, d, e, n, m, col, w, beule, sack = 0) => { const p = (u, v) => { let x = mix(mix(a[0], b[0], u), mix(e[0], d[0], u), v), y = mix(mix(a[1], b[1], u), mix(e[1], d[1], u), v) + Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * sack; if (beule) { const g = Math.exp(-((u - beule[0]) ** 2 + (v - beule[1]) ** 2) / 0.07); x += beule[2] * g; y += beule[3] * g; } return [x, y]; };
  c.beginPath(); for (let i = -m; i <= n; i++) for (const s of [0, 1]) { const u0 = i / n, u1 = (i + m) / n, f = u => (s ? 1 - u : u); let v0 = 0, v1 = 1; if (u0 < 0) v0 = -u0 / (u1 - u0); if (u1 > 1) v1 = (1 - u0) / (u1 - u0); if (v1 <= v0) continue; for (let j = 0; j <= 7; j++) { const v = mix(v0, v1, j / 7); c[j ? "lineTo" : "moveTo"](...p(f(mix(u0, u1, v)), v)); } } strich(c, w, col); };
function torPunkte(z, dx) { const o = {}; for (const k in TP) { const w = k[0] === "f" ? 0.955 : 1; o[k] = [TP[k][0] + dx * w, TP[k][1]]; o[k + "o"] = [o[k][0] - (k[1] === "b" ? 14 : 0), o[k][1] - TH[k]]; } return o; }
const torKipp = (c, z, fn) => { const dx = WEG * (1 - z.S), hub = Math.abs(z.kipp) * 90; c.save(); c.translate(1270 + dx, 900 - hub); c.rotate(z.kipp); c.translate(-1270 - dx, -900); fn(torPunkte(z, dx)); c.restore(); };
function torSchatten(c, z) { const p = torPunkte(z, WEG * (1 - z.S)), k = z.kipp * 200; bodenschatten(c, [p.nf, p.nb, [p.nb[0] + 210 + k, p.nb[1] - 54], [p.fb[0] + 210 + k, p.fb[1] - 40], p.fb, p.ff], 0.36); }
function torHinten(c, z) { torKipp(c, z, p => {
  const b = tasten(z.t, [[TREFFER - 0.02, 0], [TREFFER + 0.09, 1], [TREFFER + 0.32, -0.25], [TREFFER + 0.55, 0.12], [TREFFER + 0.8, 0]]), be = [0.55, 0.5, 62 * b, 6 * b];
  shape(c, poly([p.ff, p.nf, p.nb, p.fb]), "rgba(12,30,60,.35)", null); shape(c, poly([p.ffo, p.fbo, p.fb, p.ff]), "rgba(24,20,86,.5)", null); shape(c, poly([p.fbo, p.nbo, p.nb, p.fb]), "rgba(24,20,86,.62)", null);
  netz(c, p.ffo, p.fbo, p.fb, p.ff, 6, 6, "rgba(190,205,255,.5)", 3, null, 8); netz(c, p.fbo, p.nbo, p.nb, p.fb, 6, 6, "rgba(225,232,255,.8)", 3.5, be, 10);
  rohr(c, p.ff, p.fb, 10, 0.2); rohr(c, p.fb, p.nb, 10, 0.2); rohr(c, p.fbo, p.fb, 12, 0.16); rohr(c, p.ffo, p.fbo, 12, 0.12); rohr(c, p.fbo, p.nbo, 12, 0.12);
}); }
function torVorn(c, z) { torKipp(c, z, p => {
  const b = tasten(z.t, [[TREFFER, 0], [TREFFER + 0.1, 1], [TREFFER + 0.4, -0.2], [TREFFER + 0.8, 0]]);
  shape(c, poly([p.ffo, p.nfo, p.nbo, p.fbo]), "rgba(220,230,255,.14)", null); netz(c, p.ffo, p.nfo, p.nbo, p.fbo, 6, 5, "rgba(255,255,255,.75)", 3.5, null, 12);
  shape(c, poly([p.nfo, p.nbo, p.nb, p.nf]), "rgba(190,210,255,.12)", null); netz(c, p.nfo, p.nbo, p.nb, p.nf, 6, 8, "#ffffff", 4.5, [0.6, 0.45, 30 * b, 0], 6);
  rohr(c, p.nf, p.nb, 12, 0.06); rohr(c, p.nbo, p.nb, 15, 0.08); rohr(c, p.nfo, p.nbo, 15, 0.03);
  pfad(c, [p.ff, p.ffo, p.nfo, p.nf]); strich(c, 40, INK); rohr(c, p.ff, p.ffo, 22, 0.05); rohr(c, p.nfo, p.nf, 27); rohr(c, p.ffo, p.nfo, 26); shape(c, ell(...p.nfo, 13), "#fff", null); shape(c, ell(...p.ffo, 11), "#fff", null);
}); }
/** alter Platz: heller Abdruck, Schraubenlöcher und das Tor als Strichelbild */
function abdruck(c, z) {
  const a = sanft(z.S, 0.45, 0.9); if (a <= 0) return; const p = torPunkte(z, WEG), n = k => p[k]; c.save(); c.globalAlpha = a;
  shape(c, poly([[n("ff")[0] - 14, n("ff")[1] - 8], [n("fb")[0] + 8, n("fb")[1] - 10], [n("nb")[0] + 18, n("nb")[1] + 8], [n("nf")[0] - 6, n("nf")[1] + 14]]), "#ffecc4", null);
  // Schleifspuren von den vier Füßen bis unter den Rasen
  for (const k of ["fb", "ff", "nb", "nf"]) { const [x, y] = n(k), x1 = z.rand - 120, h = k[0] === "n" ? 13 : 9; shape(c, poly([[x + 6, y - h], [x1, y - h * 0.8], [x1, y + h * 0.8], [x + 6, y + h]]), "rgba(255,238,200,.85)", null); c.beginPath(); for (const q of [-0.5, 0.35]) { c.moveTo(x, y + q * h); c.lineTo(x1, y + q * h); } strich(c, 3, "rgba(112,54,26,.6)"); shape(c, ell(x, y, 13, 9), "#4a2418", "#8a4c28", 4); }
  c.lineCap = "butt"; c.setLineDash([26, 16]); const l = [["ff", "ffo", "nfo", "nf"], ["nfo", "nbo", "nb"], ["ffo", "fbo", "nbo"]]; for (const [w, col] of [[17, "rgba(70,24,40,.55)"], [8, "#fff"]]) for (const q of l) { pfad(c, q.map(n)); strich(c, w, col); } c.setLineDash([]); c.lineCap = "round"; c.restore();
}

// ---------- Kleine Geschichten ----------
/** Wollmaus: lebt unter dem Rasen, erschrickt, wenn die Decke wegfliegt */
function wollmaus(c, x, y, r, t, o = {}) {
  const wind = o.wind || 0, zi = Math.sin(t * 34 + x) * 1.6 * (o.angst || 0); c.save(); c.translate(x + zi, y); c.scale(r, r); c.rotate(-wind * 0.12); const L = 0.12, fl = k => { for (let i = 0; i <= 15; i++) { const a = i / 15 * TAU - Math.PI / 2, a2 = a - TAU / 30, w = -wind * 0.34 * (0.4 + 0.6 * Math.max(0, -Math.sin(a))) * (0.7 + 0.3 * Math.sin(t * 13 + i)), q = 0.93 + 0.05 * Math.sin(i * 2.4), z = 1.17 + 0.07 * Math.sin(i * 3.7 + t * 3); if (!i) k.moveTo(Math.cos(a) * q, Math.sin(a) * q * 0.9); else k.quadraticCurveTo(Math.cos(a2) * z + w, Math.sin(a2) * z * 0.92, Math.cos(a) * q, Math.sin(a) * q * 0.9); } k.closePath(); };
  for (const s of [-1, 1]) { c.save(); c.translate(s * 0.62, -0.78); c.rotate(s * 0.35 - wind * 0.3); shape(c, ell(0, 0, 0.36, 0.42), "#a99cc4", INK, L); shape(c, ell(0, 0.04, 0.2, 0.25), "#ff9fb8", null); c.restore(); }
  c.beginPath(); fl(c); strich(c, L * 2, INK); c.fillStyle = "#b3a7cc"; c.fill(); inside(c, fl, () => { shape(c, ell(-0.2, -0.26, 0.92, 0.8), "#d6cde6", null); shape(c, ell(-0.36, -0.46, 0.4, 0.26, -0.5), "#f3eefb", null); c.beginPath(); for (const [a, b] of [[-0.7, 0.3], [0.6, -0.4], [0.5, 0.45], [-0.1, 0.68]]) { c.moveTo(a, b); c.quadraticCurveTo(a + 0.12, b - 0.12, a + 0.24, b); } strich(c, 0.07, "#8d80ad"); });
  const zu = o.schlaf, g = o.angst || 0; for (const s of [-1, 1]) { const ex = s * 0.32 - 0.04; if (zu) { c.beginPath(); c.arc(ex, -0.06, 0.16, 0.2, Math.PI - 0.2); strich(c, L * 0.9, INK); continue; } shape(c, ell(ex, -0.08, 0.25 + g * 0.04, 0.29 + g * 0.05), "#fff", INK, L * 0.8); shape(c, ell(ex - 0.06 * g, -0.04, 0.12 - g * 0.03, 0.14 - g * 0.03), INK, null); }
  shape(c, ell(-0.04, 0.26, 0.11, 0.08), "#ff7d9c", INK, L * 0.55); if (g > 0.3) shape(c, ell(-0.04, 0.5, 0.11, 0.13), "#5a1630", INK, L * 0.6); else { c.beginPath(); c.arc(-0.04, 0.38, 0.12, 0.3, Math.PI - 0.3); strich(c, L * 0.6, INK); }
  for (const s of [-1, 1]) shape(c, ell(s * 0.4, 0.86, 0.22, 0.13), "#ff9fb8", INK, L * 0.7); c.restore();
}
const ente = (c, x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); const w = 7 / s, l = k => { k.moveTo(-1, -0.2); k.quadraticCurveTo(-0.5, 0.05, -0.1, -0.15); k.lineTo(0.9, -0.1); k.quadraticCurveTo(0.9, 0.7, 0, 0.7); k.quadraticCurveTo(-0.95, 0.7, -1, -0.2); }; shape(c, l, "#ffd23f", INK, w); inside(c, l, () => shape(c, ell(0, 0.75, 1, 0.34), "#e89a1e", null)); shape(c, l, null, INK, w); shape(c, ell(0.45, -0.5, 0.48), "#ffe063", INK, w); shape(c, ell(0.3, -0.7, 0.16, 0.1, -0.5), "#fff7c8", null); shape(c, k => { k.moveTo(0.85, -0.6); k.lineTo(1.35, -0.42); k.lineTo(0.85, -0.26); k.closePath(); }, "#ff7a1f", INK, w * 0.8); shape(c, ell(0.58, -0.62, 0.1), INK, null); c.restore(); };
function schild(c, z) {
  const x = 136, y = 548, k = z.sog * (0.2 + 0.03 * Math.sin(z.t * 12)) - z.pust * 0.35; bodenschatten(c, [[x - 4, y], [x + 8, y], [x + 120, y - 26], [x + 104, y - 40]], 0.28);
  c.save(); c.translate(x, y); c.rotate(k); c.beginPath(); c.moveTo(0, 2); c.lineTo(0, -80); strich(c, 20, INK); strich(c, 9, "#c98a4c"); shape(c, box(-104, -172, 208, 102, 14), "#ffd23f", INK, 8); shape(c, box(-94, -162, 188, 82, 9), null, "#e08a12", 4); c.font = "27px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = INK; c.fillText("RASEN BITTE", 0, -139); c.fillText("NICHT SAUGEN", 0, -102); c.restore();
}
function eckfahne(c, z) {
  const x = mix(2470, 1530, z.S), [a, b] = quer(x, 0.9, z), w = -z.sog * 46 + z.pust * 50 + z.kipp * 200; bodenschatten(c, [[a - 3, b], [a + 5, b], [a + 90, b - 14], [a + 84, b - 22]], 0.3); c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(a, b - 76, a + w, b - 128); strich(c, 15, INK); strich(c, 6, "#ffe9a8"); const f = Math.sin(z.t * 14) * 7;
  shape(c, k => { k.moveTo(a + w, b - 128); k.quadraticCurveTo(a + w - 34, b - 140 + f, a + w - 70 + z.pust * 140, b - 116 - f); k.quadraticCurveTo(a + w - 38, b - 104 + f, a + w * 0.72, b - 90); k.closePath(); }, "#ff5a45", INK, 6);
}
// Sachen, die aus der Kurve ins Maul fliegen: [Art, Startzeit, Dauer, x, y, Größe]
const FLUG = [["muetze", 2.15, 1.1, 1180, 250, 40], ["becher", 2.3, 1.15, 900, 270, 44], ["schal", 2.65, 1.2, 1290, 200, 50], ["muetze2", 3.02, 1.3, 760, 235, 46], ["korn", 2.75, 1, 1010, 250, 18], ["zettel", 3.0, 1.1, 760, 240, 26], ["korn", 3.3, 1.2, 860, 250, 20], ["becher", 3.2, 1.25, 900, 240, 46], ["korn", 3.62, 1.2, 760, 240, 21], ["korn", 3.8, 1.1, 1040, 270, 19], ["zettel", 3.98, 1.1, 640, 230, 26], ["schal", 4.4, 1.0, 1130, 230, 50], ["korn", 4.5, 0.9, 800, 250, 21], ["muetze", 4.62, 1.0, 900, 230, 40], ["korn", 4.7, 0.9, 1000, 250, 19]];
function ding(c, art, s, t) {
  const L = 5.5 / s; c.scale(s, s);
  if (art === "korn") { for (const [x, y, r] of [[-0.45, 0.1, 0.5], [0.4, 0.2, 0.48], [0, -0.4, 0.52]]) shape(c, ell(x, y, r), null, INK, L * 2); for (const [x, y, r] of [[-0.45, 0.1, 0.5], [0.4, 0.2, 0.48], [0, -0.4, 0.52]]) shape(c, ell(x, y, r), "#fff2c4", null); shape(c, ell(0.1, 0.2, 0.3, 0.2), "#ffc956", null); }
  else if (art === "becher") { for (const [x, y] of [[-0.42, -0.66], [0.05, -0.86], [0.46, -0.62]]) shape(c, ell(x, y, 0.3), "#fff2c4", INK, L * 0.9); const p = poly([[-0.78, -0.55], [0.78, -0.55], [0.54, 0.9], [-0.54, 0.9]]); shape(c, p, "#fff", INK, L); inside(c, p, () => { for (const u of [-0.8, -0.16, 0.48]) shape(c, poly([[u, -0.6], [u + 0.32, -0.6], [u * 0.7 + 0.22, 1], [u * 0.7, 1]]), "#ff4f3d", null); c.fillStyle = "rgba(30,20,90,.2)"; c.fillRect(0.2, -0.6, 0.7, 1.6); }); shape(c, p, null, INK, L); }
  else if (art === "zettel") { shape(c, box(-0.7, -0.9, 1.4, 1.8, 0.1), "#fff", INK, L); c.fillStyle = "#8fa3d8"; for (const y of [-0.55, -0.2, 0.15, 0.5]) c.fillRect(-0.45, y, 0.9, 0.14); }
  else if (art === "schal") { const w = i => Math.sin(t * 12 + i) * 0.16; c.beginPath(); c.moveTo(1.3, w(0)); c.bezierCurveTo(0.5, -0.5 + w(1), -0.4, 0.5 + w(2), -1.3, w(3)); strich(c, 0.5 + L * 2, INK); strich(c, 0.5, "#ff5a45"); c.lineCap = "butt"; c.setLineDash([0.3, 0.32]); strich(c, 0.5, "#ffd23f"); c.setLineDash([]); c.lineCap = "round"; }
  else { const f = art === "muetze" ? ["#2f8fe0", "#7cc4ff"] : ["#8a4be0", "#c79bff"], p = k => { k.moveTo(-0.8, 0.3); k.bezierCurveTo(-0.85, -0.9, 0.8, -0.95, 0.75, 0.3); k.closePath(); }; shape(c, p, f[0], INK, L); inside(c, p, () => shape(c, ell(-0.25, -0.35, 0.4, 0.3), f[1], null)); shape(c, k => { k.moveTo(-1.45, 0.34); k.quadraticCurveTo(-0.8, 0.02, 0.76, 0.18); k.quadraticCurveTo(0.8, 0.42, 0.6, 0.42); k.quadraticCurveTo(-0.6, 0.34, -1.35, 0.52); k.closePath(); }, f[1], INK, L); shape(c, ell(0, -0.64, 0.12), "#ffd23f", INK, L * 0.7); }
}
const flugbahn = (x, y) => [[x, y], [x - 60, y + 190], [DX + 270, DY - 250], [DX + 26, DY - 20]];
function fliegend(c, z) {
  const t = z.t; FLUG.forEach(([art, t0, d, x, y, s], i) => {
    let u = (t - t0) / d, a = 1; if (u <= 0 || u >= 1) { const v = (t - RUELPS - 0.03 - (i % 5) * 0.035) / (0.75 + (i % 3) * 0.12); if (v <= 0 || v >= 1 || i % 2) return; u = 1 - (1 - (1 - v) ** 2); a = 1 - smooth((v - 0.7) / 0.3); } else u = u ** 1.7;
    const [px, py] = bez(flugbahn(x, y), u); c.save(); c.globalAlpha = a; c.translate(px, py); c.rotate(-0.4 + Math.sin(t * 5 + i * 2) * 0.5 - u * 1.4); ding(c, art, s * mix(0.05, 1, smooth(u * 14)) * mix(1, 0.5, smooth((u - 0.8) / 0.2)), t); c.restore();
  });
  // Grashalme
  if (z.sog > 0.3) for (let i = 0; i < 9; i++) { const q = (t * 1.05 + i * 0.377) % 1, a = -1.9 + (i * 0.47) % 1.35, d = mix(330, 60, q * q); c.save(); c.globalAlpha = smooth(q * 5) * z.sog; c.translate(DX + 30 + Math.cos(a) * d, DY - 40 + Math.sin(a) * d * 0.9); c.rotate(i + q * 7); shape(c, k => { k.moveTo(-20, 4); k.quadraticCurveTo(0, -20, 23, 2); k.quadraticCurveTo(0, 10, -20, 4); }, i % 2 ? "#c4ffb0" : "#6fe886", INK, 6); c.restore(); }
}
/** Windstreifen: schmale helle Bögen, die in die Düse laufen */
function wind(c, z) {
  if (z.sog < 0.05) return; const B = [[1620, 440, 1.0], [1500, 560, 0.8], [1700, 660, 0.9], [1560, 800, 1.0], [1400, 420, 0.7]];
  B.forEach(([x, y, w], i) => { const P = [[x, y], [mix(x, DX, 0.45), y + 20], [DX + 250, mix(y, DY, 0.6)], [DX + 34, DY - 14]], u = (z.t * 0.85 + i * 0.29) % 1, a = Math.max(0, u * 1.35 - 0.35), b = Math.min(1, u * 1.35), li = [], re = []; if (b - a < 0.02) return; for (let j = 0; j <= 22; j++) { const v = mix(a, b, j / 22), [px, py] = bez(P, v), [qx, qy] = bez(P, v + 0.01), l = Math.hypot(qx - px, qy - py) || 1, h = 8 * w * Math.sin(j / 22 * Math.PI) ** 0.8; li.push([px - (qy - py) / l * h, py + (qx - px) / l * h]); re.unshift([px + (qy - py) / l * h, py - (qx - px) / l * h]); } shape(c, poly(li.concat(re)), `rgba(255,255,255,${0.6 * z.sog})`, null); });
}
function konfetti(c, z) { const u = z.t - TREFFER; if (u < 0 || u > 2.4) return; const r = rng(66); for (let i = 0; i < 46; i++) { const x = r(700, 2000), v = r(120, 330), p = r(0, 6), d = r(0, 0.35), q = u - d, a = r(0.7, 1.2); if (q < 0) continue; const y = 250 - v * q * 1.5 + 330 * q * q * a, X = x - z.sog * q * q * 260 + Math.sin(q * 5 + p) * 20; if (y > 700) continue; c.save(); c.globalAlpha = 1 - sanft(u, 1.5, 2.3); c.translate(X, y); c.rotate(p + q * 6); c.scale(1, Math.cos(q * 8 + p)); shape(c, box(-9, -6, 18, 12, 2), ["#ffd23f", "#ff5a45", "#5fe0ff", "#fff", "#8df07a"][i % 5], INK, 3); c.restore(); } }

// ---------- Ball und Gegnerin ----------
const RUHE = [470, 928], SCHUSSBAHN = [RUHE, [530, 330], [890, 290], [1240, 640]];
function ball(z) {
  const t = z.t; if (t < 1.35) { const h = q => Math.max(0, Math.sin(clamp(q, 0, 1) * Math.PI)); return { x: RUHE[0], y: RUHE[1] - 120 * h((t - 0.1) / 0.62) - 46 * h((t - 0.74) / 0.4), a: t * 1.2 }; }
  if (t < SCHUSS) return { x: RUHE[0], y: RUHE[1] - Math.abs(Math.sin(t * 19)) * 3 * z.sog, a: 1.6 };
  if (t < TREFFER) { const u = (t - SCHUSS) / (TREFFER - SCHUSS), [x, y] = bez(SCHUSSBAHN, u); return { x, y, a: 1.6 + u * 7, u }; }
  if (t < RUELPS + 0.06) { const q = t - TREFFER, x = mix(1240, 1312, sanft(q, 0, 0.1)) - 30 * sanft(q, 0.1, 0.6), y0 = 640 + 900 * q * q, b = q < 0.5 ? Math.min(826, y0) : 826 - 46 * Math.abs(Math.sin((q - 0.5) * Math.PI / 0.34)) * Math.exp(-(q - 0.5) * 4); return { x, y: q < 0.455 ? y0 : Math.min(826, b), a: 8.6 + sanft(q, 0, 1) * 2, im: 1 }; }
  // Aufstoßen: das Tor rutscht unter ihm weg, er hüpft zurück zu Saugbert
  const q = t - RUELPS - 0.06, x = mix(1282, RUHE[0], 1 - (1 - clamp(q / 2.05, 0, 1)) ** 1.7), boden = mix(826, RUHE[1], sanft(q, 0, 0.7)); let y = boden, a = 0; for (const [d, h] of [[0.72, 190], [0.5, 92], [0.36, 42], [0.26, 14]]) { if (q >= a && q < a + d) y -= h * 4 * ((q - a) / d) * (1 - (q - a) / d); a += d; } return { x, y, a: 10.6 - (1282 - x) / 52, im: q < 0.1 };
}
function gegnerin(z) {
  const t = z.t, x = tasten(t, [[0, 1335], [0.5, 1322], [1.1, 1335], [ZUG, 1335], [2.3, 1256], [2.48, 1244], [3.2, 926], [3.45, 950], [RUELPS, 950], [6.3, 1392], [6.75, 1335]]), sprung = 34 * Math.max(0, Math.sin(clamp((t - 0.25) / 0.5, 0, 1) * Math.PI)) + 60 * Math.max(0, Math.sin(clamp((t - 1.95) / 0.42, 0, 1) * Math.PI)) + 210 * Math.max(0, Math.sin(clamp((t - RUELPS - 0.02) / 0.62, 0, 1) * Math.PI));
  const ritt = sanft(t, 2.5, 3.1) * (1 - sanft(t, RUELPS, 6.0)), rot = tasten(t, [[ZUG, 0], [2.15, 0.3], [2.5, 0.12], [2.9, 0.42], [3.4, 0.1], [3.7, 0.2], [RUELPS, 0.22], [6.05, -0.5], [6.4, 0.32], [6.8, -0.08], [7.1, 0]]) + Math.sin(t * 9) * 0.03 * ritt, hub = (46 + Math.sin(t * 8) * 8) * ritt;
  return { x, y: 946 - hub - sprung - 1.5 * NR, rot, sprung, hub, mood: t < 2 || t > 7.9 ? "" : "sad", ritt };
}
const kante = (c, x, y, r, col, a0, a1, w) => { c.beginPath(); c.arc(x, y, r, a0, a1); strich(c, w, col); };

// ---------- Saugbert in der Szene ----------
const SCHLAUCH = [[0, [[30, 69], [112, 62], [206, -18], [200, 62]]], [1.15, [[30, 69], [112, 62], [206, -18], [200, 62]]], [1.52, [[24, 56], [130, -40], [240, -190], [312, -86]]], [1.86, [[16, 44], [130, 60], [214, DY - SY + 6], [DX - 96 - SX, DY - SY]]], [RUELPS - 0.14, [[16, 44], [130, 60], [214, DY - SY + 14], [DX - 96 - SX, DY - SY]]], [6.0, [[16, 44], [100, 40], [190, DY - SY - 6], [DX - 116 - SX, DY - SY - 8]]], [6.35, [[24, 56], [160, 60], [240, -120], [300, -170]]], [6.75, [[30, 69], [150, 128], [214, 0], [156, -118]]], [7.95, [[30, 69], [150, 128], [214, 0], [156, -118]]], [8.25, [[30, 69], [130, 90], [250, -40], [262, -10]]], [8.6, [[30, 69], [112, 62], [206, -18], [200, 62]]]];
function saugbert(c, z) {
  const t = z.t, q = {}, A = LAUNE[""], B = LAUNE.saugt, k = sanft(t, 1.5, 2.0) * (1 - sanft(t, 5.98, 6.2)), froh = t > 6.7 && t < 8.15 || t > 0.3 && t < 0.72, F = LAUNE.happy, fk = sanft(t, 6.6, 6.8) * (1 - sanft(t, 8.0, 8.4));
  for (const n of ["b", "auge", "ay", "pup", "blick", "lid"]) q[n] = lerp(lerp(A[n], B[n], k), F[n], n === "lid" ? fk : fk * 0.6);
  const fuell = sanft(t, 1.9, 5.4), stau = tasten(t, [[1.15, 0], [1.5, -1], [1.8, 0.5], [2.1, 0], [5.3, 0], [RUELPS - 0.06, 1], [RUELPS + 0.12, -1.3], [6.3, 0.3], [6.6, 0]]);
  q.voll = z.voll; q.backe = k * mix(0.55, 1.12, fuell); q.gruen = k * fuell; q.dampf = k; q.S = A.S; q.rippen = 11; q.zu = froh; q.mund = froh ? "lacht" : t > RUELPS && t < 6.5 ? "ruelps" : k > 0.5 ? "gras" : "schief";
  q.b = [q.b[0] * (1 + fuell * k * 0.05 + stau * 0.035), q.b[1] * (1 - stau * 0.06)]; if (t > 3.55 && t < 4.5) q.blick = [0.13, -0.02 - 0.08 * sanft(t, 3.7, 4.0)];
  const kick = tasten(t, [[3.5, 0], [SCHUSS - 0.06, -0.6], [SCHUSS + 0.06, 1], [4.1, 0]]), hops = 12 * Math.abs(Math.sin(t * 4.4)) * (1 - k) * (froh ? 2.4 : 0.5), dx = -10 * z.sog - 34 * z.pust + Math.sin(t * 41) * 1.6 * z.sog, dy = -hops, x = SX + dx, y = SY + dy, rot = -0.05 * z.sog - 0.13 * z.pust + 0.05 * kick;
  bodenschatten(c, [], 0); c.fillStyle = "rgba(6,30,50,.42)"; c.beginPath(); c.ellipse(SX + 46 + dx, 962, 186 - hops, 24, -0.03, 0, TAU); c.fill();
  c.save(); c.translate(x, y + 190); c.rotate(rot); c.translate(-x, -y - 190);
  malen(c, x, y, SR, 1, q, t, { stecker: true, licht: true, klein: false, mini: false, ohneSchlauch: true, szene: true, dreh: mix(0.8, 14, k) }); c.restore();
  K.drawWornShoe(c, undefined, x + 6 + kick * 34, y + SR * 1.27 - Math.max(0, kick) * 20, SR * 0.38, 1, "#ff6b1a", -0.45 * kick, t);
  // der große Schlauch aus dem Nasenring
  const spiel = (1 - sanft(t, 1.15, 1.3)) * (ball(z).y - RUHE[1]), P = tasten(t, SCHLAUCH).map(([a, b], i) => { const w = i === 3 ? 1 - k : 0; return [SX + a + dx * (i === 3 && k > 0.5 ? 0 : 1) + (i === 2 ? Math.sin(t * 2.2) * 6 * w : 0) + (i && i < 3 ? Math.sin(t * 23 + i * 2) * 3 * z.sog : 0), SY + b + (i > 1 ? spiel * (i === 3 ? 1 : 0.7) : dy * (1 - k)) + (i && i < 3 ? Math.sin(t * 11 + i * 1.7) * 9 * z.sog : 0)]; });
  const maul = tasten(t, [[1.3, 0], [1.55, 1], [6.4, 1], [6.8, 0.75], [7.9, 0.75], [8.3, 0]]), w = mix(50, 60, Math.max(k, fk * 0.4)), beulen = z.sog > 0.5 ? [1 - (t * 0.95) % 1, 1 - (t * 0.95 + 0.5) % 1] : z.pust > 0.2 ? [clamp((t - RUELPS) * 3.4, 0, 1)] : [], o = { rippen: 14, duese: mix(1.0, 1.36, Math.max(k, maul * 0.7)), maul, beulen };
  schlauch(c, P, w, 11, { ...o, nurRand: true }); shape(c, ell(...P[0], 52, 50), "#c3ccdf", INK, 11); shape(c, ell(P[0][0] - 8, P[0][1] - 8, 40, 38), "#eef2fb", null); const e = schlauch(c, P, w, 11, o);
  if (fk > 0.1) for (let i = 0; i < 3; i++) { const u = (t * 0.9 + i / 3) % 1, X = e.x - 18 - u * 26, Y = e.y - 78 - u * 120; c.save(); c.globalAlpha = (1 - u) * fk; c.beginPath(); c.ellipse(X, Y, 34 + u * 46, 13 + u * 14, -0.12, 0, TAU); strich(c, 25, INK); strich(c, 14, "#ffe9bf"); c.restore(); }
}

/** Kamera: fährt beim Saugen etwas heran und zittert; tiefe = wie stark die Ebene mitgeht */
const kamera = (c, z, tiefe, fn) => { const s = 1 + 0.035 * tiefe * sanft(z.t, 1.9, 3.3) * (1 - sanft(z.t, 5.9, 6.9)), b = z.beben * 4 * tiefe; c.save(); c.translate(180 + Math.sin(z.t * 47) * b, 800 + Math.cos(z.t * 39) * b); c.scale(s, s); c.translate(-180, -800); fn(); c.restore(); };
function szene(c, t) {
  const z = zustand(t), b = ball(z), n = gegnerin(z);
  kamera(c, z, 0.35, () => { K.blit(c, K.layer("saugbert-himmel", LI, -60, RE, 300, himmel, 0.5)); mast(c, 455, z); mast(c, 1478, z); });
  kamera(c, z, 0.6, () => { tribuene(c, z); banner(c, z); ersteReihe(c, z); });
  kamera(c, z, 1, () => {
    bande(c, z); K.blit(c, K.layer("saugbert-dielen", LI, HZ, RE, VO + 20, dielen)); buehne(c, z); abdruck(c, z);
    // unter dem Rasen: Wollmäuse, Ente, Socke
    const auf = sanft(z.S, 0.5, 0.8); if (auf > 0.02) { for (const [x, y, w] of [[1784, 960, 68], [1702, 984, 42]]) { c.fillStyle = "rgba(28,8,44,.3)"; c.beginPath(); c.ellipse(x + 16, y + 6, w, 11, 0, 0, TAU); c.fill(); } const g = 1 - 0.4 * sanft(t, 4.6, 5.2); ente(c, 1782, 842 - Math.abs(Math.sin(t * 6)) * 5, 30); wollmaus(c, 1784, 908 - Math.abs(Math.sin(t * 6)) * 5, 58, t, { angst: g, wind: z.sog }); wollmaus(c, 1702, 950 - Math.abs(Math.sin(t * 6 + 1)) * 4, 36, t, { angst: g, wind: z.sog }); }
    rasenrest(c, z); schild(c, z); teppich(c, z); eckfahne(c, z);
    kegel(c, 455, 60, 330, 990, 330, 0.2); kegel(c, 1478, 60, 1790, 990, 290, 0.2);
    torSchatten(c, z); wind(c, z);
    // Schlagschatten von Gegnerin und Ball
    c.fillStyle = "rgba(6,20,50,.4)"; c.beginPath(); c.ellipse(n.x + 26 + n.sprung * 0.2, 950 - n.hub * 0.9, Math.max(30, 104 - n.sprung * 0.2), 17, -0.04, 0, TAU); c.fill();
    if (!b.im) { const h = clamp((930 - b.y) / 500, 0, 1); c.fillStyle = `rgba(6,20,50,${0.4 - h * 0.2})`; c.beginPath(); c.ellipse(b.x + 18 + h * 60, b.u ? mix(975, 860, b.u) : Math.max(b.y + 44, 972), 50 - h * 16, 11, 0, 0, TAU); c.fill(); }
    torHinten(c, z);
    const malBall = () => { if (b.u) { const li = [], re = []; for (let i = 0; i <= 34; i++) { const u = mix(Math.max(0.02, b.u - 0.62), b.u, i / 34), [x, y] = bez(SCHUSSBAHN, u), [x2, y2] = bez(SCHUSSBAHN, u + 0.01), l = Math.hypot(x2 - x, y2 - y) || 1, w = 34 * (i / 34) ** 1.2; li.push([x - (y2 - y) / l * w, y + (x2 - x) / l * w]); re.unshift([x + (y2 - y) / l * w, y - (x2 - x) / l * w]); } const f = poly(li.concat(re)); shape(c, f, linX(c, RUHE[0], b.x, [[0, "rgba(255,170,60,0)"], [0.35, "rgba(255,190,70,.75)"], [1, "#fff3b0"]]), null); }
      drawBall(c, "klassik", b.x, b.y, 54, b.a, 1, null, { t }); };
    if (b.im) malBall();
    torVorn(c, z);
    if (z.rand > 1900 && z.pust < 0.9) { // unter dem Rasen schläft jemand
      const h = 40 + Math.sin(t * 2.6) * 7 + (t > 1.6 && t < 3 ? Math.abs(Math.sin(t * 15)) * 14 : 0), X = 1600, Y = 968, k = q => { q.moveTo(X - 96, Y); q.bezierCurveTo(X - 52, Y, X - 58, Y - h, X, Y - h); q.bezierCurveTo(X + 58, Y - h, X + 52, Y, X + 96, Y); q.quadraticCurveTo(X, Y + 16, X - 96, Y); }; bodenschatten(c, [[X, Y - 6], [X + 60, Y - 18], [X + 150, Y - 8], [X + 60, Y + 8]], 0.22);
      shape(c, k, lin(c, Y - h, Y + 8, [[0, "#a8f7a0"], [0.45, "#4fd577"], [1, "#1f8a4c"]]), null); c.beginPath(); c.moveTo(X - 78, Y - 4); c.bezierCurveTo(X - 50, Y - 4, X - 56, Y - h, X, Y - h); c.bezierCurveTo(X + 56, Y - h, X + 50, Y - 4, X + 78, Y - 4); strich(c, 6, INK);
      if (z.sog < 0.3) for (let i = 0; i < 2; i++) { const u = (t * 0.42 + i * 0.5) % 1; wolke(c, X + 30 + u * 46, Y - h - 10 - u * 62, 7 + u * 9, 4, Math.sin(u * Math.PI) * (1 - z.sog * 3), "#cfd3ea"); }
    }
    for (const [x, y, s] of [[1270, 926, 27], [1462, 906, 32], [1510, 914, 20]]) wolke(c, x + WEG * (1 - z.S) + Math.sin(t * 6 + x) * 5, y, s * (0.8 + 0.2 * Math.sin(t * 5 + x)), 6, Math.max(sanft(t, 2.0, 2.3) * (1 - sanft(t, 4.6, 5.2)), z.pust));
    for (const [x, y, s] of [[1690, 640, 24], [1676, 985, 26]]) wolke(c, x + (1 - z.S) * 700 + Math.sin(t * 5 + x) * 6, y, s, 6, sanft(z.S, 0.4, 0.8));
    fliegend(c, z);
    saugbert(c, z);
    // der Rasen verschwindet im Maul: noch einmal über die Lippe, links vom Schlund abgeschnitten
    if (z.griff > 0.5) inside(c, q => { q.ellipse(DX + 2, DY, 19, 95, 0, Math.PI / 2, Math.PI * 1.5); q.lineTo(DX + 46, DY - 150); q.lineTo(DX + 46, DY + 175); q.closePath(); }, () => { teppich(c, z, true); wind(c, z); });
    // Gegnerin
    c.save(); c.translate(n.x, n.y + 1.4 * NR); c.rotate(n.rot); c.translate(0, -1.4 * NR);
    K.drawHead(c, "nala", 0, 0, NR, { dir: -1, look: Math.atan2(b.y - n.y, b.x - n.x) - n.rot, mood: n.mood, t }); kante(c, 0, 0, NR * 0.885, "rgba(170,230,255,.6)", -0.1, 0.8, 5); K.drawWornShoe(c, undefined, -13, NR * 1.18, NR * 0.38, -1, "#22d3ee", -0.12 * n.ritt, t); c.restore();
    if (!b.im) malBall();
    // Aufstoßen: Staubwolke und Ringe aus dem Maul
    const p = t - RUELPS; if (p > 0 && p < 1.1) { for (let i = 0; i < 9; i++) { const v = clamp(p * 1.5 - i * 0.03, 0, 1), w = -0.7 + (i * 0.618 % 1) * 1.4; wolke(c, DX + 30 + Math.cos(w) * (60 + 400 * v) * (0.6 + (i % 4) * 0.2), DY + Math.sin(w) * 330 * v - v * 40, (28 + (i % 3) * 14) * smooth(v * 5), 7, 1 - smooth((v - 0.55) / 0.45)); } }
    konfetti(c, z);
  });
  const v = c.createRadialGradient(920, 640, 620, 920, 640, 1420); v.addColorStop(0, "rgba(14,8,50,0)"); v.addColorStop(1, "rgba(14,8,50,.5)"); c.fillStyle = v; c.fillRect(LI, -60, RE - LI, 1160);
}

export default {
  name: "Saugbert", satz: "Frisst Krümel, Socken und Teppiche. Satt war er noch nie.",
  char: { skin: ROT, hair: GUMMI, acc: "#ff6a4d" },
  stil: {
    back(c) { alpha0 = c.globalAlpha; c.globalAlpha = 0; },                         // eigenes Gehäuse statt des runden Kopfs
    face: { eye: "shades", brow: "none", blush: false, mouth() {} },
    front(c, ch, x, y, r, dir, lw, o) { c.globalAlpha = alpha0; malen(c, x, y, r, dir, LAUNE[o.mood || (o.effort ? "angry" : "")] || LAUNE[""], o.t || 0); },
  },
  superName: "Tor, komm her", superSatz: "Saugt den Rasen ein, bis das andere Tor direkt vor ihm steht. Nach vier Sekunden ist er voll.", superFarbe: "#ff6a4d",
  szenen: [0.5, 2.75, 4.16], filmdauer: 9,
  superbild: {
    zeit: 4.16, arena: "stadion", chars: ["idee", "nala"],
    lage: t => ({ p: [{ x: 400, dir: 1, meter: tasten(t, [[1.6, 100], [5.8, 0], [6.4, 0], [9, 100]]) }, { x: 900, dir: -1, meter: 45 }], b: { x: 700, y: 500 } }),   // verdeckt, die Szene zeichnet alles selbst
    ganzvorn(c, s) { c.save(); c.translate(0, 720 - 1080 * BP); c.scale(BP, BP); c.lineJoin = c.lineCap = "round"; szene(c, s.t); c.restore(); },
  },
};
