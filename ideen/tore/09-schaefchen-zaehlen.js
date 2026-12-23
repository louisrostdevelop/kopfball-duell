// Schäfchen zählen: Nacht, Weidezaun, ein Bogen aus Schafen über dem Gegner. Nummer 3 ist der Schütze im Wollmantel, der Ball hüpft als Lamm hinterher.
import * as K from "../kit.js";
import { charById } from "/js/content/config.js";
const { COL, G, FT, GOAL_W, INK, TAU, W, at, aus, back, box, clamp, drawBall, drawHead, drawWornShoe, ell, eo, feld, glow, inside, lin, mix, rohr, shade, shape, smooth, star, strich } = K;
const L = 5, WOLL = "#fff8ec", WOLLD = "#cfc3ea", WOLLH = "#ffffff", GES = "#4a3a78", GESL = "#6d59a6", MOND = "#ffd84a", ROSA = "#ff9ec2";
const APX = 600, VON = 1010, BIS = 220;   // die Schafe springen vom Feld her Richtung Tor
const form = (c, pfad, col, innen, lw = L) => { shape(c, pfad, col, null); if (innen) inside(c, pfad, innen); shape(c, pfad, null, INK, lw); };
const fleck = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
const ort = (s, i) => Math.abs(s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) / s.gr;
/** Zeichen, das auch vor dem rechten Tor richtig herum steht */
const zeichen = (c, s, z, x, y, px, col = INK, rand) => { c.save(); c.translate(x, y); c.scale(s.dir, 1); c.font = `${px}px 'Lilita One'`; c.textAlign = "center"; c.textBaseline = "alphabetic"; if (rand) { c.lineWidth = px * 0.24; c.strokeStyle = rand; c.strokeText(z, 0, px * 0.35); } c.fillStyle = col; c.fillText(z, 0, px * 0.35); c.restore(); };

/** Bodenringe der versteckten Spieler: Rasen vor dem Zeichnen merken, danach wieder darüberlegen */
function merken(c, s) {
  const m = c.getTransform(); s.rasen = s.pos.map(x => { const X = Math.floor(m.a * (x - 68) + m.e), Y = Math.floor(m.d * (G - 16) + m.f), w = Math.ceil(m.a * 136), h = Math.ceil(m.d * 40), b = document.createElement("canvas"); b.width = w; b.height = h; b.getContext("2d").drawImage(c.canvas, -X, -Y); return [b, X, Y]; });
}
const ringeWeg = (c, s) => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; for (const [b, x, y] of s.rasen || []) c.drawImage(b, x, y); c.restore(); };
/** Das Band des Tor-Moments wird Nacht: nur die Teamfarbe der Fläche (fester Farbton) wechselt, Schrift und Kopf bleiben */
function nachtband(c, k, i) {
  const w = c.canvas.width, y0 = Math.round(c.canvas.height * 0.04), h = Math.round(c.canvas.height * 0.4), d = c.getImageData(0, y0, w, h), a = d.data;
  const f = farbe(shade([COL.p1, COL.p2][i], -0.18)), hi = i ? 2 : 0, lo = i ? 0 : 2, span = f[hi] - f[lo], ton = (f[1] - f[lo]) / span;
  for (let n = 0; n < a.length; n += 4) { const u = a[n + hi] - a[n + lo]; if (u < 14 || Math.abs((a[n + 1] - a[n + lo]) / u - ton) > 0.065) continue; const o = Math.min(1, u / span) * k; a[n] += (52 - f[0]) * o; a[n + 1] += (44 - f[1]) * o; a[n + 2] += (140 - f[2]) * o; }
  c.putImageData(d, 0, y0);
}
/** Farbangabe in drei Zahlen */
const farbe = t => { const z = t.match(/\d+(\.\d+)?/g); return t[0] === "#" ? [1, 3, 5].map(i => parseInt(t.slice(i, i + 2), 16)) : z.slice(0, 3).map(Number); };

