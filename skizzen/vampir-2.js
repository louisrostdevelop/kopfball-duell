// Baron Schlürf: Vampir mit gläsernem Zylinderhut voller Tomatensaft und Schlürfhalm (Skizze, ohne Abhängigkeiten).
// drawKopf(ctx, x, y, r, o)  o = { dir, mood: "" | happy | sad | angry, blink, t,
//   look: [-1..1, -1..1] Blick (x in Blickrichtung), saft: 0..1 Füllstand (sonst nach Stimmung), slip: Hut verrutscht (rad),
//   szene: "meister" | "tor" | "biss", k: 0..1 Fortschritt der Szene }
// Alles hängt nur von o ab: kein Zufall, kein gemerkter Zustand.
export const INK = "#0a1230", TAU = Math.PI * 2;
export const FARBE = { skin: "#d9c6fb", skinHell: "#f3eaff", skinTief: "#a98be0", hair: "#3b2170", hairHell: "#6a45b8", hut: "#5a2fb0", saft: "#ff4326", saftTief: "#d3231a", saftHell: "#ff8a5c", blatt: "#4fc84f", blattTief: "#2c9444", glas: "#e6f6ff" };
const F = FARBE;
const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), sm = k => { k = cl(k); return k * k * (3 - 2 * k); }, mix = (a, b, k) => a + (b - a) * k;
const teil = (k, a, b) => cl((k - a) / (b - a));

/** Zustand aus Stimmung und Szene */
function lage(o) {
  const m = o.mood || "", t = o.t || 0;
  const L = { mood: m, t, blink: !!o.blink, saft: m === "sad" ? 0.1 : m === "happy" ? 0.94 : m === "angry" ? 0.7 : 0.78, ohr: m === "happy" ? -0.26 : m === "sad" ? 0.72 : m === "angry" ? 0.2 : 0, backe: 0, bart: m === "happy", mund: m || "halm", halm: m === "happy" ? "frei" : m === "sad" ? "schlapp" : "mund", hut: 0, hutRot: 0.09, fled: 0, tomate: null, blase: m === "angry", zug: 0, hop: 0, sx: 1, sy: 1, spritz: 0, look: o.look || (m === "sad" ? [0.1, 0.75] : [0.62, 0]) };
  if (!m) L.zug = Math.sin(t * 2.2) > -0.2 ? 1 : 0;
  L.ohr += Math.sin(t * 2.2) * 0.04 + (Math.sin(t * 0.9) > 0.96 ? -0.18 : 0);
  if (o.szene === "meister") {
    const k = cl(o.k || 0), zieh = teil(k, 0.04, 0.42), schluck = teil(k, 0.44, 0.56), wurf = teil(k, 0.66, 0.8), voll = teil(k, 0.8, 0.92);
    L.saft = mix(mix(1, 0.02, sm(zieh)), 1, sm(voll)); L.backe = sm(zieh) * (1 - sm(schluck)); L.zug = zieh > 0 && zieh < 1 ? 1 : 0; L.blase = false;
    if (k < 0.5) { L.mund = "halm"; L.mood = ""; L.halm = "mund"; L.weit = zieh; L.bart = false; L.look = [0.2, -0.9 * sm(zieh)]; L.ohr = 0.1 * zieh; }
    else { L.mund = "happy"; L.mood = "happy"; L.halm = "frei"; L.bart = true; L.ohr = -0.3; }
    if (k > 0.58 && k < 0.82) { L.mood = "stern"; L.look = [0, -1]; }
    if (k > 0.62 && k < 0.82) L.tomate = { y: mix(-3.35, -1.5, wurf * wurf), rot: wurf * 2 };
    L.spritz = k >= 0.8 && k < 0.96 ? teil(k, 0.8, 0.96) : 0; L.sy = 1 - 0.05 * Math.sin(schluck * Math.PI); L.sx = 1 + 0.05 * Math.sin(schluck * Math.PI);
  }
  if (o.szene === "tor") {
    const k = cl(o.k || 0), auf = teil(k, 0.1, 0.85), h = 4 * auf * (1 - auf);
    L.mood = L.mund = "happy"; L.halm = "frei"; L.bart = true; L.blase = false; L.saft = 0.9;
    const duck = Math.sin(teil(k, 0, 0.16) * Math.PI); L.sy = 1 - 0.14 * duck; L.sx = 1 + 0.12 * duck;
    L.hop = h * 0.5; L.hut = h * 1.5; L.hutRot = 0.09 + Math.sin(auf * TAU) * 0.42 + (k > 0.85 ? 0.1 * (1 - teil(k, 0.85, 1)) : 0); L.fled = sm(teil(h, 0.12, 0.5)); L.ohr = -0.3 - 0.15 * h; L.spritz = h > 0.2 ? h : 0;
  }
  if (o.szene === "biss") { L.mood = "angry"; L.mund = "biss"; L.halm = "frei"; L.bart = false; L.blase = false; L.saft = 0.85; L.ohr = -0.25; L.auf = Math.sin(cl(o.k ?? 0.5) * Math.PI); L.hutRot = -0.12; }
  if (o.saft != null) L.saft = o.saft;
  if (o.slip) L.hutRot += o.slip;
  return L;
}

