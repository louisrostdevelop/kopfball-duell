// Vampir, Entwurf 0: "Flatter" - seine Frisur IST eine Fledermaus. Die Haarflügel zeigen die Laune, am Eckzahn steckt eine
// Kirschtomate. Super "Abhängen": Ball wird zur Fledermaus, hängt kopfüber an der Latte, lässt sich ins Tor fallen.
// Reine Canvas-2D-Zeichnung, ohne Zufall und ohne eigenen Zustand (alles aus t bzw. k).
const INK = "#0a1230", TAU = Math.PI * 2;
export const FARBEN = { skin: "#d9c8f6", hair: "#4a1c56", acc: "#ff4a32", blatt: "#35c463", gold: "#ffe14d" };
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), mix = (a, b, k) => a + (b - a) * k;
const weich = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16), q = [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => (f < 0 ? v * (1 + f) : v + (255 - v) * f) | 0);
  return `rgb(${q})`;
}
const circ = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); };
const linie = (c, lw, col = INK) => { c.lineWidth = lw; c.strokeStyle = col; c.stroke(); };
const voll = (c, col, lw) => { c.fillStyle = col; c.fill(); if (lw) linie(c, lw); };

// ---------- Teile ----------
/** Kirschtomate; q: 1 = prall, unter 1 = gequetscht; blick: kleines Gesicht aus */
export function tomate(c, x, y, s, a = 0, lw = s * 0.28, q = 1, weiss = 0) {
  c.save(); c.translate(x, y); c.rotate(a); c.lineJoin = c.lineCap = "round";
  const rund = () => { c.beginPath(); c.ellipse(0, 0, s * (2 - q), s * 0.94 * q, 0, 0, TAU); };
  if (weiss) { rund(); linie(c, weiss, "#fff"); }
  rund(); const g = c.createRadialGradient(-s * 0.35, -s * 0.4, s * 0.1, 0, 0, s * 1.15);
  g.addColorStop(0, "#ff8a62"); g.addColorStop(0.45, "#ff4a32"); g.addColorStop(1, "#d3202a"); voll(c, g, lw);
  kelch(c, 0, -s * 0.8 * q, s, lw);
  c.beginPath(); c.ellipse(-s * 0.42, -s * 0.12, s * 0.15, s * 0.26, 0.5, 0, TAU); c.fillStyle = "rgba(255,255,255,.85)"; c.fill();
  c.restore();
}
function kelch(c, x, y, s, lw) {
  c.beginPath();
  for (let k = 0; k < 5; k++) { const w = -Math.PI * 1.06 + k * Math.PI * 0.53 + Math.PI, l = s * (k % 2 ? 0.62 : 0.74); c.moveTo(x, y); c.lineTo(x + Math.cos(w) * l * 1.05, y + Math.sin(Math.abs(w)) * l * 0.5 + s * 0.02); }
  linie(c, lw * 1.9 + s * 0.12); c.moveTo(x, y); c.lineTo(x + s * 0.12, y - s * 0.42); linie(c, lw * 1.9 + s * 0.12); linie(c, s * 0.26, FARBEN.blatt);
}
/** Haarflügel. s: Seite, rot: hoch (+) oder schlapp (-), auf: 0 angelegt .. 1 gespreizt */
function fluegel(c, x, y, r, s, rot, auf, lw, weiss) {
  const cs = Math.cos(rot), sn = Math.sin(rot), w = 0.5 + 0.5 * auf;
  const P = (u, v) => { u *= w; return [x + s * r * (0.5 + u * cs - v * sn), y - r * (0.62 + u * sn + v * cs)]; };
  const bahn = () => {
    c.beginPath(); c.moveTo(...P(-0.5, 0.2)); c.quadraticCurveTo(...P(-0.02, 0.42), ...P(0.36, 0.98));
    c.quadraticCurveTo(...P(0.44, 1.1), ...P(0.52, 0.94));                       // Daumen
    c.quadraticCurveTo(...P(0.92, 0.95), ...P(1.2, 0.5));                         // Finger 1
    c.quadraticCurveTo(...P(0.92, 0.42), ...P(0.94, -0.06));                      // Bogen, Finger 2
    c.quadraticCurveTo(...P(0.66, 0.02), ...P(0.5, -0.36));                       // Bogen, Finger 3
    c.lineTo(...P(-0.2, -0.42)); c.closePath();
  };
  if (weiss) { bahn(); linie(c, lw * 3, "#fff"); return; }
  bahn(); const a = P(0, 0), b = P(1.1, 0.5), g = c.createLinearGradient(...a, ...b);
  g.addColorStop(0, "#b81d3c"); g.addColorStop(0.45, FARBEN.acc); g.addColorStop(1, "#ff8a4a"); c.fillStyle = g; c.fill();
  c.save(); bahn(); c.clip();
  const h = P(0.44, 0.95);                                                        // Finger: dunkle Haarsträhnen
  if (r > 17) for (const [u, v, m, n] of [[0.94, -0.06, 0.8, 0.5], [0.5, -0.36, 0.44, 0.3]]) { c.beginPath(); c.moveTo(...h); c.quadraticCurveTo(...P(m, n), ...P(u, v)); linie(c, lw * 1.5); linie(c, lw * 0.55, "#7d3a8c"); }
  c.beginPath(); c.moveTo(...P(-0.6, 0.1)); c.quadraticCurveTo(...P(0.1, 0.3), ...P(0.42, 0.98)); c.quadraticCurveTo(...P(0.92, 0.95), ...P(1.2, 0.5)); if (r > 17) linie(c, r * 0.36); linie(c, r * 0.36 - lw * 1.2, FARBEN.hair);
  c.restore();
  bahn(); linie(c, lw);
}
/** Eckzahn, leicht gebogen */
function zahn(c, x, y, b, l, lw) { c.beginPath(); c.moveTo(x - b, y); c.quadraticCurveTo(x - b * 0.7, y + l * 0.7, x, y + l); c.quadraticCurveTo(x + b * 0.7, y + l * 0.7, x + b, y); c.closePath(); voll(c, "#fff", lw); }

