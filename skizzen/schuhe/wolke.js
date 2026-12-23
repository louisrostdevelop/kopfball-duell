// Wolkenschuh: schlafende Wolke in Schuhform mit Schlafmütze, Nasenblase und Goldbommel
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";

const WEISS = "#fff", MITTE = "#ccd6ff", TIEF = "#8d9bf0", ROSA = "#ff8fbc", BLAU = "#4a63d8", GOLD = "#ffcb2e", PLUESCH = "#fff0b0", KANTE = "rgba(52,70,160,.95)";
const fuell = (c, bau, f, w) => { bau(); c.fillStyle = f; c.fill(); if (w) stroke(c, w); };
const linie = (c, f, w, bau) => { c.beginPath(); bau(); c.strokeStyle = f; c.lineWidth = w; c.stroke(); };
const inForm = (c, bau, fn) => { c.save(); bau(); c.clip(); fn(); c.restore(); };
const weissRand = (c, bau, lw) => { bau(); c.lineWidth = lw * 2.4; c.strokeStyle = WEISS; c.stroke(); };
const ballen = (c, l, dx = 0, dy = 0, dr = 0) => { c.beginPath(); l.forEach(([x, y, r]) => { c.moveTo(x + dx + r + dr, y + dy); c.arc(x + dx, y + dy, r + dr, 0, TAU); }); };
const stern = (c, x, y, g, w = 0) => { c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + w + k * Math.PI / 5, r = k % 2 ? g * 0.52 : g; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); };

// Hohe Ferse hinten, flache vorgezogene Zehe; die letzten Ballen heben sich beim Atmen
const WOLKE = [[-0.62, 0.4, 0.42], [0.0, 0.46, 0.4], [0.68, 0.47, 0.39], [1.38, 0.42, 0.43], [-0.52, -0.24, 0.42], [0.04, -0.24, 0.45], [0.7, 0.14, 0.45], [1.28, 0.27, 0.4], [-0.3, 0.1, 0.36]];
const atmend = a => WOLKE.map(([x, y, r], i) => i > 3 ? [x, y - a * 0.03, r + a * 0.045] : [x, y, r]);
/** Mütze: Zipfel knickt nach hinten, w = Ausschlag der Spitze */
const spitze = w => [-1.24 + w * 0.85, -0.72 - Math.abs(w) * 0.2 + w * 0.3];
const muetze = (c, w) => {
  const [x, y] = spitze(w); c.beginPath(); c.moveTo(0.5, -0.56); c.quadraticCurveTo(0.4, -1.3, -0.16, -1.5); c.quadraticCurveTo(-0.62, -1.62, -0.86 + w * 0.3, -1.24); c.quadraticCurveTo(-1.12 + w * 0.6, -1.12, x - 0.13, y); c.lineTo(x + 0.17, y + 0.06);
  c.quadraticCurveTo(-0.92 + w * 0.3, -1.0, -0.84, -0.5); c.closePath();
};
const krempe = c => { c.beginPath(); c.moveTo(-0.8, -0.45); c.quadraticCurveTo(-0.14, -0.86, 0.54, -0.5); };
const krempeRand = (c, f, w) => { krempe(c); c.strokeStyle = f; c.lineWidth = w; c.stroke(); };

/** Schlafgesicht: Augenbögen, Wangen, kleiner Schnarchmund */
function gesicht(c, a) {
  c.fillStyle = ROSA; [0.16, 1.2].forEach(x => { c.beginPath(); c.ellipse(x, 0.34, 0.18, 0.12, 0, 0, TAU); c.fill(); });
  [0.33, 1.01].forEach(x => linie(c, INK, 0.13, () => c.arc(x, 0.04, 0.2, 0.2, Math.PI - 0.2)));
  c.fillStyle = INK; c.beginPath(); c.ellipse(0.67, 0.44, 0.08 + a * 0.05, 0.05 + a * 0.09, 0, 0, TAU); c.fill();
}

// ---------- Spur ----------
const FLOCKE = [[-0.75, 0.12, 0.5], [0, -0.22, 0.68], [0.75, 0.1, 0.52]];
function kontur(c, bau, f, a, w = 3) { c.save(); c.globalAlpha *= a; c.lineJoin = "round"; bau(); c.lineWidth = w; c.strokeStyle = KANTE; c.stroke(); c.fillStyle = f; c.fill(); c.restore(); }
function woelkchen(c, x, y, g, a) {
  const l = FLOCKE.map(([bx, by, br]) => [x + bx * g, y + by * g, br * g]);
  kontur(c, () => ballen(c, l), MITTE, a, 3.2); c.save(); c.globalAlpha *= a; inForm(c, () => ballen(c, l), () => { ballen(c, l, -0.05 * g, -0.24 * g); c.fillStyle = WEISS; c.fill(); }); c.restore();
}

