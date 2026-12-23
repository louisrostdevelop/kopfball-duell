// C „Himmelskopfball“: der Ball fliegt als Wunderkerze aus dem Tor und zieht den Kopf des Schützen in einer Lichtlinie
// an den Nachthimmel. Das Bild wird lebendig, holt aus und köpft den Ball gleich noch einmal ins Tor.
import { COL, ENDE, INK, TAU, L, at, aus, back, clamp, drawBall, einmal, ell, eo, feld, layer, blit, mix, rand, rng, shape, smooth, star, strich, welt } from "../kit.js";
import { bild, glitzer, nacht, umriss } from "./bild.js";

const AN = 0.14, FERTIG = 0.68, STOSS = 0.96, DRIN = 1.1, Y = -212;
const C = {
  dur: ENDE, still: 0.99, hoch: 368, ball: true,
  start(s, a) { s.X = 430; s.b = bild(s.ch, -1, 330, 250, 9); s.zug = []; a.shake(6); },
  // Umlauf: Start am Kinn rechts, einmal herum
  bahn(s, q) { const n = s.b.rand.length, u = ((q + 0.62) % 1) * n, i = Math.floor(u), f = u - i, A = s.b.rand[i % n], B = s.b.rand[(i + 1) % n]; return [s.X + mix(A[0], B[0], f), Y + mix(A[1], B[1], f)]; },
  ball(s) {
    const t = s.t, K = C, q = clamp((t - AN) / (FERTIG - AN), 0, 1), st = [s.X - s.b.b / 2 - 46, Y - 6];
    if (t < AN) { const [x, y] = K.bahn(s, 0), k = t / AN; return [mix(-60, x, k), mix(-90, y, k) + Math.sin(k * Math.PI) * 30]; }
    if (q < 1) return K.bahn(s, q * 0.999);
    if (t < STOSS) { const k = (t - FERTIG) / (STOSS - FERTIG), [x, y] = K.bahn(s, 0.999); return [mix(x, st[0], smooth(k)) - Math.sin(k * Math.PI) * 60, mix(y, st[1], smooth(k)) - Math.sin(k * Math.PI) * 60]; }
    const k = clamp((t - STOSS) / (DRIN - STOSS), 0, 1); return [mix(st[0], -78, k), mix(st[1], -84, k)];
  },
  back(c, s, a) {
    const t = s.t, b = s.b, q = clamp((t - AN) / (FERTIG - AN), 0, 1); nacht(c, s, "#07183a", 0.82);
    einmal(s, "stoss", STOSS, () => { a.shake(20); }); einmal(s, "drin", DRIN, () => { a.shake(26); for (let i = 0; i < a.n(30); i++) { const w = rand(-1.3, 1.3), v = rand(200, 700); a.P({ type: "spark", ...welt(s, -50, -90), vx: s.dir * Math.cos(w) * v, vy: Math.sin(w) * v - 120, g: 700, life: rand(0.4, 0.7), size: rand(3, 7), col: i % 2 ? COL.gold : s.col }); } });
    feld(c, s, () => {
      const weg = aus(s, 0.24);
      const r = rng(8); c.fillStyle = "#fff"; c.globalAlpha = s.deck * smooth(t / 0.3) * weg * 0.8; c.beginPath(); for (let i = 0; i < 40; i++) { const x = r(-150, 1500), y = r(-366, -110), g = r(1.5, 3.4); c.moveTo(x + g, y); c.arc(x, y, g, 0, TAU); } c.fill(); c.globalAlpha = s.deck;
      // Ausholen und Stoß
      const hol = smooth((t - 0.74) / 0.16) * (1 - smooth((t - 0.9) / 0.06)), st = smooth((t - 0.9) / 0.06) * (1 - smooth((t - 1.08) / 0.2)), leb = back((t - FERTIG) / 0.2);
      c.save(); c.translate(s.X + hol * 62 - st * 58, Y); c.rotate(hol * 0.34 - st * 0.3); const g = (q < 1 ? 1 : 1 + 0.05 * Math.sin(clamp((t - FERTIG) / 0.2, 0, 1) * Math.PI) * 1.6); c.scale(g, g); c.globalAlpha = s.deck * weg;
      if (q > 0) {
        const bi = layer("fwc-kopf" + s.ch + s.col, -b.g / 2, -b.g / 2, b.g / 2, b.g / 2, k => {
          k.beginPath(); umriss(b)(k); strich(k, 34, INK); strich(k, 22, s.col); strich(k, 9, "#fff3b0");
          k.imageSmoothingQuality = "high"; k.drawImage(b.linien, b.ox, b.oy, b.g, b.g);
        });
        if (q < 1) { const w0 = -Math.PI / 2 + 0.62 * TAU; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 330, w0, w0 + q * TAU); c.closePath(); c.save(); c.clip(); blit(c, layer("fwc-linie" + s.ch + s.col, -b.g / 2, -b.g / 2, b.g / 2, b.g / 2, k => { k.beginPath(); umriss(b)(k); strich(k, 38, INK); strich(k, 27, s.col); strich(k, 15, COL.gold); strich(k, 6, "#fff"); })); c.restore(); }
        else { blit(c, bi); if (leb > 0 && t < 1.4) { c.globalAlpha = s.deck * weg * smooth((t - FERTIG) / 0.2); for (const [x, y, o] of [[176, -84, 0], [190, 70, 2], [-150, 118, 4]]) glitzer(c, x, y, 24 * (a.calm ? 1 : 0.85 + 0.15 * Math.sin(t * 8 + o)), "#fff3b0"); } }
      }
      c.restore();
    });
  },
  front(c, s, a) {
    const t = s.t, K = C, [x, y] = K.ball(s);
    feld(c, s, () => {
      const weg = aus(s, 0.2);
      // Schweif: aus der Bahn gerechnet, damit er nie reißt
      if (!a.calm && t < 1.2) { const P = []; for (let k = 0; k < 9; k++) { const z = t - k * 0.013; if (z > 0) P.push(K.ball({ ...s, t: z })); } for (const [w, col] of [[48, INK], [36, s.col], [22, COL.gold], [9, "#fff"]]) for (let i = 1; i < P.length; i++) { c.beginPath(); c.moveTo(...P[i - 1]); c.lineTo(...P[i]); strich(c, w * (1 - i / 10), col); } }
      // Aufprall am Kopf und im Tor
      const knall = (px, py, t0, R, d) => { const k = (t - t0) / d; if (k > 0 && k < 1) at(c, px, py, 0.2, back(k * 2.6) * (1 - smooth((k - 0.65) / 0.35)), () => { shape(c, star(0, 0, R * 0.55, R, 11), s.col, INK, L + 1); shape(c, star(0, 0, R * 0.38, R * 0.7, 11, 0), COL.gold, null); shape(c, star(0, 0, R * 0.2, R * 0.4, 11), "#fff", null); }); };
      knall(s.X - s.b.b / 2 - 30, Y - 4, a.calm ? 0.8 : STOSS, 78, a.calm ? 0.5 : 0.24); knall(-70, -92, DRIN, 128, 0.42);
      at(c, x, y, 0, weg, () => {
        if (t < STOSS) for (let i = 0; i < 9; i++) { const w = i / 9 * TAU + (a.calm ? 0 : t * 9), l = 56 + (i % 3) * 18; c.beginPath(); c.moveTo(Math.cos(w) * 32, Math.sin(w) * 32); c.lineTo(Math.cos(w) * l, Math.sin(w) * l); strich(c, 9, INK); strich(c, 4.5, i % 2 ? "#fff" : COL.gold); }
        drawBall(c, s.skin, 0, 0, 34, t * 14);
      });
    });
    if (!a.calm && t > 0.03 && t < STOSS) for (let i = 0; i < a.n(3); i++) { const p = welt(s, x, y), w = rand(0, TAU), v = rand(80, 320); a.P({ type: "spark", ...p, vx: Math.cos(w) * v, vy: Math.sin(w) * v, g: 500, life: rand(0.25, 0.55), size: rand(2.5, 5), col: i ? COL.gold : "#fff" }); }
  },
  ton({ osc, noise }) {
    noise(FERTIG, 0.22, "highpass", 5200, 0.8, 0, 7500); [523, 587, 659, 784, 880, 1047, 1175, 1319].forEach((f, i) => osc("sine", f, f * 1.02, 0.14, 0.1, AN + i * 0.066));
    osc("sine", 300, 620, 0.2, 0.12, 0.74); osc("square", 190, 90, 0.12, 0.26, STOSS); noise(0.08, 0.4, "lowpass", 1400, 1, STOSS);
    osc("sine", 120, 36, 0.45, 0.75, DRIN); noise(0.45, 0.4, "lowpass", 1800, 0.7, DRIN, 300); for (let i = 0; i < 7; i++) noise(0.04, 0.14, "highpass", 4200, 1, DRIN + 0.12 + i * 0.05);
  },
};
export default C;
