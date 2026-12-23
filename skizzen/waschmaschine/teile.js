// Gemeinsame Teile der drei Schleudergang-Skizzen: Trommel, Socke, Schuh, Seifenblase, Klammer, versteckter Gegner
import { GOAL_W, INK, TAU, W, at, blit, box, drawHead, ell, glow, inside, layer, poly, rng, shade, shape, strich } from "/skizzen/h.js";

/** Der echte Gegner steckt in der Maschine: Kopf und Schuh weit unter das Bild */
export const versteckt = () => ({ dy: 4000, feet: true });
/** Welt-x eines Spielers in Feld-Koordinaten */
export const feldX = (s, k) => (s.pos.length ? (s.pos[k] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir / s.gr : k === s.i ? 300 : 650);

export const socke = (c, col, col2 = "#fff") => blit(c, layer("wm-socke" + col + col2, -40, -50, 60, 50, k => {
  const p = q => { q.moveTo(-26, -40); q.lineTo(14, -40); q.lineTo(12, 2); q.quadraticCurveTo(46, 4, 46, 24); q.quadraticCurveTo(44, 40, 18, 40); q.lineTo(-8, 40); q.quadraticCurveTo(-30, 38, -27, 12); q.closePath(); };
  shape(k, p, col, null); inside(k, p, () => { k.fillStyle = col2; k.fillRect(-40, -24, 80, 11); k.fillRect(-40, -4, 80, 11); k.beginPath(); k.ellipse(46, 26, 17, 20, 0, 0, TAU); k.ellipse(-24, 36, 16, 16, 0, 0, TAU); k.fill(); k.fillStyle = "rgba(10,18,48,.16)"; k.fillRect(-40, 30, 90, 14); });
  shape(k, p, null, INK, 5); shape(k, box(-31, -47, 50, 15, 6), col2, INK, 4);
}));
export const schuh = (c, col) => blit(c, layer("wm-schuh" + col, -36, -36, 46, 8, k => {
  shape(k, q => { q.moveTo(-24, -28); q.lineTo(2, -30); q.quadraticCurveTo(10, -18, 26, -16); q.quadraticCurveTo(42, -12, 40, 0); q.lineTo(-26, 0); q.closePath(); }, col, INK, 4.5);
  shape(k, box(-28, -6, 70, 9, 4), "#fff", INK, 3.5); k.beginPath(); k.moveTo(2, -20); k.lineTo(12, -26); k.moveTo(11, -14); k.lineTo(20, -20); strich(k, 4, "#fff");
}));
export const blase = (c, x, y, r) => at(c, x, y, 0, r / 30, () => blit(c, layer("wm-blase", -34, -34, 34, 34, k => {
  shape(k, ell(0, 0, 28), "rgba(190,240,255,.38)", INK, 3.5); k.beginPath(); k.arc(0, 0, 21, 3.4, 4.5); strich(k, 6, "#fff"); k.beginPath(); k.arc(0, 0, 21, 0.3, 1.2); strich(k, 4, "#ff9fe0"); k.beginPath(); k.arc(0, 0, 21, 1.4, 2.1); strich(k, 4, "#8ff0c0");
})));
export const klammer = (c, col = "#ffc46b") => { shape(c, box(-9, -22, 18, 46, 5), col, INK, 4.5); c.beginPath(); c.moveTo(-8, -4); c.lineTo(8, -4); strich(c, 4, INK); };
/** Schaumkante: Reihe von Kreisen, erst Kontur, dann Weiß */
export const schaum = (c, l, lw = 10) => { c.beginPath(); for (const [x, y, r] of l) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } strich(c, lw, INK); c.fillStyle = "#fff"; c.fill(); };
/** Blick durchs Bullauge: w Drehwinkel, kopf 0 = leer */
export function trommel(c, s, R, w, { kopf = R * 0.5, wasser = 1, t = s.t, socken = [s.col, "#ffe14d", "#ff7ab8"] } = {}) {
  inside(c, ell(0, 0, R), () => {
    at(c, 0, 0, w, R / 100, () => blit(c, layer("wm-trommel", -104, -104, 104, 104, k => {
      shape(k, ell(0, 0, 104), "#31508a", null); k.fillStyle = "#1d3260"; k.beginPath(); for (let i = 0; i < 3; i++) for (let j = 0; j < 6 + i * 6; j++) { const r = 26 + i * 27, u = j / (6 + i * 6) * TAU, x = Math.cos(u) * r, y = Math.sin(u) * r; k.moveTo(x + 5, y); k.arc(x, y, 5, 0, TAU); } k.fill();
      for (let i = 0; i < 3; i++) at(k, 0, 0, i / 3 * TAU + 0.5, 1, () => shape(k, poly([[74, -14], [106, -20], [106, 20], [74, 14]]), "#7f9bd0", INK, 4));
    })));
    if (wasser > 0) { const y = R * (1.05 - 0.75 * wasser); c.fillStyle = "rgba(70,190,255,.62)"; c.beginPath(); c.moveTo(-R, R); c.lineTo(-R, y); for (let i = 0; i <= 8; i++) c.lineTo(-R + i * R / 4, y + Math.sin(i * 1.4 + t * 12) * R * 0.07 + i * R * 0.02); c.lineTo(R, R); c.fill(); }
    if (kopf) {
      socken.forEach((col, i) => { const u = w * 0.9 + 1.2 + i * 1.75; at(c, Math.cos(u) * R * 0.68, Math.sin(u) * R * 0.68, u + 1.4, R / 135, () => socke(c, col)); });
      at(c, Math.cos(w) * R * 0.2, Math.sin(w) * R * 0.2, w + Math.PI / 2, 1, () => drawHead(c, s.gegner, 0, 0, kopf, { dir: 1, mood: "sad", look: 0, t }));
      if (wasser > 0) { const z = rng(4), l = []; for (let i = 0; i < 9; i++) { const u = Math.PI * (0.06 + i * 0.11); l.push([Math.cos(u) * R * 0.95, Math.sin(u) * R * 0.92 + Math.sin(t * 11 + i * 2) * R * 0.05, R * z(0.14, 0.23)]); } schaum(c, l, 7); }
    }
  });
}
/** Glanz auf der Scheibe */
export const scheibe = (c, R) => { c.fillStyle = "rgba(190,235,255,.16)"; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); c.beginPath(); c.arc(0, 0, R * 0.8, 3.45, 4.35); strich(c, R * 0.09, "rgba(255,255,255,.85)"); c.beginPath(); c.arc(0, 0, R * 0.8, 4.55, 4.7); strich(c, R * 0.09, "rgba(255,255,255,.85)"); };
/** Offene Tür: Ring mit Glas, seitlich gestaucht (auf = 0 zu … 1 offen), Scharnier links */
export const tuer = (c, R, auf, col) => {
  const kx = Math.cos(auf * 2.35); c.save(); c.translate(-R - 8, 0); c.scale(Math.abs(kx) < 0.08 ? 0.08 : kx, 1); c.translate(R + 8, 0);
  c.beginPath(); c.arc(0, 0, R + 9, 0, TAU); strich(c, 32, INK); strich(c, 22, col); c.beginPath(); c.arc(0, 0, R + 13, 3.5, 4.7); strich(c, 6, "rgba(255,255,255,.75)"); scheibe(c, R - 2);
  shape(c, box(R + 2, -16, 16, 32, 6), "#fff", INK, 4); c.restore();
};
/** PLING: kurze Strahlen um einen Punkt */
export const pling = (c, x, y, r, k) => { if (k <= 0 || k >= 1) return; const a = 0.5 + 0.5 * k; c.beginPath(); for (let i = 0; i < 8; i++) { const u = i / 8 * TAU + 0.2; c.moveTo(x + Math.cos(u) * r * a, y + Math.sin(u) * r * a); c.lineTo(x + Math.cos(u) * r * (a + 0.5 * (1 - k)), y + Math.sin(u) * r * (a + 0.5 * (1 - k))); } strich(c, 15, INK); strich(c, 8, "#ffe14d"); };
