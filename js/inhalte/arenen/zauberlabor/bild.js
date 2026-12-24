// Zauberlabor: Der Zauberer hat seinen eigenen Größentrank probiert und ist jetzt ein Frosch. Seine Größe ist die Regel: Frosch
// riesig = die Kessel machen den Ball groß, Frosch winzig = klein. Über Gold steigen Bälle auf, die wachsen, über Türkis schrumpfen
// sie; das Schild am Kessel zeigt dasselbe. Vor dem Wechsel hickst der Frosch dreimal, das Schild verschwindet, eine Dampfwolke
// trägt das neue, und er spuckt den neuen Trank in beide Kessel. Beim Tor drückt ihn das Banner platt, danach bläst er die
// Schallblasen in der Farbe des Schützen auf. Alles richtet sich nach dem Zustand der Kessel (o.z) und des Balls (s.z).
import { G, INK, TAU, W, blit, box, clamp, ell, eo, glow, inside, layer, lin, linX, mittig, poly, rng, shape, smooth, starPath } from "../../zeichnen.js";

const FT = 330, M = 760;                              // der Raum ist um M gebaut und wird auf die Feldmitte geschoben
const L2 = "#2a1440", LF = "#33195c";                 // Konturen: hinter dem Feld weicher, am Frosch violett, damit der Ball davor heraussticht
const GOLD = { id: "g", hell: "#fff4a6", col: "#ffcb2b", tief: "#d97a0c", rgb: "255,206,60" };
const TUERKIS = { id: "k", hell: "#efffff", col: "#8ff2e4", tief: "#128f96", rgb: "150,250,236" };
const TEAM = [["#ff8a3c", "255,208,160", "#c94a12"], ["#35cdf0", "198,246,255", "#0f7fae"]];
const HOLZ = "#b3603f", HELL = "#e39a5c", MESSING = "#f0b04c", BUECHER = ["#e0566e", "#3f8fb0", "#f0a63c", "#8a5ad0"];
const KESSEL = "zauberlabor-kessel", TAKT = 8, WARN = 2, HICKS = WARN / 3, WURF = 1.3, FLUG = 0.42, DAUER = 5, ZEIGE = 0.5;   // Zeiten aus mechanik.js; der neue Trank fliegt ab WURF

const ebene = (key, r, malen) => layer("zauberlabor-" + key, ...r, malen);
/** Vorgezeichnetes um x, y in Größe k (quer) und ky (hoch) */
function stempel(c, l, x, y, k = 1, ky = k) { c.save(); c.translate(x, y); c.scale(k, ky); blit(c, l); c.restore(); }
function stern(c, x, y, r, a, col, line) { starPath(c, x, y, r, a); if (line) { c.lineWidth = 4; c.strokeStyle = line; c.stroke(); } c.fillStyle = col; c.fill(); }
const feder = x => (x <= 0 ? 0 : 1 - Math.exp(-5.2 * x) * Math.cos(8.5 * x));
// „Weniger Bewegung“: gleich die Endhaltung
const sanft = (x, dauer) => (S.calm ? +(x > 0) : Math.min(1.12, feder(x / dauer))), vorbei = g => (S.calm ? +(g < ENDE) : 1 - smooth((g - ENDE) / 0.4));

// ---------- Lage des laufenden Bilds ----------
let S = { t: 0, g: 9, calm: true, fein: false, eng: 0, oben: -70, b: null, z: null, tr: null, obs: [], i: 0 };
/** Trank eines Kessels: jetzt und dann, ph Sekunden seit dem Wechsel, wt Sekunden seit Beginn der Ankündigung, hk 0 bis 1 im Hickser */
function trank(z, el) {
  const gross = !z || z.k > 0, bis = z?.bis ?? TAKT, wt = WARN - bis, warn = wt >= 0;
  return { gross, warn, wt, bis, ph: el < TAKT ? 9 : TAKT - bis, hk: warn && !S.calm && S.g > RUHE ? Math.sin(clamp((wt % HICKS) / 0.42, 0, 1) * Math.PI) : 0, jetzt: gross ? GOLD : TUERKIS, dann: gross ? TUERKIS : GOLD };
}
function neueLage(s, dx) {
  const obs = (s.st?.obs || []).flatMap((o, i) => { const q = s.view?.obsP?.[i]; return o.t === KESSEL ? [{ ...o, x: o.x - dx, z: q?.z || o.z }] : []; }), b = s.view?.b;
  S = { t: s.t, g: s.goalT, i: s.goalI, calm: s.calm, fein: s.fein && !s.calm, oben: s.oben ?? s.y0 + 70, z: s.z, obs, b: b ? { ...b, x: b.x - dx } : { x: M - 200, y: 420, r: 24, vx: 0, vy: 0 } };
  S.eng = clamp((S.oben + 50) / 130, 0, 1); S.tr = trank(obs[0]?.z, s.el ?? 0);   // eng: Am Handy sitzt der Frosch tiefer, damit ihn die Anzeige nicht verdeckt
}

// ---------- Kleinteile ----------
function fussball(b, x, y, R, feld, fleck, lw) {
  const f = (X, Y, q, a) => { b.beginPath(); for (let i = 0; i < 5; i++) b.lineTo(X + Math.cos(a + i * TAU / 5) * q, Y + Math.sin(a + i * TAU / 5) * q); b.fill(); };
  shape(b, ell(x, y, R), feld, INK, lw);
  inside(b, ell(x, y, R), () => {
    b.fillStyle = b.strokeStyle = fleck; b.lineWidth = R / 9; f(x, y, R * 0.4, -Math.PI / 2);
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5, X = Math.cos(a) * R, Y = Math.sin(a) * R; f(x + X, y + Y, R * 0.36, a + Math.PI); b.beginPath(); b.moveTo(x + X * 0.3, y + Y * 0.3); b.lineTo(x + X * 0.8, y + Y * 0.8); b.stroke(); }
  });
}
/** Schild in Trankfarbe: vorher, Pfeil, nachher. Gold: kleiner Ball wird groß, Türkis: großer Ball wird klein */
const schild = tr => ebene("schild" + tr.id, [-70, -44, 70, 44], b => {
  shape(b, box(-62, -30, 124, 60, 22), tr.col, INK, 6); b.fillStyle = tr.hell; b.beginPath(); b.roundRect(-50, -25, 100, 9, 5); b.fill();
  const g = tr === GOLD, x = g ? -17 : 17; fussball(b, g ? -40 : -27, 0, g ? 11 : 29, "#fffdf2", INK, 5); fussball(b, g ? 26 : 43, 0, g ? 34 : 10, "#fffdf2", g ? "#b3560a" : INK, g ? 6 : 5);
  shape(b, poly([[x - 7, -11], [x + 7, 0], [x - 7, 11]]), INK, INK, 4);
});
const trankball = tr => ebene("trankball" + tr.id, [-40, -40, 40, 40], b => { fussball(b, 0, 0, 32, tr.col, tr.tief, 6); b.fillStyle = "#fff"; b.beginPath(); b.ellipse(-13, -15, 8, 5, -0.7, 0, TAU); b.fill(); });
const blase = tr => ebene("blase" + tr.id, [-34, -34, 34, 34], b => { shape(b, ell(0, 0, 30), tr.col, INK, 5); b.fillStyle = tr.hell; b.beginPath(); b.ellipse(-10, -11, 9, 6, -0.7, 0, TAU); b.fill(); b.strokeStyle = tr.tief; b.lineWidth = 4; b.beginPath(); b.arc(0, 0, 22, 0.2, 1.4); b.stroke(); });