// ---------- Kopf ----------
// o: { dir, mood: "" | happy | sad | angry, blink, t, fl: Flügel hoch (überschreibt Laune), auf: Spreizung,
//      falt: 0..1 Haarflügel wie ein Umhang vors Gesicht, tom: "voll" | "kelch" | "keine", auge: Blickwinkel }
export function drawKopf(c, x, y, r, o = {}) {
  const dir = o.dir || 1, m = o.mood || "", t = o.t || 0, lw = Math.max(1.15, r * 0.085), klein = r < 34, mini = r < 17, falt = clamp(o.falt || 0, 0, 1);
  const X = u => x + dir * r * u, Y = v => y + r * v;
  const schlag = { "": Math.sin(t * 2.4) * 0.05, happy: -0.02 + Math.sin(t * 13) * 0.24, sad: -1.12 + Math.sin(t * 2) * 0.03, angry: 0.3 + Math.sin(t * 24) * 0.02 }[m];
  const rot = o.fl ?? schlag, auf = o.auf ?? { "": 0.86, happy: 1.12, sad: 0.62, angry: 0.74 }[m];
  c.save(); c.lineJoin = c.lineCap = "round";

  // Hinten: Haarflügel und spitze Ohren, erst alle weißen Sticker-Ränder, dann die Flächen
  const ohr = s => { c.beginPath(); c.moveTo(x + s * r * 0.86, Y(-0.16)); c.quadraticCurveTo(x + s * r * 1.1, Y(-0.2), x + s * r * 1.34, Y(-0.34)); c.quadraticCurveTo(x + s * r * 1.28, Y(0.16), x + s * r * 0.9, Y(0.3)); c.closePath(); };
  if (falt < 1) for (const w of [1, 0]) for (const s of [-1, 1]) {
    if (w) { ohr(s); linie(c, lw * 2.9, "#fff"); }
    else { ohr(s); voll(c, FARBEN.skin, lw); c.beginPath(); c.moveTo(x + s * r * 0.98, Y(-0.02)); c.quadraticCurveTo(x + s * r * 1.12, Y(-0.04), x + s * r * 1.21, Y(-0.17)); c.quadraticCurveTo(x + s * r * 1.16, Y(0.08), x + s * r * 0.98, Y(0.16)); c.closePath(); c.fillStyle = "#ff8f9c"; c.fill(); }
  }
  if (falt < 0.12) for (const w of [1, 0]) for (const s of [-1, 1]) fluegel(c, x, y, r, s, rot - falt, auf, lw, w);
  circ(c, x, y, r + lw * 1.4); voll(c, "#fff"); circ(c, x, y, r); voll(c, INK);
  circ(c, x, y, r - lw); const g = c.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r * 1.05);
  g.addColorStop(0, "#f4edff"); g.addColorStop(0.62, FARBEN.skin); g.addColorStop(1, "#a88fd6"); voll(c, g);

  gesicht(c, x, y, r, dir, m, t, lw, klein, o, mini);
  haube(c, x, y, r, dir, m, t, lw);
  if (falt > 0) umhang(c, x, y, r, dir, falt, lw);
  c.restore();
}

