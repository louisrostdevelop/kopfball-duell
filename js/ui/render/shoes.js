// Schuhe zeichnen: Lage, Größe und weißer Rand; die Skins (Kosmetik "shoes") stehen in js/inhalte/schuhe/<id>/bild.js.
// Gleiche Lage und Größe wie drawShoe (r = SR, Mitte etwa bei dir * 0.35r). Ohne Teamfarbe, rein kosmetisch.
// Koordinaten lokal in Einheiten von r: Spitze zeigt nach +x, Boden bei etwa +0.85, gespiegelt über dir.
// Reihenfolge je Skin: Obermaterial und Details, dann die Sohle darüber (so sitzt alles bündig).
import { bild } from "./inhalt-bilder.js";
import { INK, shade, stroke } from "./paint.js";
import { schuhLinien, schuhMaske, schuhTeil, schuhVerlauf } from "./schuh-werkzeug.js";

// ---------- Grundformen (alle in Einheiten von 1, vor dem Zeichnen auf r skaliert) ----------
const P = {
  low() { const c = this.c; c.beginPath(); c.moveTo(-1.02, 0.36); c.lineTo(-1.06, -0.2); c.quadraticCurveTo(-1.05, -0.6, -0.78, -0.62); c.quadraticCurveTo(-0.45, -0.42, -0.15, -0.5); c.lineTo(0.05, -0.72); c.quadraticCurveTo(0.2, -0.75, 0.3, -0.55); c.quadraticCurveTo(0.9, -0.3, 1.55, -0.12); c.quadraticCurveTo(1.88, -0.02, 1.82, 0.36); c.closePath(); },
  high() { const c = this.c; c.beginPath(); c.moveTo(-1.0, 0.36); c.lineTo(-1.02, -1.02); c.quadraticCurveTo(-1.0, -1.24, -0.72, -1.22); c.lineTo(-0.18, -1.14); c.quadraticCurveTo(0.04, -1.1, 0.1, -0.9); c.lineTo(0.32, -0.45); c.quadraticCurveTo(0.9, -0.28, 1.55, -0.12); c.quadraticCurveTo(1.88, -0.02, 1.82, 0.36); c.closePath(); },
  boot() { const c = this.c; c.beginPath(); c.moveTo(-0.98, 0.4); c.lineTo(-1.02, -0.18); c.quadraticCurveTo(-1.0, -0.52, -0.72, -0.52); c.quadraticCurveTo(-0.4, -0.36, -0.1, -0.42); c.quadraticCurveTo(0.5, -0.4, 1.3, -0.14); c.quadraticCurveTo(1.95, 0.05, 1.86, 0.4); c.closePath(); },
  sole(top, bot, back, front) { const c = this.c; c.beginPath(); c.roundRect(back ?? -1.12, top, (front ?? 1.92) - (back ?? -1.12), bot - top, (bot - top) * 0.45); },
  studs(y, xs, h) { const c = this.c; c.beginPath(); xs.forEach(x => { c.moveTo(x - 0.1, y); c.lineTo(x + 0.1, y); c.lineTo(x + 0.07, y + h); c.lineTo(x - 0.07, y + h); c.closePath(); }); },
};

// Standardschuh ohne Skin: schlichter Sneaker in Teamfarbe. Bewusst einfacher als die Skins (keine Muster, keine
// Animation): Obermaterial, angedeutete Kappe, zwei Schnürsenkel, weiße Sohle.
function STD(c) {
  c.beginPath(); c.moveTo(-1.0, 0.36); c.lineTo(-1.04, -0.36); c.quadraticCurveTo(-1.03, -0.74, -0.74, -0.74);
  c.quadraticCurveTo(-0.5, -0.52, -0.22, -0.56); c.quadraticCurveTo(-0.08, -0.74, 0.08, -0.7);   // Kragen, Zunge
  c.quadraticCurveTo(0.7, -0.52, 1.36, -0.24); c.quadraticCurveTo(1.86, -0.04, 1.8, 0.36); c.closePath();
}
const STD_CAP = c => { c.beginPath(); c.moveTo(0.98, 0.4); c.quadraticCurveTo(1.0, -0.2, 1.4, -0.22); c.quadraticCurveTo(1.95, -0.05, 1.95, 0.4); c.closePath(); };
const STD_SHOE = {
  outline: s => [() => STD(s.c), () => s.sole(0.28, 0.72, -1.08, 1.88)],
  draw(s, col, lw) {
    const c = s.c, hex = /^#[0-9a-f]{6}$/i.test(col);
    schuhTeil(c, () => STD(c), hex ? schuhVerlauf(c, -0.74, 0.36, [[0, shade(col, 0.14)], [1, shade(col, -0.1)]]) : col, lw);
    schuhMaske(c, () => STD(c), () => {
      // Kappe heller, Fersenkappe dunkler, ein Glanzstrich
      schuhTeil(c, () => STD_CAP(c), hex ? shade(col, 0.42) : "rgba(255,255,255,.4)", lw * 0.6);
      c.fillStyle = "rgba(10,18,48,.18)"; c.beginPath(); c.moveTo(-1.1, -0.7); c.quadraticCurveTo(-0.55, -0.3, -0.6, 0.4); c.lineTo(-1.1, 0.4); c.closePath(); c.fill();
      schuhLinien(c, "rgba(255,255,255,.5)", lw * 0.6, [[-0.9, -0.5, -0.9, -0.1]]);
    });
    // Schnürung: drei Senkel quer über den Rist
    const lace = [[0.12, -0.46], [0.4, -0.37], [0.68, -0.27]].map(([x, y]) => [x - 0.07, y - 0.1, x + 0.09, y + 0.08]);
    schuhLinien(c, INK, lw * 1.25, lace); schuhLinien(c, "#f7f5ef", lw * 0.6, lace);
    STD(c); stroke(c, lw);
    schuhTeil(c, () => s.sole(0.28, 0.72, -1.08, 1.88), "#f7f5ef", lw);
  },
};

// Lage wie drawShoe() in art.js: x, y, r, dir, rot; Formen in Einheiten von r
function inShoeSpace(ctx, x, y, r, dir, rot, def, paint) {
  const lw = Math.max(1.5, r * 0.18) / r;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(dir * r, r); ctx.translate(-0.05, -0.05);
  ctx.lineJoin = "round"; ctx.lineCap = "round";
  const s = Object.create(P); s.c = ctx;
  def.outline(s).forEach(build => { build(); ctx.lineWidth = lw * 2.4; ctx.strokeStyle = "#fff"; ctx.stroke(); });
  paint(s, lw);
  ctx.restore();
}

// t für animierte Skins (Blink-Sohle, Goldener Schuh)
export function drawShoeSkin(ctx, skin, x, y, r, dir, rot, t) {
  const S = bild("schuhe", skin) || bild("schuhe", "klassiker");
  inShoeSpace(ctx, x, y, r, dir, rot, S, (s, lw) => S.draw(s, t, lw));
}

/** Standardschuh in Teamfarbe col (ohne Skin) */
export function drawStdShoe(ctx, x, y, r, dir, col, rot) {
  inShoeSpace(ctx, x, y, r, dir, rot, STD_SHOE, (s, lw) => STD_SHOE.draw(s, col, lw));
}
