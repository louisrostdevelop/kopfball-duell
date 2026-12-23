// Land der Einzelsocken: alles ist aus Socken. Grundbaustein ist schlauch(): ein gestrickter Schlauch entlang einer Linie
// mit Muster, Bund, Ferse und Spitze. Daraus entstehen Hügel, Häuser, Bewohner, Zipfelmütze, Rahmen und Herz.
import * as K from "../kit.js";
const { INK, TAU, FT, G, M, W, GOAL_W, ell, shape, box, lin, at, mix, clamp, smooth, eo, back, inside, rng, streu, poly, glow, strich, feld, aus, einmal, welt, rohr, shade } = K;

// ---------- Farbwelt ----------
const HIM = "#e23a74", HIMD = "#a81f58", BLAU = "#8fcdf2", BLAUD = "#4d9ed6", PFI = "#ffb48a", PFID = "#ee8263", WEI = "#fff6ee", CREME = "#ffe3c9", FLIEDER = "#a98be0", GELB = "#ffd35c", HAUT = "#ffcfae";
const NAHT = "#fffdf8", TUERK = "#12b3a6", KOENIG = "#3d63d6", NACHT = "#20348f", FERN = "#b98fa6";

// ---------- Der gestrickte Schlauch ----------
/** weiche Linie durch Punkte (Catmull-Rom), k von 0 bis 1 */
function kurve(p, k) {
  const n = p.length - 1, f = clamp(k, 0, 1) * n, i = Math.min(n - 1, Math.floor(f)), t = f - i;
  const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(n, i + 2)];
  return [0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t));
}
/** pts: Mittellinie vom Bund zur Spitze. o: w halbe Breite (Zahl oder u => Zahl), m Muster, a/b Farben, n Anzahl, bund, ferse {u,s,col}, spitze, lw, licht (1/-1), offen */
function schlauch(c, pts, o) {
  const { m = "ringel", a = HIM, b = WEI, n = 10, lw = 5, licht = -1, spitze = BLAU, bund = WEI, ferse, offen = true, rand = null, naht = lw > 2.5 } = o, wf = typeof o.w === "function" ? o.w : () => o.w;
  const KO = o.kontur || INK;
  // Abtasten nach Bogenlänge
  const roh = []; let len = 0; for (let k = 0; k <= 160; k++) { const p = kurve(pts, k / 160); if (k) len += Math.hypot(p[0] - roh[k - 1][0], p[1] - roh[k - 1][1]); roh.push([p[0], p[1], len]); }
  const ort = u => { const z = clamp(u, 0, 1) * len; let i = 1; while (i < 160 && roh[i][2] < z) i++; const q = roh[i - 1], r = roh[i], t = (z - q[2]) / (r[2] - q[2] || 1); return [mix(q[0], r[0], t), mix(q[1], r[1], t)]; };
  const e = clamp(wf(1) * 1.05 / len, 0.02, 0.5), T = [];
  const N = lw > 5.5 ? 80 : 40; for (let k = 0; k <= N; k++) T.push(k / N * (1 - e)); for (let k = 1; k <= 9; k++) T.push(1 - e + e * Math.sin(k / 9 * Math.PI / 2));
  const S = T.map(u => {
    const p = ort(u), q0 = ort(u - 0.025), q1 = ort(u + 0.025), dx = q1[0] - q0[0], dy = q1[1] - q0[1], d = Math.hypot(dx, dy) || 1, z = u > 1 - e ? Math.sqrt(Math.max(0, 1 - ((u - 1 + e) / e) ** 2)) : 1, w = wf(u) * z;
    const h = ferse ? Math.exp(-(((u - ferse.u) / 0.085) ** 2)) * (ferse.dick ?? 0.32) : 0, s = ferse ? ferse.s || 1 : 1;
    return [u, p[0], p[1], -dy / d, dx / d, w * (s > 0 ? 1 + h : 1), w * (s < 0 ? 1 + h : 1)];   // v = +1 links der Laufrichtung gespiegelt: Normale (-dy, dx)
  });
  const P = (u, v) => { let i = 1; while (i < S.length - 1 && S[i][0] < u) i++; const q = S[i - 1], r = S[i], t = clamp((u - q[0]) / (r[0] - q[0] || 1), 0, 1), x = j => mix(q[j], r[j], t), w = v > 0 ? x(5) : x(6); return [x(1) + x(3) * w * v, x(2) + x(4) * w * v]; };
  const zug = (l) => { l.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); };
  const band = (u0, u1, v0 = -1, v1 = 1) => { const k = Math.max(3, Math.ceil((u1 - u0) * N)), l = []; for (let i = 0; i <= k; i++) l.push(P(mix(u0, u1, i / k), v0)); for (let i = k; i >= 0; i--) l.push(P(mix(u0, u1, i / k), v1)); zug(l); c.closePath(); };
  const umriss = () => { zug([...S.map(s => P(s[0], -1)), ...[...S].reverse().map(s => P(s[0], 1))]); c.closePath(); };
  c.save(); c.lineJoin = c.lineCap = "round";
  if (rand) { c.beginPath(); umriss(); strich(c, lw * 2 + rand * 2, "#fff"); }
  c.beginPath(); umriss(); strich(c, lw * 2, KO); c.fillStyle = a; c.fill();
  c.save(); c.beginPath(); umriss(); c.clip(); c.beginPath(); umriss(); c.fillStyle = a; c.fill();
  const w0 = wf(0.4);
  c.fillStyle = b; c.beginPath();
  if (m === "ringel") for (let i = 1; i < n; i += 2) band(i / n, (i + 1) / n, -1.05, 1.05);
  if (m === "punkte") for (let i = 0; i < n; i++) for (const v of i % 2 ? [-0.5, 0.5] : [-1, 0, 1]) { const [x, y] = P((i + 0.5) / n, v); c.moveTo(x + w0 * 0.2, y); c.arc(x, y, w0 * (o.pr || 0.2), 0, TAU); }
  if (m === "raute") for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, d = 0.5 / n; zug([P(u - d, 0), P(u, 0.62), P(u + d, 0), P(u, -0.62)]); c.closePath(); for (const v of [-1, 1]) { zug([P(u, v * 0.62), P(u + d, v * 0.98), P(u + 2 * d, v * 0.62), P(u + d, v * 0.1)].map((q, j) => (j === 1 ? P(u + d, v * 1.3) : q))); } }
  if (m === "karo") { c.save(); c.globalAlpha = 0.5; for (let i = 0; i < n; i += 2) { c.beginPath(); band(i / n, (i + 1) / n); c.fill(); } for (const v of [-0.62, 0.02]) { c.beginPath(); band(0, 1, v, v + 0.42); c.fill(); } c.restore(); c.beginPath(); }
  c.fill();
  if (m === "raute" && naht) { c.setLineDash([lw * 1.6, lw * 1.8]); c.beginPath(); for (const s of [-1, 1]) for (let i = 0; i <= n * 2; i++) { const q = P((i + 0.5) / (2 * n), (i % 2 ? 0.55 : -0.55) * s); i ? c.lineTo(...q) : c.moveTo(...q); } strich(c, lw * 0.4, NAHT); c.setLineDash([]); }
  // Ferse und Spitze: andersfarbig mit Naht
  const fleck = (weg, col) => { c.beginPath(); weg(); c.fillStyle = col; c.fill(); strich(c, Math.max(1, lw * 0.6), KO); };
  if (ferse) {
    const s = ferse.s || 1, b0 = ferse.b || 0.13, weg = (g = 1) => { const l = []; for (let i = 0; i <= 16; i++) l.push(P(ferse.u - b0 * g + 2 * b0 * g * i / 16, s * (1.02 - 1.15 * g * Math.sin(Math.PI * i / 16)))); return l; };
    fleck(() => { zug(weg()); for (let i = 12; i >= 0; i--) c.lineTo(...P(ferse.u - b0 + 2 * b0 * i / 12, s * 1.06)); c.closePath(); }, ferse.col || spitze);
    if (naht) { c.setLineDash([lw * 1.5, lw * 1.5]); c.beginPath(); zug(weg(0.84)); strich(c, lw * 0.5, NAHT); c.setLineDash([]); }
  }
  if (spitze) { const u = 1 - (o.sp || Math.min(0.32, e * 1.25)); fleck(() => band(u, 1), spitze); if (naht) { c.setLineDash([lw * 1.5, lw * 1.5]); c.beginPath(); for (let i = 0; i <= 8; i++) { const q = P(u + 0.018, -0.9 + 1.8 * i / 8); i ? c.lineTo(...q) : c.moveTo(...q); } strich(c, lw * 0.5, NAHT); c.setLineDash([]); } }
  // Licht und Schatten längs
  c.beginPath(); band(0, 1, licht > 0 ? -1.05 : 0.42, licht > 0 ? -0.42 : 1.05); c.fillStyle = "rgba(110,20,95,.24)"; c.fill();
  c.beginPath(); band(0.02, 1 - e * 0.5, licht > 0 ? 0.5 : -0.78, licht > 0 ? 0.78 : -0.5); c.fillStyle = "rgba(255,255,255,.3)"; c.fill();
  c.restore();
  // Bund: breiter, gerippt, mit dunkler Öffnung
  if (bund) {
    const bu = o.bu || clamp(w0 * 0.75 / len, 0.03, 0.3), bw = 1.12, l = [P(0, -bw), P(bu, -bw), P(bu, bw), P(0, bw)], mi = P(0, 0), ax = [l[3][0] - l[0][0], l[3][1] - l[0][1]], wi = Math.atan2(ax[1], ax[0]), ra = Math.hypot(...ax) / 2;
    c.beginPath(); zug(l); c.closePath(); strich(c, lw * 2, KO); c.fillStyle = bund; c.fill();
    c.beginPath(); for (const v of [-0.66, -0.22, 0.22, 0.66]) { c.moveTo(...P(bu * 0.16, v * bw)); c.lineTo(...P(bu * 0.86, v * bw)); } strich(c, Math.max(1, lw * 0.55), "rgba(150,60,110,.45)");
    if (offen) { c.beginPath(); c.ellipse(mi[0], mi[1], ra, ra * 0.26, wi, 0, TAU); strich(c, lw * 1.2, KO); c.fillStyle = shade(bund, -0.12); c.fill(); c.beginPath(); c.ellipse(mi[0], mi[1], ra * 0.76, ra * 0.15, wi, 0, TAU); c.fillStyle = "#5c1c50"; c.fill(); }
  }
  c.restore(); return P;
}

/** Suchzettel mit gemaltem Zwilling, unten Abreißstreifen. m/a/b: Muster des Zwillings */
function zettel(c, x, y, s, rot, o, lw = 4) {
  at(c, x, y, rot, s, () => {
    shape(c, k => { k.moveTo(-30, -38); k.lineTo(30, -38); k.lineTo(30, 38); k.lineTo(-30, 38); k.closePath(); }, "#fffef8", INK, lw / s);
    c.beginPath(); for (const x2 of [-15, 0, 15]) { c.moveTo(x2, 26); c.lineTo(x2, 38); } strich(c, 2.2, INK); c.beginPath(); c.moveTo(-30, 26); c.lineTo(30, 26); strich(c, 2, "rgba(20,30,70,.4)");
    schlauch(c, [[-7, -27], [-7, -10], [-3, 6], [8, 13], [18, 13]], { w: 8.5, n: o.m === "ringel" ? 9 : 5, m: o.m, a: o.a, b: o.b, spitze: o.spitze, bund: o.bund, lw: 1.7, offen: false, naht: false });
    c.save(); c.font = "26px 'Lilita One'"; c.textAlign = "center"; c.fillStyle = HIM; const tm = c.getTransform(); c.translate(17, -8); if (tm.a * tm.d - tm.b * tm.c < 0) c.scale(-1, 1); c.fillText("?", 0, 0); c.restore();
  });
}

