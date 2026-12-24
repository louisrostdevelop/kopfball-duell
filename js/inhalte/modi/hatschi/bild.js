// Winternacht vor der Burg: Rechts sitzt ein kleiner Drache mit Schnupfen, links das Fußballtor im Burgbogen. Jedes HA ist
// eine Atemwolke, aus der beim Niesen ein Ball wird (oben Eis, unten Feuer). Alles ist auf BREIT Einheiten Feldbreite
// gezeichnet und wächst mit W, damit auch das Vorschaubild (dort gilt eine andere Feldbreite) stimmt
import { back, bei, blit, box, clamp, COL, displayFont, drawBall, drawHead, ell, eo, FT, G, glow, INK, inside, layer, lin, linX, mix, poly, rng, shade, shape, smooth, star, streu, TAU, trn, W, bigText } from "../../zeichnen.js";

const BREIT = 1287, GRUND = 640, STRAFE = 4;   // STRAFE wie in mechanik.js
const EIS = ["#eafffd", "#5cecf0", "#0fa3c4"], FEUER = ["#fff0b8", "#ff9a3d", "#f0452b"], SCHNEE = "#eaf4ff";
const gruen = ["#7bebbd", "#2fc48d", "#168a68"], RED = "#e23b57";
const T = (k, o) => trn("modus.hatschi." + k, o);
const mass = c => { const k = W / BREIT; c.translate(0, G); c.scale(k, k); c.translate(0, -G); };
const imMass = (c, fn) => { c.save(); mass(c); c.lineJoin = c.lineCap = "round"; fn(c); c.restore(); };

// ---------- Hintergrund ----------
function himmel(b, R) {
  const w = R.x1 - R.x0;
  b.fillStyle = lin(b, Math.min(0, R.y0), FT, [[0, "#070f33"], [0.45, "#14307d"], [0.8, "#2f68c9"], [1, "#7fb4ee"]]); b.fillRect(R.x0, R.y0, w, FT - R.y0 + 4);
  const r = rng(41); for (let i = 0; i < 90; i++) { const x = r(R.x0, R.x1), y = r(R.y0, 210), q = r(0.8, 2.4); b.fillStyle = `rgba(255,255,255,${r(0.35, 0.95)})`; b.beginPath(); b.arc(x, y, q, 0, TAU); b.fill(); }
  nordlicht(b);
  // Mond hinter dem Kopf des Drachen, rechts neben dem Platz für die Schrift
  glow(b, 1024, 196, 360, "190,222,255", 0.75); b.fillStyle = "#f4f8ff"; b.beginPath(); b.arc(1024, 196, 128, 0, TAU); b.fill();
  b.fillStyle = "rgba(150,185,235,.45)"; for (const [x, y, q] of [[962, 158, 24], [1048, 112, 15], [942, 226, 13], [1098, 176, 19], [1010, 96, 9]]) { b.beginPath(); b.arc(x, y, q, 0, TAU); b.fill(); }
}
/** Vorhänge aus Licht: grob gerechnet und beim Aufkopieren weich gezogen */
function nordlicht(c, dx = 0) {
  c.save(); c.globalCompositeOperation = "lighter";
  blit(c, layer("hatschi-licht", -260, -330, BREIT + 260, 230, b => {
    for (const [y0, h, f, ph, rgb, k] of [[150, 200, 0.0052, 0.4, "63,224,176", 0.62], [70, 210, 0.0071, 2.2, "92,170,255", 0.4], [186, 130, 0.0086, 4.1, "170,110,255", 0.36], [-90, 220, 0.0045, 1.2, "63,224,176", 0.4]]) for (let x = -260; x < BREIT + 260; x += 5) {
      const y = y0 + Math.sin(x * f + ph) * 46 + Math.sin(x * f * 2.7) * 14, q = k * (0.6 + 0.4 * Math.sin(x * 0.013 + ph * 3)) * (0.86 + 0.14 * Math.sin(x * 0.17 + Math.sin(x * 0.03) * 3));
      if (q > 0.02) { b.fillStyle = lin(b, y - h, y, [[0, `rgba(${rgb},0)`], [0.78, `rgba(${rgb},${q})`], [1, `rgba(${rgb},0)`]]); b.fillRect(x, y - h, 5, h); }
    }
  }, 0.2), dx); c.restore();
}
function berge(b, R) {
  for (const [pts, col, hell, kante] of [
    [[[-120, 200], [90, 120], [260, 236], [420, 150], [560, 250], [700, 172], [840, 262], [1010, 150], [1190, 246], [1330, 160], [1500, 260]], "#4f7fd0", "#cfe2fb", "#28509f"],
    [[[-200, 280], [330, 232], [470, 290], [640, 236], [770, 300], [1120, 250], [1240, 214], [1420, 300]], "#386ac0", "#e6f1ff", "#1d3f88"],
  ]) {
    const P = [[R.x0 - 60, 300], ...pts, [R.x1 + 60, 300]];
    shape(b, q => { q.moveTo(R.x0 - 60, FT + 20); P.forEach(([x, y]) => q.lineTo(x, y)); q.lineTo(R.x1 + 60, FT + 20); }, col, kante, 4);
    // Schattenseite links (das Licht kommt vom Mond), Schneekappen mit gezacktem Rand
    for (const [i, [x, y]] of P.entries()) { const l = P[i - 1], r = P[i + 1]; if (!l || !r || y > l[1] || y > r[1]) continue; b.fillStyle = "rgba(20,44,120,.28)"; b.beginPath(); b.moveTo(x, y); b.lineTo(...l); b.lineTo(l[0], FT + 20); b.lineTo(x + 24, FT + 20); b.lineTo(x - 14, mix(y, FT, 0.5)); b.closePath(); b.fill();
      const k = 0.56, a = [mix(x, l[0], k), mix(y, l[1], k)], e = [mix(x, r[0], k), mix(y, r[1], k)];
      shape(b, poly([[x, y], a, [mix(a[0], x, 0.45), a[1] - 10], [x - 6, mix(a[1], e[1], 0.5) + 8], [mix(e[0], x, 0.45), e[1] - 12], e]), hell, kante, 3);
      b.fillStyle = "rgba(70,112,200,.35)";
      b.beginPath();
      b.moveTo(x, y + 3);
      b.lineTo(a[0] + 4, a[1] - 2);
      b.lineTo(mix(a[0], x, 0.45), a[1] - 12);
      b.lineTo(x - 6, mix(a[1], e[1], 0.5) + 4);
      b.closePath();
      b.fill();
      }
  }
  const r = rng(8); for (let i = 0; i < 26; i++) { const x = R.x0 + (i + r(0.1, 0.9)) * (R.x1 - R.x0) / 26, h = r(34, 74); if (x > 590 && x < 800 && h > 52) continue; tanne(b, x, FT + r(0, 14), h); }
}
function tanne(b, x, y, h) {
  for (let i = 0; i < 3; i++) {
    const yy = y - h * i * 0.27, w = h * (0.34 - i * 0.075);
    shape(b, poly([[x - w, yy], [x, yy - h * 0.5], [x + w, yy]]), "#1f5a72", "#12305c", 3);
    b.fillStyle = "#dcebff";
    b.beginPath();
    b.moveTo(x - w * 0.5, yy - h * 0.25);
    b.lineTo(x, yy - h * 0.5);
    b.lineTo(x + w * 0.42, yy - h * 0.27);
    b.lineTo(x + w * 0.08, yy - h * 0.2);
    b.lineTo(x - w * 0.18, yy - h * 0.28);
    b.closePath();
    b.fill();
  }
}
const SEE = q => {
  q.moveTo(452, 470); q.bezierCurveTo(430, 414, 520, 366, 676, 360); q.bezierCurveTo(800, 354, 936, 366, 978, 408);
  q.bezierCurveTo(1020, 452, 1000, 540, 908, 574); q.bezierCurveTo(800, 606, 640, 602, 556, 580); q.bezierCurveTo(480, 560, 466, 520, 452, 470); q.closePath();
};
/** Gefrorener See: Nordlicht, Berge und Mond spiegeln sich darin, vorn liegt ein Rest Fackelschein */
function see(b) {
  b.save(); b.translate(0, 9); shape(b, SEE, null, "rgba(58,92,172,.55)", 26); b.restore(); shape(b, SEE, null, "#f3f8ff", 20);
  shape(b, SEE, lin(b, 356, 600, [[0, "#2a5bb4"], [0.35, "#1f4a9f"], [0.75, "#2f6bc0"], [1, "#5c97dd"]]), "#7fb0ee", 4);
  inside(b, SEE, () => {
    b.fillStyle = "rgba(18,44,116,.5)"; b.beginPath(); b.moveTo(420, 350);
    for (const [x, y] of [[470, 396], [560, 418], [620, 392], [700, 432], [790, 398], [880, 426], [1000, 388], [1020, 350]]) b.lineTo(x, y);
    b.fill();
    b.save(); b.translate(0, 660); b.scale(1, -0.86); nordlicht(b); nordlicht(b, 60); b.restore();
    b.save(); b.globalCompositeOperation = "lighter"; glow(b, 900, 430, 190, "170,205,255", 0.5, 0.5); glow(b, 470, 560, 170, "255,150,80", 0.4, 0.4); b.restore();
    // Glanz in schrägen Bahnen, Kratzer und Risse
    b.fillStyle = "rgba(255,255,255,.1)"; for (const [x, w] of [[560, 60], [650, 22], [800, 84], [910, 26]]) { b.beginPath(); b.moveTo(x + 90, 350); b.lineTo(x + 90 + w, 350); b.lineTo(x - 90 + w, 610); b.lineTo(x - 90, 610); b.fill(); }
    b.strokeStyle = "rgba(225,240,255,.6)"; b.lineWidth = 2.5; b.beginPath();
    for (const l of [[[600, 560], [640, 536], [628, 510], [676, 492]], [[640, 536], [700, 544]], [[842, 392], [812, 410], [826, 430]], [[520, 440], [566, 452], [590, 440]]]) l.forEach((p, i) => (i ? b.lineTo(...p) : b.moveTo(...p)));
    b.stroke();
    b.strokeStyle = "rgba(235,246,255,.5)";
    b.lineWidth = 3;
    b.beginPath();
    for (const [x, y, l] of [[690, 470, 90], [740, 516, 60], [560, 494, 50], [860, 486, 44], [650, 402, 40]]) { b.moveTo(x, y); b.quadraticCurveTo(x + l / 2, y - 6, x + l, y); } b.stroke();
  });
}
function schneefeld(b, R) {
  const w = R.x1 - R.x0;
  b.fillStyle = lin(b, FT, R.y1, [[0, "#6f9ae2"], [0.3, "#9dbdf0"], [0.7, "#c2d7f8"], [1, "#86a8e2"]]); b.fillRect(R.x0, FT, w, R.y1 - FT);
  // Wehen: lange weiche Rücken mit blauem Schatten
  const r = rng(23);
  for (let i = 0; i < 20; i++) {
    const u = i / 20, y = FT + 14 + u * u * 330, x = r(R.x0, R.x1), l = r(120, 260) * (0.6 + u), h = 5 + u * 12;
    b.fillStyle = `rgba(76,116,196,${0.34 - u * 0.1})`; b.beginPath(); b.ellipse(x, y + h * 0.7, l, h, 0, 0, TAU); b.fill();
    b.fillStyle = `rgba(232,242,255,${0.42 + u * 0.2})`; b.beginPath(); b.ellipse(x - 10, y - 2, l * 0.94, h * 0.75, 0, 0, TAU); b.fill();
  }
  see(b);
  // Fußstapfen des Torwarts und die Torlinie, in den Schnee gestampft
  for (let i = 0; i < 15; i++) { b.fillStyle = "rgba(78,112,190,.42)"; b.beginPath(); b.ellipse(170 + i * 23 + (i * 37 % 11), 655 + (i % 2) * 12 + (i * 13 % 7), 11, 5, 0.1, 0, TAU); b.fill(); }
  b.strokeStyle = "rgba(60,104,190,.55)"; b.lineWidth = 5; b.beginPath(); b.moveTo(128, 604); b.lineTo(104, 690); b.moveTo(128, 604); b.lineTo(420, 604); b.lineTo(452, 690); b.stroke();
  const s = rng(5); for (let i = 0; i < 70; i++) { b.fillStyle = "rgba(255,255,255,.95)"; b.beginPath(); b.arc(s(R.x0, R.x1), s(400, R.y1), s(1, 2.4), 0, TAU); b.fill(); }
}
/** Dunkle Schneewehe ganz vorn: rahmt die Bühne und schiebt das Spielfeld in die Tiefe */
function vordergrund(b, R) {
  glow(b, 250, 650, 400, "255,150,70", 0.5, 0.26);
  const kante = q => { q.moveTo(R.x0, 672); q.bezierCurveTo(120, 668, 260, 704, 520, 702); q.bezierCurveTo(760, 700, 960, 694, 1090, 680); q.bezierCurveTo(1180, 671, 1240, 666, R.x1, 668); };
  b.fillStyle = lin(b, 664, R.y1, [[0, "#4a74c4"], [1, "#1d3a86"]]); b.beginPath(); kante(b); b.lineTo(R.x1, R.y1); b.lineTo(R.x0, R.y1); b.fill();
  b.strokeStyle = "rgba(214,229,255,.8)"; b.lineWidth = 5; b.beginPath(); kante(b); b.stroke();
}
/** Mauerwerk im Verband auf einer Form */
function steine(b, pfad, x0, y0, x1, y1, h, seed) {
  inside(b, pfad, () => {
    const r = rng(seed);
    for (let j = 0, y = y0; y < y1; y += h, j++) for (let x = x0 - (j % 2) * h; x < x1; x += h * 2) {
      const q = r();
      if (q < 0.3) { b.fillStyle = q < 0.14 ? "rgba(190,186,240,.2)" : "rgba(28,24,84,.22)"; b.fillRect(x + 1, y + 1, h * 2 - 2, h - 2); } b.strokeStyle = "rgba(34,30,92,.5)";
      b.lineWidth = 2.5;
      b.strokeRect(x, y, h * 2, h);
    }
  });
}
/** Schneekappe auf einer Kante: oben rund, unten mit Zungen */
const kappe = (b, x, y, w, h = 13, lw = 4) => shape(b, q => {
  q.moveTo(x - 5, y + 4); q.quadraticCurveTo(x - 4, y - h, x + w * 0.3, y - h); q.lineTo(x + w * 0.72, y - h * 1.1); q.quadraticCurveTo(x + w + 5, y - h, x + w + 5, y + 4);
  const n = Math.max(2, Math.round(w / 17)), d = (w + 10) / n;
  for (let i = 0; i < n; i++) { const X = x + w + 5 - i * d; q.quadraticCurveTo(X - d / 2, y + (i % 2 ? 17 : 8), X - d, y + 4); }
  q.closePath();
}, SCHNEE, INK, lw);
const STEIN = [[0, "#a29cdc"], [1, "#5d57a0"]];
function zinne(b, x, y, w, h) { const p = box(x, y - h, w, h + 8, 3); shape(b, p, lin(b, y - h, y, [[0, "#aaa4e2"], [1, "#8982c6"]]), INK, 4.5); kappe(b, x, y - h, w, 11); }
function turm(b, x, y, w, h, dach, seed) {
  const p = box(x, y, w, h, 2); shape(b, p, linX(b, x, x + w, [[0, "#5a549c"], [0.6, "#8780c6"], [1, "#a8a2e0"]]), INK, 5); steine(b, p, x, y, x + w, y + h, 16, seed);
  shape(b, box(x - 9, y - 4, w + 18, 18, 4), "#8780c6", INK, 4.5);
  const m = x + w / 2; shape(b, poly([[x - 18, y], [m, y - dach], [x + w + 18, y]]), linX(b, x - 18, x + w + 18, [[0, "#a32447"], [0.55, RED], [1, "#ff6f7d"]]), INK, 5);
  shape(b, q => {
    q.moveTo(m, y - dach); q.lineTo(m + w * 0.33, y - dach * 0.47); q.quadraticCurveTo(m + w * 0.2, y - dach * 0.36, m + w * 0.1, y - dach * 0.5);
    q.quadraticCurveTo(m, y - dach * 0.3, m - w * 0.12, y - dach * 0.48); q.quadraticCurveTo(m - w * 0.24, y - dach * 0.34, m - w * 0.34, y - dach * 0.46);
    q.closePath();
  }, SCHNEE, INK, 4);
}
function fenster(b, x, y, w, h) {
  glow(b, x, y, w * 3, "255,190,90", 0.55);
  const p = q => { q.moveTo(x - w / 2, y + h / 2); q.lineTo(x - w / 2, y - h * 0.15); q.arc(x, y - h * 0.15, w / 2, Math.PI, 0); q.lineTo(x + w / 2, y + h / 2); q.closePath(); };
  shape(b, p, lin(b, y - h / 2, y + h / 2, [[0, "#fff0ae"], [1, "#ffb347"]]), INK, 4);
  b.strokeStyle = INK;
  b.lineWidth = 3;
  b.beginPath();
  b.moveTo(x, y - h * 0.5);
  b.lineTo(x, y + h / 2);
  b.moveTo(x - w / 2, y);
  b.lineTo(x + w / 2, y);
  b.stroke();
}