export function drawKopf(ctx, x, y, r, o = {}) {
  const c = ctx, dir = o.dir || 1, L = lage(o), klein = r < 22, w = Math.max(2 / r, 0.085) * (klein ? 0.92 : 1);
  c.save();
  c.translate(x, y - L.hop * r); c.scale(dir * r * L.sx, r * L.sy); c.lineJoin = c.lineCap = "round";
  const ink = (q = 1) => { c.lineWidth = w * q; c.strokeStyle = INK; c.stroke(); };
  const fill = (col, q = 1) => { c.fillStyle = col; c.fill(); if (q) ink(q); };
  const licht = -dir;   // Licht kommt immer von links oben, auch gespiegelt

  // ---------- Formen ----------
  const kopf = () => { c.beginPath(); c.arc(0, 0, 1, 0, TAU); };
  const backen = () => { for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 0.72, 0.38, 0.5 * L.backe + 0.05, 0.47 * L.backe + 0.05, 0, 0, TAU); c.fill(); c.stroke(); } };
  const ohrZeit = (s, fn) => { c.save(); c.translate(s * 0.84, -0.12); c.rotate(s * L.ohr); c.scale(s, 1); fn(s); c.restore(); };
  const ohr = () => { c.beginPath(); c.moveTo(-0.16, -0.34); c.quadraticCurveTo(0.24, -0.62, 0.86, -0.66); c.quadraticCurveTo(0.78, -0.36, 0.6, -0.2); c.quadraticCurveTo(0.5, 0.18, 0.02, 0.36); c.closePath(); };
  const HU = -0.74, HO = -1.62, bu = 0.55, bo = 0.67;   // Hut: unten, oben, halbe Breiten
  const mitHut = fn => { c.save(); c.translate(0.02, HU - L.hut); c.rotate(L.hutRot); c.translate(0, -HU); fn(); c.restore(); };
  const glas = () => { c.beginPath(); c.moveTo(-bo, HO); c.lineTo(-bu, HU); c.quadraticCurveTo(0, HU + 0.16, bu, HU); c.lineTo(bo, HO); c.ellipse(0, HO, bo, 0.13, 0, 0, Math.PI, true); c.closePath(); };
  const krempe = () => { c.beginPath(); c.moveTo(-0.98, HU - 0.1); c.quadraticCurveTo(-1.08, HU + 0.06, -0.8, HU + 0.12); c.quadraticCurveTo(0, HU + 0.3, 0.8, HU + 0.12); c.quadraticCurveTo(1.08, HU + 0.06, 0.98, HU - 0.1); c.quadraticCurveTo(0.8, HU, 0.5, HU - 0.02); c.quadraticCurveTo(0, HU + 0.1, -0.5, HU - 0.02); c.quadraticCurveTo(-0.8, HU, -0.98, HU - 0.1); c.closePath(); };
  // Sellerie: Stange mit krausem, rundem Blattschopf
  const sellerie = () => {
    c.beginPath(); c.moveTo(0.17, HO + 0.2); c.lineTo(0.28, HO - 0.12);
    const P = [[0.06, -0.22], [-0.02, -0.46], [0.16, -0.62], [0.36, -0.78], [0.58, -0.68], [0.76, -0.52], [0.78, -0.26], [0.56, -0.16]];
    let ax = 0.28, ay = -0.12;
    for (const [px, py] of P) { const mx = (ax + px) / 2, my = (ay + py) / 2, dx = px - ax, dy = py - ay; c.quadraticCurveTo(mx + dy * 0.95, HO + my - dx * 0.95, px, HO + py); ax = px; ay = py; }
    c.lineTo(0.46, HO - 0.12); c.lineTo(0.42, HO + 0.2); c.closePath();
  };
  // Halm: kommt aus dem Glas, macht außen einen Henkel und läuft über die Wange zum Mund
  const halm = () => {
    c.beginPath(); c.moveTo(-0.2, HO + 0.35 - L.hut); c.lineTo(-0.36, HO - 0.12 - L.hut);
    c.bezierCurveTo(-0.46, HO - 0.5 - L.hut, -1.06, HO - 0.42 - L.hut, -1.08, HO + 0.1 - L.hut);
    if (L.hut > 0.25) { c.bezierCurveTo(-1.1, HO + 0.6 - L.hut, -1.0, HO + 0.9 - L.hut, -1.22, HO + 1.25 - L.hut); return; }
    if (L.halm === "mund") { c.bezierCurveTo(-1.1, -0.7, -1.08, -0.1, -0.92, 0.24); c.bezierCurveTo(-0.76, 0.56, -0.4, 0.56, -0.02, klein ? 0.46 : 0.42); }
    else if (L.halm === "schlapp") { c.bezierCurveTo(-1.08, -0.8, -1.02, -0.2, -0.86, 0.12); c.bezierCurveTo(-0.76, 0.32, -0.5, 0.3, -0.48, 0.6); }
    else { const s = Math.sin(L.t * 7) * 0.08; c.bezierCurveTo(-1.08, -0.8, -1.0, -0.3, -1.06, 0.1); c.bezierCurveTo(-1.1, 0.42, -1.3, 0.42, -1.44 + s, 0.2 - s); }
  };
  const HB = klein ? 0.15 : 0.135;
  const tomate = (tx, ty, tr, rot = 0) => { c.save(); c.translate(tx, ty); c.rotate(rot); c.beginPath(); c.ellipse(0, 0, tr * 1.08, tr, 0, 0, TAU); fill(F.saft, 0.7); c.beginPath(); c.ellipse(licht * tr * 0.42, -tr * 0.32, tr * 0.24, tr * 0.16, 0.5 * licht, 0, TAU); c.fillStyle = "#ffd2c0"; c.fill(); c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? 0.3 : 0.8; c.lineTo(Math.cos(a) * tr * q, -tr * 0.72 + Math.sin(a) * tr * q * 0.6); } c.closePath(); fill(F.blatt, 0.5); c.restore(); };

  // ---------- weißer Sticker-Rand um alles auf einmal ----------
  c.strokeStyle = c.fillStyle = "#fff"; c.lineWidth = w * 2.9;
  kopf(); c.fill(); c.stroke(); if (L.backe > 0.02) backen();
  for (const s of [-1, 1]) ohrZeit(s, () => { ohr(); c.fill(); c.stroke(); });
  mitHut(() => { glas(); c.fill(); c.stroke(); krempe(); c.stroke(); sellerie(); c.fill(); c.stroke(); });
  halm(); c.lineWidth = HB + w * 2.9; c.stroke();

  // ---------- Ohren ----------
  for (const s of [-1, 1]) ohrZeit(s, () => {
    ohr(); fill(F.skin); c.beginPath(); c.moveTo(0.06, -0.24); c.quadraticCurveTo(0.34, -0.46, 0.68, -0.54); c.quadraticCurveTo(0.56, -0.3, 0.42, -0.14); c.quadraticCurveTo(0.34, 0.04, 0.1, 0.12); c.closePath(); c.fillStyle = "#ff8fb0"; c.fill();
    if (!klein) { c.beginPath(); c.moveTo(0.1, -0.06); c.quadraticCurveTo(0.36, -0.26, 0.6, -0.5); c.lineWidth = w * 0.45; c.strokeStyle = "#c9527f"; c.stroke(); }
  });

  // ---------- Kopf ----------
  kopf(); c.fillStyle = INK; c.fill();
  const g = c.createRadialGradient(licht * 0.35, -0.3, 0.1, 0, 0, 1.05); g.addColorStop(0, F.skinHell); g.addColorStop(0.6, F.skin); g.addColorStop(1, F.skinTief);
  c.beginPath(); c.arc(0, 0, 1 - w, 0, TAU); c.fillStyle = g; c.fill();
  // Haar: spitzer Ansatz in der Stirn, Koteletten
  c.save(); c.beginPath(); c.arc(0, 0, 1 - w * 0.5, 0, TAU); c.clip();
  c.beginPath(); c.moveTo(-1.2, 0.12); c.lineTo(-0.9, 0.16); c.quadraticCurveTo(-0.84, -0.18, -0.7, -0.4); c.quadraticCurveTo(-0.34, -0.72, 0.15, -0.3); c.quadraticCurveTo(0.52, -0.72, 0.78, -0.4); c.quadraticCurveTo(0.9, -0.2, 0.93, 0.12); c.lineTo(1.2, 0.12); c.lineTo(1.2, -1.2); c.lineTo(-1.2, -1.2); c.closePath();
  const gh = c.createLinearGradient(0, -1, 0, -0.2); gh.addColorStop(0, F.hairHell); gh.addColorStop(1, F.hair); fill(gh, 0.75);
  if (L.hut > 0.1) { c.lineWidth = 0.07; c.strokeStyle = "#8f6ae0"; for (const s of [-0.5, 0.1, 0.5]) { c.beginPath(); c.arc(s * 0.6, -0.1, 0.72, -2.1 + s * 0.4, -1.65 + s * 0.4); c.stroke(); } }
  c.restore();

  gesicht();

  // ---------- Hut ----------
  if (L.fled > 0) fledi(0.02, -0.98 - 0.16 * L.fled, L.fled);
  mitHut(() => {
    glas(); c.fillStyle = F.glas; c.fill();
    c.save(); glas(); c.clip();
    // Saft schwappt: Spiegel als schräge Ellipse
    const ys = mix(HU + 0.04, HO + 0.1, L.saft), nei = Math.sin(L.t * 3.1) * 0.05 - L.hutRot * 0.7, bb = mix(bu, bo, L.saft);
    const gs = c.createLinearGradient(-0.6, 0, 0.6, 0); gs.addColorStop(licht < 0 ? 0 : 1, F.saftHell); gs.addColorStop(0.45, F.saft); gs.addColorStop(licht < 0 ? 1 : 0, F.saftTief);
    c.fillStyle = gs; c.beginPath(); c.moveTo(-1, ys - nei); c.lineTo(1, ys + nei); c.lineTo(1, HU + 0.4); c.lineTo(-1, HU + 0.4); c.closePath(); c.fill();
    c.save(); c.translate(0, ys); c.rotate(Math.atan(nei)); c.beginPath(); c.ellipse(0, 0, bb, 0.11, 0, 0, TAU); c.fillStyle = "#ff7a52"; c.fill(); c.lineWidth = w * 0.45; c.strokeStyle = F.saftTief; c.stroke(); c.restore();
    if (L.blase || (L.zug && !klein)) for (let i = 0; i < (L.blase ? 6 : 3); i++) { const q = (L.t * (L.blase ? 1.5 : 0.8) + i * 0.37) % 1, bx = ((i * 0.618) % 1 - 0.5) * 0.9; c.beginPath(); c.arc(bx, mix(HU, ys, q), (L.blase ? 0.075 : 0.045) + 0.02 * (i % 2), 0, TAU); c.fillStyle = "#ffb08c"; c.fill(); }
    c.restore();
    sellerie(); fill(F.blatt, 0.8); if (!klein) { c.beginPath(); c.moveTo(0.3, HO + 0.12); c.lineTo(0.37, HO - 0.2); c.moveTo(0.14, HO - 0.46); c.arc(0.24, HO - 0.44, 0.1, Math.PI, Math.PI * 1.6); c.moveTo(0.4, HO - 0.58); c.arc(0.49, HO - 0.54, 0.1, Math.PI * 1.1, Math.PI * 1.7); c.lineWidth = w * 0.5; c.strokeStyle = "#b6f08a"; c.stroke(); }
    if (L.blase) for (let i = 0; i < 3; i++) { const q = (L.t * 1.3 + i / 3) % 1; c.beginPath(); c.arc(-0.02 + i * 0.14 - 0.1, HO - 0.02 - q * 0.42, 0.13 * (1 - q * 0.55), 0, TAU); fill(F.saftHell, 0.6); }
    // Vorderkante des Glases über dem Sellerie
    c.save(); c.beginPath(); c.rect(-1, HO + 0.02, 2, 1.4); c.clip(); glas(); c.fillStyle = "rgba(255,255,255,.12)"; c.fill(); c.restore();
    glas(); ink();
    c.beginPath(); c.ellipse(0, HO, bo, 0.13, 0, 0, Math.PI); ink(0.6);
    c.beginPath(); const gx = licht * 0.42; c.moveTo(gx * 1.12, HO + 0.26); c.lineTo(gx, HU - 0.26); c.lineWidth = 0.1; c.strokeStyle = "rgba(255,255,255,.92)"; c.stroke();
    if (!klein) { c.beginPath(); c.moveTo(gx * 0.68, HO + 0.3); c.lineTo(gx * 0.64, HO + 0.44); c.lineWidth = 0.06; c.stroke(); }
    krempe(); fill(F.hut); c.beginPath(); c.moveTo(-0.72, HU + 0.075); c.quadraticCurveTo(0, HU + 0.22, 0.72, HU + 0.075); c.lineWidth = w * 0.55; c.strokeStyle = "#a57cf5"; c.stroke();
  });

  // ---------- Halm vor allem anderen ----------
  halm(); c.lineWidth = HB + w * 1.5; c.strokeStyle = INK; c.stroke();
  c.lineWidth = HB; c.strokeStyle = "#fff"; c.stroke(); c.lineCap = "butt";
  if (L.zug && L.halm === "mund") { c.lineWidth = HB * 0.72; c.strokeStyle = F.saft; c.stroke(); c.setLineDash([0.07, 0.3]); c.lineDashOffset = -(L.t * 1.6 % 0.37); c.strokeStyle = "#ffc2a6"; c.stroke(); }
  else { c.setLineDash(klein ? [0.2, 0.2] : [0.13, 0.13]); c.strokeStyle = F.saft; c.stroke(); }
  c.setLineDash([]); c.lineCap = "round";
  if (L.halm === "mund" && L.mund === "halm") lippen();
  if (L.halm === "schlapp") { const q = (L.t * 0.7) % 1; tropfen(-0.48, 0.72 + q * 0.28, 0.075 * (1 - q * 0.3)); }

  // Szenen: Tomate fällt in den Hut, Spritzer
  if (L.tomate) tomate(0, L.tomate.y, 0.34, L.tomate.rot);
  if (L.spritz > 0) { const n = 7, yb = HO - L.hut - 0.1; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i - 3) * 0.36, q = 0.35 + L.spritz * 0.75 + (i % 2) * 0.16; tropfen(Math.cos(a) * q * 1.15, yb + Math.sin(a) * q + L.spritz * L.spritz * 0.35, 0.09 + (i % 3) * 0.02, a + Math.PI / 2); } }
  c.restore();

  function tropfen(px, py, s, rot = 0) { c.save(); c.translate(px, py); c.rotate(rot); c.beginPath(); c.moveTo(0, -s * 1.7); c.quadraticCurveTo(s * 1.15, -s * 0.1, s * 0.85, s * 0.45); c.arc(0, s * 0.3, s * 0.88, 0.2, Math.PI - 0.2); c.quadraticCurveTo(-s * 1.15, -s * 0.1, 0, -s * 1.7); c.closePath(); fill(F.saft, 0.55); c.restore(); }
  function zahn(zx, zy, b, h) { c.beginPath(); c.moveTo(zx - b, zy); c.quadraticCurveTo(zx - b * 0.6, zy + h * 0.8, zx, zy + h); c.quadraticCurveTo(zx + b * 0.6, zy + h * 0.8, zx + b, zy); c.closePath(); fill("#fff", 0.5); }
  function lippen() { // spitzer Schlürfmund um das Halmende, ein Eckzahn schaut heraus
    const a = L.weit ? 0.04 : 0; zahn(0.27, 0.42, 0.065, 0.17);
    c.beginPath(); c.moveTo(0.06, 0.4); c.quadraticCurveTo(0.24, 0.5, 0.43, 0.32); ink(0.95);
    c.beginPath(); c.ellipse(0.02, 0.41, 0.085 + a, 0.125 + a, -0.1, 0, TAU); fill("#b06bd6", 0.7);
  }
  function fledi(bx, by, k) { // kleiner Untermieter unter dem Hut
    c.save(); c.translate(bx, by); const s = 0.4 + 0.6 * k, fl = Math.sin(L.t * 14) * 0.22; c.scale(s, s);
    const fluegel = () => { for (const q of [-1, 1]) { c.save(); c.scale(q, 1); c.rotate(-0.2 + fl); c.beginPath(); c.moveTo(0.18, -0.06); c.quadraticCurveTo(0.42, -0.46, 0.86, -0.36); c.quadraticCurveTo(0.8, -0.12, 0.84, 0.1); c.quadraticCurveTo(0.7, -0.02, 0.58, 0.14); c.quadraticCurveTo(0.44, 0, 0.2, 0.16); c.closePath(); c.fill(); c.stroke(); c.restore(); } };
    const ohren = () => { c.beginPath(); c.moveTo(-0.26, -0.1); c.lineTo(-0.24, -0.46); c.lineTo(-0.04, -0.26); c.lineTo(0.04, -0.26); c.lineTo(0.24, -0.46); c.lineTo(0.26, -0.1); c.closePath(); c.fill(); c.stroke(); };
    const leib = () => { c.beginPath(); c.ellipse(0, 0, 0.29, 0.29, 0, 0, TAU); c.fill(); c.stroke(); };
    c.fillStyle = c.strokeStyle = "#fff"; c.lineWidth = w * 2.6; fluegel(); ohren(); leib();
    c.strokeStyle = INK; c.lineWidth = w * 0.9; c.fillStyle = "#7f55d9"; fluegel(); c.fillStyle = "#9a72f0"; ohren(); leib();
    for (const q of [-1, 1]) { c.beginPath(); c.arc(q * 0.11, -0.02, 0.055, Math.PI, TAU); ink(0.6); c.beginPath(); c.arc(q * 0.19, 0.09, 0.045, 0, TAU); c.fillStyle = "#ff8fb0"; c.fill(); }
    c.beginPath(); c.moveTo(-0.1, 0.08); c.quadraticCurveTo(0, 0.24, 0.1, 0.08); c.closePath(); fill("#8c1d33", 0.5);
    c.restore();
  }

  function gesicht() {
    const m = L.mood, fx = 0.14, ey = -0.02, ew = klein ? 0.25 : 0.215, eh = klein ? 0.3 : 0.27, gap = klein ? 0.31 : 0.29;
    // Wangen: pustet er sich auf, wölben sie sich über den Kopfrand
    if (L.backe > 0.02) {
      c.strokeStyle = INK; c.lineWidth = w; c.fillStyle = F.skin; backen();
      for (const s of [-1, 1]) { const bx = s * 0.72, q = L.backe, rr = 0.5 * q + 0.05 - w * 0.5, gb = c.createRadialGradient(bx, 0.38, 0.02, bx, 0.38, Math.max(0.03, rr)); gb.addColorStop(0, "#ff7f78"); gb.addColorStop(0.55, "#f9a0b4"); gb.addColorStop(1, F.skin); c.beginPath(); c.ellipse(bx, 0.38, rr, Math.max(0.02, 0.47 * q + 0.05 - w * 0.5), 0, 0, TAU); c.fillStyle = gb; c.fill(); c.beginPath(); c.ellipse(bx + licht * 0.18 * q, 0.38 - 0.22 * q, 0.1 * q, 0.06 * q, licht * -0.5, 0, TAU); c.fillStyle = "rgba(255,255,255,.9)"; c.fill(); }
    } else { c.globalAlpha = 0.55; c.fillStyle = "#ff7fa6"; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(fx + s * 0.5, 0.3, 0.13, 0.09, 0, 0, TAU); c.fill(); } c.globalAlpha = 1; }
    // Augen
    for (const s of [-1, 1]) {
      const ex = fx + s * gap;
      if (m === "happy") { c.beginPath(); c.arc(ex, ey + 0.1, 0.17, Math.PI * 1.08, Math.PI * 1.92); ink(1.05); continue; }
      if (L.blink) { c.beginPath(); c.moveTo(ex - 0.17, ey + 0.04); c.quadraticCurveTo(ex, ey + 0.12, ex + 0.17, ey + 0.04); ink(1); continue; }
      const auge = () => { c.beginPath(); c.ellipse(ex, ey, ew, eh, 0, 0, TAU); };
      auge(); c.fillStyle = "#fff"; c.fill();
      c.save(); auge(); c.clip();
      const px = ex + L.look[0] * 0.085, py = ey + 0.01 + L.look[1] * 0.1, pr = m === "sad" || m === "stern" || klein ? 0.16 : 0.125;
      c.beginPath(); c.arc(px, py, pr, 0, TAU); c.fillStyle = INK; c.fill();
      c.beginPath(); c.arc(px + licht * 0.045, py - 0.055, pr * 0.38, 0, TAU); c.fillStyle = "#fff"; c.fill();
      if (m === "sad" || m === "stern") { c.beginPath(); c.arc(px - licht * 0.05, py + 0.06, pr * 0.2, 0, TAU); c.fill(); }
      // Lid: vornehm halb geschlossen, das hintere etwas tiefer
      const lid = m === "stern" || (klein && !m) ? 0 : m === "sad" ? 0.2 : m === "angry" ? 0.32 : L.weit ? 0 : s < 0 ? 0.42 : 0.3, nei = m === "angry" ? s * -0.17 : m === "sad" ? s * 0.13 : 0;
      if (lid > 0) { const ly = ey - eh + eh * 2 * lid; c.beginPath(); c.moveTo(ex - 0.3, ly - nei); c.lineTo(ex + 0.3, ly + nei); c.lineTo(ex + 0.3, ey - 0.5); c.lineTo(ex - 0.3, ey - 0.5); c.closePath(); c.fillStyle = "#a583e0"; c.fill(); ink(0.8); }
      c.restore(); auge(); ink(klein ? 0.5 : 0.65);
      if (m === "sad" && s < 0 && !klein) { c.beginPath(); const q = (L.t * 0.5) % 1; c.moveTo(ex - 0.1, 0.24 + q * 0.12); c.quadraticCurveTo(ex - 0.2, 0.42 + q * 0.12, ex - 0.1, 0.43 + q * 0.12); c.quadraticCurveTo(ex, 0.42 + q * 0.12, ex - 0.1, 0.24 + q * 0.12); c.closePath(); c.fillStyle = "#8fdcff"; c.fill(); ink(0.45); }
    }
    // Brauen: elegant, vorn hochgezogen
    c.strokeStyle = F.hair;
    for (const s of [-1, 1]) {
      const ex = fx + s * gap; let a = 0.03 * -s, dy = -0.36;
      if (m === "angry") { a = s * -0.13; dy = -0.31; } else if (m === "sad") { a = s * 0.12; dy = -0.38; } else if (m === "happy" || m === "stern") dy = -0.32; else if (s > 0) dy = -0.42;
      c.beginPath(); c.moveTo(ex - 0.19, ey + dy - a + 0.02); c.quadraticCurveTo(ex, ey + dy - 0.07, ex + 0.19, ey + dy + a + 0.02); c.lineWidth = w * 1.25; c.strokeStyle = INK; c.stroke();
    }
    // Mund
    if (L.mund === "happy") {
      if (L.bart) {
        const bart = () => { c.beginPath(); c.moveTo(fx, 0.33); for (const s of [1, -1]) { const X = v => fx + s * v; if (s > 0) { c.bezierCurveTo(X(0.12), 0.43, X(0.36), 0.4, X(0.46), 0.25); c.bezierCurveTo(X(0.52), 0.15, X(0.62), 0.12, X(0.6), 0.06); c.bezierCurveTo(X(0.46), 0.04, X(0.4), 0.2, X(0.28), 0.2); c.bezierCurveTo(X(0.16), 0.13, X(0.06), 0.16, fx, 0.22); } else { c.bezierCurveTo(X(0.06), 0.16, X(0.16), 0.13, X(0.28), 0.2); c.bezierCurveTo(X(0.4), 0.2, X(0.46), 0.04, X(0.6), 0.06); c.bezierCurveTo(X(0.62), 0.12, X(0.52), 0.15, X(0.46), 0.25); c.bezierCurveTo(X(0.36), 0.4, X(0.12), 0.43, fx, 0.33); } } c.closePath(); };
        bart(); fill(F.saft, 0.55); if (!klein) for (const s of [-1, 1]) { c.beginPath(); c.moveTo(fx + s * 0.12, 0.22); c.quadraticCurveTo(fx + s * 0.22, 0.2, fx + s * 0.32, 0.25); c.lineWidth = 0.035; c.strokeStyle = "#ffb79c"; c.stroke(); }
      }
      const maul = () => { c.beginPath(); c.moveTo(fx - 0.32, 0.42); c.quadraticCurveTo(fx, 0.47, fx + 0.32, 0.42); c.quadraticCurveTo(fx + 0.29, 0.85, fx, 0.85); c.quadraticCurveTo(fx - 0.29, 0.85, fx - 0.32, 0.42); c.closePath(); };
      maul(); c.fillStyle = "#6d1638"; c.fill(); c.save(); maul(); c.clip(); c.beginPath(); c.ellipse(fx, 0.84, 0.2, 0.15, 0, 0, TAU); c.fillStyle = "#ff7a8e"; c.fill(); c.restore();
      zahn(fx - 0.18, 0.44, 0.075, 0.18); zahn(fx + 0.18, 0.44, 0.075, 0.18); maul(); ink(0.85);
    } else if (m === "sad") {
      zahn(fx + 0.14, 0.47, 0.055, 0.13); c.beginPath(); c.moveTo(fx - 0.17, 0.56); c.quadraticCurveTo(fx + 0.02, 0.36, fx + 0.23, 0.54); ink(1);
    } else if (L.mund === "biss") {
      const a = 0.22 + 0.26 * (L.auf ?? 1), maul = () => { c.beginPath(); c.moveTo(fx - 0.26, 0.24); c.quadraticCurveTo(fx + 0.1, 0.16, fx + 0.5, 0.22); c.quadraticCurveTo(fx + 0.56, 0.3 + a, fx + 0.14, 0.3 + a); c.quadraticCurveTo(fx - 0.28, 0.3 + a, fx - 0.26, 0.24); c.closePath(); };
      maul(); c.fillStyle = "#6d1638"; c.fill(); zahn(fx - 0.06, 0.24, 0.085, 0.25); zahn(fx + 0.34, 0.23, 0.085, 0.25); maul(); ink(0.9);
    } else if (m === "angry") { // beißt auf den Halm
      const maul = () => { c.beginPath(); c.moveTo(fx - 0.25, 0.36); c.quadraticCurveTo(fx, 0.3, fx + 0.27, 0.36); c.quadraticCurveTo(fx + 0.3, 0.56, fx + 0.24, 0.57); c.quadraticCurveTo(fx, 0.52, fx - 0.23, 0.57); c.quadraticCurveTo(fx - 0.3, 0.5, fx - 0.25, 0.36); c.closePath(); };
      maul(); c.fillStyle = "#fff"; c.fill(); c.beginPath(); c.moveTo(fx - 0.24, 0.455); c.quadraticCurveTo(fx, 0.42, fx + 0.26, 0.455); ink(0.45); maul(); ink(0.85); zahn(fx + 0.17, 0.38, 0.06, 0.26);
    }
  }
}