/** Bewohner: stehende Einzelsocke mit Gesicht, Ärmchen und Muster. x,y = Boden, h = Höhe. o: m,a,b,…, mood, t, dir, haende [[x,y],[x,y]] in Einheiten der Höhe, rot, vorn() */
function kerl(c, x, y, h, o = {}) {
  const lw = o.lw || clamp(h * 0.035, 2.2, 6), d = o.dir || 1, q = o.stauch || 1;
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(d * h / 100 / Math.sqrt(q), h / 100 * q); const L = lw * 100 / h;
  const arm = i => { const ha = o.haende && o.haende[i]; if (!ha) return; const s = i ? 1 : -1, x0 = s * 17, y0 = -46, [hx, hy] = ha, mx = (x0 + hx) / 2 + s * 5, my = (y0 + hy) / 2 + 7; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx, my, hx, hy); strich(c, 7 + L * 1.7, INK); strich(c, 7, o.arm || o.a || HIM); shape(c, ell(hx, hy, 6), o.spitze || BLAU, INK, L * 0.85); };
  if (!o.armeVorn) arm(0), arm(1);
  schlauch(c, [[0, -96], [0, -66], [0, -38], [6, -19], [22, -13], [40, -13]], { w: u => 19 - 5 * smooth((u - 0.45) / 0.4), m: "ringel", n: 11, ferse: { u: 0.62, s: 1, b: 0.12, dick: 0.15, col: o.spitze || BLAU }, ...o, lw: L });
  // Gesicht auf dem Schaft
  const g = o.mood || "", ey = -58, bl = o.blick ?? 0.25;
  if (o.rot_gesicht) { const g2 = c.createRadialGradient(1, -54, 6, 1, -54, 21); g2.addColorStop(0, "rgba(255,50,70,.95)"); g2.addColorStop(0.6, "rgba(255,60,75,.8)"); g2.addColorStop(1, "rgba(255,70,80,0)"); c.fillStyle = g2; c.fillRect(-17, -76, 37, 44); }
  for (const s of [-1, 1]) {
    const ex = 2 + s * 7.6;
    if (g === "happy" || g === "gluecklich") { c.beginPath(); c.arc(ex, ey + 2, 4.8, Math.PI * 1.08, Math.PI * 1.92); strich(c, L * 1.05, INK); }
    else if (g === "muehe") { c.beginPath(); c.moveTo(ex - s * -5, ey - 4); c.lineTo(ex - s * 4, ey); c.lineTo(ex - s * -5, ey + 4); strich(c, L * 1.05, INK); }
    else { shape(c, ell(ex, ey, 7, 8.4), "#fff", INK, L * 0.75); c.fillStyle = INK; c.beginPath(); c.arc(ex + bl * 9, ey + (g === "sad" ? -1 : 0.6), 3.7, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(ex + bl * 9 + 1.2, ey - 1.6, 1.3, 0, TAU); c.fill(); }
    if (g === "sad") { c.beginPath(); c.moveTo(ex - s * 5, ey - 14); c.lineTo(ex + s * 5, ey - 10.5); strich(c, L * 0.9, INK); }
  }
  c.beginPath();
  if (g === "sad") c.arc(3, -37, 5, Math.PI * 1.12, Math.PI * 1.88); else if (g === "muehe") { c.moveTo(-4, -42); c.lineTo(-1, -44); c.lineTo(3, -41); c.lineTo(7, -44); c.lineTo(9, -42); } else if (g === "happy") { c.moveTo(-5, -46); c.quadraticCurveTo(3, -34, 10, -46); c.closePath(); c.fillStyle = "#8a1c45"; c.fill(); } else if (g === "gluecklich") c.arc(3, -47, 6, 0.25, Math.PI - 0.25); else { c.ellipse(4, -42, 3.4, 4, 0, 0, TAU); c.fillStyle = "#8a1c45"; c.fill(); }
  strich(c, L * 0.95, INK);
  if (o.armeVorn) arm(0), arm(1);
  if (o.vorn) o.vorn(c, L);
  c.restore();
}
// PAAR: dasselbe Muster haben Ball, die beiden Socken im Tor und das Pärchen oben am Rahmen
const PAAR = { m: "ringel", n: 11, a: "#ff6420", b: WEI, spitze: KOENIG, bund: WEI };
const RINGEL = { m: "ringel", n: 11, a: HIM, b: WEI, spitze: BLAU, bund: WEI }, TWIN = { m: "ringel", n: 11, a: TUERK, b: GELB, spitze: KOENIG, bund: WEI }, PUNKT = { m: "punkte", n: 9, a: BLAU, b: WEI, spitze: PFID, bund: PFID }, RAUTE = { m: "raute", n: 5, a: PFI, b: "#d9693f", spitze: BLAUD, bund: WEI }, KARO = { m: "karo", n: 11, a: GELB, b: PFID, spitze: FLIEDER, bund: FLIEDER }, BLAURING = { m: "ringel", n: 11, a: BLAUD, b: WEI, spitze: PFI, bund: PFI }, LILA = { m: "punkte", n: 9, a: FLIEDER, b: WEI, spitze: GELB, bund: GELB };

// ---------- Kulisse ----------
/** Flusenwolke: weicher Ballen mit abstehenden Fäden */
function fluse(c, x, y, s, t = 0, col = "#fff4ea", dk = "#ffd0b8") {
  at(c, x, y, Math.sin(t * 0.7 + x) * 0.03, s, () => {
    const b = [[-62, 8, 30], [-28, -14, 40], [18, -22, 46], [58, 0, 34], [10, 14, 44], [-34, 16, 34]];
    c.beginPath(); for (let i = 0; i < 13; i++) { const a = i / 13 * TAU + 0.2, rx = 88 + (i % 3) * 8, ry = 44 + (i % 2) * 12, px = Math.cos(a) * rx * 0.8, py = Math.sin(a) * ry * 0.8 - 2; c.moveTo(px, py); c.quadraticCurveTo(px + Math.cos(a) * 26, py + Math.sin(a) * 18 - 8, px + Math.cos(a + 0.5) * 32, py + Math.sin(a + 0.5) * 26); } strich(c, 3.5, dk);
    c.beginPath(); for (const [a, d, r] of b) { c.moveTo(a + r, d); c.arc(a, d, r, 0, TAU); } c.fillStyle = dk; c.fill();
    c.beginPath(); for (const [a, d, r] of b) { c.moveTo(a + r * 0.86, d - 6); c.arc(a, d - 6, r * 0.86, 0, TAU); } c.fillStyle = col; c.fill();
    c.beginPath(); c.arc(-24, -14, 18, 2.6, 5.4); c.moveTo(38, -22); c.arc(22, -20, 20, 3.2, 6); c.moveTo(72, 2); c.arc(56, 0, 14, 3.6, 6.6); strich(c, 3, dk);
  });
}
/** Bullauge der Waschmaschine: Chromring, Glas, Wasser, kreisende Socken */
function bullauge(c, x, y, r, t) {
  at(c, x, y, 0, r / 100, () => {
    shape(c, box(104, -26, 30, 52, 9), "#d8dcef", INK, 5);
    shape(c, box(-134, -18, 40, 36, 12), "#fff", INK, 5);
    shape(c, ell(0, 0, 116), lin(c, -116, 116, [[0, "#ffffff"], [0.5, "#dfe4f5"], [1, "#a4a9d0"]]), INK, 6);
    c.beginPath(); c.arc(0, 0, 106, Math.PI * 1.05, Math.PI * 1.7); strich(c, 7, "#fff");
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.39; c.fillStyle = "#8f95c4"; c.beginPath(); c.arc(Math.cos(a) * 103, Math.sin(a) * 103, 4.2, 0, TAU); c.fill(); }
    shape(c, ell(0, 0, 90), "#fff0b8", INK, 5);
    inside(c, ell(0, 0, 87), () => {
      const g = c.createRadialGradient(-10, -20, 5, 0, 0, 92); g.addColorStop(0, "#fffdf0"); g.addColorStop(0.55, "#ffe6a0"); g.addColorStop(1, "#ffb571"); c.fillStyle = g; c.fillRect(-90, -90, 180, 180);
      [[RINGEL, 0], [BLAURING, 2.1], [LILA, 4.2]].forEach(([m, p]) => at(c, Math.cos(t * 0.8 + p) * 46, Math.sin(t * 0.8 + p) * 42 + 4, t * 0.8 + p + 1.6, 1, () => { c.globalAlpha = 0.92; schlauch(c, [[-24, -18], [-12, -10], [4, 0], [16, 14], [32, 12]], { w: 11, ...m, n: 8, lw: 2.4, naht: false }); }));
      const w = Math.sin(t * 1.4) * 4; c.fillStyle = "rgba(143,205,242,.62)"; c.beginPath(); c.moveTo(-92, 42 + w); c.bezierCurveTo(-40, 26 - w, 20, 60 + w, 92, 36 - w); c.lineTo(92, 92); c.lineTo(-92, 92); c.fill(); c.beginPath(); c.moveTo(-92, 42 + w); c.bezierCurveTo(-40, 26 - w, 20, 60 + w, 92, 36 - w); strich(c, 4, "#fff");
      for (let i = 0; i < 9; i++) { const [a, b] = streu(i + 3), k = (b + t * 0.22) % 1; c.beginPath(); c.arc(-70 + a * 140, 86 - k * 60, 3 + (i % 3) * 2, 0, TAU); c.fillStyle = "rgba(255,255,255,.8)"; c.fill(); }
      c.beginPath(); c.arc(0, 0, 72, Math.PI * 1.08, Math.PI * 1.42); strich(c, 11, "rgba(255,255,255,.75)");
    });
  });
}
/** Zwirnrolle mit Garn */
function rolle(c, x, y, s, col) { at(c, x, y, 0, s, () => { shape(c, box(-34, -84, 68, 74, 8), col, INK, 5); c.beginPath(); for (let i = 0; i < 6; i++) { c.moveTo(-32, -74 + i * 11); c.quadraticCurveTo(0, -66 + i * 11, 32, -76 + i * 11); } strich(c, 3, shade(col, -0.25)); shape(c, box(-44, -98, 88, 17, 7), "#ffe0b0", INK, 5); shape(c, box(-44, -16, 88, 17, 7), "#efb67c", INK, 5); }); }
/** Knopf */
const knopf = (c, x, y, r, col, lw = 3) => { shape(c, ell(x, y, r), col, INK, lw); c.beginPath(); c.arc(x, y, r * 0.72, 0, TAU); strich(c, Math.max(0.8, r * 0.1), "rgba(20,20,70,.35)"); c.fillStyle = INK; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { c.beginPath(); c.arc(x + a * r * 0.26, y + b * r * 0.26, r * 0.13, 0, TAU); c.fill(); } };
/** Sockenhaus: Schaft als Turm, Fuß als Anbau, Knöpfe als Fenster */
function haus(c, x, y, h, d, o) {
  at(c, x, y, 0, h / 200, () => { c.scale(d, 1);
    schlauch(c, [[0, -190], [0, -130], [0, -74], [18, -44], [62, -34], [112, -33]], { w: u => 47 - 12 * smooth((u - 0.5) / 0.3), ...o, n: 13, ferse: { u: 0.6, s: 1, col: o.spitze, dick: 0.12 }, lw: 5 });
    // Knopffenster, leuchtend, und runde Tür
    for (const [a, b, r] of [[-3, -128, 19], [83, -36, 14]]) { glow(c, a, b, r * 2, "255,235,150", 0.8); knopf(c, a, b, r, "#fff2a8", 4); }
    shape(c, k => { k.moveTo(-22, 0); k.lineTo(-22, -40); k.arc(0, -40, 22, Math.PI, 0); k.lineTo(22, 0); k.closePath(); }, "#7a3f8c", INK, 5); knopf(c, 12, -26, 5, GELB, 2);
  });
}
/** Hügelsocke: Bund links unten, Ferse als Kuppe, Spitze rechts */
const huegel = (c, x, y, s, d, o) => at(c, x, y, 0, s, () => { c.scale(d, 1); schlauch(c, [[-330, 300], [-225, 130], [-110, -15], [0, -62], [125, -10], [250, 88], [390, 118], [500, 122]], { w: u => 128 - 26 * smooth((u - 0.55) / 0.3), n: 15, lw: 6 / s, licht: -1, ferse: { u: 0.435, s: -1, b: 0.11, dick: 0.26, col: o.spitze }, ...o }); });
/** Dunst: Bild zur Ferne hin mit Himmel überziehen */
const dunst = (c, R, y0, y1, a, b) => { c.fillStyle = lin(c, y0, y1, [[0, a], [1, b]]); c.fillRect(R.x0, y0, R.x1 - R.x0, y1 - y0); };