/**
 * Wie weit die Türme tiefer sitzen, wenn am breiten Handy oben Himmel fehlt: Sonst liegt die Anzeige auf den Dächern. q ist das
 * sichtbare Rechteck (R in bg, s in mid); y0 - x0 ist in beiden gleich, der Rand ringsum hebt sich darin auf
 */
const senke = q => clamp((q.y0 - q.x0) / (W / BREIT) - 20, 0, 88);
// Torhaus: Bogen um das Fußballtor. TOR: vorderer Pfosten steht auf der Torlinie der Physik
const TOR = { x: 112, hin: 4, y: 434, dx: 16, dy: -44 }, BOGEN = q => { q.moveTo(-34, 660); q.lineTo(-34, 470); q.arc(59, 470, 93, Math.PI, 0); q.lineTo(152, 646); q.closePath(); };
function burgHinten(b, tief) {
  turm(b, 62, 158 + tief, 104, 230 - tief, 116, 3); fenster(b, 114, 214 + tief, 24, 40);
  const p = box(150, 262, 120, 110, 2); shape(b, p, "#756eb6", INK, 5); steine(b, p, 150, 262, 270, 372, 16, 9); kappe(b, 146, 262, 128, 16, 5); fenster(b, 196, 312, 20, 32);
  const t2 = tief * 0.7; turm(b, 262, 232 + t2, 66, 130 - t2, 92, 4); fenster(b, 295, 278 + t2, 18, 32);
}
function wehrgang(b) {
  // dunkel und ruhig: davor fliegen die hohen Bälle
  const m = box(226, 352, 224, 168, 2); shape(b, m, lin(b, 352, 520, [[0, "#6a64ae"], [1, "#37327a"]]), INK, 5);
  b.globalAlpha = 0.5; steine(b, m, 226, 352, 450, 520, 21, 12); b.globalAlpha = 1;
  for (const x of [284, 370]) { b.fillStyle = "#17153f"; b.beginPath(); box(x - 4, 408, 9, 38, 4)(b); b.fill(); }
}
function torhaus(b) {
  b.fillStyle = "rgba(52,88,168,.5)"; b.beginPath(); b.ellipse(344, 520, 166, 18, 0, 0, TAU); b.ellipse(140, 646, 190, 16, 0, 0, TAU); b.fill();
  shape(b, q => { q.moveTo(222, 524); q.quadraticCurveTo(264, 492, 316, 510); q.quadraticCurveTo(372, 490, 412, 508); q.quadraticCurveTo(462, 500, 474, 528); q.closePath(); }, "#a9c4f0", "#4f78c6", 3);
  // Zinnen des Wehrgangs
  for (const x of [240, 328, 416]) zinne(b, x, 356, 32, 30);
  shape(b, poly([[196, 344], [230, 352], [230, 612], [196, 652]]), lin(b, 344, 640, [[0, "#4b4590"], [1, "#322d6c"]]), INK, 5);
  const front = q => { q.rect(-90, 344, 286, 310); }; shape(b, front, lin(b, 344, 650, STEIN), INK, 5.5); steine(b, front, -90, 344, 196, 654, 25, 31);
  // Bogen: innen warmes Fackellicht
  shape(b, BOGEN, lin(b, 377, 650, [[0, "#2a1238"], [0.5, "#6d2436"], [1, "#c8613a"]]), INK, 5);
  inside(b, BOGEN, () => {
    glow(b, 20, 600, 150, "255,190,96", 0.8);
    b.fillStyle = "rgba(40,12,40,.34)";
    for (let y = 470; y < 640; y += 26) b.fillRect(-34, y, 200, 3);
    b.fillStyle = "#b5713f";
    b.beginPath();
    b.moveTo(-40, 660);
    b.lineTo(-40, 606);
    b.lineTo(160, 594);
    b.lineTo(160, 660);
    b.fill();
  });
  b.save();
  b.lineCap = "butt";
  b.lineWidth = 17;
  b.strokeStyle = "#b9b4ec";
  b.beginPath();
  b.moveTo(160, 652);
  b.lineTo(160, 470);
  b.arc(59, 470, 101, 0, Math.PI, true);
  b.stroke();
  b.strokeStyle = "rgba(34,30,92,.75)";
  b.lineWidth = 3;
  for (let i = 0; i <= 8; i++) { const a = -Math.PI * i / 8; b.beginPath(); b.moveTo(59 + Math.cos(a) * 93, 470 + Math.sin(a) * 93); b.lineTo(59 + Math.cos(a) * 110, 470 + Math.sin(a) * 110); b.stroke(); } for (let y = 500; y < 640; y += 30) {
    b.beginPath();
    b.moveTo(152, y);
    b.lineTo(168, y);
    b.stroke();
  }
  b.lineWidth = 4.5; b.strokeStyle = INK; b.beginPath(); b.moveTo(152, 652); b.lineTo(169, 652); b.lineTo(169, 470); b.arc(59, 470, 110, 0, Math.PI, true); b.stroke(); b.restore();
  for (const x of [-46, 58, 158]) zinne(b, x, 348, 36, 32);
  // Torrahmen hinten und das Netz an Dach und Rückseite
  const { x, hin, y, dx, dy } = TOR;
  b.save();
  b.beginPath();
  BOGEN(b);
  b.clip();
  netz(b, [[x, y], [x + dx, y + dy], [hin + dx, y + dy], [hin, y]], 0.5);
  netz(b, [[x + dx, y + dy], [hin + dx, y + dy], [hin + dx, GRUND + dy], [x + dx, GRUND + dy]], 0.45);
  stange(b, [[x + dx, GRUND + dy], [x + dx, y + dy], [hin - 40, y + dy]], 9);
  stange(b, [[x, y], [x + dx, y + dy]], 9);
  b.restore();
}
/** Netz über einem Viereck; beule(u, v) verschiebt */
function netz(c, [A, B, C, D], a, beule = null) {
  c.strokeStyle = `rgba(255,255,255,${a})`;
  c.lineWidth = 2;
  const n = 7, p = (u, v) => { const x = mix(mix(A[0], B[0], u), mix(D[0], C[0], u), v), y = mix(mix(A[1], B[1], u), mix(D[1], C[1], u), v); return [x + (beule ? beule(u, y) : 0), y]; };
  for (const d of [1, -1]) {
    c.beginPath();
    for (let k = -n; k <= n * 2; k++) { let an = false; for (let i = 0; i <= 10; i++) { const v = i / 10, u = (k + d * v * n * 1.3) / n; if (u < 0 || u > 1) { an = false; continue; } const q = p(u, v); if (an) c.lineTo(...q); else { c.moveTo(...q); an = true; } } } c.stroke();
  }
}
/** Rohr mit rot-gelben Ringen */
function stange(c, pts, w) {
  const zug = () => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); };
  c.save();
  c.lineCap = "round";
  zug();
  c.lineWidth = w + 8;
  c.strokeStyle = INK;
  c.stroke();
  c.lineWidth = w;
  c.strokeStyle = "#ffd23f";
  c.stroke();
  c.lineCap = "butt";
  c.setLineDash([w * 1.5, w * 1.5]);
  c.strokeStyle = RED;
  c.stroke();
  c.setLineDash([]);
  c.lineCap = "round";
  c.lineWidth = w * 0.22;
  c.strokeStyle = "rgba(255,255,255,.75)";
  c.translate(-w * 0.2, -w * 0.2);
  zug();
  c.stroke();
  c.restore();
}

