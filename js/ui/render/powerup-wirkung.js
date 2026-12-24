// Wirkungen der Power-ups an Figur, Ball und Tor: Bodenmarken, Eisblock, Torwand, Magnet, Flammen, Flügel, Blase,
// Portale, Windböen … Reine Zeichnung: Ort, Größe und Zeit kommen von powerup-fx.js. Was sich nicht bewegt, liegt als
// Ebene vor (layers.js). t ist bei „Weniger Bewegung“ schon angehalten (ruhe in powerup-fx.js).
import { FOOT, G, HR, SR } from "../../content/config.js";
import { box, blit, eo, layer, lin, poly, streu } from "./layers.js";
import { INK, TAU, circ, shade } from "./paint.js";
import { famCol, gestanzt, hexA } from "./powerup-art.js";
import { flamme, fluegel, hufeisen, pfeil, sanduhr } from "./powerup-dinge.js";

const malen = (c, path, col, lw = 3) => { c.beginPath(); path(c); if (col) { c.fillStyle = col; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); } };
/** Offener Pfad als farbiges Band mit Kontur */
const band = (c, w, col) => { c.lineWidth = w + 4; c.strokeStyle = INK; c.stroke(); c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
/** Wie band, dazwischen ein weißer Rand: hebt sich auch von Rasen gleicher Farbe ab */
const bandHell = (c, w, col) => { c.lineWidth = w + 9; c.strokeStyle = INK; c.stroke(); c.lineWidth = w + 4.5; c.strokeStyle = "#fff"; c.stroke(); c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
const an = (c, x, y, sx, sy, draw) => { c.save(); c.translate(x, y); c.scale(sx, sy); draw(); c.restore(); };

// ---------- Bodenmarken ----------
/** Kleine Marke unter einem Sticker in der Luft */
export function orbMarke(c, fam, x, r, a) {
  const l = layer("pumarke-" + fam, -40, -12, 40, 12, q => {
    const g = q.createRadialGradient(0, 0, 4, 0, 0, 38), F = famCol(fam); g.addColorStop(0, hexA(F, 0.85)); g.addColorStop(0.55, hexA(F, 0.55)); g.addColorStop(1, hexA(F, 0));
    q.save(); q.scale(1, 0.27); circ(q, 0, 0, 38); q.fillStyle = g; q.fill(); circ(q, 0, 0, 22); q.fillStyle = F; q.fill(); q.lineWidth = 3; q.strokeStyle = shade(F, -0.55); q.stroke(); q.restore();
  });
  c.save(); c.globalAlpha *= a; an(c, x, G + 5, r / 30, r / 30, () => blit(c, l)); c.restore();
}
/**
 * Marke unter einer Figur mit Radius r: ruhige runde Scheibe = eigener Vorteil, Zacken = getroffen (alle Chaos-Wirkungen).
 */
export function figurMarke(c, x, r, fam, boese, a, puls) {
  const F = famCol(fam), l = layer("pufigur-" + fam + boese, -110, -26, 110, 26, q => {
    q.scale(1, 0.2); q.lineJoin = "round";
    if (boese) {
      const z = n => { q.beginPath(); for (let i = 0; i < 26; i++) { const w = i * TAU / 26 + 0.06, d = n * (i % 2 ? 0.68 : i % 4 ? 1 : 0.88); q.lineTo(Math.cos(w) * d, Math.sin(w) * d); } q.closePath(); };
      z(102); q.lineWidth = 13; q.strokeStyle = INK; q.stroke(); q.fillStyle = F; q.fill(); z(78); q.fillStyle = shade(F, -0.42); q.fill();
    } else {
      const g = q.createRadialGradient(0, 0, 30, 0, 0, 98); g.addColorStop(0, hexA(F, 0.75)); g.addColorStop(0.72, hexA(F, 0.5)); g.addColorStop(1, hexA(F, 0));
      circ(q, 0, 0, 98); q.fillStyle = g; q.fill(); circ(q, 0, 0, 74); q.lineWidth = 9; q.strokeStyle = shade(F, 0.35); q.stroke();
    }
  });
  c.save(); c.globalAlpha *= a; an(c, x, G + 8, r / HR * puls, r / HR * (2 - puls), () => blit(c, l)); c.restore();
}

// ---------- Eisblock ----------
const FUSS = FOOT + SR;   // Sohle unter der Kopfmitte bei normaler Größe
const kristall = (c, x, w, l, b, hell) => {
  c.save(); c.translate(x, FUSS + 9); c.rotate(w);
  malen(c, poly([[-b, 4], [-b * 1.1, -l * 0.62], [0, -l], [b * 1.1, -l * 0.62], [b, 4]]), hell ? "#8fd6ff" : "#a58cff", 0);
  malen(c, poly([[0, 4], [b * 0.25, -l * 0.55], [0, -l], [b * 1.1, -l * 0.62], [b, 4]]), hell ? "#4a8ff0" : "#6d4be0", 0);
  malen(c, poly([[-b * 0.72, -l * 0.1], [-b * 0.78, -l * 0.56], [-b * 0.2, -l * 0.82], [-b * 0.32, -l * 0.5]]), "#fff", 0);
  malen(c, poly([[-b, 4], [-b * 1.1, -l * 0.62], [0, -l], [b * 1.1, -l * 0.62], [b, 4]]), null, 3.5); c.restore();
};
const EIS_RISSE = [[[24, -46], [32, -28], [20, -16], [36, 2]], [[-54, 16], [-38, 26], [-46, 40], [-26, 52]], [[2, 72], [10, 56], [-2, 44], [14, 28]]];
const eisBild = () => layer("pueis", -106, -96, 106, 92, c => {
  const L = -60, R = 48, O = -50, U = FUSS + 10, tx = 15, ty = -12;
  c.lineJoin = "round";
  for (const [x, w, l, b, h] of [[-66, -0.42, 66, 13, 1], [66, 0.42, 70, 13, 0]]) kristall(c, x, w, l, b, h);
  malen(c, poly([[L, O], [L + tx, O + ty], [R + tx, O + ty], [R, O]]), "rgba(238,251,255,.5)", 0);
  malen(c, poly([[R, O], [R + tx, O + ty], [R + tx, U - 9], [R, U]]), "rgba(52,140,230,.62)", 0);
  // vorn: in der Mitte fast klar, damit das Gesicht farbig bleibt
  const g = c.createRadialGradient(-6, 4, 26, -6, 6, 92); g.addColorStop(0, "rgba(150,226,255,.06)"); g.addColorStop(0.45, "rgba(140,220,255,.12)"); g.addColorStop(1, "rgba(70,175,250,.72)");
  malen(c, poly([[L, O], [R, O], [R, U], [L, U]]), g, 0);
  malen(c, poly([[L + 4, 6], [L + 4, -26], [L + 32, O + 4], [L + 52, O + 4]]), "rgba(255,255,255,.62)", 0); malen(c, poly([[L + 4, 24], [L + 4, 15], [L + 62, O + 4], [L + 70, O + 4]]), "rgba(255,255,255,.5)", 0);
  c.lineWidth = 2; c.strokeStyle = "rgba(255,255,255,.9)"; for (const [x, y, r] of [[36, 34, 4.5], [30, 20, 3], [38, 8, 2.5]]) { circ(c, x, y, r); c.stroke(); }
  for (const p of [[[L, O], [L + tx, O + ty], [R + tx, O + ty], [R, O]], [[R, O], [R + tx, O + ty], [R + tx, U - 9], [R, U]], [[L, O], [R, O], [R, U], [L, U]]]) malen(c, poly(p), null, 4.5);
  c.beginPath(); c.moveTo(L + 5, U - 8); c.lineTo(L + 5, O + 5); c.lineTo(R - 5, O + 5); c.lineWidth = 2.5; c.strokeStyle = "#fff"; c.stroke();
  // flache Schneekante mit Zapfen: sitzt vorn auf, Haare und Ohren schauen darüber hinaus
  malen(c, q => {
    q.moveTo(L - 6, O + 2); q.quadraticCurveTo(L - 4, O - 9, L + 14, O - 7); q.quadraticCurveTo(-26, O - 13, -6, O - 7); q.quadraticCurveTo(16, O - 13, 32, O - 7); q.quadraticCurveTo(R + 6, O - 8, R + 6, O + 2);
    for (const [x, d] of [[R - 6, 15], [28, 6], [16, 10], [0, 5], [-18, 9], [-36, 7], [-48, 19], [L - 6, 4]]) q.quadraticCurveTo(x + 9, O + d * 1.7, x, O + 4);
  }, lin(c, O - 12, O + 16, [[0, "#fff"], [1, "#cdeaff"]]), 3.5);
  for (const [x, w, l, b, h] of [[-52, -0.2, 40, 11, 0], [-32, -0.06, 24, 8, 1], [34, 0.1, 26, 8, 1], [56, 0.22, 44, 11, 1]]) kristall(c, x, w, l, b, h);
});
/** Eisblock um die Figur bei (x, y) mit Radius r; risse 0 bis 3 zeigen, wie weit das Freihämmern ist */
export function eisblock(c, x, y, r, risse, a) {
  const k = r / HR;
  c.save(); c.globalAlpha *= a;
  an(c, x, y, k, k, () => {
    blit(c, eisBild()); if (!risse) return;
    c.beginPath(); for (const p of EIS_RISSE.slice(0, risse)) p.forEach(([u, v], i) => c[i ? "lineTo" : "moveTo"](u, v));
    c.lineJoin = c.lineCap = "round"; band(c, 3.5, "#fff");
  });
  c.restore();
}

// ---------- Torwand ----------
const STEIN = 40;
/** Dicke der Torwand (Bild): Die Feldseite liegt auf der Kante, an der der Ball abprallt, der Rest steht im Tor */
export const WAND_W = 58;
const steinReihen = h => Math.max(3, Math.round(h / STEIN));
const wandRiss = (c, x, y) => { c.beginPath(); [[-9, -44], [5, -24], [-6, -8], [8, 12], [-3, 34]].forEach(([u, v], i) => c[i ? "lineTo" : "moveTo"](x + u, y + v)); c.moveTo(x + 5, y - 24); c.lineTo(x + 11, y - 36); c.lineCap = "round"; band(c, 3, "#fff"); };
/** Mauerwerk im Verband auf der Fläche (0, -h) bis (b, 0); hell: Farben der Läufer, versatz: Fuge der geraden Reihen (0..1) */
function mauerwerk(c, b, h, farben, versatz) {
  const n = steinReihen(h), s = h / n;
  c.fillStyle = "#173f8e"; c.fillRect(0, -h, b, h);
  for (let i = 0; i < n; i++) for (const [u, v] of i % 2 ? [[0, 1]] : [[0, versatz], [versatz, 1]]) {
    const y = -h + i * s;
    malen(c, box(u * b + 1.2, y + 1.2, (v - u) * b - 2.4, s - 2.4, 3), farben[(i + (u ? 1 : 0)) % 2], 0);
    c.fillStyle = "rgba(255,255,255,.75)"; c.fillRect(u * b + 4, y + 5, (v - u) * b - 8, 3.5);
  }
}
/** Hinterer Teil der Mauer: Feldseite und Oberkante, genau in der Flucht des Tors vom vorderen zum hinteren Pfosten */
export function wandHinten(c, fx, top, d, tiefe, riss, a) {
  const h = G - top, hb = Math.round(h / 40) * 40, D = Math.abs(tiefe[0]), dyD = tiefe[1];
  const l = layer(["puwandh", hb, D | 0, riss].join(), -WAND_W - 6, -hb + dyD - 8, D + 6, 6, q => {
    q.lineJoin = "round";
    q.save(); q.transform(1, dyD / D, 0, 1, 0, 0);   // Schräge: x läuft in die Tiefe
    mauerwerk(q, D, hb, ["#4fb4ff", "#2f8fe8"], 0.5); if (riss) wandRiss(q, D / 2, -hb * 0.45); q.restore();
    malen(q, poly([[0, 0], [D, dyD], [D, dyD - hb], [0, -hb]]), null, 4.5);
    malen(q, poly([[0, -hb], [D, dyD - hb], [D - WAND_W, dyD - hb], [-WAND_W, -hb]]), "#e6f7ff", 4.5);
  });
  c.save(); c.globalAlpha *= a; an(c, fx, G, d, h / hb, () => blit(c, l)); c.restore();
}
/** Vorderer Teil: Stirnseite derselben Mauer; licht: [Höhe y, Stärke 0..1] des Treffers */
export function wandVorn(c, fx, top, d, riss, licht, a) {
  const h = G - top, hb = Math.round(h / 40) * 40, n = steinReihen(hb);
  const l = layer(["puwandv", hb, riss].join(), -WAND_W - 6, -hb - 6, 6, 6, q => {
    q.lineJoin = "round"; q.save(); q.translate(-WAND_W, 0); mauerwerk(q, WAND_W, hb, ["#2f7fdc", "#1c62c4"], 0.5); if (riss) wandRiss(q, WAND_W / 2, -hb * 0.62); q.restore();
    malen(q, box(-WAND_W, -hb, WAND_W, hb, 0), null, 4.5);
  });
  c.save(); c.globalAlpha *= a; an(c, fx, G, d, h / hb, () => {
    blit(c, l);
    if (licht[1] > 0) for (let i = 0; i < n; i++) {
      const y = -hb + i * hb / n, k = 1 - Math.abs(y + hb / n / 2 + (G - licht[0]) * hb / h) / 58; if (k <= 0) continue;
      c.globalAlpha = a * licht[1] * Math.min(0.5, k * 1.2); c.fillStyle = "#fffbd8"; c.fillRect(-WAND_W + 1, y + 1, WAND_W - 2, hb / n - 2);
    }
  });
  c.restore();
}

// ---------- Magnetschuh ----------
/** Hufeisenmagnet über der Ferse, Pole zum Ball (b fehlt: nach vorn) */
export function magnet(c, g, b) {
  const x = g.x - g.ux * g.L * 1.02, y = g.y - g.uy * g.L * 1.02 - g.L * 0.2, w = b ? Math.atan2(b.y - y, b.x - x) : Math.atan2(g.uy, g.ux);
  const l = layer("puhuf", -36, -36, 36, 36, q => gestanzt(q, z => { z.scale(23, 23); hufeisen(z); }, { weiss: 3, tinte: 2.5 }), 1.4);
  c.save(); c.translate(x, y); c.rotate(w - Math.PI / 2); c.scale(g.L / 48, g.L / 48); blit(c, l); c.restore();
}
const zug = () => layer("puzug", -17, -20, 17, 20, q => { q.lineJoin = q.lineCap = "round"; q.beginPath(); q.moveTo(6, -10); q.lineTo(-5, 0); q.lineTo(6, 10); band(q, 8, "#fff"); }, 1.3);
/** Zug am Ball: grüner Ring mit weißem Rand, drei dicke weiße Winkel laufen von außen auf den Schuh zu. x, y: Schuhspitze */
export function magnetZug(c, x, y, b, t, a) {
  const w = Math.atan2(b.y - y, b.x - x), u = (t * 0.55) % 1;
  c.save(); c.globalAlpha *= a; circ(c, b.x, b.y, b.r + 5); bandHell(c, 5, "#19d873");
  c.translate(b.x, b.y);
  for (let i = 0; i < 3; i++) {
    const v = ((u + i / 3) % 1) * 2, d = b.r + 20 + (2 - v) * 21;
    c.save(); c.globalAlpha *= Math.min(1, v * 2, (2 - v) * 3); c.rotate(w + (i - 1) * 0.62); c.translate(d, 0); blit(c, zug()); c.restore();
  }
  c.restore();
}

// ---------- Schuh und Kopf ----------
const zungenBild = f => layer("puzungen" + f, -66, -36, 66, 24, q => [[-34, 9, -0.3, 0.66], [35, 10, 0.3, 0.6]].forEach(([x, y, w, s], i) => { q.save(); q.translate(x, y); q.rotate(w); q.scale(s * 30, s * 30); flamme(q, [-0.1, 0.02, 0.12][(f + i) % 3], 0.12); q.restore(); }));
/** Brennender Schuh, hinter der Figur: vier Flammen schlagen vom Schuh links und rechts am Kopf hoch */
export function schuhFeuer(c, g, t) {
  const n = Math.floor(t * 8) % 3, k = g.L / 48;
  const l = layer("pufeuer" + n, -108, -86, 108, 26, q => gestanzt(q, z => {
    for (const [x, y, w, s] of [[-54, -7, -0.42, 34], [54, -7, 0.42, 34], [-31, 0, -0.2, 50], [31, 0, 0.2, 50]]) { z.save(); z.translate(x, y); z.rotate(w); z.scale(s, s); flamme(z, [-0.1, 0.02, 0.12][(n + (x > 0 ? 1 : 0)) % 3], 2.8 / s); z.restore(); }
  }, { weiss: 3, tinte: 2.5 }));
  an(c, g.x - g.ux * g.L * 0.1, g.y + g.L * 0.14, k, k, () => blit(c, l));
}
/** Brennender Schuh, vorn: drei Zungen an Ferse, Rist und Spitze, der Schuh bleibt zu sehen */
export function schuhZungen(c, g, t) {
  const f = Math.floor(t * 8) % 3, k = g.L / 48;
  c.save(); c.translate(g.x, g.y); c.scale(g.dir, 1); c.rotate(-Math.atan2(-g.uy, Math.abs(g.ux))); c.scale(k, k);
  blit(c, zungenBild(f)); c.restore();
}
/** Der nächste Schuss brennt: Glutring mit kleinen Zungen um den Ball */
export function glutball(c, b, t) {
  const l = layer("puglutball" + Math.floor(t * 8) % 3, -56, -60, 56, 50, q => {
    const w = [-0.1, 0.02, 0.12][Math.floor(t * 8) % 3];
    gestanzt(q, z => {
      for (const [x, y, r, s] of [[-24, -14, -0.75, 17], [0, -25, 0, 21], [24, -14, 0.75, 17]]) { z.save(); z.translate(x, y); z.rotate(r); z.scale(s, s); flamme(z, w, 0.12); z.restore(); }
      circ(z, 0, 0, 29); z.lineWidth = 9; z.strokeStyle = INK; z.stroke(); z.lineWidth = 5.5; z.strokeStyle = "#ff7a1c"; z.stroke();
    }, { weiss: 2, tinte: 2 });
    q.globalCompositeOperation = "destination-out"; circ(q, 0, 0, 24.5); q.fill();
  });
  an(c, b.x, b.y, b.r / 24, b.r / 24, () => blit(c, l));
}
/** Restliche Effet-Schüsse: ein durchgehender Pfeilbogen um den Schuh, mit jedem Schuss kürzer */
export function effetBogen(c, g, rest, t) {
  const rx = g.L * 1.15, ry = g.L * 0.42, w0 = -0.05 + Math.sin(t * 4) * 0.06, w1 = w0 + 0.7 + Math.min(3, rest) * 0.8;
  c.save(); c.translate(g.x, g.y + g.L * 0.02); c.lineCap = "round";
  c.beginPath(); c.ellipse(0, 0, rx, ry, 0, w0, w1); bandHell(c, 8, "#ff6a1c");
  c.translate(rx * Math.cos(w0), ry * Math.sin(w0)); blit(c, layer("pueffet", -26, -28, 26, 26, q => gestanzt(q, z => pfeil(z, 0, 0, -Math.PI / 2, 15, "#ff6a1c"), { weiss: 2.5, tinte: 2 })), 0, -6); c.restore();
}
/** Drall am Ball: zwei Pfeilbögen jagen sich */
export function drall(c, b, t) {
  const l = layer("pudrall", -52, -52, 52, 52, q => { q.lineCap = "round"; for (const w of [0, Math.PI]) { q.beginPath(); q.arc(0, 0, 36, w, w + 1.6); band(q, 6, "#ff7a2b"); pfeil(q, Math.cos(w + 1.85) * 36, Math.sin(w + 1.85) * 36, w + 1.85 + Math.PI / 2, 11, "#ff7a2b"); } });
  c.save(); c.translate(b.x, b.y); c.rotate(t * 11); c.scale(b.r / 24, b.r / 24); blit(c, l); c.restore();
}
/** Flügel an der Ferse, schlag: Drehung */
export function schuhFluegel(c, g, schlag) {
  // beide Flügel in einer Ebene, sie schlagen gemeinsam um die Ferse
  const k = g.L / 48, l = layer("pufluegel", -98, -84, 26, 46, q => {
    for (const [x, y, w, z] of [[-2, 4, -0.35, 1.2], [0, 0, 0.3, 1.75]]) { q.save(); q.translate(x, y); q.rotate(w); q.scale(z, z); blit(q, layer("pufluegel1", -50, -46, 16, 22, m => gestanzt(m, n => { n.scale(31, 31); fluegel(n, "#3ddc84"); }, { weiss: 1.8, tinte: 1.3 }), 1.7)); q.restore(); }
  });
  c.save(); c.translate(g.x - g.ux * g.L * 0.5 - g.dir * 10 * k, g.y - g.uy * g.L * 0.4 - 4 * k); c.scale(g.dir * k, k); c.rotate(schlag); blit(c, l); c.restore();
}
/** Dicke Pfeile links und rechts am Kopf: wachsen (nach außen) oder schrumpfen (nach innen, dazu gestrichelt die alte Größe); u 0..1 */
export function groessenPfeile(c, x, y, r, u, gross) {
  const s = Math.max(30, r * 0.5), d = r + s * (gross ? 0.95 + eo(u) * 0.5 : 2 - eo(u) * 0.5);
  const l = layer("pugroesse" + gross, -36, -36, 36, 36, q => gestanzt(q, z => pfeil(z, 0, 0, 0, 26, gross ? "#12c96a" : "#d45cff"), { weiss: 4, tinte: 3 }), 1.4);
  c.save(); c.globalAlpha *= Math.min(1, u * 8, (1 - u) * 4);
  if (!gross) { const R = HR * 1.12; c.setLineDash([13, 10]); c.lineCap = "round"; circ(c, x, y + r - HR, R); c.lineWidth = 8; c.strokeStyle = INK; c.stroke(); c.lineWidth = 4; c.strokeStyle = "#fff"; c.stroke(); c.setLineDash([]); }
  for (const q of [-1, 1]) an(c, x + q * d, y, (gross ? q : -q) * s / 26, s / 26, () => blit(c, l));
  c.restore();
}
/** Wumms-Stern hinter der Spitze des Riesenschuhs, u 0..1 atmet */
export function wumms(c, g, u) {
  const l = layer("puwumms", -74, -74, 74, 74, q => gestanzt(q, z => {
    for (const [r, col] of [[60, "#ff6a1c"], [41, "#ffd36b"]]) { z.beginPath(); for (let i = 0; i < 20; i++) { const w = i * Math.PI / 10, d = r * (i % 2 ? 0.62 : i % 4 ? 0.88 : 1); z.lineTo(Math.cos(w) * d, Math.sin(w) * d); } z.closePath(); z.fillStyle = col; z.fill(); if (r === 60) { z.lineWidth = 3.5; z.strokeStyle = INK; z.stroke(); } }
  }, { weiss: 4, tinte: 3 })), s = (0.92 + 0.1 * u) * g.L / 90;
  an(c, g.x + g.ux * g.L * 0.5, g.y + g.uy * g.L * 0.5 - g.L * 0.08, s, s, () => blit(c, l));
}
/** Schutzblase mit Radius r */
export function blase(c, x, y, r, a) {
  const l = layer("publase", -92, -92, 92, 92, q => {
    const g = q.createRadialGradient(-24, -30, 20, 0, 0, 84); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.72, "rgba(130,215,255,.14)"); g.addColorStop(1, "rgba(70,180,255,.55)");
    circ(q, 0, 0, 84); q.fillStyle = g; q.fill(); q.lineWidth = 9; q.strokeStyle = INK; q.stroke(); q.lineWidth = 5; q.strokeStyle = "#7fd8ff"; q.stroke();
    q.lineCap = "round"; q.strokeStyle = "#fff"; q.lineWidth = 7; q.beginPath(); q.arc(0, 0, 74, Math.PI * 1.1, Math.PI * 1.3); q.stroke(); q.beginPath(); q.arc(0, 0, 74, Math.PI * 1.36, Math.PI * 1.38); q.stroke();
    q.lineWidth = 5; q.globalAlpha = 0.7; q.beginPath(); q.arc(0, 0, 73, 0.35, 0.85); q.stroke();
  });
  c.save(); c.globalAlpha *= a; an(c, x, y, r / 84, r / 84, () => blit(c, l)); c.restore();
}

// ---------- Ball und Feld ----------
/** Schwerelos: der Ball wird zum Ringplaneten; vorn: Hälfte des Rings vor bzw. hinter dem Ball */
export function planetenring(c, b, vorn, a) {
  c.save(); c.globalAlpha *= a; c.translate(b.x, b.y); c.rotate(-0.32); c.lineCap = "round";
  c.beginPath(); c.ellipse(0, 0, b.r * 1.62, b.r * 0.5, 0, vorn ? 0 : Math.PI, vorn ? Math.PI : TAU); band(c, 5, "#ffd24a"); c.restore();
}
/** Scholle mit Gras (0) oder Stein (1), schwebend, mit weißem Stanzrand */
const brocken = i => layer("pubrocken" + i, -42, -42, 42, 42, q => gestanzt(q, z => {
  const art = i % 2, s = 1.05 + (i % 3) * 0.3; z.rotate((streu(i + 1)[0] - 0.5) * 0.9); z.scale(s, s);
  z.lineJoin = "round"; malen(z, poly(art ? [[-14, 3], [-8, -11], [7, -12], [15, 0], [6, 11], [-8, 11]] : [[-16, -4], [16, -4], [12, 8], [3, 14], [-9, 11]]), art ? "#cfc6f5" : "#c98147", 3);
  if (art) malen(z, poly([[-7, -1], [-3, -8], [5, -8]]), "#fff", 0); else malen(z, poly([[-17, -2], [-17, -11], [-9, -14], [9, -14], [17, -11], [17, -2], [8, 2], [0, -2], [-8, 2]]), "#a8f06a", 3);
}, { weiss: 3.4, tinte: 2.7 }));
/** Schwerelos: Schollen und Steine steigen von x0 bis x1 vom Rasen auf, n Stück; h: Steighöhe; frei(x, y): Deckkraft neben Köpfen */
export function schwebeteile(c, x0, x1, n, h, t, a, frei) {
  for (let i = 0; i < n; i++) {
    const [u, v] = streu(i + 1), k = (v + t * (0.1 + u * 0.06)) % 1, x = x0 + (x1 - x0) * (i + 0.2 + u * 0.6) / n, y = G + 6 - k * h, f = frei(x, y);
    if (f <= 0) continue;
    c.save(); c.globalAlpha *= a * f * Math.min(1, k * 7, (1 - k) * 4); blit(c, brocken(i % 6), x + Math.sin(t * 0.9 + i) * 5, y); c.restore();
  }
}
/** Schwerelos an einer Figur: lila Schein am Boden, Auftriebswinkel steigen links und rechts auf */
export function auftrieb(c, x, r, t, a) {
  const l = layer("puauftrieb", -24, -20, 24, 20, q => { q.lineJoin = q.lineCap = "round"; q.beginPath(); q.moveTo(-12, 6); q.lineTo(0, -6); q.lineTo(12, 6); bandHell(q, 6, "#b45cff"); }, 1.3);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const k = (i / 3 + t * 0.55) % 1; c.save(); c.globalAlpha *= a * Math.min(1, k * 5, (1 - k) * 4); c.translate(x + s * (r + 28), G - 6 - k * 120); blit(c, l); c.restore(); }
}
/** Ball in der Zeitblase: Nachbilder hinter ihm und ein Zifferblatt als Rand zeigen das Abbremsen */
export function zeitball(c, b, t, a) {
  const v = Math.hypot(b.vx || 0, b.vy || 0), l = layer("puzeitball", -48, -48, 48, 48, q => {
    circ(q, 0, 0, 33); q.lineWidth = 11; q.strokeStyle = INK; q.stroke(); q.lineWidth = 7; q.strokeStyle = "#8fe0ff"; q.stroke();
    q.beginPath(); for (let i = 0; i < 12; i++) { const w = i * TAU / 12, m = Math.cos(w), n = Math.sin(w); q.moveTo(m * 30.5, n * 30.5); q.lineTo(m * 35.5, n * 35.5); } q.lineWidth = 2.5; q.strokeStyle = "#1f6fd6"; q.stroke();
  });
  c.save(); c.globalAlpha *= a; const ga = c.globalAlpha;
  if (v > 60) for (let i = 3; i > 0; i--) { const d = i * b.r * 1.15 + b.r * 0.3; c.globalAlpha = ga * (0.85 - i * 0.2); circ(c, b.x - b.vx / v * d, b.y - b.vy / v * d, b.r * (1.05 - i * 0.13)); c.fillStyle = "#c9f2ff"; c.fill(); c.lineWidth = 3; c.strokeStyle = "#1f6fd6"; c.stroke(); }
  c.globalAlpha = ga; c.translate(b.x, b.y); c.scale(b.r / 24, b.r / 24); blit(c, l); c.restore();
}
const PORTAL = [30, 60];
/** Portal hinter den Figuren: farbiger Schlund mit Schein */
export function portalHinten(c, x, y, col, s, a) {
  const l = layer("puporh" + col, -70, -92, 70, 92, q => {
    q.scale(0.62, 1); const g = q.createRadialGradient(0, 0, 40, 0, 0, 90); g.addColorStop(0, hexA(col, 0.8)); g.addColorStop(1, hexA(col, 0)); circ(q, 0, 0, 90); q.fillStyle = g; q.fill();
    const m = q.createRadialGradient(0, 0, 6, 0, 0, 58); m.addColorStop(0, shade(col, -0.3)); m.addColorStop(0.6, shade(col, -0.62)); m.addColorStop(1, "#1c1450"); circ(q, 0, 0, 58); q.fillStyle = m; q.fill();
  });
  c.save(); c.globalAlpha *= a; an(c, x, y, s, s, () => blit(c, l)); c.restore();
}
/** Portal vor den Figuren: dicker Ring, heller drehender Strudel, großer Pfeil zeigt hinein bzw. heraus */
export function portalVorn(c, x, y, col, s, a, t, dir, rein) {
  const l = layer("puporv" + col, -44, -74, 44, 74, q => { q.beginPath(); q.ellipse(0, 0, ...PORTAL, 0, 0, TAU); q.lineWidth = 19; q.strokeStyle = INK; q.stroke(); q.lineWidth = 12; q.strokeStyle = col; q.stroke(); q.beginPath(); q.ellipse(0, 0, PORTAL[0] + 2, PORTAL[1] + 2, 0, Math.PI * 1.05, Math.PI * 1.45); q.lineWidth = 4; q.lineCap = "round"; q.strokeStyle = "#fff"; q.stroke(); });
  const p = layer("puporpf" + col, -38, -36, 38, 36, q => gestanzt(q, z => pfeil(z, 0, 0, 0, 25, col), { weiss: 3.5, tinte: 3 }));
  c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s); blit(c, l);
  c.save(); c.scale(0.5, 1); c.rotate(t * 2.4); c.lineCap = "round"; c.lineWidth = 9;
  for (let i = 0; i < 3; i++) { c.strokeStyle = i === 1 ? "#fff" : shade(col, 0.35); c.beginPath(); for (let n = 0; n <= 10; n++) { const w = i * TAU / 3 + n * 0.26, r = 46 - n * 4.2; c.lineTo(Math.cos(w) * r, Math.sin(w) * r); } c.stroke(); } c.restore();
  an(c, dir * (rein ? -72 : 72) + dir * Math.sin(t * 5) * 6, 0, dir, 1, () => blit(c, p)); c.restore();
}
/** Punktspur im Bogen vom Eingang zum Ausgang, wandert in Flugrichtung und wechselt von Orange nach Blau */
export function portalSpur(c, ax, ay, bx, by, t, a) {
  const L = Math.hypot(bx - ax, by - ay), n = Math.max(3, Math.round(L / 62)), hoch = Math.min(110, L * 0.22);
  c.save(); c.globalAlpha *= a; c.lineWidth = 3; c.strokeStyle = INK;
  for (const blau of [0, 1]) {
    c.beginPath();
    for (let i = 0; i < n; i++) { const u = (i + (t * 1.2) % 1) / n, x = ax + (bx - ax) * u, y = ay + (by - ay) * u - Math.sin(u * Math.PI) * hoch; if (u * L < 50 || (1 - u) * L < 50 || (u >= 0.5) !== !!blau) continue; c.moveTo(x + 6.5, y); c.arc(x, y, 6.5, 0, TAU); }
    c.stroke(); c.fillStyle = blau ? "#8fdcff" : "#ffb066"; c.fill();
  }
  c.restore();
}
const boe = () => layer("puboe", -30, -48, 250, 32, q => {
  q.lineCap = q.lineJoin = "round";
  const zug2 = (y, s, e, r) => { q.beginPath(); q.moveTo(s, y); q.quadraticCurveTo((s + e) / 2, y - 9, e, y); q.arc(e, y - r, Math.abs(r), r > 0 ? Math.PI / 2 : -Math.PI / 2, r > 0 ? -Math.PI * 0.8 : Math.PI * 0.8, r > 0); };
  for (const [w, col] of [[19, INK], [13, "#9b6bf2"], [7, "#fff"]]) { q.lineWidth = w; q.strokeStyle = col; zug2(0, 0, 205, 17); q.stroke(); zug2(16, 60, 150, -7); q.stroke(); }
}, 0.75);
/** Rückenwind hinter der Figur, der er hilft: drei Böen von hinten und eine lila Schubspur aus Winkeln am Boden */
export function rueckenwind(c, x, y, r, d, t, a) {
  const l = layer("puschub", -22, -14, 22, 14, q => { q.lineJoin = q.lineCap = "round"; q.beginPath(); q.moveTo(-9, -7); q.lineTo(9, 0); q.lineTo(-9, 7); bandHell(q, 6, "#a45cff"); });
  c.save(); c.globalAlpha *= a;
  for (let i = 0; i < 5; i++) { const u = (i + t * 1.6) % 5, k = u / 5; c.save(); c.globalAlpha *= Math.min(1, k * 4, (1 - k) * 5); c.translate(x + d * (-r * 3.3 + k * r * 6), G + 9); c.scale(d * (0.8 + k * 0.5), 0.8 + k * 0.5); blit(c, l); c.restore(); }
  for (let i = 0; i < 3; i++) { const u = Math.sin(t * 5 + i * 2) * 8, s = i === 1 ? 0.88 : 0.68; c.save(); c.translate(x - d * (r * 0.92 + 222 * s - u), y + (i - 1) * r * 0.78); c.scale(d * s, s); blit(c, boe()); c.restore(); }
  c.restore();
}
/** Kleine Böe hinter dem Ball: der Wind schiebt auch ihn */
export function ballwind(c, b, d, t, a) {
  c.save(); c.globalAlpha *= a; c.translate(b.x - d * (b.r * 1.5 + 114 - Math.sin(t * 5) * 6), b.y); c.scale(d * 0.5, 0.5); blit(c, boe()); c.restore();
}
/** Riss im Boden von x0 bis x1: eine Spalte, die zum Opfer hin breiter wird, daran wenige Schollen, jede höher als die vorige */
export function bodenriss(c, x0, x1, a, fertig = false) {
  if (fertig) {   // ganz aufgerissen steht er still: als Ebene
    const m = Math.round(x0), L = Math.round(x1) - m; c.save(); c.globalAlpha *= a;
    blit(c, layer("puriss" + L, Math.min(0, L) - 22, G - 100, Math.max(0, L) + 22, G + 45, q => bodenriss(q, 0, L, 1)), m); c.restore(); return;
  }
  const d = x1 >= x0 ? 1 : -1, L = Math.abs(x1 - x0), n = Math.max(2, Math.round(L / 120)), zack = n * 2, oben = [], unten = [];
  for (let i = 0; i <= zack; i++) { const k = i / zack, x = x0 + d * L * k, w = 3 + 15 * k, m = G + 14 + (i % 2 ? 5 : -5); oben.push([x, m - w * 0.7]); unten.push([x + d * 8, m + w * 0.6]); }
  c.save(); c.globalAlpha *= a; c.lineJoin = "round";
  c.beginPath(); poly([...oben, ...unten.reverse()])(c); c.lineWidth = 13; c.strokeStyle = INK; c.stroke(); c.lineWidth = 7; c.strokeStyle = "#e0b0ff"; c.stroke(); c.fillStyle = "#3a1478"; c.fill();
  const l = layer("puscholle", -46, -70, 46, 14, q => gestanzt(q, z => {
    z.lineJoin = "round"; malen(z, poly([[-32, 4], [-26, -32], [30, -48], [34, 2], [4, 8]]), "#c98147", 4);
    malen(z, poly([[-31, -20], [-31, -36], [30, -60], [36, -44], [35, -30], [18, -34], [6, -22], [-12, -28]]), "#7be85a", 4);
  }, { weiss: 2.5, tinte: 2 }));
  for (let i = 0; i < n; i++) { const k = (i + 0.5) / n, s = 0.5 + 0.85 * k; if (L * (1 - k) < 78) continue; an(c, x0 + d * L * k, G + 12, d * s, s, () => blit(c, l)); }
  c.restore();
}
/** Zeitblase: Bogen als Zifferblatt mit Sanduhr am Scheitel, unten schließt eine Bodenkante; von, bis: Winkel des Bogens */
export function zeitbogen(c, cx, rx, ry, von, bis, t, a) {
  c.save(); c.globalAlpha *= a; c.lineCap = "round"; c.beginPath(); c.ellipse(cx, G, rx, 24, 0, TAU - bis, TAU - von); c.fillStyle = "rgba(90,170,255,.25)"; c.fill(); c.beginPath(); c.ellipse(cx, G, rx, ry, 0, von, bis);
  c.ellipse(cx, G, rx, 24, 0, TAU - bis, TAU - von); c.lineWidth = 11; c.strokeStyle = "rgba(21,17,46,.55)"; c.stroke(); c.lineWidth = 6; c.strokeStyle = "#8fdcff"; c.stroke();
  c.beginPath(); for (let i = 1; i < 12; i++) { const w = Math.PI + i * Math.PI / 12; if (w < von || w > bis || i === 6) continue; const k = i % 3 ? 16 : 28, m = Math.cos(w), n = Math.sin(w); c.moveTo(cx + m * (rx - 10), G + n * (ry - 10)); c.lineTo(cx + m * (rx - 10 - k), G + n * (ry - 10 - k)); }
  c.lineWidth = 5; c.strokeStyle = "rgba(220,245,255,.8)"; c.stroke();
  c.translate(cx, G - ry + 6); c.rotate(Math.sin(t * 1.2) * 0.22); blit(c, layer("pusand", -36, -40, 36, 40, q => gestanzt(q, z => { z.scale(23, 23); sanduhr(z); }, { weiss: 3, tinte: 3 }))); c.restore();
}

