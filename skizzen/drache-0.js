// Hicks, der kleine Drache mit Schluckauf (Entwurf 0). Reine Canvas-2D-Zeichnung ohne Importe.
// drawKopf(ctx, x, y, r, o): o = { dir, mood: "" | happy | sad | angry, blink, t,
//   meister: 0..1 (Meister-Animation), tor: 0..1 (Tor-Reaktion), hicks: 0..1 (Zucken beim Super, 1 = gerade gehickst) }
// superPlan / superOrt: Bahn des Supers "Schluckauf" (rein aus Start, Ziel und Zeit). drawSpur: seine Spur.
const INK = "#0a1230", TAU = Math.PI * 2;
export const FARBE = { haut: "#17bfae", tief: "#0a7d88", hell: "#7ff0d6", schnauze: "#d6f8d2", flosse: "#ff7430", flosseHell: "#ffb63d", horn: "#fff0c4", hornTief: "#e3b978", backe: "#ff6f8e", super: "#b9f227" };
const F = FARBE, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k;
const weich = k => { k = clamp(k); return k * k * (3 - 2 * k); };
const kreis = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); };
const ell = (c, x, y, a, b, w = 0) => { c.beginPath(); c.ellipse(x, y, a, b, w, 0, TAU); };
const linie = (c, w, col = INK) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
const teil = (c, col, w) => { c.fillStyle = col; c.fill(); linie(c, w); };

// ---------- Haltung: alles, was sich bewegt, als Zahlen ----------
// backen 0..1.4, ohr (Winkel, + = hoch), mund, augen, brau (+ böse, - traurig), y (Hüpfer), sx/sy (Stauchen), rauch, rot
function haltung(o) {
  const t = o.t || 0, m = o.mood || "";
  let p = { backen: 0.98 + 0.07 * Math.sin(t * 2.6), ohr: 0.02 + 0.05 * Math.sin(t * 2.6), mund: "zu", augen: "auf", blick: 0, brau: 0, y: 0, sx: 1, sy: 1, rauch: 0.5, rot: 0.4, flamme: 0, extra: "" };
  if (m === "happy") p = { ...p, backen: 0.42, ohr: 0.42 + 0.07 * Math.sin(t * 7), mund: "lachen", augen: "froh", rauch: 0, rot: 0.6, flamme: 1 };
  if (m === "sad") p = { ...p, backen: 0.12, ohr: -0.72, mund: "traurig", augen: "traurig", brau: -1, rauch: 0.35, rot: 0.15 };
  if (m === "angry") p = { ...p, backen: 1.32 + 0.05 * Math.sin(t * 16), ohr: 0.3, mund: "knirsch", augen: "boese", brau: 1, rauch: 1, rot: 0.95 };
  if (o.hicks > 0) { const k = clamp(o.hicks); p = { ...p, backen: lerp(p.backen, 0.25, k), ohr: lerp(p.ohr, 0.75, k), mund: k > 0.35 ? "hicks" : p.mund, augen: k > 0.35 ? "gross" : p.augen, y: -0.16 * k, sy: 1 + 0.07 * k, sx: 1 - 0.05 * k }; }
  if (o.meister != null) { // Luft holen, anhalten, Hicks, und dann klappt es doch: eine winzige Flamme
    const k = o.meister % 1;
    if (k < 0.25) { const q = weich(k / 0.25); p = { ...p, backen: lerp(0.5, 0.1, q), ohr: lerp(0, -0.3, q), mund: "sog", augen: "zu", rauch: 0, sy: 1 + 0.05 * q, sx: 1 - 0.03 * q, extra: "sog" }; }
    else if (k < 0.52) { const q = weich((k - 0.25) / 0.2); p = { ...p, backen: lerp(0.3, 1.5, q), ohr: lerp(-0.3, 0.15, q), mund: "zu", augen: "schiel", rauch: 0, rot: 1, sy: 1 - 0.05 * q, sx: 1 + 0.04 * q, extra: "druck" }; }
    else if (k < 0.72) { const q = (k - 0.52) / 0.2; p = { ...p, backen: 0.2, ohr: 0.85 - q * 0.2, mund: "hicks", augen: "gross", rauch: 0, y: -0.2 * Math.sin(Math.min(1, q + 0.3) * Math.PI), sy: 1.08, sx: 0.95, extra: "ring", q }; }
    else { const q = (k - 0.72) / 0.28; p = { ...p, backen: 0.55, ohr: 0.4, mund: "stolz", augen: "hin", rauch: 0, rot: 0.8, flamme: 1 + 0.12 * Math.sin(t * 14), extra: "glanz", q }; }
  }
  if (o.tor != null) { // Jubel, Feuer soll kommen, es kommt ein Funken-Konfetti, danach qualmt es verlegen aus den Ohren
    const k = o.tor % 1;
    if (k < 0.22) p = { ...p, backen: 0.4, ohr: 0.5, mund: "staun", augen: "stern", rauch: 0, y: 0.03, sy: 0.95, sx: 1.04 };
    else if (k < 0.45) p = { ...p, backen: 1.4, ohr: 0.1, mund: "zu", augen: "zusammen", rauch: 0, rot: 1, y: -0.08, extra: "druck" };
    else if (k < 0.74) { const q = (k - 0.45) / 0.29; p = { ...p, backen: 0.25, ohr: 0.85, mund: "speien", augen: "froh", rauch: 0, y: -0.22, sy: 1.06, sx: 0.97, extra: "konfetti", q }; }
    else p = { ...p, backen: 0.5, ohr: 0.12, mund: "verlegen", augen: "seite", rauch: 0, rot: 1, extra: "ohrqualm", q: (k - 0.74) / 0.26 };
  }
  return p;
}

