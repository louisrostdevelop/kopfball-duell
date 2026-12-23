// Kraken-Dunk: Ein Fangarm ringelt sich zum Basketballkorb, ein zweiter hebt den Torschützen hoch, der stopft den Ball
// hinein und bleibt am Ring hängen. Der Ball fällt dem Kraken, der aus dem Rasen linst, auf den Kopf.
import { ENDE, INK, TAU, aus, back, blit, box, clamp, drawBall, drawHead, einmal, eo, feld, frei, inside, layer, mix, rand, rohr, shape, smooth, staub, strich, welt } from "../kit.js";
import { LILA as F, arm, ausBoden, glotz, lachen, loch, rumpf, wangen } from "./arm.js";

const RX = 84, RY = 24, KY = -232, SLAM = 0.78, BONK = 0.93;
// Ort des Torschützen: hoch, ausholen, stopfen, baumeln
const held = (s, calm) => {
  const t = s.t; if (t < 0.52) { const k = eo((t - 0.12) / 0.36); return { x: mix(250, 212, k), y: mix(110, -262, k), r: 0.3 * k }; }
  if (t < SLAM) { const k = clamp((t - 0.52) / (SLAM - 0.52), 0, 1), e = k * k; return { x: mix(212, 104, e), y: -262 - Math.sin(k * Math.PI) * 22 + 84 * e * e, r: mix(0.3, -0.35, e) }; }
  const e = t - SLAM, w = calm ? 0.15 : Math.sin(e * 11) * 0.34 * Math.exp(-e * 1.6); return { x: 112 + w * 46, y: -170 + Math.abs(w) * 6, r: -w - 0.08 };
};
const korb = (s, y, w) => { const p = [[-190, 60], [-206, -60], [-196, -170], [-140, y + 6]]; for (let k = 0; k <= 9; k++) { const a = Math.PI + k / 9 * TAU * 1.06; p.push([Math.cos(a) * RX, y + Math.sin(a) * RY + w * Math.cos(a)]); } return p; };
const TEIL = 7.5 / 12;   // bis hierher hintere Ringhälfte