// ---------- Riesentor ----------
/** Leuchtender Rahmen des Riesentors: dicke orange Rohre mit heller Kante, linien: Streckenzüge */
export function torRahmen(c, linien, a) {
  c.save(); c.globalAlpha *= a; c.lineJoin = c.lineCap = "round"; c.beginPath();
  for (const l of linien) l.forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](x, y));
  c.lineWidth = 17; c.strokeStyle = INK; c.stroke(); c.lineWidth = 11; c.strokeStyle = "#ff5a1f"; c.stroke(); c.lineWidth = 3.5; c.strokeStyle = "#ffd36b"; c.stroke(); c.restore();
}
/** Dicker Pfeil in der Öffnung des gewachsenen Tors, dicht unter der Latte */
export function torPfeil(c, x, y, t, a) {
  c.save(); c.globalAlpha *= a; c.translate(x, y + 74 + Math.sin(t * 5) * 6);
  blit(c, layer("putorpfeil", -52, -54, 52, 54, q => gestanzt(q, z => pfeil(z, 0, 0, -Math.PI / 2, 40, "#ff5a1f"), { weiss: 4, tinte: 3.5 }))); c.restore();
}
/** Goldregen hinter der Figur (Super voll): deckender Strahlenkranz mit Kontur, u 0..1 */
export function goldkranz(c, x, y, r, u, dreh) {
  const l = layer("pugold", -132, -132, 132, 132, q => gestanzt(q, z => {
    for (const [k, col] of [[1, "#ffc21a"], [0.8, "#fff08a"]]) { z.beginPath(); for (let i = 0; i < 24; i++) { const w = i * TAU / 24, d = k * (i % 2 ? 74 : i % 4 ? 100 : 120); z.lineTo(Math.cos(w) * d, Math.sin(w) * d); } z.closePath(); z.fillStyle = col; z.fill(); if (k === 1) { z.lineWidth = 4; z.strokeStyle = INK; z.stroke(); } }
  }, { weiss: 4, tinte: 4 }));
  const s = r / 54 * (0.5 + 0.7 * eo(u * 2)); c.save(); c.globalAlpha *= Math.min(1, (1 - u) * 5); c.translate(x, y); c.rotate(dreh); c.scale(s, s); blit(c, l); c.restore();
}
/** Doppelgänger: drei Phasen der Scanlines, blauer Stanzrand; kopf zeichnet die Figur um den Ursprung mit Radius HR */
export function hologramm(c, key, ph, x, y, kopf) {
  const m = HR * 1.95;
  blit(c, layer(["puholo", key, ph].join(), -m, -m, m, m, q => gestanzt(q, z => {
    kopf(z); z.globalCompositeOperation = "source-atop"; z.fillStyle = "rgba(50,160,255,.55)"; z.fillRect(-m, -m, 2 * m, 2 * m);
    z.fillStyle = "rgba(255,255,255,.3)"; for (let v = -m + ph * 3; v < m; v += 9) z.fillRect(-m, v, 2 * m, 3);
  }, { weiss: 4, tinte: 2.5, rand: "#8fe4ff" })), x, y);
}