// ---------- Kleine Teile ----------
function wolke(c, x, y, s, lw, col = "#f3f7ff") {
  const bogen = [[-0.62, 0.12, 0.48], [0, -0.22, 0.62], [0.62, 0.1, 0.5], [0.05, 0.28, 0.55]];
  c.fillStyle = INK; for (const [u, v, q] of bogen) { kreis(c, x + u * s, y + v * s, q * s + lw); c.fill(); }
  c.fillStyle = col; for (const [u, v, q] of bogen) { kreis(c, x + u * s, y + v * s, q * s); c.fill(); }
  c.fillStyle = "rgba(120,140,190,.35)"; ell(c, x + 0.1 * s, y + 0.5 * s, 0.6 * s, 0.18 * s); c.fill();
}
function flamme(c, x, y, s, lw, t = 0, rand = true) {
  const w = Math.sin(t * 13) * 0.12 * s;
  const f = (k, dy) => { c.beginPath(); c.moveTo(x, y + dy); c.bezierCurveTo(x - 0.75 * s * k, y + dy, x - 0.62 * s * k, y - 0.75 * s * k, x + w * k, y - 1.75 * s * k); c.bezierCurveTo(x + 0.16 * s * k, y - 1.1 * s * k, x + 0.85 * s * k, y - 0.8 * s * k, x + 0.62 * s * k, y - 0.28 * s * k + dy); c.quadraticCurveTo(x + 0.45 * s * k, y + dy, x, y + dy); c.closePath(); };
  f(1, 0); if (rand) { linie(c, lw * 2.6, "#fff"); } teil(c, "#ff5a1f", lw);
  f(0.66, -0.06 * s); c.fillStyle = "#ffc22e"; c.fill(); f(0.34, -0.1 * s); c.fillStyle = "#fffbe0"; c.fill();
}
function zacken(c, x, y, r1, r2, n, w = 0) { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = w + i * Math.PI / n, q = i % 2 ? r1 : r2; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); }

