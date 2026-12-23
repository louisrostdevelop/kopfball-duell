// Alma Dente: ihre Kochmütze IST der Teller Spaghetti. Gekringelt = gut gelaunt, schlapp = traurig, roh und steif = wütend.
import { INK, TAU, circ, shade, stroke } from "/js/ui/render/paint.js";
import { drawStyledHead, mouthStd, star } from "/js/ui/render/meme-heads.js";
import { drawBall } from "/js/ui/render/art.js";

const NUDEL = "#ffd35a", HELL = "#fff0ae", TIEF = "#c9781a", SOSSE = "#e5322d", BLATT = "#2fae4e", GOLD = "#ffc928";
const klemm = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), weich = v => { v = klemm(v); return v * v * (3 - 2 * v); };

/** Linie als Nudel: Kontur, Teig, Glanz */
function nudel(c, bahn, w, lw, weiss) {
  c.lineCap = c.lineJoin = "round";
  bahn(); if (weiss) { c.lineWidth = w + lw * 4.4; c.strokeStyle = "#fff"; c.stroke(); return; }
  c.lineWidth = w + lw * 1.7; c.strokeStyle = INK; c.stroke();
  c.lineWidth = w; c.strokeStyle = NUDEL; c.stroke();
  c.lineWidth = w * 0.3; c.strokeStyle = HELL; c.stroke();
}
/** Fläche mit Kontur, oder im ersten Durchgang nur ihr weißer Rand */
function teil(c, bahn, farbe, lw, weiss) {
  c.lineJoin = c.lineCap = "round"; bahn();
  if (weiss) { c.lineWidth = lw * 4.4; c.strokeStyle = "#fff"; c.stroke(); return; }
  c.lineWidth = lw * 2; c.strokeStyle = INK; c.stroke(); c.fillStyle = farbe; c.fill();
}
/** Nudelnest: Spirale, von der Gabel gedreht */
function nest(c, x, y, a, b, dreh, lw, weiss) {
  const form = () => { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); };
  teil(c, form, TIEF, lw, weiss); if (weiss) return;
  c.save(); form(); c.clip(); c.translate(x, y); c.scale(a, b);
  const zug = w => { c.beginPath(); for (let i = 0; i <= 84; i++) { const p = i / 84, q = p * 1.02, h = dreh + p * TAU * 3; c.lineTo(Math.cos(h) * q, Math.sin(h) * q); } c.lineWidth = w; c.stroke(); };
  c.lineCap = "round"; c.strokeStyle = NUDEL; zug(0.25); c.strokeStyle = HELL; zug(0.075);
  const g = c.createLinearGradient(0, -1, 0, 1); g.addColorStop(0.45, "rgba(190,90,10,0)"); g.addColorStop(1, "rgba(190,90,10,.42)"); c.fillStyle = g; c.fillRect(-1, -1, 2, 2);
  c.restore();
}
/** Gabel, Zinken nach oben, Mitte bei 0,0 */
function gabel(c, s, lw, weiss) {
  const f = () => {
    const P = [[-0.31, -0.62], [-0.31, -1], [-0.18, -1], [-0.18, -0.66], [-0.065, -0.66], [-0.065, -1], [0.065, -1], [0.065, -0.66], [0.18, -0.66], [0.18, -1], [0.31, -1], [0.31, -0.62]];
    c.beginPath(); c.moveTo(-0.06 * s, 0.8 * s); c.lineTo(-0.06 * s, -0.38 * s); c.quadraticCurveTo(-0.31 * s, -0.42 * s, -0.31 * s, -0.62 * s); for (const [a, b] of P) c.lineTo(a * s, b * s);
    c.quadraticCurveTo(0.31 * s, -0.42 * s, 0.06 * s, -0.38 * s); c.lineTo(0.06 * s, 0.8 * s); c.closePath();
  };
  teil(c, f, "#dfe8f5", lw * 0.8, weiss);
}
function dampf(c, x, y, r, a, lw) { c.globalAlpha = a; circ(c, x, y, r); c.fillStyle = "#fff"; c.fill(); stroke(c, lw * 0.6); c.globalAlpha = 1; }