function haube(c, x, y, r, dir, m, t, lw) {
  const X = u => x + dir * r * u, Y = v => y + r * v;
  // Haube mit Spitze in der Stirn, dazu die Tolle: steht nach oben, weil er kopfüber schläft
  const kappe = () => {
    c.beginPath(); c.moveTo(X(-0.985), Y(-0.02)); c.quadraticCurveTo(X(-0.86), Y(-0.36), X(-0.52), Y(-0.55));
    c.quadraticCurveTo(X(-0.1), Y(-0.6), X(0.17), Y(-0.2));                        // Spitze (Blickrichtung leicht vorn)
    c.quadraticCurveTo(X(0.34), Y(-0.58), X(0.66), Y(-0.54)); c.quadraticCurveTo(X(0.92), Y(-0.36), X(0.985), Y(-0.02));
    c.arc(x, y, r * 0.985, dir > 0 ? -0.02 : Math.PI + 0.02, dir > 0 ? Math.PI + 0.02 : -0.02, dir > 0); c.closePath();
  };
  const w = Math.sin(t * 3) * 0.04, tolle = () => {
    c.beginPath(); c.moveTo(X(-0.37), Y(-0.9)); c.quadraticCurveTo(X(-0.36), Y(-1.12), X(-0.2 + w), Y(-1.3)); c.quadraticCurveTo(X(-0.12), Y(-1.12), X(-0.04), Y(-1.12));
    c.quadraticCurveTo(X(-0.04), Y(-1.34), X(0.2 + w), Y(-1.52)); c.quadraticCurveTo(X(0.18), Y(-1.24), X(0.26), Y(-1.1));
    c.quadraticCurveTo(X(0.34), Y(-1.2), X(0.5 + w), Y(-1.24)); c.quadraticCurveTo(X(0.42), Y(-1.02), X(0.46), Y(-0.86)); c.closePath();
  };
  c.save(); c.beginPath(); c.rect(x - r * 3, y - r * 3, r * 6, r * 6); c.arc(x, y, r, 0, TAU); c.clip("evenodd"); tolle(); linie(c, lw * 2.9, "#fff"); c.restore();
  tolle(); voll(c, FARBEN.hair, lw);
  kappe(); const g = c.createLinearGradient(0, Y(-1), 0, Y(-0.2)); g.addColorStop(0, FARBEN.hair); g.addColorStop(0.45, "#6b2c79"); g.addColorStop(1, "#35113f"); voll(c, g, lw);
  c.beginPath(); c.moveTo(X(-0.28), Y(-0.9)); c.lineTo(X(-0.25), Y(-1.06)); c.lineTo(X(0.36), Y(-1.04)); c.lineTo(X(0.36), Y(-0.9)); c.closePath(); c.fillStyle = FARBEN.hair; c.fill();   // Tolle und Haube aus einem Guss
  c.beginPath(); c.moveTo(X(0.02), Y(-0.98)); c.quadraticCurveTo(X(0.03), Y(-1.2), X(0.14 + w), Y(-1.33)); linie(c, lw * 0.7, "#8d4a9c");
  c.beginPath(); c.arc(x, y, r * 0.8, Math.PI * 1.2, Math.PI * 1.36); linie(c, lw * 1.1, "rgba(255,214,255,.6)");
  c.beginPath(); c.arc(x, y, r * 0.8, Math.PI * 1.4, Math.PI * 1.42); linie(c, lw * 1.1, "rgba(255,214,255,.6)");
}