// ---------- Haltung des Drachen aus dem Spielstand ----------
const luft = k => 1 - 0.52 ** k;   // so weit hat er nach k-mal HA eingeatmet
/** { ein Luft geholt, los nach vorn geschnellt, art Gesicht, … } aus z; ohne Bewegung (ruhig) stehen die Haltungen still */
function haltung(z, t, ruhig) {
  const P = { ein: 0, los: 0, art: "matt", stufe: z.gross || z.t > 30 ? 2 : z.t > 15 ? 1 : 0, gross: z.gross, nase: z.nase, treff: z.nase < 0.9 && z.voll, tuch: 0, schlaf: 0, rueck: 0, atem: ruhig ? 0 : Math.sin(t * 2.2), zitter: 0 };
  const stoss = z.schuss < 0.05 ? z.schuss / 0.05 : Math.exp(-(z.schuss - 0.05) * (z.ph === 2 ? 3 : 6));
  if (z.ph === 1) { const k = ruhig ? 1 : smooth(z.pt / (z.pd * 0.55)); P.ein = mix(luft(z.k - 1) * 0.92, luft(z.k), k) * (ruhig ? 1 : 1 - 0.08 * smooth((z.pt / z.pd - 0.55) / 0.45)); P.art = "holt"; P.zitter = z.k > 1 ? luft(z.k) : 0; }
  else if (z.ph === 2) { const vor = smooth(z.pt / 0.11), offen = z.baelle.some(b => b.ph === 0); P.ein = luft(z.n) * (1 - vor); P.los = vor * Math.max(offen || z.pt < 0.12 ? 0.34 : 0, stoss); P.art = "niest"; }
  else if (z.ph === 3) { const k = smooth(z.pt / 0.6); P.ein = luft(z.n) * (1 - k); P.zitter = 1 - k; P.art = z.pt < 0.45 ? "holt" : "erleichtert"; }
  else if (z.ph === 4) { P.art = z.pt > 0.7 ? "schlaf" : "scham"; P.tuch = smooth(z.pt / 0.5); P.schlaf = smooth((z.pt - 0.5) / 0.6); }
  else { P.los = z.schuss < 2 ? stoss : 0; P.art = z.w && z.schuss < 0.25 ? "niest" : z.schuss < 1.2 ? "scham" : "matt"; }
  if (P.treff && z.ph !== 2) P.art = "getroffen";
  if (z.nase < 0.6) P.rueck = (z.voll ? 0.34 : 0.12) * Math.sin(Math.min(1, z.nase / 0.6) * Math.PI) * (ruhig ? 0 : 1);
  if (ruhig) { P.zitter = 0; P.los = P.los > 0.3 ? 1 : 0; }
  // vor dem Riesennieser bläst er sich mit jedem HA weiter auf wie ein Ballon; nach dem ersten Abschuss entweicht die Luft
  P.ballon = !P.gross || z.ph > 2 ? 0 : z.ph === 1 ? (z.k - 1 + (ruhig ? 1 : smooth(z.pt / (z.pd * 0.6)))) / z.n : z.ph === 2 ? 1 - 0.6 * smooth(z.pt / 0.3) : 0.4 * (1 - smooth(z.pt / 0.4));
  P.gr = 1 + 0.05 * P.ballon; P.dick = 0.42 * P.ballon;
  return P;
}
const RUHE = { t: 0, rest: 45, ph: 0, pt: 0, k: 0, n: 0, w: 0, schuss: 9, nase: 9, netz: 9, halt: 9, lobT: 9, gross: 0, voll: 0, baelle: [] };

// ---------- Drache ----------
const FUSS = [1114, 640], HALS = [-6, -196], KS = 0.9;
/** Schlauch entlang einer Kurve, der von w0 auf w1 dünner wird */
const schlauch = ([a, b, d, e], w0, w1) => q => {
  const L = [], M = [];
  for (let i = 0; i <= 12; i++) {
    const u = i / 12, v = 1 - u, f = k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * d[k] + u * u * u * e[k],
    g = k => v * v * (b[k] - a[k]) + 2 * v * u * (d[k] - b[k]) + u * u * (e[k] - d[k]),
    l = Math.hypot(g(0), g(1)) || 1, w = mix(w0, w1, u);
    L.push([f(0) - g(1) / l * w, f(1) + g(0) / l * w]); M.unshift([f(0) + g(1) / l * w, f(1) - g(0) / l * w]);
  }
  [...L, ...M].forEach((p, i) => (i ? q.lineTo(...p) : q.moveTo(...p)));
  q.closePath();
};
/** Mehrere Teile als eine einzige Form: erst alle Konturen, dann alle Flächen */
function einsatz(c, teile, farbe, lw) { c.lineWidth = lw * 2; c.strokeStyle = INK; for (const p of teile) { c.beginPath(); p(c); c.stroke(); } c.fillStyle = farbe; for (const p of teile) { c.beginPath(); p(c); c.fill(); } }
const kopfDreh = P => 0.6 * P.ein - 0.5 * P.los - 0.2 * P.schlaf + P.rueck + P.atem * (0.012 + 0.03 * P.schlaf);
/** Der Körper kippt als Scherung: Die Füße bleiben am Boden, die Brust geht zurück oder schnellt vor */
const lehne = P => 0.2 * P.ein * (1 - 1.7 * P.ballon) - 0.38 * P.los;
const streck = P => [(1 + 0.12 * P.ein + P.dick + 0.04 * P.los) * P.gr, (1 + 0.06 * P.ein - 0.12 * P.los - 0.07 * P.schlaf + P.atem * (0.008 + 0.012 * P.schlaf)) * P.gr];
const halsOrt = P => { const [sx, sy] = streck(P); return [FUSS[0] + HALS[0] * sx - HALS[1] * sy * lehne(P), FUSS[1] + HALS[1] * sy]; };
const kopfOrt = P => { const [x, y] = halsOrt(P); return [x + 14 * P.ein - 30 * P.los, y + 12 * P.ein + 10 * P.los]; };
/** Punkt am Kopf (x, y im Kopfmaß) -> Welt */
function amKopf(P, x, y) { const a = kopfDreh(P), k = KS * P.gr, [X, Y] = kopfOrt(P); return [X + (x * Math.cos(a) - y * Math.sin(a)) * k, Y + (x * Math.sin(a) + y * Math.cos(a)) * k]; }