/** Strickboden: Maschen in Perspektive, Feldlinien als weiße Naht */
function strick(b, R) {
  K.boden(b, R, "#a3d6f3", "#b4e0f8", null, "#1d3f7a");
  const tv = y => 1 - 0.18 * (G - y) / (G - FT);
  let y = FT, i = 0; b.save(); b.beginPath(); b.rect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); b.clip();
  while (y < R.y1) {
    const h = 9 + (y - FT) * 0.036, k = tv(y), k2 = tv(y + h * 1.25), sp = 44; b.beginPath();
    for (let q = -Math.ceil((M - R.x0) / sp / k) - 1; q <= Math.ceil((R.x1 - M) / sp / k) + 1; q++) { const x = M + q * sp * k, xm = M + (q + 0.5) * sp * k2, x2 = M + (q + 1) * sp * k; b.moveTo(x + 3, y); b.lineTo(xm, y + h); b.lineTo(x2 - 3, y); }
    b.lineWidth = h * 0.42; b.strokeStyle = i % 2 ? "rgba(255,255,255,.17)" : "rgba(60,130,190,.17)"; b.stroke(); y += h; i++;
  }
  b.restore();
  const p = (w, col, dash) => { b.save(); b.setLineDash(dash); const q = new Proxy(b, { get: (t, n) => (typeof t[n] === "function" ? t[n].bind(t) : t[n]), set: (t, n, v) => { t[n] = n === "lineWidth" ? w : v; return true; } }); K.fieldLines(q, col, R); b.restore(); };
  p(11, "rgba(62,128,186,.45)", []); p(6.5, "#ffffff", [20, 13]);
}

const hell = (c, x, y, w, h, a) => glow(c, x, y, w, "255,250,235", a, h / w);
const arena = {
  bg(b, R) {
    b.fillStyle = lin(b, R.y0, FT, [[0, "#ef6f93"], [0.32, "#ff9c8d"], [0.68, "#ffc79e"], [1, "#ffe9c6"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, FT - R.y0);
    // Strahlen vom Bullauge
    b.save(); b.translate(MX, MY); b.fillStyle = "rgba(255,244,196,.17)"; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + 0.1; b.beginPath(); b.moveTo(0, 0); b.arc(0, 0, 1900, a, a + 0.2); b.fill(); } b.restore(); glow(b, MX, MY, 430, "255,240,190", 0.85);
    // Ferne: drei blasse Sockenhügel, Kontur nur als weicher Farbton
    const F = { kontur: "#e2b3ae" }, N = { kontur: FERN };
    huegel(b, 160, 262, 0.62, 1, { ...BLAURING, a: "#bdd3ec", b: "#fdeee6", spitze: "#f7cdb4", bund: "#fff", ...F }); huegel(b, 1010, 285, 0.55, -1, { ...RAUTE, a: "#ffd3b4", b: "#f8bd9c", spitze: "#c9dcef", ...F }); huegel(b, 1640, 250, 0.66, 1, { ...LILA, a: "#d6c4ec", b: "#fbeef5", spitze: "#ffe0ae", ...F });
    dunst(b, R, 40, FT, "rgba(255,190,160,.15)", "rgba(255,226,196,.6)");
    // Mitte: große Hügel an den Seiten, in der Mitte bleibt Luft für Socke und Ball
    huegel(b, 330, 222, 0.86, -1, { ...PUNKT, a: "#a5d3ee", spitze: "#ffc79a", ...N }); huegel(b, 1450, 262, 0.86, 1, { ...BLAURING, n: 9, a: "#9cc4e6", b: "#eaf3fb", spitze: "#ffc79a", ...N });
    huegel(b, -40, 150, 1.02, 1, { ...KARO, a: "#ffdc93", b: "#f6ab7c", spitze: "#c6b2ea", bund: "#c6b2ea", ...N }); huegel(b, 1860, 150, 1.0, -1, { ...LILA, a: "#b9a4e4", spitze: "#ffe09a", bund: "#ffe09a", ...N });
    dunst(b, R, 60, FT, "rgba(255,222,190,.06)", "rgba(255,226,196,.42)");
    b.fillStyle = "rgba(120,60,130,.35)"; b.beginPath(); b.ellipse(M, FT + 2, 1200, 16, 0, 0, TAU); b.fill();
    haus(b, 238, FT + 2, 172, 1, KARO); haus(b, 1622, FT + 2, 178, -1, BLAURING);
    strick(b, R); hell(b, M, 560, 620, 150, 0.3);
    // Fransenkante hinten: gehäkelte Bögen
    for (let x = R.x0 - 20; x < R.x1 + 30; x += 38) shape(b, k => { k.moveTo(x, FT - 5); k.arc(x + 19, FT - 4, 19, Math.PI, 0); k.closePath(); }, WEI, INK, 4); shape(b, box(R.x0 - 20, FT - 8, R.x1 - R.x0 + 40, 13, 4), KOENIG, INK, 4);
    rolle(b, 60, FT + 34, 0.85, PFID); rolle(b, 1700, FT + 34, 0.85, BLAUD);
  },
  mid(c, s) {
    const t = s.t;
    for (const [x, y, k, v] of [[120, -105, 0.95, 7], [880, -40, 0.7, -5], [520, 40, 0.55, 6], [1640, -120, 0.9, -7]]) fluse(c, x + Math.sin(t * 0.13 + y) * v * 5, y, k, t);
    bullauge(c, MX, MY, 122, t);
    // Je Tor findet sich ein Paar: Es steht Arm in Arm am Rand. Wer noch sucht, hält den Suchzettel hoch.
    const tore = s.st && s.st.s ? s.st.s[0] + s.st.s[1] : 1;
    // [x, Muster, ab wie vielen Toren gefunden, Größe, Bodenhöhe]: die Paare hinter der Borte kommen mit jedem Tor dazu
    [[1158, [KARO], 2, 84, FT + 4], [694, [LILA], 3, 84, FT + 4], [440, [BLAURING, RAUTE], 1, 104, FT + 26], [1466, [PUNKT, LILA], 4, 104, FT + 26]].forEach(([mx, ms, ab, h, by], n) => {
      const paar = tore >= ab, e = h / 104; if (!paar && !ms[1]) return;
      for (const i of [0, 1]) {
        const d = i ? -1 : 1, m = ms[paar ? 0 : i], x = mx + (i ? 1 : -1) * (paar ? 31 * e : 52), p = paar ? 0 : i * 1.7, hu = Math.abs(Math.sin(t * 2.2 + n * 1.3 + p)) * (paar ? 11 : 8);
        if (e === 1) K.schatten(c, x + d * 8, 34, 0.25, by);
        kerl(c, x, by - hu * e, h, { ...m, mood: paar ? "happy" : i ? "sad" : "", dir: paar ? -d : d, rot: paar ? d * 0.08 : 0, blick: Math.sin(t * 0.9 + i) * 0.4, haende: paar ? [[-44, -56], [30, -74]] : [[-29, -107], [29, -107]], lw: 3.4 });
        if (!paar) zettel(c, x + d * 4, FT - 108 - hu, 0.86, Math.sin(t * 2 + i) * 0.07, m, 3.4);
      }
      if (paar) herzchen(c, mx, by - 130 * e + Math.sin(t * 3 + n) * 4, (21 + Math.sin(t * 6) * 1.5) * e);
    });
  },
};
const MX = 1335, MY = -96;

// ---------- Rutschsocke in der Feldmitte ----------
/** Runde 4 s: steht als Wand, der Kerl am Bund zieht sie herunter, sie fängt den Ball, drückt ihn vorn am Zeh heraus und schnalzt wieder hoch */
const stand = t => { const q = ((t % 4) + 4) % 4; return q < 0.45 ? 1 : q < 1.15 ? mix(1, 0.55, smooth((q - 0.45) / 0.7)) : q < 1.9 ? mix(0.55, 0.35, smooth((q - 1.15) / 0.75)) : q < 2.8 ? 0.35 : mix(0.35, 1, back((q - 2.8) / 0.6)); };
const hoehe = k => mix(165, 470, k), SB = 82;     // Höhe über dem Boden, halbe Breite
/** Fuß, vier Falten, Schaft, Bund */
function rutschsocke(c, k, t) {
  const H = hoehe(k), f = 1 - k, ff = Math.min(1, f * 1.8), fh = mix(6, 32, ff), yf = -66, oben = -H, w = SB, wob = Math.sin(t * 9) * 3 * Math.min(1, f * k * 5);
  const q = ((t % 4) + 4) % 4, ub = mix(0.2, 1, clamp((q - 1.42) / 0.3, 0, 1)), beule = q > 1.4 && q < 1.8 ? 16 : 0;   // der Ball wandert als Beule durch den Fuß
  c.save(); c.translate(M, G + 4); K.schatten(c, 70, 220, 0.28, 2);
  schlauch(c, [[-4, -150], [-6, -84], [22, -52], [110, -46], [214, -45]], { w: u => 78 - 32 * smooth((u - 0.12) / 0.45) + beule * Math.exp(-(((u - ub) / 0.11) ** 2)), m: "ringel", a: TUERK, b: GELB, n: 9, spitze: KOENIG, sp: 0.18, bund: null, lw: 6, ferse: { u: 0.36, s: 1, b: 0.16, dick: 0.16, col: KOENIG } });
  // Loch im Zeh: ausgefranst, hier schießt der Ball heraus
  shape(c, z => { for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, d = i % 2 ? 1.28 : 0.98; z.lineTo(232 + Math.cos(a) * 21 * d, -47 + Math.sin(a) * 31 * d); } z.closePath(); }, WEI, INK, 5); shape(c, ell(234, -47, 14, 23), "#14305c", INK, 3);
  // Schaft mit Ringeln
  const y0 = yf - 3.6 * fh, stk = (yo, yu) => { c.beginPath(); c.moveTo(-w, yu); c.lineTo(-w, yo); c.lineTo(w, yo); c.lineTo(w, yu); c.closePath(); };
  stk(oben + 10, y0 + 8); strich(c, 13, INK); c.fillStyle = TUERK; c.fill();
  c.save(); stk(oben + 10, y0 + 8); c.clip(); c.fillStyle = GELB; const rh = 32; for (let y = oben + 84, i = 0; y < y0 + 40; y += rh, i++) if (i % 2 === 0) { c.beginPath(); c.moveTo(-w, y); c.quadraticCurveTo(0, y + 24, w, y); c.lineTo(w, y + rh); c.quadraticCurveTo(0, y + rh + 24, -w, y + rh); c.fill(); }
  c.fillStyle = "rgba(10,40,110,.24)"; c.fillRect(w * 0.45, oben, w, H); c.fillStyle = "rgba(255,255,255,.32)"; c.fillRect(-w * 0.78, oben, w * 0.24, H);
  c.restore();
  // vier gestauchte Falten: weiche Wülste, jede trägt noch ihren Ringel und hängt über die nächste
  if (f > 0.02) for (let i = 0; i < 4; i++) {
    const y = yf + 6 - i * fh, b = w + [40, 33, 26, 16][i] * ff + (i % 2 ? wob : -wob), sx = [8, -9, 9, -5][i] * ff, h = fh * 0.66, kipp = [5, -6, 5, -4][i] * ff;
    const p = q => { q.moveTo(-b + sx + h, y - h - kipp); q.quadraticCurveTo(sx, y - h + 16, b + sx - h, y - h + kipp); q.bezierCurveTo(b + sx + h * 0.7, y - h + kipp, b + sx + h * 0.7, y + h + kipp, b + sx - h, y + h + kipp); q.quadraticCurveTo(sx, y + h + 30, -b + sx + h, y + h - kipp); q.bezierCurveTo(-b + sx - h * 0.7, y + h - kipp, -b + sx - h * 0.7, y - h - kipp, -b + sx + h, y - h - kipp); q.closePath(); };
    shape(c, p, TUERK, INK, 6);
    inside(c, p, () => {
      c.fillStyle = GELB; c.beginPath(); c.moveTo(-b * 1.3, y - h * 0.38 - kipp); c.quadraticCurveTo(sx, y - h * 0.38 + 24, b * 1.3, y - h * 0.38 + kipp); c.lineTo(b * 1.3, y + h * 0.5 + kipp); c.quadraticCurveTo(sx, y + h * 0.5 + 27, -b * 1.3, y + h * 0.5 - kipp); c.fill();
      c.fillStyle = "rgba(10,40,110,.3)"; c.beginPath(); c.moveTo(-b * 1.3, y + h * 0.35 - kipp); c.quadraticCurveTo(sx, y + h * 0.35 + 24, b * 1.3, y + h * 0.35 + kipp); c.lineTo(b * 1.3, y + h * 4); c.lineTo(-b * 1.3, y + h * 4); c.fill(); c.fillStyle = "rgba(10,40,110,.2)"; c.fillRect(b * 0.5 + sx, y - 60, b, 140);
      c.beginPath(); c.moveTo(-b * 0.84 + sx, y - h * 0.5 - kipp); c.quadraticCurveTo(-b * 0.5 + sx, y - h * 0.5 + 6, -b * 0.15 + sx, y - h * 0.5 + 10); strich(c, h * 0.3, "rgba(255,255,255,.7)");
      c.beginPath(); for (const [a, d] of [[-0.5, 9], [0.3, -10], [0.68, 7]]) { c.moveTo(b * a + sx, y + h * 1.7); c.quadraticCurveTo(b * a + sx + d * 0.4, y + h * 1.1, b * a + sx + d, y + h * 0.75); } strich(c, 4, "rgba(10,60,110,.4)");
    });
  }
  // Bund, schlapp wenn sie rutscht
  c.save(); c.translate(0, oben + 26); c.rotate(-0.12 * Math.min(1, f * 3)); const bw = w * (1.1 + 0.06 * f), sl = 16 * Math.min(1, f * 2.5);
  const bp = q => { q.moveTo(-bw, -22); q.lineTo(-bw - 4, 24 + sl); q.quadraticCurveTo(-bw * 0.4, 50 + sl * 0.3, 0, 42); q.quadraticCurveTo(bw * 0.5, 40, bw + 4, 26 + sl * 0.3); q.lineTo(bw, -22); q.closePath(); };
  shape(c, bp, WEI, INK, 6); inside(c, bp, () => { c.beginPath(); for (let i = -4; i <= 4; i++) { c.moveTo(i * bw / 4.6, -8); c.lineTo(i * bw / 4.5, 60); } strich(c, 5, "#b9cfe6"); c.fillStyle = "rgba(10,40,110,.2)"; c.fillRect(bw * 0.5, -30, bw, 100); });
  shape(c, ell(0, -22, bw, 19), "#e6eefb", INK, 6); shape(c, ell(0, -20, bw * 0.8, 10), "#14305c", null);
  c.restore(); c.restore();
}
/** Weg des Balls: Kopfstoß links, von oben in die Socke, vorn aus dem Zeh, vom Gegner in hohem Bogen zurück. innen: unterwegs in der Socke */
const bez = (k, a, b, d, e) => (1 - k) ** 3 * a + 3 * k * (1 - k) ** 2 * b + 3 * k * k * (1 - k) * d + k ** 3 * e, wurf = k => ({ x: bez(k, M - 395, M - 270, M - 16, M), y: bez(k, 520, 20, -190, 392) });
const flug = q => {
  if (q < 0.75) return { x: M - 400, y: 520 - Math.abs(Math.sin(q * 8.4)) * 30 }; if (q < 1.36) return wurf((q - 0.75) / 0.61); if (q < 1.72) return { x: M, y: 400, innen: true };
  if (q < 2.32) { const k = (q - 1.72) / 0.6; return { x: mix(M + 262, M + 456, k), y: G - 46 - Math.sin(k * 1.9) * 58 }; }
  const k = clamp((q - 2.32) / 1.6, 0, 1); return { x: mix(M + 452, M - 400, k), y: mix(G - 112, 520, k) - Math.sin(Math.PI * k) * 480 };
};
const GRIFF = { ...KARO, a: "#b79bf0", b: "#7d57cf", spitze: GELB, bund: GELB };