/** Wolke aus Kreisen: gemeinsame Kontur, Schatten unten, Licht oben */
function wolle(c, l, lw = L) {
  const p = (d = 0, dx = 0, dy = 0) => { c.beginPath(); for (const [x, y, r] of l) { c.moveTo(x + dx + r + d, y + dy); c.arc(x + dx, y + dy, r + d, 0, TAU); } };
  p(lw); c.fillStyle = INK; c.fill(); p(); c.fillStyle = WOLLD; c.fill();
  c.save(); p(); c.clip(); p(-1, -4, -11); c.fillStyle = WOLL; c.fill(); c.restore();
}
const RUMPF = Array.from({ length: 11 }, (_, i) => { const a = i / 11 * TAU + 0.2; return [Math.cos(a) * 48 - 4, Math.sin(a) * 33, 25 + (i % 3) * 2]; }).concat([[-4, 0, 44], [18, 0, 36], [-24, 0, 36]]);
const kringel = c => { c.beginPath(); for (const [x, y, w] of [[-44, -14, 0], [-14, -36, 0.4], [-46, 20, -0.4], [22, -30, 0.7]]) { c.moveTo(x - 9, y); c.arc(x, y, 9, Math.PI + w, TAU + w); } strich(c, 4, WOLLD); };
/** Beine: k = -1 angezogen .. 1 gestreckt */
function beine(c, k, y0 = 34) {
  for (const [x, f] of [[-34, -1], [-14, -1], [18, 1], [38, 1]]) at(c, x, y0, -f * k * 1.2, 1, () => { const l = 34 + 12 * Math.max(0, k); rohr(c, q => { q.moveTo(0, 0); q.lineTo(0, l); }, 14, GES); shape(c, box(-10, l - 4, 20, 13, 5), "#2c2150", INK, 4); });
}
function schild(c, s, n, x = 0, y = 4, wack = 0) {
  at(c, x, y, wack, 1, () => {
    c.beginPath(); c.moveTo(-20, -22); c.lineTo(8, -46); c.lineTo(22, -22); strich(c, 9, INK); strich(c, 4, "#c98a4a");
    form(c, box(-29, -25, 58, 54, 11), MOND, () => { c.fillStyle = "#f0a92e"; c.fillRect(-40, 18, 80, 20); c.fillStyle = "#fff0a8"; c.fillRect(-40, -26, 80, 9); });
    zeichen(c, s, n, 0, 2, 44);
  });
}
function schafskopf(c, augen = "froh") {
  for (const f of [0, 1]) at(c, f ? 72 : 40, -30, f ? -0.5 : 0.55, 1, () => form(c, ell(f ? 19 : -19, 6, 21, 11, f ? 0.2 : -0.2), GES, () => fleck(c, f ? 20 : -20, 9, 12, 5, ROSA)));
  form(c, q => { q.moveTo(34, -38); q.bezierCurveTo(40, -56, 78, -54, 82, -30); q.bezierCurveTo(88, 4, 82, 20, 62, 20); q.bezierCurveTo(42, 20, 34, -4, 34, -38); }, GES, () => { fleck(c, 70, -32, 22, 20, GESL); fleck(c, 64, 12, 24, 13, "#8b76c6"); });
  wolle(c, [[42, -46, 13], [58, -53, 15], [75, -46, 12]], 4);
  c.beginPath();
  if (augen === "zu") for (const x of [50, 73]) { c.moveTo(x - 8, -18); c.quadraticCurveTo(x, -9, x + 8, -18); }
  else for (const x of [50, 73]) { c.moveTo(x - 8, -14); c.quadraticCurveTo(x, -26, x + 8, -14); }
  strich(c, 5, "#fff"); fleck(c, 44, -3, 7, 4.5, "rgba(255,158,194,.75)"); fleck(c, 80, -3, 6, 4.5, "rgba(255,158,194,.75)");
  c.beginPath(); c.moveTo(56, 6); c.quadraticCurveTo(62, 12, 64, 6); c.quadraticCurveTo(67, 12, 73, 6); strich(c, 3.5, INK);
}
function schaf(c, s, n, k, augen) {
  beine(c, k); shape(c, ell(-66, -8, 13, 11), WOLL, INK, L); wolle(c, RUMPF); kringel(c);
  schafskopf(c, augen); if (n) schild(c, s, n, -10, 8, k * 0.12);
}
/** Der Schütze im Wollmantel */
function schuetze(c, s, k, t) {
  beine(c, k, 38); shape(c, ell(-70, -4, 14, 12), WOLL, INK, L);
  at(c, -4, 4, 0, 1.08, () => { wolle(c, RUMPF); kringel(c); });
  // Kapuze: Wolle rund ums Gesicht, Ohren hängen im Flugwind
  const X = 44, Y = -46, w = -k * 0.3, l = []; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; l.push([X + Math.cos(a) * 54, Y + Math.sin(a) * 52, 18]); }
  for (const f of [-1, 1]) at(c, X + f * 58, Y - 28, f * (0.35 + w), 1, () => form(c, ell(f * 27, 4, 32, 16, f * 0.25), WOLL, () => { fleck(c, f * 30, 8, 20, 8, ROSA); }));
  wolle(c, l.concat([[X, Y, 58]]));
  drawHead(c, s.ch, X, Y + 2, 48, { dir: 1, mood: "happy", look: 0.3, t });
  wolle(c, [[X - 34, Y - 47, 14], [X - 14, Y - 58, 17], [X + 10, Y - 58, 17], [X + 31, Y - 46, 14]], 4);
  schild(c, s, "3", -36, 20, k * 0.12);
}
/** Der Ball als Lamm: der ganze Ball bleibt frei, die Wolle ist ein Kranz, der Kopf sitzt daneben */
function lamm(c, s, k, t) {
  for (const [x, f] of [[-20, -1], [-6, -1], [10, 1], [24, 1]]) at(c, x, 32, -f * k * 0.9, 1, () => { rohr(c, q => { q.moveTo(0, 0); q.lineTo(0, 22); }, 9, GES); shape(c, box(-8, 18, 16, 10, 4), "#2c2150", INK, 3.5); });
  const l = []; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; l.push([Math.cos(a) * 39, Math.sin(a) * 39, 11]); }
  shape(c, ell(-53, -6, 10, 9), WOLL, INK, 4); wolle(c, l, 4); shape(c, ell(0, 0, 37), INK, null); drawBall(c, s.skin, 0, 0, 36, 0.5);
  at(c, 22, -4, 0, 0.72, () => schafskopf(c)); at(c, -22, 34, k * 0.1, 0.6, () => schild(c, s, "4", 0, 0, 0));
}
function zaun(c, k) {
  const latte = "#fff9f0", d = "#c9bbe6";
  for (const y of [-92, -46]) form(c, box(-262, y, 524, 21, 7), latte, () => { c.fillStyle = d; c.fillRect(-270, y + 13, 540, 10); });
  for (const x of [-230, -154, -77, 0, 77, 154, 230]) at(c, x, 0, 0, 1.12, () => form(c, q => { q.moveTo(-15, 4); q.lineTo(-15, -98); q.lineTo(0, -116); q.lineTo(15, -98); q.lineTo(15, 4); q.closePath(); }, latte, () => { c.fillStyle = d; c.fillRect(6, -120, 14, 130); }));
}
/** Hinterer Torrahmen mit Netz, liegt sonst unter dem Nachtrasen (Weltmasse, beide Tore) */
function torHinten(c) {
  c.save(); c.lineJoin = c.lineCap = "round";
  for (const f of [0, 1]) { c.save(); if (f) { c.translate(W, 0); c.scale(-1, 1); }
    const g = GOAL_W + 19, o = 378, u = 602; c.fillStyle = "rgba(20,14,70,.3)"; c.beginPath(); c.moveTo(-10, o); c.lineTo(g, o); c.lineTo(g, u); c.lineTo(-10, u); c.fill();
    c.save(); c.beginPath(); c.rect(-10, o, g + 10, u - o); c.clip(); c.beginPath(); for (let i = -24; i < 14; i++) { c.moveTo(i * 12, o); c.lineTo(i * 12 + 224, u); c.moveTo(i * 12 + 224, o); c.lineTo(i * 12, u); } strich(c, 1.4, "rgba(230,225,255,.42)"); c.restore();
    for (const [w, col] of [[10, INK], [5.5, "#b9bfe6"]]) { c.beginPath(); c.moveTo(-10, u); c.lineTo(g, u); c.lineTo(g, o); c.lineTo(-10, o); strich(c, w, col); } c.restore(); }
  c.restore();
}
/** Torexplosion der Nacht: Mondblau, Weiss und sattes Gelb */
function knall(c, t) {
  const k = back((t - 0.02) / 0.2) * (1 - smooth((t - 0.42) / 0.14)); if (k < 0.03) return;
  at(c, 20, -120, 0, k, () => { const z = K.rng(12), R = Array.from({ length: 26 }, (_, i) => i % 2 ? z(0.5, 0.62) : z(0.86, 1.12));
    for (const [r, col, lw] of [[300, "#8fe0ff", L + 2], [238, "#ffffff", 0], [205, "#ffd21f", 0], [128, "#fff6a8", 0]]) shape(c, q => { R.forEach((e, i) => q.lineTo(Math.cos(i / 26 * TAU) * r * e, Math.sin(i / 26 * TAU) * r * e)); q.closePath(); }, col, lw ? INK : null, lw); });
}
/** Fan mit Schlafmütze, eingenickt an der Bande */
function schlaefer(c, x, y, g, i, t) {
  at(c, x, y, (i % 2 ? 0.24 : -0.2) + Math.sin(t * 4 + i) * 0.03, g, () => {
    const haut = ["#f0c19a", "#9a6a4c", "#d9a077", "#6f4a38"][i % 4], m = ["#ff9ec2", "#ffd84a", "#8fd0ff"][i % 3];
    form(c, q => { q.moveTo(-34, 40); q.quadraticCurveTo(-34, 4, 0, 4); q.quadraticCurveTo(34, 4, 34, 40); q.closePath(); }, ["#6a57b8", "#8468c9", "#5a6fc4"][i % 3]);
    form(c, ell(0, -14, 25), haut, () => fleck(c, 0, 12, 26, 10, "rgba(60,30,110,.35)"));
    c.beginPath(); for (const e of [-9, 10]) { c.moveTo(e - 6, -12); c.quadraticCurveTo(e, -5, e + 6, -12); } strich(c, 4, INK); shape(c, ell(1, 1, 4, 3), INK, null);
    form(c, q => { q.moveTo(-25, -24); q.bezierCurveTo(-20, -62, 14, -64, 44, -34); q.quadraticCurveTo(30, -38, 25, -24); q.closePath(); }, m); shape(c, box(-29, -31, 58, 12, 6), "#fff", INK, 4); shape(c, ell(46, -30, 8), "#fff", INK, 4);
  });
}
function muetze(c, k, t) { // Zipfelmütze, sitzt bei r 54 auf dem Kopf
  at(c, 0, -30, 0, k, () => {
    const wip = Math.sin(t * 5) * 4;
    form(c, q => { q.moveTo(-50, 0); q.bezierCurveTo(-52, -62, -10, -86, 34, -74); q.bezierCurveTo(74, -64, 92, -30, 90, 8 + wip); q.bezierCurveTo(74, -14, 62, -24, 48, -26); q.lineTo(50, 0); q.closePath(); }, "#5f8dff", () => { c.beginPath(); for (const x of [-34, 4, 42, 76]) { c.moveTo(x, 10); c.quadraticCurveTo(x - 6, -50, x + 22, -100); } c.lineCap = "butt"; strich(c, 15, "#fff"); c.lineCap = "round"; fleck(c, -56, -20, 18, 60, "rgba(50,40,140,.25)"); });
    shape(c, box(-60, -11, 120, 25, 12), "#fff", INK, L); wolle(c, [[90, 18 + wip, 13], [100, 26 + wip, 10], [83, 28 + wip, 10]], 4);
  });
}
/** Lage auf dem Bogen */
const DAUER = 0.9;
function bogen(t, t0) { const u = (t - t0) / DAUER, v = clamp(u, 0, 1); return { u, x: mix(VON, BIS, v), y: -60 - (mix(222, 345, smooth((t - 0.86) / 0.24)) - 60) * 4 * v * (1 - v), rot: (0.5 - v) * 0.85 * Math.min(1, 8 * v, 8 * (1 - v)), k: Math.sin(v * Math.PI) * 1.05 }; }