/** Mütze; weiss = Durchgang für den Sticker-Rand hinter dem Kopf. Alles relativ zum Kopf, dir spiegelt. */
function muetze(c, x, y, r, dir, lw, o, weiss) {
  const t = o.t || 0, m = o.mood || "", hoch = o.turm || 0;
  const wipp = Math.sin(t * (m === "happy" ? 9 : 2.4)), w = r * 0.13;
  c.save(); c.translate(x, y); c.scale(dir, 1); c.lineCap = c.lineJoin = "round";
  // Schläfen-Nudeln: lockig, schlapp oder roh
  for (const s of [-1, 1]) for (const j of [1, 0]) {
    const x0 = s * r * (0.8 + j * 0.12), y0 = -r * 0.55, len = r * (m === "sad" ? 1.3 - j * 0.3 : m === "angry" ? 0.62 : 0.92 - j * 0.3);
    nudel(c, () => {
      c.beginPath(); c.moveTo(x0, y0);
      if (m === "angry") c.lineTo(x0 + s * r * (0.42 + j * 0.16), y0 + len * (0.75 - j * 0.6));
      else for (let i = 1; i <= 12; i++) { const p = i / 12; c.lineTo(x0 + s * r * 0.24 * Math.sin(p * 1.7) + Math.sin(p * 9 + j * 2 + t * 2.4) * r * (m === "sad" ? 0.015 : 0.06) * p + (m === "happy" ? s * r * 0.42 * p ** 4 : 0), y0 + p * len - (m === "happy" ? r * (0.42 + wipp * 0.05) * p ** 5 : 0)); }
    }, w, lw, weiss);
  }
  c.rotate(m === "sad" ? 0.03 : 0.07 + wipp * 0.015);
  const by = -r * 0.86;                                  // Oberkante Bund
  if (m === "angry") {
    // rohe Spaghetti: steif wie Stifte, zittern leicht
    for (const reihe of [0, 1]) for (let i = 0; i < 11 - reihe; i++) {
      const p = (i + reihe * 0.5) / 10 * 2 - 1, a = p * 0.95 + Math.sin(t * 26 + i * 2) * 0.012, l = r * (0.76 + ((i * 5 + reihe * 3) % 4) * 0.06);
      nudel(c, () => { c.beginPath(); c.moveTo(p * r * 0.52, by + r * 0.12); c.lineTo(p * r * 0.52 + Math.sin(a) * l, by - Math.cos(a) * l); }, w * 0.5, lw * 0.75, weiss);
    }
  } else {
    const sad = m === "sad", h = r * (sad ? -0.17 : m === "happy" ? 0.12 + wipp * 0.045 : 0.02 + wipp * 0.012) + hoch * r, dr = m === "happy" ? t * 2.6 : t * 0.35;
    // Gabel steckt wie eine Haarnadel quer durch
    c.save(); c.translate(r * 0.38, by - r * 0.34 - h * 0.6); c.rotate(sad ? 1.5 : 0.98 + wipp * 0.05); gabel(c, r * 1.02, lw, weiss); c.restore();
    if (hoch > 0.05) nest(c, 0, by - r * 0.3, r * 0.62, r * 0.42 + hoch * r * 0.3, dr, lw, weiss);
    const b = sad ? 0.3 : 0.4;
    nest(c, -r * 0.6, by - r * 0.2 - h * 0.7, r * 0.5, r * b, dr + 1, lw, weiss);
    nest(c, r * 0.6, by - r * 0.18 - h * 0.7, r * 0.48, r * b, -dr + 2, lw, weiss);
    nest(c, 0, by - r * 0.26 - h, r * 0.56, r * (sad ? 0.3 : 0.42), dr, lw, weiss);
    // Tomatensoße, obendrauf ein Fleischbällchen mit Basilikum
    const ty = by - r * (sad ? 0.52 : 0.66) - h, sl = sad ? r * 0.1 : 0;
    teil(c, () => {
      c.beginPath(); c.moveTo(-r * 0.47, ty + r * 0.3); c.quadraticCurveTo(-r * 0.36, ty, 0, ty); c.quadraticCurveTo(r * 0.36, ty, r * 0.47, ty + r * 0.3);
      c.quadraticCurveTo(r * 0.5, ty + r * 0.52 + sl, r * 0.37, ty + r * 0.5 + sl); c.quadraticCurveTo(r * 0.27, ty + r * 0.48, r * 0.26, ty + r * 0.28);
      c.quadraticCurveTo(r * 0.12, ty + r * 0.2, 0, ty + r * 0.27); c.quadraticCurveTo(-r * 0.01, ty + r * 0.44, -r * 0.12, ty + r * 0.43); c.quadraticCurveTo(-r * 0.22, ty + r * 0.42, -r * 0.23, ty + r * 0.26);
      c.quadraticCurveTo(-r * 0.3, ty + r * 0.24, -r * 0.33, ty + r * 0.33); c.quadraticCurveTo(-r * 0.43, ty + r * 0.42, -r * 0.47, ty + r * 0.3); c.closePath();
    }, SOSSE, lw * 0.7, weiss);
    const ky = ty - r * 0.02;
    for (const s of [-1, 1]) {
      c.save(); c.translate(-r * 0.12, ky); c.rotate(-0.95 + s * (sad ? 0.55 : 0.42 - wipp * 0.06) - (sad ? 0.5 : 0));
      teil(c, () => { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-r * 0.17, -r * 0.18, 0, -r * 0.36); c.quadraticCurveTo(r * 0.17, -r * 0.18, 0, 0); c.closePath(); }, BLATT, lw * 0.6, weiss);
      if (!weiss) { c.beginPath(); c.moveTo(0, -r * 0.05); c.lineTo(0, -r * 0.24); c.lineWidth = lw * 0.4; c.strokeStyle = "#b9f0a8"; c.stroke(); }
      c.restore();
    }
    teil(c, () => circ(c, r * 0.05, ky, r * 0.2), "#a3512b", lw * 0.8, weiss);
    if (!weiss) { circ(c, 0, ky - r * 0.07, r * 0.055); c.fillStyle = "#e09a66"; c.fill(); for (const [a, b] of [[0.13, 0.04], [0.03, 0.1], [0.13, -0.08]]) { circ(c, a * r, ky + b * r, r * 0.026); c.fillStyle = "#6b2c17"; c.fill(); } }
  }
  // weißer Falten-Bund: das macht den Nudelberg zur Kochmütze
  const bund = () => { c.beginPath(); c.moveTo(-r * 0.85, -r * 0.53); c.quadraticCurveTo(0, -r * 0.72, r * 0.85, -r * 0.53); c.lineTo(r * 0.76, -r * 0.88); c.quadraticCurveTo(0, -r * 1.07, -r * 0.76, -r * 0.88); c.closePath(); };
  teil(c, bund, "#fff", lw, weiss);
  if (!weiss) {
    c.save(); bund(); c.clip(); c.fillStyle = "#c8d6ee"; c.fillRect(r * 0.48, -r * 1.3, r * 0.5, r); 
    c.lineWidth = lw * 0.55; c.strokeStyle = "#8ea3c9";
    for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * r * 0.21, -r * 1.02); c.lineTo(i * r * 0.225, -r * 0.7); c.stroke(); }
    c.restore();
    star(c, 0, -r * 0.79, r * 0.18, GOLD, lw * 1.1);
    if (m === "sad") nudel(c, () => { c.beginPath(); c.moveTo(-r * 0.42, by); c.bezierCurveTo(-r * 0.62, by + r * 0.2, -r * 0.36, by + r * 0.3, -r * 0.46, -r * 0.36 + wipp * r * 0.02); }, w, lw);
    if (m === "angry") {
      // kocht über
      for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const p = (t * 0.9 + i * 0.5 + (s > 0 ? 0.25 : 0)) % 1; dampf(c, s * r * (0.98 + p * 0.22), -r * (0.78 + p * 0.55), r * (0.08 + p * 0.1), 1 - p * p, lw); }
    }
  }
  c.restore();
}

