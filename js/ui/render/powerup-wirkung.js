// Wirkungen der Power-ups an Figur, Ball und Tor: Bodenmarken, Eisblock, Torwand, Magnet, Flammen, Flügel, Blase,
// Portale, Windböen … Reine Zeichnung: Ort, Größe und Zeit kommen von powerup-fx.js. Was sich nicht bewegt, liegt als
// Ebene vor (layers.js). t ist bei „Weniger Bewegung“ schon angehalten (ruhe in powerup-fx.js).
import { FOOT, G, HR, SR } from "../../content/config.js";
import { box, blit, eo, layer, lin, poly } from "./layers.js";
import { INK, TAU, circ, shade } from "./paint.js";
import { famCol, form, gestanzt, hexA } from "./powerup-art.js";
import { flamme, fluegel, hufeisen, pfeil, sanduhr } from "./powerup-dinge.js";

const malen = (c, path, col, lw = 3) => { c.beginPath(); path(c); if (col) { c.fillStyle = col; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); } };
/** Offener Pfad als farbiges Band mit Kontur */
const band = (c, w, col) => { c.lineWidth = w + 4; c.strokeStyle = INK; c.stroke(); c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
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
  const L = -60, R = 48, O = -56, U = FUSS + 10, tx = 15, ty = -15;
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
/** Reif auf dem Boden um den Eisblock */
export function reif(c, x, r, a) {
  const l = layer("pureif", -150, -20, 150, 22, q => {
    q.fillStyle = "rgba(226,247,255,.8)"; q.beginPath();
    for (let i = 0; i < 40; i++) { const w = i * TAU / 40, d = i % 2 ? 104 : 122 + (i * 7 % 5) * 5; q.lineTo(Math.cos(w) * d, Math.sin(w) * d * 0.13); } q.closePath(); q.fill();
    q.fillStyle = "#fff"; for (const [u, v] of [[-122, 3], [-106, -7], [112, -6], [126, 5]]) { q.beginPath(); q.ellipse(u, v, 7, 2.5, 0, 0, TAU); q.fill(); }
  });
  c.save(); c.globalAlpha *= a; an(c, x, G + 12, r / HR, 1, () => blit(c, l)); c.restore();
}

// ---------- Torwand ----------
const STEIN = 34, WAND_W = 24;
const steinReihen = h => Math.max(3, Math.round(h / STEIN));
const wandRiss = (c, x, y) => { c.beginPath(); [[-9, -44], [5, -24], [-6, -8], [8, 12], [-3, 34]].forEach(([u, v], i) => c[i ? "lineTo" : "moveTo"](x + u, y + v)); c.moveTo(x + 5, y - 24); c.lineTo(x + 11, y - 36); c.lineCap = "round"; band(c, 3, "#fff"); };
const glas = (c, y0, y1) => lin(c, y0, y1, [[0, "#d8f6ff"], [0.35, "#6fcbff"], [1, "#2a86e4"]]);
/** Hinterer Teil der Mauer: die Seite zum Feld, schräg in die Tiefe wie das Tor, dazu blaues Licht auf dem Rasen */
export function wandHinten(c, fx, top, d, tiefe, riss, a) {
  const [dx, dy] = tiefe, h = G - top, hb = Math.round(h / 40) * 40, n = steinReihen(hb), D = Math.abs(dx);
  const l = layer(["puwandh", hb, D | 0, riss].join(), -4, -hb + dy - 8, 190, 34, q => {
    const g = q.createRadialGradient(0, 0, 10, 0, 0, 180); g.addColorStop(0, "rgba(90,200,255,.75)"); g.addColorStop(1, "rgba(90,200,255,0)");
    q.save(); q.beginPath(); q.rect(-4, -40, 194, 74); q.clip(); q.scale(1, 0.17); circ(q, 0, 0, 180); q.fillStyle = g; q.fill(); q.restore();
    q.save(); q.transform(1, dy / D, 0, 1, 0, 0); q.lineJoin = "round";   // Schräge: x läuft in die Tiefe
    malen(q, box(0, -hb, D, hb, 0), "#173f8e", 4);
    for (let i = 0; i < n; i++) for (const [u, v] of i % 2 ? [[0, 0.5], [0.5, 1]] : [[0, 1]]) {
      const y = -hb + i * hb / n; malen(q, box(u * D + 1, y + 1, (v - u) * D - 2, hb / n - 2, 3), glas(q, y, y + hb / n), 2.2);
      q.fillStyle = "rgba(255,255,255,.8)"; q.fillRect(u * D + 4, y + 5, (v - u) * D - 9, 3);
    }
    if (riss) wandRiss(q, D / 2, -hb * 0.45);
    q.restore();
  });
  c.save(); c.globalAlpha *= a; an(c, fx, G, d, h / hb, () => blit(c, l)); c.restore();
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
  const x = g.x - g.dir * g.L * 0.95, y = g.y - g.L * 0.16, w = b ? Math.atan2(b.y - y, b.x - x) : Math.atan2(g.uy, g.ux);
  const l = layer("puhuf", -36, -36, 36, 36, q => gestanzt(q, z => { z.scale(20, 20); hufeisen(z); }, { weiss: 2.5, tinte: 2.5 }), 1.4);
  c.save(); c.translate(x, y); c.rotate(w - Math.PI / 2); c.scale(g.L / 48, g.L / 48); blit(c, l); c.restore();
}
const zug = () => layer("puzug", -14, -17, 14, 17, q => { q.lineJoin = q.lineCap = "round"; q.beginPath(); q.moveTo(6, -10); q.lineTo(-5, 0); q.lineTo(6, 10); band(q, 6.5, "#4df09a"); }, 1.3);
/** Zug am Ball: grüner Rand, drei dicke Winkel laufen von außen auf den Schuh zu. x, y: Schuhspitze */
export function magnetZug(c, x, y, b, t, a) {
  const w = Math.atan2(b.y - y, b.x - x), u = (t * 1.1) % 1;
  c.save(); c.globalAlpha *= a; circ(c, b.x, b.y, b.r + 3); band(c, 5, "#3ddc84");
  c.translate(b.x, b.y);
  for (let i = 0; i < 3; i++) for (const v of [u, u + 1]) {
    const d = b.r + 14 + (2 - v) * 19;
    c.save(); c.globalAlpha *= Math.min(1, v * 2, (2 - v) * 3); c.rotate(w + (i - 1) * 0.62); c.translate(d, 0); blit(c, zug()); c.restore();
  }
  c.restore();
}

// ---------- Schuh und Kopf ----------
/** Comic-Flamme an der Ferse, L: Schuhlänge */
export function schuhFlamme(c, g, t) {
  const f = Math.floor(t * 9) % 3;
  const l = layer("puflamme" + f, -34, -50, 34, 12, q => { q.scale(30, 30); flamme(q, [-0.1, 0.02, 0.12][f]); }, 1.3), k = g.L / 48;
  c.save(); c.translate(g.x - g.ux * g.L * 0.42, g.y - g.uy * g.L * 0.42 + 2); c.scale(g.dir * k, k); c.rotate(-1.05 - Math.atan2(-g.uy, Math.abs(g.ux)) * 0.5); blit(c, l); c.restore();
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
/** Dicke Pfeile links und rechts am Kopf: wachsen (nach außen, grün) oder schrumpfen (nach innen, lila); u 0..1 */
export function groessenPfeile(c, x, y, r, u, gross) {
  const d = r * (gross ? 1.25 + eo(u) * 0.55 : 2.05 - eo(u) * 0.65), s = Math.max(15, r * 0.34);
  c.save(); c.globalAlpha *= Math.min(1, u * 8, (1 - u) * 4);
  for (const q of [-1, 1]) pfeil(c, x + q * d, y, (q > 0) === gross ? 0 : Math.PI, s, gross ? "#3ddc84" : "#c86bff");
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
/** Windböen: wenige fette Schwünge mit lila Kante quer übers Feld */
export function windboeen(c, x0, x1, d, t, a) {
  const l = layer("puboe", -30, -46, 250, 30, q => {
    q.lineCap = q.lineJoin = "round";
    const zug2 = (y, s, e, r) => { q.beginPath(); q.moveTo(s, y); q.quadraticCurveTo((s + e) / 2, y - 9, e, y); q.arc(e, y - r, Math.abs(r), r > 0 ? Math.PI / 2 : -Math.PI / 2, r > 0 ? -Math.PI * 0.8 : Math.PI * 0.8, r > 0); };
    for (const [w, col] of [[14, "rgba(74,40,140,.55)"], [8, "#f3eaff"]]) { q.lineWidth = w; q.strokeStyle = col; zug2(0, 0, 205, 17); q.stroke(); zug2(14, 60, 150, -7); q.stroke(); }
  });
  const B = x1 - x0 + 560;
  c.save(); c.globalAlpha *= a;
  for (let i = 0; i < 6; i++) { const y = 150 + (i * 197) % 400, u = (t * (520 + i % 3 * 90) + i * 311) % B - 280; c.save(); c.translate(d > 0 ? x0 + u : x1 - u, y); const s = 0.95 + i % 3 * 0.25; c.scale(d * s, s); blit(c, l); c.restore(); }
  c.restore();
}
/** Riss im Boden von x0 bis x1: dunkler Spalt mit lila Glut, hochgeklappte Rasenschollen */
export function bodenriss(c, x0, x1, a) {
  const d = x1 >= x0 ? 1 : -1, L = Math.abs(x1 - x0), n = Math.max(1, Math.floor(L / 30)), oben = [], unten = [];
  for (let i = 0; i <= n; i++) { const x = x0 + d * L * i / n, y = G + 10 + (i % 2 ? 6 : -4), w = i === 0 || i === n ? 0 : 8 + (i * 5 % 4) * 1.5; oben.push([x, y - w * 0.7]); unten.unshift([x, y + w]); }
  c.save(); c.globalAlpha *= a; c.lineJoin = "round";
  malen(c, poly([...oben, ...unten]), "#2a1050", 5); c.beginPath(); oben.forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](x, y + 5)); c.lineWidth = 4.5; c.strokeStyle = "#c58bff"; c.stroke();
  for (let i = 2; i < n; i += 3) { const [x, y] = oben[i], s = i % 2 ? 1 : -1; malen(c, poly([[x - 13, y + 1], [x - 5 * s, y - 15], [x + 13, y]]), "#9a5f35", 3); malen(c, poly([[x - 11, y - 3], [x - 5 * s, y - 16], [x + 11, y - 4], [x, y - 7]]), "#5fdc62", 2.5); }
  c.restore();
}
/** Zeitblase: Bogen als Zifferblatt mit Sanduhr am Scheitel; von, bis: Winkel des Bogens */
export function zeitbogen(c, cx, rx, ry, von, bis, t, a) {
  c.save(); c.globalAlpha *= a; c.lineCap = "round"; c.beginPath(); c.ellipse(cx, G, rx, ry, 0, von, bis);
  c.lineWidth = 11; c.strokeStyle = "rgba(21,17,46,.55)"; c.stroke(); c.lineWidth = 6; c.strokeStyle = "#8fdcff"; c.stroke();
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