export default {
  name: "Schäfchen zählen", satz: "Schafe springen über den Gegner. Beim dritten schläft er schon.",
  momente: [0.31, 0.75, 1.16],
  szene: {
    dur: K.ENDE, still: 1.16, hoch: 372, ball: true, react: { opp: "szWeg", me: "szWeg" }, reaktionen: { szWeg: () => ({ feet: true, dy: 5000 }) },
    back(c, s) {
      const n = smooth(s.t / 0.26) * aus(s, 0.2), h = -(G - FT) / s.gr; if (n < 0.02) return merken(c, s);
      feld(c, s, () => {
        c.globalAlpha *= n;
        c.fillStyle = lin(c, h - 620, h + 10, [[0, "#140d42"], [0.4, "#2c2178"], [0.75, "#6a52be"], [1, "#d0a8ea"]]); c.fillRect(-2500, h - 1600, 6000, 1605);
        // Sterne, wenige und groß
        [[60, -640], [250, -500], [960, -610], [1130, -440], [1330, -560], [1530, -430], [-60, -440], [860, -470], [1240, -690], [1010, -390], [1680, -620]].forEach(([x, y], i) => { const q = 0.75 + 0.25 * Math.sin(s.t * 5 + i * 2); shape(c, star(x, y, 3.5 * q, (i % 3 ? 11 : 17) * q, 4), "#fff3c4", null); });
        // Hügel
        c.save(); c.beginPath(); c.rect(-2500, h - 900, 6000, 900); c.clip(); for (const [x, y, rx, ry, col] of [[150, h + 40, 560, 130, "#5a45ad"], [1250, h + 40, 720, 150, "#523ea4"], [700, h + 50, 620, 105, "#3d2d86"], [1750, h + 50, 520, 120, "#3d2d86"], [-420, h + 50, 520, 120, "#3d2d86"]]) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, Math.PI, TAU); c.fill(); c.beginPath(); c.ellipse(x, y, rx, ry, 0, Math.PI, TAU); strich(c, 7, "#d9c0ff"); } c.restore();
        for (const [x, y, k] of [[110, h - 66, 0.8], [1420, h - 78, 0.6]]) at(c, x, y, 0, k * 0.42, () => { wolle(c, RUMPF, 0); fleck(c, 62, -14, 20, 25, GES); });
        // Fans am Rand sind schon eingenickt
        c.save(); c.beginPath(); c.rect(-2500, h - 900, 6000, 900); c.clip(); c.globalAlpha *= smooth((s.t - 0.3) / 0.3); [[-20, 1.1], [58, 0.95], [138, 1.05], [1262, 0.95], [1340, 1.08]].forEach(([x, g], i) => schlaefer(c, x, h - 26, g, i, s.t)); c.restore();
        c.fillStyle = lin(c, h, 90, [[0, "#5a57cf"], [0.35, "#3f46b4"], [1, "#2a2f86"]]); c.save(); c.globalAlpha *= 0.94; c.fillRect(-2500, h, 6000, 900); c.restore();
        knall(c, s.t);
        c.beginPath(); c.moveTo(-2500, h); c.lineTo(3500, h); strich(c, 9, INK); c.beginPath(); c.moveTo(-2500, h + 8); c.lineTo(3500, h + 8); strich(c, 6, "#cbb8ff");
        glow(c, APX, -10, 520, "255,226,150", 0.42 * smooth((s.t - 0.5) / 0.4), 0.3);
      });
      feld(c, s, () => { // Mond geht hinter dem Scheitel auf
        const m = eo((s.t - 0.34) / 0.5), y = mix(-120, -372, m), al = smooth((s.t - 0.34) / 0.2) * n; if (al < 0.02) return;
        c.globalAlpha *= al; const R = 178; glow(c, APX, y, 420, "255,226,130", 0.55);
        c.save(); c.beginPath(); c.rect(APX - 400, y - 400, 800, 800); c.arc(APX + 58, y - 50, R - 14, 0, TAU); c.clip("evenodd"); // Sichel: Kreis ohne den versetzten Kreis
        c.fillStyle = MOND; c.beginPath(); c.arc(APX, y, R, 0, TAU); c.fill(); c.fillStyle = "#fff0a0"; c.beginPath(); c.arc(APX + 11, y - 9, R - 10, 0, TAU); c.fill();
        fleck(c, APX - 118, y + 62, 17, 12, "#ffdf6c", 0.8); fleck(c, APX - 62, y + 126, 11, 8, "#ffdf6c", -0.4); c.restore();
      });
      c.save(); c.globalAlpha *= n; K.fieldLines(c, "rgba(208,192,255,.5)", { x0: -400, x1: W + 400, y0: -400, y1: 800 }); c.restore();
      c.save(); c.globalAlpha *= n; torHinten(c); c.restore(); merken(c, s);
    },
    front(c, s, a) {
      const t = s.t, weg = aus(s, 0.18), O = ort(s, 1 - s.i), S = ort(s, s.i), gr = 1 + 0.17 * smooth((t - 0.92) / 0.24);
      K.einmal(s, "puff", 0.6, () => { for (let i = 0; i < a.n(16); i++) a.P({ type: "smoke", ...K.welt(s, VON, -60), vx: K.rand(-220, 220), vy: K.rand(-200, 60), life: K.rand(0.3, 0.55), size: K.rand(14, 26), col: "rgba(255,248,236,.85)", drag: 3 }); });
      ringeWeg(c, s); if (t > 0.24) nachtband(c, smooth(t / 0.26) * aus(s, 0.2), s.i);
      const q = { dir: -s.dir, skin: s.skin, ch: s.ch };   // die Springer sind gespiegelt gezeichnet, die Zahlen bleiben lesbar
      feld(c, s, () => {
        c.globalAlpha *= smooth(weg * 1.4); c.translate(APX, 0); c.scale(gr, gr); c.translate(-APX, 0);
        const zk = back((t - 0.02) / 0.22), OX = mix(O, APX, smooth((t - 0.06) / 0.24));
        // gestrichelte Bahn
        c.save(); c.globalAlpha *= 0.6 * smooth((t - 0.1) / 0.2); c.beginPath(); for (let i = 1; i < 24; i++) { const v = i / 24, y = bogen(t, t - v * DAUER).y, x = mix(VON, BIS, v); if (i > 1) c.lineTo(x, y); else c.moveTo(x, y); } c.setLineDash([3, 17]); strich(c, 7, "#efe2ff"); c.restore();
        // Zaun klappt auf
        K.schatten(c, APX, 300, 0.35, 4); at(c, APX, 0, 0, 1, () => zaun(c), Math.max(0.03, zk));
        // Schaf 5 ist in der Warteschlange selbst eingeschlafen
        const da = back((t - 0.77) / 0.2), atm = Math.sin(t * 5) * 0.025;
        if (da > 0.02) { K.schatten(c, 1122, 94, 0.35, 3); at(c, 1122, 0, 0, -1.0 * da, () => { at(c, 0, -46, 0, 1 + atm, () => { for (const x of [-30, 34]) shape(c, ell(x + 16, 38, 22, 9), GES, INK, L); wolle(c, RUMPF); kringel(c); at(c, 16, 20, 0.2, 1, () => schafskopf(c, "zu")); schild(c, q, "5", -14, 10, -0.1); }, 1 - atm); }, 1.0 * da); }
        // Schütze läuft zum Absprung und schlüpft in den Wollmantel, der Ball rollt mit
        if (t < 0.66) { const u = smooth((t - 0.02) / 0.36), x = mix(mix(S, VON + 250, u), VON, smooth((t - 0.54) / 0.1)), hy = -Math.sin(u * Math.PI) * 60 - Math.abs(Math.sin(u * Math.PI * 3)) * 20; K.schatten(c, x, 50, 0.3, 3); drawBall(c, s.skin, mix(-50, VON + 260, smooth(t / 0.4)), -30 - Math.abs(Math.sin(t * 13)) * 34, 28, t * 9); drawHead(c, s.ch, x, -56 + hy, 54, { dir: 1, mood: "happy", look: 0, t }); drawWornShoe(c, undefined, x - 8, -8 + hy, 21, 1, s.col, 0, 0); }
        // Gegner: Lider sinken, dann kippt der Kopf selig zur Seite
        const zu = t > 0.8 || (t > 0.52 && t < 0.62), nick = t < 0.9 ? Math.sin(clamp((t - 0.45) / 0.35, 0, 1) * TAU) * 0.1 : 0, gk = mix(1.08, 1.4, smooth((t - 0.86) / 0.22));
        K.schatten(c, OX, 62 * gk, 0.4, 3);
        at(c, OX, 0, -0.2 * smooth((t - 0.72) / 0.2) + nick, gk, () => {
          shape(c, ell(0, -56, 62), "#fff", null);
          drawHead(c, s.gegner, 0, -56, 54, { dir: 1, mood: "", look: t < 0.8 ? -1.3 + t : 0.3, blink: zu, t });
          inside(c, ell(0, -56, 50), () => { // Mondlicht: helle Kante von der Seite, warmer Schein im Gesicht
            const m = smooth((t - 0.5) / 0.3); c.save(); c.globalAlpha *= m; glow(c, -4, -46, 66, "255,214,150", 0.75);
            c.fillStyle = "rgba(255,240,190,.85)"; c.beginPath(); c.arc(0, -56, 52, 0, TAU); c.arc(12, -58, 52, 0, TAU, true); c.fill("evenodd"); c.restore(); });
          if (zu && t > 0.8) { // geschlossene Lider: kraeftige Boegen mit Wimpern
            const haut = shade(charById(s.gegner).skin, 0.3); for (const e of [-9, 23]) { fleck(c, e, -59, 14.5, 12, haut); c.beginPath(); c.arc(e, -63, 13, 0.12 * Math.PI, 0.88 * Math.PI); { const f = e < 0 ? -1 : 1; c.moveTo(e + f * 10, -53); c.lineTo(e + f * 15, -48); c.moveTo(e + f * 4, -50); c.lineTo(e + f * 6, -44); } strich(c, 5.5, INK); }
            for (const e of [-24, 37]) fleck(c, e, -37, 9, 6.5, "#ff9a9a"); }
          if (t > 0.34) at(c, 0, -66, -0.06, -1, () => muetze(c, back((t - 0.34) / 0.2), t), 1);
          drawWornShoe(c, undefined, 14, -6, 20, 1, [COL.p1, COL.p2][1 - s.i], 0, 0);
        });
        if (t > 0.86) { // Atemblase und Z
          const r = (33 + 5 * Math.sin((t - 0.9) * 9)) * back((t - 0.86) / 0.18), nx = OX - 13, ny = -58, bx = nx - 0.82 * (r + 18), by = ny + 0.57 * (r + 18);
          if (r > 2) { c.beginPath(); c.moveTo(nx + 2, ny - 4); c.quadraticCurveTo(nx - 8, ny, nx - 19, ny + 3); c.lineTo(nx - 9, ny + 17); c.quadraticCurveTo(nx - 5, ny + 7, nx - 2, ny + 4); c.closePath(); c.fillStyle = "#bfeeff"; c.fill(); strich(c, 4, INK);
            shape(c, ell(bx, by, r), "rgba(150,225,255,.62)", INK, L); c.beginPath(); c.arc(bx, by, r * 0.74, Math.PI * 1.05, Math.PI * 1.5); strich(c, 7, "#fff"); fleck(c, bx + r * 0.42, by + r * 0.46, r * 0.14, r * 0.1, "#fff", -0.7); }
          [[118, -150, 38, 0.9], [160, -200, 50, 0.98]].forEach(([x, y, px, t0]) => { const k = back((t - t0) / 0.15); if (k > 0.02) zeichen(c, s, "Z", OX + x, y - (t - t0) * 30, px * k, "#fff", INK); });
        }
        // Springer: 1, 2, der Schütze als 3, zuletzt das Ball-Lamm
        const spring = (t0, y0, fn, sc, dx = 0) => {
          const b = bogen(t, t0); b.x += dx * b.k; if (b.u < -0.07) return; const d = back((b.u + 0.07) / 0.12), lauf = Math.max(0, b.u - 1), hop = lauf ? -Math.abs(Math.sin(lauf * 12)) * 14 * Math.max(0, 1 - lauf * 2.4) : 0;
          const lande = Math.max(0, 1 - Math.abs(b.u - 1.04) / 0.1) * 0.14, x = b.x - 95 * eo(lauf * 1.6) - 420 * Math.max(0, lauf - 0.3);
          K.schatten(c, x, 62 * sc * (1 - 0.4 * b.k), 0.32, 3); at(c, x, b.y + y0 + hop, b.rot, -sc * d * (1 + lande), () => fn(b.u >= 1 ? 0 : b.k), sc * d * (1 - lande));
        };
        for (const [t0, n] of [[0, "1"], [0.38, "2"]]) spring(t0, -24, k => schaf(c, q, n, k), n === "1" ? mix(1.32, 1.05, smooth((t - 0.42) / 0.3)) : 1.05);
        if (t > 0.8) spring(0.93, -40, k => lamm(c, q, k, t), 1.66, 168);
        if (t >= 0.62) spring(0.71, -28, k => schuetze(c, q, k, t), mix(1.0, 1.16, smooth((t - 0.86) / 0.2)));
      });
    },
  },
};