function drache(c, P, t, s) {
  const zit = P.zitter ? Math.sin(t * 34) * 2.2 * P.zitter : 0, [sx, sy] = streck(P), lag = s.calm ? P.los : P.lag ?? P.los;
  c.fillStyle = "rgba(38,66,140,.42)"; c.beginPath(); c.ellipse(FUSS[0] + 4 - P.los * 30, 646, 190 + 60 * P.ballon, 20, 0, 0, TAU); c.fill();
  c.save(); c.translate(zit, 0); c.save(); c.translate(...FUSS);
  // Schwanz und Flügel hinter dem Körper
  const schw = [[70, -22], [128, 26], [172, -36 - 20 * P.ein], [122 - 20 * lag, -108 - 26 * P.ein]];
  shape(c, q => { const [x, y] = schw[3]; q.moveTo(x + 14, y + 16); q.quadraticCurveTo(x + 34, y - 26, x - 4, y - 48); q.quadraticCurveTo(x - 44, y - 26, x - 16, y + 10); q.closePath(); }, "#ff8f3d", INK, 6);
  einsatz(c, [schlauch(schw, 40, 13)], lin(c, -130, 20, [[0, gruen[1]], [1, gruen[2]]]), 6);
  c.transform(sx, 0, -lehne(P) * sy, sy, 0, 0);
  fluegel(c, 52, -138, -0.45 - 0.5 * P.ein + 0.9 * lag, 0.78, "#d9682a");
  const brust = -26 * P.ein, vorderkante = q => { q.moveTo(-92, 0); q.bezierCurveTo(-136 + brust, -40, -126 + brust * 1.5, -126, -70 + brust * 0.6, -178); };
  const korper = q => { vorderkante(q); q.bezierCurveTo(-36, -212, 44, -212, 76, -176); q.bezierCurveTo(128, -118, 142, -40, 110, 0); q.closePath(); };
  const hals = q => { q.ellipse(HALS[0], HALS[1] + 6, 60, 56, 0, 0, TAU); };
  einsatz(c, [korper, hals], lin(c, -230, 0, [[0, gruen[1]], [0.45, gruen[1]], [1, gruen[2]]]), 6);
  // Schatten rechts, Bauch entlang derselben Außenkante wie der Körper (spart das Beschneiden)
  c.fillStyle = "rgba(10,70,70,.2)"; c.beginPath(); c.moveTo(76, -176); c.bezierCurveTo(128, -118, 142, -40, 110, 0); c.lineTo(62, 0); c.bezierCurveTo(96, -60, 88, -130, 60, -188); c.fill();
  const rechts = q => { q.lineTo(-56 + brust * 0.6, -186); q.bezierCurveTo(-14, -190, 18, -160, 22, -112); q.bezierCurveTo(28, -50, 16, -10, 0, 0); };
  c.fillStyle = "#ffe9b0"; c.beginPath(); vorderkante(c); rechts(c); c.fill();
  c.beginPath(); rechts(c); c.strokeStyle = "#c98f4a"; c.lineWidth = 4; c.stroke();
  c.strokeStyle = "rgba(214,150,76,.7)";
  c.lineWidth = 5;
  c.beginPath();
  for (const [y, l, m] of [[-24, -101, 8], [-58, -112, 13], [-92, -111, 17], [-126, -100, 14], [-158, -82, 2]]) { const e = l + brust * 1.12 * Math.sin(-y / 190 * Math.PI); c.moveTo(e, y - 4); c.quadraticCurveTo((e + m) / 2, y + 13, m, y - 7); } c.stroke();
  fluegel(c, 70, -146, -0.36 - 0.42 * P.ein + 1.2 * lag, 0.9, "#ff9a3d");
  arm(c, P, t, s);
  c.restore();
  kopf(c, P, t, s);
  schal(c, P, lag, t, s);
  c.restore();
  for (const [x, y, k] of [[FUSS[0] + 66 + 14 * P.ballon, 631, 0.94], [FUSS[0] - 62 - 26 * P.ballon, 630, 1.06]]) tatze(c, x - P.los * 8, y, k);
}
// Flügel, Tatzen und Hörner verformen sich nicht: Zwischenbilder sparen Zeit
const fluegelBild = col => layer("hatschi-fluegel" + col, -14, -124, 128, 30, c => {
  shape(c, q => {
    q.moveTo(-8, 14); q.bezierCurveTo(4, -40, 40, -92, 104, -118); q.quadraticCurveTo(98, -92, 122, -74); q.quadraticCurveTo(98, -62, 102, -34);
    q.quadraticCurveTo(74, -38, 62, -6); q.quadraticCurveTo(36, -14, 16, 24); q.closePath();
  }, col, INK, 6);
  c.strokeStyle = shade("#c9571f", -0.1); c.lineWidth = 4; c.beginPath(); c.moveTo(8, 4); c.quadraticCurveTo(44, -58, 94, -104); c.moveTo(20, -4); c.quadraticCurveTo(60, -48, 104, -70); c.stroke();
});
const fluegel = (c, x, y, rot, k, col) => bei(c, x, y, rot, k, () => blit(c, fluegelBild(col)));
const tatzenBild = () => layer("hatschi-tatze", -80, -44, 72, 24, c => {
  shape(c, q => { q.moveTo(56, 14); q.bezierCurveTo(66, -34, -10, -44, -48, -18); q.bezierCurveTo(-80, -4, -70, 16, -48, 16); q.closePath(); }, lin(c, -40, 14, [[0, "#4fd8a4"], [1, gruen[2]]]), INK, 6);
  for (const d of [0, 1, 2]) shape(c, ell(-58 + d * 24, 9, 9, 8), "#fff8e4", INK, 4);
});
const tatze = (c, x, y, k) => bei(c, x, y, 0, k, () => blit(c, tatzenBild()));
const hornBild = () => layer("hatschi-horn", -28, -72, 40, 20, c => {
  shape(c, q => { q.moveTo(-22, 14); q.bezierCurveTo(-22, -26, -2, -56, 34, -66); q.bezierCurveTo(26, -36, 28, -12, 22, 14); q.closePath(); }, "#ffe9b0", INK, 6.5);
  c.strokeStyle = "#d8a75c"; c.lineWidth = 4; c.beginPath(); c.moveTo(-14, -10); c.quadraticCurveTo(2, -4, 20, -12); c.moveTo(-6, -30); c.quadraticCurveTo(6, -24, 20, -32); c.stroke();
});
/** Nahe Pfote: hängt matt, geht beim Einatmen hoch, fliegt beim Niesen nach hinten, hält am Ende das Taschentuch */
function arm(c, P, t, s) {
  const S = [22, -128], mk = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
  let h = mk(mk([-66, -74], [-148 + 74 * P.ballon, -150 + 20 * P.ballon], P.ein), [40, -62], P.los); h = mk(h, [-112, -112], P.tuch); if (P.art === "erleichtert") h = [-126, -158];
  if (P.tuch > 0.2) bei(c, h[0] - 22, h[1] + 26, 0.12 + (s.calm ? 0 : Math.sin(t * 2.4) * 0.04), smooth(P.tuch * 1.4 - 0.3), () => {
    shape(c, q => { q.moveTo(-34, -30); q.quadraticCurveTo(-10, -44, 12, -34); q.lineTo(40, -26); q.quadraticCurveTo(32, 4, 42, 34); q.quadraticCurveTo(14, 26, 4, 46); q.quadraticCurveTo(-14, 28, -40, 38); q.quadraticCurveTo(-28, 2, -34, -30); q.closePath(); }, "#fff", INK, 5.5);
    c.strokeStyle = "#7fb8ff";
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(-24, 24);
    c.quadraticCurveTo(2, 14, 28, 20);
    c.moveTo(-22, -16);
    c.quadraticCurveTo(4, -24, 28, -14);
    c.stroke();
  });
  const e = [mix(S[0], h[0], 0.5) - 6, mix(S[1], h[1], 0.5) + 30], zug = () => { c.beginPath(); c.moveTo(...S); c.quadraticCurveTo(...e, ...h); };
  zug(); c.lineWidth = 42; c.strokeStyle = INK; c.stroke(); shape(c, ell(h[0], h[1], 20), "#3ad19a", INK, 6);
  c.fillStyle = gruen[1]; c.beginPath(); c.arc(S[0] + 8, S[1] - 2, 25, 0, TAU); c.fill(); zug(); c.lineWidth = 30; c.strokeStyle = "#3ad19a"; c.stroke();
}
function schal(c, P, lag, t, s) {
  const x = 0, y = 6, w = s.calm ? 0 : Math.sin(t * 2.6) * 5; c.save(); c.translate(...halsOrt(P)); c.rotate(lehne(P) * 0.9); c.scale(P.gr, P.gr);
  // loses Ende: fliegt beim Niesen verzögert nach hinten hoch
  const a = 1.25 - 1.45 * lag + 0.25 * P.ein;
  bei(c, x + 46, y + 6, a, 1, () => {
    const p = q => { q.moveTo(-4, -20); q.bezierCurveTo(34, -26, 66, -10 + w, 112, -20 + w * 2); q.lineTo(116, 20 + w * 2); q.bezierCurveTo(70, 26 + w, 34, 14, -4, 20); q.closePath(); };
    shape(c, p, "#c42a48", INK, 6);
    c.lineCap = "butt";
    c.strokeStyle = "#fff";
    c.lineWidth = 12;
    for (const [X, o, u] of [[58, -13, 18], [86, -14, 18]]) { c.beginPath(); c.moveTo(X, o + w * X / 60); c.lineTo(X, u + w * X / 60); c.stroke(); } c.lineCap = "round";
    c.strokeStyle = INK;
    c.lineWidth = 4;
    for (const d of [-10, 2, 13]) { c.beginPath(); c.moveTo(114, d + w * 2); c.lineTo(126, d + w * 2 + 2); c.stroke(); }
  });
  const zug = () => { c.beginPath(); c.moveTo(x - 66, y - 8); c.bezierCurveTo(x - 40, y + 30, x + 40, y + 32, x + 66, y - 10); };
  zug(); c.lineWidth = 56; c.strokeStyle = INK; c.stroke(); zug(); c.lineWidth = 44; c.strokeStyle = RED; c.stroke();
  c.strokeStyle = "#fff";
  c.lineWidth = 11;
  c.lineCap = "butt";
  for (const u of [-46, -16, 16, 46]) { const yy = y + 21 - Math.abs(u) * Math.abs(u) * 0.0095; c.beginPath(); c.moveTo(x + u - u * 0.12, yy - 21); c.lineTo(x + u + u * 0.12, yy + 21); c.stroke(); } c.lineCap = "round";
  zug(); c.save(); c.translate(0, -14); c.lineWidth = 7; c.strokeStyle = "rgba(255,255,255,.22)"; c.stroke(); c.restore(); c.restore();
}
function kopf(c, P, t, s) {
  const { ein, los, art } = P, auf = clamp(0.1 + 0.5 * ein + 1.0 * los - (0.05 * P.schlaf), 0, 1), bk = clamp(ein * 1.1 - los * 0.5, 0, 1.1) + 0.7 * P.ballon * (1 - los);
  c.save(); c.translate(...kopfOrt(P)); c.rotate(kopfDreh(P)); c.scale(KS * P.gr, KS * P.gr);
  // Hörner, Kamm und Ohr hinter der Kopfform
  const ohr = -0.25 + 0.75 * (P.lag ?? los) - 0.35 * ein;
  for (const [x, y, k, r] of [[-34, -236, 0.86, -0.18], [26, -222, 1, 0.12]]) bei(c, x, y, r, k, () => blit(c, hornBild()));
  bei(c, 62, -146, ohr * 0.5, 1, () => shape(c, q => { q.moveTo(-6, -60); q.quadraticCurveTo(38, -68, 42, -32); q.quadraticCurveTo(60, -22, 42, 8); q.quadraticCurveTo(58, 26, 30, 50); q.lineTo(-2, 56); q.closePath(); }, "#ff8f3d", INK, 6));
  const K = [-80, -74], oben = q => {
    q.moveTo(58, -24);
    q.bezierCurveTo(104, -90, 94, -208, 8, -238);
    q.bezierCurveTo(-58, -260, -122, -238, -150, -190);
    q.bezierCurveTo(-184, -186, -206, -182, -224, -170);
    q.bezierCurveTo(-266, -146, -264, -88, -234, -74);
    q.bezierCurveTo(-190, -60, -130, -62, -84, -74);
    q.bezierCurveTo(-64, -60, -62, -26, -56, 26);
    q.lineTo(56, 30);
    q.closePath();
  };
  const wange = ell(-54, -92, 36 + 26 * bk, 34 + 24 * bk), kiefer = q => {
    const a = -0.62 * auf, d = ([x, y]) => { const X = x - K[0], Y = y - K[1]; return [K[0] + X * Math.cos(a) - Y * Math.sin(a), K[1] + X * Math.sin(a) + Y * Math.cos(a)]; }, f = p => p.flatMap(d);
    q.moveTo(...d([-62, -92]));
    q.bezierCurveTo(...f([[-110, -70], [-168, -66], [-212, -70]]));
    q.bezierCurveTo(...f([[-236, -46], [-200, -14], [-146, -10]]));
    q.bezierCurveTo(...f([[-100, -4], [-62, -8], [-26, -26]]));
    q.closePath();
  };
  const haut = lin(c, -250, 10, [[0, gruen[0]], [0.4, gruen[1]], [1, "#1fa67b"]]);
  einsatz(c, [kiefer, oben, wange], haut, 6.5);
  // Rachen: weich, rund, kein Schlund zum Fürchten
  if (auf > 0.12) {
    const a = -0.62 * auf, X = -212 - K[0], Y = -70 - K[1], sp = [K[0] + X * Math.cos(a) - Y * Math.sin(a), K[1] + X * Math.sin(a) + Y * Math.cos(a)];
    const mund = q => {
      q.moveTo(-84, -78);
      q.bezierCurveTo(-130, -66, -190, -64, -230, -76);
      q.quadraticCurveTo(-246, mix(-76, sp[1], 0.5), sp[0] + 6, sp[1] + 6);
      q.quadraticCurveTo(mix(sp[0], K[0], 0.5), mix(sp[1], K[1], 0.5) + 22, -84, -78);
      q.closePath();
    };
    shape(c, mund, "#7d1f3f", INK, 5);
    inside(c, mund, () => {
      if (los > 0.05) glow(c, -130, -50, 90, "255,190,80", 0.9 * los);
      shape(c, ell(mix(sp[0], K[0], 0.42), mix(sp[1], K[1], 0.42) + 16, 46, 20, a - 0.1), "#ff8fa3", "#b8425f", 4);
      c.fillStyle = "#fffdf2";
      for (const x of [-212, -186]) { c.beginPath(); box(x - 9, -84, 18, 26, 8)(c); c.fill(); }
    });
  } else { c.strokeStyle = INK;
  c.lineWidth = 6;
  c.beginPath();
  c.moveTo(-228, -74);
  c.bezierCurveTo(-190, -60, -130, -62, -84, -74);
  if (art === "matt" || art === "scham") c.quadraticCurveTo(-66, -70, -58, -54);
  else c.quadraticCurveTo(-70, -80, -66, -92);
  c.stroke();
  }
  // Glanz, Schuppen, Wangenröte
  c.fillStyle = "rgba(255,255,255,.34)"; c.beginPath(); c.ellipse(-26, -214, 44, 13, -0.12, 0, TAU); c.fill(); c.beginPath(); c.ellipse(-206, -166, 20, 7, -0.3, 0, TAU); c.fill();
  c.fillStyle = "rgba(14,110,86,.4)"; for (const [x, y, r] of [[48, -150, 11], [62, -118, 8], [40, -96, 9]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  c.fillStyle = "rgba(255,142,150,.8)"; c.beginPath(); c.ellipse(-52, -104, 26 + 14 * bk, 15 + 9 * bk, 0, 0, TAU); c.fill();
  augen(c, P, t, s);
  nase(c, P, t, s);
  c.restore();
}
function augen(c, P, t, s) {
  const { art, ein } = P, A = [[-138, -184, 0.8], [-78, -176, 1]];
  for (const [i, [x, y, k]] of A.entries()) bei(c, x, y, 0, k, () => {
    if (art === "niest" || (art === "getroffen" && i === 1)) { c.strokeStyle = INK; c.lineWidth = 11; c.beginPath(); const d = i ? 1 : -1; c.moveTo(22 * d, -22); c.lineTo(-18 * d, 2); c.lineTo(22 * d, 22); c.stroke(); return; }
    const zu = !s.calm && art === "matt" && Math.sin(t * 1.1) > 0.985;
    if (art === "schlaf" || zu) { c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); c.arc(0, -8, 26, 0.35, Math.PI - 0.35); c.stroke(); return; }
    const p = ell(0, 0, 32, 37); shape(c, p, "#fff", INK, 6);
    const holt = art === "holt", px = holt ? -13 : art === "scham" ? 9 : art === "getroffen" ? -14 : -14, py = holt ? 10 : art === "scham" ? 15 : art === "getroffen" ? 13 : 8, gr = holt ? 11 + 3 * (1 - ein) : 15;
    c.fillStyle = INK;
    c.beginPath();
    c.ellipse(px, py, gr, gr * 1.2, 0, 0, TAU);
    c.fill();
    c.fillStyle = "#fff";
    c.beginPath();
    c.arc(px - gr * 0.3, py - gr * 0.5, gr * 0.36, 0, TAU);
    c.arc(px + gr * 0.4, py + gr * 0.4, gr * 0.18, 0, TAU);
    c.fill();
    // Tränensee unten und Lid oben als Abschnitte der Augenform
    c.fillStyle = "rgba(127,227,255,.75)"; c.beginPath(); c.ellipse(0, 0, 32, 37, 0, 0.75, Math.PI - 0.75); c.fill();
    const lid = art === "matt" ? 0.4 : art === "scham" ? 0.24 : art === "erleichtert" ? 0.5 : 0, w = Math.asin(1 - 2 * lid), sl = i ? 0.26 : -0.26;   // schräge Lider: müde statt grimmig
    if (lid) { c.beginPath(); c.ellipse(0, 0, 32, 37, 0, Math.PI + w + sl, TAU - w + sl); c.closePath(); c.fillStyle = "#29b07f"; c.fill(); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); }
    shape(c, p, null, INK, 6);
  });
  // Brauen: hoch und schräg beim Luftholen, besorgt danach
  const hoch = art === "holt" ? 2 + 6 * ein : 0, sch = art === "niest" ? 0.35 : art === "scham" || art === "holt" || art === "getroffen" || art === "matt" ? -0.34 : -0.12;
  for (const [i, [x, y, k]] of A.entries()) bei(c, x, y - 46 * k - hoch + (art === "niest" ? 14 : 0), (i ? -1 : 1) * sch, k, () => {
    c.strokeStyle = "#0c5c48";
    c.lineWidth = 12;
    c.beginPath();
    c.moveTo(-22, 0);
    c.quadraticCurveTo(0, -8, 22, 0);
    c.stroke();
  });
  // Tränen
  if (art === "holt" || art === "niest" || art === "scham") for (const [x, y] of [[-50, -150], [-172, -152]]) shape(c, q => { q.moveTo(x, y - 16); q.bezierCurveTo(x + 13, y + 2, x + 9, y + 15, x, y + 15); q.bezierCurveTo(x - 9, y + 15, x - 13, y + 2, x, y - 16); }, "#a9ecff", INK, 4);
  if (art === "getroffen") for (let i = 0; i < 3; i++) { const a = (s.calm ? 0 : t * 5) + i * TAU / 3; shape(c, star(-110 + Math.cos(a) * 82, -262 + Math.sin(a) * 20, 17, 8), COL.gold, INK, 4); }
}
function nase(c, P, t, s) {
  const w = P.nase < 0.7 && !s.calm ? Math.sin(P.nase * 34) * Math.exp(-P.nase * 6) * 0.35 : 0, kitz = P.art === "holt" && !s.calm ? Math.sin(t * 30) * 0.05 : 0, r = 40 + P.stufe * 6, x = -240, y = -150;
  bei(c, x, y, 0, 1 + w + kitz, () => {
    if (P.stufe) glow(c, 0, 0, r * (1.9 + 1.5 * P.ballon), P.ballon ? "255,120,70" : "255,80,90", 0.3 + 0.14 * P.stufe + 0.3 * P.ballon);
    shape(c, ell(0, 0, r * 1.06, r), ["#ff8076", "#ff5a5f", "#ff3149"][P.stufe], INK, 6.5); c.fillStyle = "rgba(160,12,48,.3)"; c.beginPath(); c.ellipse(r * 0.24, r * 0.36, r * 0.74, r * 0.52, 0.4, 0, TAU); c.fill();
    c.fillStyle = "#7d1434";
    c.beginPath();
    c.ellipse(-r * 0.34, r * 0.18, r * 0.2, r * 0.28, 0.3, 0, TAU);
    c.ellipse(r * 0.24, r * 0.3, r * 0.17, r * 0.25, 0.3, 0, TAU);
    c.fill();
    c.fillStyle = "rgba(255,255,255,.88)";
    c.beginPath();
    c.ellipse(-r * 0.3, -r * 0.46, r * 0.3, r * 0.17, -0.5, 0, TAU);
    c.fill();
  }, 1 - w * 0.8 + kitz);
  if (P.schlaf) {
    const q = s.calm ? 0.8 : 0.62 + 0.38 * Math.sin(t * 2.4), R = 58 * q * P.schlaf;
    c.globalAlpha = 0.85;
    shape(c, ell(x - 22 - R * 0.6, y + 34 + R * 0.5, R), "#c8f7ff", INK, 4.5);
    c.fillStyle = "#fff";
    c.beginPath();
    c.arc(x - 30 - R * 0.9, y + 26 + R * 0.2, R * 0.2, 0, TAU);
    c.fill();
    c.globalAlpha = 1;
  }
  else if (P.los < 0.3) {
    const l = 20 + (s.calm ? 0 : 7 * Math.sin(t * 1.7)) + P.stufe * 4;
    shape(c, q => { q.moveTo(x - 20, y + r * 0.62); q.bezierCurveTo(x - 20, y + r + l * 0.5, x - 30, y + r + l, x - 16, y + r + l); q.bezierCurveTo(x - 2, y + r + l, x - 10, y + r + l * 0.4, x - 6, y + r * 0.7); }, "#c3f5e4", INK, 4);
  }
}