const STIL = {
  back(c, _, x, y, r, dir, lw, o) {
    muetze(c, x, y, r, dir, lw, o, true);
    // Zipfel des Halstuchs
    for (const s of [-1, 1]) teil(c, () => tuch(c, x, y, r, dir, s, o.t || 0), "", lw, true);
    c.beginPath(); c.arc(x, y, r, 0.24 * Math.PI, 0.76 * Math.PI); c.lineWidth = r * 0.2 + lw * 4.4; c.strokeStyle = "#fff"; c.lineCap = "round"; c.stroke();
  },
  face: {
    lid: 0, browCol: () => "#6b2c17", browW: 1.15, blushCol: "#ff5a4a",
    under(c, _, x, y, r, dir, lw, o, P) {
      if (P.mood === "angry") { c.save(); circ(c, x, y, r - lw); c.clip(); const g = c.createLinearGradient(0, y - r * 0.5, 0, y + r * 0.7); g.addColorStop(0, "rgba(240,50,30,.6)"); g.addColorStop(1, "rgba(240,50,30,0)"); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
      c.fillStyle = "rgba(110,45,20,.55)"; for (const s of [-1, 1]) for (const [a, b] of [[0.36, 0.21], [0.46, 0.27], [0.33, 0.31]]) { circ(c, P.fx + s * r * a, y + r * b, r * 0.024); c.fill(); }
    },
    mouth(c, _, x, y, r, dir, lw, o, P) {
      const t = o.t || 0, mx = P.fx, my = y + r * 0.42, m = P.mood;
      if (o.schluerf != null || m === "") {
        // Kussmund: eine Nudel verschwindet langsam im Mund, Ende schlackert
        const rest = o.schluerf ?? 0.35 + 0.65 * (1 - (t * 0.35 + 0.55) % 1), l = r * 0.62 * rest, b = Math.sin(t * 7) * r * 0.05;
        if (rest > 0.02 && o.schluerf == null) nudel(c, () => { c.beginPath(); c.moveTo(mx + dir * r * 0.04, my + r * 0.03); c.bezierCurveTo(mx + dir * r * 0.3, my - r * 0.02, mx + dir * r * 0.08 + b, my + l * 0.55, mx + dir * r * 0.26 + b, my + l * 0.75); }, r * 0.075, lw * 0.75);
        c.beginPath(); c.ellipse(mx, my + r * 0.02, r * 0.13, r * 0.115, 0, 0, TAU); c.fillStyle = "#d8344a"; c.fill(); stroke(c, lw * 0.75);
        circ(c, mx + dir * r * 0.02, my + r * 0.02, r * 0.045); c.fillStyle = INK; c.fill();
      } else if (m === "happy") {
        mouthStd(c, mx, my - r * 0.04, r, dir, lw, m, 1.15);
        c.beginPath(); c.ellipse(mx + dir * r * 0.2, my + r * 0.13, r * 0.1, r * 0.13, -dir * 0.5, 0, TAU); c.fillStyle = "#ff7d8c"; c.fill(); stroke(c, lw * 0.6);   // leckt sich die Lippen
      } else if (m === "sad") {
        mouthStd(c, mx, my, r, dir, lw, m, 1.1);
        const p = (t * 0.5) % 1; c.beginPath(); const ex = P.fx - dir * r * 0.42, ey = y + r * (0.2 + p * 0.3), s = r * 0.1; c.moveTo(ex, ey - s * 1.5); c.quadraticCurveTo(ex + s * 1.5, ey + s, ex, ey + s); c.quadraticCurveTo(ex - s * 1.5, ey + s, ex, ey - s * 1.5); c.fillStyle = "#6fd0ff"; c.fill(); stroke(c, lw * 0.5);
      } else {
        c.beginPath(); c.moveTo(mx - r * 0.27, my + r * 0.13); c.quadraticCurveTo(mx, my - r * 0.17, mx + r * 0.27, my + r * 0.13); c.quadraticCurveTo(mx, my + r * 0.2, mx - r * 0.27, my + r * 0.13); c.closePath(); c.fillStyle = "#fff"; c.fill(); stroke(c, lw * 0.8);
        c.beginPath(); for (const a of [-0.1, 0, 0.1]) { c.moveTo(mx + a * r, my + r * 0.01); c.lineTo(mx + a * r, my + r * 0.15); } stroke(c, lw * 0.45);
      }
    },
  },
  front(c, _, x, y, r, dir, lw, o) {
    for (const s of [-1, 1]) teil(c, () => tuch(c, x, y, r, dir, s, o.t || 0), s < 0 ? shade(SOSSE, -0.18) : SOSSE, lw * 0.8);
    for (const [w, f] of [[r * 0.2 + lw * 1.6, INK], [r * 0.2, SOSSE]]) { c.beginPath(); c.arc(x, y, r * 1.0, 0.24 * Math.PI, 0.76 * Math.PI); c.lineWidth = w; c.strokeStyle = f; c.lineCap = "round"; c.stroke(); }
    c.fillStyle = "#fff"; for (const a of [0.29, 0.37, 0.45, 0.53]) { const h = Math.PI * (dir > 0 ? a : 1 - a); circ(c, x + Math.cos(h) * r, y + Math.sin(h) * r, r * 0.032); c.fill(); }
    circ(c, x - dir * r * 0.32, y + r * 0.96, r * 0.14); c.fillStyle = "#ff5a4a"; c.fill(); stroke(c, lw * 0.8);
    muetze(c, x, y, r, dir, lw, o, false);
  },
};
function tuch(c, x, y, r, dir, s, t) {
  const kx = x - dir * r * 0.32, ky = y + r * 0.96, f = Math.sin(t * 4 + s) * r * 0.03;
  c.beginPath(); c.moveTo(kx, ky); c.quadraticCurveTo(kx - dir * r * 0.2, ky - r * 0.1 * s - r * 0.04, kx - dir * r * (0.5 - s * 0.05), ky + s * r * 0.13 - r * 0.02 + f); c.lineTo(kx - dir * r * (0.34 - s * 0.04), ky + r * (0.16 + s * 0.12) + f); c.closePath();
}
const HAUT = { skin: "#e9ad7c", hair: "#6b2c17" };
const kopf = (c, x, y, r, o = {}) => drawStyledHead(c, HAUT, STIL, x, y, r, o);

// ---------- Super: die Nudel IST die Bahn ----------
const ZEIT = { wurf: 0.25, tor: 0.8 };
/** Bahn u 0..1: am Boden schleifen, ein Peitschen-Buckel, rein in den Mund */
function weg(u, x0, y0, x1, y1, G) {
  const tief = G - 28, y = u < 0.2 ? y0 + (tief - y0) * weich(u / 0.2) : u < 0.92 ? tief : tief + (y1 - tief) * weich((u - 0.92) / 0.08);
  const h = u > 0.5 && u < 0.92 ? Math.sin(Math.PI * (u - 0.5) / 0.42) ** 2 * (tief - 428) : 0;
  return { x: x0 + (x1 - x0) * u, y: y - h };
}
const fahrt = k => klemm((k - ZEIT.wurf) / (ZEIT.tor - ZEIT.wurf)) ** 1.8;

function mund(c, x, y, s, auf, zunge, dir) {
  c.save(); c.translate(x, y); c.scale(dir, 1); c.lineJoin = c.lineCap = "round";
  const lippe = () => { c.beginPath(); c.ellipse(0, 0, s * (0.62 + auf * 0.1), s * (0.55 + auf * 0.42), 0, 0, TAU); };
  if (auf > 0.05) {
    lippe(); c.lineWidth = 20; c.strokeStyle = "#fff"; c.stroke(); c.lineWidth = 11; c.strokeStyle = INK; c.stroke(); c.fillStyle = SOSSE; c.fill();
    c.beginPath(); c.ellipse(-s * 0.04, 0, s * 0.3 * (0.6 + auf * 0.4), s * 0.42 * auf + 4, 0, 0, TAU); c.fillStyle = "#5a1020"; c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.ellipse(-s * 0.2, -s * (0.36 + auf * 0.36), s * 0.2, s * 0.08, -0.4, 0, TAU); c.fillStyle = "rgba(255,255,255,.7)"; c.fill();
  } else {
    const b = () => { c.beginPath(); c.moveTo(-s, -s * 0.2); c.quadraticCurveTo(0, s * 1.3, s, -s * 0.2); c.quadraticCurveTo(0, s * 0.25, -s, -s * 0.2); c.closePath(); };
    b(); c.lineWidth = 34; c.strokeStyle = "#fff"; c.stroke(); c.lineWidth = 26; c.strokeStyle = INK; c.stroke(); c.lineWidth = 14; c.strokeStyle = SOSSE; c.stroke(); c.fillStyle = "#fff"; c.fill();
    c.beginPath(); c.ellipse(-s * (0.3 - zunge * 0.7), s * 0.62, s * 0.24, s * 0.32, 0.2, 0, TAU); c.fillStyle = "#ff7d8c"; c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke();
  }
  c.restore();
}
function klecks(c, x, y, s, n = 7) {
  c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i / n * Math.PI, q = s * (i % 2 ? 0.62 : 1 + (i * 7 % 5) * 0.08); c[i ? "lineTo" : "moveTo"](x + Math.cos(a) * q, y + Math.sin(a) * q * 0.4); }
  c.closePath(); c.lineJoin = "round"; c.lineWidth = 8; c.strokeStyle = "#8f1420"; c.stroke(); c.fillStyle = SOSSE; c.fill(); c.beginPath(); c.ellipse(x - s * 0.25, y - s * 0.1, s * 0.25, s * 0.08, 0, 0, TAU); c.fillStyle = "rgba(255,255,255,.6)"; c.fill();
}
/** Schlichter grauer Verteidiger */
function gegner(c, x, y, r, mood, look) {
  drawStyledHead(c, { skin: "#aeb9cc", hair: "#59657c" }, { face: { blush: false } }, x, y, r, { dir: -1, look, mood });
}

