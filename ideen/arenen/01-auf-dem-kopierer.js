// Auf dem Kopierer: Das Feld ist die Glasplatte eines Kopierers bei Nacht. Der Lichtbalken läuft unter dem Glas durch,
// streift den Ball und schickt flache Papierkopien voraus. Kurz vor dem Tor reißen sie einfach durch.
import * as K from "../kit.js";
const { FT, G, INK, M, W, TAU, at, at3, box, clamp, drawHead, ell, glow, inside, lin, linX, poly, rng, shape, smooth, strich, back } = K;
const MINT = "150,255,214", GLAS = "#4a9fd0", GLAS2 = "#4395c7", ORANGE = "#ff8a2a", LINIE = "#1d1440", GEH = "#f4ead4", GEH2 = "#c9b9cf";
const KANTE = 262;                     // Oberkante des Gehäuses hinter dem Glas

// ---------- Ablauf: Der Balken läuft nach rechts am Ball vorbei; was er kopiert, schlüpft als Blatt aus seiner Kante ----------
const DAUER = 4, START = 470, ZIEL = 1690, SCHEITEL = 900, RISS = 1514;
const uhr = t => ((t % DAUER) + DAUER) % DAUER;
const balkenX = t => 915 + (uhr(t) - 2) * 430;
const ballX = t => 748 + (uhr(t) - 2) * 330;
/** Bahn des echten Balls: ein Bogen vom Schuss bis ins Tor */
const bahn = x => ({ x, y: x < SCHEITEL ? 108 + 452 * Math.pow((SCHEITEL - x) / (SCHEITEL - START), 2) : 108 + 478 * Math.pow((x - SCHEITEL) / (ZIEL - SCHEITEL), 2) });
/** Bahn der Kopien: Papier segelt, es sackt hinter dem Balken ab und gleitet flach über das Glas zum Tor */
const segel = x => ({ x, y: x < SCHEITEL ? bahn(x).y : 108 + 392 * smooth((x - SCHEITEL) / 570) });
const KOPIEN = [{ los: 0.75, v: 1168, rot: 0.1 }, { los: 1.2, v: 1005, rot: 0.17 }, { los: 1.74, v: 930, rot: 0.1 }, { los: 2.3, v: 1000, rot: -0.1 }];
const kopieX = (k, u) => balkenX(k.los) - 78 + (u - k.los) * k.v;
const rissZeit = k => k.los + (RISS - balkenX(k.los) + 78) / k.v;

// ---------- Ball und Kopie: gleiches Muster, einmal rund und farbig, einmal flach und grau ----------
const muster = (c, r, dunkel, naht) => {
  c.lineWidth = r * 0.11; c.strokeStyle = naht; c.lineCap = "round";
  for (let k = 0; k < 5; k++) { const a = k * TAU / 5 - Math.PI / 2; c.beginPath(); c.moveTo(Math.cos(a) * r * 0.36, Math.sin(a) * r * 0.36); c.lineTo(Math.cos(a) * r * 0.74, Math.sin(a) * r * 0.74); c.stroke(); }
  const fuenf = (x, y, q, rot) => { c.beginPath(); for (let k = 0; k < 5; k++) { const a = rot + k * TAU / 5; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); };
  c.fillStyle = dunkel; fuenf(0, 0, r * 0.4, -Math.PI / 2);
  for (let k = 0; k < 5; k++) { const a = k * TAU / 5 - Math.PI / 2; fuenf(Math.cos(a) * r * 0.98, Math.sin(a) * r * 0.98, r * 0.34, a + Math.PI); }
};
function echterBall(c, x, y, r, a) {
  at(c, x, y, 0, 1, () => {
    c.fillStyle = "#fff"; c.beginPath(); c.arc(0, 0, r + 5, 0, TAU); c.fill();
    c.fillStyle = INK; c.beginPath(); c.arc(0, 0, r + 1.5, 0, TAU); c.fill();
    inside(c, ell(0, 0, r - 2.5), () => {
      c.fillStyle = "#ff7a1c"; c.fillRect(-r, -r, 2 * r, 2 * r);
      c.save(); c.rotate(a); muster(c, r, "#5a1846", "#ffe0a8"); c.restore();
      c.fillStyle = "rgba(120,10,50,.34)"; c.beginPath(); c.arc(0, 0, r * 1.2, 0, TAU); c.arc(r * 0.24, -r * 0.3, r * 1.02, 0, TAU, true); c.fill();      // Schatten unten links
      c.fillStyle = `rgba(${MINT},.75)`; c.beginPath(); c.arc(0, 0, r, -0.9, 0.9); c.arc(-r * 0.3, 0, r * 0.98, 0.72, -0.72, true); c.fill();            // Licht vom Balken
    });
    c.fillStyle = "#fff"; c.beginPath(); c.ellipse(-r * 0.36, -r * 0.46, r * 0.25, r * 0.15, -0.6, 0, TAU); c.fill();
  });
}
/** Das graue, gerasterte Abbild des Balls */
function grauBall(c, r = 34) {
  at(c, 0, 1, 0.25, 1, () => {
    c.fillStyle = "#33363f"; c.beginPath(); c.arc(0, 0, r + 2, 0, TAU); c.fill();
    inside(c, ell(0, 0, r - 2), () => {
      c.fillStyle = "#d3d6da"; c.fillRect(-r, -r, 2 * r, 2 * r); muster(c, r, "#4a4e58", "#80858e");
      c.fillStyle = "#6b7079"; for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) { const u = i * 6 + (j & 1) * 3, v = j * 5.4, q = clamp((v - u * 0.6 - 6) / 34, 0, 1) * 2.8; if (q > 0.4) { c.beginPath(); c.arc(u, v, q, 0, TAU); c.fill(); } }
    });
  });
}
const blattForm = biege => q => { const h = 46, e = 22; q.moveTo(-h, -h); q.quadraticCurveTo(0, -h - biege, h - e, -h); q.lineTo(h, -h + e); q.quadraticCurveTo(h + biege, 0, h, h); q.quadraticCurveTo(0, h - biege, -h, h); q.quadraticCurveTo(-h + biege, 0, -h, -h); q.closePath(); };
const ESELSOHR = [[24, -46], [46, -24], [25, -25]];
function kopie(c, x, y, rot, k, biege = 6) {
  const blatt = blattForm(biege);
  at(c, x + 9, y + 13, rot, k, () => { c.fillStyle = "rgba(6,20,50,.34)"; c.beginPath(); blatt(c); c.fill(); });
  at(c, x, y, rot, k, () => {
    shape(c, blatt, "#fff", INK, 9);
    inside(c, blatt, () => { c.fillStyle = "#fff"; c.fillRect(-60, -60, 120, 120); c.fillStyle = "#dfe5ee"; c.beginPath(); poly([[-60, 60], [60, 60], [60, 20], [-60, 44]])(c); c.fill(); grauBall(c); });
    shape(c, poly(ESELSOHR), "#c3c8dc", INK, 4);
  });
}

