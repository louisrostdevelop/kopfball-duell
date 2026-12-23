// Wirkungen der Power-ups an Figur, Ball und Tor: Bodenmarken, Eisblock, Torwand, Magnet, Flammen, Flügel, Blase,
// Portale, Windböen … Reine Zeichnung: Ort, Größe und Zeit kommen von powerup-fx.js. Was sich nicht bewegt, liegt als
// Ebene vor (layers.js). t ist bei „Weniger Bewegung“ schon angehalten (ruhe in powerup-fx.js).
import { FOOT, G, HR, SR } from "../../content/config.js";
import { box, blit, eo, layer, lin, poly, streu } from "./layers.js";
import { INK, TAU, circ, shade } from "./paint.js";
import { famCol, form, gestanzt, hexA } from "./powerup-art.js";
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
const STEIN = 46;
/** Breite der Stirnseite der Torwand */
export const WAND_W = 34;
const steinReihen = h => Math.max(3, Math.round(h / STEIN));
const wandRiss = (c, x, y) => { c.beginPath(); [[-9, -44], [5, -24], [-6, -8], [8, 12], [-3, 34]].forEach(([u, v], i) => c[i ? "lineTo" : "moveTo"](x + u, y + v)); c.moveTo(x + 5, y - 24); c.lineTo(x + 11, y - 36); c.lineCap = "round"; band(c, 3, "#fff"); };
const glas = (c, y0, y1) => lin(c, y0, y1, [[0, "#d8f6ff"], [0.35, "#6fcbff"], [1, "#2a86e4"]]);
/** Hinterer Teil der Mauer: die Seite zum Feld, schräg in die Tiefe wie das Tor, dazu blaues Licht auf dem Rasen */
export function wandHinten(c, fx, top, d, tiefe, riss, a) {
  const [dx, dy] = tiefe, h = G - top, hb = Math.round(h / 40) * 40, n = steinReihen(hb), D = Math.abs(dx) * 1.6, dyD = dy * 1.6;
  const schein = layer("puwandlicht", -4, -34, 184, 34, q => {
    const g = q.createRadialGradient(0, 0, 10, 0, 0, 180); g.addColorStop(0, "rgba(90,200,255,.75)"); g.addColorStop(1, "rgba(90,200,255,0)");
    q.save(); q.beginPath(); q.rect(-4, -40, 194, 74); q.clip(); q.scale(1, 0.17); circ(q, 0, 0, 180); q.fillStyle = g; q.fill(); q.restore();
  }, 0.5);
  const l = layer(["puwandh", hb, D | 0, riss].join(), -4, -hb + dyD - 8, D + 4, 6, q => {
    q.save(); q.transform(1, dyD / D, 0, 1, 0, 0); q.lineJoin = "round";   // Schräge: x läuft in die Tiefe
    malen(q, box(0, -hb, D, hb, 0), "#173f8e", 4);
    for (let i = 0; i < n; i++) for (const [u, v] of i % 2 ? [[0, 0.5], [0.5, 1]] : [[0, 1]]) {
      const y = -hb + i * hb / n; malen(q, box(u * D + 1, y + 1, (v - u) * D - 2, hb / n - 2, 3), glas(q, y, y + hb / n), 2.2);
      q.fillStyle = "rgba(255,255,255,.8)"; q.fillRect(u * D + 4, y + 5, (v - u) * D - 9, 3);
    }
    if (riss) wandRiss(q, D / 2, -hb * 0.45);
    q.restore();
  });
  c.save(); c.globalAlpha *= a; an(c, fx, G, d, 1, () => blit(c, schein)); an(c, fx, G, d, h / hb, () => blit(c, l)); c.restore();
}
/** Vorderer Teil: Stirnseite aus Glasbausteinen mit Deckstein, Sockel und Schildwappen; licht: [Höhe y, Stärke 0..1] des Treffers */
export function wandVorn(c, wx, top, d, riss, licht, a) {
  const h = G - top, hb = Math.round(h / 40) * 40, n = steinReihen(hb), w = WAND_W / 2;
  const l = layer(["puwandv", hb, riss].join(), -30, -hb - 14, 30, 22, q => {
    q.lineJoin = "round"; malen(q, box(-w, -hb, 2 * w, hb, 0), "#173f8e", 4);
    for (let i = 0; i < n; i++) { const y = -hb + i * hb / n; malen(q, box(-w + 1, y + 1, 2 * w - 2, hb / n - 2, 4), glas(q, y, y + hb / n), 2.2); q.fillStyle = "rgba(255,255,255,.9)"; q.fillRect(-w + 5, y + 5, 2 * w - 11, 4); q.fillRect(-w + 5, y + 5, 4, hb / n * 0.42); }
    malen(q, box(-w - 4, -hb - 7, 2 * w + 8, 11, 4), "#e6f7ff", 3.5); malen(q, box(-w - 8, -4, 2 * w + 16, 15, 4), "#3b5fb8", 3.5); q.fillStyle = "rgba(255,255,255,.6)"; q.fillRect(-w - 4, -1, 2 * w + 8, 3);
    if (riss) wandRiss(q, 0, -hb * 0.62);
    q.translate(0, -hb * 0.36); form(q, "def", 15); q.lineWidth = 10; q.strokeStyle = INK; q.stroke(); q.lineWidth = 5.5; q.strokeStyle = "#fff"; q.stroke(); q.fillStyle = "#3fb8ff"; q.fill();
    q.save(); q.clip(); q.fillStyle = "#1f78d8"; q.fillRect(0, -30, 30, 60); q.restore();
  });
  c.save(); c.globalAlpha *= a; c.translate(wx, G); c.scale(1, h / hb); blit(c, l);
  if (licht[1] > 0) for (let i = 0; i < n; i++) {
    const y = -hb + i * hb / n, k = 1 - Math.abs(y + hb / n / 2 + (G - licht[0]) * hb / h) / 58; if (k <= 0) continue;
    c.globalAlpha = a * licht[1] * Math.min(0.75, k * 1.4); c.fillStyle = "#fffbd8"; c.fillRect(-w + 1, y + 1, 2 * w - 2, hb / n - 2);
  }
  c.restore();
}

