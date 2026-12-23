// Winternacht vor der Burg: Rechts sitzt ein kleiner Drache mit Schnupfen, links das Fußballtor im Burgbogen. Jedes HA ist
// eine Atemwolke, aus der beim Niesen ein Ball wird (oben Eis, unten Feuer). Alles ist auf BREIT Einheiten Feldbreite
// gezeichnet und wächst mit W, damit auch das Vorschaubild (dort gilt eine andere Feldbreite) stimmt
import { back, bei, blit, box, clamp, COL, displayFont, drawBall, drawHead, ell, eo, FT, G, glow, INK, inside, layer, lin, linX, mix, poly, rng, shade, shape, smooth, star, streu, TAU, trn, W, bigText } from "../../zeichnen.js";

const BREIT = 1287, GRUND = 640;
const EIS = ["#e9fbff", "#7fe3ff", "#2f9be0"], FEUER = ["#fff0b8", "#ff9a3d", "#f0452b"], SCHNEE = "#eaf4ff";
const gruen = ["#7bebbd", "#2fc48d", "#168a68"], RED = "#e23b57";
const T = (k, o) => trn("modus.hatschi." + k, o);
const mass = c => { const k = W / BREIT; c.translate(0, G); c.scale(k, k); c.translate(0, -G); };
const imMass = (c, fn) => { c.save(); mass(c); c.lineJoin = c.lineCap = "round"; fn(c); c.restore(); };

// ---------- Hintergrund ----------
function himmel(b, R) {
  const w = R.x1 - R.x0;
  b.fillStyle = lin(b, Math.min(0, R.y0), FT, [[0, "#070f33"], [0.45, "#14307d"], [0.8, "#2f68c9"], [1, "#7fb4ee"]]); b.fillRect(R.x0, R.y0, w, FT - R.y0 + 4);
  const r = rng(41); for (let i = 0; i < 90; i++) { const x = r(R.x0, R.x1), y = r(R.y0, 210), q = r(0.8, 2.4); b.fillStyle = `rgba(255,255,255,${r(0.35, 0.95)})`; b.beginPath(); b.arc(x, y, q, 0, TAU); b.fill(); }
  nordlicht(b);
  // Mond hinter dem Drachen: Vor ihm steht der Kopf als klare Form
  glow(b, 905, 232, 330, "190,222,255", 0.75); b.fillStyle = "#f4f8ff"; b.beginPath(); b.arc(905, 232, 104, 0, TAU); b.fill();
  b.fillStyle = "rgba(150,185,235,.45)"; for (const [x, y, q] of [[872, 196, 22], [930, 178, 13], [868, 262, 14], [912, 288, 20], [838, 232, 9]]) { b.beginPath(); b.arc(x, y, q, 0, TAU); b.fill(); }
}
/** Vorhänge aus Licht: grob gerechnet und beim Aufkopieren weich gezogen */
function nordlicht(c, dx = 0) {
  c.save(); c.globalCompositeOperation = "lighter";
  blit(c, layer("hatschi-licht", -260, -330, BREIT + 260, 230, b => {
    for (const [y0, h, f, ph, rgb, k] of [[150, 200, 0.0052, 0.4, "63,224,176", 0.62], [70, 210, 0.0071, 2.2, "92,170,255", 0.4], [186, 130, 0.0086, 4.1, "170,110,255", 0.36], [-90, 220, 0.0045, 1.2, "63,224,176", 0.4]]) for (let x = -260; x < BREIT + 260; x += 5) {
      const y = y0 + Math.sin(x * f + ph) * 46 + Math.sin(x * f * 2.7) * 14, q = k * (0.6 + 0.4 * Math.sin(x * 0.013 + ph * 3)) * (0.86 + 0.14 * Math.sin(x * 0.17 + Math.sin(x * 0.03) * 3));
      if (q > 0.02) { b.fillStyle = lin(b, y - h, y, [[0, `rgba(${rgb},0)`], [0.78, `rgba(${rgb},${q})`], [1, `rgba(${rgb},0)`]]); b.fillRect(x, y - h, 5, h); }
    }
  }, 0.2), dx); c.restore();
}
function berge(b, R) {
  for (const [pts, col, hell, kante] of [
    [[[-120, 200], [90, 120], [260, 236], [420, 150], [560, 250], [700, 172], [840, 262], [1010, 150], [1190, 246], [1330, 160], [1500, 260]], "#4f7fd0", "#cfe2fb", "#28509f"],
    [[[-200, 280], [330, 232], [470, 290], [640, 236], [770, 300], [1120, 250], [1240, 214], [1420, 300]], "#386ac0", "#e6f1ff", "#1d3f88"],
  ]) {
    const P = [[R.x0 - 60, 300], ...pts, [R.x1 + 60, 300]];
    shape(b, q => { q.moveTo(R.x0 - 60, FT + 20); P.forEach(([x, y]) => q.lineTo(x, y)); q.lineTo(R.x1 + 60, FT + 20); }, col, kante, 4);
    // Schattenseite links (das Licht kommt vom Mond), Schneekappen mit gezacktem Rand
    for (const [i, [x, y]] of P.entries()) { const l = P[i - 1], r = P[i + 1]; if (!l || !r || y > l[1] || y > r[1]) continue; b.fillStyle = "rgba(20,44,120,.28)"; b.beginPath(); b.moveTo(x, y); b.lineTo(...l); b.lineTo(l[0], FT + 20); b.lineTo(x + 24, FT + 20); b.lineTo(x - 14, mix(y, FT, 0.5)); b.closePath(); b.fill();
      const k = 0.56, a = [mix(x, l[0], k), mix(y, l[1], k)], e = [mix(x, r[0], k), mix(y, r[1], k)]; shape(b, poly([[x, y], a, [mix(a[0], x, 0.45), a[1] - 10], [x - 6, mix(a[1], e[1], 0.5) + 8], [mix(e[0], x, 0.45), e[1] - 12], e]), hell, kante, 3); b.fillStyle = "rgba(70,112,200,.35)"; b.beginPath(); b.moveTo(x, y + 3); b.lineTo(a[0] + 4, a[1] - 2); b.lineTo(mix(a[0], x, 0.45), a[1] - 12); b.lineTo(x - 6, mix(a[1], e[1], 0.5) + 4); b.closePath(); b.fill(); }
  }
  const r = rng(8); for (let i = 0; i < 26; i++) { const x = R.x0 + (i + r(0.1, 0.9)) * (R.x1 - R.x0) / 26, h = r(34, 74); if (x > 590 && x < 800 && h > 52) continue; tanne(b, x, FT + r(0, 14), h); }
}
function tanne(b, x, y, h) {
  for (let i = 0; i < 3; i++) { const yy = y - h * i * 0.27, w = h * (0.34 - i * 0.075); shape(b, poly([[x - w, yy], [x, yy - h * 0.5], [x + w, yy]]), "#1f5a72", "#12305c", 3); b.fillStyle = "#dcebff"; b.beginPath(); b.moveTo(x - w * 0.5, yy - h * 0.25); b.lineTo(x, yy - h * 0.5); b.lineTo(x + w * 0.42, yy - h * 0.27); b.lineTo(x + w * 0.08, yy - h * 0.2); b.lineTo(x - w * 0.18, yy - h * 0.28); b.closePath(); b.fill(); }
}
function schneefeld(b, R) {
  const w = R.x1 - R.x0;
  b.fillStyle = lin(b, FT, R.y1, [[0, "#86aee9"], [0.28, "#a9c8f3"], [0.72, "#cfe1fb"], [1, "#a8c4ee"]]); b.fillRect(R.x0, FT, w, R.y1 - FT);
  // Wehen: lange weiche Rücken mit blauem Schatten
  const r = rng(23); for (let i = 0; i < 20; i++) { const u = i / 20, y = FT + 14 + u * u * 330, x = r(R.x0, R.x1), l = r(120, 260) * (0.6 + u), h = 5 + u * 12; b.fillStyle = `rgba(92,134,205,${0.32 - u * 0.1})`; b.beginPath(); b.ellipse(x, y + h * 0.7, l, h, 0, 0, TAU); b.fill(); b.fillStyle = `rgba(240,247,255,${0.5 + u * 0.2})`; b.beginPath(); b.ellipse(x - 10, y - 2, l * 0.94, h * 0.75, 0, 0, TAU); b.fill(); }
  // Schleifspur vom Wald bis zum Drachen, daneben die Tatzen
  const spur = u => [mix(735, 1090, u * u) + Math.sin(u * 5) * 40 * (1 - u), FT + 12 + u * u * 292, 0.2 + 0.8 * u * u];
  for (const [dw, col] of [[1, "rgba(80,120,196,.6)"], [0.62, "rgba(120,158,224,.9)"]]) { b.fillStyle = col; b.beginPath(); for (const d of [-1, 1]) for (let i = 0; i <= 24; i++) { const [x, y, k] = spur(d < 0 ? i / 24 : 1 - i / 24); b.lineTo(x + d * 40 * k * dw, y); } b.fill(); }
  for (let i = 3; i < 15; i++) { const [x, y, k] = spur(i / 15), d = i % 2 ? 1 : -1, X = x + d * 78 * k; b.fillStyle = "rgba(70,108,186,.75)"; b.beginPath(); b.ellipse(X, y, 17 * k, 8 * k, 0, 0, TAU); for (const q of [-1, 0, 1]) { b.moveTo(X + q * 13 * k + 6 * k, y + 10 * k); b.ellipse(X + q * 13 * k, y + 10 * k, 5.5 * k, 4 * k, 0, 0, TAU); } b.fill(); }
  // Fußstapfen des Torwarts und die Torlinie, in den Schnee gestampft
  for (let i = 0; i < 15; i++) { b.fillStyle = "rgba(86,124,198,.42)"; b.beginPath(); b.ellipse(170 + i * 23 + (i * 37 % 11), 655 + (i % 2) * 12 + (i * 13 % 7), 11, 5, 0.1, 0, TAU); b.fill(); }
  b.strokeStyle = "rgba(60,104,190,.55)"; b.lineWidth = 5; b.beginPath(); b.moveTo(128, 596); b.lineTo(104, 690); b.moveTo(128, 596); b.lineTo(420, 596); b.lineTo(452, 690); b.stroke();
  const s = rng(5); for (let i = 0; i < 70; i++) { b.fillStyle = "rgba(255,255,255,.95)"; b.beginPath(); b.arc(s(R.x0, R.x1), s(400, R.y1), s(1, 2.4), 0, TAU); b.fill(); }
}
/** Mauerwerk im Verband auf einer Form */
function steine(b, pfad, x0, y0, x1, y1, h, seed) {
  inside(b, pfad, () => { const r = rng(seed); for (let j = 0, y = y0; y < y1; y += h, j++) for (let x = x0 - (j % 2) * h; x < x1; x += h * 2) { const q = r(); if (q < 0.3) { b.fillStyle = q < 0.14 ? "rgba(190,186,240,.2)" : "rgba(28,24,84,.22)"; b.fillRect(x + 1, y + 1, h * 2 - 2, h - 2); } b.strokeStyle = "rgba(34,30,92,.5)"; b.lineWidth = 2.5; b.strokeRect(x, y, h * 2, h); } });
}
/** Schneekappe auf einer Kante: oben rund, unten mit Zungen */
const kappe = (b, x, y, w, h = 13, lw = 4) => shape(b, q => { q.moveTo(x - 5, y + 4); q.quadraticCurveTo(x - 4, y - h, x + w * 0.3, y - h); q.lineTo(x + w * 0.72, y - h * 1.1); q.quadraticCurveTo(x + w + 5, y - h, x + w + 5, y + 4); const n = Math.max(2, Math.round(w / 17)), d = (w + 10) / n; for (let i = 0; i < n; i++) { const X = x + w + 5 - i * d; q.quadraticCurveTo(X - d / 2, y + (i % 2 ? 17 : 8), X - d, y + 4); } q.closePath(); }, SCHNEE, INK, lw);
const STEIN = [[0, "#a29cdc"], [1, "#5d57a0"]];
function zinne(b, x, y, w, h) { const p = box(x, y - h, w, h + 8, 3); shape(b, p, lin(b, y - h, y, [[0, "#aaa4e2"], [1, "#8982c6"]]), INK, 4.5); kappe(b, x, y - h, w, 11); }
function turm(b, x, y, w, h, dach, seed) {
  const p = box(x, y, w, h, 2); shape(b, p, linX(b, x, x + w, [[0, "#5a549c"], [0.6, "#8780c6"], [1, "#a8a2e0"]]), INK, 5); steine(b, p, x, y, x + w, y + h, 16, seed);
  shape(b, box(x - 9, y - 4, w + 18, 18, 4), "#8780c6", INK, 4.5);
  const m = x + w / 2; shape(b, poly([[x - 18, y], [m, y - dach], [x + w + 18, y]]), linX(b, x - 18, x + w + 18, [[0, "#a32447"], [0.55, RED], [1, "#ff6f7d"]]), INK, 5);
  shape(b, q => { q.moveTo(m, y - dach); q.lineTo(m + w * 0.33, y - dach * 0.47); q.quadraticCurveTo(m + w * 0.2, y - dach * 0.36, m + w * 0.1, y - dach * 0.5); q.quadraticCurveTo(m, y - dach * 0.3, m - w * 0.12, y - dach * 0.48); q.quadraticCurveTo(m - w * 0.24, y - dach * 0.34, m - w * 0.34, y - dach * 0.46); q.closePath(); }, SCHNEE, INK, 4);
}
function fenster(b, x, y, w, h) { glow(b, x, y, w * 3, "255,190,90", 0.55); const p = q => { q.moveTo(x - w / 2, y + h / 2); q.lineTo(x - w / 2, y - h * 0.15); q.arc(x, y - h * 0.15, w / 2, Math.PI, 0); q.lineTo(x + w / 2, y + h / 2); q.closePath(); }; shape(b, p, lin(b, y - h / 2, y + h / 2, [[0, "#fff0ae"], [1, "#ffb347"]]), INK, 4); b.strokeStyle = INK; b.lineWidth = 3; b.beginPath(); b.moveTo(x, y - h * 0.5); b.lineTo(x, y + h / 2); b.moveTo(x - w / 2, y); b.lineTo(x + w / 2, y); b.stroke(); }