export default {
  name: "Land der Einzelsocken", satz: "Hier leben alle Socken, die in der Wäsche verschwinden. Jede sucht ihren Zwilling.", zeit: 2,
  arena,
  lage: t => { const q = ((t % 4) + 4) % 4, f = flug(q); return { p: [{ x: M - 455, h: q > 0.55 && q < 1.35 ? 60 * Math.sin((q - 0.55) / 0.8 * Math.PI) : 0, dir: 1, mood: "happy", kick: 0.3 }, { x: M + 515, dir: -1, mood: q > 1.65 && q < 2.4 ? "" : "happy" }], b: { x: f.x, y: f.y, r: 43, alpha: f.innen ? 0 : 1, a: q * 5 } }; },
  hinten(c, s) {
    const k = stand(s.t), q = ((s.t % 4) + 4) % 4, y = G + 4 - hoehe(k), voll = G + 4 - hoehe(1), t = s.t, zieht = q > 0.45 && q < 2.8;
    // so hoch stand sie eben noch: nur eine dünne Strichlinie, daneben ein Pfeil nach unten
    if (zieht && k < 0.9) {
      const B = SB * 1.1; c.save(); c.globalAlpha = Math.min(1, (0.9 - k) * 5, (2.8 - q) * 6); c.lineCap = "butt"; c.setLineDash([13, 11]);
      for (const f of [-1, 1]) { c.beginPath(); c.moveTo(M + f * SB, y + 4); c.lineTo(M + f * SB, voll + 66); strich(c, 4, "rgba(20,24,70,.85)"); }
      c.beginPath(); ell(M, voll + 4, B, 19)(c); strich(c, 4, "rgba(20,24,70,.85)"); c.beginPath(); c.moveTo(M - B, voll + 4); c.lineTo(M - B - 3, voll + 56); c.quadraticCurveTo(M, voll + 82, M + B + 3, voll + 56); c.lineTo(M + B, voll + 4); strich(c, 4, "rgba(20,24,70,.85)"); c.setLineDash([]);
      const px = M + 158, o = voll + 14, u = y - 14 + Math.sin(t * 7) * 5, pf = z => { z.moveTo(px - 19, o); z.lineTo(px + 19, o); z.lineTo(px + 19, u - 46); z.lineTo(px + 46, u - 46); z.lineTo(px, u); z.lineTo(px - 46, u - 46); z.lineTo(px - 19, u - 46); z.closePath(); };
      if (u - o > 70) { shape(c, pf, null, "#fff", 17); shape(c, pf, HIM, INK, 6); c.beginPath(); c.moveTo(px - 8, o + 12); c.lineTo(px - 8, u - 52); strich(c, 6, "rgba(255,255,255,.5)"); }
      c.restore();
    }
    rutschsocke(c, k, t);
    // Der Kerl hängt links am Bund, die Füße in der Luft, und zieht ihn mit seinem ganzen Gewicht herunter
    const H = 152, hx = M - 156, gy = y + 66, sw = Math.sin(t * 5) * 0.05, fuss = gy + H * 1.17;
    K.schatten(c, hx + 4, 44, 0.26);
    c.save(); c.translate(M - 92, gy); c.rotate(sw + 0.05); c.translate(-(M - 92), -gy);
    kerl(c, hx, fuss, H, { ...GRIFF, dir: 1, mood: zieht ? "muehe" : "happy", rot_gesicht: zieht, haende: [[33, -116], [47, -118]], stauch: 1, lw: 5 }); c.restore();
    for (const [a, b] of [[M - 104, gy - 10], [M - 82, gy - 13]]) shape(c, ell(a, b, 10, 12), GELB, INK, 4.5);   // Hände greifen über den Rand des Bunds
    if (zieht) { for (let i = 0; i < 3; i++) { const p = (t * 1.6 + i / 3) % 1; at(c, hx - 48 - p * 30, fuss - 128 - Math.sin(p * 3) * 22 + i * 14, -0.7, 1.15, () => shape(c, tropfen, "#d6f1ff", INK, 3)); } }
    // Flugbahn: weiße Punkte vom Kopf bis in die Öffnung, zum Ende hin kleiner
    if (q > 0.8 && q < 2.5) { c.save(); c.globalAlpha = clamp((2.5 - q) * 4, 0, 1); let weg = 0, n = 0, v = wurf(0); for (let i = 1; i < 200; i++) { const kk = i / 200, f = wurf(kk); if (kk > (q - 0.78) / 0.61 || (f.x > M - SB && f.y > y - 20)) break; weg += Math.hypot(f.x - v.x, f.y - v.y); v = f; if (weg > 44 * (n + 1)) { n++; shape(c, ell(f.x, f.y, 13 - kk * 5.5), "#fff", INK, 4); } } c.restore(); }
    // Schuss aus dem Zeh: Flusenwolke am Loch und Fahrtstriche bis zum Ball
    const p = (q - 1.72) / 0.6; if (p > 0 && p < 1) {
      const f = flug(q); c.save(); c.globalAlpha = Math.min(1, (1 - p) * 3);
      c.beginPath(); for (const d of [-24, 0, 24]) { c.moveTo(M + (d ? 264 : 254), G - 46 + d * 0.7); c.lineTo(f.x - (d ? 44 : 56), f.y + d * 1.15 + 4); } strich(c, 14, INK); strich(c, 6.5, "#fff");
      for (const [a, b, g] of [[240, -96, 9], [258, -106, 6], [242, 2, 8], [260, 8, 5]]) shape(c, ell(M + a + p * 14, G + b - (b < -40 ? p * 12 : 0), g * (0.7 + p * 0.6)), "#fff", INK, 4); c.restore();
    }
  },
  vorn(c, s) {
    // große Augen beim Gegner, sobald der Ball aus dem Zeh kommt
    const q = ((s.t % 4) + 4) % 4, p = s.p[1]; if (q < 1.65 || q > 2.35 || !p) return;
    const fx = p.x + p.dir * 54 * 0.14; for (const f of [-1, 1]) K.auge(c, fx + f * 17, p.y - 3, 17, -0.32);
    shape(c, ell(fx, p.y + 27, 7, 9), "#7a1f2b", INK, 4);
    c.beginPath(); for (const [a, r0] of [[-0.35, 74], [0, 78], [0.35, 74]]) { const w = -Math.PI / 2 + a; c.moveTo(p.x + 12 + Math.cos(w) * r0, p.y - 12 + Math.sin(w) * r0); c.lineTo(p.x + 12 + Math.cos(w) * (r0 + 26), p.y - 12 + Math.sin(w) * (r0 + 26)); } strich(c, 13, INK); strich(c, 6, "#fff");
  },

  // ---------- Ringel-Rudi ----------
  kopf: {
    name: "Ringel-Rudi", superName: "Socken vertauscht", superSatz: "Vier Sekunden lang läuft der Gegner nach links, wenn er nach rechts will.", superFarbe: HIM,
    superbild: {
      zeit: 1, arena: "stadion", chars: ["idee", "nala"], ball: "klassik",
      lage: t => ({ p: [{ x: M + 300 + t * 30, dir: 1, mood: "happy", kick: 0.35 }, { x: M - 110 - t * 90, h: 62 + Math.abs(Math.sin(t * 9)) * 6, dir: 1, mood: "sad", vx: 0 }], b: { x: M + 400 + t * 50, y: G - 24, vx: 200, vy: 0, a: t * 6 } }),
      hinten(c, s) {
        const p = s.p[1], x = p.x;
        // Staub hinter der Socke, die nach links rennt
        for (let i = 0; i < 6; i++) shape(c, ell(x + 95 + i * 36, G - 16 - (i % 2) * 14 + Math.sin(s.t * 8 + i) * 3, 27 - i * 3), "#f3ede6", INK, 4);
        c.beginPath(); for (const y of [-150, -112, -74]) { c.moveTo(x + 96, G + y); c.lineTo(x + 200 + y * 0.3, G + y); } strich(c, 7, "rgba(255,255,255,.85)");
        // sie will nach rechts: blasser Strichelpfeil; sie läuft nach links: dicker Pfeil
        c.beginPath(); c.moveTo(x + 185, G - 322); c.quadraticCurveTo(x, G - 318, x - 165, G - 236); strich(c, 50, INK); strich(c, 35, HIM); at(c, x - 178, G - 227, Math.PI - 0.5, 1, () => shape(c, poly([[-8, -56], [70, 0], [-8, 56]]), HIM, INK, 7)); c.beginPath(); c.moveTo(x + 178, G - 329); c.quadraticCurveTo(x, G - 326, x - 160, G - 246); strich(c, 7, "rgba(255,255,255,.5)");
        c.setLineDash([26, 22]); c.beginPath(); c.moveTo(x - 190, G - 316); c.quadraticCurveTo(x, G - 316, x + 180, G - 226); strich(c, 24, INK); strich(c, 14, "#ffeef3"); c.setLineDash([]); at(c, x + 196, G - 217, 0.5, 1, () => shape(c, poly([[-8, -36], [46, 0], [-8, 36]]), "#ffeef3", INK, 6));
      },
      vorn(c, s) { const p = s.p[1]; at(c, p.x, G + 4 - Math.abs(Math.sin(s.t * 9)) * 4, -0.08, 1, () => { c.scale(-1, 1); schlauch(c, [[0, -96], [0, -66], [20, -42], [90, -34], [150, -34]], { ...RINGEL, w: u => 62 - 26 * smooth((u - 0.15) / 0.45), n: 9, bu: 0.13, lw: 6, offen: false, ferse: { u: 0.42, s: 1, b: 0.2, dick: 0.2, col: BLAU } }); }); },
    },
    char: { skin: "#ec4a82", hair: "#7a1740", acc: BLAU },
    stil: {
      back(c, ch, x, y, r, dir, lw, o) { zipfel(c, x, y, r, dir, lw, o); },
      face: {
        eye: "shades", brow: "none", blush: false,
        under(c, ch, x, y, r, dir, lw, o) {
          const links = o.mood === "angry";
          K.headClip(c, x, y, r, lw);
          c.fillStyle = links ? "#f7b9cc" : "#fff1ea"; for (const [y0, h] of [[-0.86, 0.3], [-0.24, 0.32], [0.4, 0.3]]) { c.beginPath(); c.moveTo(x - r * 1.1, y + y0 * r); c.quadraticCurveTo(x + dir * r * 0.1, y + (y0 + 0.24) * r, x + r * 1.1, y + y0 * r); c.lineTo(x + r * 1.1, y + (y0 + h) * r); c.quadraticCurveTo(x + dir * r * 0.1, y + (y0 + h + 0.24) * r, x - r * 1.1, y + (y0 + h) * r); c.fill(); }
          if (links) { c.fillStyle = "rgba(255,225,232,.32)"; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.beginPath(); for (let i = 0; i < 9; i++) { const a = x - r * 0.9 + (i * 0.618 % 1) * r * 1.8, b = y - r * 0.85 + (i * 0.367 % 1) * r * 1.7; c.moveTo(a, b); c.lineTo(a + r * 0.11, b + r * 0.05); } c.lineWidth = lw * 0.5; c.strokeStyle = HIMD; c.stroke(); }
          const g = c.createRadialGradient(x - r * 0.4, y - r * 0.5, r * 0.1, x, y, r); g.addColorStop(0, "rgba(255,255,255,.4)"); g.addColorStop(0.45, "rgba(255,255,255,0)"); g.addColorStop(0.7, "rgba(110,20,95,0)"); g.addColorStop(1, "rgba(110,20,95,.42)"); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore();
          // Flicken auf der hinteren Backe
          at(c, x - dir * r * 0.5, y + r * 0.42, -dir * 0.2, r, () => { shape(c, box(-0.23, -0.2, 0.46, 0.4, 0.08), BLAU, INK, lw / r * 0.65); c.beginPath(); for (const i of [-0.12, 0.02, 0.16]) { c.moveTo(i, -0.26); c.lineTo(i - 0.02, -0.13); c.moveTo(i, 0.13); c.lineTo(i - 0.02, 0.26); } for (const s of [-1, 1]) for (const i of [-0.07, 0.07]) { c.moveTo(s * 0.29, i); c.lineTo(s * 0.17, i); } strich(c, lw / r * 0.45, "#fff"); });
        },
        mouth(c, ch, x, y, r, dir, lw, o, Q) {
          const mx = x + dir * r * 0.24, my = y + r * 0.43; c.beginPath();
          if (Q.mood === "happy") { c.moveTo(mx - r * 0.33, my - r * 0.1); c.quadraticCurveTo(mx, my + r * 0.48, mx + r * 0.33, my - r * 0.1); c.closePath(); c.fillStyle = "#7a1230"; c.fill(); inside(c, q => { q.moveTo(mx - r * 0.33, my - r * 0.1); q.quadraticCurveTo(mx, my + r * 0.48, mx + r * 0.33, my - r * 0.1); }, () => shape(c, ell(mx, my + r * 0.2, r * 0.17, r * 0.12), "#ff9db4", null)); c.beginPath(); c.moveTo(mx - r * 0.33, my - r * 0.1); c.quadraticCurveTo(mx, my + r * 0.48, mx + r * 0.33, my - r * 0.1); c.closePath(); }
          else if (Q.mood === "sad") c.arc(mx, my + r * 0.16, r * 0.2, Math.PI * 1.14, Math.PI * 1.86); else if (Q.mood === "angry") { c.moveTo(mx - r * 0.28, my + r * 0.05); for (let i = 1; i < 6; i++) c.lineTo(mx - r * 0.28 + i * r * 0.112, my + (i % 2 ? -0.05 : 0.07) * r); }
          else { c.moveTo(mx - r * 0.2, my + r * 0.02); c.quadraticCurveTo(mx + dir * r * 0.04, my + r * 0.18, mx + r * 0.22, my - r * 0.05); }
          strich(c, lw * (Q.mood === "happy" ? 0.8 : 1.05), INK);
        },
      },
      front(c, ch, x, y, r, dir, lw, o) {
        // zwei verschiedene Knopfaugen
        const mo = o.mood || (o.effort ? "angry" : ""), lk = o.look ?? (dir > 0 ? 0 : Math.PI), ey = y - r * 0.1;
        [[-0.17, 0.27, BLAU], [0.46, 0.215, GELB]].forEach(([u, g, col], i) => {
          const ex = x + dir * r * u, R = r * g;
          shape(c, ell(ex, ey, R), col, INK, lw * 0.8);
          if (mo === "happy" || o.blink) { c.beginPath(); if (mo === "happy") c.arc(ex, ey + R * 0.28, R * 0.52, Math.PI * 1.08, Math.PI * 1.92); else { c.moveTo(ex - R * 0.55, ey); c.lineTo(ex + R * 0.55, ey); } strich(c, lw, INK); }
          else {
            shape(c, ell(ex, ey, R * 0.72), "#fff", null); const px = ex + Math.cos(lk) * R * 0.18, py = ey + Math.sin(lk) * R * 0.18 + (mo === "sad" ? R * 0.12 : 0), pr = R * 0.47; shape(c, ell(px, py, pr), INK, null);
            c.fillStyle = "#fff"; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { c.beginPath(); c.arc(px + a * pr * 0.36, py + b * pr * 0.36, pr * 0.17, 0, TAU); c.fill(); }
          }
          if (!mo && !o.blink) { c.beginPath(); c.arc(ex, ey + R * 0.1, R * 1.42, -Math.PI / 2 - 0.55 + (i ? 0.1 : -0.1), -Math.PI / 2 + 0.45 + (i ? 0.1 : -0.1)); strich(c, lw * 1.2, ch.hair); }
          if (mo === "sad") { c.beginPath(); c.moveTo(ex - dir * R, ey - R * (i ? 1.6 : 1.15)); c.lineTo(ex + dir * R * 0.8, ey - R * (i ? 1.15 : 1.6)); strich(c, lw * 1.2, ch.hair); }
          if (mo === "angry") { c.beginPath(); c.moveTo(ex - dir * R * (i ? 1.1 : 1), ey - R * (i ? 0.62 : 1.25)); c.lineTo(ex + dir * R, ey - R * (i ? 1.35 : 0.6)); strich(c, lw * 1.7, INK); }
        });
        // Bund als Rollkragen
        const kr = () => { c.beginPath(); c.arc(x, y - r * 0.04, r * 0.93, 0.8, Math.PI - 0.8); c.arc(x, y - r * 0.02, r * 1.2, Math.PI - 0.84, 0.84, true); c.closePath(); };
        K.blobOut(c, x, y, r, kr, mo === "angry" ? "#ffd3de" : "#fff8f2", lw); c.beginPath(); for (let i = -3; i <= 3; i++) { const a = x + i * r * 0.18, d = (1 - (i / 3.6) ** 2) * r * 0.22; c.moveTo(a, y + r * 0.76 + d); c.lineTo(a, y + r * 0.88 + d); } strich(c, lw * 0.6, "#e58aa8");
        if (mo === "sad") {
          // aufgeribbelter Faden
          c.beginPath(); c.moveTo(x - dir * r * 0.86, y + r * 0.9); c.bezierCurveTo(x - dir * r * 1.5, y + r * 0.7, x - dir * r * 1.0, y + r * 1.3, x - dir * r * 1.55, y + r * 1.1); strich(c, lw * 1.9, INK); strich(c, lw * 0.9, HIM);
          shape(c, q => { const tx = x + dir * r * 0.62, ty = y + r * 0.3; q.moveTo(tx, ty - r * 0.18); q.quadraticCurveTo(tx + r * 0.15, ty + r * 0.06, tx, ty + r * 0.1); q.quadraticCurveTo(tx - r * 0.15, ty + r * 0.06, tx, ty - r * 0.18); }, "#cdeeff", INK, lw * 0.5);
        }
      },
    },
  },

  // ---------- Schuh: viel zu große Socke mit Zeh ----------
  schuh: {
    outline: s => [() => schuhPfad(s.c), () => zeh(s.c), () => sohle(s.c), () => { s.c.beginPath(); s.c.roundRect(-1.16, -1.44, 1.26, 1.2, 0.3); }],
    draw(s, t, lw) {
      const c = s.c, m = c.getTransform(), kipp = Math.abs(Math.atan2(m.b, Math.abs(m.a))) > 0.3, l = Math.min(lw, 0.15);
      // großer Zeh: reckt sich vorn aus dem Loch, oben der Nagel
      zeh(c); c.fillStyle = HAUT; c.fill(); c.save(); zeh(c); c.clip(); c.fillStyle = "rgba(220,90,80,.28)"; c.fillRect(1, 0.3, 1.2, 0.6); c.restore(); zeh(c); strich(c, l, INK);
      shape(c, ell(1.66, -0.5, 0.21, 0.14, 0.42), "#ff8fb0", INK, l * 0.6);
      for (const x of [1.42, 1.72]) { c.beginPath(); if (kipp) { c.moveTo(x - 0.08, -0.17); c.lineTo(x + 0.07, -0.09); c.lineTo(x - 0.08, -0.01); strich(c, l * 0.6, INK); } else { c.ellipse(x, -0.1, 0.075, 0.1, 0, 0, TAU); c.fillStyle = INK; c.fill(); } }
      c.beginPath(); c.arc(1.58, 0.05, 0.14, 0.15, Math.PI - 0.15); strich(c, l * 0.65, INK);
      // Socke mit Punkten, weiße Ferse
      schuhPfad(c); c.fillStyle = BLAU; c.fill();
      c.save(); schuhPfad(c); c.clip(); shape(c, ell(-1.02, 0.46, 0.5, 0.5), WEI, INK, l * 0.6); c.fillStyle = HIM; for (const [x, y] of [[-0.42, -0.1], [-0.1, 0.36], [0.24, -0.08], [0.62, 0.3], [0.9, -0.1], [-0.5, 0.66]]) { c.beginPath(); c.arc(x, y, 0.15, 0, TAU); c.fill(); } c.fillStyle = "rgba(60,60,150,.2)"; c.fillRect(-1.2, 0.4, 3, 0.5); c.beginPath(); c.moveTo(0.14, -0.4); c.quadraticCurveTo(0.45, -0.14, 0.95, -0.2); strich(c, 0.09, "rgba(255,255,255,.75)"); c.restore();
      schuhPfad(c); strich(c, l, INK);
      // ausgefranster Rand des Lochs
      const loch = () => { c.beginPath(); c.moveTo(1.12, -0.36); for (const [x, y] of [[1.27, -0.2], [1.08, -0.04], [1.25, 0.12], [1.08, 0.28], [1.26, 0.44], [1.16, 0.6]]) c.lineTo(x, y); }; loch(); strich(c, l * 2.1, INK); loch(); strich(c, l * 0.9, WEI);
      // drei verrutschte Falten, zuoberst der gerippte Bund
      [[-0.4, 1.2, BLAU, 0.1], [-0.72, 1.3, HIM, -0.1], [-1.1, 1.06, WEI, 0.09]].forEach(([y, w, col, rot], i) => at(c, -0.52 + [0.05, -0.02, 0.04][i], y, rot, 1, () => { const hh = i === 2 ? 0.48 : 0.42; shape(c, ellBox(w, hh), col, INK, l); if (i < 2) { c.beginPath(); c.moveTo(-w * 0.34, -0.05); c.quadraticCurveTo(-w * 0.1, 0.01, w * 0.08, 0); strich(c, 0.08, "rgba(255,255,255,.75)"); } else { c.beginPath(); for (const a of [-0.32, -0.11, 0.1, 0.31]) { c.moveTo(a, -0.08); c.lineTo(a, 0.15); } strich(c, 0.075, "#e58aa8"); } }));
      // dünne Ledersohle, vorn leicht hochgebogen
      sohle(c); c.fillStyle = "#c07a45"; c.fill(); strich(c, l * 0.9, INK);
    },
  },

  // ---------- Ball: eine geringelte Socke, zur Schnecke aufgerollt; dicker weißer Rand wie bei den Köpfen ----------
  ball: {
    under(c, r, s) {
      // Zipfel flattert bei harten Schüssen hinterher
      const v = Math.hypot(s.vx || 0, s.vy || 0);
      if (v > 700) { const a = Math.atan2(-s.vy, -s.vx), f = Math.sin((s.t || 0) * 22) * 0.14 * r; c.save(); c.rotate(a); schlauch(c, [[r * 0.4, 0], [r * 1.0, f], [r * 1.5, -f * 1.6], [r * 2.05, f * 1.4]], { w: r * 0.34, ...PAAR, n: 7, bund: null, lw: r * 0.1, rand: r * 0.12, naht: false }); c.restore(); }
      shape(c, ell(0, 0, r * 1.24), "#fff", null);
    },
    draw(c, r, s) {
      c.fillStyle = PAAR.a; c.fillRect(-r, -r, 2 * r, 2 * r); c.save(); c.rotate(s.a); c.scale(r, r); c.lineCap = "butt"; c.lineJoin = "round";
      // Schnecke aus einem breiten Strang; quer darüber die weißen Ringel, dazwischen dunkle Kante
      const A = 0.17, B = 0.5, weite = w => A + B * w / TAU, ort = (w, d = 0) => [Math.cos(w) * (weite(w) + d), Math.sin(w) * (weite(w) + d)], ende = TAU * 1.95;
      const zug = (a, b, d) => { const n = Math.max(3, Math.ceil(Math.abs(b - a) * 6)); for (let i = 0; i <= n; i++) c.lineTo(...ort(mix(a, b, i / n), d)); };
      c.fillStyle = WEI; for (let w = 0.9, i = 0; w < ende; i++) { const br = (i % 2 ? 0.2 : 0.31) / Math.max(0.36, weite(w)), n = w + br; if (i % 2) { c.beginPath(); zug(w, n, -B / 2); zug(n, w, B / 2); c.closePath(); c.fill(); } w = n; }
      c.beginPath(); zug(0.2, ende, B * 0.27); strich(c, 0.1, "rgba(120,20,60,.2)"); c.beginPath(); zug(0.2, ende, -B * 0.22); strich(c, 0.06, "rgba(255,255,255,.45)");
      c.beginPath(); zug(0, ende, -B / 2); strich(c, 0.14, INK);
      // außen das umgeschlagene, gerippte Bündchen
      const b0 = TAU * 1.4, bl = 0.6, bu = q => { for (let i = 0; i <= 5; i++) q.lineTo(...ort(b0 + i * bl / 5, -B / 2)); for (let i = 5; i >= 0; i--) q.lineTo(...ort(b0 + i * bl / 5, B)); q.closePath(); };
      shape(c, bu, WEI, INK, 0.13); c.beginPath(); for (const d of [-0.1, 0.05, 0.2]) { c.moveTo(...ort(b0 + 0.14, d)); c.lineTo(...ort(b0 + bl - 0.14, d)); } strich(c, 0.055, "#e2875c");
      // in der Mitte steckt die blaue Spitze
      c.lineCap = "round"; shape(c, ell(0.02, 0.02, 0.25, 0.25), KOENIG, INK, 0.1); c.beginPath(); c.arc(0.02, 0.02, 0.13, 3.3, 4.9); strich(c, 0.06, "#9db4ff");
      c.restore();
    },
  },

  // ---------- Rahmen: Wäscheleine ----------
  rahmen(c, f, x, y, r, t, lw, layer) {
    const T = t || 0, R = r * 1.12, M7 = [PAAR, PAAR, PUNKT, KARO, LILA, BLAURING, RAUTE];
    const socke = (wi, m, i, spiegel = 1, lang = 1) => {
      const px = x + Math.cos(wi) * R, py = y + Math.sin(wi) * R;
      c.save(); c.translate(px, py); c.rotate(wi - Math.PI / 2 + (i < 2 ? 0 : Math.sin(T * 2.4 + i * 1.3) * 0.16)); c.scale(spiegel * r / 46, r / 46);
      schlauch(c, i < 2 ? [[0, -1], [0, 10], [1.5, 18], [8, 22.5], [15, 23]] : [[0, -1], [0, 9 * lang], [1.5, 17 * lang], [7, 21.5], [14, 22]], { w: 6.6, ...m, n: m.m === "ringel" ? 9 : 5, lw: 1.7, offen: false, naht: false, rand: 1.6 });
      shape(c, box(-2.6, -8, 5.2, 13, 1.6), "#f0b071", INK, 1.6); c.beginPath(); c.moveTo(-2.4, -1.5); c.lineTo(2.4, -1.5); strich(c, 1.2, INK); c.restore();
    };
    if (layer === "back") {
      c.beginPath(); c.arc(x, y, R, 0, TAU); strich(c, r * 0.24, "#fff"); strich(c, r * 0.16, INK); strich(c, r * 0.09, "#fffaf0"); c.beginPath(); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; c.moveTo(x + Math.cos(a) * (R - r * 0.045), y + Math.sin(a) * (R - r * 0.045)); c.lineTo(x + Math.cos(a + 0.07) * (R + r * 0.045), y + Math.sin(a + 0.07) * (R + r * 0.045)); } strich(c, r * 0.022, "#b9a7c9");
      [[-0.32, 2], [0.42, 3], [1.62, 4], [2.4, 5], [3.3, 6]].forEach(([a, i]) => socke(a, M7[i], i));
      return;
    }
    // oben das Paar, das sich an den Spitzen hält, unten rechts die Klammer mit Augen
    const d = 0.275; socke(-Math.PI / 2 - d, PAAR, 0, -1); socke(-Math.PI / 2 + d, PAAR, 1, 1);
    at(c, x, y - r * 1.84, 0, r * 0.13 * (1 + 0.08 * Math.sin(T * 4)), () => shape(c, q => { q.moveTo(0, 1); q.bezierCurveTo(-1.8, -0.4, -0.9, -1.6, 0, -0.6); q.bezierCurveTo(0.9, -1.6, 1.8, -0.4, 0, 1); }, HIM, INK, 0.32));
    const a = 0.98; c.save(); c.translate(x + Math.cos(a) * R, y + Math.sin(a) * R); c.rotate(a + Math.PI / 2 + Math.sin(T * 2) * 0.04); c.scale(r / 46, r / 46);
    const kl = q => { q.moveTo(-9, -13); q.lineTo(9, -13); q.lineTo(11, 20); q.quadraticCurveTo(6, 23, 3, 19); q.lineTo(0, 9); q.lineTo(-3, 19); q.quadraticCurveTo(-6, 23, -11, 20); q.closePath(); };
    c.rotate(Math.PI); shape(c, kl, null, "#fff", 6); shape(c, kl, "#ffc487", INK, 2.4); c.beginPath(); c.moveTo(-10, 6); c.lineTo(10, 6); strich(c, 4.4, INK); strich(c, 2, "#e6ebff"); c.rotate(0);
    c.save(); c.translate(0, -3); c.rotate(Math.PI); for (const s of [-1, 1]) { shape(c, ell(s * 4.6, 0, 4.2, 4.8), "#fff", INK, 1.6); c.fillStyle = INK; c.beginPath(); c.arc(s * 4.6 - 0.8, -0.9, 2.1, 0, TAU); c.fill(); } c.restore(); c.restore();
  },

  // ---------- Toranimation ----------
  tor: {
    name: "Gefunden", satz: "Zwei Socken finden sich wieder, und beide Spieler müssen weinen.", momente: [0.48, 0.74, 1.24], probe: { pos: [255, 905] },   // Spieler weit auseinander: in der Mitte ist Platz für das Wiedersehen
    szene: {
      dur: K.ENDE, still: 1.22, hoch: 372, ball: true, react: { opp: ["buehne", 0], me: ["buehne", 0] },
      reaktionen: { buehne: () => ({ sc: 0.001, dy: 6000, feet: true }) },   // beide Köpfe zeichnet die Szene, damit sie dem Herz Platz machen
      back(c, s, a) {
        const t = s.t, e = aus(s, 0.18), P = s.pos.map(p => (p - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir / s.gr), HX = clamp((P[0] + P[1]) / 2 || 420, 330, 760), ich = s.i ?? 0; einmal(s, "treff", 0.94, () => a.shake(9));
        feld(c, s, () => {
          const zu = smooth((t - 0.9) / 0.1);
          if (t > 0.86) { const q = eo((t - 0.86) / 0.3) * e; glow(c, HX, -236, 420 * q, "255,236,190", 0.8); c.save(); c.translate(HX, -236); const g = c.createRadialGradient(0, 0, 60, 0, 0, 400 * q + 61); g.addColorStop(0, "rgba(255,250,225,.75)"); g.addColorStop(1, "rgba(255,248,220,0)"); c.fillStyle = g; for (let i = 0; i < 12; i++) { const w = i / 12 * TAU + t * 0.25; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 430 * q, w, w + 0.26); c.fill(); } c.restore(); }
          // Blütenblätter und Seifenblasen
          if (t > 0.5) for (let i = 0; i < 26; i++) {
            const [u, v] = streu(i + 1), q = clamp((t - 0.5 - u * 0.15) / 0.2, 0, 1) * e, x = 60 + u * 960 + Math.sin(t * 3 + i) * 26, y = -30 - ((v + t * 0.22) % 1) * 330; if (q <= 0) continue;
            if (i % 3) at(c, x, y, t * 3 + i, q * 1.15, () => shape(c, w => { w.moveTo(0, -12); w.quadraticCurveTo(13, 0, 0, 12); w.quadraticCurveTo(-11, 0, 0, -12); }, i % 2 ? GELB : "#fff", INK, 2.5));
            else { const r = (9 + (i % 4) * 4) * q; shape(c, ell(x, y, r), "rgba(200,236,255,.45)", "#fff", 3); c.beginPath(); c.arc(x, y, r * 0.62, 3.4, 4.6); strich(c, 3, "#fff"); }
          }
          // der Ball rollt aus dem Tor und wickelt sich zur Socke ab; ihr Zwilling hüpft über das ganze Feld heran
          const auf = back((t - 0.1) / 0.2), h1 = 262, X1 = HX - 92;
          if (t < 0.2) K.drawBall(c, "weltball", mix(-50, X1, eo(t / 0.18)), -34, 34, t * 14, 1, null, { t });
          if (t > 0.1 && zu < 0.25) {
            const l1 = smooth((t - 0.56) / 0.36), l2 = smooth((t - 0.52) / 0.4), x1 = mix(X1, HX - 62, l1), y1 = -Math.sin(Math.min(1, l1 * 1.1) * Math.PI) * 60 - l1 * 74;
            const x2 = mix(1180, HX + 62, l2), y2 = -Math.abs(Math.sin(l2 * Math.PI * 1.5)) * 120 - l2 * 74, allein = t < 0.52;
            K.schatten(c, x1 - 12, 70, 0.25, 2); if (auf > 0.3) kerl(c, x1, y1, h1 * auf, { ...PAAR, rand: 5, mood: allein ? "sad" : "happy", dir: -1, blick: -0.3, haende: allein ? [[-40, -62], [27, -24]] : [[-44, -74], [40, -78]], rot: allein ? 0 : 0.08, lw: 6 });
            if (t > 0.5) { K.schatten(c, x2 + 12, 70, 0.25, 2); kerl(c, x2, y2, h1, { ...PAAR, rand: 5, mood: "happy", dir: 1, haende: [[-44, -76], [40, -74]], rot: -0.14, lw: 6 }); if (t < 0.8) { c.beginPath(); for (let i = 1; i < 4; i++) { c.moveTo(x2 + 92 + i * 12, y2 - 66 * i + 14); c.lineTo(x2 + 170 + i * 12, y2 - 66 * i + 4); } strich(c, 13, INK); strich(c, 6.5, "#fff"); } }
            // Suchzettel: erst fest in der Hand, dann braucht ihn niemand mehr
            const fl = smooth((t - 0.52) / 0.24); if (auf > 0.6 && fl < 1) zettel(c, X1 + 108 + fl * 60, -184 - fl * 230, 1.5 * (1 - fl * 0.3), -0.06 - fl * 1.9, PAAR, 5);
          }
          // zusammen: ein Herz, unten schließen es die beiden Sockenspitzen
          if (zu > 0) { const q = back((t - 0.9) / 0.2) * e; K.schatten(c, HX, 120, 0.2, 4); at(c, HX, -112 + Math.sin(t * 6) * 4, 0, 0.9 * q * (1 + Math.sin(t * 9) * 0.012), () => herz(c, t)); }
          // Schütze und Gegner: erst zwischen den Socken, dann treten sie zur Seite und heulen los
          const seit = smooth((t - 0.78) / 0.2) * e, r0 = 54 / s.gr, r = mix(r0, 62, seit), li = P[0] <= P[1] ? 0 : 1, heul = smooth((t - 0.98) / 0.1) * e;
          const K2 = [0, 1].map(i => { const f = i === li ? -1 : 1; return { x: mix(P[i], HX + f * Math.max(262, Math.abs(P[i] - HX)), seit), y: -r - 7 * seit - Math.sin(seit * Math.PI) * 60 - (heul > 0.5 ? Math.abs(Math.sin(t * 13 + i)) * 3 : 0), f, held: i === ich }; });
          if (heul > 0.2) for (const p of K2) { c.fillStyle = "rgba(120,205,255,.85)"; c.beginPath(); c.ellipse(p.x, 6, r * 1.7 * heul, 12, 0, 0, TAU); c.fill(); strich(c, 11, "#fff"); strich(c, 5.5, p.held ? s.col : K.COL.p2); }   // Pfütze im Farbring des Spielers
          s.koepfe = c2 => { c = c2; for (const p of K2) {
            K.schatten(c, p.x, 48, 0.25, 3); const mood = p.held ? (heul > 0.2 ? "sad" : "happy") : "sad";
            at(c, p.x, p.y, heul * p.f * 0.05, 1, () => { K.drawHead(c, p.held ? s.ch : s.gegner, 0, 0, r, { dir: -p.f, mood, look: p.f < 0 ? -0.7 : Math.PI + 0.7, t }); if (heul > 0.1) traenen(c, r, t, heul, -p.f); K.drawWornShoe(c, p.held ? "weltschuh" : undefined, 0, r * mix(1.02, 1.14, seit), r * mix(0.4, 0.35, seit), -p.f, p.held ? s.col : K.COL.p2, 0, t); });
          } };
          // daneben: die karierte dritte mit Strauß wird von der vierten angetippt
          const d3 = back((t - 0.84) / 0.18) * e, d4 = back((t - 0.98) / 0.16) * e, tip = Math.sin(clamp((t - 1.08) / 0.1, 0, 1) * Math.PI / 2), X3 = HX + 500;
          if (d3 > 0.25) { K.schatten(c, X3, 56, 0.25, 2); kerl(c, X3, 0, 178 * d3, { ...GRIFF, dir: -1, mood: tip > 0.5 ? "" : "sad", blick: tip > 0.5 ? -0.5 : 0.2, haende: [[-24, -34], [28, -36]], lw: 5 }); if (d3 > 0.6) strauss(c, X3 - 52, -74, 1.15); }
          if (d4 > 0.25) { K.schatten(c, X3 + 144, 56, 0.25, 2); kerl(c, X3 + 142 - 6 * tip, 0, 172 * d4, { ...GRIFF, dir: -1, mood: "happy", haende: [[-28, -28], [mix(34, 58, tip), -62]], lw: 5 }); if (tip > 0.4) { c.beginPath(); for (const [x, y, x3, y3] of [[56, -140, 50, -166], [74, -134, 84, -158]]) { c.moveTo(X3 + x, y); c.lineTo(X3 + x3, y3); } strich(c, 10, INK); strich(c, 5, "#fff"); } }
        });
      },
      front(c, s) { if (s.koepfe) feld(c, s, () => s.koepfe(c)); },
    },
  },

  // ---------- Startseite ----------
  knopf: GELB,
  start(c, t, h) {
    c.lineJoin = c.lineCap = "round"; const R = { x0: 0, x1: 1280 };
    c.fillStyle = lin(c, 0, 720, [[0, "#d94f86"], [0.35, "#ff9187"], [0.62, "#ffc79c"], [0.8, "#ffe6c2"]]); c.fillRect(0, 0, 1280, 720);
    // Lichtkegel aus dem offenen Bullauge
    const lx = 640, ly = 28; glow(c, lx, ly, 640, "255,236,180", 0.95); c.fillStyle = lin(c, 0, 640, [[0, "rgba(255,248,210,.75)"], [1, "rgba(255,240,200,0)"]]); c.beginPath(); c.moveTo(lx - 230, ly + 90); c.lineTo(lx + 230, ly + 90); c.lineTo(1010, 700); c.lineTo(270, 700); c.fill();
    fluse(c, 150, 74, 0.85, t); fluse(c, 1186, 74, 0.8, t); fluse(c, 60, 330, 0.5, t);
    huegel(c, 380, 520, 0.5, 1, { ...BLAURING, a: "#9cc6ee", b: "#fff1ea", spitze: "#ffc79a", kontur: FERN }); huegel(c, 985, 500, 0.56, -1, { ...RAUTE, n: 7, a: "#ffcfa8", b: "#f7a67c", kontur: FERN });
    dunst(c, R, 380, 720, "rgba(255,214,184,.1)", "rgba(255,230,205,.7)");
    // der Zwilling steht winzig auf der Kuppe und schaut in die falsche Richtung
    at(c, 972, 389, 0, 1, () => { kerl(c, 0, 0, 66, { ...RINGEL, dir: 1, blick: 0.45, haende: [[-22, -40], [37, -72]], lw: 2.8 }); zettel(c, 32, -58, 0.52, 0.1, RINGEL, 2.8); });
    // offene Bullaugentür
    at(c, 1000, 60, 0.06, 1, () => { shape(c, ell(0, 0, 66, 165), "#e6e9f8", INK, 6); shape(c, ell(6, 0, 44, 134), "#bfe6fb", INK, 5); c.beginPath(); c.ellipse(4, 0, 28, 106, 0, 3.4, 4.5); strich(c, 11, "#fff"); }); shape(c, box(905, 20, 56, 30, 8), "#b4b9dc", INK, 5); shape(c, box(905, 78, 56, 30, 8), "#b4b9dc", INK, 5);
    shape(c, ell(lx, ly, 304), lin(c, -276, 332, [[0, "#fff"], [0.6, "#dfe4f5"], [1, "#9ba1cc"]]), INK, 7); c.beginPath(); c.arc(lx, ly, 290, 0.5, 2.3); strich(c, 7, "#fff");
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + 0.13; c.fillStyle = "#8f95c4"; c.beginPath(); c.arc(lx + Math.cos(a) * 282, ly + Math.sin(a) * 282, 7, 0, TAU); c.fill(); }
    shape(c, ell(lx, ly, 254), "#ffe39c", INK, 6); inside(c, ell(lx, ly, 251), () => { const g = c.createRadialGradient(lx, ly + 40, 20, lx, ly, 260); g.addColorStop(0, "#fffbe4"); g.addColorStop(0.6, "#ffdf95"); g.addColorStop(1, "#ff9f68"); c.fillStyle = g; c.fillRect(380, -240, 520, 540); c.beginPath(); for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; for (const q of [150, 188, 224]) { const px = lx + Math.cos(a + q) * q, py = ly + Math.sin(a + q) * q; c.moveTo(px + 6, py); c.arc(px, py, 6, 0, TAU); } } c.fillStyle = "rgba(214,110,70,.4)"; c.fill(); });
    // Fallschirmsocken
    [[262, 306, 0.92, PUNKT, HIM], [1126, 262, 0.74, LILA, BLAUD], [92, 214, 0.62, KARO, BLAUD], [322, 142, 0.46, BLAURING, BLAUD]].forEach(([x, y, k, m, col], i) => at(c, x + Math.sin(t * 1.1 + i * 2) * 12, y + Math.sin(t * 0.8 + i) * 10, Math.sin(t * 1.1 + i * 2) * 0.12, k, () => fallschirm(c, m, col)));
    // vorn zwei riesige Sockenhügel
    huegel(c, 20, 590, 0.94, 1, { ...TWIN, n: 13, w: () => 178 }); huegel(c, 1262, 580, 0.96, -1, { ...LILA, w: () => 178, pr: 0.15 });
    rolle(c, 62, 728, 1.45, PFID); rolle(c, 1222, 728, 1.45, BLAUD);
    // Handtuchstapel
    glow(c, 640, 560, 400, "255,246,214", 0.6, 0.5); c.fillStyle = "rgba(110,30,90,.28)"; c.beginPath(); c.ellipse(645, 716, 370, 34, 0, 0, TAU); c.fill();
    [[700, 330, WEI, "#f0c4c4", BLAU], [652, 312, PFI, PFID, WEI], [604, 322, BLAU, BLAUD, WEI], [557, 300, WEI, "#f3c6cd", HIM]].forEach(([y, b, col, dk, st], i) => tuch(c, 640 + [6, -10, 8, -2][i], y, b, 48, col, dk, st));
    // Rudi mit Suchzettel, daneben der Ball
    c.fillStyle = "rgba(110,30,90,.3)"; c.beginPath(); c.ellipse(640, 535, 96, 12, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(868, 536, 58, 8, 0, 0, TAU); c.fill();
    const wi = Math.sin(t * 2) * 0.05, wk = Math.sin(t * 5) * 7, RR = 104, kx = 630, ky = 352;
    // Arme sind kleine Socken: der Bund sitzt an der Backe, die blaue Spitze ist die Hand
    const arm = p => schlauch(c, p, { ...RINGEL, a: "#ec4a82", n: 7, w: 17, sp: 0.2, bu: 0.15, offen: false, lw: 5.5, rand: 5, naht: false });
    K.drawHead(c, "weltkopf", kx, ky, RR, { dir: 1, mood: "", look: 0, t });
    zettel(c, 412, 360, 1.75, -0.1 + wi, RINGEL, 6);
    arm([[kx - 92, ky + 44], [kx - 122, ky + 76], [kx - 158, ky + 70], [kx - 176, ky + 40]]);
    arm([[kx + 94, ky + 40], [kx + 128, ky + 50], [kx + 152, ky + 22], [kx + 158 + wk, ky - 30]]);
    K.drawWornShoe(c, "weltschuh", kx - 6, ky + RR * 1.2 + 32, 29, 1, "#ff6b1a", 0, t); h.ball(868, 478, 50);
    for (let i = 0; i < 14; i++) { const [u, v] = streu(i + 2), y = ((v + t * 0.03) % 1) * 560 + 60, x = 330 + u * 640; c.fillStyle = "rgba(255,255,240,.8)"; c.beginPath(); c.arc(x + Math.sin(t + i) * 9, y, 2 + i % 3, 0, TAU); c.fill(); }
  },
};