// Ohrflosse: Fächer mit drei Strahlen. s = Seite, a = Winkel (hoch/tief), k = Größe
function flosse(c, r, lw, s, a, k, lage) {
  c.save(); c.translate(s * r * 0.8, -r * 0.2); c.scale(s * k, k); c.rotate(-a);
  const p = () => { c.beginPath(); c.moveTo(-r * 0.12, r * 0.28); c.lineTo(-r * 0.12, -r * 0.32); c.bezierCurveTo(r * 0.12, -r * 0.62, r * 0.42, -r * 0.84, r * 0.62, -r * 0.8); c.bezierCurveTo(r * 0.76, -r * 0.76, r * 0.68, -r * 0.54, r * 0.62, -r * 0.46); c.bezierCurveTo(r * 0.86, -r * 0.42, r * 0.92, -r * 0.16, r * 0.66, -r * 0.1); c.bezierCurveTo(r * 0.78, r * 0.06, r * 0.66, r * 0.28, r * 0.46, r * 0.24); c.quadraticCurveTo(r * 0.2, r * 0.2, -r * 0.12, r * 0.28); c.closePath(); };
  p();
  if (lage === 0) linie(c, lw * 2.8 + lw, "#fff");
  else {
    const g = c.createLinearGradient(0, 0, r * 0.9, -r * 0.3); g.addColorStop(0, "#e2482a"); g.addColorStop(0.45, F.flosse); g.addColorStop(1, F.flosseHell);
    teil(c, g, lw);
    c.save(); p(); c.clip(); c.lineCap = "round";
    if (!(r < 20)) for (const [u, v] of [[0.56, -0.66], [0.7, -0.26], [0.52, 0.12]]) { c.beginPath(); c.moveTo(0, -r * 0.05); c.quadraticCurveTo(u * r * 0.5, v * r * 0.62 - r * 0.05, u * r, v * r); linie(c, r * 0.07, "#cf4022"); }
    c.restore(); p(); linie(c, lw);
  }
  c.restore();
}
function horn(c, r, lw, x, y, w, k, lage) {
  c.save(); c.translate(x * r, y * r); c.rotate(w); c.scale(k, k);
  const p = () => { c.beginPath(); c.moveTo(-r * 0.19, r * 0.14); c.quadraticCurveTo(-r * 0.2, -r * 0.22, r * 0.05, -r * 0.48); c.quadraticCurveTo(r * 0.14, -r * 0.54, r * 0.16, -r * 0.42); c.quadraticCurveTo(r * 0.12, -r * 0.16, r * 0.2, r * 0.14); c.closePath(); };
  p(); if (lage === 0) linie(c, lw * 3.8, "#fff");
  else { teil(c, F.horn, lw); c.save(); p(); c.clip(); for (const v of [-0.02, -0.2]) { c.beginPath(); c.moveTo(-r * 0.24, r * (v + 0.02)); c.quadraticCurveTo(0, r * (v + 0.12), r * 0.24, r * (v - 0.04)); linie(c, r * 0.05, F.hornTief); } c.restore(); p(); linie(c, lw); }
  c.restore();
}
// Kamm: drei runde Zacken vom Scheitel nach hinten
function kamm(c, r, lw, lage, wipp) {
  for (const [a, s] of [[-2.5, 0.24], [-1.5, 0.37]]) {
    c.save(); c.rotate(a + Math.PI / 2); c.translate(0, -r * 0.94); c.rotate(-0.28 + wipp);
    const p = () => { c.beginPath(); c.moveTo(-s * r * 0.85, r * 0.12); c.quadraticCurveTo(-s * r * 0.75, -s * r * 0.8, 0, -s * r * 1.45); c.quadraticCurveTo(s * r * 0.75, -s * r * 0.8, s * r * 0.85, r * 0.12); c.closePath(); };
    p(); if (lage === 0) linie(c, lw * 3.8, "#fff"); else { teil(c, F.flosse, lw); ell(c, -s * r * 0.18, -s * r * 0.55, s * r * 0.17, s * r * 0.42, 0.25); c.fillStyle = F.flosseHell; c.fill(); }
    c.restore();
  }
}