// Torhaus: Bogen um das Fußballtor. TOR: vorderer Pfosten steht auf der Torlinie der Physik
const TOR = { x: 112, hin: 4, y: 434, dx: 16, dy: -44 }, BOGEN = q => { q.moveTo(-34, 660); q.lineTo(-34, 470); q.arc(59, 470, 93, Math.PI, 0); q.lineTo(152, 646); q.closePath(); };
function burgHinten(b) {
  turm(b, 62, 158, 104, 230, 116, 3); fenster(b, 114, 214, 24, 40);
  const p = box(150, 262, 120, 110, 2); shape(b, p, "#756eb6", INK, 5); steine(b, p, 150, 262, 270, 372, 16, 9); kappe(b, 146, 262, 128, 16, 5); fenster(b, 196, 312, 20, 32);
  turm(b, 262, 232, 66, 130, 92, 4); fenster(b, 295, 278, 18, 32);
}
function wehrgang(b) {
  const m = box(226, 352, 262, 168, 2); shape(b, m, lin(b, 352, 520, STEIN), INK, 5); steine(b, m, 226, 352, 488, 520, 21, 12);
  for (const x of [276, 366, 456]) { b.fillStyle = "#1c1a4e"; b.beginPath(); box(x - 4, 408, 9, 38, 4)(b); b.fill(); }
}
function torhaus(b) {
  b.fillStyle = "rgba(52,88,168,.5)"; b.beginPath(); b.ellipse(360, 520, 190, 18, 0, 0, TAU); b.ellipse(140, 646, 190, 16, 0, 0, TAU); b.fill();
  shape(b, q => { q.moveTo(222, 524); q.quadraticCurveTo(270, 492, 330, 510); q.quadraticCurveTo(400, 490, 446, 508); q.quadraticCurveTo(500, 500, 512, 528); q.closePath(); }, "#c4d9f8", "#5d86d0", 3);
  // Zinnen des Wehrgangs
  for (const x of [252, 340, 428]) zinne(b, x, 356, 36, 30);
  shape(b, poly([[196, 344], [230, 352], [230, 612], [196, 652]]), lin(b, 344, 640, [[0, "#4b4590"], [1, "#322d6c"]]), INK, 5);
  const front = q => { q.rect(-90, 344, 286, 310); }; shape(b, front, lin(b, 344, 650, STEIN), INK, 5.5); steine(b, front, -90, 344, 196, 654, 25, 31);
  // Bogen: innen warmes Fackellicht
  shape(b, BOGEN, lin(b, 377, 650, [[0, "#3b1c44"], [0.45, "#a8443c"], [1, "#ffb45a"]]), INK, 5);
  inside(b, BOGEN, () => { glow(b, 40, 560, 170, "255,214,120", 0.95); b.fillStyle = "rgba(70,24,50,.32)"; for (let y = 470; y < 640; y += 26) b.fillRect(-34, y, 200, 3); b.fillStyle = "#e9c08a"; b.beginPath(); b.moveTo(-40, 660); b.lineTo(-40, 606); b.lineTo(160, 594); b.lineTo(160, 660); b.fill(); });
  b.save(); b.lineCap = "butt"; b.lineWidth = 17; b.strokeStyle = "#b9b4ec"; b.beginPath(); b.moveTo(160, 652); b.lineTo(160, 470); b.arc(59, 470, 101, 0, Math.PI, true); b.stroke(); b.strokeStyle = "rgba(34,30,92,.75)"; b.lineWidth = 3; for (let i = 0; i <= 8; i++) { const a = -Math.PI * i / 8; b.beginPath(); b.moveTo(59 + Math.cos(a) * 93, 470 + Math.sin(a) * 93); b.lineTo(59 + Math.cos(a) * 110, 470 + Math.sin(a) * 110); b.stroke(); } for (let y = 500; y < 640; y += 30) { b.beginPath(); b.moveTo(152, y); b.lineTo(168, y); b.stroke(); }
  b.lineWidth = 4.5; b.strokeStyle = INK; b.beginPath(); b.moveTo(152, 652); b.lineTo(169, 652); b.lineTo(169, 470); b.arc(59, 470, 110, 0, Math.PI, true); b.stroke(); b.restore();
  for (const x of [-44, 56, 156]) zinne(b, x, 348, 40, 34);
  // Torrahmen hinten und das Netz an Dach und Rückseite
  const { x, hin, y, dx, dy } = TOR; b.save(); b.beginPath(); BOGEN(b); b.clip(); netz(b, [[x, y], [x + dx, y + dy], [hin + dx, y + dy], [hin, y]], 0.5); netz(b, [[x + dx, y + dy], [hin + dx, y + dy], [hin + dx, GRUND + dy], [x + dx, GRUND + dy]], 0.45); stange(b, [[x + dx, GRUND + dy], [x + dx, y + dy], [hin - 40, y + dy]], 9); stange(b, [[x, y], [x + dx, y + dy]], 9); b.restore();
  b.fillStyle = "rgba(255,176,86,.28)"; b.beginPath(); b.moveTo(108, 652); b.lineTo(150, 600); b.lineTo(330, 640); b.lineTo(250, 700); b.lineTo(80, 700); b.fill();
}
/** Netz über einem Viereck; beule(u, v) verschiebt */
function netz(c, [A, B, C, D], a, beule = null) {
  c.strokeStyle = `rgba(255,255,255,${a})`; c.lineWidth = 2; const n = 7, p = (u, v) => { const x = mix(mix(A[0], B[0], u), mix(D[0], C[0], u), v), y = mix(mix(A[1], B[1], u), mix(D[1], C[1], u), v); return [x + (beule ? beule(u, y) : 0), y]; };
  for (const d of [1, -1]) { c.beginPath(); for (let k = -n; k <= n * 2; k++) { let an = false; for (let i = 0; i <= 10; i++) { const v = i / 10, u = (k + d * v * n * 1.3) / n; if (u < 0 || u > 1) { an = false; continue; } const q = p(u, v); if (an) c.lineTo(...q); else { c.moveTo(...q); an = true; } } } c.stroke(); }
}
/** Rohr mit rot-gelben Ringen */
function stange(c, pts, w) {
  const zug = () => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); };
  c.save(); c.lineCap = "round"; zug(); c.lineWidth = w + 8; c.strokeStyle = INK; c.stroke(); c.lineWidth = w; c.strokeStyle = "#ffd23f"; c.stroke(); c.lineCap = "butt"; c.setLineDash([w * 1.5, w * 1.5]); c.strokeStyle = RED; c.stroke(); c.setLineDash([]); c.lineCap = "round"; c.lineWidth = w * 0.22; c.strokeStyle = "rgba(255,255,255,.75)"; c.translate(-w * 0.2, -w * 0.2); zug(); c.stroke(); c.restore();
}