// ---------- Atemwolken und Bälle ----------
const wolkePfad = (k = 1) => q => { for (const [x, y, r] of [[-34, 8, 26], [-14, -16, 29], [20, -17, 27], [38, 7, 25], [4, 16, 30]]) { q.moveTo(x * k + r * k, y * k); q.arc(x * k, y * k, r * k, 0, TAU); } };
const wolkenBild = hoch => layer("hatschi-wolke" + hoch + T("ha"), -84, -70, 84, 118, b => {
  const f = hoch ? EIS : FEUER; b.lineWidth = 22; b.strokeStyle = "rgba(255,255,255,.92)"; b.beginPath(); wolkePfad()(b); b.stroke(); b.lineWidth = 11; b.strokeStyle = INK; b.stroke();
  b.fillStyle = lin(b, -46, 46, [[0, f[0]], [0.55, f[1]], [1, hoch ? "#22b8dc" : "#ff7a2e"]]); b.fill();
  b.fillStyle = "rgba(255,255,255,.6)"; b.beginPath(); b.ellipse(-20, -32, 15, 6, -0.4, 0, TAU); b.fill();
  b.font = `54px ${displayFont()}`; b.textAlign = "center"; b.textBaseline = "middle"; b.lineWidth = 12; b.strokeStyle = INK; b.strokeText(T("ha"), 0, 1); b.fillStyle = "#fff"; b.fillText(T("ha"), 0, 1);
  // Zeichen darunter: Pfeil nach oben (springen) oder Strich am Boden (stehen bleiben)
  if (hoch) for (const y of [70, 92]) { b.beginPath(); b.moveTo(-20, y + 10); b.lineTo(0, y - 8); b.lineTo(20, y + 10); b.lineWidth = 17; b.strokeStyle = INK; b.stroke(); b.lineWidth = 8; b.strokeStyle = f[y < 80 ? 0 : 1]; b.stroke(); }
});
function wolken(c, z, P, t, s) {
  const l = z.baelle.filter(b => !b.ph), maul = amKopf(P, -240, -56);
  l.forEach((b, i) => {
    const neu = z.ph === 1 && i === l.length - 1, k = neu && !s.calm ? clamp(z.pt / 0.2, 0, 1) : 1,
      x = mix(maul[0], b.x0, smooth(k)), y = mix(maul[1], b.y0, smooth(k)),
      weg = z.ph === 3 ? clamp((z.pt - 0.25 - i * 0.08) / 0.35, 0, 1) : 0,
      wob = s.calm ? 0 : Math.sin(t * 3 + i * 1.9) * 4, bald = z.ph === 2 && !s.calm ? Math.sin(t * 40) * 2 * clamp(1 - (b.w - z.pt) * 3, 0, 1) : 0;
    if (!b.hoch) {
      c.strokeStyle = INK;
      c.lineCap = "round";
      c.lineWidth = 15;
      c.globalAlpha = (1 - weg) * k;
      c.beginPath();
      c.moveTo(b.x0 - 30, 628);
      c.lineTo(b.x0 + 30, 628);
      c.stroke();
      c.lineWidth = 7;
      c.strokeStyle = FEUER[1];
      c.stroke();
      c.globalAlpha = 1;
    }
    if (weg >= 1) return;
    const gr = z.n > 3 ? 0.66 : 0.86;   // passt zu platz() in mechanik.js: viele Wolken stehen enger und sind kleiner
    c.globalAlpha = 1 - weg * weg; bei(c, x + bald, y + wob + weg * 26, 0, gr * back(k) * (1 + weg * 0.35), () => blit(c, wolkenBild(b.hoch)), gr * back(k) * (1 - weg * 0.55)); c.globalAlpha = 1;
  });
  if (z.ph === 3 && z.pt > 0.5) punkte(c, maul[0] - 40, maul[1] - 10, clamp((z.pt - 0.5) / 0.15, 0, 1));
}
/** Schnarchen */
function zzz(c, P, t, s) {
  const [x, y] = amKopf(P, -104, -262);
  for (let i = 0; i < 3; i++) {
    const u = s.calm ? 0.3 + i * 0.22 : (t * 0.45 + i / 3) % 1;
    c.globalAlpha = P.schlaf * Math.sin(u * Math.PI);
    bigText(c, "Z", x - 10 - u * 50 + Math.sin(u * 7) * 10, y + 20 - u * 84, 26 + u * 26, "#cfe9ff", -0.2);   // i18n-ok: Schnarchen
  }
  c.globalAlpha = 1;
}
function punkte(c, x, y, k) { for (let i = 0; i < 3; i++) shape(c, ell(x - 44 + i * 30, y, Math.max(0, 9 * back(clamp(k * 1.6 - i * 0.25, 0, 1)))), "#fff", INK, 4.5); }