function gesicht(c, x, y, r, dir, m, t, lw, klein, o, mini) {
  const fx = x + dir * r * 0.15, ey = y + r * 0.02, gap = r * 0.31, ex0 = r * 0.215, ey0 = r * 0.265, Y = v => y + r * v;
  // Tomatenbäckchen
  c.globalAlpha = 0.5; c.fillStyle = "#ff5f6a"; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(fx + s * r * 0.52, Y(0.36), r * 0.15, r * 0.11, 0, 0, TAU); c.fill(); } c.globalAlpha = 1;
  const blick = o.auge ?? (dir > 0 ? 0 : Math.PI);
  // sehr klein (24 px): nur Augenpunkte im Weiß, Laune über Lider, Mund ein Strich, die Tomate groß
  if (mini && m !== "happy" && !o.blink) {
    for (const s of [-1, 1]) {
      const ex = fx + s * r * 0.32, e = () => { c.beginPath(); c.ellipse(ex, ey, r * 0.27, r * 0.31, 0, 0, TAU); }; e(); voll(c, "#fff"); c.save(); e(); c.clip();
      circ(c, ex + Math.cos(blick) * r * 0.08, ey + r * 0.05, r * 0.16); voll(c, INK);
      const k = (m === "angry" ? -s : m === "sad" ? s : 0) * r * 0.16, h = ey - r * (m ? 0.14 : 0.3); if (m) { c.beginPath(); c.moveTo(ex - r * 0.3, ey - r * 0.5); c.lineTo(ex + r * 0.3, ey - r * 0.5); c.lineTo(ex + r * 0.3, h + (m === "sad" ? k : -k * -1) ); c.lineTo(ex - r * 0.3, h - (m === "sad" ? k : -k * -1)); c.closePath(); voll(c, "#35113f"); }
      c.restore();
    }
  } else for (const s of [-1, 1]) {
    const ex = fx + s * gap;
    if (m === "happy" || o.blink) {
      c.beginPath(); if (m === "happy") c.arc(ex, ey + r * 0.09, r * 0.19, Math.PI * 1.08, Math.PI * 1.92); else c.arc(ex, ey - r * 0.02, r * 0.19, Math.PI * 0.12, Math.PI * 0.88);
      linie(c, lw * 1.15); continue;
    }
    const auge = () => { c.beginPath(); c.ellipse(ex, ey, ex0, ey0, 0, 0, TAU); };
    auge(); voll(c, "#fff"); c.save(); auge(); c.clip();
    const px = ex + Math.cos(blick) * r * 0.075, py = ey + Math.sin(blick) * r * 0.09 + (m === "sad" ? r * 0.05 : r * 0.02), pr = r * (m === "sad" ? 0.16 : 0.145);
    circ(c, px, py, pr); voll(c, INK);
    if (!klein) { c.beginPath(); c.arc(px, py, pr * 0.72, Math.PI * 0.12, Math.PI * 0.88); linie(c, lw * 0.6, "#ff6a4a"); }
    circ(c, px - r * 0.05, py - r * 0.06, r * 0.055); voll(c, "#fff"); if (m === "sad") { circ(c, px + r * 0.06, py + r * 0.05, r * 0.035); voll(c, "#fff"); }
    // Schlafzimmerblick: er ist ja eigentlich nachtaktiv
    const lid = { "": klein ? 0.1 : 0.2, sad: 0.24, angry: 0.3 }[m], nei = { "": 0, sad: -0.13, angry: 0.17 }[m] * s;
    c.beginPath(); c.moveTo(ex - r * 0.3, ey - r * 0.4); c.lineTo(ex + r * 0.3, ey - r * 0.4); c.lineTo(ex + r * 0.3, ey - ey0 + ey0 * 2 * lid - nei * r * 0.6); c.lineTo(ex - r * 0.3, ey - ey0 + ey0 * 2 * lid + nei * r * 0.6); c.closePath(); voll(c, "#b79be0", lw * 0.9);
    c.restore(); auge(); linie(c, lw * 0.75);
  }
  if (!mini && (m === "angry" || m === "sad")) { // Brauen nur, wenn sie etwas sagen
    c.beginPath(); for (const s of [-1, 1]) { const ex = fx + s * gap, k = (m === "angry" ? -1 : 1) * s; c.moveTo(ex - r * 0.2, ey - r * (0.36 + k * 0.085)); c.lineTo(ex + r * 0.2, ey - r * (0.36 - k * 0.085)); }
    linie(c, lw * 1.5, "#35113f");
  }
  if (m === "sad") { const k = (t * 0.5) % 1, tx = fx - dir * r * 0.5, ty = Y(0.3 + k * 0.22); c.beginPath(); c.moveTo(tx, ty - r * 0.15); c.quadraticCurveTo(tx + r * 0.13, ty + r * 0.05, tx, ty + r * 0.08); c.quadraticCurveTo(tx - r * 0.13, ty + r * 0.05, tx, ty - r * 0.15); voll(c, "#6fd0ff", lw * 0.6); }

  // Mund: zwei Eckzähne, am vorderen steckt die Tomate
  const my = Y(0.43), z = r * 0.075, zx = fx + dir * r * 0.15, zy = fx - dir * r * 0.17, tom = o.tom || (m === "sad" ? "kelch" : "voll");
  // Zahn steckt sichtbar in der Tomate: erst die Tomate, dann der Zahn darüber
  const spiess = (ty, l, q = 1) => { if (tom === "voll") tomate(c, zx + dir * r * 0.1, ty + r * 0.02, r * (mini ? 0.27 : 0.225), dir * 0.8, lw * 0.75, q); zahn(c, zx, my + r * 0.01, z, l, lw * 0.6); };
  if (m === "happy") {
    const maul = () => { c.beginPath(); c.moveTo(fx - r * 0.33, my - r * 0.07); c.quadraticCurveTo(fx, my + r * 0.05, fx + r * 0.33, my - r * 0.07); c.quadraticCurveTo(fx + r * 0.27, my + r * 0.4, fx, my + r * 0.4); c.quadraticCurveTo(fx - r * 0.27, my + r * 0.4, fx - r * 0.33, my - r * 0.07); c.closePath(); };
    maul(); voll(c, "#7a1f3b"); c.save(); c.clip(); c.beginPath(); c.ellipse(fx - dir * r * 0.05, my + r * 0.41, r * 0.22, r * 0.16, 0, 0, TAU); voll(c, "#ff7d8c"); c.restore(); maul(); linie(c, lw * 0.9);
    zahn(c, zy, my - r * 0.02, z, r * 0.19, lw * 0.6); spiess(my + r * 0.24, r * 0.21);
  } else if (m === "angry") {
    c.beginPath(); c.moveTo(fx - r * 0.3, my + r * 0.03); c.quadraticCurveTo(fx, my - r * 0.1, fx + r * 0.3, my + r * 0.03); c.quadraticCurveTo(fx + r * 0.28, my + r * 0.2, fx + r * 0.2, my + r * 0.2); c.quadraticCurveTo(fx, my + r * 0.13, fx - r * 0.2, my + r * 0.2); c.quadraticCurveTo(fx - r * 0.28, my + r * 0.2, fx - r * 0.3, my + r * 0.03); c.closePath(); voll(c, "#fff", lw * 0.8);
    c.beginPath(); for (const k of [-0.06, 0.05]) { c.moveTo(fx + k * r, my - r * 0.03); c.lineTo(fx + k * r, my + r * 0.15); } linie(c, lw * 0.5);
    zahn(c, zy - dir * r * 0.02, my + r * 0.02, z, r * 0.25, lw * 0.6); spiess(my + r * 0.25, r * 0.22, 0.8);
  } else if (m === "sad") {
    c.beginPath(); c.moveTo(fx - r * 0.25, my + r * 0.14); c.quadraticCurveTo(fx, my - r * 0.12, fx + r * 0.25, my + r * 0.14); linie(c, lw);
    zahn(c, zy, my + r * 0.05, z * 0.9, r * 0.15, lw * 0.6);
    if (tom === "kelch") { c.save(); c.translate(zx + dir * r * 0.02, my + r * 0.25); c.rotate(dir * 0.3); kelch(c, 0, 0, r * 0.22, lw * 0.75); c.restore(); }
    zahn(c, zx, my + r * 0.06, z * 0.9, r * 0.17, lw * 0.6);
  } else {
    c.beginPath(); c.moveTo(fx - dir * r * 0.29, my - r * 0.01); c.quadraticCurveTo(fx, my + r * 0.13, fx + dir * r * 0.33, my - r * 0.07); linie(c, lw);
    zahn(c, zy, my + r * 0.04, z, r * 0.17, lw * 0.6); spiess(my + r * 0.26, r * 0.22);
  }
}