// ---------- Haltung des Drachen aus dem Spielstand ----------
const luft = k => 1 - 0.52 ** k;   // so weit hat er nach k-mal HA eingeatmet
/** { ein Luft geholt, los nach vorn geschnellt, art Gesicht, … } aus z; ohne Bewegung (ruhig) stehen die Haltungen still */
function haltung(z, t, ruhig) {
  const P = { ein: 0, los: 0, art: "matt", stufe: z.t > 30 ? 2 : z.t > 15 ? 1 : 0, gross: z.gross, nase: z.nase, treff: z.nase < 0.9 && z.voll, tuch: 0, schlaf: 0, rueck: 0, atem: ruhig ? 0 : Math.sin(t * 2.2), zitter: 0 };
  const stoss = z.schuss < 0.05 ? z.schuss / 0.05 : Math.exp(-(z.schuss - 0.05) * (z.ph === 2 ? 3 : 6));
  if (z.ph === 1) { const k = ruhig ? 1 : smooth(z.pt / (z.pd * 0.55)); P.ein = mix(luft(z.k - 1) * 0.92, luft(z.k), k) * (ruhig ? 1 : 1 - 0.08 * smooth((z.pt / z.pd - 0.55) / 0.45)); P.art = "holt"; P.zitter = z.k > 1 ? luft(z.k) : 0; }
  else if (z.ph === 2) { const vor = smooth(z.pt / 0.11), offen = z.baelle.some(b => b.ph === 0); P.ein = luft(z.n) * (1 - vor); P.los = vor * Math.max(offen || z.pt < 0.12 ? 0.34 : 0, stoss); P.art = "niest"; }
  else if (z.ph === 3) { const k = smooth(z.pt / 0.6); P.ein = luft(z.n) * (1 - k); P.zitter = 1 - k; P.art = z.pt < 0.45 ? "holt" : "erleichtert"; }
  else if (z.ph === 4) { P.art = z.pt > 0.7 ? "schlaf" : "scham"; P.tuch = smooth(z.pt / 0.5); P.schlaf = smooth((z.pt - 0.5) / 0.6); }
  else { P.los = z.schuss < 2 ? stoss : 0; P.art = z.w && z.schuss < 0.25 ? "niest" : z.schuss < 1.2 ? "scham" : "matt"; }
  if (P.treff && z.ph !== 2) P.art = "getroffen";
  if (z.nase < 0.6) P.rueck = (z.voll ? 0.34 : 0.12) * Math.sin(Math.min(1, z.nase / 0.6) * Math.PI) * (ruhig ? 0 : 1);
  if (ruhig) { P.zitter = 0; P.los = P.los > 0.3 ? 1 : 0; }
  P.gr = P.gross && z.ph < 3 ? 1 + 0.07 * P.ein : 1; P.dick = P.gross * 0.16 * P.ein;   // vor dem Riesennieser bläst er sich auf wie ein Ballon
  return P;
}
const RUHE = { t: 0, ph: 0, pt: 0, k: 0, n: 0, w: 0, schuss: 9, nase: 9, gross: 0, voll: 0, baelle: [] };

// ---------- Drache ----------
const FUSS = [1090, 640], HALS = [-6, -196], KS = 0.9;
/** Schlauch entlang einer Kurve, der von w0 auf w1 dünner wird */
const schlauch = ([a, b, d, e], w0, w1) => q => { const L = [], M = []; for (let i = 0; i <= 12; i++) { const u = i / 12, v = 1 - u, f = k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * d[k] + u * u * u * e[k], g = k => v * v * (b[k] - a[k]) + 2 * v * u * (d[k] - b[k]) + u * u * (e[k] - d[k]), l = Math.hypot(g(0), g(1)) || 1, w = mix(w0, w1, u); L.push([f(0) - g(1) / l * w, f(1) + g(0) / l * w]); M.unshift([f(0) + g(1) / l * w, f(1) - g(0) / l * w]); } [...L, ...M].forEach((p, i) => (i ? q.lineTo(...p) : q.moveTo(...p))); q.closePath(); };
/** Mehrere Teile als eine einzige Form: erst alle Konturen, dann alle Flächen */
function einsatz(c, teile, farbe, lw) { c.lineWidth = lw * 2; c.strokeStyle = INK; for (const p of teile) { c.beginPath(); p(c); c.stroke(); } c.fillStyle = farbe; for (const p of teile) { c.beginPath(); p(c); c.fill(); } }
const kopfDreh = P => 0.6 * P.ein - 0.5 * P.los - 0.2 * P.schlaf + P.rueck + P.atem * (0.012 + 0.03 * P.schlaf);
/** Der Körper kippt als Scherung: Die Füße bleiben am Boden, die Brust geht zurück oder schnellt vor */
const lehne = P => 0.2 * P.ein - 0.38 * P.los;
const streck = P => [(1 + 0.12 * P.ein + P.dick + 0.04 * P.los) * P.gr, (1 + 0.06 * P.ein - 0.12 * P.los - 0.07 * P.schlaf + P.atem * (0.008 + 0.012 * P.schlaf)) * P.gr];
const halsOrt = P => { const [sx, sy] = streck(P); return [FUSS[0] + HALS[0] * sx - HALS[1] * sy * lehne(P), FUSS[1] + HALS[1] * sy]; };
const kopfOrt = P => { const [x, y] = halsOrt(P); return [x + 14 * P.ein - 30 * P.los, y + 12 * P.ein + 10 * P.los]; };
/** Punkt am Kopf (x, y im Kopfmaß) -> Welt */
function amKopf(P, x, y) { const a = kopfDreh(P), k = KS * P.gr, [X, Y] = kopfOrt(P); return [X + (x * Math.cos(a) - y * Math.sin(a)) * k, Y + (x * Math.sin(a) + y * Math.cos(a)) * k]; }