export const varianten = [{
  idee: "Die Wolke schläft mit Mütze, der Bommel pendelt und die Nasenblase platzt",
  outline: ({ c }) => [() => ballen(c, WOLKE), () => { krempe(c); c.lineWidth = 0.7; c.strokeStyle = WEISS; c.stroke(); }],
  draw({ c }, t = 1.2, lw) {
    const u = (t % 2.4) / 2.4, a = 0.5 - 0.5 * Math.cos(u * TAU), w = Math.sin(u * TAU) * 0.24, l = atmend(a), [bx, by] = spitze(w), x = bx - 0.04, y = by + 0.2;
    c.save(); c.rotate(Math.sin(u * TAU) * 0.025);
    // Nasenblase: wächst beim Ausatmen, platzt am Ende
    const gr = u < 0.84 ? 0.15 + 0.22 * Math.sin(u / 0.84 * Math.PI / 2) : 0, px = 1.4 + gr * 0.9, py = 0.32 - gr * 0.75, blase = () => circ(c, px, py, gr), bommel = () => circ(c, x, y, 0.27), mz = () => muetze(c, w);
    weissRand(c, bommel, lw); weissRand(c, mz, lw); if (gr) weissRand(c, blase, lw * 0.75);
    fuell(c, mz, BLAU, lw * 1.25);
    // Wolke: tiefer Schatten unten, zwei Lichtstufen nach oben links
    ballen(c, l); c.lineWidth = lw * 1.25; c.strokeStyle = INK; c.stroke(); c.fillStyle = TIEF; c.fill();
    inForm(c, () => ballen(c, l), () => { ballen(c, l, -0.03, -0.15); c.fillStyle = MITTE; c.fill(); ballen(c, l, -0.08, -0.29, -0.01); c.fillStyle = WEISS; c.fill(); });
    linie(c, MITTE, 0.1, () => { c.arc(-0.6, 0.02, 0.28, 2.7, 4.3); });
    const g = c.createLinearGradient(-0.7, -1.5, 0.3, -0.5); g.addColorStop(0, "#8ea4ff"); g.addColorStop(1, BLAU); fuell(c, mz, g);
    inForm(c, mz, () => {
      linie(c, "rgba(28,40,130,.45)", 0.2, () => { c.moveTo(0.5, -0.6); c.quadraticCurveTo(0.42, -1.26, -0.2, -1.42); });
      linie(c, "#2f43b0", 0.1, () => { c.moveTo(-0.84 + w * 0.3, -1.22); c.quadraticCurveTo(-0.62, -1.16, -0.56, -0.92); });
      c.fillStyle = GOLD; [[0.08, -0.98, 0.18, 0.2], [-0.36, -1.2, 0.14, -0.2]].forEach(z => { stern(c, ...z); c.fill(); });
      linie(c, "rgba(255,255,255,.65)", 0.09, () => { c.moveTo(-0.62, -1.36); c.quadraticCurveTo(-0.44, -1.46, -0.22, -1.4); });
    });
    // Gewölbter Plüschrand
    krempeRand(c, INK, 0.27 + lw); krempeRand(c, "#f2c862", 0.27); c.save(); c.translate(-0.01, -0.045); krempeRand(c, PLUESCH, 0.17); c.restore();
    fuell(c, bommel, GOLD, lw * 0.9); c.fillStyle = "#fff3b0"; circ(c, x - 0.08, y - 0.09, 0.09); c.fill();
    gesicht(c, a);
    if (gr) { fuell(c, blase, "#86dcff", lw * 0.55); linie(c, WEISS, gr * 0.24, () => c.arc(px, py, gr * 0.6, 3.3, 4.4)); circ(c, px + gr * 0.38, py + gr * 0.36, gr * 0.12); c.fillStyle = WEISS; c.fill(); }
    else { const k = (u - 0.84) / 0.16; linie(c, "#2fa8f0", 0.11 * (1 - k * 0.6), () => { for (let i = 0; i < 7; i++) { const z = i * TAU / 7, q = 0.24 + k * 0.16; c.moveTo(1.74 + Math.cos(z) * q, Math.sin(z) * q); c.lineTo(1.74 + Math.cos(z) * (q + 0.12), Math.sin(z) * (q + 0.12)); } }); }
    c.restore();
  },
  spur(c, pts, r) {
    for (let i = pts.length - 1; i >= 0; i--) {
      const p = pts[i], u = p.age / 0.5, n = p.id, s = n % 7; if (u >= 1 || (s && s !== 4)) continue;
      const y = p.y - 5 - u * 7;
      if (s) { const g = r * 0.38 * Math.sin((0.12 + u * 0.88) * Math.PI); if (g > 1) kontur(c, () => stern(c, p.x - p.dir * u * 6, y - 3 - (n % 3) * 3, g, -p.dir * u * 2), GOLD, p.k); continue; }
      // Wölkchen quillt auf und zerfällt in drei Tupfen
      if (u < 0.6) woelkchen(c, p.x, y, r * (0.36 + Math.min(0.2, u)) * Math.min(1, (0.72 - u) * 4), p.k);
      else { const f = u - 0.6, g = r * 0.2 * (1 - f * 2.4); if (g > 0.5) kontur(c, () => ballen(c, FLOCKE.map(([bx, by]) => [p.x + bx * (9 + f * 26), y + by * (12 + f * 40), g])), WEISS, p.k, 2.4); }
    }
  },
}];