/** Vor dem Tor ist Schluss: Das Blatt reißt mitten durch den grauen Ball, k 0..1 */
const NAHT = [[5, -52], [-7, -33], [8, -20], [-6, -4], [9, 11], [-5, 27], [6, 38], [-2, 52]];
function riss(c, x, y, k) {
  if (k <= 0 || k >= 1) return;
  const auf = K.eo(clamp(k * 2.4, 0, 1)), weg = 1 - smooth((k - 0.7) / 0.3), fall = 70 * k * k;
  c.save(); c.globalAlpha = weg;
  // kleine Staubwolke dahinter
  const kugeln = [[-52, 34, 22], [-22, 46, 27], [16, 48, 25], [46, 34, 20], [-46, -20, 17], [44, -22, 16], [0, 8, 44]];
  at(c, x, y, 0, 0.7 + 0.35 * auf, () => { for (const [col, d, dy] of [[INK, 6, 0], ["#5f8fa8", 0, 0], ["#8fbccb", -4, -4]]) { c.fillStyle = col; for (const [a, b, r] of kugeln) { c.beginPath(); c.arc(a, b + dy, r + d, 0, TAU); c.fill(); } } });
  // dünne, gebogene Papierfetzen
  for (let i = 0; i < 8; i++) {
    const [a, b] = K.streu(i + 5), w = -Math.PI * (0.06 + 0.88 * i / 7), q = (64 + b * 22) * (0.55 + 0.55 * auf);
    at(c, x + Math.cos(w) * q * 0.98, y + Math.sin(w) * q * 1.22 + fall * 1.2, w + 0.9 + a * 1.2 + k * 3, 1, () => { const p = q2 => { q2.moveTo(-15, 5); q2.quadraticCurveTo(0, -13 - a * 5, 16, 3); q2.lineTo(13, 10); q2.quadraticCurveTo(0, -2, -12, 12); q2.closePath(); }; shape(c, p, i % 3 === 1 ? "#a4a9b5" : "#fff", INK, 5); shape(c, p, i % 3 === 1 ? "#a4a9b5" : "#fff", null); });
  }
  // zwei Hälften mit je einem halben Ball
  for (const d of [-1, 1]) at(c, x + d * (3 + 23 * auf), y + fall - (d > 0 ? 6 : 0), d * (0.05 + 0.3 * auf), 1.27, () => {
    const rand = NAHT.map(([a, b]) => [a + d * 2, b * 0.89]), halb = poly(d < 0 ? [[-46, -46], ...rand, [-46, 46]] : [...rand, [46, 46], [46, -24], [24, -46]]);
    shape(c, halb, "#fff", INK, 9);
    inside(c, halb, () => { c.fillStyle = "#fff"; c.fillRect(-60, -60, 120, 120); grauBall(c); c.beginPath(); rand.forEach(([a, b]) => c.lineTo(a, b)); strich(c, 11, "#fff"); });
    if (d > 0) shape(c, poly(ESELSOHR), "#c3c8dc", INK, 4);
  });
  c.restore();
}