function drache(c, P, t, s) {
  const zit = P.zitter ? Math.sin(t * 34) * 2.2 * P.zitter : 0, [sx, sy] = streck(P), lag = s.calm ? P.los : P.lag ?? P.los;
  c.fillStyle = "rgba(38,66,140,.42)"; c.beginPath(); c.ellipse(FUSS[0] + 8 - P.los * 30, 646, 196, 20, 0, 0, TAU); c.fill();
  c.save(); c.translate(zit, 0); c.save(); c.translate(...FUSS);
  // Schwanz und Flügel hinter dem Körper
  const schw = [[70, -22], [150, 26], [205, -36 - 20 * P.ein], [150 - 20 * lag, -104 - 26 * P.ein]];
  shape(c, q => { const [x, y] = schw[3]; q.moveTo(x + 14, y + 16); q.quadraticCurveTo(x + 34, y - 26, x - 4, y - 48); q.quadraticCurveTo(x - 44, y - 26, x - 16, y + 10); q.closePath(); }, "#ff8f3d", INK, 6);
  einsatz(c, [schlauch(schw, 40, 13)], lin(c, -130, 20, [[0, gruen[1]], [1, gruen[2]]]), 6);
  c.transform(sx, 0, -lehne(P) * sy, sy, 0, 0);
  fluegel(c, 52, -138, -0.45 - 0.5 * P.ein + 0.9 * lag, 0.78, "#d9682a");
  const brust = -26 * P.ein, vorderkante = q => { q.moveTo(-92, 0); q.bezierCurveTo(-136 + brust, -40, -126 + brust * 1.5, -126, -70 + brust * 0.6, -178); };
  const korper = q => { vorderkante(q); q.bezierCurveTo(-36, -212, 44, -212, 76, -176); q.bezierCurveTo(128, -118, 142, -40, 110, 0); q.closePath(); };
  const hals = q => { q.ellipse(HALS[0], HALS[1] + 6, 60, 56, 0, 0, TAU); };
  einsatz(c, [korper, hals], lin(c, -230, 0, [[0, gruen[1]], [0.45, gruen[1]], [1, gruen[2]]]), 6);
  // Schatten rechts, Bauch entlang derselben Außenkante wie der Körper (spart das Beschneiden)
  c.fillStyle = "rgba(10,70,70,.2)"; c.beginPath(); c.moveTo(76, -176); c.bezierCurveTo(128, -118, 142, -40, 110, 0); c.lineTo(62, 0); c.bezierCurveTo(96, -60, 88, -130, 60, -188); c.fill();
  const rechts = q => { q.lineTo(-56 + brust * 0.6, -186); q.bezierCurveTo(-14, -190, 18, -160, 22, -112); q.bezierCurveTo(28, -50, 16, -10, 0, 0); };
  c.fillStyle = "#ffe9b0"; c.beginPath(); vorderkante(c); rechts(c); c.fill();
  c.beginPath(); rechts(c); c.strokeStyle = "#c98f4a"; c.lineWidth = 4; c.stroke();
  c.strokeStyle = "rgba(214,150,76,.7)"; c.lineWidth = 5; c.beginPath(); for (const [y, l, m] of [[-24, -101, 8], [-58, -112, 13], [-92, -111, 17], [-126, -100, 14], [-158, -82, 2]]) { const e = l + brust * 1.12 * Math.sin(-y / 190 * Math.PI); c.moveTo(e, y - 4); c.quadraticCurveTo((e + m) / 2, y + 13, m, y - 7); } c.stroke();
  fluegel(c, 78, -146, -0.2 - 0.55 * P.ein + 1.1 * lag, 1, "#ff9a3d");
  arm(c, P, t, s);
  c.restore();
  kopf(c, P, t, s);
  schal(c, P, lag, t, s);
  c.restore();
  for (const [x, y, k] of [[FUSS[0] + 66, 631, 0.94], [FUSS[0] - 62, 630, 1.06]]) tatze(c, x - P.los * 8, y, k);
}
function fluegel(c, x, y, rot, k, col) { bei(c, x, y, rot, k, () => { shape(c, q => { q.moveTo(-8, 14); q.bezierCurveTo(4, -40, 40, -92, 104, -118); q.quadraticCurveTo(98, -92, 122, -74); q.quadraticCurveTo(98, -62, 102, -34); q.quadraticCurveTo(74, -38, 62, -6); q.quadraticCurveTo(36, -14, 16, 24); q.closePath(); }, col, INK, 6); c.strokeStyle = shade("#c9571f", -0.1); c.lineWidth = 4; c.beginPath(); c.moveTo(8, 4); c.quadraticCurveTo(44, -58, 94, -104); c.moveTo(20, -4); c.quadraticCurveTo(60, -48, 104, -70); c.stroke(); }); }
function tatze(c, x, y, k) { shape(c, q => { q.moveTo(x + 56 * k, y + 14); q.bezierCurveTo(x + 66 * k, y - 34 * k, x - 10, y - 44 * k, x - 48 * k, y - 18 * k); q.bezierCurveTo(x - 80 * k, y - 4, x - 70 * k, y + 16, x - 48 * k, y + 16); q.closePath(); }, lin(c, y - 40, y + 14, [[0, "#4fd8a4"], [1, gruen[2]]]), INK, 6); for (const d of [0, 1, 2]) shape(c, ell(x - 58 * k + d * 24 * k, y + 9, 9 * k, 8 * k), "#fff8e4", INK, 4); }
/** Nahe Pfote: hängt matt, geht beim Einatmen hoch, fliegt beim Niesen nach hinten, hält am Ende das Taschentuch */
function arm(c, P, t, s) {
  const S = [22, -128], mk = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
  let h = mk(mk([-66, -74], [-148, -150], P.ein), [40, -62], P.los); h = mk(h, [-112, -112], P.tuch); if (P.art === "erleichtert") h = [-126, -158];
  if (P.tuch > 0.2) bei(c, h[0] - 22, h[1] + 26, 0.12 + (s.calm ? 0 : Math.sin(t * 2.4) * 0.04), smooth(P.tuch * 1.4 - 0.3), () => { shape(c, q => { q.moveTo(-34, -30); q.quadraticCurveTo(-10, -44, 12, -34); q.lineTo(40, -26); q.quadraticCurveTo(32, 4, 42, 34); q.quadraticCurveTo(14, 26, 4, 46); q.quadraticCurveTo(-14, 28, -40, 38); q.quadraticCurveTo(-28, 2, -34, -30); q.closePath(); }, "#fff", INK, 5.5); c.strokeStyle = "#7fb8ff"; c.lineWidth = 5; c.beginPath(); c.moveTo(-24, 24); c.quadraticCurveTo(2, 14, 28, 20); c.moveTo(-22, -16); c.quadraticCurveTo(4, -24, 28, -14); c.stroke(); });
  const e = [mix(S[0], h[0], 0.5) - 6, mix(S[1], h[1], 0.5) + 30], zug = () => { c.beginPath(); c.moveTo(...S); c.quadraticCurveTo(...e, ...h); };
  zug(); c.lineWidth = 42; c.strokeStyle = INK; c.stroke(); shape(c, ell(h[0], h[1], 20), "#3ad19a", INK, 6);
  c.fillStyle = gruen[1]; c.beginPath(); c.arc(S[0] + 8, S[1] - 2, 25, 0, TAU); c.fill(); zug(); c.lineWidth = 30; c.strokeStyle = "#3ad19a"; c.stroke();
}
function schal(c, P, lag, t, s) {
  const x = 0, y = 6, w = s.calm ? 0 : Math.sin(t * 2.6) * 5; c.save(); c.translate(...halsOrt(P)); c.rotate(lehne(P) * 0.9); c.scale(P.gr, P.gr);
  // loses Ende: fliegt beim Niesen verzögert nach hinten hoch
  const a = 1.25 - 1.45 * lag + 0.25 * P.ein; bei(c, x + 46, y + 6, a, 1, () => { const p = q => { q.moveTo(-4, -20); q.bezierCurveTo(34, -26, 66, -10 + w, 112, -20 + w * 2); q.lineTo(116, 20 + w * 2); q.bezierCurveTo(70, 26 + w, 34, 14, -4, 20); q.closePath(); }; shape(c, p, "#c42a48", INK, 6); c.lineCap = "butt"; c.strokeStyle = "#fff"; c.lineWidth = 12; for (const [X, o, u] of [[58, -13, 18], [86, -14, 18]]) { c.beginPath(); c.moveTo(X, o + w * X / 60); c.lineTo(X, u + w * X / 60); c.stroke(); } c.lineCap = "round"; c.strokeStyle = INK; c.lineWidth = 4; for (const d of [-10, 2, 13]) { c.beginPath(); c.moveTo(114, d + w * 2); c.lineTo(126, d + w * 2 + 2); c.stroke(); } });
  const zug = () => { c.beginPath(); c.moveTo(x - 66, y - 8); c.bezierCurveTo(x - 40, y + 30, x + 40, y + 32, x + 66, y - 10); };
  zug(); c.lineWidth = 56; c.strokeStyle = INK; c.stroke(); zug(); c.lineWidth = 44; c.strokeStyle = RED; c.stroke();
  c.strokeStyle = "#fff"; c.lineWidth = 11; c.lineCap = "butt"; for (const u of [-46, -16, 16, 46]) { const yy = y + 21 - Math.abs(u) * Math.abs(u) * 0.0095; c.beginPath(); c.moveTo(x + u - u * 0.12, yy - 21); c.lineTo(x + u + u * 0.12, yy + 21); c.stroke(); } c.lineCap = "round";
  zug(); c.save(); c.translate(0, -14); c.lineWidth = 7; c.strokeStyle = "rgba(255,255,255,.22)"; c.stroke(); c.restore(); c.restore();
}
function kopf(c, P, t, s) {
  const { ein, los, art } = P, auf = clamp(0.1 + 0.5 * ein + 1.0 * los - (0.05 * P.schlaf), 0, 1), bk = clamp(ein * 1.1 - los * 0.5, 0, 1.1);
  c.save(); c.translate(...kopfOrt(P)); c.rotate(kopfDreh(P)); c.scale(KS * P.gr, KS * P.gr);
  // Hörner, Kamm und Ohr hinter der Kopfform
  const ohr = -0.25 + 0.75 * (P.lag ?? los) - 0.35 * ein;
  for (const [x, y, k, r] of [[-34, -236, 0.86, -0.18], [26, -222, 1, 0.12]]) bei(c, x, y, r, k, () => { shape(c, q => { q.moveTo(-22, 14); q.bezierCurveTo(-22, -26, -2, -56, 34, -66); q.bezierCurveTo(26, -36, 28, -12, 22, 14); q.closePath(); }, "#ffe9b0", INK, 6.5); c.strokeStyle = "#d8a75c"; c.lineWidth = 4; c.beginPath(); c.moveTo(-14, -10); c.quadraticCurveTo(2, -4, 20, -12); c.moveTo(-6, -30); c.quadraticCurveTo(6, -24, 20, -32); c.stroke(); });
  bei(c, 62, -146, ohr * 0.5, 1, () => shape(c, q => { q.moveTo(-6, -60); q.quadraticCurveTo(38, -68, 42, -32); q.quadraticCurveTo(60, -22, 42, 8); q.quadraticCurveTo(58, 26, 30, 50); q.lineTo(-2, 56); q.closePath(); }, "#ff8f3d", INK, 6));
  const K = [-80, -74], oben = q => { q.moveTo(58, -24); q.bezierCurveTo(104, -90, 94, -208, 8, -238); q.bezierCurveTo(-58, -260, -122, -238, -150, -190); q.bezierCurveTo(-184, -186, -206, -182, -224, -170); q.bezierCurveTo(-266, -146, -264, -88, -234, -74); q.bezierCurveTo(-190, -60, -130, -62, -84, -74); q.bezierCurveTo(-64, -60, -62, -26, -56, 26); q.lineTo(56, 30); q.closePath(); };
  const wange = ell(-54, -92, 36 + 26 * bk, 34 + 24 * bk), kiefer = q => { const a = -0.62 * auf, d = ([x, y]) => { const X = x - K[0], Y = y - K[1]; return [K[0] + X * Math.cos(a) - Y * Math.sin(a), K[1] + X * Math.sin(a) + Y * Math.cos(a)]; }, f = p => p.flatMap(d); q.moveTo(...d([-62, -92])); q.bezierCurveTo(...f([[-110, -70], [-168, -66], [-212, -70]])); q.bezierCurveTo(...f([[-236, -46], [-200, -14], [-146, -10]])); q.bezierCurveTo(...f([[-100, -4], [-62, -8], [-26, -26]])); q.closePath(); };
  const haut = lin(c, -250, 10, [[0, gruen[0]], [0.4, gruen[1]], [1, "#1fa67b"]]);
  einsatz(c, [kiefer, oben, wange], haut, 6.5);
  // Rachen: weich, rund, kein Schlund zum Fürchten
  if (auf > 0.12) {
    const a = -0.62 * auf, X = -212 - K[0], Y = -70 - K[1], sp = [K[0] + X * Math.cos(a) - Y * Math.sin(a), K[1] + X * Math.sin(a) + Y * Math.cos(a)];
    const mund = q => { q.moveTo(-84, -78); q.bezierCurveTo(-130, -66, -190, -64, -230, -76); q.quadraticCurveTo(-246, mix(-76, sp[1], 0.5), sp[0] + 6, sp[1] + 6); q.quadraticCurveTo(mix(sp[0], K[0], 0.5), mix(sp[1], K[1], 0.5) + 22, -84, -78); q.closePath(); };
    shape(c, mund, "#7d1f3f", INK, 5); inside(c, mund, () => { if (los > 0.05) glow(c, -130, -50, 90, "255,190,80", 0.9 * los); shape(c, ell(mix(sp[0], K[0], 0.42), mix(sp[1], K[1], 0.42) + 16, 46, 20, a - 0.1), "#ff8fa3", "#b8425f", 4); c.fillStyle = "#fffdf2"; for (const x of [-212, -186]) { c.beginPath(); box(x - 9, -84, 18, 26, 8)(c); c.fill(); } });
  } else { c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(-228, -74); c.bezierCurveTo(-190, -60, -130, -62, -84, -74); if (art === "matt" || art === "scham") c.quadraticCurveTo(-66, -70, -58, -54); else c.quadraticCurveTo(-70, -80, -66, -92); c.stroke(); }
  // Glanz, Schuppen, Wangenröte
  c.fillStyle = "rgba(255,255,255,.34)"; c.beginPath(); c.ellipse(-26, -214, 44, 13, -0.12, 0, TAU); c.fill(); c.beginPath(); c.ellipse(-206, -166, 20, 7, -0.3, 0, TAU); c.fill();
  c.fillStyle = "rgba(14,110,86,.4)"; for (const [x, y, r] of [[48, -150, 11], [62, -118, 8], [40, -96, 9]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  c.fillStyle = "rgba(255,142,150,.8)"; c.beginPath(); c.ellipse(-52, -104, 26 + 14 * bk, 15 + 9 * bk, 0, 0, TAU); c.fill();
  augen(c, P, t, s);
  nase(c, P, t, s);
  c.restore();
}
function augen(c, P, t, s) {
  const { art, ein } = P, A = [[-138, -184, 0.8], [-78, -176, 1]];
  for (const [i, [x, y, k]] of A.entries()) bei(c, x, y, 0, k, () => {
    if (art === "niest" || (art === "getroffen" && i === 1)) { c.strokeStyle = INK; c.lineWidth = 11; c.beginPath(); const d = i ? 1 : -1; c.moveTo(22 * d, -22); c.lineTo(-18 * d, 2); c.lineTo(22 * d, 22); c.stroke(); return; }
    const zu = !s.calm && art === "matt" && Math.sin(t * 1.1) > 0.985;
    if (art === "schlaf" || zu) { c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); c.arc(0, -8, 26, 0.35, Math.PI - 0.35); c.stroke(); return; }
    const p = ell(0, 0, 32, 37); shape(c, p, "#fff", INK, 6);
    const holt = art === "holt", px = holt ? -13 : art === "scham" ? 9 : art === "getroffen" ? -14 : -14, py = holt ? 10 : art === "scham" ? 15 : art === "getroffen" ? 13 : 8, gr = holt ? 11 + 3 * (1 - ein) : 15;
    c.fillStyle = INK; c.beginPath(); c.ellipse(px, py, gr, gr * 1.2, 0, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(px - gr * 0.3, py - gr * 0.5, gr * 0.36, 0, TAU); c.arc(px + gr * 0.4, py + gr * 0.4, gr * 0.18, 0, TAU); c.fill();
    // Tränensee unten und Lid oben als Abschnitte der Augenform
    c.fillStyle = "rgba(127,227,255,.75)"; c.beginPath(); c.ellipse(0, 0, 32, 37, 0, 0.75, Math.PI - 0.75); c.fill();
    const lid = art === "matt" ? 0.4 : art === "scham" ? 0.24 : art === "erleichtert" ? 0.5 : 0, w = Math.asin(1 - 2 * lid), sl = i ? 0.26 : -0.26;   // schräge Lider: müde statt grimmig
    if (lid) { c.beginPath(); c.ellipse(0, 0, 32, 37, 0, Math.PI + w + sl, TAU - w + sl); c.closePath(); c.fillStyle = "#29b07f"; c.fill(); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); }
    shape(c, p, null, INK, 6);
  });
  // Brauen: hoch und schräg beim Luftholen, besorgt danach
  const hoch = art === "holt" ? 2 + 6 * ein : 0, sch = art === "niest" ? 0.35 : art === "scham" || art === "holt" || art === "getroffen" || art === "matt" ? -0.34 : -0.12;
  for (const [i, [x, y, k]] of A.entries()) bei(c, x, y - 46 * k - hoch + (art === "niest" ? 14 : 0), (i ? -1 : 1) * sch, k, () => { c.strokeStyle = "#0c5c48"; c.lineWidth = 12; c.beginPath(); c.moveTo(-22, 0); c.quadraticCurveTo(0, -8, 22, 0); c.stroke(); });
  // Tränen
  if (art === "holt" || art === "niest" || art === "scham") for (const [x, y] of [[-50, -150], [-172, -152]]) shape(c, q => { q.moveTo(x, y - 16); q.bezierCurveTo(x + 13, y + 2, x + 9, y + 15, x, y + 15); q.bezierCurveTo(x - 9, y + 15, x - 13, y + 2, x, y - 16); }, "#a9ecff", INK, 4);
  if (art === "getroffen") for (let i = 0; i < 3; i++) { const a = (s.calm ? 0 : t * 5) + i * TAU / 3; shape(c, star(-110 + Math.cos(a) * 82, -262 + Math.sin(a) * 20, 17, 8), COL.gold, INK, 4); }
}
function nase(c, P, t, s) {
  const w = P.nase < 0.7 && !s.calm ? Math.sin(P.nase * 34) * Math.exp(-P.nase * 6) * 0.35 : 0, kitz = P.art === "holt" && !s.calm ? Math.sin(t * 30) * 0.05 : 0, r = 40 + P.stufe * 6, x = -240, y = -150;
  bei(c, x, y, 0, 1 + w + kitz, () => {
    if (P.stufe) glow(c, 0, 0, r * 1.9, "255,80,90", 0.3 + 0.14 * P.stufe);
    shape(c, ell(0, 0, r * 1.06, r), ["#ff8076", "#ff5a5f", "#ff3149"][P.stufe], INK, 6.5); c.fillStyle = "rgba(160,12,48,.3)"; c.beginPath(); c.ellipse(r * 0.24, r * 0.36, r * 0.74, r * 0.52, 0.4, 0, TAU); c.fill();
    c.fillStyle = "#7d1434"; c.beginPath(); c.ellipse(-r * 0.34, r * 0.18, r * 0.2, r * 0.28, 0.3, 0, TAU); c.ellipse(r * 0.24, r * 0.3, r * 0.17, r * 0.25, 0.3, 0, TAU); c.fill(); c.fillStyle = "rgba(255,255,255,.88)"; c.beginPath(); c.ellipse(-r * 0.3, -r * 0.46, r * 0.3, r * 0.17, -0.5, 0, TAU); c.fill();
  }, 1 - w * 0.8 + kitz);
  if (P.schlaf) { const q = s.calm ? 0.8 : 0.62 + 0.38 * Math.sin(t * 2.4), R = 58 * q * P.schlaf; c.globalAlpha = 0.85; shape(c, ell(x - 22 - R * 0.6, y + 34 + R * 0.5, R), "#c8f7ff", INK, 4.5); c.fillStyle = "#fff"; c.beginPath(); c.arc(x - 30 - R * 0.9, y + 26 + R * 0.2, R * 0.2, 0, TAU); c.fill(); c.globalAlpha = 1; }
  else if (P.los < 0.3) { const l = 20 + (s.calm ? 0 : 7 * Math.sin(t * 1.7)) + P.stufe * 4; shape(c, q => { q.moveTo(x - 20, y + r * 0.62); q.bezierCurveTo(x - 20, y + r + l * 0.5, x - 30, y + r + l, x - 16, y + r + l); q.bezierCurveTo(x - 2, y + r + l, x - 10, y + r + l * 0.4, x - 6, y + r * 0.7); }, "#c3f5e4", INK, 4); }
}

// ---------- Atemwolken und Bälle ----------
const wolkePfad = (k = 1) => q => { for (const [x, y, r] of [[-34, 8, 26], [-14, -16, 29], [20, -17, 27], [38, 7, 25], [4, 16, 30]]) { q.moveTo(x * k + r * k, y * k); q.arc(x * k, y * k, r * k, 0, TAU); } };
const wolkenBild = hoch => layer("hatschi-wolke" + hoch + T("ha"), -84, -70, 84, 118, b => {
  const f = hoch ? EIS : FEUER; b.lineWidth = 22; b.strokeStyle = "rgba(255,255,255,.92)"; b.beginPath(); wolkePfad()(b); b.stroke(); b.lineWidth = 11; b.strokeStyle = INK; b.stroke();
  b.fillStyle = lin(b, -46, 46, [[0, f[0]], [0.55, f[1]], [1, hoch ? "#56bdf0" : "#ff7a2e"]]); b.fill();
  b.fillStyle = "rgba(255,255,255,.6)"; b.beginPath(); b.ellipse(-20, -32, 15, 6, -0.4, 0, TAU); b.fill();
  b.font = `46px ${displayFont()}`; b.textAlign = "center"; b.textBaseline = "middle"; b.lineWidth = 11; b.strokeStyle = INK; b.strokeText(T("ha"), 0, 1); b.fillStyle = "#fff"; b.fillText(T("ha"), 0, 1);
  // Zeichen darunter: Pfeil nach oben (springen) oder Strich am Boden (stehen bleiben)
  if (hoch) for (const y of [70, 92]) { b.beginPath(); b.moveTo(-20, y + 10); b.lineTo(0, y - 8); b.lineTo(20, y + 10); b.lineWidth = 17; b.strokeStyle = INK; b.stroke(); b.lineWidth = 8; b.strokeStyle = f[y < 80 ? 0 : 1]; b.stroke(); }
});
function wolken(c, z, P, t, s) {
  const l = z.baelle.filter(b => !b.ph), maul = amKopf(P, -240, -56);
  l.forEach((b, i) => {
    const neu = z.ph === 1 && i === l.length - 1, k = neu && !s.calm ? clamp(z.pt / 0.2, 0, 1) : 1, x = mix(maul[0], b.x0, smooth(k)), y = mix(maul[1], b.y0, smooth(k)), weg = z.ph === 3 ? clamp((z.pt - 0.25 - i * 0.08) / 0.35, 0, 1) : 0, wob = s.calm ? 0 : Math.sin(t * 3 + i * 1.9) * 4, bald = z.ph === 2 && !s.calm ? Math.sin(t * 40) * 2 * clamp(1 - (b.w - z.pt) * 3, 0, 1) : 0;
    if (!b.hoch) { c.strokeStyle = INK; c.lineCap = "round"; c.lineWidth = 15; c.globalAlpha = (1 - weg) * k; c.beginPath(); c.moveTo(b.x0 - 30, 628); c.lineTo(b.x0 + 30, 628); c.stroke(); c.lineWidth = 7; c.strokeStyle = FEUER[1]; c.stroke(); c.globalAlpha = 1; }
    if (weg >= 1) return;
    const gr = z.n > 3 ? 0.8 : 0.9;   // viele Wolken stehen enger
    c.globalAlpha = 1 - weg * weg; bei(c, x + bald, y + wob + weg * 26, 0, gr * back(k) * (1 + weg * 0.35), () => blit(c, wolkenBild(b.hoch)), gr * back(k) * (1 - weg * 0.55)); c.globalAlpha = 1;
  });
  if (z.ph === 3 && z.pt > 0.5) punkte(c, maul[0] - 40, maul[1] - 10, clamp((z.pt - 0.5) / 0.15, 0, 1));
}
function zzz(c, P, t, s) { const [x, y] = amKopf(P, -40, -270); for (let i = 0; i < 3; i++) { const u = s.calm ? 0.3 + i * 0.22 : (t * 0.45 + i / 3) % 1; c.globalAlpha = P.schlaf * Math.sin(u * Math.PI); bigText(c, "Z", x - 20 - u * 90 + Math.sin(u * 7) * 10, y + 20 - u * 84, 26 + u * 26, "#cfe9ff", -0.2); } c.globalAlpha = 1; }   // i18n-ok: Schnarchen
function punkte(c, x, y, k) { for (let i = 0; i < 3; i++) shape(c, ell(x - 44 + i * 30, y, Math.max(0, 9 * back(clamp(k * 1.6 - i * 0.25, 0, 1)))), "#fff", INK, 4.5); }

const ZIEL = [614, 466], BOG = [16, 0, 40];   // wie in mechanik.js
const bahn = (b, u) => { const q = 1 - u, h = q * q * q; return [mix(b.x0, 112, u), mix(b.y0, ZIEL[b.hoch], 1 - h) - 9.5 * BOG[b.art] * u * h]; };
/** Schweif: höchstens 2,5 Balldurchmesser lang, läuft spitz aus */
function schweif(c, x, y, a, lang, hoch, art, t) {
  bei(c, x, y, a, 1, () => {
    const n = 7, f = hoch ? [EIS[2], EIS[1], EIS[0]] : [FEUER[2], FEUER[1], "#ffe14d"], zack = art ? 1 : 0.35;
    for (const [i, w, l] of [[0, 38, 1], [1, 30, 0.8], [2, 21, 0.56]]) {
      c.beginPath(); c.arc(0, 0, w, Math.PI / 2, -Math.PI / 2, false);
      const rand = d => { for (let k = 1; k < n; k++) { const u = d < 0 ? k / n : 1 - k / n, z = (k % 2 ? 1 : -0.6) * 8 * zack * (1 - u), wel = hoch ? 0 : Math.sin(t * 26 + k * 2 + i) * 3 * u; c.lineTo(u * lang * l, d * (w * (1 - u) ** 0.8 + z) + wel); } };
      rand(-1); c.lineTo(lang * l, 0); rand(1); c.closePath();
      if (!i) { c.lineWidth = 9; c.strokeStyle = INK; c.lineJoin = "round"; c.stroke(); } c.fillStyle = f[i]; c.fill();
    }
    if (hoch && art) for (const [u, d, r] of [[0.55, -20, 9], [0.8, 14, 7], [1.05, -8, 6]]) shape(c, poly([[u * lang - r, d], [u * lang, d - r * 1.3], [u * lang + r, d], [u * lang, d + r * 1.3]]), "#fff", INK, 3);
  });
}
function kugel(c, x, y, a, hell = 0) { c.fillStyle = "#fff"; c.beginPath(); c.arc(x, y, 28.5, 0, TAU); c.fill(); drawBall(c, "klassik", x, y, 24, a, 1, null, { t: 0, vx: 0, vy: 0, hit: 9 }); if (hell) { c.fillStyle = `rgba(255,255,255,${hell})`; c.beginPath(); c.arc(x, y, 28, 0, TAU); c.fill(); } }
function baelle(c, z, P, t, s) {
  const ziel = amKopf(P, -240, -150);
  for (const b of z.baelle) if (b.ph === 1) {
    const [x, y] = bahn(b, b.u), [vx, vy] = bahn(b, b.u + 0.02), a = Math.atan2(y - vy, x - vx), jung = b.u * b.d;
    c.fillStyle = "rgba(38,66,140,.3)"; c.beginPath(); c.ellipse(x, 646, 26 * (b.hoch ? 0.8 : 1), 6, 0, 0, TAU); c.fill();
    if (!b.hoch && s.fein) glow(c, x, 634, 90, "255,150,60", 0.4, 0.3);
    if (s.calm) schweif(c, x, y, a, 70, b.hoch, b.art, 0); else schweif(c, x, y, a, Math.min(b.art ? 120 : 92, 30 + jung * 700), b.hoch, b.art, t);
    kugel(c, x, y, s.calm ? 0 : -jung * 9);
    if (jung < 0.22 && !s.calm) { const k = jung / 0.22; c.globalAlpha = 1 - k; for (let i = 0; i < 7; i++) { const q = i / 7 * TAU, d = 34 + k * 62; shape(c, ell(b.x0 + Math.cos(q) * d, b.y0 + Math.sin(q) * d * 0.8, 15 * (1 - k * 0.6)), b.hoch ? "#d9f6ff" : "#ffe2b0", INK, 3.5); } c.globalAlpha = 1; }
  } else if (b.ph === 2) {
    const u = clamp(b.u, 0, 1), h = b.voll ? 40 : 190, f = q => [mix(b.x0, ziel[0], q), mix(b.y0, ziel[1], q) - 4 * h * q * (1 - q)], [x, y] = f(u);
    if (!s.calm) for (let i = 5; i > 0; i--) { const v = u - i * 0.035; if (v < 0) continue; const [X, Y] = f(v); c.fillStyle = b.voll ? `rgba(255,225,77,${0.75 - i * 0.12})` : `rgba(255,255,255,${0.6 - i * 0.1})`; c.beginPath(); c.arc(X, Y, 22 - i * 3, 0, TAU); c.fill(); }
    kugel(c, x, y, u * 14);
  }
}

// ---------- Volk auf der Mauer ----------
const VOLK = [["oma", 28, 318, 25], ["yuki", 126, 318, 25], ["nala", 313, 330, 23], ["rocco", 401, 330, 23]];
const kopfBild = (id, mood, r) => layer(`hatschi-${id}-${mood}`, -r * 1.7, -r * 1.9, r * 1.7, r * 1.4, b => drawHead(b, id, 0, 0, r, { dir: 1, look: 0.1, mood, t: 1 }));
/** Aufprallstern hinter dem Torwart, damit sein Gesicht frei bleibt */
function stern(c, z, s) {
  if (z.halt < 0.26) { const k = z.halt / 0.26, r = (z.voll ? 96 : 68) * (s.calm ? 1 : back(k * 1.4)); c.globalAlpha = clamp((1 - k) * 2.4, 0, 1); shape(c, star(z.hx + 16, z.hy, r, r * 0.52, 9, z.hx), z.voll ? COL.gold : "#fff", INK, 6); shape(c, star(z.hx + 16, z.hy, r * 0.6, r * 0.32, 9, z.hx), z.voll ? "#fff" : "#ffe9a8", null); c.globalAlpha = 1; }
}
function volk(c, z, t, s) {
  for (const [i, [id, x, y, r]] of VOLK.entries()) {
    const weg = z.ph === 2 || z.schuss < 0.3 ? 1 : 0, duck = s.calm ? weg : z.ph === 2 ? smooth(z.pt * 12 - i * 0.4) : z.schuss < 0.6 ? 1 - smooth((z.schuss - 0.25 - i * 0.03) * 5) : 0, froh = z.halt < 0.8 || z.ph === 4, trau = z.netz < 1.4 && z.netz < z.halt;
    const hup = s.calm ? 0 : froh ? Math.abs(Math.sin((z.ph === 4 ? z.pt : z.halt) * 9 + i * 0.7)) * 14 * (z.ph === 4 ? 1 : 1 - z.halt / 0.8) : Math.sin(t * 1.8 + i * 1.7) * 1.6;
    c.save(); c.beginPath(); c.rect(x - 60, y - 90, 120, 90 + (i < 2 ? 27 : 24)); c.clip();
    blit(c, kopfBild(id, trau ? "sad" : froh ? "happy" : "", r), x, y - hup + duck * 34);
    // nach einem Gegentor rutscht Schnee von den Zinnen auf die Köpfe
    if (z.netz < 2.6 && i < 2) { const k = clamp(z.netz / 0.25, 0, 1); c.globalAlpha = clamp((2.6 - z.netz) * 2, 0, 1); kappe(c, x - 21, mix(y - 80, y - 21, k * k) + duck * 34, 42, 15, 4); c.globalAlpha = 1; }
    c.restore();
  }
}
function wimpel(c, x, y, t, wind, s) { const w = s.calm ? 0 : Math.sin(t * 5 + x) * 4, a = mix(0.25, -0.12, wind); c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(x, y + 6); c.lineTo(x, y - 40); c.stroke(); bei(c, x, y - 36, a, 1, () => shape(c, q => { q.moveTo(0, -4); q.quadraticCurveTo(-24, -10 + w, -52 - wind * 12, 6 + w); q.quadraticCurveTo(-24, 12 + w, 0, 24); q.closePath(); }, COL.gold, INK, 4.5)); }
function fackel(c, x, y, t, s) { const f = s.calm ? 0 : Math.sin(t * 9 + x) * 2.4; if (s.fein) glow(c, x, y - 10, 74, "255,170,70", 0.5); shape(c, box(x - 5, y, 10, 30, 3), "#6b3a24", INK, 4); shape(c, q => { q.moveTo(x - 13, y + 2); q.bezierCurveTo(x - 16, y - 14, x - 4 + f, y - 18, x + f, y - 36); q.bezierCurveTo(x + 8 + f, y - 18, x + 16, y - 12, x + 13, y + 2); q.closePath(); }, "#ff7a2e", INK, 4.5); c.fillStyle = "#ffe14d"; c.beginPath(); c.ellipse(x + f * 0.4, y - 7, 6, 10, 0, 0, TAU); c.fill(); }

// ---------- Schrift ----------
/** Schriftzug im freien Himmel zwischen Anzeige und Drache, nie über Wolken oder Bällen; y0 = Oberkante des Bilds */
function schrift(c, s, txt, col, k, gr = 1, breit = 380) {
  if (k <= 0) return;
  c.font = `76px ${displayFont()}`; const px = 76 * Math.min(gr, breit / c.measureText(txt).width);
  bigText(c, txt, 668, Math.max(oberkante(s) + 45, 190), px, col, s.calm ? 0 : -0.05, s.calm ? 1 : back(clamp(k, 0, 1)));
}
const oberkante = s => G + (s.y0 - G) / (W / BREIT);

/** Alles Bewegte hinter dem Torwart */
function leben(c, s) {
  const z = s.z || RUHE, t = s.calm ? 1 : s.t, P = haltung(z, t, s.calm), wind = z.schuss < 0.5 ? 1 - z.schuss / 0.5 : 0;
  P.lag = z.ph === 2 || z.schuss < 1 ? (() => { const d = z.schuss - 0.07; return d < 0 ? P.los * 0.4 : Math.exp(-d * 3.2); })() : 0;
  imMass(c, () => {
    if (s.fein && !s.calm && !s.still) { c.globalAlpha = 0.3 + 0.3 * Math.sin(t * 0.7); nordlicht(c, 90 * Math.sin(t * 0.13)); c.globalAlpha = 1; }
    wimpel(c, 114, 46, t, wind, s); wimpel(c, 295, 144, t, wind, s); volk(c, z, t, s); fackel(c, 188, 470, t, s);
    // warmer Schein des Niesers auf Schnee und Bauch
    if (wind > 0 && s.fein) { const q = smooth(z.schuss / 0.08) * wind; glow(c, 760, 640, 430, "255,150,60", 0.5 * q, 0.24); }
    drache(c, P, t, s);
    dampf(c, z, P, t, s); wolken(c, z, P, t, s); baelle(c, z, P, t, s); stern(c, z, s); if (P.schlaf) zzz(c, P, t, s);
  });
}
/** Dampfstoß aus dem Maul bei jedem Abschuss, dazu Windstriche. Beim Luftholen ziehen Striche ins Maul hinein */
function dampf(c, z, P, t, s) {
  c.lineCap = "round";
  if (P.art === "holt" && !s.calm) { const [x, y] = amKopf(P, -240, -40); c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = 5; for (let i = 0; i < 5; i++) { const u = (t * 1.9 + i * 0.37) % 1, a = Math.PI + 0.9 - i * 0.42, d = 210 * (1 - u) + 26, e = d + 46 * (1 - u) + 6; c.globalAlpha = Math.sin(u * Math.PI) * P.ein; c.beginPath(); c.moveTo(x + Math.cos(a) * e, y + Math.sin(a) * e); c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); c.stroke(); } c.globalAlpha = 1; }
  if (z.schuss > 0.3 || !z.w) return; const k = z.schuss / 0.3, [x, y] = amKopf(P, -250, -30);
  if (!s.calm) { c.strokeStyle = "#fff"; c.lineWidth = 7 * (1 - k * 0.6); for (const [dy, l] of [[-92, 70], [-52, 120], [58, 120], [96, 70]]) { const X = x - 60 - smooth(k) * 170; c.beginPath(); c.moveTo(X, y + dy * (0.6 + k * 0.6)); c.lineTo(X - l * (1 - k), y + dy * (0.6 + k * 0.75)); c.stroke(); } }
  c.globalAlpha = clamp((1 - k) * 2.2, 0, 1); bei(c, x - 34 - 40 * smooth(k), y + 2, 0, s.calm ? 1 : 0.55 + 0.75 * eo(k * 1.3), () => blit(c, layer("hatschi-dampf", -90, -84, 80, 84, b => einsatz(b, [[-44, -30, 26], [-50, 24, 24], [-8, -44, 26], [-10, 42, 25], [-66, -2, 18], [0, 0, 44], [30, -18, 24], [30, 22, 22]].map(([X, Y, q]) => ell(X, Y, q)), "#fff4dc", 5))));
  c.globalAlpha = 1;
}

