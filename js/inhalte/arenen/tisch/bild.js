// Frühstückstisch: Winzige Köpfe auf einem riesigen Tisch vor dem Küchenfenster. Die Katze schaut dem Ball nach und erschrickt
// bei Toren, der Toaster wirft Toast; beide fehlen deshalb im ruhenden Hintergrund (s.still ohne Spielstand). Die
// Wackelpuddings zeichnet das Bauteil „jelly“.
import { bauschwolke, blit, box, clamp, ell, feldX, FLUCHT_Y, FT, G, glow, hintenX, inside, layer, lin, linX, poly, rng, shape, TAU, W } from "../../zeichnen.js";

let M = W / 2;                                      // Feldmitte; folgt der Feldgröße (frisch)
const frisch = () => { M = W / 2; };

function tischdecke(b, R, L) {
  b.fillStyle = "#8f7fdb"; b.fillRect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); L.pitch(b, R, "#8f7fdb", "#8f7fdb", null);
  // Karo: Längsstreifen in Perspektive, Querstreifen werden nach hinten schmaler
  b.save(); b.beginPath(); b.rect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); b.clip();
  const kb = (R.y1 - FLUCHT_Y) / (G - FLUCHT_Y); b.fillStyle = "rgba(255,255,255,.17)";
  for (let i = -20; i < 40; i += 2) { const a = i * W / 20, e = (i + 1) * W / 20; b.beginPath(); b.moveTo(hintenX(a), FT); b.lineTo(hintenX(e), FT); b.lineTo(M + (e - M) * kb, R.y1); b.lineTo(M + (a - M) * kb, R.y1); b.fill(); }
  const ys = [330, 349, 370, 394, 421, 452, 487, 527, 573, 625, 684, 752]; for (let i = 0; i < ys.length - 1; i += 2) b.fillRect(R.x0, ys[i], R.x1 - R.x0, ys[i + 1] - ys[i]);
  b.restore();
  b.fillStyle = lin(b, FT, FT + 130, [[0, "rgba(40,24,110,.42)"], [1, "rgba(40,24,110,0)"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, 130);
  // Fensterlicht: vier warme Felder auf dem Tisch, nur bei Sonne
  b.fillStyle = "rgba(255,240,170,.24)"; if (!R.himmel) for (const [y0, y1, s0, s1] of [[362, 452, 0, 0.42], [468, 640, 0.5, 1.28]]) for (const k of [0, 1]) { const xa = feldX(720) + k * 250, q = s => -s * 250; b.beginPath(); b.moveTo(xa + q(s0), y0); b.lineTo(xa + 225 + q(s0), y0); b.lineTo(xa + 225 + q(s1), y1); b.lineTo(xa + q(s1), y1); b.fill(); }
  L.fieldLines(b, "rgba(255,255,255,.88)", R);
  const r = rng(31); // Krümel
  for (let i = 0; i < 46; i++) { const x = r(R.x0, R.x1), y = r(FT + 30, R.y1), k = r(1.6, 4); b.fillStyle = "rgba(40,24,100,.3)"; b.beginPath(); b.ellipse(x + 1, y + 2, k * 1.3, k * 0.7, 0, 0, TAU); b.fill(); b.fillStyle = "#f0c27a"; b.beginPath(); b.ellipse(x, y, k * 1.2, k * 0.8, 0, 0, TAU); b.fill(); }
  // Tischkante hinten
  b.fillStyle = "#6e5fc0"; b.fillRect(R.x0, FT - 8, R.x1 - R.x0, 10); b.fillStyle = "rgba(255,255,255,.5)"; b.fillRect(R.x0, FT - 9, R.x1 - R.x0, 3);
  L.front(b, R, "", "#2f2370", "", true);
}
const standSchatten = (b, x, w) => { b.fillStyle = "rgba(30,16,90,.35)"; b.beginPath(); b.ellipse(x - 14, FT + 16, w, 13, 0, 0, TAU); b.fill(); };
const L3 = "#3b2f63";
function milch(b, x) {
  const y = FT + 16; standSchatten(b, x, 84);
  shape(b, box(x - 62, y - 236, 124, 236, 5), linX(b, x - 62, x + 62, [[0, "#d7e6fb"], [0.35, "#ffffff"], [1, "#e6effc"]]), L3, 6);
  shape(b, poly([[x - 62, y - 232], [x - 36, y - 300], [x + 36, y - 300], [x + 62, y - 232]]), "#4f9df2", L3, 6); shape(b, box(x - 42, y - 326, 84, 28, 4), "#7fbcff", L3, 6);
  inside(b, box(x - 59, y - 130, 118, 127, 3), () => { b.fillStyle = "#4f9df2"; b.beginPath(); b.moveTo(x - 60, y - 88); b.quadraticCurveTo(x - 30, y - 122, x, y - 92); b.quadraticCurveTo(x + 30, y - 62, x + 60, y - 94); b.lineTo(x + 60, y); b.lineTo(x - 60, y); b.fill(); });
  // Kuhflecken statt Schrift
  b.fillStyle = "#3b2f63"; for (const [dx, dy, r1, r2, a] of [[-26, -190, 22, 15, 0.5], [28, -160, 17, 23, 0.2], [30, -214, 13, 8, 0]]) { b.beginPath(); b.ellipse(x + dx, y + dy, r1, r2, a, 0, TAU); b.fill(); }
}
function glas(b, x) {
  const y = FT + 18; standSchatten(b, x, 62);
  shape(b, box(x - 52, y - 124, 104, 124, 18), "#d92f56", L3, 6); inside(b, box(x - 52, y - 124, 104, 124, 18), () => { b.fillStyle = "rgba(255,150,170,.5)"; b.fillRect(x - 52, y - 124, 104, 26); b.fillStyle = "rgba(255,255,255,.55)"; b.beginPath(); box(x - 40, y - 108, 12, 82, 6)(b); b.fill(); b.fillStyle = "#a81c41"; for (const [dx, dy] of [[10, -40], [30, -70], [-10, -76], [28, -22]]) { b.beginPath(); b.arc(x + dx, y + dy, 8, 0, TAU); b.fill(); } });
  shape(b, box(x - 58, y - 150, 116, 30, 7), "#fff3d6", L3, 6); b.fillStyle = "#ff8f7a"; for (let k = 0; k < 6; k++) b.fillRect(x - 52 + k * 19, y - 147, 9, 24);
}
function schale(b, x) {
  const y = FT + 18; standSchatten(b, x, 150);
  shape(b, ell(x, y - 128, 168, 34), "#fffdf4", L3, 6);
  const r = rng(5); inside(b, c => { c.rect(x - 200, y - 220, 400, 92); c.ellipse(x, y - 128, 164, 30, 0, 0, TAU); }, () => { for (let i = 0; i < 26; i++) { const a = r(0, TAU), d = Math.sqrt(r()); const cx = x + Math.cos(a) * d * 136, cy = y - 142 + Math.sin(a) * d * 20 - (1 - d) * 26, col = ["#ff8f3d", "#ff5f86", "#ffd23f", "#8fd35a"][i % 4]; shape(b, ell(cx, cy, 20, 15, r(-0.6, 0.6)), col, L3, 4); shape(b, ell(cx, cy, 6, 4), "#fff8e4", L3, 3); } });
  const p = c => { c.moveTo(x - 168, y - 128); c.quadraticCurveTo(x - 150, y - 10, x - 62, y); c.lineTo(x + 62, y); c.quadraticCurveTo(x + 150, y - 10, x + 168, y - 128); c.quadraticCurveTo(x, y - 74, x - 168, y - 128); c.closePath(); };
  shape(b, p, linX(b, x - 168, x + 168, [[0, "#1f9fa8"], [0.35, "#3fc9cc"], [1, "#168791"]]), L3, 6); inside(b, p, () => { b.fillStyle = "#fff8e4"; for (let k = -4; k < 5; k++) { b.beginPath(); b.arc(x + k * 40, y - 60 - Math.abs(k) * 5, 9, 0, TAU); b.fill(); } b.fillStyle = "rgba(255,255,255,.28)"; b.beginPath(); b.ellipse(x - 104, y - 74, 12, 36, 0.4, 0, TAU); b.fill(); });
}
function becher(b, x) {
  const y = FT + 16; standSchatten(b, x, 78);
  shape(b, ell(x + 76, y - 72, 30, 36), null, L3, 25); shape(b, ell(x + 76, y - 72, 30, 36), null, "#ffcf4a", 13);
  shape(b, box(x - 70, y - 146, 140, 146, 20), linX(b, x - 70, x + 70, [[0, "#f2a92a"], [0.3, "#ffd65c"], [1, "#f5b433"]]), L3, 6); shape(b, ell(x, y - 146, 70, 17), "#fff0c2", L3, 6); shape(b, ell(x, y - 143, 56, 11), "#6b3a24", null);
  b.fillStyle = "#fff8e4"; b.beginPath(); b.moveTo(x, y - 40); b.bezierCurveTo(x - 60, y - 82, x - 26, y - 116, x, y - 88); b.bezierCurveTo(x + 26, y - 116, x + 60, y - 82, x, y - 40); b.fill();
}
function dampf(c, x, y, t) { c.lineCap = "round"; for (const k of [-1, 0, 1]) { const ph = (t * 0.32 + k * 0.33 + 1) % 1; c.globalAlpha = 0.75 * Math.sin(ph * Math.PI); c.strokeStyle = "#fff"; c.lineWidth = 11 - ph * 5; const yy = y + 56 - ph * 110; c.beginPath(); c.moveTo(x + k * 26, yy + 44); c.bezierCurveTo(x + k * 26 + 20, yy + 26, x + k * 26 - 20, yy + 12, x + k * 26 + 4, yy - 8); c.stroke(); } c.globalAlpha = 1; }
function toaster(c, x, t, g, calm) {
  const y = FT + 18, fliegt = g < 2.8 && !calm, pop = fliegt ? Math.sin(clamp(g / 2.8, 0, 1) * Math.PI) : 0, rot = fliegt ? g / 2.8 * TAU : 0, idle = calm ? 0 : Math.max(0, Math.sin(t * 0.9)) ** 8 * 16;
  for (const d of [-1, 1]) { c.save(); c.translate(x + d * (44 + pop * 60), y - 158 - pop * 250 - idle); c.rotate(d * rot); blit(c, layer("tisch-toast", -50, -56, 50, 60, b => { const p = q => { q.moveTo(-36, 48); q.lineTo(-36, -8); q.bezierCurveTo(-58, -48, -20, -50, 0, -46); q.bezierCurveTo(20, -50, 58, -48, 36, -8); q.lineTo(36, 48); q.closePath(); }; shape(b, p, "#c97a35", L3, 6); b.save(); b.scale(0.78, 0.78); shape(b, p, "#ffd894", null); b.restore(); })); c.restore(); }
  blit(c, layer("tisch-toaster", -190, y - 190, 190, y + 20, b => toasterBild(b, 0, y)), x);
}
function toasterBild(b, x, y) {
  standSchatten(b, x, 160);
  shape(b, box(x - 176, y - 88, 26, 34, 6), "#3b2f63", L3, 5);
  shape(b, box(x - 152, y - 158, 304, 150, 46), lin(b, y - 158, y, [[0, "#ff8b78"], [0.4, "#f0523f"], [1, "#b92c2f"]]), L3, 6);
  b.fillStyle = "rgba(255,255,255,.6)"; b.beginPath(); box(x - 118, y - 144, 190, 13, 6)(b); b.fill();
  b.fillStyle = "rgba(40,10,40,.75)"; for (const d of [-1, 1]) { b.beginPath(); box(x + d * 62 - 50, y - 164, 100, 13, 6)(b); b.fill(); }
  // freundliches Gesicht aus zwei Reglern und einer Leiste
  for (const d of [-1, 1]) { shape(b, ell(x + d * 58, y - 86, 19), "#fff6e2", L3, 5); shape(b, ell(x + d * 58 - 5, y - 84, 7), L3, null); }
  b.beginPath(); b.arc(x, y - 78, 26, 0.35, Math.PI - 0.35); b.lineWidth = 6; b.strokeStyle = L3; b.stroke();
  shape(b, box(x - 120, y - 14, 44, 16, 4), "#3b2f63", L3, 4); shape(b, box(x + 76, y - 14, 44, 16, 4), "#3b2f63", L3, 4);
}
/** Katze: Kopf und Pfoten über der Tischkante, Pupillen folgen dem Ball, bei Toren springt sie hoch */
function katze(c, x, y, ball, t, g, calm, zier) {
  const bx = ball ? ball.x : M, by = ball ? ball.y : 400, schreck = g < 3, up = schreck && !calm ? Math.sin(clamp(g / 3, 0, 1) * Math.PI) ** 0.4 : 0, hy = y - 98 - up * 66 + Math.sin(t * 1.6) * 3, look = clamp((bx - x) / 700, -1, 1), tilt = look * 0.07;
  const ks = layer("tisch-katze", -170, -190, 170, 150, b => {
    for (const d of [-1, 1]) { shape(b, poly([[d * 128, -40], [d * 122, -168], [d * 34, -104]]), "#f0913c", "#5b2c22", 7); shape(b, poly([[d * 108, -72], [d * 106, -136], [d * 58, -102]]), "#ffb7a6", null); }
    const head = q => { q.ellipse(0, 0, 146, 116, 0, 0, TAU); }; shape(b, head, "#f7a24a", "#5b2c22", 7);
    inside(b, head, () => { b.fillStyle = "#d9722c"; for (const [dx, w] of [[-34, 14], [0, 18], [34, 14]]) { b.beginPath(); box(dx - w / 2, -124, w, 66, 8)(b); b.fill(); } for (const d of [-1, 1]) for (const dy of [-4, 26]) { b.beginPath(); box(d > 0 ? 108 : -160, dy, 52, 13, 6)(b); b.fill(); } b.fillStyle = "#fff1dc"; b.beginPath(); b.ellipse(-30, 58, 46, 36, 0, 0, TAU); b.ellipse(30, 58, 46, 36, 0, 0, TAU); b.fill(); });
    shape(b, poly([[-15, 24], [15, 24], [0, 42]]), "#ff7f8f", "#5b2c22", 5);
    b.strokeStyle = "#5b2c22"; b.lineWidth = 4; for (const d of [-1, 1]) for (const k of [-1, 0, 1]) { b.beginPath(); b.moveTo(d * 74, 48 + k * 13); b.lineTo(d * 160, 42 + k * 24); b.stroke(); }
  });
  c.save(); c.beginPath(); c.rect(x - 260, -400, 520, y + 392); c.clip();
  // Schwanz
  c.lineCap = "round"; const sw = Math.sin(t * 2.2) * 22; for (const [w, col] of [[42, "#5b2c22"], [30, "#f0913c"]]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(x - 176, y + 30); c.bezierCurveTo(x - 210, y - 110, x - 150 + sw, y - 150, x - 196 + sw, y - 214); c.stroke(); }
  shape(c, ell(x, y + 40 - up * 40, 128, 118), "#f0913c", "#5b2c22", 7);
  c.translate(x, hy); c.rotate(tilt); blit(c, ks);
  // Augen
  const wide = schreck, blink = !calm && !wide && Math.sin(t * 0.8) > 0.992;
  for (const d of [-1, 1]) {
    if (blink) { c.beginPath(); c.moveTo(d * 58 - 26, -10); c.lineTo(d * 58 + 26, -10); c.lineWidth = 7; c.strokeStyle = "#5b2c22"; c.stroke(); continue; }
    shape(c, ell(d * 58, -12, 34, wide ? 40 : 33), "#e9ff9e", "#5b2c22", 6);
    const pxx = d * 58 + look * 15, pyy = -12 + clamp((by - 250) / 300, -1, 1) * 9; shape(c, ell(pxx, pyy, wide ? 21 : 11, wide ? 26 : 25), "#1d1430", null); shape(c, ell(pxx - 5, pyy - 9, 5), "#fff", null);
  }
  c.lineWidth = 5; c.strokeStyle = "#5b2c22"; if (wide) shape(c, ell(0, 64, 15, 20), "#8c2f3f", "#5b2c22", 5); else { c.beginPath(); c.moveTo(0, 42); c.quadraticCurveTo(-4, 62, -26, 58); c.moveTo(0, 42); c.quadraticCurveTo(4, 62, 26, 58); c.stroke(); }
  zier?.(c); c.restore();
  // Pfoten auf dem Tisch
  for (const d of [-1, 1]) { const lift = up * 44 + (d > 0 ? Math.max(0, Math.sin(t * 1.1)) ** 12 * 16 : 0); shape(c, box(x + d * 104 - 38, y - 26 - lift, 76, 48, 23), "#fff1dc", "#5b2c22", 6); c.lineWidth = 4; c.strokeStyle = "#5b2c22"; for (const k of [-11, 11]) { c.beginPath(); c.moveTo(x + d * 104 + k, y + 18 - lift); c.lineTo(x + d * 104 + k, y + 3 - lift); c.stroke(); } }
}

export default ({ pitch, fieldLines, front }) => ({
  bg(b, R) {
    frisch();
    const w = R.x1 - R.x0;
    b.fillStyle = lin(b, R.y0, FT, [[0, "#7fc9b4"], [1, "#b9ead2"]]); b.fillRect(R.x0, R.y0, w, FT - R.y0);
    b.fillStyle = "rgba(255,255,255,.13)"; for (let x = Math.floor(R.x0 / 96) * 96; x < R.x1; x += 96) b.fillRect(x, R.y0, 48, FT - R.y0);
    // Fenster mit Morgenlicht
    const fx = M - 90, fy = -232, fw = 560, fh = 424;
    glow(b, fx + fw / 2, fy + 230, 560, "255,244,196", 0.75);
    shape(b, box(fx - 22, fy - 22, fw + 44, fh + 44, 12), "#fff8e8", "#3f7f74", 5);
    inside(b, box(fx, fy, fw, fh, 6), () => {
      if (R.himmel) { R.himmel(b, { ...R, x0: fx, x1: fx + fw, y0: fy, y1: fy + fh }); return; }
      b.fillStyle = lin(b, fy, fy + fh, [[0, "#6cc7f2"], [0.7, "#d6f3ff"], [1, "#fff3cf"]]); b.fillRect(fx, fy, fw, fh);
      glow(b, fx + 410, fy + 150, 210, "255,238,150", 0.95); b.fillStyle = "#fff3a8"; b.beginPath(); b.arc(fx + 410, fy + 150, 46, 0, TAU); b.fill();
      for (const [x, y, r, col] of [[60, 420, 150, "#8fd37b"], [300, 460, 190, "#7cc76d"], [540, 440, 150, "#6cba62"]]) { b.fillStyle = col; b.beginPath(); b.arc(fx + x, fy + y, r, 0, TAU); b.fill(); }
      bauschwolke(b, fx + 150, fy + 120, 0.9);
    });
    b.fillStyle = "#fff8e8"; b.fillRect(fx + fw / 2 - 9, fy, 18, fh); b.fillRect(fx, fy + 196, fw, 16); b.strokeStyle = "rgba(63,127,116,.55)"; b.lineWidth = 3; b.strokeRect(fx, fy, fw / 2 - 9, 196); b.strokeRect(fx + fw / 2 + 9, fy, fw / 2 - 9, 196);
    // Vorhänge
    for (const d of [-1, 1]) { const x = d < 0 ? fx - 66 : fx + fw + 66; const p = c => { c.moveTo(x - d * 74, fy - 50); c.lineTo(x + d * 96, fy - 50); c.quadraticCurveTo(x + d * 74, fy + 190, x + d * 18, fy + 300); c.quadraticCurveTo(x + d * 74, fy + 420, x + d * 66, fy + 468); c.lineTo(x - d * 34, fy + 468); c.quadraticCurveTo(x - d * 6, fy + 330, x - d * 6, fy + 296); c.quadraticCurveTo(x - d * 70, fy + 160, x - d * 74, fy - 50); c.closePath(); }; shape(b, p, "#ff8f7a", "#a8443f", 5); inside(b, p, () => { b.fillStyle = "rgba(160,50,60,.2)"; for (let k = 0; k < 6; k++) b.fillRect(x - 90 + k * 36, fy - 60, 13, 600); }); }
    // Regal links mit Geschirr
    shape(b, box(R.x0 - 20, -8, 470 - R.x0 - 60, 24, 5), "#d58d52", "#6b3a24", 5);
    for (const [x, col] of [[70, "#ff8f7a"], [170, "#ffd45e"], [270, "#7cb8ff"]]) { shape(b, box(x - 34, -82, 68, 72, 14), col, "#3b3a5c", 5); shape(b, ell(x + 44, -46, 16, 20), null, "#3b3a5c", 9); shape(b, ell(x + 44, -46, 16, 20), null, col, 4); b.fillStyle = "rgba(255,255,255,.45)"; b.beginPath(); box(x - 24, -72, 10, 48, 5)(b); b.fill(); }
    // Rückwand unten im Schatten der Tischkante
    b.fillStyle = lin(b, 180, FT, [[0, "rgba(40,100,110,0)"], [1, "rgba(40,100,110,.42)"]]); b.fillRect(R.x0, 180, w, FT - 180);
    tischdecke(b, R, { pitch, fieldLines, front });
  },
  mid(c, s) {
    frisch();
    // Katze und Toaster bewegen sich auch in der sparsamen Fassung: dort fehlen sie im ruhenden Hintergrund
    const t = s.calm ? 2 : s.t, leben = !s.still || !!s.st, dampft = !s.lite;
    if (leben) katze(c, feldX(470), FT + 6, s.view && s.view.b, t, s.goalT, s.calm, s.zwischen?.katze);
    // Müslischale, Milch, Marmelade, Becher und Toaster stehen hinten auf dem Tisch
    blit(c, layer("tisch-schale", -180, 140, 180, FT + 34, b => schale(b, 0)), feldX(170));
    if (dampft) {
      blit(c, layer("tisch-milch", -90, 0, 90, FT + 34, b => milch(b, 0)), feldX(1010)); blit(c, layer("tisch-glas", -80, 180, 80, FT + 34, b => glas(b, 0)), feldX(1160));
      dampf(c, feldX(760), 128, t);
      blit(c, layer("tisch-becher", -100, 100, 130, FT + 34, b => becher(b, 0)), feldX(760));
      if (s.zwischen?.becher) { c.save(); c.translate(feldX(760), FT + 16); s.zwischen.becher(c); c.restore(); }
    }
    if (leben) toaster(c, feldX(1450), t, s.goalT, s.calm);
  },
  lite(c, s) { this.mid(c, { ...s, lite: true }); },
  obs(c, o, q) {
    if (o.t === "plat" && !o.block) { // Butterkeks an zwei Fäden
      const x = q.x - o.w / 2, n = Math.round(o.w / 15);
      c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 3; c.beginPath(); for (const d of [18, o.w - 18]) { c.moveTo(x + d, q.y); c.lineTo(x + d, -300); } c.stroke();
      const p = b => { for (let k = 0; k < n; k++) { const a = x + (k + 0.5) * o.w / n; for (const y of [q.y + 5, q.y + o.h - 5]) { b.moveTo(a + 8, y); b.arc(a, y, 8, 0, TAU); } } b.rect(x, q.y + 3, o.w, o.h - 6); };
      c.beginPath(); p(c); c.lineWidth = 7; c.strokeStyle = L3; c.stroke(); c.fillStyle = "#f2c078"; c.fill();
      c.fillStyle = "#b97a3a"; for (let k = 1; k < n - 1; k += 2) { c.beginPath(); c.arc(x + (k + 0.5) * o.w / n, q.y + o.h / 2, 2.6, 0, TAU); c.fill(); }
      return true;
    }
    return false;
  },
  air(c, s) { // Staub im Morgenlicht
    const t = s.calm ? 2 : s.t; c.save(); c.globalCompositeOperation = "lighter";
    c.fillStyle = "rgba(255,246,200,.8)"; for (let i = 0; i < 22; i++) { const u = (i * 0.618) % 1, y = 60 + ((i * 0.377 + t * 0.018) % 1) * 520, x = feldX(1220) - u * 380 - (y - 40) * 0.75 + Math.sin(t * 0.7 + i) * 16; c.beginPath(); c.arc(x, y, 1.6 + (i % 3) * 0.8, 0, TAU); c.fill(); }
    c.restore();
  },
});
