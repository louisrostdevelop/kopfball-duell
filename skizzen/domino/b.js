// Domino B „Das Bild kippt“: Eine Wand aus Dominosteinen zeigt riesig den Gegner. Die Reihe aus dem Tor stößt sie an, die Welle
// läuft durch, und auf den Rückseiten steht der Torschütze. Ein letzter Stein bleibt stehen, bis der Ball ihn umhaut.
import { ENDE, INK, L, TAU, COL, feld, welt, frei, aus, einmal, staub, shape, box, star, layer, blit, drawHead, drawBall, back, clamp, mix, rand, shade } from "../kit.js";
import { stein, reihe, kipp } from "./stein.js";
const PX = 14, SP = 36, RE = 10, H = PX * 2, BW = SP * PX, OBEN = -(RE + 1) * H - 6, D = 0.17, LETZT = [18, 4], STOSS = 0.93;
/** Kopf als Steinbild: je halber Stein eine Farbe */
const bild = (key, ch, mood, dir, a1, a2, rahmen) => layer(key, 0, 0, BW, RE * H, q => {
  const n = 4, cv = document.createElement("canvas"); cv.width = SP * n * 2; cv.height = RE * 2 * n * 2; const k = cv.getContext("2d", { willReadFrequently: true });
  k.scale(n * 2 / PX, n * 2 / PX); drawHead(k, ch, BW / 2, RE * H * 0.5, 92, { dir, mood, look: 0, t: 0 });
  const d = k.getImageData(0, 0, cv.width, cv.height).data, m = n * 2;
  for (let y = 0; y < RE * 2; y++) for (let x = 0; x < SP; x++) {
    let r = 0, g = 0, b = 0, al = 0; for (let v = 2; v < m - 2; v++) for (let u = 2; u < m - 2; u++) { const o = ((y * m + v) * cv.width + x * m + u) * 4, w = d[o + 3]; r += d[o] * w; g += d[o + 1] * w; b += d[o + 2] * w; al += w; }
    const w = Math.atan2(y - RE, x - SP / 2 + .5) / TAU * 16 + 32, e = x === 0 || x === SP - 1 || y === 0 || y === RE * 2 - 1;
    q.fillStyle = al > (m - 4) ** 2 * 110 ? `rgb(${r / al | 0},${g / al | 0},${b / al | 0})` : e ? rahmen : Math.floor(w) % 2 ? a1 : a2; q.fillRect(x * PX, y * PX, PX, PX);
  }
  for (let y = 0; y < RE; y++) for (let x = 0; x < SP; x++) {   // Steinkanten: Licht oben links, Fuge, Mittelstrich
    const X = x * PX, Y = y * H; q.fillStyle = "rgba(255,255,255,.3)"; q.fillRect(X + 1, Y + 1, PX - 2, 3); q.fillStyle = "rgba(10,18,48,.22)"; q.fillRect(X + 3, Y + PX - 1, PX - 6, 2); q.fillRect(X + 1, Y + H - 5, PX - 2, 4);
    q.strokeStyle = "rgba(10,18,48,.5)"; q.lineWidth = 1.5; q.strokeRect(X, Y, PX, H);
  }
});
const teil = (c, l, i, r, x, y, w, h) => { if (l.cv) c.drawImage(l.cv, i * PX * l.sc, r * H * l.sc, PX * l.sc, H * l.sc, x, y, w, h); };
export default {
  dur: ENDE, still: 1.2, hoch: 345, ball: true,
  start(s) {
    s.X = frei(s, [430, 470, 510], 120); s.x0 = s.X - BW / 2; s.zeit = [];
    for (let r = 0; r < RE; r++) for (let i = 0; i < SP; i++) s.zeit.push(i === LETZT[0] && r === LETZT[1] ? STOSS : 0.32 + 0.4 * Math.hypot(i / SP, (RE - 1 - r) / RE * 0.45) + ((i * 7 + r * 5) % 4) * 0.006);
    s.vor = Array.from({ length: 5 }, (_, i) => ({ x: s.x0 - 62 - (4 - i) * 52, h: 128, t0: 0.07 + i * 0.05, n: [1 + (i * 2) % 6, 1 + (i * 3 + 1) % 6] }));
  },
  back(c, s, a) {
    const t = s.t, weg = aus(s, 0.2), geg = s.i ? COL.p1 : COL.p2;
    einmal(s, "auf", 0.16, () => { a.shake(12); staub(s, a, s.X, 260, 12); });
    einmal(s, "voll", STOSS + 0.1, () => { a.shake(16); for (let i = 0; i < a.n(26); i++) a.P({ type: i % 2 ? "dot" : "rock", ...welt(s, s.X + rand(-230, 230), rand(-300, -120)), vx: rand(-260, 260), vy: rand(-420, -80), g: 1100, life: rand(.4, .7), size: rand(6, 12), col: [COL.gold, s.col, "#fff"][i % 3], rot: 0, vr: 6 }); });
    feld(c, s, () => {
      const f = { kante: "#fffaf0", oben: "#fff", vorn: "#e9dcc0", hinten: s.col, auge: INK, augeH: "#fff" };
      const l = s.vor.map(r => ({ ...r, w: kipp((t - r.t0) / 0.2, 1.2) }));
      c.save(); c.translate(s.x0, 0); const p = Math.max(0.01, back((t + 0.03) / 0.2)) * weg; c.translate(BW / 2, 0); c.scale(mix(0.85, 1, p), p); c.translate(-BW / 2, 0);
      const fertig = t > STOSS + D, wackel = fertig && !a.calm ? 1 + 0.035 * Math.sin((t - STOSS - D) * 26) * Math.max(0, 1 - (t - STOSS - D) * 4) : 1; c.translate(BW / 2, 0); c.scale(wackel, wackel); c.translate(-BW / 2, 0);
      blit(c, layer("do-b-regal", -24, OBEN - 16, BW + 24, 8, q => {
        shape(q, box(-16, OBEN - 8, BW + 32, -OBEN + 10, 10), "#39466f", INK, L + 2); shape(q, box(-3, OBEN + 3, BW + 6, (RE + 1) * H + 1, 2), "#141d42", INK, 4);
        q.fillStyle = "#26325f"; for (let r = 1; r <= RE; r++) q.fillRect(0, OBEN + 3 + r * H - 4, BW, 4);
      }));
      const A = bild("do-b-geg" + s.gegner + s.i, s.gegner, "normal", 1, shade(geg, -0.25), shade(geg, -0.42), "#fffaf0"), B = bild("do-b-ich" + s.ch + s.i, s.ch, "happy", 1, "#ffe14d", s.col, "#fffaf0"), Y = OBEN + 4, lauf = [];
      for (let r = 0; r < RE; r++) for (let i = 0; i < SP; i++) { const k = (t - s.zeit[r * SP + i]) / D; if (k <= 0) teil(c, A, i, r, i * PX, Y + r * H, PX, H); else if (k < 1) lauf.push([i, r, k]); }
      for (let r = 0; r < RE; r++) for (let i = 0; i < SP; i++) if (t - s.zeit[r * SP + i] >= D) teil(c, B, i, r, i * PX, Y + (r + 1) * H, PX, H);
      // letzter Stein steht allein und zittert
      const [li, lr] = LETZT, lx = li * PX, ly = Y + lr * H;
      if (t > 0.6 && t < STOSS) { c.save(); c.translate(lx + PX / 2, ly + H); c.rotate(a.calm ? 0 : Math.sin(t * 38) * 0.13); c.scale(2.3, 2.3); teil(c, A, li, lr, -PX / 2, -H, PX, H); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(-PX / 2, -H, PX, H); c.restore(); }
      for (const [i, r, k] of lauf) {   // kippt zum Betrachter: erst Vorderseite, dann Rückseite nach unten
        const w = k * k * Math.PI, co = Math.cos(w), br = PX * (1 + 0.5 * Math.sin(w)), y = Y + (r + 1) * H, x = (i + .5) * PX - br / 2, hh = Math.max(4, Math.abs(co) * H);
        if (co > 0) teil(c, A, i, r, x, y - hh, br, hh); else teil(c, B, i, r, x, y, br, hh);
        c.fillStyle = "#fffaf0"; c.fillRect(x, co > 0 ? y - hh - 3 : y + hh - 3, br, 5);
      }
      c.restore();
      reihe(l, (r, i) => { const g = back((t + 0.12) / 0.16) * weg; stein(c, r.x, 0, r.h * g, r.w, f, r.n); });
    });
  },
  front(c, s, a) {
    // Ball: rollt gegen die Reihe, fliegt später auf den letzten Stein und prallt ab
    const t = s.t, zx = s.x0 + (LETZT[0] + .5) * PX, zy = OBEN + (LETZT[1] + .5) * H; if (t > 1.5) return;
    feld(c, s, () => {
      let x, y, r = 24; if (t < 0.1) { x = mix(-110, s.vor[0].x - 46, t / 0.1); y = -24; }
      else if (t < 0.6) { const k = (t - .1) / .5; x = s.vor[0].x - 46 - 50 * Math.sin(k * 2); y = -24; }
      else if (t < STOSS) { const k = (t - 0.6) / (STOSS - 0.6), x0 = s.vor[0].x - 46 - 50 * Math.sin(2); x = mix(x0, zx, k); y = mix(-24, zy, k) - Math.sin(k * Math.PI) * 70; r = 24 + 10 * k; }
      else { const k = t - STOSS; x = zx + 620 * k; y = Math.min(-24, zy - 240 * k + 1500 * k * k); r = 34 - 10 * Math.min(1, k * 3); if (a.calm) { x = zx + 330 * .5; y = -24; } }
      drawBall(c, s.skin, x, y, r * aus(s, .25), t * 12);
      const k = (t - STOSS) / 0.2; if (k > 0 && k < 1) shape(c, star(zx, zy, 26 * (1 - k), 74 * (1 - k * k), 8), "#fff", INK, 4);
    });
  },
  ton({ osc, noise }) {
    for (let i = 0; i < 5; i++) { osc("triangle", 700 + i * 40, 420, 0.06, 0.3, 0.08 + i * 0.05); noise(0.03, 0.3, "bandpass", 2000, 2, 0.08 + i * 0.05); }
    for (let i = 0; i < 22; i++) noise(0.03, 0.22, "bandpass", 1500 + i * 120, 3, 0.36 + i * 0.022); osc("square", 1500, 1500, 0.02, 0.08, 0.86);
    osc("triangle", 1100, 500, 0.09, 0.4, STOSS); [523, 659, 784, 1046].forEach((f, i) => osc("triangle", f, f, 0.45, 0.11, 1.06 + i * 0.03));
  },
};