const wolke = (hoch, x0, art) => ({ hoch, art, x0, y0: hoch ? 330 : 540, u: 0, d: 1, w: 9, ph: 0, voll: 0 });
const SCHAU = { ...RUHE, t: 20, ph: 1, pt: 0.4, pd: 0.4, k: 3, n: 3, w: 5, baelle: [[1, 610], [0, 720], [1, 830]].map(([hoch, x0]) => wolke(hoch, x0, 0)) };

export default kit => ({
  bg(b, R) {
    imMass(b, () => {
      const k = W / BREIT, Q = { x0: R.x0 / k, x1: R.x1 / k, y0: G + (R.y0 - G) / k, y1: G + (R.y1 - G) / k };
      himmel(b, Q); berge(b, Q); burgHinten(b); schneefeld(b, Q);
    });
    kit.front(b, R, "", "#2a4c96", "", true);
    // Mauer und Torhaus stehen im Schnee, das Netz davor zeichnet vorn()
    imMass(b, () => { wehrgang(b); torhaus(b); });
  },
  mid(c, s) { if (s.still && !s.st) return; leben(c, s.still ? { ...s, z: SCHAU, fein: true } : s); if (s.still) imMass(c, () => vorne(c, SCHAU)); },
  lite(c, s) { leben(c, { ...s, fein: false }); },
  vorn(c, s) { imMass(c, () => { vorne(c, s.z || RUHE, s); titel(c, s.z || RUHE, s); }); },
  air(c, s) {
    const t = s.calm ? 3 : s.t; c.fillStyle = "rgba(255,255,255,.85)"; c.beginPath();
    for (let i = 0; i < 34; i++) { const [sx, sy] = streu(i + 1), v = 34 + (i % 5) * 12, x = ((sx * 1500 - t * v * 0.5) % 1500 + 1500) % 1500 - 100, y = (sy * 760 + t * v) % 760 - 30, r = 1.6 + (i % 3) * 0.9; c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); }
    c.fill();
  },
  anzeige(c, s) { leiste(c, s); return true; },
  ereignis(e, fx, { calm }) {
    if (e.k === "hatschi-schuss" && !calm) { fx.shake(5); fx.punch(0.006); for (const x of [560, 700]) fx.burst("dust", x, 642, { n: 5, vx: -260, col: "rgba(255,255,255,.8)" }); }
    if (e.k === "hatschi-gross" && !calm) fx.shake(14);
    if (e.k === "hatschi-halt" || e.k === "hatschi-voll") {
      const voll = e.k === "hatschi-voll"; fx.squash(0); fx.burst(voll ? "kick" : "head", e.x, e.y, { pow: 1.7, dir: 1 }); fx.hype(0.5); if (voll) { fx.shake(6); fx.punch(0.02); }
      if (e.v % 10 === 0) fx.burst("text", e.x + 40, e.y - 96, { text: T("serie", { n: e.v }), col: COL.gold, size: 30 });
    }
    if (e.k === "hatschi-nase" && e.v) { fx.burst("stomp", e.x, e.y); fx.burst("text", e.x - 60, e.y - 70, { text: T("nase"), col: COL.gold, size: 32 }); }
    if (e.k === "hatschi-netz") { fx.burst("dust", 40, 350, { n: 8, col: "rgba(234,244,255,.9)" }); fx.burst("dust", 150, 350, { n: 8, col: "rgba(234,244,255,.9)" }); }
  },
  szenen: [
    { name: "ha", stelle: st => stelle(st, { t: 12, w: 4, ph: 1, pd: 0.5, n: 3, k: 2, baelle: [wolke(1, 620, 2), wolke(0, 730, 1)] }), bild: 48, takte: 260 },
    { name: "hatschi", stelle: st => stelle(st, { t: 22, w: 8, ph: 1, pt: 0.4, pd: 0.4, n: 3, k: 3, baelle: [wolke(0, 620, 1), wolke(1, 730, 2), wolke(0, 840, 0)] }), bild: 34, takte: 240 },
    { name: "gehalten", stelle: st => { Object.assign(st.p[0], { x: 250, y: 560, vy: -760, onG: false }); stelle(st, { t: 25, w: 9, ph: 0, pt: 0, pd: 2, punkte: 9, serie: 9, schuss: 0.7, baelle: [{ ...wolke(1, 620, 2), ph: 1, u: 0.5, d: 1.1 }, { ...wolke(0, 730, 1), ph: 1, u: 0.12, d: 0.9 }] }); }, bild: 15, takte: 150 },
    { name: "nase", stelle: st => stelle(st, { t: 25, w: 9, ph: 0, pt: 0, pd: 2, punkte: 9, serie: 9, voll: 1, halt: 0.1, hx: 330, hy: 560, baelle: [{ ...wolke(0, 330), art: 0, y0: 560, d: 0.34, ph: 2, voll: 1 }] }), bild: 30, takte: 150 },
    { name: "gegentor", stelle: st => stelle(st, { t: 25, w: 9, ph: 1, pt: 0.4, pd: 0.4, n: 1, k: 1, baelle: [wolke(1, 620, 1)] }), bild: 90, takte: 200 },
    { name: "fehlalarm", stelle: st => stelle(st, { t: 28, w: 9, ph: 1, pt: 0.2, pd: 0.4, n: 2, k: 2, alarm: 1, baelle: [wolke(1, 620, 1), wolke(0, 730, 1)] }), bild: 44, takte: 150 },
    { name: "riesennieser", stelle: st => stelle(st, { t: 40, w: 15, gross: 1, ph: 1, pd: 0.35, n: 5, k: 1, punkte: 31, serie: 12, baelle: [wolke(0, 500, 1)] }), bild: 118, takte: 420 },
    { name: "eingeschlafen", stelle: st => stelle(st, { t: 45, w: 16, gross: 1, ph: 4, pd: 2.8, n: 5, k: 5, punkte: 38 }), bild: 90, takte: 150 },
  ],
});
const stelle = (st, was) => Object.assign(st.ix.arena, was);