const LANG = 236, BILDER = 3;
/**
 * Schweif als Zwischenbild, gut vier Balldurchmesser lang: Feuer mit Zacken und Funken, Eis mit Kristallen und Splittern. Außen
 * weißer Rand und dunkle Kontur, damit er sich vor Eis und Mauer abhebt. nr: Bild der flackernden Folge
 */
const schweifBild = (hoch, art, nr) => layer(`hatschi-schweif${hoch}${art}${nr}`, -56, -62, LANG + 22, 62, b => {
  const n = 11, f = hoch ? [EIS[2], EIS[1], EIS[0]] : [FEUER[2], FEUER[1], "#ffe14d"], zack = art ? 1 : 0.55, r = rng(17 + nr * 5 + hoch * 3 + art);
  const form = (w, l, ruck) => q => {
    q.moveTo(0, w); q.arc(0, 0, w, Math.PI / 2, -Math.PI / 2, false);
    const rand = d => { for (let k = 1; k < n; k++) { const u = d < 0 ? k / n : 1 - k / n, z = (k % 2 ? 1 : -0.7) * 11 * zack * (1 - u * 0.7) + ruck * r(-4, 4); q.lineTo(u * l, d * (w * (1 - u) ** 0.7 + z * 0.8)); } };
    rand(-1); q.lineTo(l, 0); rand(1); q.closePath();
  };
  const aussen = form(43, LANG, 1); b.beginPath(); aussen(b); b.lineWidth = 17; b.strokeStyle = hoch ? "#f4ffff" : "rgba(255,240,205,.95)"; b.stroke();
  const kern = form(43, LANG - 8, 0); shape(b, kern, f[0], INK, 8); shape(b, form(34, LANG * 0.78, 0), f[1], null); shape(b, form(25, LANG * 0.5, 0), f[2], null);
  for (let i = 0; i < 7; i++) {   // Splitter und Funken lösen sich nach hinten
    const x = 74 + i * 24 + nr * 7, y = (i % 2 ? 1 : -1) * (30 - i * 2 + r(-5, 5)), q = r(6, 10) * (1 - i * 0.05);
    shape(b, hoch ? poly([[x - q, y], [x, y - q * 1.5], [x + q, y], [x, y + q * 1.5]]) : star(x, y, q * 1.3, q * 0.6, 4, nr), hoch ? "#fff" : "#ffe14d", INK, 3);
  }
});
const schweif = (c, x, y, a, k, b, t) => bei(c, x, y, a, k, () => blit(c, schweifBild(b.hoch, b.art ? 1 : 0, Math.floor(t * 10 + b.x0) % BILDER)), 1);
function kugel(c, x, y, a) { c.fillStyle = "#fff"; c.beginPath(); c.arc(x, y, 30, 0, TAU); c.fill(); drawBall(c, "klassik", x, y, 25, a, 1, null, { t: 0, vx: 0, vy: 0, hit: 9 }); }
function baelle(c, z, P, t, s) {
  const ziel = amKopf(P, -240, -150);
  for (const b of z.baelle) if (b.ph === 1) {
    const { x, y } = b, a = Math.atan2(-b.dy, -b.dx), jung = b.u * b.d;
    c.fillStyle = "rgba(20,44,120,.34)"; c.beginPath(); c.ellipse(x, 646, 28 * (b.hoch ? 0.8 : 1), 6, 0, 0, TAU); c.fill();
    if (s.fein) { if (b.hoch) glow(c, x + 20, y, 96, "150,240,255", 0.55); else glow(c, x + 20, 636, 130, "255,150,60", 0.5, 0.3); }
    // Länge aus der geflogenen Strecke: So reicht der Schweif nie hinter die Stelle, an der die Wolke stand
    schweif(c, x, y, a, clamp((b.x0 - x) / LANG, 0.12, 1), b, s.calm ? 0 : t);
    kugel(c, x, y, s.calm ? 0 : -jung * 9);
    if (jung < 0.22 && !s.calm) {
      const k = jung / 0.22;
      c.globalAlpha = 1 - k;
      for (let i = 0; i < 7; i++) { const q = i / 7 * TAU, d = 34 + k * 62; shape(c, ell(b.x0 + Math.cos(q) * d, b.y0 + Math.sin(q) * d * 0.8, 15 * (1 - k * 0.6)), b.hoch ? "#d9f6ff" : "#ffe2b0", INK, 3.5); } c.globalAlpha = 1;
    }
  } else if (b.ph === 2) {
    const u = clamp(b.u, 0, 1), h = b.voll ? 40 : 190, f = q => [mix(b.x0, ziel[0], q), mix(b.y0, ziel[1], q) - 4 * h * q * (1 - q)], [x, y] = f(u);
    if (!s.calm) for (let i = 5; i > 0; i--) {
      const v = u - i * 0.035;
      if (v < 0) continue;
      const [X, Y] = f(v);
      c.fillStyle = b.voll ? `rgba(255,225,77,${0.75 - i * 0.12})` : `rgba(255,255,255,${0.6 - i * 0.1})`;
      c.beginPath();
      c.arc(X, Y, 22 - i * 3, 0, TAU);
      c.fill();
    }
    kugel(c, x, y, u * 14);
  }
}

// ---------- Volk auf der Mauer ----------
const VOLK = [["oma", 26, 310, 30], ["yuki", 126, 310, 30], ["nala", 300, 322, 27], ["rocco", 388, 322, 27]];
const kopfBild = (id, mood, r) => layer(`hatschi-${id}-${mood}`, -r * 1.7, -r * 1.9, r * 1.7, r * 1.4, b => drawHead(b, id, 0, 0, r, { dir: 1, look: 0.1, mood, t: 1 }));
/** Aufprallstern hinter dem Torwart, damit sein Gesicht frei bleibt */
function stern(c, z, s) {
  if (z.halt < 0.26) {
    const k = z.halt / 0.26, r = (z.voll ? 96 : 68) * (s.calm ? 1 : back(k * 1.4));
    c.globalAlpha = clamp((1 - k) * 2.4, 0, 1);
    shape(c, star(z.hx + 16, z.hy, r, r * 0.52, 9, z.hx), z.voll ? COL.gold : "#fff", INK, 6);
    shape(c, star(z.hx + 16, z.hy, r * 0.6, r * 0.32, 9, z.hx), z.voll ? "#fff" : "#ffe9a8", null);
    c.globalAlpha = 1;
  }
}
/** Zuschauer: ducken sich beim Niesen, bis nur die Augen über der Mauer sind, springen beim Halten hoch, zittern beim Riesennieser */
function volk(c, z, t, s) {
  const ende = z.ph === 4, froh = z.halt < 0.8 || ende, trau = z.netz < 1.4 && z.netz < z.halt, bang = z.gross && z.ph && z.ph < 3;
  for (const [i, [id, x, y, r]] of VOLK.entries()) {
    const weg = z.ph === 2 || z.schuss < 0.3 ? 1 : 0;
    const duck = s.calm ? weg : z.ph === 2 ? smooth(z.pt * 12 - i * 0.4) : z.schuss < 0.6 ? 1 - smooth((z.schuss - 0.25 - i * 0.03) * 5) : bang ? 0.4 + 0.1 * z.k : 0;
    const hoch = ende ? 1 : 1 - z.halt / 0.8, hup = s.calm ? 0 : froh ? Math.abs(Math.sin((ende ? z.pt : z.halt) * 8 + i * 0.7)) * 26 * hoch : Math.sin(t * 1.8 + i * 1.7) * 1.6;
    const zittern = bang && !s.calm ? Math.sin(t * 30 + i * 2) * 1.6 : 0;
    c.save(); c.beginPath(); c.rect(x - 60, y - 110, 120, 110 + (i < 2 ? 35 : 32)); c.clip();
    blit(c, kopfBild(id, trau || bang ? "sad" : froh ? "happy" : "", r), x + zittern, y - hup + duck * 33);
    // nach einem Gegentor rutscht Schnee von den Zinnen auf die Köpfe
    if (z.netz < 2.6 && i < 2) { const k = clamp(z.netz / 0.25, 0, 1); c.globalAlpha = clamp((2.6 - z.netz) * 2, 0, 1); kappe(c, x - 23, mix(y - 90, y - 25, k * k) + duck * 33, 46, 15, 4); c.globalAlpha = 1; }
    c.restore();
  }
}
/** Der Druck des Niesers reißt Schnee von den Zinnen: Brocken fliegen nach links weg und fallen */
function zinnenSchnee(c, z, s) {
  const k = z.schuss / 0.55; if (s.calm || !z.gross || !z.w || k >= 1) return;
  c.fillStyle = "#fff"; c.strokeStyle = INK; c.lineWidth = 3.5; c.beginPath();
  for (let i = 0; i < 12; i++) {
    const [a, b] = streu(i + 3), x = [-28, 76, 176, 256, 344, 432][i % 6] - k * (50 + 90 * a), y = 312 - 70 * k * b + 190 * k * k * (0.4 + a), q = (5 + 8 * b) * (1 - k * 0.5);
    c.moveTo(x + q, y);
    c.arc(x, y, q, 0, TAU);
  }
  c.stroke(); c.fill();
}
function wimpel(c, x, y, t, wind, s) {
  const w = s.calm ? 0 : Math.sin(t * 5 + x) * 4, a = mix(0.25, -0.12, wind);
  c.strokeStyle = INK;
  c.lineWidth = 6;
  c.beginPath();
  c.moveTo(x, y + 6);
  c.lineTo(x, y - 40);
  c.stroke();
  bei(c, x, y - 36, a, 1, () => shape(c, q => { q.moveTo(0, -4); q.quadraticCurveTo(-24, -10 + w, -52 - wind * 12, 6 + w); q.quadraticCurveTo(-24, 12 + w, 0, 24); q.closePath(); }, COL.gold, INK, 4.5));
}
function fackel(c, x, y, t, s) {
  const f = s.calm ? 0 : Math.sin(t * 9 + x) * 2.4;
  if (s.fein) glow(c, x, y - 10, 74, "255,170,70", 0.5);
  shape(c, box(x - 5, y, 10, 30, 3), "#6b3a24", INK, 4);
  shape(c, q => { q.moveTo(x - 13, y + 2); q.bezierCurveTo(x - 16, y - 14, x - 4 + f, y - 18, x + f, y - 36); q.bezierCurveTo(x + 8 + f, y - 18, x + 16, y - 12, x + 13, y + 2); q.closePath(); }, "#ff7a2e", INK, 4.5);
  c.fillStyle = "#ffe14d";
  c.beginPath();
  c.ellipse(x + f * 0.4, y - 7, 6, 10, 0, 0, TAU);
  c.fill();
}