/** Haarflügel wie ein Umhang vors Gesicht gezogen, nur die Augen schauen drüber; k: 0 offen .. 1 zu */
function umhang(c, x, y, r, dir, k, lw) {
  const w = weich(k);
  for (const s of [-dir, dir]) { // der vordere Flügel liegt oben
    const X = u => x + s * r * u, Y = v => y + r * v, in0 = mix(1.05, -0.42, w), hoch = mix(0.1, 0.3, w);
    const b = () => {
      c.beginPath(); c.moveTo(X(1.3), Y(-0.42)); c.quadraticCurveTo(X(1.12), Y(-0.12), X(mix(1.1, 0.42, w)), Y(hoch - 0.06)); c.quadraticCurveTo(X(mix(1.08, 0.05, w)), Y(hoch + 0.12), X(in0), Y(hoch - 0.02));
      c.quadraticCurveTo(X(in0 + 0.12), Y(0.62), X(in0 + 0.2), Y(0.84)); c.quadraticCurveTo(X(in0 + 0.42), Y(0.76), X(mix(1, 0.1, w)), Y(1.22));
      c.quadraticCurveTo(X(mix(1.05, 0.34, w)), Y(0.98), X(mix(1.08, 0.66, w)), Y(1.0)); c.quadraticCurveTo(X(1.22), Y(0.62), X(1.3), Y(-0.42)); c.closePath();
    };
    b(); linie(c, lw * 2.9, "#fff"); b(); const g = c.createLinearGradient(X(1.2), 0, X(-0.3), 0); g.addColorStop(0, "#b81d3c"); g.addColorStop(0.55, FARBEN.acc); g.addColorStop(1, "#ff8a4a"); voll(c, g);
    c.save(); b(); c.clip();
    for (const [u, v] of [[in0 + 0.2, 0.84], [mix(1, 0.1, w), 1.22], [mix(1.08, 0.66, w), 1]]) { c.beginPath(); c.moveTo(X(1.3), Y(-0.42)); c.quadraticCurveTo(X(mix(1.15, (1.1 + u) / 2 + 0.15, w)), Y(0.2), X(u), Y(v)); linie(c, lw * 1.5); linie(c, lw * 0.55, "#7d3a8c"); }
    c.beginPath(); c.moveTo(X(1.3), Y(-0.42)); c.quadraticCurveTo(X(1.12), Y(-0.12), X(mix(1.1, 0.42, w)), Y(hoch - 0.06)); c.quadraticCurveTo(X(mix(1.08, 0.05, w)), Y(hoch + 0.12), X(in0), Y(hoch - 0.02)); linie(c, r * 0.3); linie(c, r * 0.3 - lw * 1.2, FARBEN.hair);
    c.restore(); b(); linie(c, lw);
  }
}