// ---------- Kopf ----------
export function drawKopf(ctx, x, y, r, o = {}) {
  const c = ctx, dir = o.dir || 1, klein = r < 20, lw = klein ? Math.max(1.3, r * 0.095) : Math.max(2, r * 0.085), t = o.t || 0, p = haltung(o);
  c.save(); c.lineJoin = c.lineCap = "round";
  c.translate(x, y + p.y * r); c.scale(dir * p.sx, p.sy);
  const wipp = 0.05 * Math.sin(t * 2.6) + p.ohr * 0.1;
  const bx = 0.64 + 0.1 * p.backen, by = 0.36 - 0.02 * p.backen, br = 0.3 + 0.13 * p.backen;   // Backen
  // hinten: Flossen, Kamm, Hörner; erst alle weißen Ränder, dann die Flächen
  for (const l of [0, 1]) {
    flosse(c, r, lw, -1, p.ohr, 1, l); flosse(c, r, lw, 1, p.ohr, 0.86, l);
    kamm(c, r, lw, l, wipp * 0.6);
    if (l === 0) { c.fillStyle = "#fff"; kreis(c, 0, 0, r + lw * 1.4); c.fill(); for (const s of [-1, 1]) { kreis(c, s * bx * r, by * r, br * r + lw * 1.4); c.fill(); } }
    horn(c, r, lw, -0.42, -0.86, -0.42, 0.98, l); horn(c, r, lw, 0.62, -0.75, 0.55, 0.88, l);
  }
  // Kopf und Backen als eine Form
  c.fillStyle = INK; kreis(c, 0, 0, r); c.fill(); for (const s of [-1, 1]) { kreis(c, s * bx * r, by * r, br * r); c.fill(); }
  const g = c.createRadialGradient(-dir * r * 0.32, -r * 0.42, r * 0.1, 0, 0, r * 1.22);
  g.addColorStop(0, "#63e8cf"); g.addColorStop(0.55, F.haut); g.addColorStop(1, "#0c8f93");
  const innen = () => { c.beginPath(); c.arc(0, 0, r - lw, 0, TAU); for (const s of [-1, 1]) { c.moveTo(s * bx * r + br * r - lw, by * r); c.arc(s * bx * r, by * r, br * r - lw, 0, TAU); } };
  innen(); c.fillStyle = g; c.fill();
  c.save(); innen(); c.clip();
  // Schuppen auf der Stirn und Glanz
  if (!klein) {
    c.globalAlpha = 0.55; for (const [u, v, s] of [[-0.12, -0.72, 0.1], [0.12, -0.7, 0.1], [0, -0.55, 0.1], [-0.7, -0.1, 0.09], [-0.8, -0.27, 0.075]]) { c.beginPath(); c.arc(u * r, v * r, s * r, 0.15, Math.PI - 0.15); linie(c, r * 0.045, F.tief); }
    c.globalAlpha = 0.75; ell(c, -dir * r * 0.56, -r * 0.5, r * 0.09, r * 0.22, dir * 0.75); c.fillStyle = "#d9fff2"; c.fill(); c.globalAlpha = 1;
  }
  // pralle Backen: Röte, Falte innen, Glanzpunkt
  for (const s of [-1, 1]) {
    const k = p.rot, m = br * (0.5 + 0.2 * k); c.fillStyle = `rgb(255,${Math.round(168 - 70 * k)},${Math.round(150 - 18 * k)})`; ell(c, (bx * s + s * 0.02) * r, by * r, m * r, m * r * 0.92); c.fill();
    if (p.backen > 0.3) { c.beginPath(); c.arc(s * bx * r, by * r, br * r * 0.97, s > 0 ? Math.PI * 1.12 : -Math.PI * 0.5, s > 0 ? Math.PI * 1.5 : -Math.PI * 0.12); linie(c, r * 0.05, F.tief); ell(c, (s * bx - dir * 0.12) * r, (by - br * 0.52) * r, br * r * 0.26, br * r * 0.15, -dir * 0.4); c.fillStyle = "rgba(255,255,255,.85)"; c.fill(); }
  }
  c.restore();
  gesicht(c, r, lw, p, o, klein, t);
  if (p.extra || p.rauch > 0) beiwerk(c, r, lw, p, klein, t);
  c.restore();
}