// ---------- Raum ----------
const FY = 80, FR = 242;                              // Mitte und Radius des runden Fensters
function wand(b, R) {
  const w = R.x1 - R.x0, r = rng(12); b.fillStyle = lin(b, R.y0, FT, [[0, "#191448"], [0.45, "#33276c"], [1, "#573a80"]]); b.fillRect(R.x0, R.y0, w, FT - R.y0);
  for (let y = -300, i = 0; y < 200; y += 62, i++) for (let x = M - 1580 + (i % 2) * 60; x < R.x1; x += 122) { const q = r(); if (q > 0.6) { b.fillStyle = q > 0.82 ? "rgba(190,150,255,.11)" : "rgba(20,8,60,.17)"; b.beginPath(); b.roundRect(x + 4, y + 4, 114, 54, 14); b.fill(); } }
  for (const [x, y] of [[M - 636, -200], [M + 676, -64]]) { glow(b, x, y, 400, "255,140,70", 0.75); glow(b, x, y, 170, "255,205,120", 0.6); }   // Kerzenschein
  b.fillStyle = lin(b, 206, FT, [[0, "#8a4a58"], [1, "#5a2c52"]]); b.fillRect(R.x0, 206, w, FT - 206);
  b.fillStyle = "rgba(42,20,64,.34)"; for (let x = M - 1560; x < R.x1; x += 78) b.fillRect(x, 218, 5, FT - 218);
  for (const [y, h, col] of [[197, 21, L2], [200, 14, "#c97f5c"], [201, 4, "#e8b890"]]) { b.fillStyle = col; b.fillRect(R.x0, y, w, h); }
}
function fenster(b) {
  glow(b, M, FY, 470, "140,190,255", 0.5); shape(b, ell(M, FY, FR + 36), linX(b, M - FR, M + FR, [[0, "#c4764a"], [0.5, "#f0b068"], [1, "#b9683f"]]), L2, 7);
  b.strokeStyle = "rgba(90,34,40,.45)"; b.lineWidth = 4; for (let i = 0; i < 16; i++) { const a = (i + 0.5) / 16 * TAU, x = Math.cos(a), y = Math.sin(a); b.beginPath(); b.moveTo(M + x * FR, FY + y * FR); b.lineTo(M + x * (FR + 34), FY + y * (FR + 34)); b.stroke(); }
  inside(b, ell(M, FY, FR), () => {
    b.fillStyle = lin(b, FY - FR, FY + FR, [[0, "#132a6b"], [0.5, "#2f68b0"], [1, "#7cc4cc"]]); b.fillRect(M - FR, FY - FR, FR * 2, FR * 2);
    const mx = M - 128, my = FY - 66, punkte = (col, l) => { b.fillStyle = col; for (const [x, y, rx, ry = rx] of l) { b.beginPath(); b.ellipse(x, y, rx, ry, 0, 0, TAU); b.fill(); } };
    glow(b, mx, my, 250, "255,226,150", 0.7); punkte("#ffe3a0", [[mx, my, 80]]); punkte("rgba(226,160,90,.34)", [[mx - 32, my - 30, 17], [mx + 34, my + 8, 20], [mx - 14, my + 38, 12], [mx + 26, my - 46, 8]]);
    punkte("rgba(255,240,220,.2)", [[M - 150, FY + 40, 90, 11], [M + 130, FY + 70, 110, 11]]); punkte("#3a74a4", [[M - 150, FY + 330, 190]]); punkte("#2d5f97", [[M + 190, FY + 350, 200]]);
    b.save(); b.translate(M + 158, FY + 170); b.rotate(0.09); b.fillStyle = "#1a2a63"; b.fillRect(-27, -196, 54, 260); b.fillRect(-37, -206, 74, 18); b.fillRect(24, -112, 30, 40); b.beginPath(); poly([[-46, -204], [10, -318], [46, -204]])(b); poly([[20, -110], [40, -152], [60, -110]])(b); b.fill();
    for (const [x, y] of [[-8, -168], [8, -104]]) { glow(b, x, y, 40, "255,200,90", 0.55); b.fillStyle = "#ffd25e"; b.beginPath(); b.roundRect(x - 9, y - 14, 18, 28, 9); b.fill(); } b.restore();
  });
  shape(b, ell(M, FY, FR), null, L2, 7); b.strokeStyle = "rgba(255,240,200,.6)"; b.lineWidth = 5; b.beginPath(); b.arc(M, FY, FR + 27, Math.PI * 1.1, Math.PI * 1.45); b.stroke();
}
/** Der Zauberer, wie er vorher aussah. Wird der Frosch riesig, staunt er aus dem Rahmen */
const portraet = staunt => b => {
  const h = staunt ? -8 : 0; b.rotate(-0.05); b.scale(1.28, 1.28); shape(b, box(-54, -68, 108, 132, 8), MESSING, L2, 5);
  inside(b, box(-41, -55, 82, 106, 4), () => {
    b.fillStyle = "#7fb6c4"; b.fillRect(-50, -60, 100, 120); shape(b, q => { q.moveTo(-40, 60); q.quadraticCurveTo(-34, 22, 0, 22); q.quadraticCurveTo(34, 22, 40, 60); }, "#4a63e6", L2, 3.5); shape(b, ell(0, 4, 21, 23), "#f2c29c", L2, 3.5);
    shape(b, poly([[-22, 8], [22, 8], [13, 36], [0, 47], [-13, 36]]), "#efe7fb", L2, 3.5); if (staunt) shape(b, ell(0, 25, 6, 8), "#7c2148", L2, 3); shape(b, ell(0, 11, 7, 6), "#ffb08e", L2, 3);
    for (const d of [-1, 1]) { if (staunt) shape(b, ell(d * 10, -2, 8.5), "#fff", L2, 3); b.fillStyle = L2; b.beginPath(); b.arc(d * 9 + (staunt ? 3 : 0), staunt ? 0 : 1, 3.2, 0, TAU); b.fill(); }
    shape(b, poly([[-19, -11 + h], [4, -50 + h], [19, -11 + h]]), "#4a63e6", L2, 3.5); shape(b, ell(0, -11 + h, 29, 6), "#3246c0", L2, 3.5);
  });
  shape(b, box(-41, -55, 82, 106, 4), null, L2, 4);
};
/** Rezept gegenüber: Goldtrank und Frosch, passt nicht aufs Blatt */
function rezept(b) {
  b.save(); b.translate(M + 366, 20); b.rotate(0.05); shape(b, poly([[-66, -96], [68, -92], [64, 88], [18, 80], [-16, 90], [-68, 84]]), "#f6e2b8", L2, 5); shape(b, ell(0, -90, 8), "#e0567a", L2, 3.5);
  shape(b, box(-26, -62, 52, 32, [4, 4, 16, 16]), "#5583cc", L2, 4); shape(b, ell(0, -62, 26, 8), GOLD.col, L2, 4); shape(b, poly([[-8, -20], [8, -20], [8, -8], [19, -8], [0, 10], [-19, -8], [-8, -8]]), "#e0567a", L2, 3.5);
  shape(b, ell(0, 62, 74, 30), "#8fd84c", L2, 5); for (const d of [-1, 1]) { shape(b, ell(d * 36, 34, 19), "#8fd84c", L2, 5); shape(b, ell(d * 36, 34, 11), "#ffc845", L2, 3); b.fillStyle = L2; b.beginPath(); b.arc(d * 36, 35, 6, 0, TAU); b.fill(); }
  b.lineWidth = 5; b.strokeStyle = L2; b.beginPath(); b.moveTo(-40, 62); b.quadraticCurveTo(0, 82, 40, 62); b.stroke(); b.restore();
}
function boden(b, R, feld) {
  const w = R.x1 - R.x0, at = (x, y) => M + (x - M) * (1 - 0.18 * (G - y) / (G - FT)); feld.rasen("#b25a80");
  inside(b, box(R.x0, FT, w, R.y1 - FT, 0), () => {
    const ys = [306, 336, 372, 416, 470, 536, 614, 708, 820], e = 152;   // Rautenfliesen, fast ohne Fugen: Linien und Ballschatten bleiben klar
    for (let i = 1; i < ys.length - 1; i++) for (let k = -10; k < 11; k++) { const u = M + (k + (i % 2) * 0.5) * e; shape(b, poly([[at(u, ys[i - 1]), ys[i - 1]], [at(u + e / 2, ys[i]), ys[i]], [at(u, ys[i + 1]), ys[i + 1]], [at(u - e / 2, ys[i]), ys[i]]]), i % 2 ? "rgba(120,26,86,.13)" : null, "rgba(110,24,78,.09)", 2); }
    glow(b, M, 490, 700, "255,190,190", 0.16, 0.36);
    for (const [x, y, q, col] of [[-560, 520, 1, "84,214,214"], [620, 470, 0.8, "255,206,80"], [-120, 392, 0.6, "84,214,214"], [330, 676, 0.9, "255,206,80"], [-260, 690, 0.8, "84,214,214"]]) { b.fillStyle = `rgba(${col},.5)`; b.beginPath(); for (const [dx, dy, rx] of [[0, 0, 26], [30, 6, 9], [-32, -5, 7], [16, -11, 6], [44, 1, 4]]) { b.moveTo(M + x + dx * q + rx * q, y + dy * q); b.ellipse(M + x + dx * q, y + dy * q, rx * q, rx * q * 0.42, 0, 0, TAU); } b.fill(); }
    b.fillStyle = lin(b, FT, FT + 70, [[0, "rgba(60,10,70,.5)"], [1, "rgba(60,10,70,0)"]]); b.fillRect(R.x0, FT, w, 70);
  });
  feld.linien("rgba(255,244,230,.92)"); for (const [y, h, col] of [[FT - 14, 5, "#e39a78"], [FT - 9, 10, "#4a2050"], [FT + 1, 4, L2]]) { b.fillStyle = col; b.fillRect(R.x0, y, w, h); }
  feld.vorn();
}
/** Mondfleck auf den Fliesen mit dem Schatten des Winzlings: So sah er einmal aus */
function mondfleck(b) {
  const fleck = ell(M, 470, 326, 88); shape(b, fleck, "rgba(196,222,255,.3)", null);
  inside(b, fleck, () => { b.fillStyle = "rgba(138,76,150,.6)"; b.beginPath(); for (const [x, y, rx, ry] of [[0, 402, 138, 44], [-66, 440, 40, 38], [66, 440, 40, 38], [0, 484, 104, 11]]) { b.moveTo(M + x + rx, y); b.ellipse(M + x, y, rx, ry, 0, 0, TAU); } poly([[M - 52, 482], [M + 52, 482], [M + 26, 552]])(b); b.fill(); });
}