// ---------- Schrift ----------
const LEISTE = 146;   // hier beginnt die Anzeige; der Rekord ist ihr letztes Feld
/**
 * Schriftzug im freien Himmel zwischen Türmen und Drache, nie über Wolken oder Bällen. Am Handy ist der Himmel niedrig: Dort steht
 * er kleiner, mit Abstand zum Rand und rechts neben der Anzeige
 */
function schrift(c, s, txt, col, k, gr = 1, breit = 400) {
  if (k <= 0) return;
  const oben = oberkante(s), eng = clamp(1 - (oben - 100) / 500, 0.8, 1);
  c.font = `76px ${displayFont()}`;
  const w = c.measureText(txt).width; let x = 640, px = 76 * Math.min(gr, breit / w) * eng;
  const y = Math.max(oben + px * 0.62 + 16, 180);
  if (y - px * 0.8 < s.oben) {
    const links = LEISTE + (s.st.rules.rekord ? 368 : 262), rechts = 852;
    px = Math.min(px, 76 * (rechts - links) / w); const halb = w * px / 152; x = clamp(640, links + halb, rechts - halb);
  }
  bigText(c, txt, x, y, px, col, s.calm ? 0 : -0.05, s.calm ? 1 : back(clamp(k, 0, 1)));
}
const oberkante = s => G + (s.y0 - G) / (W / BREIT);

/** Wie dunkel der Himmel ist: Vor dem Riesennieser zieht es sich langsam zu, danach wird es wieder hell */
const dunkel = z => (!z.gross || z.ph > 2 ? 0 : z.ph === 1 ? smooth((z.k - 1 + z.pt / z.pd) / z.n) : z.ph === 2 ? 1 : 1 - smooth(z.pt / 0.5));
/** Alles Bewegte hinter dem Torwart */
function leben(c, s) {
  const z = s.z || RUHE, t = s.calm ? 1 : s.t, P = haltung(z, t, s.calm), wind = z.schuss < 0.5 ? 1 - z.schuss / 0.5 : 0, tief = senke(s), nacht = dunkel(z);
  P.lag = z.ph === 2 || z.schuss < 1 ? (() => { const d = z.schuss - 0.07; return d < 0 ? P.los * 0.4 : Math.exp(-d * 3.2); })() : 0;
  if (nacht) { c.fillStyle = `rgba(8,8,52,${0.46 * nacht})`; c.fillRect(s.x0 - 60, s.y0 - 60, s.x1 - s.x0 + 120, 1100 - s.y0); }
  imMass(c, () => {
    if (s.fein && !s.calm && !s.still) { c.globalAlpha = 0.3 + 0.3 * Math.sin(t * 0.7); nordlicht(c, 90 * Math.sin(t * 0.13)); c.globalAlpha = 1; }
    wimpel(c, 114, 46 + tief, t, wind, s); wimpel(c, 295, 144 + tief * 0.7, t, wind, s); volk(c, z, t, s); zinnenSchnee(c, z, s); fackel(c, 188, 470, t, s);
    // warmer Schein des Niesers auf Schnee und Eis
    const q = z.w ? smooth(z.schuss / 0.08) * wind : 0; if (q && s.fein) glow(c, 740, 630, z.gross ? 620 : 460, "255,150,60", (z.gross ? 0.85 : 0.65) * q, 0.3);
    niesstoss(c, z, P, s); drache(c, P, t, s);
    if (q && s.fein) glow(c, ...amKopf(P, -190, 60), 230, "255,190,90", 0.5 * q);
    luftholen(c, P, t, s); wolken(c, z, P, t, s); baelle(c, z, P, t, s); stern(c, z, s); if (P.schlaf) zzz(c, P, t, s);
  });
}
/** Beim Luftholen ziehen Striche ins Maul hinein */
function luftholen(c, P, t, s) {
  if (P.art !== "holt" || s.calm) return;
  const [x, y] = amKopf(P, -240, -40), n = P.gross ? 8 : 5; c.lineCap = "round"; c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = P.gross ? 7 : 5;
  for (let i = 0; i < n; i++) {
    const u = (t * 1.9 + i * 0.37) % 1, a = Math.PI + 0.9 - i * 2.1 / n, d = (P.gross ? 290 : 210) * (1 - u) + 26, e = d + 46 * (1 - u) + 6;
    c.globalAlpha = Math.sin(u * Math.PI) * P.ein; c.beginPath(); c.moveTo(x + Math.cos(a) * e, y + Math.sin(a) * e); c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); c.stroke();
  }
  c.globalAlpha = 1;
}
/** Nieswolke, 0,0 an Nase und Maul, weht nach links: viele weiße Ballen, innen warm, vorn lösen sich Tropfen */
const NIES = [[-26, -52, 42], [-30, 56, 44], [-82, -76, 40], [-88, 78, 38], [-70, 0, 74], [-142, -48, 50], [-148, 44, 48], [-196, -6, 42], [-206, -62, 24], [-204, 58, 22], [-246, -26, 17], [-250, 26, 13], [-240, -84, 11], [-236, 84, 10]];
const niesBild = () => layer("hatschi-stoss", -276, -132, 34, 132, b => {
  einsatz(b, NIES.map(([x, y, q]) => ell(x, y, q)), lin(b, -120, 120, [[0, "#ffffff"], [0.5, "#ffffff"], [1, "#c9dcf8"]]), 6);
  inside(b, q => { for (const [x, y, r] of NIES) { q.moveTo(x + r, y); q.arc(x, y, r, 0, TAU); } }, () => glow(b, -8, 0, 190, "255,184,84", 1));
  // Kringel innen: runde Ballen statt einer glatten Fläche
  b.strokeStyle = "rgba(112,150,216,.6)"; b.lineWidth = 5; b.beginPath();
  for (const [x, y, q, a] of [[-92, -46, 30, 2.6], [-96, 48, 30, 0.3], [-156, -34, 26, 2.7], [-160, 40, 26, 0.2], [-190, 2, 22, 1.7]]) { b.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); b.arc(x, y, q, a, a + 2); }
  b.stroke();
});
/** Der Nieser: Druckstrahlen, Nieswolke und aufgewirbelter Schnee, bei jedem Abschuss von vorn; steht hinter Kopf und HA-Wolken */
function niesstoss(c, z, P, s) {
  const dauer = z.gross ? 0.62 : 0.46, k = z.schuss / dauer; if (k >= 1 || !z.w) return;
  const [x, y] = amKopf(P, -214, -88), gr = z.gross ? 1.42 : 0.96, vor = s.calm ? 0.4 : eo(clamp(k * 1.5, 0, 1)), da = clamp((1 - k) * 6, 0, 1);
  c.globalAlpha = da * 0.85; c.fillStyle = "#fff7e0"; c.beginPath();
  for (let i = 0; i < 9; i++) {   // Strahlen laufen vom Maul weg spitz zu
    const a = Math.PI + (i - 4) * 0.19 + (i % 2 ? 0.03 : -0.03), l0 = 90 * gr + 90 * vor, l = (i % 2 ? 250 : 340) * gr * (0.55 + 0.45 * vor), w = 11 * gr * (1 - k * 0.5), ca = Math.cos(a), sa = Math.sin(a);
    c.moveTo(x + ca * l0 - sa * w, y + sa * l0 + ca * w); c.lineTo(x + ca * l, y + sa * l); c.lineTo(x + ca * l0 + sa * w, y + sa * l0 - ca * w); c.closePath();
  }
  c.fill();
  c.globalAlpha = da; bei(c, x - 26 * vor, y, kopfDreh(P) * 0.35, gr * (s.calm ? 1 : 0.5 + 0.5 * back(clamp(k * 3.4, 0, 1)) + 0.14 * k), () => blit(c, niesBild()));
  if (!s.calm) {   // Schnee fliegt vom Boden und aus der Wolke nach links
    c.fillStyle = "#fff"; c.beginPath();
    for (let i = 0; i < (z.gross ? 34 : 20); i++) {
      const [a, b] = streu(i + 1), X = x - 40 - (120 + 420 * a) * vor * (z.gross ? 1.25 : 1), Y = (i % 2 ? y - 130 + 260 * b : 628 - 90 * Math.sin(Math.min(1, k * 1.2) * Math.PI) * b), q = (3 + 6 * b) * (1 - 0.5 * k);
      c.moveTo(X + q * 1.7, Y);
      c.ellipse(X, Y, q * 1.7, q, 0, 0, TAU);
    }
    c.fill();
  }
  c.globalAlpha = 1;
}

const wolke = (hoch, x0, art) => { const y0 = hoch ? 330 : 540; return { hoch, art, x0, y0, x: x0, y: y0, dx: 0, dy: 0, u: 0, d: 1, w: 9, ph: 0, voll: 0 }; };
const SCHAU = { ...RUHE, t: 20, ph: 1, pt: 0.4, pd: 0.4, k: 3, n: 3, w: 5, baelle: [[1, 520], [0, 610], [1, 700]].map(([hoch, x0]) => wolke(hoch, x0, 0)) };

/** Sichtbares Rechteck in den Maßen der Zeichnung */
const masse = R => { const k = W / BREIT; return { x0: R.x0 / k, x1: R.x1 / k, y0: G + (R.y0 - G) / k, y1: G + (R.y1 - G) / k }; };