function gesicht(c, r, lw, p, o, klein, t) {
  const fx = 0.14 * r, sy = 0.38 * r;
  // Augen: groß, dicht über der Schnauze
  const ey = -0.17 * r, ab = (klein ? 0.33 : 0.3) * r, es = (klein ? 0.34 : 0.275) * r;
  for (const s of [-1, 1]) {
    const ex = fx + s * ab, A = o.blink && p.augen !== "froh" ? "zu" : p.augen, g = A === "gross" || A === "stern" ? 1.14 : 1;
    if (A === "froh") { c.beginPath(); c.arc(ex, ey + es * 0.35, es * 0.72, Math.PI * 1.08, Math.PI * 1.92); linie(c, lw * 1.05); continue; }
    if (A === "zu") { c.beginPath(); c.arc(ex, ey - es * 0.2, es * 0.72, Math.PI * 0.12, Math.PI * 0.88); linie(c, lw * 1.0); continue; }
    if (A === "zusammen") { c.beginPath(); c.moveTo(ex + s * es * 0.6, ey - es * 0.5); c.lineTo(ex - s * es * 0.55, ey); c.lineTo(ex + s * es * 0.6, ey + es * 0.5); linie(c, lw * 1.05); continue; }
    ell(c, ex, ey, es * 0.86 * g, es * 1.08 * g); c.fillStyle = "#fff"; c.fill();
    c.save(); c.clip();
    let px = 0.3, py = 0.05, q = 0.6;
    if (A === "schiel") { px = -s * 0.32 + 0.08; py = 0.42; q = 0.5; }
    if (A === "hin") { px = 0.44; py = 0.4; q = 0.56; }
    if (A === "gross") { px = 0.05; py = 0; q = 0.36; }
    if (A === "seite") { px = -0.42; py = -0.2; q = 0.52; }
    if (A === "traurig") { px = 0.16; py = 0.25; q = 0.66; }
    if (A === "boese") { px = 0.24; py = 0.3; q = 0.52; }
    const X = ex + px * es, Y = ey + py * es;
    if (A === "stern") { zacken(c, ex, ey, es * 0.36, es * 0.86, 5, -Math.PI / 2); teil(c, "#ffd42e", lw * 0.5); }
    else {
      ell(c, X, Y, es * q, es * q * 1.12); c.fillStyle = INK; c.fill();
      if (!klein && q > 0.45) { c.beginPath(); c.arc(X, Y + es * 0.04, es * q * 0.72, 0.35, Math.PI - 0.35); linie(c, es * 0.15, "#ff9a2e"); }
      kreis(c, X - es * q * 0.28 * (o.dir || 1), Y - es * q * 0.42, es * q * 0.34); c.fillStyle = "#fff"; c.fill();
    }
    if (p.brau) { // Lid
      const h = p.brau > 0 ? [[-1.2, s > 0 ? 0.3 : -0.78], [1.2, s > 0 ? -0.78 : 0.3]] : [[-1.2, s > 0 ? -0.72 : -0.12], [1.2, s > 0 ? -0.12 : -0.72]];
      c.beginPath(); c.moveTo(ex - es * 1.2, ey - es * 1.5); h.forEach(([u, v]) => c.lineTo(ex + u * es, ey + v * es)); c.lineTo(ex + es * 1.2, ey - es * 1.5); c.closePath(); teil(c, "#12a79d", lw * 0.9);
    }
    c.restore();
    ell(c, ex, ey, es * 0.86 * g, es * 1.08 * g); linie(c, lw * 0.75);
  }
  // Brauenwülste
  if (!klein && p.augen !== "zusammen" && !p.brau) for (const s of [-1, 1]) { const h = p.augen === "gross" || p.augen === "stern" ? 0.2 : 0; c.beginPath(); const ex = fx + s * ab; c.moveTo(ex - es * 0.5, ey - es * (1.42 + h - s * 0.05)); c.quadraticCurveTo(ex, ey - es * (1.68 + h), ex + es * 0.5, ey - es * (1.42 + h + s * 0.05)); linie(c, lw * 0.95, F.tief); }
  // Schnauze
  const auf = { lachen: 0.13, speien: 0.15, staun: 0.06, hicks: 0.05, stolz: 0.02 }[p.mund] || 0;
  ell(c, fx + r * 0.04, sy + auf * r * 0.75, r * (0.47 + auf * 0.15), r * (0.31 + auf)); c.fillStyle = F.schnauze; c.fill(); linie(c, lw * 0.7);
  if (!klein) for (const s of [-1, 1]) { ell(c, fx + r * (0.05 + s * 0.17), sy - r * 0.17, r * 0.055, r * 0.038, s * 0.4); c.fillStyle = INK; c.fill(); }
  // Rußfleck vom letzten Versuch
  if (!klein) { c.globalAlpha = 0.28; c.fillStyle = INK; ell(c, fx + r * 0.36, sy - r * 0.03, r * 0.07, r * 0.05, 0.4); c.fill(); ell(c, fx + r * 0.29, sy + r * 0.05, r * 0.035, r * 0.03); c.fill(); c.globalAlpha = 1; }
  const mx = fx + r * 0.05, my = sy + r * 0.05, zahn = (u, v, h) => { c.beginPath(); c.moveTo(u - r * 0.05, v); c.lineTo(u + r * 0.05, v); c.lineTo(u, v + h * r); c.closePath(); teil(c, "#fff", lw * 0.45); };
  c.beginPath();
  switch (p.mund) {
    case "zu": // Lippen fest zusammen, damit kein Hicks herauskommt
      c.moveTo(mx - r * 0.17, my + r * 0.05); c.quadraticCurveTo(mx - r * 0.09, my - r * 0.04, mx, my + r * 0.045); c.quadraticCurveTo(mx + r * 0.09, my + r * 0.12, mx + r * 0.17, my + r * 0.01); linie(c, lw * 0.95);
      zahn(mx + r * 0.1, my + r * 0.065, 0.1); break;
    case "lachen": case "speien": {
      const h = p.mund === "speien" ? 0.35 : 0.32;
      const maul = () => { c.beginPath(); c.moveTo(mx - r * 0.29, my - r * 0.06); c.quadraticCurveTo(mx, my + r * 0.03, mx + r * 0.29, my - r * 0.06); c.quadraticCurveTo(mx + r * 0.26, my + r * h, mx, my + r * h); c.quadraticCurveTo(mx - r * 0.26, my + r * h, mx - r * 0.29, my - r * 0.06); c.closePath(); }; maul(); c.fillStyle = "#7a1f2b"; c.fill();
      c.save(); c.clip(); ell(c, mx, my + r * h, r * 0.2, r * 0.14); c.fillStyle = "#ff6f8e"; c.fill(); c.restore(); maul(); linie(c, lw * 0.8);
      zahn(mx - r * 0.17, my - r * 0.02, 0.1); zahn(mx + r * 0.17, my - r * 0.02, 0.1);
      if (p.flamme) flamme(c, mx, my + r * 0.27, r * 0.15, lw * 0.5, t, false);
      break;
    }
    case "traurig": c.arc(mx, my + r * 0.2, r * 0.16, Math.PI * 1.15, Math.PI * 1.85); linie(c, lw * 0.95); break;
    case "knirsch": c.roundRect(mx - r * 0.24, my - r * 0.05, r * 0.48, r * 0.17, r * 0.06); teil(c, "#fff", lw * 0.8); c.beginPath(); for (const u of [-0.1, 0.02, 0.14]) { c.moveTo(mx + u * r - r * 0.02, my - r * 0.04); c.lineTo(mx + u * r - r * 0.02, my + r * 0.11); } linie(c, lw * 0.4); break;
    case "sog": case "hicks": case "staun": { const q = p.mund === "sog" ? 0.075 : p.mund === "hicks" ? 0.15 : 0.13; ell(c, mx, my + r * 0.07, r * q, r * q * 1.1); teil(c, "#7a1f2b", lw * 0.8); if (p.mund !== "sog") { ell(c, mx, my + r * 0.14, r * 0.08, r * 0.045); c.fillStyle = "#ff6f8e"; c.fill(); } break; }
    case "stolz": c.moveTo(mx - r * 0.16, my + r * 0.02); c.quadraticCurveTo(mx + r * 0.06, my + r * 0.22, mx + r * 0.27, my - r * 0.03); linie(c, lw * 0.95); zahn(mx + r * 0.02, my + r * 0.1, 0.09); break;
    case "verlegen": c.moveTo(mx - r * 0.19, my + r * 0.06); for (let i = 1; i <= 4; i++) c.quadraticCurveTo(mx + r * (-0.19 + (i - 0.5) * 0.095), my + r * (i % 2 ? -0.03 : 0.15), mx + r * (-0.19 + i * 0.095), my + r * 0.06); linie(c, lw * 0.9); break;
  }
  if (p.augen === "traurig" && !klein) { const u = fx - ab - es * 0.35, v = ey + es * 1.3 + r * 0.05 * Math.sin(t * 2); c.beginPath(); c.moveTo(u, v - r * 0.13); c.quadraticCurveTo(u + r * 0.12, v + r * 0.06, u, v + r * 0.08); c.quadraticCurveTo(u - r * 0.12, v + r * 0.06, u, v - r * 0.13); c.closePath(); teil(c, "#8fe4ff", lw * 0.5); }
}