export default {
  id: "koechin", name: "Alma Dente", superName: "Schlürfschuss",
  idee: "Ihre Kochmütze ist ein Berg Spaghetti: gekringelt, wenn sie froh ist, schlapp, wenn sie traurig ist, roh und steif, wenn sie wütend ist. Beim Super schlürft das Tor den Ball ein.",
  regel: "Die Nudel ist die Bahn: In 0,5 s schnellt sie ins Tor, erst danach wird der Ball an ihr entlang geschlürft (1,1 s, erst lahm, dann rasend, Weg = Zeit hoch 1,8). Er schleift am Boden und peitscht bei 71 % des Wegs einmal hoch auf y 428 (näher als 500 am Tor ohne Buckel).",
  abwehr: "Man sieht die ganze Bahn vorher: dort warten und den Ball berühren, am Buckel im richtigen Moment springen. Preis: Mund voll! 0,9 s dicke Backen, kein Sprung und halbes Tempo, bis die Nudel aufgegessen ist.",
  kopf,
  super(c, k, F) {
    const { W, G, GOAL_W, dir } = F, t = k * 2;
    c.save(); if (dir < 0) { c.translate(W, 0); c.scale(-1, 1); }
    const x1 = W - GOAL_W * 0.52, y1 = 548, x0 = 506, y0 = G - 54, B = u => weg(u, x0, y0, x1, y1, G);
    const q = fahrt(k), spitze = weich((k + 0.02) / (ZEIT.wurf - 0.01)), rein = k >= ZEIT.tor, nach = klemm((k - ZEIT.tor) / 0.2);
    // Soßenspur auf dem schon geschlürften Weg
    for (let i = 1; i < 12; i++) { const u = i * 0.075; if (u < q - 0.02) { const p = B(u); c.globalAlpha = rein ? 1 - nach * 0.7 : 1; klecks(c, p.x, G - 4 + (i % 2) * 8, 15 + (i * 5 % 3) * 5); } }
    c.globalAlpha = 1;
    // Mund im Tor: geht auf, sobald die Nudel kommt
    const puls = Math.sin(t * 16) * 0.12, auf = weich((k - 0.1) / 0.1);
    if (k > 0.1 && !rein) {
      mund(c, x1, y1, 66 * (0.5 + auf * 0.5), klemm(0.85 + puls), 0, 1);
      c.lineCap = "round"; if (k > ZEIT.wurf) for (const s of [-1, 1]) for (const j of [0, 1]) { const z = (t * 2 + j * 0.5) % 1, R = 150 - z * 80; c.beginPath(); c.moveTo(x1 - R, y1 + s * (64 - z * 28)); c.lineTo(x1 - R + 34, y1 + s * (54 - z * 26)); c.globalAlpha = Math.sin(z * Math.PI); c.lineWidth = 9; c.strokeStyle = "#fff"; c.stroke(); c.globalAlpha = 1; }
    }
    // Schütze
    const zug = k < ZEIT.wurf ? Math.sin(klemm(k / ZEIT.wurf) * Math.PI) : 0;
    kopf(c, 420 + zug * 14, G - 54 - (rein ? Math.abs(Math.sin(nach * Math.PI * 1.5)) * 60 : 0), 54, { dir: 1, look: 0, mood: rein ? "happy" : "", t, schluerf: 0 });
    // Verteidiger springt zu früh und landet, wenn der Ball über ihn peitscht
    const js = klemm((k - 0.45) / 0.25), gy = G - 54 - Math.sin(js * Math.PI) * 170, bp = B(q);
    const feind = () => gegner(c, 1350, gy, 54, rein ? "sad" : "", rein ? 0 : Math.atan2(bp.y - gy, bp.x - 1350));
    // Nudel vom Ball bis zur Spitze
    if (!rein) {
      const bahn = () => { c.beginPath(); const n = 90; for (let i = 0; i <= n; i++) { const u = q + (Math.max(spitze, q) - q) * i / n, p = B(u), fest = Math.min(1, (u - q) * 14, (Math.max(spitze, q) - u) * 14); const z = Math.sin(u * 70 + t * 34) * (k < ZEIT.wurf ? 13 : 5) * fest; c.lineTo(p.x, p.y + z); } };
      c.lineCap = c.lineJoin = "round"; bahn(); c.lineWidth = 27; c.strokeStyle = INK; c.stroke(); c.lineWidth = 16; c.strokeStyle = NUDEL; c.stroke(); c.lineWidth = 5; c.strokeStyle = HELL; c.stroke();
      feind();
      // Lichtpunkte laufen zum Tor voraus: da geht es lang
      if (k > ZEIT.wurf) for (let i = 0; i < 9; i++) { const u = (i / 9 + t * 0.35) % 1; if (u > q + 0.05 && u < 0.95) { const p = B(u); circ(c, p.x, p.y, 8); c.fillStyle = "#fff"; c.fill(); } }
      // Soße spritzt vom Ball
      const v = klemm((q - 0.02) * 3); for (let i = 1; i < 7; i++) { const p = B(Math.max(0, q - i * 0.022 * (0.4 + v))); if (q > 0.01) { circ(c, p.x, p.y + Math.sin(i * 2.6) * 16 * v, (15 - i * 1.6)); c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); c.fillStyle = SOSSE; c.fill(); } }
      drawBall(c, "klassik", bp.x, bp.y, 24, (bp.x - x0) / 24);
      // Schlinge um den Ball
      c.beginPath(); c.arc(bp.x, bp.y, 25, -1.1, 1.1); c.lineWidth = 19; c.strokeStyle = INK; c.stroke(); c.lineWidth = 10; c.strokeStyle = NUDEL; c.stroke();
    } else {
      feind(); mund(c, x1 - 14, y1 - Math.sin(nach * 9) * 6, 42, 0, nach, 1);
      // Kussstern und Soßentropfen
      if (nach > 0.1) for (let i = 0; i < 6; i++) { const a = Math.PI * (0.62 + i * 0.15), R = 72 + nach * 80; if (i % 2) star(c, x1 + Math.cos(a) * R, y1 - 5 + Math.sin(a) * R * 0.9 , 19, GOLD, 9); else { circ(c, x1 + Math.cos(a) * R, y1 + Math.sin(a) * R * 0.9, 10); c.fillStyle = SOSSE; c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); } }
    }
    c.restore();
  },
  torreaktion(c, r, k, dir) {
    // schlürft eine meterlange Nudel vom Boden auf, das Ende klatscht ihr an die Nase
    const t = k * 2.2, z = klemm(k / 0.75), fertig = k >= 0.75, lw = r * 0.085, hop = fertig ? Math.sin((k - 0.75) * 4 * Math.PI) * r * 0.5 : Math.sin(t * 20) * r * 0.025;
    c.save(); c.scale(dir * 0.88, 0.88); c.translate(0, -hop);
    kopf(c, 0, 0, r, { dir: 1, look: fertig ? 0 : 0.9, mood: fertig ? "happy" : "", t, schluerf: fertig ? null : 0, turm: fertig ? Math.sin((k - 0.75) * 4 * Math.PI) * 0.25 : z * 0.08 });
    const mx = r * 0.14, my = r * 0.44;
    if (!fertig) {
      const L = 1 - z; nudel(c, () => { c.beginPath(); c.moveTo(mx, my); for (let i = 1; i <= 60; i++) { const p = i / 60, s = p * L; c.lineTo(mx + Math.sin(s * 23 + t * 9) * r * (0.1 + 0.75 * s) * Math.min(1, p * 5) , my + s * r * 1.12 - (z > 0.6 ? Math.sin(p * 3) * r * 0.2 * (z - 0.6) : 0)); } }, r * 0.13, lw);
    } else {
      circ(c, mx + r * 0.02, r * 0.2, r * 0.11); c.fillStyle = SOSSE; c.fill(); stroke(c, lw * 0.6);
      for (const [a, b, s] of [[-1.35, -0.75, 0.2], [1.4, -0.45, 0.26], [1.3, 0.55, 0.16]]) star(c, a * r, b * r, r * s * weich((k - 0.75) * 8), GOLD, lw);
    }
    c.restore();
  },
  meister(c, r, k, dir) {
    // unter der Servierglocke serviert: Deckel hoch, Mütze wächst, drei Sterne
    const t = k * 2.6, lw = r * 0.085, auf = weich((k - 0.26) / 0.3), R = r * 1.95, da = weich((k - 0.35) / 0.2);
    c.save(); c.scale(dir, 1);
    if (da > 0) { c.globalAlpha = da * 0.55; c.fillStyle = GOLD; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + t * 0.25; c.beginPath(); c.moveTo(0, -r * 0.4); c.arc(0, -r * 0.4, r * 2.6, a, a + 0.3); c.fill(); } c.globalAlpha = 1; }
    const py = r * 1.3;
    c.beginPath(); c.ellipse(0, py, r * 2.15, r * 0.42, 0, 0, TAU); c.fillStyle = "#fff"; c.fill(); stroke(c, lw * 1.3);
    c.beginPath(); c.ellipse(0, py - r * 0.05, r * 1.6, r * 0.25, 0, 0, TAU); c.fillStyle = "#cfdcf2"; c.fill();
    if (k > 0.27) { const g = 0.5 + 0.5 * weich((k - 0.3) / 0.22); c.save(); c.translate(0, py - r * 0.1); c.scale(g, g); c.translate(0, r * 0.1 - py); kopf(c, 0, r * 0.18 - Math.abs(Math.sin(klemm((k - 0.5) * 2) * Math.PI * 2)) * r * 0.14, r, { dir: 1, look: 0, mood: "happy", t, turm: weich((k - 0.45) / 0.35) * 0.3 }); c.restore(); }
    [[-1.55, -1.5], [0, -2.75], [1.55, -1.5]].forEach(([a, b], i) => { const s = weich((k - 0.58 - i * 0.12) / 0.12); if (s > 0) star(c, a * r, b * r, r * (i === 1 ? 0.5 : 0.44) * s * (1 + 0.25 * Math.sin(s * Math.PI)), GOLD, lw * 1.6); });
    if (auf < 1) {
      c.save(); c.globalAlpha = 1 - weich((k - 0.44) / 0.12);
      c.translate(auf * r * 0.5 + (k < 0.26 ? Math.sin(t * 40) * r * 0.05 : 0), py - r * 0.05 - auf * r * 2.2); c.rotate(auf * 0.45);
      circ(c, 0, -R * 1.22, r * 0.22); c.fillStyle = GOLD; c.fill(); stroke(c, lw * 1.2);
      c.beginPath(); c.moveTo(-R * 0.95, 0); c.bezierCurveTo(-R * 0.95, -R * 1.5, R * 0.95, -R * 1.5, R * 0.95, 0); c.closePath();
      const g = c.createLinearGradient(-R, 0, R, 0); g.addColorStop(0, "#aab9d3"); g.addColorStop(0.25, "#fff"); g.addColorStop(0.45, "#cfdaec"); g.addColorStop(1, "#7486a8"); c.fillStyle = g; c.fill(); stroke(c, lw * 1.3);
      c.beginPath(); c.moveTo(-R * 0.62, -R * 0.35); c.quadraticCurveTo(-R * 0.6, -R * 0.8, -R * 0.25, -R * 0.98); c.lineWidth = lw * 1.8; c.strokeStyle = "#fff"; c.lineCap = "round"; c.stroke();
      c.beginPath(); c.roundRect(-R * 1.05, -r * 0.1, R * 2.1, r * 0.22, r * 0.1); c.fillStyle = "#e6edf8"; c.fill(); stroke(c, lw * 1.1);
      c.restore();
    }
    if (k > 0.2 && k < 0.7) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const p = klemm((k - 0.2 - i * 0.04) / 0.4); if (p > 0) dampf(c, s * r * (0.9 + p * 1.1 + i * 0.12), py - r * (0.1 + p * (0.7 + i * 0.4)), r * (0.16 + p * 0.14), 1 - p, lw); }
    c.restore();
  },
};
