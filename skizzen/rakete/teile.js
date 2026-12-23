// Gemeinsame Teile der drei Raketen-Skizzen
import { COL, INK, TAU, L, shade, at, strich, shape, ell, box, inside, layer, blit, drawHead } from "../kit.js";

export const glutF = i => (i ? ["#1c7dff", "#35d6ff", "#e6fdff"] : ["#ff4a1c", "#ffb01f", "#fff3b0"]);
/** Comic-Rauch: l = [[x, y, r], …] als eine Form mit gemeinsamer Kontur, Schatten unten, Licht oben */
export function rauch(c, l, [schatten, mitte, licht] = ["#b9c3dc", "#e6ebf7", "#ffffff"]) {
  l = l.filter(p => p[2] > 2); if (!l.length) return;
  const pfad = (dx, dy, k) => { c.beginPath(); for (const [x, y, r] of l) { c.moveTo(x + dx * r + r * k, y + dy * r); c.arc(x + dx * r, y + dy * r, r * k, 0, TAU); } };
  pfad(0, 0, 1); strich(c, 12, INK); c.fillStyle = schatten; c.fill();
  pfad(-0.03, -0.12, 0.86); c.fillStyle = mitte; c.fill();
  pfad(-0.16, -0.36, 0.48); c.fillStyle = licht; c.fill();
}
/** Triebwerksflamme nach -x, Wurzel bei 0,0 */
export function flamme(c, len, b, t, farben) {
  const p = (kl, kb) => { const w = Math.sin(t * 40) * 0.06, e = -len * kl * (1 + w); c.beginPath(); c.moveTo(0, -b * kb); c.bezierCurveTo(-len * 0.3 * kl, -b * 1.5 * kb, -len * 0.55 * kl, -b * 0.9 * kb, e * 0.8, -b * 0.75 * kb); c.quadraticCurveTo(e * 0.72, -b * 0.4 * kb, e, 0); c.quadraticCurveTo(e * 0.72, b * 0.4 * kb, e * 0.8, b * 0.75 * kb); c.bezierCurveTo(-len * 0.55 * kl, b * 0.9 * kb, -len * 0.3 * kl, b * 1.5 * kb, 0, b * kb); c.closePath(); };
  p(1, 1); strich(c, 12, INK); [[1, 1], [0.74, 0.68], [0.45, 0.36]].forEach(([l, w], k) => { p(l, w); c.fillStyle = farben[k]; c.fill(); });
}
/** Rakete von der Seite, Nase nach +x, Mitte 0,0, Länge 580, Bauch 190. rot/flip nur, damit der Kopf aufrecht bleibt */
export function rakete(c, s, rot = 0, flip = false) {
  const col = s.col, dk = shade(col, -0.3), hell = shade(col, 0.28);
  blit(c, layer("rakete-seite" + col, -320, -180, 320, 180, k => {
    const rumpf = q => { q.moveTo(-226, -52); q.bezierCurveTo(-140, -112, 60, -112, 160, -66); q.quadraticCurveTo(262, -26, 296, 0); q.quadraticCurveTo(262, 26, 160, 66); q.bezierCurveTo(60, 112, -140, 112, -226, 52); q.closePath(); };
    shape(k, q => { q.moveTo(-222, -46); q.lineTo(-262, -62); q.lineTo(-262, 62); q.lineTo(-222, 46); q.closePath(); }, "#56658a", INK, L + 1);
    k.fillStyle = "#8fa0c4"; k.fillRect(-256, -50, 28, 26);
    for (const f of [-1, 1]) {   // Leitwerk
      const fl = q => { q.moveTo(-70, f * 78); q.quadraticCurveTo(-150, f * 160, -290, f * 168); q.quadraticCurveTo(-240, f * 100, -224, f * 44); q.closePath(); };
      shape(k, fl, f < 0 ? col : dk, INK, L + 2);
      if (f < 0) { k.beginPath(); k.moveTo(-120, -112); k.quadraticCurveTo(-180, -146, -246, -153); strich(k, 9, hell); }
    }
    shape(k, rumpf, "#f4f6ff", null);
    inside(k, rumpf, () => {
      k.fillStyle = "#c2cbe4"; k.beginPath(); k.moveTo(-320, 180); k.lineTo(-320, 22); k.quadraticCurveTo(40, 74, 320, 6); k.lineTo(320, 180); k.fill();
      k.beginPath(); k.moveTo(152, -120); k.quadraticCurveTo(186, 0, 152, 120); k.lineTo(320, 120); k.lineTo(320, -120); k.closePath(); k.fillStyle = col; k.fill(); strich(k, L, INK);
      k.beginPath(); k.moveTo(170, 120); k.lineTo(180, 26); k.quadraticCurveTo(240, 18, 320, -4); k.lineTo(320, 120); k.fillStyle = dk; k.fill();
      k.beginPath(); k.moveTo(186, -44); k.quadraticCurveTo(222, -34, 250, -18); strich(k, 10, hell);
      for (const [x, b] of [[-196, 34], [-140, 16]]) { k.beginPath(); k.moveTo(x, -120); k.quadraticCurveTo(x + 26, 0, x, 120); k.lineTo(x + b, 120); k.quadraticCurveTo(x + b + 26, 0, x + b, -120); k.closePath(); k.fillStyle = col; k.fill(); strich(k, 4, INK); }
      k.beginPath(); k.moveTo(-90, -80); k.quadraticCurveTo(-40, -87, -8, -86); strich(k, 10, "#fff");
    });
    shape(k, rumpf, null, INK, L + 3);
    shape(k, q => { q.moveTo(-250, -8); q.lineTo(-90, -8); q.quadraticCurveTo(-66, 0, -90, 10); q.lineTo(-250, 10); q.closePath(); }, dk, INK, L);
    for (const x of [-52, 128]) for (const y of [-46, 46]) shape(k, ell(x, y, 5), "#8fa0c4", INK, 3);
    shape(k, ell(40, 0, 84), COL.gold, INK, L + 2); k.beginPath(); k.arc(40, 0, 75, 3.5, 5); strich(k, 7, "#fff8c8");
    shape(k, ell(40, 0, 66), "#2b57a8", INK, L);
  }));
  inside(c, ell(40, 0, 64), () => at(c, 40, 6, 0, 1, () => { if (flip) c.scale(1, -1); c.rotate(-rot); drawHead(c, s.ch, 0, 9, 53, { dir: 1, mood: "happy", look: 0, t: s.t }); }));
  c.beginPath(); c.arc(40, 0, 52, 3.4, 4.3); strich(c, 7, "rgba(255,255,255,.8)");
}