function beiwerk(c, r, lw, p, klein, t) {
    // Rauchwölkchen aus der Nase
  if (p.rauch > 0 && !klein) { const ph = (t * 0.55) % 1, s = r * (0.09 + 0.1 * ph) * (0.7 + 0.5 * p.rauch); c.globalAlpha = clamp((1 - ph) * 3); wolke(c, r * (1.3 + 0.22 * ph), r * (0.12 - 0.4 * ph), s, lw * 0.6); if (p.rauch > 0.8) wolke(c, -r * (1.36 + 0.2 * ph), r * (0.12 - 0.4 * ph), s, lw * 0.6); c.globalAlpha = 1; }
  const q = p.q || 0;
  if (p.extra === "sog") for (const [v, l, b] of [[-0.02, 0.5, -0.22], [0.46, 0.72, 0], [0.92, 0.5, 0.2]]) { const w = r * 1.16; for (const [q, col] of [[lw * 2.1, INK], [lw * 1.0, "#fff"]]) { c.beginPath(); c.moveTo(w + r * l, r * (v + b)); c.quadraticCurveTo(w + r * l * 0.5, r * v, w, r * (0.46 + (v - 0.46) * 0.55)); linie(c, q, col); } }
  if (p.extra === "druck") for (const [a, l] of [[-2.0, 0.24], [-1.15, 0.24], [2.75, 0.2], [0.42, 0.2]]) { c.beginPath(); const R = 1.36; c.moveTo(Math.cos(a) * r * R, Math.sin(a) * r * R); c.lineTo(Math.cos(a) * r * (R + l), Math.sin(a) * r * (R + l)); linie(c, lw * 1.9); linie(c, lw * 0.9, "#ffe14d"); }
  if (p.extra === "ring") rauchring(c, r * (1.16 + q * 0.6), r * (0.4 - q * 0.3), r * (0.26 + q * 0.22), lw, "#f3f7ff");
  if (p.extra === "glanz") { const h = c.createRadialGradient(1.36 * r, 0.42 * r, 0, 1.36 * r, 0.42 * r, 0.75 * r); h.addColorStop(0, "rgba(255,225,77,.85)"); h.addColorStop(1, "rgba(255,190,40,0)"); c.fillStyle = h; kreis(c, 1.36 * r, 0.42 * r, 0.75 * r); c.fill(); flamme(c, 1.36 * r, 0.76 * r, 0.4 * r * p.flamme, lw * 0.9, t, true); }
  if (p.extra === "glanz") for (const [u, v, s] of [[1.72, 0.1, 0.13], [0.98, 0.98, 0.1], [1.78, 0.72, 0.1]]) { zacken(c, u * r, v * r, r * s * 0.35, r * s * (1 + 0.25 * Math.sin(t * 5 + u * 9)), 4); linie(c, lw); c.fillStyle = "#ffe14d"; c.fill(); }
  if (p.extra === "konfetti") {
    const cols = ["#ffe14d", F.super, "#ff6f8e", "#ff9a2e", "#7fe3ff"];
for (let i = 0; i < 30; i++) { const a = -1.0 + 1.3 * ((i * 0.7549) % 1), d = r * (0.95 + 1.35 * ((i * 0.5698 + 0.2) % 1)) * (0.55 + 0.75 * q), X = r * 0.3 + Math.cos(a) * d, Y = r * 0.42 + Math.sin(a) * d + q * q * r * 0.25, s = r * (0.06 + 0.055 * ((i * 0.37) % 1) + 0.035 * d / r); c.save(); c.translate(X, Y); c.rotate(i * 1.7 + q * 5); if (i % 3 === 0) { zacken(c, 0, 0, s * 0.55, s * 1.35, 5); } else if (i % 3 === 1) { c.beginPath(); c.roundRect(-s * 1.1, -s * 0.5, s * 2.2, s, s * 0.3); } else kreis(c, 0, 0, s * 0.75); teil(c, cols[i % 5], lw * 0.5); c.restore(); }
  }
  if (p.extra === "ohrqualm") for (const s of [-1, 1]) for (const k of [0, 1]) { const u = (q * 0.6 + k * 0.5) % 1; wolke(c, s * r * (1.3 + 0.16 * u), -r * (0.62 + 0.55 * u), r * (0.13 + 0.09 * u), lw * 0.7); }
}
function rauchring(c, x, y, s, lw, col) { ell(c, x, y, s * 0.72, s, 0.2); linie(c, s * 0.4 + lw * 2, INK); linie(c, s * 0.4, col); c.beginPath(); c.ellipse(x + s * 0.03, y + s * 0.05, s * 0.72, s, 0.2, 0, Math.PI * 0.7); linie(c, s * 0.12, "#bac8e6"); }