/** Torrahmen vorn und Ball im Netz: vor dem Torwart */
function vorne(c, z, s = { calm: true }) {
  const { x, hin, y } = TOR, n = z.netz < 1.2 && !s.calm ? Math.sin(z.netz * 15 + 0.5) * Math.exp(-z.netz * 3.4) * -34 : 0, beule = n ? (u, Y) => n * Math.sin(Math.min(1, u * 1.4) * Math.PI) * Math.exp(-((Y - z.ny) ** 2) / 5200) : null;
  for (const b of z.baelle) if (b.ph === 3) { const u = clamp(b.u, 0, 1), f = b.y0 + (614 - b.y0) * u * u; c.globalAlpha = clamp((1 - u) * 5, 0, 1); kugel(c, 112 - 58 * smooth(u * 2.4), f, -u * 5); c.globalAlpha = 1; }
  netz(c, [[x, y], [hin - 12, y], [hin - 12, GRUND], [x, GRUND]], 0.6, beule); stange(c, [[x, GRUND + 5], [x, y], [hin - 40, y]], 12);
}
function titel(c, z, s) {
  if (z.ph === 2 && z.pt < 0.62) schrift(c, s, T("niesen"), z.gross ? "#ff8a3d" : COL.gold, z.pt / 0.14, z.gross ? 1.12 : 1);
  else if (z.gross && z.ph === 1) schrift(c, s, T("gross"), "#ff8a3d", z.k > 1 ? 1 : z.pt / 0.16, 0.72);
  else if (z.ph === 4) schrift(c, s, T("gesund"), "#8ff0c4", (z.pt - 0.35) / 0.2, 0.9);
  else if (z.ph < 2) for (const [ab, k] of [[15, "stufe1"], [30, "stufe2"]]) if (z.t > ab && z.t < ab + 1.3) schrift(c, s, T(k), "#ff9db0", (z.t - ab) / 0.16, 0.66);
}
/** Zeit, gehaltene Bälle, Rekord; liegt links, rechts daneben bleibt Platz für das HATSCHI */
function leiste(c, s) {
  const z = s.z || RUHE, y = s.oben - 56, rest = z.ph === 4 ? 0 : Math.max(0, Math.ceil(45 - z.t)), rekord = s.st.rules.rekord || 0, p = z.punkte || 0, neu = p > rekord && rekord > 0, x0 = 146;
  const pille = (x, w) => { c.fillStyle = "rgba(0,0,0,.32)"; c.beginPath(); box(x + 2, y + 5, w, 52, 17)(c); c.fill(); shape(c, box(x, y + 1, w, 52, 17), "rgba(8,14,50,.92)", INK, 3); }, zahl = (v, x, px, col) => { c.font = `${px}px ${displayFont()}`; c.fillStyle = col; c.fillText(v, x, y + 29); };
  c.textBaseline = "middle"; c.textAlign = "left";
  pille(x0, 112); c.lineWidth = 7; c.strokeStyle = "rgba(255,255,255,.18)"; c.beginPath(); c.arc(x0 + 28, y + 27, 13, 0, TAU); c.stroke(); c.strokeStyle = rest <= 10 ? "#ff6a6a" : "#7fe3ff"; c.beginPath(); c.arc(x0 + 28, y + 27, 13, -Math.PI / 2, -Math.PI / 2 + TAU * (z.ph === 4 ? 0 : clamp(1 - z.t / 45, 0, 1))); c.stroke(); zahl(rest, x0 + 52, 32, rest <= 10 ? "#ff9d9d" : "#fff");
  const hup = !s.calm && z.halt < 0.2 ? 1 + 0.25 * Math.sin(z.halt / 0.2 * Math.PI) : 1; pille(x0 + 120, 122); drawBall(c, "klassik", x0 + 149, y + 27, 16, 0, 1, null, { t: 0, vx: 0, vy: 0, hit: 9 }); bei(c, x0 + 174, y + 29, 0, hup, () => { c.font = `38px ${displayFont()}`; c.fillStyle = COL.gold; c.fillText(p, 0, 0); });
  if (rekord) { pille(x0 + 250, 96); shape(c, star(x0 + 275, y + 27, 14, 6.5), neu ? COL.gold : "#9fb2dd", INK, 3); zahl(Math.max(p, rekord), x0 + 296, 28, neu ? "#7dffc8" : "#cfdaf5"); }
}