export default kit => ({
  bg(b, R) {
    imMass(b, () => {
      const Q = masse(R);
      himmel(b, Q); berge(b, Q); burgHinten(b, senke(R)); schneefeld(b, Q);
    });
    kit.front(b, R, "", "#2a4c96", "", true);
    // Mauer und Torhaus stehen im Schnee, das Netz davor zeichnet vorn()
    imMass(b, () => { wehrgang(b); torhaus(b); vordergrund(b, masse(R)); });
  },
  mid(c, s) { if (s.still && !s.st) return; leben(c, s.still ? { ...s, z: SCHAU, fein: true } : s); if (s.still) imMass(c, () => vorne(c, SCHAU)); },
  lite(c, s) { leben(c, { ...s, fein: false }); },
  vorn(c, s) { imMass(c, () => { vorne(c, s.z || RUHE, s); titel(c, s.z || RUHE, s); }); },
  air(c, s) {
    const t = s.calm ? 3 : s.t; c.fillStyle = "rgba(255,255,255,.85)"; c.beginPath();
    for (let i = 0; i < 34; i++) {
      const [sx, sy] = streu(i + 1), v = 34 + (i % 5) * 12, x = ((sx * 1500 - t * v * 0.5) % 1500 + 1500) % 1500 - 100, y = (sy * 760 + t * v) % 760 - 30, r = 1.6 + (i % 3) * 0.9;
      c.moveTo(x + r, y);
      c.arc(x, y, r, 0, TAU);
    }
    c.fill();
  },
  anzeige(c, s) { leiste(c, s); return true; },
  ereignis(e, fx, { calm }) {
    if (e.k === "hatschi-schuss" && !calm) { fx.shake(5); fx.punch(0.006); for (const x of [560, 700]) fx.burst("dust", x, 642, { n: 5, vx: -260, col: "rgba(255,255,255,.8)" }); }
    if (e.k === "hatschi-gross" && !calm) { fx.shake(18); fx.punch(0.03); }
    if (e.k === "hatschi-halt" || e.k === "hatschi-voll") {
      const voll = e.k === "hatschi-voll"; fx.squash(0); fx.burst(voll ? "kick" : "head", e.x, e.y, { pow: 1.7, dir: 1 }); if (voll) { fx.shake(6); fx.punch(0.02); }
    }
    if (e.k === "hatschi-nase" && e.v) fx.burst("stomp", e.x, e.y);
    if (e.k === "hatschi-netz") {
      if (!calm) fx.shake(7);
      for (const x of [40, 150]) fx.burst("dust", x, 350, { n: 8, col: "rgba(234,244,255,.9)" });
    }
  },
  szenen: [
    { name: "ha", stelle: st => stelle(st, { t: 12, w: 4, ph: 1, pd: 0.5, n: 3, k: 2, baelle: [wolke(1, 510, 2), wolke(0, 588, 1)] }), bild: 48, takte: 260 },
    { name: "hatschi", stelle: st => stelle(st, { t: 22, w: 8, ph: 1, pt: 0.4, pd: 0.4, n: 3, k: 3, baelle: [wolke(0, 510, 1), wolke(1, 588, 2), wolke(0, 666, 0)] }), bild: 34, takte: 240 },
    { name: "gehalten", stelle: st => { Object.assign(st.p[0], { x: 250, y: 560, vy: -760, onG: false }); stelle(st, { t: 25, w: 9, ph: 0, pt: 0, pd: 2, punkte: 9, serie: 9, schuss: 0.7, baelle: [{ ...wolke(1, 620, 2), ph: 1, u: 0.5, d: 1.1 }, { ...wolke(0, 730, 1), ph: 1, u: 0.12, d: 0.9 }] }); }, bild: 15, takte: 150 },
    { name: "nase", stelle: st => stelle(st, { t: 25, w: 9, ph: 0, pt: 0, pd: 2, punkte: 9, serie: 9, voll: 1, halt: 0.1, hx: 330, hy: 560, baelle: [{ ...wolke(0, 330, 0), y0: 560, d: 0.34, ph: 2, voll: 1 }, { ...wolke(1, 700, 2), ph: 1, d: 1.2 }] }), bild: 34, takte: 150 },
    { name: "gegentor", stelle: st => stelle(st, { t: 25, w: 9, ph: 1, pt: 0.4, pd: 0.4, n: 1, k: 1, baelle: [wolke(1, 640, 2)] }), bild: 100, takte: 200 },
    { name: "fehlalarm", stelle: st => stelle(st, { t: 28, w: 9, ph: 1, pt: 0.2, pd: 0.4, n: 2, k: 2, alarm: 1, baelle: [wolke(1, 575, 2), wolke(0, 653, 1)] }), bild: 44, takte: 150 },
    { name: "riesennieser", stelle: st => stelle(st, { t: 40, w: 15, gross: 1, ph: 1, pd: 0.35, n: 5, k: 1, punkte: 31, serie: 12, baelle: [wolke(0, 478, 1)] }), bild: 128, takte: 420 },
    { name: "eingeschlafen", stelle: st => stelle(st, { t: 45, rest: 0, w: 16, gross: 1, ph: 4, pd: 3.2, n: 5, k: 5, punkte: 38 }), bild: 90, takte: 150 },
  ],
});
const stelle = (st, was) => Object.assign(st.ix.arena, was);

/** Torrahmen vorn und Ball im Netz: vor dem Torwart. Nach einem Gegentor beult das Netz weit aus, und Schnee stäubt aus dem Bogen */
function vorne(c, z, s = { calm: true }) {
  const { x, hin, y } = TOR, n = z.netz < 1.2 ? (s.calm ? -40 * (1 - z.netz / 1.2) : Math.sin(z.netz * 11 + 0.7) * Math.exp(-z.netz * 2.6) * -78) : 0;
  const beule = n ? (u, Y) => n * Math.sin(Math.min(1, u * 1.4) * Math.PI) * Math.exp(-((Y - z.ny) ** 2) / 9000) : null;
  netz(c, [[x, y], [hin - 12, y], [hin - 12, GRUND], [x, GRUND]], 0.75, beule);
  for (const b of z.baelle) if (b.ph === 3) { const u = clamp(b.u, 0, 1), f = b.y0 + (GRUND - 26 - b.y0) * u * u; c.globalAlpha = clamp((1 - u) * 5, 0, 1); kugel(c, 112 - 58 * smooth(u * 2.4), f, -u * 5); c.globalAlpha = 1; }
  if (z.netz < 0.7 && !s.calm) {
    const k = z.netz / 0.7; c.globalAlpha = clamp((1 - k) * 2, 0, 1);
    einsatz(c, [[0.5, -0.4, 26], [0.8, -0.05, 34], [1, 0.3, 24], [0.62, 0.42, 30], [0.25, 0.1, 30]].map(([u, v, q]) => ell(96 + 150 * u * eo(k), z.ny + 150 * v * eo(k), q * (0.5 + 0.7 * eo(k)))), "#fff", 5);
    c.globalAlpha = 1;
  }
  stange(c, [[x, GRUND + 5], [x, y], [hin - 40, y]], 12);
}
/** Große Schrift, immer nur eine: Nieser vor Lob vor Ansage */
function titel(c, z, s) {
  // kommt nur ein Ball, ist die Phase nach seinem Abschuss schon vorbei: Die Schrift bleibt trotzdem stehen
  const seit = z.ph === 2 ? z.pt : z.ph === 0 && z.w && z.n === 1 ? z.pt + 0.12 : 9;
  if (seit < 0.62) schrift(c, s, T("niesen"), z.gross ? "#ff8a3d" : COL.gold, seit / 0.14, z.gross ? 1.45 : 1, z.gross ? 500 : 400);
  else if (z.ph === 4) feier(c, z, s);
  else if (z.gross && z.ph === 1) schrift(c, s, T("gross"), "#ff8a3d", z.k > 1 ? 1 : z.pt / 0.16, 0.8);
  else if (z.lobT < 1.1) schrift(c, s, T("serie", { n: z.lob }), "#7dffc8", z.lobT / 0.14, 0.72, 430);
  else if (z.nase < 0.75 && z.voll) schrift(c, s, T("nase"), COL.gold, z.nase / 0.12, 0.66, 430);
  else if (z.ph < 2) for (const [ab, k] of [[15, "stufe1"], [30, "stufe2"]]) if (z.t > ab && z.t < ab + 1.3) schrift(c, s, T(k), "#ff9db0", (z.t - ab) / 0.16, 0.7);
}
/** Schluss: Gesundheit!, dann springt die Punktzahl groß ins Bild, dazu Konfetti */
function feier(c, z, s) {
  const oben = oberkante(s), k = (z.pt - 0.8) / 0.22, y = Math.max(oben + 190, 330);
  if (!s.calm) for (let i = 0; i < 36; i++) {
    const [a, b] = streu(i + 1), u = z.pt * 0.42 - b * 0.35; if (u < 0 || u > 1) continue;
    c.globalAlpha = clamp((1 - u) * 4, 0, 1); c.fillStyle = [COL.gold, "#ff5a5f", "#7fe3ff", "#7dffc8"][i % 4];
    bei(c, 300 + 640 * a + Math.sin(z.pt * 3 + i) * 14, oben - 20 + u * (660 - oben), z.pt * (3 + a * 3) + i, 1, () => c.fillRect(-9, -5, 18, 10), Math.cos(z.pt * 5 + i));
  }
  c.globalAlpha = 1; schrift(c, s, T("gesund"), "#8ff0c4", (z.pt - 0.2) / 0.2, 0.95);
  if (k > 0) { const n = String(z.punkte || 0); bigText(c, n, 640, y, 150, COL.gold, 0, s.calm ? 1 : back(clamp(k, 0, 1))); }
}
/** Zeit, gehaltene Bälle, Rekord; liegt links, rechts daneben bleibt Platz für das HATSCHI */
function leiste(c, s) {
  const z = s.z || RUHE, y = s.oben - 56, rest = Math.ceil(z.rest), anteil = z.rest / Math.max(1, z.rest + z.t), rekord = s.st.rules.rekord || 0, p = z.punkte || 0, neu = p > rekord && rekord > 0, x0 = LEISTE;
  const pille = (x, w, h = 52, col = "rgba(8,14,50,.92)") => { c.fillStyle = "rgba(0,0,0,.32)"; c.beginPath(); box(x + 2, y + 5, w, h, 17)(c); c.fill(); shape(c, box(x, y + 1, w, h, 17), col, INK, 3); }, zahl = (v, x, px, col) => {
    c.font = `${px}px ${displayFont()}`;
    c.fillStyle = col;
    c.fillText(v, x, y + 29);
  };
  c.textBaseline = "middle"; c.textAlign = "left";
  // Gegentor: Die Uhr wird rot, blinkt dreimal in 1,2 s und zeigt darunter, wie viele Sekunden weg sind (beim Riesennieser keine)
  const weg = z.netz < 1.2 && !z.gross && z.ph !== 4; pille(x0, 112, weg ? 92 : 52, !weg ? undefined : s.calm || z.netz * 2.5 % 1 < 0.5 ? "#d3213f" : "#6d1236");
  c.lineWidth = 7;
  c.strokeStyle = "rgba(255,255,255,.18)";
  c.beginPath();
  c.arc(x0 + 28, y + 27, 13, 0, TAU);
  c.stroke();
  c.strokeStyle = rest <= 10 ? "#ff6a6a" : "#7fe3ff";
  c.beginPath();
  c.arc(x0 + 28, y + 27, 13, -Math.PI / 2, -Math.PI / 2 + TAU * anteil);
  c.stroke();
  zahl(rest, x0 + 52, 32, rest <= 10 && !weg ? "#ff9d9d" : "#fff");
  if (weg) { c.textAlign = "center"; c.font = `30px ${displayFont()}`; c.fillStyle = "#fff"; c.fillText(T("strafe", { n: STRAFE }), x0 + 56, y + 71); c.textAlign = "left"; }
  const hup = !s.calm && z.halt < 0.2 ? 1 + 0.25 * Math.sin(z.halt / 0.2 * Math.PI) : 1;
  pille(x0 + 120, 122);
  drawBall(c, "klassik", x0 + 149, y + 27, 16, 0, 1, null, { t: 0, vx: 0, vy: 0, hit: 9 });
  bei(c, x0 + 174, y + 29, 0, hup, () => { c.font = `38px ${displayFont()}`; c.fillStyle = COL.gold; c.fillText(p, 0, 0); });
  if (rekord) { pille(x0 + 250, 96); shape(c, star(x0 + 275, y + 27, 14, 6.5), neu ? COL.gold : "#9fb2dd", INK, 3); zahl(Math.max(p, rekord), x0 + 296, 28, neu ? "#7dffc8" : "#cfdaf5"); }
}
