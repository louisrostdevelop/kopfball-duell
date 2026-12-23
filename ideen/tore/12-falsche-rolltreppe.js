// Falsche Rolltreppe: Zwei Treppen nebeneinander zum selben Podest. Hinten trägt die orange den Schützen hinauf, vorn rennt der Gegner auf der braunen, die nach unten fährt.
import * as K from "../kit.js";
const { FT, GOAL_W, INK, TAU, W, at, aus, back, box, clamp, drawBall, drawHead, drawWornShoe, einmal, ell, eo, feld, inside, mix, poly, rohr, schatten, shape, smooth, staub, strich, COL } = K;
const L = 6, ORA = "#ff7a1f", ORAL = "#ffa552", ORAD = "#c24a0a", SENF = "#f2b632", SENFL = "#ffdf7d", BRAUN = "#7d4a2b", BRAUNL = "#a86f47", BRAUND = "#4a2814", CREME = "#fff0cf", TUERKIS = "#2bb8a8", TUERKISL = "#7fe6d6", TUERKISD = "#157b72";
const form = (c, pfad, col, innen, lw = L) => { shape(c, pfad, col, null); if (innen) inside(c, pfad, innen); shape(c, pfad, null, INK, lw); };
const fleck = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU); c.fill(); };
const startX = (s, i) => (s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir / s.gr;
const schuh = (c, x, y, r, col, dir = 1, rot = 0) => drawWornShoe(c, undefined, x, y, r, dir, col, rot, 1);

// ---------- Zwei gleiche Treppen, schräg hintereinander; beide steigen zum Tor hin an ----------
const LG = 470, HH = 164, STUFE = 84, TX = 46, TY = -38, DX = 116, DY = -112, OBEN = -258;   // TX/TY: Tiefe einer Treppe, DX/DY: Abstand zur hinteren
const VORN = { x: 1036, y: -94, a: BRAUNL, b: BRAUN, d: BRAUND, pfeil: -1 }, HINTEN = { x: 1036 + DX, y: -94 + DY, a: ORAL, b: ORA, d: ORAD, pfeil: 1 }, WINKEL = Math.atan2(HH, LG);
const linie = q => -HH * clamp(q / LG, 0, 1);
/** Ort auf der Treppe: u = 0 unten, 1 oben; Mitte der Stufentiefe */
const auf = (T, u) => [T.x - LG * u + TX * 0.55, T.y + linie(LG * u) + TY * 0.55];
function treppe(c, T, lauf) {
  c.save(); c.translate(T.x, T.y); c.scale(-1, 1);
  const off = ((lauf * T.pfeil) % STUFE + STUFE) % STUFE, tief = (x, y, dx, dy, col) => shape(c, poly([[x, y], [x + dx, y + dy], [x + dx - TX, y + dy + TY], [x - TX, y + TY]]), col, INK, 5);
  // Stufen: Tritt mit gelber Kante, dunkle Stirnseite
  inside(c, poly([[-72 - TX, -700], [LG + 14, -700], [LG + 14, 40], [-72 - TX, 40]]), () => {
    for (let i = Math.ceil(LG / STUFE); i >= -2; i--) {
      const x = i * STUFE + off - STUFE / 2, y = linie(x + STUFE / 2), u = linie(x - STUFE / 2);
      if (u - y > 2) tief(x, y, 0, u - y, "#7484ad");
      tief(x, y, STUFE, 0, "#f4f7ff"); tief(x, y, 17, 0, "#ffc928");
      shape(c, box(x, y, STUFE, 90, 2), "#b4c0da", INK, 5);
    }
  });
  // Einstieg: Blech mit Kamm
  tief(-74, 0, 68, 0, "#8f9abb"); shape(c, box(-74, 0, 68, 40, 2), "#6f7a9c", INK, 5);
  // Sockel, darüber die Wange mit schwarzem Gummi-Handlauf und großen Pfeilen
  shape(c, poly([[-66, 60], [LG + 60, -HH + 60], [LG + 60, 96], [-66, 96]]), T.d, INK, L);
  const band = q => { q.moveTo(-62, 10); q.lineTo(-8, 10); q.lineTo(LG, -HH + 14); q.lineTo(LG + 66, -HH + 14); q.lineTo(LG + 66, -HH + 94); q.lineTo(LG + 14, -HH + 94); q.lineTo(12, 92); q.lineTo(-62, 92); q.quadraticCurveTo(-102, 92, -102, 51); q.quadraticCurveTo(-102, 10, -62, 10); q.closePath(); };
  form(c, band, T.b, () => {
    c.save(); c.translate(0, 12); c.rotate(-WINKEL); c.fillStyle = T.a; c.fillRect(-200, 8, 900, 14); c.restore();
    c.save(); c.translate(0, 55); c.rotate(-WINKEL);
    const ab = 132, o = ((lauf * T.pfeil + (T.pfeil > 0 ? 86 : 0)) % ab + ab) % ab, p = T.pfeil;
    for (let i = -1; i < 5; i++) at(c, i * ab + o - 20, 1, 0, 0.94, () => shape(c, poly([[-46 * p, -13], [0, -13], [0, -34], [46 * p, 0], [0, 34], [0, 13], [-46 * p, 13]]), "#fff", INK, 5.5));
    c.restore();
  }, L + 1);
  c.beginPath(); c.moveTo(-50, 94); c.quadraticCurveTo(-106, 94, -106, 51); c.quadraticCurveTo(-106, 6, -62, 6); c.lineTo(-8, 6); c.lineTo(LG, -HH + 10); c.lineTo(LG + 40, -HH + 10); strich(c, 22, INK); strich(c, 11, "#4a4166"); c.save(); c.translate(0, -2.5); strich(c, 3, "#9d94bd"); c.restore();
  c.restore();
}
function podest(c) { // Platte in Schrägsicht, zwei Pfeiler
  const x0 = -6, x1 = 566, dx = DX + TX + 14, dy = DY + TY - 14;
  for (const [x, y] of [[60 + dx * 0.8, -110], [40, 0]]) form(c, box(x - 34, OBEN, 68, -OBEN + y + 4, 4), BRAUN, () => { c.fillStyle = BRAUNL; c.fillRect(x + 14, OBEN, 13, 400); c.fillStyle = BRAUND; c.fillRect(x - 34, OBEN, 20, 400); c.fillRect(x - 34, OBEN, 68, 82); });
  form(c, poly([[x0, OBEN], [x1, OBEN], [x1 + dx, OBEN + dy], [x0 + dx, OBEN + dy]]), CREME, () => { for (let i = 0; i < 6; i++) for (let k = 0; k < 3; k++) if ((i + k) % 2 === 0) { const b = (x1 - x0) / 6, x = x0 + i * b + dx * k / 3, y = OBEN + dy * k / 3; shape(c, poly([[x, y], [x + b, y], [x + b + dx / 3, y + dy / 3], [x + dx / 3, y + dy / 3]]), "#ffcf8f", null); } });
  form(c, box(x0, OBEN, x1 - x0, 54, 4), ORA, () => { c.fillStyle = "#fff"; c.fillRect(x0, OBEN, 700, 9); c.fillStyle = ORAD; c.fillRect(x0, OBEN + 36, 700, 20); });
}

// ---------- Hängematte: 0,0 = Mitte auf dem Podest, breit gespannt ----------
const HX = 252, HY = OBEN - 46, PF = 200;
const tuch = (rand, tiefe) => q => { q.moveTo(-PF + 26, -150); q.bezierCurveTo(-96, rand, 96, rand, PF - 26, -150); q.bezierCurveTo(110, tiefe, -110, tiefe, -PF + 26, -150); q.closePath(); };
function matte(c, s, da, t) {
  for (const f of [-1, 1]) { fleck(c, f * PF, 2, 34, 9, "rgba(90,40,0,.35)"); form(c, box(f * PF - 11, -184, 22, 186, 5), BRAUNL, () => { c.fillStyle = BRAUND; c.fillRect(f * PF - 11, -184, 9, 190); }, 5); shape(c, ell(f * PF, -192, 17), SENF, INK, 5); }
  fleck(c, 0, 4, 130, 12, "rgba(90,40,0,.3)");
  at(c, 0, -150, Math.sin(t * 5) * 0.03, 1, () => { c.translate(0, 150);
    for (const f of [-1, 1]) rohr(c, q => { q.moveTo(f * (PF - 30), -148); q.lineTo(f * PF, -164); }, 6, CREME);
    form(c, tuch(-92, 0), "#b87a14", null, 5);
    if (da) {
      const bein = q => { q.moveTo(92, -74); q.quadraticCurveTo(176, -132, 226, -84); }; rohr(c, bein, 15, "#fff");
      drawHead(c, s.ch, -18, -118, 74, { dir: 1, mood: "happy", look: 0, t });
    }
    form(c, tuch(da ? -34 : -70, da ? 32 : 10), SENFL, () => { c.fillStyle = ORA; for (let i = -4; i < 5; i++) { c.beginPath(); c.moveTo(i * 50 - 13, -170); c.lineTo(i * 50 + 13, -170); c.lineTo(i * 40 + 10, 40); c.lineTo(i * 40 - 10, 40); c.fill(); } fleck(c, 0, -2, 130, 16, "rgba(120,40,0,.28)"); }, L);
  });
}
function glas(c, x, y, k) { at(c, x, y, 0.06, k, () => {
  c.beginPath(); c.moveTo(2, 14); c.lineTo(-4, -46); c.lineTo(-26, -54); strich(c, 13, INK); strich(c, 6, "#ff4f68");
  form(c, poly([[-22, -26], [22, -26], [16, 34], [-16, 34]]), "#25c9b6", () => { c.fillStyle = "#e9fffb"; c.fillRect(-30, -28, 60, 13); fleck(c, 10, 6, 4, 17, "rgba(255,255,255,.8)"); }, 5); shape(c, ell(22, -26, 13), "#9ade3a", INK, 4.5);
}); }

// ---------- Rennender Gegner: Kopf vorn, zwei scharfe Schuhe, helle Wischer. 0,0 = Boden unter dem Kopf ----------
function renner(c, s, col, t, tempo) {
  if (!tempo) { drawHead(c, s.gegner, 0, -70, 66, { dir: -1, mood: "", look: 0, t }); schuh(c, -10, -6, 27, col, -1); return; }
  const w = (t - 1.2) * 15, v = Math.cos(w), hub = Math.sin(w), hopp = Math.abs(hub) * 8;
  at(c, 0, 0, WINKEL, 1, () => {   // alles längs der Steigung; -x ist vorn
    for (const [r, h, b] of [[70, 34, 12], [44, 20, 9]]) for (const o of [0, Math.PI]) { c.beginPath(); c.ellipse(2, -46, r, h, 0, o + 0.45, o + Math.PI - 0.45); strich(c, b, "#8fe6ff"); strich(c, b * 0.6, "#fff"); }
    const fuss = (k, h) => [k * 86 - 4, -20 - Math.max(0, h) * 34 - (k > 0 ? k * 26 : 0)], F = [fuss(-v, hub), fuss(v, -hub)];
    for (const i of [1, 0]) { const [fx, fy] = F[i], vorn = fx < 0; rohr(c, q => { q.moveTo(0, -100); q.quadraticCurveTo(fx * 0.7 - 14, vorn ? -84 : -48, fx, fy - 12); }, 17, K.shade(col, i ? -0.35 : -0.12)); }
    for (const i of [1, 0]) { const [fx, fy] = F[i]; schuh(c, fx - 6, fy, 34, col, -1, fx < 0 ? 0.2 * -fx / 82 : -0.75 * fx / 82); }
  });
  at(c, -34, -116 - hopp, -0.26, 1, () => {
    rohr(c, q => { q.moveTo(50, -34); q.lineTo(92, -26 + v * 12); }, 12, "#fff"); form(c, ell(100, -26 + v * 12, 17), "#fff", null, 5);
    drawHead(c, s.gegner, 0, -58, 72, { dir: -1, mood: "sad", look: Math.PI, t });
    form(c, ell(-14, -24, 19, 15 + 3 * Math.abs(hub)), "#7a2440", () => fleck(c, -14, -10, 13, 7, "#ff7d9c"), 5);
    rohr(c, q => { q.moveTo(-54, -18); q.lineTo(-84, -30 - v * 12); }, 12, "#fff"); form(c, ell(-92, -32 - v * 12, 17), "#fff", null, 5);
  });
}
const tropfen = (c, x, y, r, k) => at(c, x, y, r, k, () => form(c, q => { q.moveTo(0, -17); q.quadraticCurveTo(12, 0, 9, 7); q.quadraticCurveTo(0, 17, -9, 7); q.quadraticCurveTo(-12, 0, 0, -17); }, "#6fd8ff", () => fleck(c, -3, 4, 3, 5, "#e6fbff"), 4));

// ---------- Schnecke mit Einkaufstüte: schaut nach +x, winkt mit dem Fühler ----------
function schnecke(c, t, gruss) {
  const wink = Math.sin(t * 16) * 0.35 * gruss, kr = Math.sin(t * 9) * 3;
  const leib = q => { q.moveTo(-74 - kr, 2); q.quadraticCurveTo(-50, -20, -10, -20); q.lineTo(30, -22); q.quadraticCurveTo(46, -34, 44, -58); q.bezierCurveTo(44, -90, 96, -90, 94, -54); q.bezierCurveTo(92, -20, 78, 2, 50 + kr, 2); q.closePath(); };
  for (const [x, w, n] of [[60, -0.2, 0], [82, 0.36 + wink, 1]]) at(c, x, -74, w, 1, () => { rohr(c, q => { q.moveTo(0, 6); q.quadraticCurveTo(n * 5, -20, n * 3, -34); }, 7, "#ffb48c"); shape(c, ell(n * 3, -44, 15, 16), "#fff", INK, 4); shape(c, ell(n * 3 - 5, -43, 6.4), INK, null); shape(c, ell(n * 3 - 3, -46, 2.2), "#fff", null); });
  form(c, leib, "#ffc6a0", () => { fleck(c, 0, 4, 90, 9, "#e58e64"); fleck(c, 57, -44, 9, 6, "rgba(255,90,110,.6)"); }, L);
  c.beginPath(); c.arc(74, -52, 13, 0.1, 2.5); strich(c, 5, INK);
  form(c, ell(-14, -56, 49, 47), TUERKIS, () => { fleck(c, -8, -16, 54, 20, TUERKISD); fleck(c, -30, -90, 24, 8, TUERKISL, -0.4); }, L + 1);
  c.beginPath(); for (let i = 0; i <= 44; i++) { const w = i / 44 * 4.1 * Math.PI, r = 5 + i / 44 * 33; c.lineTo(-14 + Math.cos(w) * r, -54 + Math.sin(w) * r * 0.96); } strich(c, 13, INK); strich(c, 6, SENFL);
}

export default {
  name: "Falsche Rolltreppe", satz: "Der Schütze fährt gemütlich nach oben. Der Gegner rennt auf der falschen Treppe.",
  momente: [0.47, 0.73, 1.2],
  szene: {
    dur: K.ENDE, still: 1.2, hoch: 455, ball: true, react: { opp: "roWeg", me: "roWeg" }, reaktionen: { roWeg: () => ({ dy: -9000, feet: true }) },
    start(s, a) { a.shake(12); staub(s, a, 300, 170, 10); staub(s, a, 900, 200, 14); },
    back(c, s) {
      // Goldener Feierabend hinter der Hängematte, bei der Rennerei kühl und dunkel
      const g = eo((s.t - 0.86) / 0.2) * aus(s, 0.16); if (g <= 0) return; const p = K.welt(s, HX, HY - 90), q = K.welt(s, 1260, 0), v = c.createLinearGradient(q.x, 0, p.x, 0);
      v.addColorStop(0, "rgba(8,14,52,.7)"); v.addColorStop(0.6, "rgba(16,14,50,.6)"); v.addColorStop(1, "rgba(120,48,10,.45)");
      c.save(); c.globalAlpha = g; c.beginPath(); c.rect(-900, -900, 3600, FT + 900); c.clip(); c.fillStyle = v; c.fillRect(-900, -900, 3600, FT + 900);
      K.glow(c, W / 2, 130, 330, "12,14,52", 0.95, 0.75); c.fillStyle = "rgba(12,14,52,.6)"; c.fillRect(W / 2 - 200, 0, 400, FT - 90);
      const r = back((s.t - 0.86) / 0.24) * g; K.glow(c, p.x, p.y, 620 * r + 1, "255,180,60", 0.7);
      for (const [R, col] of [[330, "#d9691c"], [276, "#f59a2c"], [220, "#ffc648"]]) { c.beginPath(); c.arc(p.x, p.y, Math.max(0, R * r), 0, TAU); c.fillStyle = col; c.fill(); }
      c.restore();
    },
    front(c, s, a) {
      const t = s.t, weg = Math.max(0.001, aus(s, 0.16)), colG = [COL.p1, COL.p2][1 - s.i], h1 = back(t / 0.22), h2 = back((t - 0.06) / 0.22), hb = back((t - 0.03) / 0.22), lauf = (t - 1.2) * 170;
      einmal(s, "oben", 0.3, () => a.shake(10));
      feld(c, s, () => {
        c.translate(640, 0); c.scale(weg, weg); c.translate(-640, 0);
        schatten(c, 960, 260 * clamp(h1, 0, 1), 0.25, DY + 4); schatten(c, 800, 400 * clamp(h1, 0, 1), 0.3, 6); schatten(c, 260, 330 * clamp(hb, 0, 1), 0.26, 2);
        const steigt = (h, y, fn) => inside(c, k => k.rect(-400, -1200, 2200, 1200 + y + 10), () => { c.save(); c.translate(0, 560 * (1 - h)); fn(); c.restore(); });
        steigt(h1, DY, () => treppe(c, HINTEN, lauf));
        steigt(h2, 0, () => treppe(c, VORN, lauf)); steigt(hb, 0, () => podest(c));
        // Schnecke zieht auf der richtigen Treppe vorbei
        const su = 0.6 + 0.2 * clamp((t - 0.85) / 0.35, 0, 1) + Math.max(0, t - 1.2) * 0.25, [nx, ny] = auf(HINTEN, su), sk = back((t - 0.9) / 0.16);
        // Schütze: steigt ein, gleitet hinauf, plumpst in die Hängematte; der Ball fährt eine Stufe voraus
        const da = smooth((t - 0.86) / 0.13), liegt = da >= 1, xs = startX(s, s.i), hin = smooth((t - 0.04) / 0.24), us = 0.04 + 0.9 * clamp((t - 0.36) / 0.45, 0, 1), [rx, ry] = auf(HINTEN, us);
        const bu = clamp(us + 0.24, 0, 1), [bx, by] = auf(HINTEN, bu), bh = smooth((t - 0.1) / 0.22), ba = smooth((t - 0.8) / 0.16);
        const kx = mix(mix(-30, bx, bh), 484, ba), ky = mix(mix(-120, by - 36, bh) - Math.sin(bh * Math.PI) * 300, OBEN - 60, ba) - Math.sin(ba * Math.PI) * 40;
        const ball = () => drawBall(c, s.skin, kx, ky, 42, t < 0.34 ? t * 9 : 3.4 - ba * 4);
        const fahrer = () => {
          const sx = mix(mix(xs, rx, hin), HX - 18, da), sy = mix(mix(0, ry, hin) - Math.sin(hin * Math.PI) * 40, HY - 44, da) - Math.sin(da * Math.PI) * 60;
          at(c, sx, sy, 0, mix(1, 1.05, da), () => { drawHead(c, s.ch, 0, -76, 71, { dir: -1, mood: "happy", look: Math.PI, t }); schuh(c, -10, -6, 29, s.col, -1); });
        };
        if (hin > 0.6 && da < 0.05) { ball(); fahrer(); }
        if (sk > 0.02) at(c, nx, ny + 4, WINKEL * 0.9, sk * 1.1, () => { c.scale(-1, 1); schnecke(c, t, 1); });
        const mk = back((t - 0.84) / 0.16); if (mk > 0.02) at(c, HX, HY, 0, 1, () => matte(c, s, liegt, t), mk);
        if (liegt) glas(c, HX + 82, HY - 104, back((t - 0.99) / 0.12) || 0.001);
        if (!(hin > 0.6 && da < 0.05)) { if (ba > 0.5) fleck(c, 484, OBEN - 18, 46, 9, "rgba(90,40,0,.35)"); ball(); if (!liegt) fahrer(); }
        if (liegt) schuh(c, 474, OBEN - 116 + Math.sin(t * 9) * 2, 37, s.col, 1, -0.12);
        // Gegner: stürmt vor, wird zurückgetragen und rennt weiter auf der Stelle
        const an = smooth((t - 0.08) / 0.22), tempo = t > 0.3, u = 0.3 + 0.42 * smooth((t - 0.28) / 0.17) - 0.6 * smooth((t - 0.47) / 0.25) + 0.012 * Math.sin(t * 18) * (tempo ? 1 : 0), [gx, gy] = auf(VORN, u);
        const X = mix(startX(s, 1 - s.i), gx, an), Y = mix(0, gy, an) - Math.sin(an * Math.PI) * 60;
        at(c, X, Y, 0, 1, () => renner(c, s, colG, t, tempo));
        if (tempo) for (let i = 0; i < 3; i++) { const e = (t * 1.7 + i / 3 + 0.13) % 1; tropfen(c, X + 70 + (70 + 26 * i) * e, Y - 210 - (i % 2 ? 60 : 16) * e + 90 * e * e, 0.9 - e * 0.5, 1.5 * Math.max(0, Math.sin(e * Math.PI)) ** 0.6); }
      });
    },
  },
};