// ---------- Magnetschuh ----------
/** Hufeisenmagnet über der Ferse, Pole zum Ball (b fehlt: nach vorn) */
export function magnet(c, g, b) {
  const x = g.x - g.dir * g.L * 0.72, y = g.y - g.L * 0.1, w = b ? Math.atan2(b.y - y, b.x - x) : Math.atan2(g.uy, g.ux);
  const l = layer("puhuf", -36, -36, 36, 36, q => gestanzt(q, z => { z.scale(23, 23); hufeisen(z); }, { weiss: 3, tinte: 2.5 }), 1.4);
  c.save(); c.translate(x, y); c.rotate(w - Math.PI / 2); c.scale(g.L / 48, g.L / 48); blit(c, l); c.restore();
}
const zug = () => layer("puzug", -17, -20, 17, 20, q => { q.lineJoin = q.lineCap = "round"; q.beginPath(); q.moveTo(6, -10); q.lineTo(-5, 0); q.lineTo(6, 10); bandHell(q, 6, "#19d873"); }, 1.3);
/** Zug am Ball: grüner Ring mit weißem Rand, drei dicke Winkel laufen von außen auf den Schuh zu. x, y: Schuhspitze */
export function magnetZug(c, x, y, b, t, a) {
  const w = Math.atan2(b.y - y, b.x - x), u = (t * 1.1) % 1;
  c.save(); c.globalAlpha *= a; circ(c, b.x, b.y, b.r + 5); bandHell(c, 5, "#19d873");
  c.translate(b.x, b.y);
  for (let i = 0; i < 3; i++) for (const v of [u, u + 1]) {
    const d = b.r + 20 + (2 - v) * 21;
    c.save(); c.globalAlpha *= Math.min(1, v * 2, (2 - v) * 3); c.rotate(w + (i - 1) * 0.62); c.translate(d, 0); blit(c, zug()); c.restore();
  }
  c.restore();
}

