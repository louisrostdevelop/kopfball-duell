// Teilchen: Funken, Rauch, Konfetti, Zeichen. Ein Topf je Bild (Spiel: render.js, Vorschau: goalfx-preview.js)
import { G, W, clamp } from "../../content/config.js";
import { displayFont } from "../../content/i18n.js";
import { blit, drawEmoji, layer, starPath } from "./layers.js";
import { INK, TAU } from "./paint.js";

export function heartShape(ctx, x, y, s) {
  ctx.beginPath(); ctx.moveTo(x, y + s * 0.35);
  ctx.bezierCurveTo(x - s * 1.1, y - s * 0.35, x - s * 0.45, y - s, x, y - s * 0.42);
  ctx.bezierCurveTo(x + s * 0.45, y - s, x + s * 1.1, y - s * 0.35, x, y + s * 0.35);
}

export function makeParts() {
  const list = [];
  let free = null;
  return {
    /** Fläche { x0, y0, x1, y1 } für einen Hinweis im Feld: Schriftzüge, die hineinragen, verschwinden (null: keine) */
    keepFree(r) { free = r; },
    clear() { list.length = 0; },
    has: f => list.some(f),
    /** An der Höhe hoch / 2 spiegeln (Spielmodus, der das Bild auf den Kopf stellt) */
    flip(hoch) { for (const p of list) { p.y = hoch - p.y; p.vy = -p.vy; p.rot = -p.rot; p.vr = -p.vr; p.pts?.forEach(q => { q[1] = hoch - q[1]; }); } },
    /** max: so viele höchstens, dann fällt das älteste weg */
    add(o, max) { if (list.length > max) list.shift(); list.push({ vx: 0, vy: 0, life: 1, max: 1, size: 4, col: "#fff", g: 0, rot: 0, vr: 0, add: false, drag: 0, ...o }); },
    /** Teilchen einer Torexplosion (scene) leben höchstens noch rest Sekunden */
    endScene(rest) { for (let i = list.length - 1; i >= 0; i--) if (list[i].scene && (list[i].life = Math.min(list[i].life, rest)) <= 0) list.splice(i, 1); },
    tick(dt) {
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.life -= dt; if (p.life <= 0) { list.splice(i, 1); continue; }
        p.vy += p.g * dt; if (p.drag) { const k = Math.max(0, 1 - p.drag * dt); p.vx *= k; p.vy *= k; }
        p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        if (p.type === "conf" && p.y > G - 4) { p.y = G - 4; p.vy *= -0.2; p.vx *= 0.6; p.vr *= 0.5; }
        if (p.type === "rock" && p.y > G) { p.y = G; p.vy *= -0.3; p.vx *= 0.6; }
        if ((p.type === "emoji" || p.type === "glyph") && !p.float && p.y > G - p.size * 0.45 && p.vy > 0) { p.y = G - p.size * 0.45; p.vy *= -0.45; p.vx *= 0.7; p.vr *= 0.6; }
      }
    },
    /** addPass: die leuchtenden (add), sonst die übrigen; kopf: das Bild steht auf dem Kopf, Zeichen bleiben aufrecht */
    draw(ctx, addPass, kopf = false) {
      for (const p of list) {
        if (!!p.add !== addPass) continue;
        const a = clamp(p.max ? p.life / p.max : p.life, 0, 1);
        ctx.globalAlpha = Math.min(1, a * 1.4);
        switch (p.type) {
          case "smoke": ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (2 - a), 0, TAU); ctx.fill(); break;
          case "spark": ctx.strokeStyle = p.col; ctx.lineWidth = p.size; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035); ctx.stroke(); break;
          case "dot": ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, p.size * a, 0, TAU); ctx.fill(); break;
          case "flash": { const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size); g.addColorStop(0, p.col); g.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, TAU); ctx.fill(); break; }
          case "ring": ctx.strokeStyle = p.col; ctx.lineWidth = (p.w || 5) * a; ctx.beginPath(); if (p.flat) ctx.ellipse(p.x, p.y, p.size + (1 - a) * p.grow, (p.size + (1 - a) * p.grow) * 0.18, 0, 0, TAU); else ctx.arc(p.x, p.y, p.size + (1 - a) * p.grow, 0, TAU); ctx.stroke(); break;
          case "star": starPath(ctx, p.x, p.y, p.size, p.rot); ctx.fillStyle = p.col; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke(); break;
          case "heart": heartShape(ctx, p.x, p.y, p.size); ctx.fillStyle = p.col; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke(); break;
          case "conf": ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(1, Math.cos(p.rot * 1.7)); ctx.fillStyle = p.col; ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); ctx.restore(); break;
          case "shard": case "rock": ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.beginPath(); ctx.moveTo(0, -p.size); ctx.lineTo(p.size * 0.6, p.size * 0.5); ctx.lineTo(-p.size * 0.6, p.size * 0.5); ctx.closePath(); ctx.fillStyle = p.col; ctx.fill(); if (p.type === "shard") { ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.5; ctx.stroke(); } ctx.restore(); break;
          case "flame": { const r = p.size * (0.4 + a * 0.8); const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); g.addColorStop(0, "rgba(255,240,180,.95)"); g.addColorStop(0.4, p.col); g.addColorStop(1, "rgba(255,60,0,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fill(); break; }
          case "bolt": ctx.strokeStyle = p.col; ctx.lineWidth = 5; ctx.beginPath(); p.pts.forEach(([x, y], n) => n ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke(); break;
          // Zeichen als Zwischenbild: gedrehte Farb-Emoji in ständig anderer Größe sind als Schrift sehr langsam
          case "glyph": ctx.save(); ctx.translate(p.x, p.y); if (kopf) ctx.scale(1, -1); ctx.rotate(p.rot); ctx.scale(p.size / 50, p.size / 50); blit(ctx, layer(`gl-${p.text}${p.col}`, -40, -40, 40, 40, c => { c.font = `50px ${displayFont()}`; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 8; c.strokeStyle = INK; c.strokeText(p.text, 0, 0); c.fillStyle = p.col; c.fillText(p.text, 0, 0); })); ctx.restore(); break;
          case "emoji": ctx.save(); ctx.translate(p.x, p.y); if (kopf) ctx.scale(1, -1); ctx.rotate(p.rot); drawEmoji(ctx, p.text, p.size); ctx.restore(); break;
          case "pix": ctx.fillStyle = p.col; ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size); break;
          case "text": {
            ctx.font = `${p.size}px ${displayFont()}`;
            const w = ctx.measureText(p.text).width / 2, x = clamp(p.x, w + 10, W - w - 10);
            if (free && p.y > free.y0 && p.y - p.size < free.y1 && x + w > free.x0 && x - w < free.x1) { p.life = 0; break; }
            ctx.textAlign = "center"; ctx.textBaseline = "alphabetic"; ctx.lineJoin = "round"; ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeText(p.text, x, p.y); ctx.fillStyle = p.col; ctx.fillText(p.text, x, p.y); break;
          }
        }
      }
      ctx.globalAlpha = 1;
    },
  };
}