// ---------- Super "Schluckauf" ----------
export const HICKS = { ruck: 1900, halt: [0.3, 0.24], schuss: 1750, stopps: [0.36, 0.72], hoch: 430, tief: 560, nah: 460, vorTor: 150 };
/** Plan der Bahn beim Auslösen: Liste { t0, t1, x0, y0, x1, y1, art: ruck | halt }. ziel = Punkt im Tor, linie = Torlinie */
export function superPlan(x, y, ziel, linieX) {
  const s = Math.sign(ziel.x - x) || 1, rest = Math.abs(linieX - x), out = []; let t = 0, X = x, Y = y;
  const punkte = rest < HICKS.nah ? [[x + s * rest * 0.4, HICKS.tief]] : HICKS.stopps.map((k, i) => [x + s * Math.min(rest * k, rest - HICKS.vorTor * (2 - i)), i ? HICKS.tief : HICKS.hoch]);
  const zu = (a, b, v) => { const d = Math.sqrt((a - X) ** 2 + (b - Y) ** 2) / v; out.push({ art: "ruck", t0: t, t1: t + d, x0: X, y0: Y, x1: a, y1: b }); t += d; X = a; Y = b; };
  punkte.forEach(([a, b], i) => { zu(a, b, HICKS.ruck); out.push({ art: "halt", t0: t, t1: t + HICKS.halt[i], x0: X, y0: Y, x1: X, y1: Y }); t += HICKS.halt[i]; });
  zu(ziel.x, ziel.y, HICKS.schuss); return out;
}
export function superOrt(plan, t) { const s = plan.find(q => t < q.t1) || plan[plan.length - 1], k = clamp((t - s.t0) / (s.t1 - s.t0)); return { x: lerp(s.x0, s.x1, k), y: lerp(s.y0, s.y1, k), s, k }; }