const lage = (s, a) => { const t = s.t, e = t - SLAM, auf = back((t - 0.03) / 0.3) * aus(s, 0.24), w = e > 0 && !a.calm ? Math.sin(e * 26) * 12 * Math.exp(-e * 5) : 0; return { auf, ab: (1 - auf) * 400, y: KY + (e > 0 ? 9 * Math.exp(-e * 4) : 0) + w * 0.6, w }; };
export default {
  dur: ENDE, still: 0.9, hoch: 352, ball: true, react: { opp: ["grey", 9] },
  start(s, a) { s.X = frei(s, [580, 620, 660, 700, 740, 520, 330, 270], 85); a.shake(14); },
  back(c, s, a) {
    const t = s.t, X = s.X, q = lage(s, a), H = held(s, a.calm), bonk = t > BONK ? Math.sin(clamp((t - BONK) / 0.2, 0, 1) * Math.PI) : 0, k = eo(t / 0.14) * aus(s, 0.12);
    einmal(s, "auf", 0.05, () => { for (const x of [-190, 20, 240]) { staub(s, a, X + x, 60, 6); for (let i = 0; i < a.n(7); i++) a.P({ type: "rock", ...welt(s, X + x + rand(-40, 40), -4), vx: rand(-300, 300), vy: rand(-720, -300), life: rand(0.5, 0.8), size: rand(7, 13), col: i % 2 ? "#8a5a3c" : "#3fc763", g: 1800, rot: rand(0, TAU), vr: rand(-10, 10) }); } });
    einmal(s, "slam", SLAM, () => { a.shake(24); });
    feld(c, s, () => {
      c.translate(X, 0);
      loch(c, 10, 118, k); loch(c, -190, 56, k); loch(c, 250, 56, k);
      ausBoden(c, () => {
        // Arm mit dem Schützen, hinter allem
        c.save(); c.translate(0, t > 0.6 ? q.ab : 320 * (1 - smooth(t / 0.22))); arm(c, [[250, 60], [268, -40], [H.x * 0.4 + 190, -130 - Math.max(0, -H.y - 170) * 0.5], [H.x + 74, H.y + 56], [H.x + 34, H.y + 52]], 66, 34, F, { seite: -1 }); c.restore();
        // Kopf linst aus dem Rasen
        const kopf = back((t - 0.1) / 0.28) * aus(s, 0.24);
        c.save(); c.translate(10, (1 - kopf) * 170 + 70); c.scale(1 + bonk * 0.1, 1 - bonk * 0.14); rumpf(c, 214, 178, F);
        const bx = clamp(H.x / 200, -1, 1), by = -1; blit(c, layer("krake-dunkband" + s.col, -120, -170, 120, -100, u => { inside(u, box(-103, -160, 206, 60, 46), () => { shape(u, v => { v.moveTo(-120, -128); v.quadraticCurveTo(0, -156, 120, -128); v.lineTo(120, -102); v.quadraticCurveTo(0, -130, -120, -102); v.closePath(); }, s.col, INK, 5); }); }));
        for (const f of [-1, 1]) glotz(c, f * 44, -92, 33, t > BONK ? -f * 0.75 : bx, by, F); c.restore();
        // Korb: Stiel, hintere Ringhälfte
        c.save(); c.translate(0, q.ab); arm(c, korb(s, q.y, q.w), 74, 25, F, { bis: TEIL, seite: 1 }); c.restore();
      });
      loch(c, 10, 118, k, true); loch(c, -190, 56, k, true); loch(c, 250, 56, k, true);
    });
  },
  front(c, s, a) {
    const t = s.t, X = s.X, q = lage(s, a), H = held(s, a.calm), e = t - SLAM;
    feld(c, s, () => {
      c.translate(X, 0);
      ausBoden(c, () => {
        // Ball: in der Hand, durchs Netz, auf den Kopf, hüpft davon
        let bx = H.x - 74, by = H.y - 34, r = 31, sq = 1;
        if (t < 0.52) { bx = H.x - 74; by = H.y - 34; }
        if (e > 0) { const f = clamp(e / (BONK - SLAM), 0, 1); bx = 4; by = mix(q.y - 10, -136, f); if (t > BONK) { const v = t - BONK, w = t - 1.3; bx = 6 + (a.calm ? 0 : Math.sin(v * 17) * 9); by = -136 - (a.calm ? 0 : Math.abs(Math.sin(v * 13)) * 26 * Math.exp(-v * 7)); if (w > 0) { bx -= 360 * w; by = Math.min(-30, by - 260 * w + 2300 * w * w); } } }
        const zeig = () => { c.save(); c.translate(bx, by); const z = t > 1.4 ? aus(s, 0.18) : 1; c.scale(z, z * sq); drawBall(c, s.skin, 0, 0, r, t * 6); c.restore(); };
        if (t >= SLAM) zeig();
        // Netz unter dem Ring
        c.save(); c.translate(0, q.ab);
        const beul = e > 0 && e < 0.2 ? Math.sin(e / 0.2 * Math.PI) * 14 : 0, tief = 58 + beul * 1.5, un = 48 + beul * 0.5; c.beginPath();
        for (let k = 0; k <= 7; k++) { const u = k / 7 * 2 - 1, v = (y, j) => { const g = y / tief, b = mix(RX - 6, un, g) * clamp(u + j, -1, 1); c.lineTo(b, q.y + RY * Math.sqrt(Math.max(0, 1 - (b / RX) ** 2)) * (1 - g * 0.4) + y); }; for (const d of [-1, 1]) { c.moveTo((RX - 6) * u, q.y + RY * Math.sqrt(Math.max(0, 1 - u * u))); v(tief / 3, d / 7); v(tief * 2 / 3, 0); v(tief, d / 7); } }
        strich(c, 8, INK); strich(c, 4, "#fff");
        arm(c, korb(s, q.y, q.w), 74, 25, F, { von: TEIL, seite: 1 }); c.restore();
        if (t < SLAM) zeig();
        // Torschütze mit Handschuhen, vom Arm gehalten
        c.save(); c.translate(0, t > 1.3 ? q.ab : 0); const griff = e > 0;
        for (const f of [-1, 1]) { const hx = griff ? 52 + (f > 0 ? 34 : 0) : bx + (f > 0 ? 22 : -8), hy = griff ? q.y + (f > 0 ? 14 : 22) : by + (f > 0 ? 24 : 26); rohr(c, u => { u.moveTo(H.x + f * 30, H.y + 28); u.quadraticCurveTo(H.x + f * 46 - 8, (H.y + hy) / 2, hx, hy); }, 13, "#fff"); }
        drawHead(c, s.ch, H.x, H.y, 54, { dir: -1, mood: "happy", look: 0, t });
        c.save(); c.translate(H.x, H.y); c.rotate(H.r * 0.3); arm(c, [[78, 44], [48, 62], [0, 68], [-44, 54], [-54, 34]], 33, 17, F, { seite: -1 }); c.restore();
        c.restore();
      });
      // Einschlag am Ring: Zacken
      if (e > 0 && e < 0.2 && !a.calm) { const z = eo(e / 0.2); c.beginPath(); for (let k = 0; k < 9; k++) { const w = Math.PI + (k + 0.5) / 9 * Math.PI, r0 = 80 + z * 55, r1 = r0 + 34 * (1 - z); c.moveTo(Math.cos(w) * r0, q.y + Math.sin(w) * r0 * 0.62); c.lineTo(Math.cos(w) * r1, q.y + Math.sin(w) * r1 * 0.62); } strich(c, 14, INK); strich(c, 7, "#ffe14d"); }
    });
  },
  ton({ osc, noise }) {
    noise(0.3, 0.3, "lowpass", 300, 1, 0.02, 120); osc("sine", 90, 260, 0.3, 0.2, 0.1); osc("sine", 300, 780, 0.22, 0.1, 0.5);
    osc("square", 150, 55, 0.18, 0.2, SLAM); noise(0.12, 0.35, "bandpass", 1800, 1, SLAM, 700); noise(0.14, 0.2, "highpass", 3500, 1, SLAM + 0.05, 6000);
    for (let k = 0; k < 4; k++) osc("triangle", 190, 150, 0.08, 0.13 * (1 - k * 0.2), SLAM + 0.06 + k * 0.08); osc("sine", 520, 170, 0.16, 0.24, BONK);
  },
};