// ---------- Schuh und Kopf ----------
/** Brennender Schuh, L: Schuhlänge. eine große Flamme schlägt von der Ferse nach hinten hoch, eine kleine an der Spitze */
export function schuhFlamme(c, g, t) {
  const f = Math.floor(t * 9), k = g.L / 48;
  const bild = n => layer("puflamme" + n, -40, -56, 40, 18, q => gestanzt(q, z => { z.scale(30, 30); flamme(z, [-0.1, 0.02, 0.12][n], 0.08); }, { weiss: 1.8, tinte: 1.4 }), 1.6);
  c.save(); c.translate(g.x, g.y); c.scale(g.dir, 1); c.rotate(-Math.atan2(-g.uy, Math.abs(g.ux))); c.scale(k, k);
  [[18, 4, 0.25, 0.85], [-15, 0, -0.88, 1.9]].forEach(([x, y, w, s], i) => { c.save(); c.translate(x, y); c.rotate(w); c.scale(s, s); blit(c, bild((f + i) % 3)); c.restore(); });
  c.restore();
}
/** Restliche Effet-Schüsse als dicke Bögen vorn um den Schuh (unter dem Gesicht) */
export function effetBogen(c, g, rest, t) {
  const rx = g.L * 0.92, ry = g.L * 0.36, w0 = 0.08 + Math.sin(t * 4) * 0.05;
  c.save(); c.translate(g.x, g.y + g.L * 0.08); c.lineCap = "round";
  for (let i = 2; i >= 0; i--) { const w = w0 + i * 1.02; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, w, w + 0.62); band(c, 7, i < rest ? "#ff7a2b" : "#d9d3e6"); }
  pfeil(c, rx * Math.cos(w0 - 0.12), ry * Math.sin(w0 - 0.12), -Math.PI / 2, 10, "#ff7a2b"); c.restore();
}
/** Drall am Ball: zwei Pfeilbögen jagen sich */
export function drall(c, b, t) {
  const l = layer("pudrall", -52, -52, 52, 52, q => { q.lineCap = "round"; for (const w of [0, Math.PI]) { q.beginPath(); q.arc(0, 0, 36, w, w + 1.6); band(q, 6, "#ff7a2b"); pfeil(q, Math.cos(w + 1.85) * 36, Math.sin(w + 1.85) * 36, w + 1.85 + Math.PI / 2, 11, "#ff7a2b"); } });
  c.save(); c.translate(b.x, b.y); c.rotate(t * 11); c.scale(b.r / 24, b.r / 24); blit(c, l); c.restore();
}
/** Flügel an der Ferse, schlag: Drehung */
export function schuhFluegel(c, g, schlag) {
  const l = layer("pufluegel", -50, -46, 14, 20, q => { q.scale(31, 31); fluegel(q); }, 1.3), k = g.L / 48;
  for (const [dx, dy, w, s] of [[-12, 2, -0.35, 0.8], [-6, -2, 0.42, 1.1]]) { c.save(); c.translate(g.x - g.ux * g.L * 0.4 + g.dir * dx * k, g.y - g.uy * g.L * 0.4 + (dy - 2) * k); c.scale(g.dir * k * s, k * s); c.rotate(w + schlag); blit(c, l); c.restore(); }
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
/** Wumms-Striche vor der Spitze des Riesenschuhs */
export function wumms(c, g, u) {
  c.save(); c.translate(g.x + g.ux * g.L * 0.62, g.y + g.uy * g.L * 0.62); c.rotate(Math.atan2(g.uy, g.ux)); c.lineCap = "round"; c.beginPath();
  for (const w of [-0.75, 0, 0.75]) { const a = 10 + 5 * u, b = a + 13; c.moveTo(Math.cos(w) * a, Math.sin(w) * a); c.lineTo(Math.cos(w) * b, Math.sin(w) * b); }
  band(c, 6.5, "#ffb52e"); c.restore();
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
/** Scholle mit Gras (0) oder Stein (1), schwebend */
const brocken = art => layer("pubrocken" + art, -20, -20, 20, 20, q => {
  q.lineJoin = "round"; malen(q, poly(art ? [[-12, 3], [-7, -10], [6, -11], [13, 0], [5, 10], [-7, 10]] : [[-14, -4], [14, -4], [11, 7], [3, 12], [-8, 9]]), art ? "#b9b4d6" : "#a5612f", 3.5);
  if (art) malen(q, poly([[-6, -1], [-3, -7], [4, -7]]), "#fff", 0); else malen(q, poly([[-15, -2], [-15, -10], [-8, -12], [8, -12], [15, -10], [15, -2], [7, 1], [0, -2], [-7, 1]]), "#5fdc62", 3.5);
}, 1.3);
/** Schwerelos: Schollen und Steine steigen von x0 bis x1 vom Rasen auf, n Stück; h: Steighöhe */
export function schwebeteile(c, x0, x1, n, h, t, a) {
  for (let i = 0; i < n; i++) {
    const [u, v] = streu(i + 1), k = (v + t * (0.1 + u * 0.06)) % 1, s = 1.05 + (i % 3) * 0.3;
    c.save(); c.globalAlpha *= a * Math.min(1, k * 7, (1 - k) * 4); c.translate(x0 + (x1 - x0) * (i + 0.2 + u * 0.6) / n, G + 6 - k * h); c.rotate((u - 0.5) * 1.2 + Math.sin(t * 0.9 + i) * 0.35); c.scale(s, s); blit(c, brocken(i % 2)); c.restore();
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
/** Portal hinter den Figuren: dunkler Schlund mit Schein */
export function portalHinten(c, x, y, col, s, a) {
  const l = layer("puporh" + col, -70, -92, 70, 92, q => {
    q.scale(0.62, 1); const g = q.createRadialGradient(0, 0, 40, 0, 0, 90); g.addColorStop(0, hexA(col, 0.8)); g.addColorStop(1, hexA(col, 0)); circ(q, 0, 0, 90); q.fillStyle = g; q.fill();
    const m = q.createRadialGradient(0, 0, 6, 0, 0, 58); m.addColorStop(0, "#050414"); m.addColorStop(0.7, "#1c1450"); m.addColorStop(1, shade(col, -0.45)); circ(q, 0, 0, 58); q.fillStyle = m; q.fill();
  });
  c.save(); c.globalAlpha *= a; an(c, x, y, s, s, () => blit(c, l)); c.restore();
}
/** Portal vor den Figuren: dicker Ring, drehender Strudel, Pfeil zeigt hinein bzw. heraus */
export function portalVorn(c, x, y, col, s, a, t, dir, rein) {
  const l = layer("puporv" + col, -44, -74, 44, 74, q => { q.beginPath(); q.ellipse(0, 0, ...PORTAL, 0, 0, TAU); q.lineWidth = 17; q.strokeStyle = INK; q.stroke(); q.lineWidth = 11; q.strokeStyle = col; q.stroke(); q.beginPath(); q.ellipse(0, 0, PORTAL[0] + 2, PORTAL[1] + 2, 0, Math.PI * 1.05, Math.PI * 1.45); q.lineWidth = 4; q.lineCap = "round"; q.strokeStyle = "#fff"; q.stroke(); });
  c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s); blit(c, l);
  c.save(); c.scale(0.5, 1); c.rotate(t * 2.4); c.lineCap = "round"; c.lineWidth = 5; c.strokeStyle = shade(col, 0.5);
  for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(0, 0, 42 - i * 12, i * 2.1, i * 2.1 + 2.6); c.stroke(); } c.restore();
  const u = (t * 0.8) % 1; c.globalAlpha *= Math.min(1, u * 4, (1 - u) * 4); pfeil(c, dir * (rein ? -58 + u * 20 : 38 + u * 20), 0, dir > 0 ? 0 : Math.PI, 14, col); c.restore();
}
const boe = () => layer("puboe", -30, -48, 250, 32, q => {
  q.lineCap = q.lineJoin = "round";
  const zug2 = (y, s, e, r) => { q.beginPath(); q.moveTo(s, y); q.quadraticCurveTo((s + e) / 2, y - 9, e, y); q.arc(e, y - r, Math.abs(r), r > 0 ? Math.PI / 2 : -Math.PI / 2, r > 0 ? -Math.PI * 0.8 : Math.PI * 0.8, r > 0); };
  for (const [w, col] of [[19, INK], [13, "#9b6bf2"], [7, "#fff"]]) { q.lineWidth = w; q.strokeStyle = col; zug2(0, 0, 205, 17); q.stroke(); zug2(16, 60, 150, -7); q.stroke(); }
}, 0.75);
/** Windböen: fette Schwünge mit lila Kante quer über den Rasen (nicht über Bande und Ränge) */
export function windboeen(c, x0, x1, d, t, a) {
  const B = x1 - x0 + 560;
  c.save(); c.globalAlpha *= a;
  for (let i = 0; i < 4; i++) { const y = 385 + (i * 83) % 200, u = (t * (520 + i % 3 * 90) + i * 431) % B - 280, s = 0.7 + i % 3 * 0.15; c.save(); c.translate(d > 0 ? x0 + u : x1 - u, y); c.scale(d * s, s); blit(c, boe()); c.restore(); }
  c.restore();
}
/** Rückenwind an der Figur, der er hilft: drei Böen schieben von hinten */
export function rueckenwind(c, x, y, r, d, t, a) {
  c.save(); c.globalAlpha *= a;
  for (let i = 0; i < 3; i++) { const u = Math.sin(t * 5 + i * 2) * 8, s = i === 1 ? 0.8 : 0.62; c.save(); c.translate(x - d * (r * 1.05 + 232 * s - u), y + (i - 1) * r * 0.72); c.scale(d * s, s); blit(c, boe()); c.restore(); }
  c.restore();
}
/** Riss im Boden von x0 bis x1: aufgerissene Spalte mit Erdkante und lila Glut, Seitenrisse, hochgekippte Schollen und Brocken */
export function bodenriss(c, x0, x1, a) {
  const d = x1 >= x0 ? 1 : -1, L = Math.abs(x1 - x0), oben = [[x0, G + 8]], unten = [[x0, G + 8]], n = Math.floor(L / 34);
  for (let i = 1; i <= n; i++) {
    const [u, v] = streu(i + 3), x = x0 + d * Math.min(L - 4, (i - 0.5 + (u - 0.5) * 0.7) * 34), m = G + 12 + (v - 0.5) * 20, w = (5 + u * 13) * Math.min(1, i / 2, (n + 1 - i) / 2);
    oben.push([x, m - w]); unten.push([x + d * (v - 0.5) * 22, m + w * 0.9]);
  }
  oben.push([x1, G + 12]); unten.push([x1, G + 12]);
  const spalte = [...oben, ...unten.slice().reverse()], tiefer = (p, y) => p.map(([u, v]) => [u, v + y]);
  c.save(); c.globalAlpha *= a; c.lineJoin = "miter"; c.miterLimit = 3;
  // Seitenrisse: kurze Zacken weg von der Spalte
  c.beginPath(); for (let i = 2; i < n; i += 2) { const [x, y] = i % 4 ? unten[i] : oben[i], s = i % 4 ? 1 : -1; c.moveTo(x, y); c.lineTo(x + d * 10, y + s * 8); c.lineTo(x + d * 7, y + s * 13); c.lineTo(x + d * 20, y + s * 19); } c.lineWidth = 4.5; c.strokeStyle = INK; c.stroke();
  malen(c, poly(spalte), "#1c0a3c", 9);
  c.save(); c.beginPath(); poly(spalte)(c); c.clip();
  malen(c, poly([...oben, ...tiefer(oben, 8).reverse()]), "#b9733d", 0); malen(c, poly([...tiefer(unten, -4), ...tiefer(unten, 6).reverse()]), "#c58bff", 0); c.restore();
  for (let i = 2; i < n; i += 2) {
    const [u, v] = streu(i + 3), [x, y] = oben[i], s = 0.85 + u * 0.7;
    c.save(); c.translate(x, y - 5); c.rotate((v - 0.5) * 1.3); c.scale(s, s); c.lineJoin = "round";
    malen(c, poly([[-17, 5], [-13, -9], [14, -13], [17, 4], [3, 9]]), "#a5612f", 3.5); malen(c, poly([[-15, -4], [-15, -14], [-2, -13], [15, -19], [16, -9]]), "#5fdc62", 3); c.restore();
    if (i % 4 === 0) an(c, x + d * 17, y - 34 - u * 22, 0.7 + v * 0.35, 0.7 + v * 0.35, () => blit(c, brocken(1)));
  }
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
/** Dicker Pfeil über der Latte des gewachsenen Tors */
export function torPfeil(c, x, y, t, a) {
  c.save(); c.globalAlpha *= a; c.translate(x, y - 46 + Math.sin(t * 5) * 5);
  blit(c, layer("putorpfeil", -34, -36, 34, 36, q => gestanzt(q, z => pfeil(z, 0, 0, -Math.PI / 2, 25, "#ff6a2b"), { weiss: 3, tinte: 2.5 }))); c.restore();
}
/** Goldregen hinter der Figur (Super voll): Strahlenkranz, u 0..1 */
export function goldkranz(c, x, y, r, u, dreh) {
  const l = layer("pugold", -120, -120, 120, 120, q => {
    const g = q.createRadialGradient(0, 0, 30, 0, 0, 116); g.addColorStop(0, "#fff6b8"); g.addColorStop(0.6, "rgba(255,206,50,.95)"); g.addColorStop(1, "rgba(255,170,20,.75)"); q.fillStyle = g; q.beginPath();
    for (let i = 0; i < 12; i++) { const w = i * TAU / 12; q.moveTo(0, 0); for (const [v, d] of [[-0.2, 62], [0, i % 2 ? 100 : 118], [0.2, 62]]) q.lineTo(Math.cos(w + v) * d, Math.sin(w + v) * d); q.closePath(); } q.fill(); circ(q, 0, 0, 66); q.fill();
  });
  const s = r / 54 * (0.5 + 0.8 * eo(u * 2)); c.save(); c.globalAlpha *= Math.min(1, (1 - u) * 3); c.translate(x, y); c.rotate(dreh); c.scale(s, s); blit(c, l); c.restore();
}
/** Doppelgänger: drei Phasen der Scanlines, blauer Stanzrand; kopf zeichnet die Figur um den Ursprung mit Radius HR */
export function hologramm(c, key, ph, x, y, kopf) {
  const m = HR * 1.95;
  blit(c, layer(["puholo", key, ph].join(), -m, -m, m, m, q => gestanzt(q, z => {
    kopf(z); z.globalCompositeOperation = "source-atop"; z.fillStyle = "rgba(50,160,255,.55)"; z.fillRect(-m, -m, 2 * m, 2 * m);
    z.fillStyle = "rgba(255,255,255,.3)"; for (let v = -m + ph * 3; v < m; v += 9) z.fillRect(-m, v, 2 * m, 3);
  }, { weiss: 4, tinte: 2.5, rand: "#8fe4ff" })), x, y);
}