/** Spur: je Ruck ein Gummiband-Strahl, an jedem Halt bleibt ein Hicks-Stern stehen, ein Ring zeigt den nächsten Halt */
export function drawSpur(c, plan, t, r, wort = "") {
  const jetzt = superOrt(plan, t); c.save(); c.lineCap = c.lineJoin = "round";
  // nächster Halt
  const next = plan.find(s => s.art === "halt" && s.t0 > t);
  if (next) { const p = 1 + 0.07 * Math.sin(t * 15); kreis(c, next.x0, next.y0, r * 1.7 * p); c.fillStyle = "rgba(246,255,208,.4)"; c.fill(); linie(c, 15); c.setLineDash([17, 13]); linie(c, 8, F.super); c.setLineDash([]); }
  plan.forEach(s => {
    if (s.art !== "ruck" || s.t0 > t) return;
    const e = t < s.t1 ? jetzt : { x: s.x1, y: s.y1 }, alt = Math.max(0, t - s.t1), a = clamp(1 - alt / 0.75); if (a <= 0) return;
    const dx = e.x - s.x0, dy = e.y - s.y0, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, w = r * 1.05 * a;
    const n = 12, L = [], R = [];
    for (let i = 0; i <= n; i++) { const k = i / n, q = w * (0.1 + 0.9 * k) * (1 + 0.26 * Math.sin(k * 21 - t * 18) * k); L.push([s.x0 + dx * k + nx * q, s.y0 + dy * k + ny * q]); R.unshift([s.x0 + dx * k - nx * q, s.y0 + dy * k - ny * q]); }
    c.beginPath(); [...L, ...R].forEach(([u, v]) => c.lineTo(u, v)); c.closePath(); linie(c, 11); c.fillStyle = "#56c81a"; c.fill();
    c.save(); c.clip(); c.beginPath(); c.moveTo(s.x0, s.y0); c.lineTo(e.x, e.y); linie(c, w * 1.05, F.super); linie(c, w * 0.42, "#f6ffd0"); c.restore();
    // Kohlensäure-Bläschen
    for (let i = 0; i < 6; i++) { const k = (i + 0.5) / 6, z = (i * 0.618) % 1, S = (i % 2 ? 1 : -1) * r * (1.15 + z * 0.5), q = r * (0.22 + 0.2 * z) * a; kreis(c, s.x0 + dx * k + nx * S, s.y0 + dy * k + ny * S - alt * 60, q); teil(c, i % 3 ? "#e9ffb0" : "#fff", 4); }
  });
  plan.forEach((s, i) => {
    if (s.art !== "halt" || t < s.t0) return;
    const al = t - s.t0, a = clamp(1 - (t - s.t1) / 0.45); if (a <= 0) return;
    const auf = Math.min(1, al / 0.07), q = r * (1.55 + 0.2 * auf) * (t > s.t1 ? 0.5 + 0.5 * a : 1);
    c.globalAlpha = Math.min(1, a * 1.6); zacken(c, s.x0, s.y0, q * 1.02, q * 1.55, 11, 0.2 + i); linie(c, 9); c.fillStyle = F.super; c.fill(); zacken(c, s.x0, s.y0, q * 0.85, q * 1.14, 11, 0.2 + i); c.fillStyle = "#f9ffd9"; c.fill();
    if (wort) { c.save(); c.translate(s.x0, s.y0 - q * 1.95); c.rotate(i % 2 ? 0.08 : -0.1); c.font = `900 ${r * 1.5}px "Arial Black", Arial, sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 11; c.strokeStyle = INK; c.strokeText(wort, 0, 0); c.fillStyle = "#fff"; c.fillText(wort, 0, 0); c.restore(); }
    c.globalAlpha = 1;
  });
  c.restore();
}