// ---------- Animationen (k: 0..1) ----------
const huepf = (k, h) => -h * 4 * k * (1 - k);
const stern = (c, x, y, s, col) => { c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? s * 0.34 : s; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.lineJoin = "round"; voll(c, col, s * 0.2); };
/** Meister: zieht die Haarflügel vors Gesicht, hängt sich kopfüber an die Latte, schläft - und wacht vor dem Vollmond auf */
export function meister(c, x, y, r, dir, k, t = k * 2) {
  const zu = weich(k / 0.18) * (1 - weich((k - 0.66) / 0.08)), hin = weich((k - 0.2) / 0.16), her = weich((k - 0.6) / 0.16), dreh = (hin + her) * Math.PI, f = clamp((k - 0.68) / 0.32, 0, 1), hang = hin * (1 - her);
  if (f > 0) { // Mond geht hinter ihm auf
    const q = weich(f * 2.2), my = y - r * 0.25, R = r * 1.95 * q; circ(c, x, my, R + r * 0.12); voll(c, "rgba(255,225,77,.3)"); circ(c, x, my, R); voll(c, FARBEN.gold, r * 0.085);
    c.save(); circ(c, x, my, R); c.clip(); c.fillStyle = "#f5c62f"; for (const [u, v, s] of [[-1.35, 0.75, 0.3], [1.4, 0.8, 0.22], [0.75, -1.72, 0.17], [-0.9, -1.45, 0.13]]) { circ(c, x + u * r * q, my + v * r * q, s * r); c.fill(); } c.restore();
  }
  const ly = y - r * 1.62;
  if (hang > 0) { c.save(); c.globalAlpha = clamp(hang * 3, 0, 1); c.beginPath(); c.moveTo(x - r * 1.5 * hang, ly); c.lineTo(x + r * 1.5 * hang, ly); c.lineCap = "round"; linie(c, r * 0.32); linie(c, r * 0.17, "#fff"); c.restore(); }
  c.save(); if (hang > 0.5) { c.translate(x, ly); c.rotate(Math.sin(t * 5) * 0.09); c.translate(-x, -ly); }
  c.save(); c.translate(x, y + (f > 0 ? huepf(f, r * 0.3) : 0)); c.rotate(dir * dreh);
  drawKopf(c, 0, 0, r, { dir, mood: k > 0.7 ? "happy" : "", falt: zu, t, blink: hang > 0.75, fl: f > 0 ? Math.sin(f * 12) * 0.2 : undefined }); c.restore();
  if (hang > 0.6) for (const w of [[0.36, "#fff"], [0.2, INK]]) for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * r * 0.3, y - r * 1.13); c.lineTo(x + s * r * 0.3, ly); for (const u of [-0.15, 0, 0.15]) { c.moveTo(x + s * r * 0.3, ly + r * 0.1); c.lineTo(x + s * r * (0.3 + u), ly - r * 0.1); } c.lineCap = "round"; linie(c, r * w[0] * 0.7, w[1]); }
  c.restore();
  if (hang > 0.75) for (const [u, v, s] of [[1.15, 0.7, 0.3], [1.5, 0.28, 0.42], [1.95, -0.2, 0.56]]) { const a = r * s * 0.5, zx = x + dir * u * r, zy = y + v * r + Math.sin(t * 5 + u) * r * 0.05; c.beginPath(); c.moveTo(zx - a, zy - a); c.lineTo(zx + a, zy - a); c.lineTo(zx - a, zy + a); c.lineTo(zx + a, zy + a); c.lineJoin = c.lineCap = "round"; linie(c, r * 0.22); linie(c, r * 0.1, "#fff"); }
  if (f > 0) for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.52, d = r * (1.4 + 0.95 * weich(f * 1.6)), X = x + Math.cos(a) * d, Y = y - r * 0.25 + Math.sin(a) * d + f * f * r * 0.25; if (i % 2) stern(c, X, Y, r * 0.24, "#fff"); else tomate(c, X, Y, r * 0.23, a + i + f * 3, r * 0.065, 1, r * 0.17); }
}
/** Tor: flattert mit den Haaren hoch, wirft die Tomate, schnappt sie mit dem Eckzahn */
export function torjubel(c, x, y, r, dir, k, t = k * 1.6) {
  const h = huepf(clamp(k * 1.05, 0, 1), r * 1.05), wurf = clamp((k - 0.12) / 0.6, 0, 1), flug = wurf > 0 && wurf < 1;
  c.fillStyle = "rgba(10,18,48,.28)"; c.beginPath(); c.ellipse(x, y + r * 1.12, r * (0.95 + h / r * 0.3), r * 0.12, 0, 0, TAU); c.fill();
  const fl = Math.cos(k * Math.PI * 6) * 0.42;
  if (h < -r * 0.3) for (const s of [-1, 1]) for (const u of [0.55, 0.95]) { c.beginPath(); c.arc(x + s * r * u * 1.35, y + h + r * 1.28, r * 0.24, Math.PI * 1.15, Math.PI * 1.85); linie(c, r * 0.075, "#fff"); }   // Luftstöße
  c.save(); c.translate(x, y + h); c.rotate(-dir * 0.16 * Math.sin(k * Math.PI));
  drawKopf(c, 0, 0, r, { dir, mood: "happy", t, fl, tom: flug ? "keine" : "voll" }); c.restore();
  if (flug) tomate(c, x + dir * r * (0.35 + 0.5 * Math.sin(wurf * Math.PI)), y + h * 0.6 + r * 0.5 + huepf(wurf, r * 2.75), r * 0.24, wurf * 9 * dir, r * 0.08, 1, r * 0.17);
  if (k > 0.72) { const q = (k - 0.72) / 0.28; for (let i = 0; i < 5; i++) { const a = -0.62 + i * 0.36; stern(c, x + dir * (r * 0.35 + Math.cos(a) * r * (1.55 + q * 0.5)), y + h + r * 0.35 + Math.sin(a) * r * (1.55 + q * 0.5), r * 0.24, i % 2 ? "#fff" : FARBEN.gold); } }
}