// ---------- Regale, Kolben, Sanduhr ----------
const buch = (b, x, y, w, h, col, rot = 0) => { b.save(); b.translate(x, y); b.rotate(rot); shape(b, box(0, -h, w, h, 5), col, L2, 5); b.fillStyle = "rgba(255,226,150,.85)"; b.fillRect(4, -h + 14, w - 8, 6); b.fillRect(4, -24, w - 8, 6); b.restore(); };
const liegend = (b, x, y, w, h, col) => { shape(b, box(x, y - h, w, h, 5), col, L2, 5); b.fillStyle = "#fff0d0"; b.fillRect(x + w - 26, y - h + 6, 20, h - 12); b.fillStyle = "rgba(255,226,150,.85)"; b.fillRect(x + 22, y - h + 4, 8, h - 8); };
const kerze = (b, x, y, h) => { shape(b, box(x - 17, y - h, 34, h, 5), "#fbead0", L2, 5); shape(b, ell(x, y - 2, 30, 7), "#e8a33a", L2, 4); };
function kasten(b, h, boeden, inhalt) {
  shape(b, box(-134, -h, 268, h + 6, 10), HOLZ, L2, 7); b.fillStyle = "#4b2148"; b.fillRect(-112, -h + 20, 224, h - 30); inhalt();
  b.fillStyle = "rgba(52,18,72,.27)"; b.fillRect(-112, -h + 20, 224, h - 30); for (const y of boeden) shape(b, box(-124, y, 248, 16, 4), HELL, L2, 3.5); shape(b, box(-148, -h - 24, 296, 30, 8), HELL, L2, 6);
}
const REGAL = {
  // hohes Regal: Bücher und Kristallkugel, Sternenglas, Pilztopf
  "-1": b => {
    kasten(b, 450, [-304, -160, -10], () => {
      buch(b, -104, -304, 38, 100, BUECHER[0]); buch(b, -64, -304, 32, 84, BUECHER[1]); buch(b, -22, -306, 32, 96, BUECHER[2], 0.16); shape(b, poly([[34, -304], [96, -304], [84, -326], [46, -326]]), "#e8a33a", L2, 3.5); shape(b, ell(65, -358, 36), "#9fd0ff", L2, 3.5); stern(b, 72, -350, 15, 0.3, "#fff6c8");
      glow(b, -34, -218, 100, "255,220,110", 0.75); shape(b, box(-84, -278, 100, 118, 24), "rgba(180,226,255,.45)", L2, 3.5); for (const [x, y, q] of [[-56, -200, 15], [-20, -222, 12], [-44, -240, 9], [-8, -188, 9]]) stern(b, x, y, q, q, "#fff0a0"); shape(b, box(-76, -292, 84, 20, 6), "#e8a33a", L2, 3.5);
      liegend(b, 26, -160, 82, 28, "#6d9c4c");
      shape(b, box(-64, -66, 26, 34, 6), "#fff0d8", L2, 3.5); shape(b, q => { q.moveTo(-108, -62); q.bezierCurveTo(-104, -132, 4, -132, 8, -62); q.closePath(); }, "#ff6a5a", L2, 3.5); b.fillStyle = "#fff4e0"; for (const [x, y, q] of [[-74, -90, 9], [-44, -104, 7], [-22, -80, 8]]) { b.beginPath(); b.arc(x, y, q, 0, TAU); b.fill(); }
      shape(b, poly([[-94, -38], [-8, -38], [-20, -10], [-82, -10]]), "#e8a33a", L2, 3.5); buch(b, 24, -10, 38, 116, "#6d9c4c"); buch(b, 64, -10, 34, 94, BUECHER[2]);
    }); kerze(b, -64, -474, 70);
  },
  // niedriger Schrank: Drachenei, Bücher und Flasche, obenauf das Fernrohr
  1: b => {
    kasten(b, 308, [-160, -10], () => {
      buch(b, 54, -160, 40, 106, BUECHER[1]); buch(b, 22, -160, 30, 88, BUECHER[0]); liegend(b, 18, -10, 84, 32, BUECHER[0]);
      shape(b, ell(-48, -212, 40, 54), "#c9a4ff", L2, 5); b.fillStyle = "#8d63d6"; for (const [x, y, r] of [[-70, -196, 8], [-30, -184, 10], [-26, -238, 6]]) { b.beginPath(); b.arc(x, y, r, 0, TAU); b.fill(); }
      shape(b, poly([[-54, -106], [-32, -106], [-32, -76], [0, -12], [-86, -12], [-54, -76]]), "#a4d85a", L2, 3.5);
    });
    for (const [lw, col] of [[15, L2], [7, "#c97f5c"]]) { b.lineWidth = lw; b.strokeStyle = col; b.beginPath(); for (const x of [-32, 4, 40]) { b.moveTo(4, -374); b.lineTo(x, -336); } b.stroke(); }
    b.save(); b.translate(4, -386); b.rotate(0.3); b.scale(0.86, 0.86); shape(b, box(-128, -30, 120, 60, 8), "#e8a33a", L2, 6); shape(b, box(-14, -22, 78, 44, 6), "#ffcf6a", L2, 6); shape(b, box(60, -14, 40, 28, 5), "#e8a33a", L2, 6); shape(b, box(-142, -37, 24, 74, 6), HOLZ, L2, 6); b.restore(); kerze(b, 104, -332, 58);
  },
};
const REGALORT = d => [M + d * 602, FT - 6, d * 0.03];
function kerzenflammen(c) {
  for (const [d, fx, fy] of [[-1, -64, -548], [1, 104, -394]]) {
    const [x, y, a] = REGALORT(d), f = S.calm ? 0 : Math.sin(S.t * 5 + d) * 3; c.save(); c.translate(x, y); c.rotate(a);
    shape(c, p => { p.moveTo(fx + f, fy - 32); p.quadraticCurveTo(fx + 17, fy - 4, fx, fy + 6); p.quadraticCurveTo(fx - 17, fy - 4, fx + f, fy - 32); }, "#ffd35e", "#d9702a", 4); c.restore();
  }
}
const rand = () => Math.min(790, W / 2 - 96);          // Abstand von Kolben und Sanduhr zur Feldmitte
/** Kolben links: Farbe = Trank jetzt, Füllstand = wie lange noch */
const glas = q => { q.moveTo(-20, -262); q.lineTo(-20, -206); q.bezierCurveTo(-106, -178, -98, -62, 0, -62); q.bezierCurveTo(98, -62, 106, -178, 20, -206); q.lineTo(20, -262); q.closePath(); };
function kolben(c) {
  const { tr, t } = S, oben = -70 - 116 * (tr.ph < 0.5 ? eo(tr.ph / 0.5) : tr.bis / TAKT); c.save(); c.translate(M - rand(), FT + 2);
  blit(c, ebene("kolben" + tr.jetzt.id, [-120, -270, 120, 10], b => { glow(b, 0, -130, 118, tr.jetzt.rgb, 0.7); shape(b, box(-90, -24, 180, 28, 6), HOLZ, L2, 5); for (const [lw, col] of [[13, L2], [6, MESSING]]) { b.strokeStyle = col; b.lineWidth = lw; b.beginPath(); for (const d of [-1, 1]) { b.moveTo(d * 34, -82); b.lineTo(d * 58, -26); } b.stroke(); } b.fillStyle = "rgba(60,30,90,.55)"; b.beginPath(); glas(b); b.fill(); }));
  inside(c, glas, () => {
    const w = S.calm ? 0 : Math.sin(t * 3) * 14; c.fillStyle = tr.jetzt.col; c.beginPath(); c.moveTo(-100, -50); c.lineTo(-100, oben); c.bezierCurveTo(-34, oben - w, 34, oben + w, 100, oben); c.lineTo(100, -50); c.fill();
    if (S.fein) { const n = tr.gross ? 3 : 7; c.fillStyle = tr.jetzt.hell; c.beginPath(); for (let i = 0; i < n; i++) { const q = (t * (tr.gross ? 0.4 : 0.8) + i / n) % 1, x = Math.sin(i * 2.3) * 52, y = -66 + q * (oben + 66), r = tr.gross ? 11 + (i % 2) * 5 : 3.2; c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } c.fill(); }
  });
  blit(c, ebene("glas", [-110, -290, 110, -50], b => { shape(b, glas, null, L2, 6); b.fillStyle = "rgba(255,255,255,.6)"; b.beginPath(); b.ellipse(-50, -152, 8, 24, 0.45, 0, TAU); b.fill(); shape(b, box(-28, -274, 56, 16, 6), MESSING, L2, 5); })); c.restore();
}
/** Sanduhr rechts: Zeit bis zum nächsten Trank, dreht sich beim Wechsel */
const uhr = q => { q.moveTo(-50, -82); q.bezierCurveTo(-50, -26, -9, -14, -7, 0); q.bezierCurveTo(-9, 14, -50, 26, -50, 82); q.lineTo(50, 82); q.bezierCurveTo(50, 26, 9, 14, 7, 0); q.bezierCurveTo(9, -14, 50, -26, 50, -82); q.closePath(); };
function sanduhr(c) {
  const u = 1 - S.tr.bis / TAKT; c.save(); c.translate(M + rand(), FT - 124); shape(c, box(-66, 94, 132, 34, 6), HOLZ, L2, 5); if (S.tr.ph < 0.6 && !S.calm) c.rotate((eo(S.tr.ph / 0.6) - 1) * Math.PI);
  shape(c, uhr, "#4f3a78", null); inside(c, uhr, () => { c.fillStyle = S.tr.jetzt.col; c.fillRect(-54, -74 + u * 70, 108, 74 - u * 70); c.beginPath(); c.moveTo(-64, 84); c.lineTo(-64, 82 - u * 24); c.quadraticCurveTo(0, 82 - u * 90, 64, 82 - u * 24); c.lineTo(64, 84); c.fill(); c.fillRect(-2.5, 0, 5, 82); });
  blit(c, ebene("uhr", [-76, -108, 76, 108], b => { shape(b, uhr, null, L2, 6); for (const d of [-1, 1]) { shape(b, box(d * 59 - 5, -82, 10, 164, 3), MESSING, L2, 4); shape(b, box(-68, d * 90 - 9, 136, 18, 6), MESSING, L2, 5); } b.fillStyle = "rgba(255,255,255,.4)"; b.fillRect(-36, -76, 9, 34); b.fillRect(-36, 48, 9, 28); })); c.restore();
}

