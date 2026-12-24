// Rahmen für die Spieler-Karte (Kosmetik "frame"): jeder Stil zeichnet seine eigene Form um den runden Avatar.
// drawFrame(ctx, frame, cx, cy, r, t, layer): r = Radius des Avatars samt Sticker-Rand, t = Zeit für Animationen
// (ohne t: Standbild). layer "back" vor dem Kopf (Ring, Strahlen, Flügel), "front" danach (Wappen, Krone,
// Edelsteine, Funken über Haaren und Hüten). Die Daten (welcher Rahmen, woher) stehen in content/cosmetics.js.
// Die Leucht-Effekte sind teuer: im Spiel ist höchstens ein Rahmen gleichzeitig animiert.
// Gezeichnet sind sie in js/inhalte/rahmen/<id>/bild.js; hier steht nur der Meister-Rahmen, der zu keinem Inhalt gehört.
import { bild, bilder } from "./inhalt-bilder.js";
import { circ, shade, stroke, TAU } from "./paint.js";
import { rahmenEdelstein, rahmenFunkeln, rahmenGlanzlauf, rahmenLeuchten, rahmenMetallring, rahmenStrahlen } from "./rahmen-werkzeug.js";

/** Lorbeerkranz um den unteren Teil, mit Schleife unten */
function laurel(ctx, x, y, R, s, col, lw, ribbon) {
  [-1, 1].forEach(sd => {
    for (let k = 0; k < 6; k++) {
      const a = Math.PI / 2 + sd * (0.42 + k * 0.27);
      [1, -1].forEach(side => {
        const px = x + Math.cos(a) * (R + side * s * 0.45), py = y + Math.sin(a) * (R + side * s * 0.45), rot = a + sd * (Math.PI / 2) + side * 0.55 * sd;
        ctx.save(); ctx.translate(px, py); ctx.rotate(rot);
        ctx.beginPath(); ctx.ellipse(0, 0, s, s * 0.42, 0, 0, TAU);
        const g = ctx.createLinearGradient(-s, -s, s, s); g.addColorStop(0, shade(col, 0.45)); g.addColorStop(1, shade(col, -0.2));
        ctx.fillStyle = g; ctx.fill(); stroke(ctx, lw * 0.6); ctx.restore();
      });
    }
  });
  if (ribbon) {
    const by = y + R + s * 0.2;
    [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(x, by); ctx.lineTo(x + sd * s * 1.6, by + s * 1.5); ctx.lineTo(x + sd * s * 1.0, by + s * 1.4); ctx.lineTo(x + sd * s * 0.8, by + s * 1.9); ctx.closePath(); ctx.fillStyle = ribbon; ctx.fill(); stroke(ctx, lw * 0.7); });
    ctx.beginPath(); ctx.ellipse(x, by, s * 0.7, s * 0.5, 0, 0, TAU); ctx.fillStyle = ribbon; ctx.fill(); stroke(ctx, lw * 0.7);
  }
}

// Meisterschaft: Ring in Kopffarbe mit Lorbeerkranz, Krone mit Edelstein in der Super-Farbe, Strahlen und Funkeln
function meister(ctx, f, x, y, r, t, lw, ebene) {
  const c = f.col, w = r * 0.3, M = [shade(c, 0.55), c, shade(c, -0.45)];
  if (ebene === "back") {
    rahmenLeuchten(ctx, x, y, r, r * 1.9, c, 0.45);
    rahmenStrahlen(ctx, x, y, r, r * 1.85, 12, shade(c, 0.3), t, 0.25, 0.35);
    rahmenMetallring(ctx, x, y, r, r + w, M, lw);
    rahmenGlanzlauf(ctx, x, y, r, r + w, t, 1.1);
    laurel(ctx, x, y, r + w * 1.12, r * 0.17, "#ffcb2b", lw, f.badge || "#ff3d6e");
    return;
  }
  const cy = y - r - w * 0.95, cw = r * 0.52;
  ctx.beginPath(); ctx.moveTo(x - cw, cy + r * 0.2); ctx.lineTo(x - cw * 1.05, cy - r * 0.22); ctx.lineTo(x - cw * 0.5, cy + r * 0.02); ctx.lineTo(x, cy - r * 0.36); ctx.lineTo(x + cw * 0.5, cy + r * 0.02); ctx.lineTo(x + cw * 1.05, cy - r * 0.22); ctx.lineTo(x + cw, cy + r * 0.2); ctx.closePath();
  ctx.lineWidth = lw * 2.8; ctx.strokeStyle = "#fff"; ctx.stroke();
  const g = ctx.createLinearGradient(0, cy - r * 0.4, 0, cy + r * 0.2); g.addColorStop(0, "#fff6b0"); g.addColorStop(1, "#d99a00");
  ctx.fillStyle = g; ctx.fill(); stroke(ctx, lw);
  rahmenEdelstein(ctx, x, cy - r * 0.02, r * 0.13, f.badge || "#ff3d6e", lw * 0.7);
  [-1, 1].forEach(s => { circ(ctx, x + s * cw * 1.05, cy - r * 0.24, r * 0.05); ctx.fillStyle = "#fff6b0"; ctx.fill(); stroke(ctx, lw * 0.5); });
  rahmenFunkeln(ctx, x, y, r + w * 1.4, 6, t, "#fff6b0", r * 0.14);
}

/** Rahmen um einen runden Avatar mit Radius r; layer "back" vor dem Kopf, "front" danach */
export function drawFrame(ctx, f, x, y, r, t, layer = "back") {
  const lw = Math.max(1.4, r * 0.055);
  ctx.save(); ctx.lineJoin = "round"; ctx.lineCap = "round";
  const draw = f.style === "mastery" ? meister : bild("rahmen", f.style);
  if (draw) draw(ctx, f, x, y, r, t, lw, layer);
  ctx.restore();
}

/** Stile, die drawFrame kennt (für Tests) */
export const FRAME_STYLES = ["mastery", ...Object.keys(bilder("rahmen"))];