// ---------- Super "Abhängen" ----------
export const HANG = { tempo: 1200, tMin: 0.4, tMax: 1.3, boegen: 3, hoch: 95, warte: 0.55, vor: 20, tief: 40, raus: 520, g: 2.2 };
/** Bahn des Supers, nur aus Startpunkt, Zeit und Tor. Ergebnis { x, y, ph: 0 Flug | 1 hängt | 2 fällt, k: Anteil der Phase } */
export function superBahn(t, x0, y0, dir, W, latte) {
  const zx = dir > 0 ? W - 112 - HANG.vor : 112 + HANG.vor, zy = latte + HANG.tief, T = clamp(Math.abs(zx - x0) / HANG.tempo, HANG.tMin, HANG.tMax);
  if (t < T) { const k = t / T; return { x: mix(x0, zx, k), y: mix(y0, zy, k) - HANG.hoch * Math.abs(Math.sin(k * HANG.boegen * Math.PI)), ph: 0, k, T }; }
  if (t < T + HANG.warte) return { x: zx, y: zy, ph: 1, k: (t - T) / HANG.warte, T };
  const f = t - T - HANG.warte; return { x: zx + dir * HANG.raus * Math.min(f, 0.13), y: zy + 0.5 * 2300 * f * f, ph: 2, k: f, T };
}
/** Fledermausball: ball(c, r) zeichnet den Ball des Spielers um 0,0. ph wie oben */
export function flederball(c, x, y, r, dir, ph, k, t, ball = standardball) {
  const lw = Math.max(2, r * 0.13), hang = ph === 1, auf = ph === 0 ? 1 : hang ? weich((k - 0.58) / 0.3) : 1;
  c.save(); c.translate(x, y); c.lineJoin = c.lineCap = "round";
  if (hang) { c.translate(0, -r * 1.65); c.rotate(Math.sin(t * 9) * 0.16 * (1 - k * 0.4)); c.translate(0, r * 1.65); c.rotate(Math.PI); }
  else c.rotate(ph === 0 ? dir * 0.12 : Math.PI + dir * 0.7);
  const schlag = ph === 0 ? Math.sin(t * 22) * 0.55 : 0.05;
  if (hang || ph === 2) for (const s of [-1, 1]) { const f = () => { c.beginPath(); c.moveTo(s * r * 0.3, r * 0.8); c.lineTo(s * r * 0.3, r * 1.55); c.lineTo(s * r * 0.52, r * 1.68); c.moveTo(s * r * 0.3, r * 1.55); c.lineTo(s * r * 0.12, r * 1.7); }; f(); linie(c, lw * 3.2, "#fff"); f(); linie(c, lw * 1.7); }
  // Flügel (dieselben wie auf dem Kopf)
  const w = s => fluegel.bind(null, c, 0, r * 0.6, r * 1.42, s, schlag - 0.12, auf);
  if (auf > 0.12) for (const q of [1, 0]) for (const s of [-1, 1]) w(s)(lw, q);
  // Ohren
  for (const q of [1, 0]) for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * r * 0.12, -r * 0.8); c.quadraticCurveTo(s * r * 0.3, -r * 1.25, s * r * 0.66, -r * 1.5); c.quadraticCurveTo(s * r * 0.86, -r * 1.05, s * r * 0.8, -r * 0.5); c.closePath(); if (q) linie(c, lw * 3, "#fff"); else { voll(c, FARBEN.hair, lw); } }
  circ(c, 0, 0, r + lw * 1.2); voll(c, "#fff"); ball(c, r);
  // Gesicht: schläft beim Hängen, reißt vor dem Fallen die Augen auf
  const wach = !hang || k > 0.58;
  for (const s of [-1, 1]) { const ex = s * r * 0.34 + (hang ? 0 : dir * r * 0.14), ey = -r * 0.16; if (wach) { c.beginPath(); c.ellipse(ex, ey, r * 0.25, r * 0.31, 0, 0, TAU); voll(c, FARBEN.gold, lw * 0.8); circ(c, ex + (hang ? 0 : dir * r * 0.06), ey, r * 0.11); voll(c, INK); } else { circ(c, ex, ey, r * 0.27); voll(c, "#fff"); c.beginPath(); c.arc(ex, ey - r * 0.06, r * 0.2, 0.3, Math.PI - 0.3); linie(c, lw); } }
  const mx = hang ? 0 : dir * r * 0.14; c.beginPath(); c.moveTo(mx - r * 0.24, r * 0.3); c.quadraticCurveTo(mx, r * 0.5, mx + r * 0.24, r * 0.3); linie(c, lw * 0.9); for (const s of [-1, 1]) zahn(c, mx + s * r * 0.13, r * 0.38, r * 0.08, r * 0.2, lw * 0.5);
  if (hang && auf < 0.88) { // eingewickelt: die Flügel liegen wie ein Umhang um den Ball, das Gesicht schaut raus
    for (const s of [-1, 1]) { const q = mix(0.06, 1, auf), b = () => { c.beginPath(); c.moveTo(s * r * 0.98, -r * 0.3); c.quadraticCurveTo(s * r * 1.22, r * 0.5, s * r * 0.55, r * 1.08); c.lineTo(s * r * 0.1, r * 0.98); c.quadraticCurveTo(s * r * (q + 0.1), r * 0.62, s * r * q, r * 0.52); c.quadraticCurveTo(s * r * mix(0.55, 1, auf), r * 0.3, s * r * 0.98, -r * 0.3); c.closePath(); }; b(); voll(c, FARBEN.acc, lw); c.beginPath(); c.moveTo(s * r * 0.98, -r * 0.1); c.quadraticCurveTo(s * r * 0.95, r * 0.6, s * r * 0.42, r); linie(c, lw * 0.6, "#8c1734"); }
  }
  c.restore();
}
function standardball(c, r) {
  circ(c, 0, 0, r); voll(c, "#f7f5ef", r * 0.13); c.save(); circ(c, 0, 0, r * 0.94); c.clip();
  for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; c.beginPath(); for (let j = 0; j < 5; j++) { const b = a + Math.PI + j * TAU / 5; c.lineTo(Math.cos(a) * r + Math.cos(b) * r * 0.34, Math.sin(a) * r + Math.sin(b) * r * 0.34); } c.closePath(); voll(c, "#27305c"); }
  c.restore();
}
/** Spur im Flug: Girlande aus Bögen, unten an jedem Bogen eine Tomate; dazu am Ziel der Mond an der Latte */
export function superSpur(c, t, x0, y0, dir, W, latte) {
  const j = superBahn(t, x0, y0, dir, W, latte), zx = dir > 0 ? W - 112 - HANG.vor : 112 + HANG.vor;
  // Mond am Hängeplatz: sofort nach dem Schuss zu sehen, leert sich als Uhr
  if (j.ph < 2) { const my = latte + HANG.tief - 4, R = 66, u = j.ph ? j.k : 0; c.globalAlpha = 0.9; circ(c, zx, my, R); voll(c, "rgba(20,24,70,.55)", 5); c.beginPath(); c.moveTo(zx, my); c.arc(zx, my, R - 3, -Math.PI / 2 + u * TAU * (dir > 0 ? 1 : 1), Math.PI * 1.5); c.closePath(); voll(c, u > 0.58 ? "#ff9a3d" : FARBEN.gold); c.globalAlpha = 1; }
  const te = Math.min(t, j.T), ta = Math.max(0, t - 0.6); if (ta >= te) return j;
  const P = []; for (let q = ta; q <= te + 1e-6; q += 1 / 120) P.push(superBahn(Math.min(q, j.T - 1e-4), x0, y0, dir, W, latte));
  c.lineJoin = c.lineCap = "round";
  for (const [w, col] of [[30, INK], [21, FARBEN.hair], [12, FARBEN.acc], [4, "#ffb38a"]]) for (let i = 1; i < P.length; i++) { const u = i / P.length, a = P[i - 1], b = P[i]; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.lineWidth = w * (0.15 + 0.85 * u); c.strokeStyle = col; c.stroke(); }
  for (let n = 0; n < HANG.boegen; n++) { const q = superBahn(n / HANG.boegen * j.T + 1e-4, x0, y0, dir, W, latte), alt = t - n / HANG.boegen * j.T; if (alt > 0.1 && alt < 0.7) tomate(c, q.x, q.y + alt * alt * 160, 13 * Math.min(1, (0.8 - alt) * 5), alt * 5, 4, 1, 9); }
  return j;
}