// ---------- Der Zauberer als Frosch ----------
const LANDET = 1.6, ENDE = 2.9, RUHE = 3.3;           // So lange liegt das Banner des Tors im Bild, so lange jubelt er (in der Wiederholung), dann ist es vorbei
const kopf = q => { q.moveTo(-412, 6); q.bezierCurveTo(-496, -76, -492, -196, -346, -236); q.arc(-240, -268, 102, Math.PI * 0.9, Math.PI * 1.95); q.quadraticCurveTo(0, -240, 140, -286); q.arc(240, -268, 102, Math.PI * 1.05, Math.PI * 2.1); q.bezierCurveTo(492, -196, 496, -76, 412, 6); q.closePath(); };
const koerper = lw => b => {
  for (const d of [-1, 1]) { const p = ell(d * 446, -96, 136, 108, d * -0.25); shape(b, p, lin(b, -210, 10, [[0, "#93d84c"], [1, "#2f7d4a"]]), LF, lw); b.fillStyle = "rgba(38,104,60,.35)"; for (const [x, y, q] of [[486, -146, 22], [530, -96, 15], [452, -178, 12]]) { b.beginPath(); b.arc(d * x, y, q, 0, TAU); b.fill(); } }
  shape(b, kopf, lin(b, -370, 0, [[0, "#b4ec58"], [0.42, "#86d046"], [0.8, "#4fa64a"], [1, "#2f8048"]]), LF, lw);
  inside(b, kopf, () => {
    b.fillStyle = "#dceba0"; b.beginPath(); b.ellipse(0, 26, 356, 160, 0, 0, TAU); b.fill(); b.fillStyle = lin(b, -110, 6, [[0, "rgba(20,66,60,0)"], [1, "rgba(20,66,60,.5)"]]); b.fillRect(-500, -110, 1000, 120); glow(b, -60, -226, 320, "240,255,150", 0.5, 0.36);
    b.fillStyle = "rgba(48,122,62,.32)"; for (const [x, y, q] of [[-398, -184, 20], [-374, -216, 11], [400, -186, 22], [366, -220, 11], [-76, -240, 13], [66, -236, 16], [108, -254, 9]]) { b.beginPath(); b.ellipse(x, y, q * 1.25, q, 0, 0, TAU); b.fill(); }
    b.lineWidth = 34; b.strokeStyle = lin(b, -370, -130, [[0, "rgba(214,244,255,.95)"], [1, "rgba(214,244,255,0)"]]); b.beginPath(); kopf(b); b.stroke();   // Mondkante
    for (const d of [-1, 1]) { b.fillStyle = "rgba(255,122,110,.85)"; b.beginPath(); b.ellipse(d * 376, -112, 42, 24, 0, 0, TAU); b.fill(); }
    b.fillStyle = "rgba(74,44,140,.13)"; b.fillRect(-620, -400, 1240, 430);   // tritt hinter den Ball zurück
  });
};
/** Größe des Froschs: 0 winzig, 1 riesig. Jeder Hickser ändert sie schon ein Stück, beim Tor wird er immer riesig */
function groesse() {
  const { tr, g } = S, a = tr.gross ? 1 : 0, b = 1 - a, riese = g < RUHE ? sanft(g, 0.45) * vorbei(g) : 0; let u = b + (a - b) * (0.24 + 0.76 * sanft(tr.ph, 0.6));
  if (tr.warn) for (let i = 0; i < 3; i++) u += (b - a) * 0.08 * sanft(tr.wt - i * HICKS, 0.2);
  return clamp(u + (1.04 - u) * riese, -0.05, 1.12);
}
function buecher(c, u, flach) {
  const h = (1 - S.eng) * 112 * clamp(1 - u, 0, 1.04) + S.eng * 20;
  if (h >= 58) for (let i = 0; i < 4; i++) { const e = h / 4, y = FT + 12 - (i + 1) * e, w = 270 - i * 14, x = M - w / 2 + [0, 14, -10, 6][i]; shape(c, box(x, y, w, e, 6), BUECHER[i], INK, 5); c.fillStyle = "#fff0d6"; c.fillRect(x + (i % 2 ? 6 : w - 36), y + 5, 30, e - 10); }
  // unter dem Riesen biegen sie sich durch
  return h < 58 ? () => stempel(c, ebene("platt", [-250, -80, 250, 6], b => { for (let i = 0; i < 3; i++) { const y = -i * 14, w = 226 - i * 16, h2 = 24 + i * 6; for (const d of [-1, 1]) shape(b, p => { p.moveTo(d * (w - 60), y - h2 * 0.5 - 6); p.quadraticCurveTo(d * (w - 20), y - h2 * 0.7 - 10, d * w, y - h2 - 16); }, null, "#fff0d6", 9); shape(b, p => { p.moveTo(-w, y - h2); p.quadraticCurveTo(60 - w, y, 0, y); p.quadraticCurveTo(w - 60, y, w, y - h2); p.lineTo(w - 8, y - h2 - 14); p.quadraticCurveTo(w - 70, y - 15, 0, y - 15); p.quadraticCurveTo(70 - w, y - 15, 8 - w, y - h2 - 14); p.closePath(); }, BUECHER[i], INK, 4.5); } }), M, FT + 16 + 60 * S.eng, 0.55 + 0.4 * clamp(u, 0, 1), (1 - 0.6 * flach) * (1 - 0.3 * S.eng)) : null;
}
function frosch(c, u) {
  const { t, g, tr, b: ball, calm, eng } = S, hk = tr.hk, sitz = FT + 10 + 50 * eng, platz = Math.min(0.86, (sitz - S.oben - 10) / 372);   // platz: So hoch darf er werden, ohne unter die Anzeige zu geraten
  const druck = !S.calm && g < LANDET ? sanft(g, 0.4) * (1 - smooth((g - LANDET + 0.12) / 0.12)) : 0, jub = g > LANDET - 0.05 && g < RUHE ? sanft(g - LANDET + 0.05, 0.5) * vorbei(g) : 0, auf = Math.min(1, jub), flach = Math.min(1, druck);
  const kx = 0.29 + (0.63 - 0.08 * eng) * u + (0.14 - 0.08 * eng) * druck * u, ky = 0.29 + (platz - 0.29) * u + (Math.min(0.4, platz * 0.8) - platz) * druck * u, kk = clamp((0.62 - kx) / 0.33, 0, 1), klein = kk > 0, winz = kx < 0.42, lw = winz ? 14 : klein ? 11 : 7.5;
  const flug = S.z?.flug > 0, spuckt = tr.warn ? clamp(1 - Math.abs(tr.wt - WURF) / 0.32, 0, 1) ** 0.5 : 0, staunt = Math.max(flug ? 1 : 0, spuckt) * (1 - Math.max(auf, flach)), lacht = Math.max(auf, flach * 0.9), atem = calm ? 0 : Math.sin(t * 1.8) * 0.008 + (g < ENDE ? Math.sin(g * 9) * 0.012 : 0);
  const sx = kx * (1 + hk * 0.035 - atem), sy = ky * (1 - hk * 0.05 + atem * 2), hoch = (1 - eng) * 112 * clamp(1 - u, 0, 1.04) + 12 * eng * clamp(1 - u, 0, 1), sprung = !calm && g > LANDET && g < LANDET + 0.42 ? Math.sin((g - LANDET) / 0.42 * Math.PI) * 58 * (1 - eng) : 0;
  const y = sitz - hoch - hk * (10 + 12 * (1 - u)) * (1 - 0.6 * eng) - sprung, x = M, polster = buecher(c, u, flach), um = () => { c.save(); c.translate(x, y); c.scale(sx, sy); };
  um(); if (klein) stempel(c, ebene(winz ? "frosch-w" : "frosch-k", [-188, -124, 188, 8], b => { b.scale(1 / 3.2, 1 / 3.2); koerper(lw)(b); }), 0, 0, 3.2); else blit(c, ebene("frosch-g", [-600, -392, 600, 22], koerper(lw)));
  if (jub > 0.02) schallblasen(c, jub);
  c.lineCap = "round"; c.strokeStyle = LF;
  if (lacht > 0.1) { const p = q => { q.moveTo(-310, -180); q.quadraticCurveTo(0, -142, 310, -180); q.bezierCurveTo(270, -160 + 150 * lacht, -270, -160 + 150 * lacht, -310, -180); q.closePath(); }; shape(c, p, "#7c2148", LF, lw); inside(c, p, () => { c.fillStyle = "#ff7d92"; c.beginPath(); c.ellipse(0, -40, 170, 46, 0, 0, TAU); c.fill(); }); } else { c.lineWidth = lw * 1.1; c.beginPath(); c.moveTo(-330, -188); c.quadraticCurveTo(-312, -166, -290, -166); c.quadraticCurveTo(0, -106, 290, -166); c.quadraticCurveTo(312, -166, 330, -188); c.stroke(); }
  c.fillStyle = "#2c6a3c"; for (const d of [-1, 1]) { c.beginPath(); c.ellipse(d * 26, -202, klein ? 11 : 8, 6, d * 0.4, 0, TAU); c.fill(); } c.restore();
  polster?.(); um(); bart(c, lw, lacht, Math.max(staunt, hk * 0.7), winz); augen(c, x, y, sx, sy, { jub, kk, klein, winz, lw, flach, weit: Math.max(staunt, flach) }); c.restore();
  for (const d of [-1, 1]) stempel(c, ebene("hand" + (winz ? "k" : "g"), [-100, -120, 100, 40], hand(winz ? 13 : 9)), x + d * 316 * sx, sitz + 4 - hoch - hk * 6 - (jub > 0.3 && !calm ? Math.max(0, Math.sin(g * 9 + (d > 0 ? Math.PI : 0))) * 30 * jub : 0), kx * d, ky + 0.1 * flach);
  // Hut: wächst nicht mit. Am Handy rutscht er dem Riesen auf den Schenkel, sonst läge er unter der Anzeige
  const seite = smooth(eng * 2 - 1) * smooth(u / 0.7), q = calm ? 0 : clamp((g - LANDET) / 0.95, 0, 1), hx = x + seite * 400 * kx, hy = y - (236 + 176 * clamp(1 - u, 0, 1) + 70 * flach - seite * 58) * sy - Math.sin(q * Math.PI) * 150 * (1 - eng) - hk * 12, nah = clamp(1 - Math.hypot(ball.x - hx, ball.y - hy + 60) / 230, 0, 1) * (ball.x > hx ? -1 : 1), hs = 1 - eng * 0.42;
  c.save(); c.translate(hx, hy); c.rotate(-0.08 + seite * 0.42 + nah * 0.3 + (calm ? 0 : Math.sin(t * 1.3) * 0.02) + smooth(q) * TAU); c.scale(hs * (1 + 0.25 * flach), hs * (1 - 0.5 * flach)); blit(c, ebene("hut", [-110, -160, 110, 34], hut)); c.restore();
  if (spuckt || (tr.warn && tr.wt > WURF)) for (const o of S.obs) tropfen(c, o, (tr.wt - WURF) / (WARN - WURF), y - 120 * sy, tr.dann);
}
/** Schallblasen in der Farbe des Schützen */
function schallblasen(c, jub) {
  const [col, hell, tief] = TEAM[S.i ? 1 : 0], r = Math.max(0.01, jub * (1 + (S.calm ? 0 : Math.sin(S.g * 9) * 0.06))), l = ebene("schall" + S.i, [-250, -170, 170, 170], b => {
    const p = q => { q.moveTo(-236, -74); q.bezierCurveTo(-190, -66, -170, -92, -138, -82); q.arc(0, 0, 160, Math.PI + 0.54, Math.PI - 0.54); q.bezierCurveTo(-170, 92, -190, 70, -236, 80); q.closePath(); };
    shape(b, p, linX(b, -236, 160, [[0, "#7cc845"], [0.2, "#86c84a"], [0.44, col], [1, col]]), LF, 9);
    inside(b, p, () => { glow(b, 10, 10, 130, hell, 0.6); b.strokeStyle = tief; b.lineWidth = 26; b.globalAlpha = 0.45; b.beginPath(); b.arc(0, 0, 154, -0.6, 1.9); b.stroke(); b.globalAlpha = 1; });
    b.fillStyle = "#fff"; b.beginPath(); b.ellipse(-30, -108, 38, 13, -0.35, 0, TAU); b.fill();
  });
  for (const d of [-1, 1]) stempel(c, l, d * (302 + 230 * r), -150, d * r, r);
}
/** Kinnbart, staunendes Maul und Schnurrbart; o: wie weit das Maul offen steht */
function bart(c, lw, lacht, o, winz) {
  c.save(); c.transform(1 - 0.25 * lacht, 0, S.calm ? 0 : Math.sin(S.t * 1.5) * 0.05, 0.86 - 0.3 * lacht, 0, 6 - 24 * lacht + o * 16);
  blit(c, ebene("bart" + lw, [-186, -152, 186, 40], b => {
    shape(b, winz ? poly([[-120, -138], [-104, -52], [-56, 14], [0, -34], [56, 14], [104, -52], [120, -138]]) : q => { q.moveTo(-150, -138); q.quadraticCurveTo(-168, -84, -146, -30); q.quadraticCurveTo(-118, -46, -98, -44); q.quadraticCurveTo(-84, -2, -56, 14); q.quadraticCurveTo(-44, -14, -30, -20); q.quadraticCurveTo(-14, 10, 4, 26); q.quadraticCurveTo(18, 8, 34, -20); q.quadraticCurveTo(48, -14, 60, 14); q.quadraticCurveTo(88, -4, 98, -44); q.quadraticCurveTo(120, -46, 146, -30); q.quadraticCurveTo(168, -84, 150, -138); q.closePath(); }, lin(b, -140, 20, [[0, "#cdbcec"], [0.5, "#efe8fc"], [1, "#fbf8ff"]]), LF, lw * 0.85);
    if (winz) return; b.strokeStyle = "rgba(120,92,184,.6)"; b.lineWidth = lw * 0.75; b.beginPath(); for (const [x, y] of [[-84, -52], [-38, -34], [8, -8], [46, -34], [90, -56]]) { b.moveTo(x, -100); b.quadraticCurveTo(x + 9, y - 26, x * 0.96, y); } b.stroke();
  })); c.restore();
  if (o > 0.05) shape(c, ell(0, -112 + o * 10, 34 + 12 * o, 40 * o), "#7c2148", LF, lw);
  blit(c, ebene("schnurr" + lw, [-224, -204, 224, -96], b => { for (const d of [-1, 1]) shape(b, q => { q.moveTo(0, -170); q.quadraticCurveTo(d * 70, -200, d * 132, -164); q.quadraticCurveTo(d * 170, -146, d * 210, -172); q.quadraticCurveTo(d * 194, -108, d * 116, -112); q.quadraticCurveTo(d * 40, -112, 0, -150); q.closePath(); }, "#f6f1ff", LF, lw * 0.85); }), 0, 22 - 34 * lacht - o * 14);
}
/** Augen folgen dem Ball, weiten sich vor dem Wechsel und lachen beim Tor. Fliegt der Ball davor, kneift er das Auge zu */
function augen(c, x, y, sx, sy, { jub, kk, klein, winz, lw, flach, weit }) {
  const { b: ball, tr, t } = S, ex = clamp((ball.x - x) / 700, -1, 1), ey = clamp((ball.y - 180) / 380, -1, 1), R = 80 + 40 * kk, gross = tr.warn || weit > 0.2, lacht = jub > 0.5, gr = 1 + 0.3 * kk, blinzelt = !jub && weit < 0.9 && ((!S.calm && Math.sin(t * 0.9) > 0.985) || tr.hk > 0.75);
  for (const d of [-1, 1]) {
    const X = d * (240 + 34 * kk), Y = -270 - 8 * kk, zu = lacht || blinzelt || (!flach && Math.hypot(ball.x - x - X * sx, ball.y - y - Y * sy) < R * sx * 0.8 + ball.r);
    c.save(); c.translate(X, Y); c.scale(1 - 0.2 * flach, 1 + 0.5 * flach); shape(c, ell(0, 0, R), zu ? "#8fd84c" : "#ffc845", LF, lw * 0.85);
    if (zu) { const h = lacht ? 24 : 6; c.lineWidth = lw * 1.3; c.beginPath(); c.moveTo(-R * 0.62, h); c.quadraticCurveTo(0, lacht ? -44 : 44, R * 0.62, h); c.stroke(); } else {
      const X2 = ex * 28, Y2 = 8 + ey * 22; c.fillStyle = "#23103c"; c.beginPath(); c.ellipse(X2, Y2, (gross ? 40 : 46) * gr, (gross ? 44 : 34) * gr * (1 + 0.2 * kk), 0, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(X2 - 15, Y2 - 12, 11 * gr * gr, 0, TAU); c.fill();
      if (!gross && !klein) shape(c, q => { q.arc(0, 0, R, Math.PI * 1.1, Math.PI * 1.9); q.quadraticCurveTo(0, -R * 0.12, -R * 0.95, -R * 0.31); q.closePath(); }, "#7cc845", LF, lw * 0.7);   // schweres Lid: ihm ist das peinlich
    }
    if (!winz) { c.translate(0, 2 - R - (jub * 0.6 + tr.hk + weit) * 20 * (1 - 0.6 * S.eng)); c.rotate(d * (0.16 - weit * 0.2)); blit(c, ebene("braue" + lw, [-84, -38, 86, 24], b => shape(b, q => { q.moveTo(-72, 10); q.quadraticCurveTo(-46, -30, 0, -24); q.quadraticCurveTo(46, -32, 76, 8); q.quadraticCurveTo(50, 2, 38, 14); q.quadraticCurveTo(16, 0, 0, 14); q.quadraticCurveTo(-24, 0, -40, 14); q.closePath(); }, "#d6c8f0", LF, lw * 0.75))); }
    c.restore();
  }
}
const hand = lw => b => {
  shape(b, q => { q.moveTo(30, -108); q.quadraticCurveTo(66, -60, 44, -8); q.lineTo(-44, -8); q.quadraticCurveTo(-46, -64, -14, -104); }, lin(b, -108, 0, [[0, "#6fbd48"], [1, "#58a344"]]), LF, lw);
  shape(b, box(-52, -30, 104, 46, 24), "#6fbd48", LF, lw); for (const x of [-62, -22, 22, 62]) shape(b, ell(x, 6 + (Math.abs(x) < 40 ? 6 : 0), 25, 17), "#8fd250", LF, lw); b.fillStyle = "#6fbd48"; b.beginPath(); b.roundRect(-40, -40, 80, 40, 14); b.fill();
};
function hut(b) {
  const p = q => { q.moveTo(-52, 2); q.quadraticCurveTo(-34, -66, -14, -108); q.quadraticCurveTo(4, -150, 58, -138); q.quadraticCurveTo(28, -118, 30, -92); q.quadraticCurveTo(44, -40, 54, 2); q.closePath(); };
  shape(b, ell(0, 4, 94, 19), "#3246c0", LF, 5.5); shape(b, p, linX(b, -50, 50, [[0, "#6d86ff"], [0.5, "#4a63e6"], [1, "#2f43b4"]]), LF, 5.5);
  inside(b, p, () => { b.fillStyle = "#ffcf3a"; b.fillRect(-70, -26, 140, 18); b.fillStyle = "rgba(10,18,48,.6)"; b.fillRect(-70, -28, 140, 3); b.fillRect(-70, -9, 140, 3); }); for (const [x, y, r] of [[4, -62, 16], [-20, -44, 7], [14, -104, 9]]) stern(b, x, y, r, 0.3, "#ffe46a");
  b.lineWidth = 5.5; b.strokeStyle = LF; b.beginPath(); b.ellipse(0, 4, 94, 19, 0, 0.15, Math.PI - 0.15); b.stroke();
}
/** Neuer Trank: fliegt aus dem Maul in den Kessel und landet genau beim Wechsel */
function tropfen(c, o, q, y0, tr) {
  if (q < 0 || S.g < RUHE) return; const spitze = Math.max(S.oben + 40, Math.min(y0, o.y) - 90), l = blase(tr);
  for (let i = 3; i >= 0; i--) { const p = q - i * 0.07; if (p > 0) stempel(c, l, M + (o.x - M) * p, (1 - p) ** 2 * y0 + 2 * p * (1 - p) * (2 * spitze - (y0 + o.y) / 2) + p * p * o.y, i ? 0.5 - i * 0.1 : 0.9); }
}

// ---------- Kessel ----------
const schaum = tr => ebene("schaum" + tr.id, [-100, -44, 100, 24], b => { const r = rng(9), dick = tr === GOLD, n = dick ? 5 : 30; for (let i = 0; i < n; i++) { const a = Math.PI + (i + 0.5) / n * Math.PI, q = dick ? [15, 19, 13, 17, 20][i] : r(4, 8), x = Math.cos(a) * (dick ? 58 : 60 - r(0, 8)), y = Math.sin(a) * 11 - (dick ? 0 : r(0, 11)); shape(b, ell(x, y - q * 0.4, q), i % 3 ? tr.col : tr.hell, INK, dick ? 4 : 2.5); b.fillStyle = "#fff"; b.beginPath(); b.arc(x - q * 0.35, y - q * 0.75, q * 0.24, 0, TAU); b.fill(); } });
const strudel = tr => ebene("strudel" + tr.id, [-62, -62, 62, 62], b => { shape(b, ell(0, 0, 60), tr.col, null); inside(b, ell(0, 0, 60), () => { for (let a = 0; a < 4; a++) { b.beginPath(); for (let i = 0; i <= 14; i++) { const q = i / 14, w = a * TAU / 4 + q * 3; b.lineTo(Math.cos(w) * q * 64, Math.sin(w) * q * 64); } b.lineWidth = 10; b.strokeStyle = a % 2 ? tr.hell : tr.tief; b.stroke(); } b.fillStyle = "#fff"; b.beginPath(); b.arc(0, 0, 13, 0, TAU); b.fill(); }); });
const dampf = tr => ebene("dampf" + tr.id, [-90, -190, 90, 20], b => {
  for (let i = 0; i < 6; i++) glow(b, Math.sin(i * 1.1) * (4 + i * 3), -10 - i * 24, 62, tr.rgb, 0.34 - i * 0.045, 0.8);
  b.strokeStyle = `rgba(${tr.rgb},.5)`; b.lineWidth = 6; for (const [x, y, d] of [[-34, -136, -1], [30, -160, 1]]) { b.beginPath(); b.moveTo(x - d * 14, y + 52); b.bezierCurveTo(x - d * 22, y + 18, x + d * 26, y + 26, x + d * 20, y); b.arc(x + d * 8, y, 12, d > 0 ? 0 : Math.PI, d > 0 ? -Math.PI * 1.3 : Math.PI * 2.3, d > 0); b.stroke(); }
});
/** Bauch des Kessels: Öffnung bei y 0, Boden bei h; der hängende hat unten den Auslauf, aus dem der Ball fällt */
const bauch = (w, h, haengt) => ebene("bauch" + w + (haengt ? "h" : ""), [-w / 2 - 30, -24, w / 2 + 30, h + 26], b => {
  const a = w / 2, p = q => { q.moveTo(8 - a, 4); q.bezierCurveTo(-a - 14, h * 0.4, -a, h, 40 - a, h); q.lineTo(a - 40, h); q.bezierCurveTo(a, h, a + 14, h * 0.4, a - 8, 4); q.closePath(); };
  if (haengt) shape(b, poly([[-44, h - 6], [44, h - 6], [36, h + 16], [-36, h + 16]]), MESSING, INK, 5); else for (const d of [-1, 1]) shape(b, box(d * 44 - 14, h - 12, 28, 22, [4, 4, 11, 11]), MESSING, INK, 5);
  for (const d of [-1, 1]) for (const [col, lw] of [[INK, 14], [MESSING, 6]]) shape(b, ell(d * (a + 6), h * 0.36, 12, 14), null, col, lw);
  shape(b, p, linX(b, -a, a, [[0, "#4c78c2"], [0.3, "#86b6f2"], [0.62, "#5583cc"], [1, "#35549c"]]), INK, 6); inside(b, p, () => { shape(b, p, null, "rgba(206,234,255,.75)", 13); b.fillStyle = "rgba(10,18,48,.32)"; b.fillRect(-a, 14, w, 7); }); shape(b, p, null, INK, 6);
  shape(b, ell(0, 0, a - 1, 17), "#f8bd4c", INK, 6);
});
// Kette bis über den Bildrand und Bügel
const kette = () => ebene("kette", [-14, -760, 14, -84], b => { for (let k = -96; k > -740; k -= 44) { shape(b, ell(0, k - 15, 8, 15), null, INK, 11); shape(b, ell(0, k - 15, 8, 15), null, "#f0a83a", 4.5); shape(b, box(-4, k - 50, 8, 26, 4), "#ffcf6a", INK, 4); } });
const buegel = w => ebene("buegel" + w, [-w / 2 - 8, -106, w / 2 + 8, 12], b => { for (const [col, lw] of [[INK, 14], ["#f0a83a", 6]]) { b.strokeStyle = col; b.lineWidth = lw; b.beginPath(); b.moveTo(-w * 0.45, 4); b.quadraticCurveTo(-w * 0.4, -70, 0, -96); b.quadraticCurveTo(w * 0.4, -70, w * 0.45, 4); b.stroke(); } });
const wolke = b => { const p = [[-62, 6, 38], [62, 6, 38], [-30, -22, 42], [32, -22, 40], [0, 18, 44]]; for (const [x, y, q] of p) shape(b, ell(x, y, q), INK, INK, 11); b.fillStyle = "#fbf3ff"; b.beginPath(); for (const [x, y, q] of p) { b.moveTo(x + q, y); b.arc(x, y, q, 0, TAU); } b.fill(); };
function spritzer(c, l, q, hoch, breit, k) { c.globalAlpha = 1 - q * q; for (let i = 0; i < 9; i++) { const a = (i - 4) / 4; stempel(c, l, a * (22 + q * 74 * breit), -6 - Math.sin(Math.min(1, q * 1.1 + 0.1) * Math.PI) * hoch * (1 - a * a * 0.5), k * (1 - q * 0.4) * (1 + (i % 3) * 0.2)); } c.globalAlpha = 1; }
function kessel(c, o, x, y, el) {
  const z = o.z, tr = trank(z, el), { t, g, calm } = S, haengt = !!o.haengt, d = o.x < W / 2 ? -1 : 1, h = haengt ? o.h : G + 4 - o.y, w = o.w, rein = z.rein > 0 ? 1 - z.rein / ZEIGE : 9, raus = z.raus > 0 ? 1 - z.raus / ZEIGE : 9, kommt = S.z?.flug > 0 && !(z.rein > 0) && !(z.raus > 0);
  const nick = q => (q < 1 && !calm ? Math.sin(q * 10) * Math.exp(-q * 2) : 0), jub = g < 2.8 && !calm ? 1 - g / 2.8 : 0, tanz = haengt ? 0 : Math.abs(Math.sin(g * 7 + d)) * 16 * jub, dick = nick(rein) + nick(raus) * 1.3 + nick(tr.ph) + (calm ? 0 : tr.hk * Math.sin(tr.wt * 26) * 0.5 + (kommt ? Math.sin(t * 40) * 0.25 : 0)), l = blase(tr.jetzt);
  if (haengt) { c.fillStyle = "rgba(70,6,56,.28)"; c.beginPath(); c.ellipse(x, G + 2, w * 0.36, 9, 0, 0, TAU); c.fill(); }
  c.translate(x, y - tanz); if (S.fein) { c.globalAlpha = tr.warn ? 0.5 : 0.9; blit(c, dampf(tr.jetzt)); c.globalAlpha = 1; }
  c.save(); if (haengt && !calm) c.rotate(Math.sin(t * 1.1 + d) * 0.012); if (haengt) { blit(c, kette()); blit(c, buegel(w)); }
  c.translate(0, h); c.scale(1 + dick * 0.07, 1 - dick * 0.09); c.translate(0, -h); c.rotate(tr.hk * Math.sin(tr.wt * 15) * 0.03); blit(c, bauch(w, h, haengt));
  // Öffnung: Jeder Hickser färbt einen breiteren Rand in der Farbe des nächsten Tranks
  const k = (w / 2 - 12) / 60, wirbel = (a, q) => { c.save(); c.scale(k * q, 0.2 * q); if (!calm) c.rotate(t * (kommt ? 9 : 3)); blit(c, strudel(a)); c.restore(); }; shape(c, ell(0, 0, 60 * k, 12), tr.jetzt.col, INK, 5);
  if (tr.warn) { wirbel(tr.dann, 1); const rest = 1 - 0.25 * (Math.floor(tr.wt / HICKS) + smooth((tr.wt % HICKS) / 0.3)); shape(c, ell(0, 0, 60 * k * rest, 12 * rest), null, INK, 4); wirbel(tr.jetzt, rest); } else wirbel(tr.jetzt, 1);
  stempel(c, schaum(tr.jetzt), 0, -4 + (calm ? 0 : Math.sin(t * 4 + d) * 1.5), k);
  const sk = Math.min(1, (h - 22) / 56), sy = h / 2 + 8, faellt = tr.ph < 0.22 ? 1 - (tr.ph / 0.22) ** 2 : 0, voll = tr.warn ? 1 - smooth(tr.wt / 0.5) : 1; if (voll > 0.02) stempel(c, schild(tr.jetzt), 0, sy - (calm ? 0 : 120 * faellt), sk * voll);
  c.restore();
  // Die Wirkung in einem Blick: über Gold wachsen die aufsteigenden Bälle, über Türkis schrumpfen sie; um den echten Ball bleibt es frei
  const an = (tr.warn ? 1 - smooth(tr.wt / 0.5) : smooth((tr.ph - 0.3) / 0.5)) * (S.b ? 0.85 : 1);
  if (an > 0) for (let i = 0; i < 3; i++) { const q = (t * (calm ? 0 : 0.2) + i / 3 + (d > 0 ? 0.12 : 0.05)) % 1, gr = tr.gross ? 0.24 + 0.62 * q : 0.86 - 0.66 * q, X = Math.sin(q * 5 + i * 2) * 9, Y = -26 - (tr.gross ? q ** 1.25 : q ** 0.8) * 150, frei = S.b ? clamp((Math.hypot(S.b.x + W / 2 - M - x - X, S.b.y - y - Y) - S.b.r - 34 * gr - 8) / 40, 0, 1) : 1; c.globalAlpha = an * frei * Math.min(1, q * 9, (1 - q) * 6); stempel(c, trankball(tr.jetzt), X, Y, gr); }
  c.globalAlpha = 1; if (rein < 1) spritzer(c, l, rein, 70, 1, tr.gross ? 0.5 : 0.3); if (tr.ph < 0.45) spritzer(c, l, tr.ph / 0.45, 110, 1.3, tr.gross ? 0.5 : 0.3); if (raus < 1) { c.save(); if (haengt) { c.translate(0, h + 10); c.scale(1, -0.7); } spritzer(c, l, raus, 150, 1.4, tr.gross ? 0.5 : 0.3); c.restore(); }
  if (tr.warn) { let q = 0; for (let i = 0; i < 3; i++) q += sanft(tr.wt - i * HICKS, 0.24) / 3; c.translate(0, -92 - (calm ? 0 : Math.sin(t * 3) * 3)); c.rotate(calm ? 0 : Math.sin(t * 14) * (0.02 + 0.08 * tr.hk)); c.scale(0.5 + 0.4 * q, 0.5 + 0.4 * q); c.globalAlpha = Math.min(1, tr.wt * 8); blit(c, ebene("wolke", [-112, -78, 112, 78], wolke)); const da = sanft(tr.wt - 0.2, 0.3); if (da > 0.02) stempel(c, schild(tr.dann), 0, -3, 1.12 * da); c.globalAlpha = 1; }
}
/** Bücherstapel in der Feldmitte (fester Block) */
const stapel = (w, h) => b => [0, 1, 2].forEach(i => { const e = h / 3, y = i * e, x = -w / 2 + [4, 0, 2][i], q = w - 2 * [4, 0, 2][i]; shape(b, box(x, y, q, e, 5), BUECHER[[3, 2, 1][i]], INK, 4); b.fillStyle = "#fff0d6"; b.fillRect(i % 2 ? x + 6 : x + q - 32, y + 5, 26, e - 10); b.fillStyle = "rgba(255,226,150,.9)"; for (const k of [0.3, 0.64]) b.fillRect(x + q * k, y + 3, 8, e - 6); });

/** Alles Bewegliche hinter dem Feld, in beiden Grafikstufen */
function leben(c) {
  const u = groesse(), v = clamp(u, 0, 1.1); if (v < 0.95) { c.globalAlpha = 1 - v; blit(c, ebene("mondfleck", [M - 330, 380, M + 330, 560], mondfleck)); c.globalAlpha = 1; }
  if (v > 0.5) { c.globalAlpha = Math.min(1, v * 2 - 1); blit(c, ebene("staunt", [M - 445, -70, M - 290, 122], b => { b.translate(M - 368, 26); portraet(true)(b); })); c.globalAlpha = 1; }
  kerzenflammen(c); kolben(c); sanduhr(c); c.fillStyle = `rgba(60,8,56,${0.35 * v})`; c.beginPath(); c.ellipse(M, FT + 8 + 50 * S.eng, 480 * v, 22 * v, 0, 0, TAU); c.fill(); frosch(c, u);
  // Der Ball reist: ein Bogen aus Sternen von Kessel zu Kessel
  const von = S.z?.flug > 0 && S.obs.find(o => o.z.rein > 0), nach = von && S.obs.find(o => o !== von);
  if (nach) for (let i = 0, e = 1 - S.z.flug / FLUG; i < 12; i++) { const p = i / 11, da = clamp(1.3 - Math.abs(e * 1.2 - p) * 3, 0, 1); if (da > 0.1) stern(c, von.x + (nach.x - von.x) * p, von.y - 10 - Math.sin(p * Math.PI) * 130, 18 * da, p * 5, S.tr.jetzt.hell, INK); }
  const { b } = S; if (S.z && !(S.z.flug > 0) && b.y < FT + 50) { c.fillStyle = "rgba(255,255,255,.85)"; c.beginPath(); c.arc(b.x, b.y, b.r + 5, 0, TAU); c.fill(); }   // heller Rand: Der Ball löst sich vom Frosch
}

export default ({ pitch, fieldLines, front }) => ({
  bg(b, R0) {
    b.save(); b.lineJoin = b.lineCap = "round"; const dx = mittig(b, M), feld = f => { b.save(); b.translate(-dx, 0); f(); b.restore(); }, R = { ...R0, x0: R0.x0 - dx, x1: R0.x1 - dx };
    wand(b, R); fenster(b); rezept(b); b.save(); b.translate(M - 368, 26); portraet(false)(b); b.restore(); for (const d of [-1, 1]) { const [x, y, a] = REGALORT(d); b.save(); b.translate(x, y); b.rotate(a); REGAL[d](b); b.restore(); }
    boden(b, R, { rasen: col => feld(() => pitch(b, R0, col, col, null)), linien: col => feld(() => fieldLines(b, col, R0)), vorn: () => feld(() => front(b, R0, "", "#481243", "", true)) }); b.restore();
  },
  mid(c, s) {
    if (s.still && !s.st) return;   // niedrige Grafik: Der Frosch bewegt sich auch dort, lite zeichnet ihn
    c.lineJoin = c.lineCap = "round"; neueLage(s, mittig(c, M));
    if (S.fein) for (let n = 0; n < 2; n++) { c.globalAlpha = 0.6 + (n ? 0.4 : -0.4) * Math.sin(S.t * 1.3); blit(c, ebene("sterne" + n, [M - 200, FY - 230, M + 200, FY], b => { for (let i = n; i < 10; i += 2) { const a = i * 2.4 + 0.5, q = 130 + (i * 53) % 90; stern(b, M - 20 + Math.cos(a) * q * 0.85, FY - Math.abs(Math.sin(a)) * q * 0.9, 6 + (i % 3) * 2, 0, "#fff3c8"); } })); } c.globalAlpha = 1;
    leben(c);
  },
  lite(c, s) { c.lineJoin = c.lineCap = "round"; neueLage(s, mittig(c, M)); leben(c); },
  obs(c, o, q, t, el) {
    if (!el && !t) S = { ...S, t: 1, g: 9, calm: true, fein: false, b: null, z: null };   // Vorschau des Layouts im Menü
    if (o.t === KESSEL) kessel(c, o, q.x, q.y, el); else if (o.t !== "plat") return false; else if (Math.abs(q.x - W / 2) < 1) blit(c, ebene("stapel", [-o.w / 2 - 4, -4, o.w / 2 + 4, o.h + 4], stapel(o.w, o.h)), q.x, q.y);   // sonst: Wand des stehenden Kessels, er zeichnet sie mit
    return true;
  },
  // Trank am Ball: Ring in seiner Farbe, läuft mit der Wirkung ab
  amBall(c, b, s) {
    const z = s.z; if (!z?.k || z.flug > 0) return; const r = b.r + (z.k > 0 ? 8 : 13), tr = z.k > 0 ? GOLD : TUERKIS, e = TAU * z.rest / DAUER;
    c.lineCap = "round"; for (const [col, lw, a] of [[INK, 11, TAU], [tr.tief, 5, TAU], [tr.col, 6, e]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.arc(b.x, b.y, r, -TAU / 4, a - TAU / 4); c.stroke(); }
  },
  air(c, s) { // Staub im Kerzenlicht
    if (s.calm) return; mittig(c, M); const { t } = s; c.fillStyle = "rgba(255,226,160,.6)"; c.beginPath(); for (let i = 0; i < 14; i++) { const x = M - 760 + ((i * 0.618) % 1) * 1520 + Math.sin(t * 0.4 + i * 1.9) * 50, y = 60 + ((i * 0.377 - t * 0.02 + 90) % 1) * 460, r = 1.4 + (i % 3) * 0.7; c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } c.fill();
  },
});