// ---------- Teile, die oben gebraucht werden ----------
/** Rudis Zipfel: je Stimmung andere Haltung */
function zipfel(c, x, y, r, dir, lw, o) {
  const mo = o.mood || "", w = Math.sin((o.t || 0) * 5) * 0.05, z = { "": [[-0.06, -0.62], [-0.26, -1.12], [-0.7, -1.44 + w], [-1.14, -1.28 + w], [-1.3, -0.84 + w]], happy: [[0, -0.6], [-0.03, -1.0], [0.02 + w, -1.4], [-0.02 + w * 2, -1.78], [0.04 + w * 3, -2.05]], sad: [[-0.12, -0.6], [-0.42, -1.08], [-0.92, -1.2], [-1.3, -0.82], [-1.4, -0.2 + w], [-1.36, 0.4 + w]], angry: [[-0.1, -0.6], [-0.5, -1.02], [-0.98, -1.12 + w], [-1.46, -1.36 - w], [-1.82, -1.62]] }[mo] || [];
  if (!z.length) return;
  c.save(); c.translate(x, y); c.scale(dir, 1);
  const li = mo === "angry";
  schlauch(c, z.map(([a, b]) => [a * r, b * r]), { w: u => r * (mo === "sad" ? mix(0.46, 0.22, smooth(u * 1.3)) : mix(0.56, 0.23, smooth(u * 1.15))), m: "ringel", n: 7, a: li ? "#f07fa3" : "#ec4a82", b: li ? "#ffdbe4" : "#fff1ea", spitze: BLAU, sp: 0.22, bund: null, lw: lw * 0.8, rand: lw * 1.3, licht: 1, naht: r > 40 });
  if (li) { c.beginPath(); for (const [a, b, d, e] of [[-0.62, -1.42, -0.7, -1.72], [-0.92, -1.42, -1.12, -1.74], [-0.9, -0.78, -1.14, -0.58], [-1.3, -1.05, -1.5, -0.88]]) { c.moveTo(a * r, b * r); c.quadraticCurveTo((a + d) / 2 * r + r * 0.09, (b + e) / 2 * r, d * r, e * r); } strich(c, lw * 1.7, INK); strich(c, lw * 0.8, "#ff9dba"); }
  c.restore();
}
const schuhPfad = c => { c.beginPath(); c.moveTo(-0.98, 0.7); c.quadraticCurveTo(-1.18, 0.3, -1.0, -0.5); c.lineTo(0.02, -0.5); c.quadraticCurveTo(0.35, -0.12, 0.78, -0.3); c.quadraticCurveTo(0.95, -0.38, 1.12, -0.36); c.quadraticCurveTo(1.26, 0.2, 1.16, 0.68); c.closePath(); };
const zeh = c => { c.beginPath(); c.moveTo(1.0, 0.62); c.lineTo(1.12, -0.2); c.bezierCurveTo(1.12, -0.86, 2.02, -0.82, 1.98, -0.14); c.bezierCurveTo(1.96, 0.3, 1.9, 0.62, 1.5, 0.66); c.closePath(); };
const sohle = c => { c.beginPath(); c.moveTo(-1.06, 0.62); c.quadraticCurveTo(0.2, 0.74, 1.3, 0.64); c.quadraticCurveTo(1.7, 0.6, 1.93, 0.42); c.quadraticCurveTo(1.94, 0.72, 1.55, 0.82); c.quadraticCurveTo(0.2, 0.92, -0.95, 0.85); c.quadraticCurveTo(-1.16, 0.8, -1.06, 0.62); c.closePath(); };
const ellBox = (w, h) => q => { q.moveTo(-w / 2 + h * 0.4, -h / 2); q.quadraticCurveTo(0, -h * 0.36, w / 2 - h * 0.4, -h / 2); q.bezierCurveTo(w / 2 + h * 0.18, -h / 2, w / 2 + h * 0.18, h / 2, w / 2 - h * 0.4, h / 2); q.quadraticCurveTo(0, h * 0.74, -w / 2 + h * 0.4, h / 2); q.bezierCurveTo(-w / 2 - h * 0.18, h / 2, -w / 2 - h * 0.18, -h / 2, -w / 2 + h * 0.4, -h / 2); q.closePath(); };
const tropfen = w => { w.moveTo(0, -11); w.quadraticCurveTo(9, 3, 0, 7); w.quadraticCurveTo(-9, 3, 0, -11); };
const herzchen = (c, x, y, s) => at(c, x, y, 0, s / 10, () => shape(c, q => { q.moveTo(0, 9); q.bezierCurveTo(-17, -4, -8, -15, 0, -5); q.bezierCurveTo(8, -15, 17, -4, 0, 9); q.closePath(); }, "#ff5a5f", INK, 40 / s));
/** Tränen als zwei kräftige Bögen aus den Augen, am Ende platschende Tropfen; das Gesicht bleibt frei */
function traenen(c, r, t, k, dir) {
  c.save(); c.lineCap = "round";
  for (const f of [-1, 1]) {
    const x0 = dir * r * 0.14 + f * r * 0.58, y0 = -r * 0.1, x1 = f * r * (1.0 + 0.62 * k), y1 = r * 0.62, weg = () => { c.beginPath(); c.moveTo(x0, y0); c.bezierCurveTo(x0 + f * r * 0.35, -r * 0.95, x1 - f * r * 0.05, -r * 0.75, x1, y1); };
    weg(); strich(c, r * 0.36, INK); weg(); strich(c, r * 0.23, "#6cc8ff"); c.setLineDash([r * 0.22, r * 0.3]); c.lineDashOffset = -t * r * 9; weg(); strich(c, r * 0.08, "#fff"); c.setLineDash([]);
    for (let i = 0; i < 3; i++) { const q = (t * 2.2 + i / 3) % 1; at(c, x1 + (i - 1) * r * 0.3 * (0.6 + q), y1 - Math.sin(q * Math.PI) * r * 0.3 + r * 0.1, (i - 1) * 0.7, r / 46, () => shape(c, tropfen, "#9fdcff", INK, 3)); }
  }
  c.restore();
}
/** Zwei Socken als Herz, etwa 330 hoch, Spitze bei 0,0: oben die weißen Bündchen, außen die Schäfte mit Gesicht, unten überkreuzen sich die runden Zehen */
function herz(c, t) {
  const L = [[-68, -326], [-106, -282], [-134, -232], [-126, -176], [-82, -116], [-38, -62], [8, -6]], opt = { ...PAAR, n: 13, lw: 6, licht: 1, rand: 6, sp: 0.17, bu: 0.115, w: u => 50 - 10 * smooth((u - 0.55) / 0.35), ferse: { u: 0.5, b: 0.09, dick: 0.14, col: KOENIG, s: 1 } };
  for (const s of [-1, 1]) { c.save(); c.scale(s, 1); schlauch(c, L, opt); c.restore(); }
  // sie halten sich in der Mitte an den Händen
  for (const s of [-1, 1]) { const arm = q => { q.moveTo(s * 92, -190); q.quadraticCurveTo(s * 52, -158, s * 12, -182); }; c.beginPath(); arm(c); strich(c, 30, INK); strich(c, 18, PAAR.a); shape(c, ell(s * 11, -183, 16, 15), KOENIG, INK, 5); }
  herzchen(c, 0, -356 + Math.sin(t * 6) * 5, 34);
  // Gesichter wie bei den stehenden Socken, direkt auf dem Stoff
  for (const s of [-1, 1]) at(c, s * 126, -232, s * 0.2, 1, () => {
    for (const e of [-1, 1]) { c.beginPath(); c.arc(e * 19, -4, 12, Math.PI * 1.08, Math.PI * 1.92); strich(c, 7, INK); }
    shape(c, q => { q.moveTo(-17, 9); q.quadraticCurveTo(1, 40, 19, 9); q.closePath(); }, "#8a1c45", INK, 5.5);
    at(c, s * 36, 8 + ((t * 30) % 14), 0, 1.25, () => shape(c, tropfen, "#9fdcff", INK, 3));
  });
}
function strauss(c, x, y, s) { at(c, x, y, -0.25, s, () => { c.beginPath(); for (const a of [-14, 0, 14]) { c.moveTo(0, 22); c.lineTo(a, -14); } strich(c, 8, INK); strich(c, 4, "#5fb86a"); for (const [a, b, col] of [[-19, -20, HIM], [0, -33, GELB], [19, -20, BLAU], [0, -13, "#ff9dba"]]) { for (let i = 0; i < 5; i++) { const w = i / 5 * TAU; shape(c, ell(a + Math.cos(w) * 8, b + Math.sin(w) * 8, 6.5), col, INK, 2.4); } shape(c, ell(a, b, 5), "#fff6c8", INK, 2); } shape(c, poly([[-17, 6], [17, 6], [6, 36], [-6, 36]]), WEI, INK, 3.5); }); }
/** Socke am Fallschirm aus einem Taschentuch */
function fallschirm(c, m, col) {
  c.beginPath(); for (const x of [-74, -26, 26, 74]) { c.moveTo(x, -72); c.lineTo(x * 0.12, 0); } strich(c, 3, INK);
  const p = q => { q.moveTo(-82, -70); q.bezierCurveTo(-76, -152, 76, -152, 82, -70); q.quadraticCurveTo(54, -88, 27, -72); q.quadraticCurveTo(0, -88, -27, -72); q.quadraticCurveTo(-54, -88, -82, -70); q.closePath(); };
  shape(c, p, "#fffdf8", INK, 5); inside(c, p, () => { c.beginPath(); for (let i = -5; i < 6; i++) { c.moveTo(i * 26, -160); c.lineTo(i * 26, -60); } for (const y of [-132, -108, -84]) { c.moveTo(-90, y); c.quadraticCurveTo(0, y - 16, 90, y); } c.save(); c.globalAlpha = 0.5; strich(c, 7, col); c.restore(); c.fillStyle = "rgba(110,20,95,.16)"; c.fillRect(34, -160, 60, 100); });
  kerl(c, 0, 92, 100, { ...m, mood: "happy", haende: [[-20, -98], [20, -98]], lw: 4 });
}
/** gefaltetes Handtuch, y = Mitte */
function tuch(c, x, y, b, hh, col, dk, st) {
  const p = box(x - b, y - hh / 2, 2 * b, hh, [22, 10, 10, 22]); shape(c, p, col, INK, 6);
  inside(c, p, () => { c.fillStyle = dk; c.fillRect(x - b, y + hh * 0.12, 2 * b, hh); c.fillStyle = st; for (const a of [-0.66, -0.6, 0.72, 0.78]) c.fillRect(x + a * b, y - hh, 12, 2 * hh); c.beginPath(); c.moveTo(x - b * 0.97, y + 2); c.lineTo(x + b, y + 2); strich(c, 4, INK); c.beginPath(); c.moveTo(x - b * 0.88, y - hh * 0.3); c.lineTo(x + b * 0.9, y - hh * 0.3); strich(c, 5, "rgba(255,255,255,.65)"); });
}