// ---------- Kulisse: violette Nacht links, warmes Schreibtischlicht rechts, davor das cremeweiße Gerät ----------
function buero(b, R) {
  b.fillStyle = linX(b, R.x0, R.x1, [[0, "#3a2470"], [0.55, "#51307c"], [0.78, "#a4506f"], [1, "#e58a56"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, FT - R.y0);
  const x = R.x0 - 40, w = 520 - R.x0, y = -236, h = 480;                                       // Fenster mit Stadt
  shape(b, box(x, y, w, h, 8), "#7a4fa8", LINIE, 6);
  inside(b, box(x + 14, y + 14, w - 28, h - 28, 4), () => {
    b.fillStyle = lin(b, y, y + h, [[0, "#1f1558"], [0.55, "#5a35a0"], [1, "#c06ab8"]]); b.fillRect(x, y, w, h);
    const r = rng(Math.round(x + 900)); b.fillStyle = "rgba(255,240,255,.8)"; for (let i = 0; i < 12; i++) { b.beginPath(); b.arc(r(x, x + w), r(y, y + 190), r(1.2, 2.8), 0, TAU); b.fill(); }
    for (const [basis, col, fen] of [[205, "#7b4fb8", "rgba(255,214,250,.4)"], [110, "#3a2478", "rgba(255,214,120,.9)"]]) for (let u = x - 20; u < x + w; ) {
      const bw = r(56, 96), bh = basis + r(-40, 60), o = y + h - bh; b.fillStyle = col; b.fillRect(u, o, bw - 5, bh); if (r() > 0.5) b.fillRect(u + bw * 0.4, o - 24, 6, 24);
      b.fillStyle = fen; for (let yy = o + 13; yy < y + h; yy += 24) for (let xx = u + 10; xx < u + bw - 18; xx += 19) if (r() > 0.62) b.fillRect(xx, yy, 8, 11); u += bw;
    }
  });
  b.fillStyle = "#7a4fa8"; b.fillRect(262, y + 10, 14, h - 20); b.fillStyle = LINIE; b.fillRect(259, y + 14, 4, h - 28); b.fillRect(275, y + 14, 4, h - 28);
  const mx = 366, my = -112; glow(b, mx, my, 130, "255,226,190", 0.5);
  b.fillStyle = "#ffeec2"; b.beginPath(); b.arc(mx, my, 40, 0.2, 3.9); b.bezierCurveTo(mx - 22, my + 20, mx + 14, my + 34, mx + 40 * Math.cos(0.2), my + 40 * Math.sin(0.2)); b.fill();
}
/** Der Deckel steht offen: Kunststoffschale mit Griffmulde, innen die weiße Andruckmatte, unten zwei Scharniere */
function deckel(b) {
  const form = (l, r, o, u, e, sch) => c => { c.moveTo(l, u); c.lineTo(l + sch, o + e); c.quadraticCurveTo(l + sch + 2, o, l + sch + e, o); c.lineTo(r - sch - e, o); c.quadraticCurveTo(r - sch - 2, o, r - sch, o + e); c.lineTo(r, u); c.closePath(); };
  at(b, 0, 0, 0, 1, () => {
    shape(b, form(486, 1374, -168, 246, 40, 44), "#8f7fae", LINIE, 7);                             // Schale von der Seite
    shape(b, form(470, 1346, -180, 246, 40, 44), GEH, LINIE, 7);
    inside(b, form(470, 1346, -180, 246, 40, 44), () => { b.fillStyle = "rgba(255,255,255,.75)"; b.fillRect(480, -176, 900, 8); b.fillStyle = "rgba(120,80,140,.22)"; b.fillRect(1296, -180, 60, 440); b.fillRect(460, 214, 900, 40); });
    const matte = form(508, 1308, -138, 206, 22, 36);
    shape(b, matte, "#5f9fae", LINIE, 5);
    inside(b, matte, () => {
      b.fillStyle = lin(b, -138, 206, [[0, "#3f7793"], [0.6, "#5c9fae"], [1, "#7cc4c0"]]); b.fillRect(480, -150, 860, 400);
      b.fillStyle = "rgba(255,255,255,.1)"; for (const [x, w] of [[640, 90], [760, 26], [1130, 120]]) { b.beginPath(); poly([[x + 130, -150], [x + 130 + w, -150], [x + w - 40, 220], [x - 40, 220]])(b); b.fill(); }
      b.strokeStyle = "rgba(20,50,90,.35)"; b.lineWidth = 4; for (const d of [0]) { b.beginPath(); form(530 + d, 1286 - d, -118 + d, 230, 14, 34)(b); b.stroke(); }   // Naht der Schaumstoffmatte
    });
  });
  // Griffmulde an der Oberkante
  shape(b, box(850, -170, 116, 20, 10), "#b9a6c6", LINIE, 5);
  // Scharniere: flache Rollen an der Unterkante, Ton in Ton mit dem Gehäuse
  for (const x of [640, 1176]) { shape(b, box(x - 40, 238, 80, 17, 8), "#d6c6d6", "#8d7aa6", 4); b.fillStyle = "rgba(255,255,255,.5)"; b.fillRect(x - 30, 242, 60, 3); }
}
function lampe(b) {
  b.save(); b.globalCompositeOperation = "lighter"; b.fillStyle = lin(b, -40, 190, [[0, "rgba(255,200,100,.6)"], [1, "rgba(255,170,70,.15)"]]); b.beginPath(); b.moveTo(1580, -46); b.lineTo(1672, -62); b.lineTo(1732, 170); b.lineTo(1452, 170); b.fill(); b.restore();
  K.rohr(b, c => { c.moveTo(1712, 160); c.lineTo(1748, 50); c.lineTo(1652, -100); }, 11, "#e9dcf4"); shape(b, ell(1748, 50, 13), ORANGE, LINIE, 5);
  shape(b, box(1664, 148, 98, 22, 10), ORANGE, LINIE, 6);
  at(b, 1634, -86, -0.26, 1.05, () => {
    shape(b, ell(0, 36, 30, 17), "#fff2b8", LINIE, 5); const p = c => { c.moveTo(-58, 36); c.quadraticCurveTo(-48, -34, 0, -38); c.quadraticCurveTo(48, -34, 58, 36); c.closePath(); };
    shape(b, p, ORANGE, LINIE, 7); inside(b, p, () => { b.fillStyle = "#ffbe5c"; b.beginPath(); b.ellipse(-24, -6, 13, 32, 0.4, 0, TAU); b.fill(); b.fillStyle = "rgba(150,40,20,.3)"; b.beginPath(); b.ellipse(48, 12, 26, 60, 0.1, 0, TAU); b.fill(); }); shape(b, box(-14, -52, 28, 18, 6), "#e9dcf4", LINIE, 5);
  });
}
/** Ein Gehäuse von links bis rechts: Ausgabeschlitz, Glasrahmen, Bedienfeld aus einem Stück */
function gehaeuse(b, R) {
  const p = c => { c.moveTo(R.x0 - 20, FT + 8); c.lineTo(R.x0 - 20, KANTE); c.lineTo(1372, KANTE); c.bezierCurveTo(1404, KANTE, 1392, 166, 1430, 166); c.lineTo(R.x1 + 20, 166); c.lineTo(R.x1 + 20, FT + 8); c.closePath(); };
  shape(b, p, GEH, LINIE, 7);
  inside(b, p, () => {
    b.fillStyle = lin(b, 166, FT, [[0, "rgba(150,110,170,0)"], [0.6, "rgba(150,110,170,.05)"], [1, "rgba(130,90,160,.42)"]]); b.fillRect(R.x0, 160, R.x1 - R.x0, 200);
    b.fillStyle = "rgba(255,255,255,.85)"; b.fillRect(R.x0, KANTE + 4, 1372 - R.x0, 6); b.fillRect(1428, 170, 400, 6);
  });
  shape(b, box(1436, 182, 172, 96, 12), "#12203f", LINIE, 6);                                      // Anzeige erklärt die Regel: Ball ja, Blatt nein
  b.fillStyle = "rgba(125,255,201,.12)"; b.fillRect(1521, 190, 3, 80);
  shape(b, ell(1478, 215, 19), ORANGE, null); at(b, 1478, 215, 0.2, 1, () => inside(b, ell(0, 0, 19), () => muster(b, 19, "#5a1846", "#ffe0a8")));
  shape(b, box(1547, 197, 36, 37, 2), "#fff", null); at(b, 1565, 216, 0, 0.42, () => grauBall(b));
  b.beginPath(); b.moveTo(1466, 254); b.lineTo(1475, 263); b.lineTo(1492, 245); strich(b, 8, "#5dff9e"); b.beginPath(); b.moveTo(1556, 246); b.lineTo(1574, 263); b.moveTo(1574, 246); b.lineTo(1556, 263); strich(b, 8, "#ff5a55");
  const knopf = (x, y, r, hell, tief) => { shape(b, ell(x, y + 9, r, r * 0.86), tief, LINIE, 5); shape(b, ell(x, y, r, r * 0.86), hell, LINIE, 5); b.fillStyle = "rgba(255,255,255,.6)"; b.beginPath(); b.ellipse(x - r * 0.3, y - r * 0.36, r * 0.36, r * 0.17, -0.4, 0, TAU); b.fill(); };
  glow(b, 1656, 226, 66, "80,255,150", 0.5); knopf(1656, 226, 31, "#35d67c", "#13844f"); knopf(1724, 232, 20, ORANGE, "#b84c12");
  b.fillStyle = "#0b4a40"; b.beginPath(); b.moveTo(1647, 212); b.lineTo(1672, 226); b.lineTo(1647, 240); b.fill();
}
/** Ein Blatt aus dem Ausgabefach, darauf ein Abdruck */
function abzug(b, x, y, w, h, rot, bild) {
  at(b, x, y, rot, 1, () => {
    b.fillStyle = "rgba(4,30,44,.35)"; b.fillRect(-w / 2 + 8, -h / 2 + 9, w, h);
    const p = c => { c.moveTo(-w / 2, -h / 2); c.lineTo(w / 2 - 20, -h / 2); c.lineTo(w / 2, -h / 2 + 20); c.lineTo(w / 2, h / 2); c.lineTo(-w / 2, h / 2); c.closePath(); };
    shape(b, p, "#fffefa", LINIE, 5); if (bild) inside(b, p, () => { bild(); }); shape(b, poly([[w / 2 - 20, -h / 2], [w / 2, -h / 2 + 20], [w / 2 - 20, -h / 2 + 20]]), "#c3c8dc", LINIE, 4);
  });
}
/** Kalle hat sich selbst kopiert: lachend, Nase und Hände platt an der Scheibe */
function plattnase(b) {
  const D = "#3c3f4c";
  for (const d of [-1, 1]) at(b, d * 50, 58, d * 0.22, 1, () => {                                    // Handabdrücke
    b.beginPath(); for (const [x, y] of [[-13, -15], [-5, -21], [4, -21], [12, -15]]) { b.moveTo(x * 0.7, 0); b.lineTo(x, y); } b.moveTo(-d * 6, 6); b.lineTo(-d * 19, -1); strich(b, 14, D); strich(b, 7, "#e4e6ea");
    shape(b, ell(0, 4, 14, 12), "#e4e6ea", D, 3.5); b.beginPath(); for (const [x, y] of [[-13, -15], [-5, -21], [4, -21], [12, -15]]) { b.moveTo(x * 0.6, 0); b.lineTo(x, y); } strich(b, 7, "#e4e6ea");
  });
  b.save(); b.scale(1.1, 0.96); b.filter = "grayscale(1) brightness(1.2)"; drawHead(b, "kalle", 0, 0, 45, { dir: 1, look: 1.3, mood: "happy", t: 1 }); b.restore();
  shape(b, ell(7, 6, 15, 9), "#fff", D, 4); b.fillStyle = "#c9ccd4"; b.beginPath(); b.ellipse(7, 9, 9, 3.5, 0, 0, TAU); b.fill();
}
/** Der Abdruck der Katze: Po, Pfoten, Schwanz */
function katzenpo(b) {
  const D = "#43454f", H = "#82858f";
  b.lineCap = "round"; const sch = () => { b.beginPath(); b.moveTo(0, 6); b.bezierCurveTo(-4, -40, 46, -34, 28, -76); }; sch(); strich(b, 25, D); sch(); strich(b, 16, H);
  sch(); b.save(); b.setLineDash([7, 14]); strich(b, 16, D); b.restore();
  shape(b, c => { c.moveTo(0, 0); c.bezierCurveTo(-26, -22, -66, 0, -60, 38); c.bezierCurveTo(-56, 72, -14, 74, 0, 54); c.bezierCurveTo(14, 74, 56, 72, 60, 38); c.bezierCurveTo(66, 0, 26, -22, 0, 0); c.closePath(); }, H, D, 6);
  b.beginPath(); b.moveTo(0, 22); b.lineTo(0, 54); strich(b, 5, D);
  b.beginPath(); b.moveTo(-6, 9); b.lineTo(6, 20); b.moveTo(6, 9); b.lineTo(-6, 20); strich(b, 4.5, "#f7fbf1");
  for (const d of [-1, 1]) { shape(b, ell(d * 36, 64, 20, 13), "#f7fbf1", D, 5); b.fillStyle = D; b.beginPath(); b.ellipse(d * 36, 67, 6, 4.5, 0, 0, TAU); b.fill(); for (const e of [-9, 0, 9]) { b.beginPath(); b.arc(d * 36 + e, 58, 2.6, 0, TAU); b.fill(); } b.fillStyle = "rgba(247,251,241,.4)"; b.beginPath(); b.ellipse(d * 30, 28, 15, 19, 0, 0, TAU); b.fill(); }
}
/** Links quillt es aus dem Schlitz: der Katzenpo, groß und frei */
function ausgabe(b, R) {
  shape(b, box(24, 250, 246, 34, 12), "#6b5a92", LINIE, 6); b.fillStyle = "#2a1c58"; b.fillRect(36, 256, 222, 11); b.fillStyle = "rgba(255,255,255,.35)"; b.fillRect(36, 273, 222, 4);
  inside(b, box(-20, -100, 320, 364, 0), () => abzug(b, 146, 142, 206, 262, -0.045, () => at(b, 0, -2, 0, 1.4, () => katzenpo(b))));
}
/** Unter dem Glas: Schienen, Zahnriemen, Räder und Kabel. hell = vom Balken angestrahlt */
function mechanik(b, x0, x1, hell) {
  const [dunkel, mitte, licht] = hell ? ["#0d6a66", "#2fc79c", "#c6ffe6"] : ["#062a40", "#23809a", "#6fd3da"];
  for (const [y, h] of [[372, 13], [596, 22]]) {                                                   // Laufschienen
    b.fillStyle = dunkel; b.fillRect(x0, y - 4, x1 - x0, h + 12); b.fillStyle = mitte; b.fillRect(x0, y, x1 - x0, h); b.fillStyle = licht; b.fillRect(x0, y, x1 - x0, h * 0.22);
    for (let u = Math.floor(x0 / 110) * 110; u < x1; u += 110) { b.fillStyle = dunkel; b.beginPath(); b.ellipse(at3(u, y), y + h * 0.6, h * 0.36, h * 0.24, 0, 0, TAU); b.fill(); }
  }
  b.fillStyle = dunkel; b.fillRect(x0, 462, x1 - x0, 34); b.fillStyle = mitte; b.fillRect(x0, 466, x1 - x0, 7); b.fillRect(x0, 485, x1 - x0, 7);   // Zahnriemen
  for (let u = Math.floor(x0 / 26) * 26; u < x1; u += 26) b.fillRect(u, 473, 10, 8);
  for (const [gx, gy, r, n] of [[300, 478, 84, 14], [420, 540, 46, 10], [1420, 478, 84, 14], [1296, 536, 50, 10]]) at(b, gx, gy, 0, 1, () => {   // Zahnräder, flach liegend
    const rad = d => c => { for (let i = 0; i < n * 4; i++) { const a = (i / (n * 4)) * TAU, q = r + ((i >> 1) & 1 ? 0 : 13) + d; c.lineTo(Math.cos(a) * q, Math.sin(a) * q * 0.62); } c.closePath(); };
    at(b, 0, 9, 0, 1, () => shape(b, rad(0), dunkel, null)); shape(b, rad(0), mitte, dunkel, 5);
    b.strokeStyle = licht; b.lineWidth = 4; b.beginPath(); b.ellipse(0, 0, r * 0.8, r * 0.5, 0, 3.4, 5.6); b.stroke();
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 0.3; shape(b, ell(Math.cos(a) * r * 0.52, Math.sin(a) * r * 0.32, r * 0.17, r * 0.11), dunkel, null); } shape(b, ell(0, 0, r * 0.2, r * 0.13), licht, dunkel, 4);
  });
  for (const u of [120, 640, 1090, 1640]) {                                                        // Platinen mit Leiterbahnen und Lämpchen
    if (u + 150 < x0 || u - 150 > x1) continue;
    shape(b, box(u - 74, 520, 148, 58, 6), dunkel, mitte, 4); shape(b, box(u - 24, 534, 48, 28, 3), mitte, licht, 3);
    b.beginPath(); for (const v of [540, 556]) { b.moveTo(u - 24, v); b.lineTo(u - 60, v); b.moveTo(u + 24, v); b.lineTo(u + 60, v); } strich(b, 3, licht);
    for (const d of [-60, 60]) { b.fillStyle = ORANGE; b.beginPath(); b.arc(u + d, 540, 5, 0, TAU); b.fill(); b.fillStyle = licht; b.beginPath(); b.arc(u + d, 556, 5, 0, TAU); b.fill(); }
  }
}
function glasplatte(b, R) {
  K.boden(b, R, "#0f4a62", "#0f4a62", null, "#2b1d5a");
  const rx = R.x1 - R.x0;
  inside(b, box(R.x0, FT, rx, R.y1 - FT, 0), () => {
    b.fillStyle = lin(b, FT, 700, [[0, "#12566c"], [0.5, "#0e4560"], [1, "#0b3350"]]); b.fillRect(R.x0, FT, rx, 400);
    b.save(); b.globalAlpha = 0.72; mechanik(b, R.x0, R.x1, false); b.restore();
    b.fillStyle = "rgba(110,220,225,.13)"; b.fillRect(R.x0, FT, rx, 400);                         // Glas liegt darüber
    b.fillStyle = lin(b, FT, 520, [[0, "rgba(190,240,240,.42)"], [1, "rgba(190,240,240,0)"]]); b.beginPath(); poly([[at3(440, FT), FT], [at3(1390, FT), FT], [1310, 520], [520, 520]])(b); b.fill();   // Deckel spiegelt sich
    for (const [x, w, a] of [[60, 150, 0.2], [236, 30, 0.3], [560, 70, 0.13], [1190, 190, 0.17], [1410, 36, 0.3], [1600, 90, 0.16]]) { b.fillStyle = lin(b, FT, 700, [[0, `rgba(235,255,255,${a * 1.4})`], [1, `rgba(235,255,255,${a * 0.55})`]]); b.beginPath(); poly([[x + 250, FT], [x + 250 + w * 0.8, FT], [x + w - 90, 700], [x - 90, 700]])(b); b.fill(); }   // Glanzstreifen
    b.fillStyle = linX(b, 1300, R.x1, [[0, "rgba(255,180,90,0)"], [1, "rgba(255,180,90,.26)"]]); b.fillRect(1300, FT, R.x1 - 1300, 400);   // warmer Schein der Lampe
    b.fillStyle = "rgba(6,20,50,.4)"; b.fillRect(R.x0, FT, rx, 20);
  });
  K.fieldLines(b, "rgba(255,255,255,.95)", R);
  // Anlegekante mit Lineal gehört zum Rahmen
  b.fillStyle = "#fff6e0"; b.fillRect(R.x0, FT - 24, rx, 32); b.fillStyle = "rgba(130,90,160,.35)"; b.fillRect(R.x0, FT + 1, rx, 7);
  b.fillStyle = LINIE; b.fillRect(R.x0, FT - 27, rx, 4); b.fillRect(R.x0, FT + 7, rx, 6);
  for (let k = -8; k < 60; k++) b.fillRect(60 + k * 36, FT - 22, k % 5 ? 3 : 5, k % 5 ? 9 : 17);
  // vorn die dicke Schnittkante der Scheibe, darunter der Rahmen
  b.fillStyle = lin(b, 674, 700, [[0, "#d8fff4"], [0.2, "#5fe0c4"], [1, "#138a86"]]); b.fillRect(R.x0, 674, rx, 26); b.fillStyle = "#fff"; b.fillRect(R.x0, 674, rx, 5);
  b.fillStyle = "rgba(255,255,255,.6)"; for (const [x, w] of [[90, 120], [226, 24], [700, 170], [1260, 90], [1366, 22]]) { b.beginPath(); poly([[x + 14, 682], [x + w + 14, 682], [x + w, 697], [x, 697]])(b); b.fill(); }
  b.fillStyle = LINIE; b.fillRect(R.x0, 699, rx, 6); b.fillStyle = GEH; b.fillRect(R.x0, 705, rx, 80);
}

/** Die Katze sitzt daneben und weiß von nichts */
function katze(c, t) {
  const F = "#7d8fb5", D = "#54628c", x = 372, y = KANTE + 6, sw = Math.sin(t * 2) * 8;
  at(c, x, y, 0, 1.12, () => {
    const s = () => { c.beginPath(); c.moveTo(40, -14); c.bezierCurveTo(102, -2, 98, -70, 74 + sw, -92); }; s(); strich(c, 32, INK); s(); strich(c, 21, F); s(); c.save(); c.setLineDash([9, 17]); c.lineCap = "butt"; strich(c, 21, D); c.restore();
    const k = q => { q.moveTo(-50, 0); q.bezierCurveTo(-64, -50, -38, -92, -20, -112); q.lineTo(26, -112); q.bezierCurveTo(44, -86, 64, -46, 52, 0); q.closePath(); };
    shape(c, k, F, INK, 7); inside(c, k, () => { c.fillStyle = D; c.fillRect(-70, -120, 34, 130); c.fillStyle = "#f5f3df"; c.beginPath(); c.ellipse(8, -66, 21, 40, 0, 0, TAU); c.fill(); c.fillStyle = `rgba(${MINT},.55)`; c.beginPath(); c.ellipse(62, -50, 16, 60, 0.05, 0, TAU); c.fill(); });
    for (const d of [-16, 22]) shape(c, box(d - 17, -18, 34, 21, 10), "#f5f3df", INK, 5);
    at(c, 4, -146, 0.12 + Math.sin(t * 1.3) * 0.02, 1, () => {
      for (const d of [-1, 1]) { shape(c, poly([[d * 52, -10], [d * 48, -66], [d * 10, -38]]), F, INK, 6); shape(c, poly([[d * 43, -28], [d * 41, -50], [d * 23, -36]]), "#f2a9a0", null); }
      const kopf = ell(0, 0, 58, 47); shape(c, kopf, F, INK, 7);
      inside(c, kopf, () => { c.fillStyle = D; for (const d of [-14, 0, 14]) c.fillRect(d - 4, -50, 8, d ? 20 : 27); c.fillStyle = "#f5f3df"; c.beginPath(); c.ellipse(16, 24, 34, 24, 0, 0, TAU); c.fill(); c.fillStyle = `rgba(${MINT},.55)`; c.beginPath(); c.ellipse(60, 0, 12, 40, 0, 0, TAU); c.fill(); });
      for (const d of [-14, 32]) { shape(c, ell(d, -7, 14, 15), "#fff", INK, 5); c.fillStyle = INK; c.beginPath(); c.arc(d + 6, -13, 7, 0, TAU); c.fill(); c.beginPath(); c.moveTo(d - 13, -31); c.quadraticCurveTo(d + 2, -40, d + 14, -31); strich(c, 5, INK); }   // Augen nach oben rechts, weg vom Beweis
      shape(c, poly([[11, 9], [27, 9], [19, 18]]), "#f2786d", INK, 3.5); shape(c, ell(20, 29, 5.5, 6.5), "#8c3f4a", INK, 4);   // pfeift
    });
    // Pfeifton
    const n = (t * 0.6) % 1; c.globalAlpha = 1 - n * 0.6; at(c, 72 + n * 14, -152 - n * 26, 0.15, 1, () => { for (const [w, col] of [[11, INK], [5, "#fff6d2"]]) { c.beginPath(); c.moveTo(6, 0); c.lineTo(6, -26); c.quadraticCurveTo(18, -22, 18, -12); strich(c, w, col); } shape(c, ell(0, 1, 8, 6, -0.3), "#fff6d2", INK, 3); });
  });
}
const balkenForm = x => { const u = 674, v = 1 - 0.18 * (G - u) / (G - FT); return { u, xo: at3(x, FT), xu: M + (x - M) * v }; };
function lichtbalken(c, x, t) {
  const { u, xo, xu } = balkenForm(x), o = -120, band = (l, r) => poly([[xo + l * 0.85, FT + 12], [xo + r * 0.85, FT + 12], [xu + r * 1.08, u], [xu + l * 1.08, u]]);
  // die Mechanik unter dem Glas leuchtet auf, wo der Balken gerade ist
  for (let w = 260; w > 50; w -= 26) { c.save(); c.globalAlpha = 0.17; inside(c, band(-w, w), () => mechanik(c, x - 260, x + 260, true)); c.restore(); }
  c.save(); c.globalCompositeOperation = "lighter"; glow(c, x, 520, 360, "40,230,160", 0.24, 0.55); c.restore();
  // Wagen unter dem Glas, darin die helle Röhre
  shape(c, band(-46, 46), "#0c5a5c", INK, 5); shape(c, band(-34, 34), "#3fe6a8", null); shape(c, band(-20, 20), "#a8ffdc", null); shape(c, band(-9, 9), "#ffffff", null);
  // darüber ein Lichtschleier, der nach oben ausläuft
  for (const [b, a] of [[74, 0.42], [40, 0.55], [13, 0.95]]) { c.fillStyle = lin(c, o, FT + 12, [[0, "rgba(150,255,215,0)"], [0.3, `rgba(90,255,190,${a * 0.8})`], [1, `rgba(130,255,205,${a})`]]); c.beginPath(); poly([[xo - b * 1.15, o], [xo + b * 1.15, o], [xo + b * 0.85, FT + 12], [xo - b * 0.85, FT + 12]])(c); c.fill(); }
  c.fillStyle = "rgba(255,255,255,.9)"; for (let i = 0; i < 9; i++) { const [a, b] = K.streu(i + 1), yy = FT - ((b + t * 0.07) % 1) * 380; c.beginPath(); c.arc(xo + (a - 0.5) * 120, yy, 2 + (i % 3) * 1.3, 0, TAU); c.fill(); }
}
/** Ein Blatt schlüpft aus dem Strahl: im Licht noch leuchtende Form, rechts davon schon Papier */
function schlupf(c, k, u, t) {
  const x = kopieX(k, u), q = segel(x), rand = at3(balkenX(u), FT) + 14, sc = K.mix(1.95, 1.3, clamp((x - rand - 60) / 220, 0, 1)), h = 46 * sc;
  const rot = k.rot + Math.sin(t * 5 + k.los * 9) * 0.05, biege = 6 + Math.sin(t * 6 + k.los) * 4;
  if (x - h * 1.25 > rand) { kopie(c, q.x, q.y, rot, sc, biege); return; }
  inside(c, box(rand, -400, 600, 1300, 0), () => kopie(c, q.x, q.y, rot, sc, biege));
  inside(c, box(rand - 60, -400, 60, 1300, 0), () => at(c, q.x, q.y, rot, sc, () => { c.fillStyle = "rgba(240,255,249,.92)"; c.beginPath(); blattForm(biege)(c); c.fill(); }));
  c.save(); c.globalCompositeOperation = "lighter"; glow(c, rand, q.y, 120, "120,255,200", 0.55); c.restore();
  c.beginPath(); c.moveTo(rand, q.y - h - 16); c.lineTo(rand, q.y + h + 16); strich(c, 13, "#1fdc97"); strich(c, 6, "#fff");
}
/** Graue Punktspur der Kopien, vom Strahl bis zum vordersten Blatt */
function punktspur(c, von, bis) {
  let weg = 0, alt = segel(von);
  for (let x = von; x < bis; x += 3) { const p = segel(x); weg += Math.hypot(p.x - alt.x, p.y - alt.y); alt = p; if (weg > 27) { weg = 0; shape(c, ell(p.x, p.y, 6.5), "#e3e7ee", INK, 5); shape(c, ell(p.x, p.y, 6.5), "#e3e7ee", null); } }
}

export default {
  name: "Auf dem Kopierer", satz: "Das Licht kopiert den Ball. Die Papierkopien fliegen mit, aber nur der echte zählt.",
  zeit: 2,
  arena: {
    bg(b, R) {
      b.lineJoin = b.lineCap = "round"; buero(b, R);
      lampe(b); abzug(b, 1482, 10, 166, 190, 0.05, () => at(b, 4, 2, 0, 1.12, () => plattnase(b))); at(b, 1484, -86, -0.06, 1, () => shape(b, box(-34, -11, 68, 22, 3), "#ffd56b", LINIE, 4));   // hängt mit Klebestreifen an der Wand
      gehaeuse(b, R); deckel(b); ausgabe(b, R); glasplatte(b, R);
    },
    mid(c, s) { c.save(); c.lineJoin = c.lineCap = "round"; katze(c, s.t); c.restore(); },
  },
  lage(t) {
    const x = clamp(ballX(t), START, ZIEL - 10);
    return { p: [{ x: 350, h: 0, dir: 1, kick: 0.8, mood: "happy", vx: 0 }, { x: 1128, h: 62 + Math.sin(t * 3) * 8, dir: 1, vx: 0, vy: 0 }], b: { ...bahn(x), r: 38, vx: 0, vy: 0 } };
  },
  hinten(c, s) {
    lichtbalken(c, balkenX(s.t), s.t);
    // Spur des echten Balls
    const bx = s.b.x; for (const [w, col] of [[27, "rgba(255,120,30,.45)"], [13, "#ffb04a"]]) { c.fillStyle = col; c.beginPath(); const n = 24, von = Math.max(START - 20, bx - 330); for (const d of [-1, 1]) for (let i = 0; i <= n; i++) { const k = d < 0 ? i / n : 1 - i / n, q = bahn(von + (bx - von) * k); c.lineTo(q.x, q.y + d * w * k); } c.fill(); }
  },
  vorn(c, s) {
    const t = s.t, u = uhr(t), p = s.p[1];
    c.lineJoin = c.lineCap = "round";
    const da = KOPIEN.filter(k => u > k.los && u < rissZeit(k) + 0.5);
    if (da.length) punktspur(c, at3(balkenX(t), FT) + 50, Math.min(RISS - 60, Math.max(...da.map(k => kopieX(k, u))) - 40));
    // Die Gegnerin springt der Kopie hinterher, nicht dem Ball
    drawHead(c, p.ch, p.x, p.y, 54, { dir: 1, look: -0.55, mood: "sad", t }); K.drawWornShoe(c, null, p.x + 1, p.y + 64, 26, 1, K.COL.p2, 0, t);
    for (const k of da) if (u < rissZeit(k)) schlupf(c, k, u, t);
    echterBall(c, s.b.x, s.b.y, 38, t * 4);
  },
  ganzvorn(c, s) {                                   // vor der Torlinie: Papier zählt nicht
    const u = uhr(s.t); c.lineJoin = c.lineCap = "round";
    for (const k of KOPIEN) riss(c, RISS, segel(RISS).y, u - rissZeit(k));
  },
};
