// Torexplosionen nach internationalen Meme-Trends (alles mit Canvas gezeichnet).
// Jede Explosion ist eine kleine Szene: start (Partikel, Wackeln, Blitz), back (hinter den Spielern), front (vor allem),
// screen (über dem ganzen Bild, in Bildschirmpixeln). react: kurze Reaktion am Kopf des Gegners (opp) oder des
// Torschützen (me), nur optisch. Beide Spieler sehen alles.
import { G, GOAL_W, COL, clamp, rand } from "../../content/config.js";
import { GOALFX_TEXT as TX } from "../../content/cosmetics.js";
import { displayFont } from "../../content/i18n.js";
import { NEU } from "./goalfx-neu.js";
import { blit, drawEmoji, layer, starPath } from "./layers.js";

const TAU = Math.PI * 2, INK = COL.ink;
const eo = k => 1 - (1 - clamp(k, 0, 1)) ** 3;
const ob = k => { const x = clamp(k, 0, 1) - 1; return 1 + 2.7 * x ** 3 + 1.7 * x ** 2; };
const fade = (s, d = 0.3) => clamp((s.dur - s.t) / d, 0, 1) * (s.deck ?? 1);
/** Platz für Schriftzüge: fest im Bild unter dem Band des Tor-Moments (render.js); k = Maß, damit sie dort gleich groß bleiben */
const at = s => s.schrift || { x: s.x + s.dir * 270, y: G - 290, k: 1 };
/** Gleichmäßiger Zufall aus einer Zahl (gleiches n = gleicher Wert), damit Glitches nicht jedes Bild neu zucken */
const hn = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/** Großer Comic-Schriftzug: weißer Rand, dunkle Kontur, Schatten. Einmal in 130 px gezeichnet, dann aufkopiert (die
 *  breiten Konturen je Bild neu zu ziehen, kostet auf dem Handy die halbe Bildzeit) */
function bigText(ctx, txt, x, y, size, col, rot = 0, sc = 1, font = displayFont()) {
  const g = 130, k = sc * size / g; if (k < 0.02) return;
  ctx.save(); ctx.font = `${g}px ${font}`; const b = ctx.measureText(txt).width / 2 + g * 0.2;
  ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  blit(ctx, layer(`bt-${txt}|${col}|${font}`, -b, -g * 0.75, b, g * 0.75, c => {
    c.font = `${g}px ${font}`; c.textAlign = "center"; c.textBaseline = "middle";
    c.lineWidth = g * 0.26; c.strokeStyle = "#fff"; c.strokeText(txt, 0, 0);
    c.lineWidth = g * 0.14; c.strokeStyle = INK; c.strokeText(txt, 0, 0);
    c.fillStyle = INK; c.fillText(txt, g * 0.05, g * 0.05); c.fillStyle = col; c.fillText(txt, 0, 0);
  }));
  ctx.restore();
}
function emoji(ctx, ch, x, y, size, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); drawEmoji(ctx, ch, size); ctx.restore(); }
/** Bildschirm-Ebene: Pixel-Koordinaten */
const screenSize = ctx => [ctx.canvas.width, ctx.canvas.height];

export const GFX = {
  ...NEU,
  // 6-7: riesige 6 und 7 wippen abwechselnd wie die Handbewegung, 6er und 7er regnen
  "67": {
    dur: 2.6,
    start(s, a) {
      a.shake(12); a.flash("#ffffff", 0.3);
      for (let i = 0; i < a.n(22); i++) a.P({ type: "glyph", text: i % 2 ? "7" : "6", x: s.x + rand(-20, 20), y: s.y + rand(-20, 20), vx: s.dir * rand(200, 800), vy: rand(-1100, -450), g: 1500, life: rand(1.6, 2.4), size: rand(32, 50), col: i % 3 ? s.col : COL.gold, rot: rand(-0.5, 0.5), vr: rand(-5, 5), drag: 1.1 });
    },
    front(ctx, s) {
      const f = fade(s), pop = ob(s.t / 0.35) * (0.85 + 0.15 * f), w = Math.sin(s.t * 8), { x: cx, y: by, k } = at(s);
      ctx.globalAlpha = f;
      bigText(ctx, "6", cx - 68 * k, by + (52 + w * 26) * k, 160 * k, COL.gold, -0.1 + w * 0.08, pop);
      bigText(ctx, "7", cx + 68 * k, by + (52 - w * 26) * k, 160 * k, s.col, 0.1 - w * 0.08, pop);
      ctx.globalAlpha = 1;
    },
  },

  // Crashout: das Bild springt wie Glas, rot flackernder Rand, Dampf zischt aus dem Netz
  crash: {
    dur: 2.6,
    start(s, a) {
      a.shake(26); a.flash("#ff2a2a", 0.55);
      s.x += s.dir * 30; // Einschlag knapp vor dem Netz, damit die Risse im Bild liegen
      const line = (x, y, ang, n, len) => { const pts = [[x, y]]; for (let k = 0; k < n; k++) { ang += rand(-0.45, 0.45); const l = rand(len * 0.7, len * 1.3); x += Math.cos(ang) * l; y += Math.sin(ang) * l; pts.push([x, y]); } return pts; };
      s.cracks = [];
      for (let j = 0; j < 10; j++) {
        const c = line(s.x, s.y, j / 10 * TAU + rand(-0.2, 0.2), 7, 42); s.cracks.push(c);
        const b = c[3]; s.cracks.push(line(b[0], b[1], Math.atan2(b[1] - s.y, b[0] - s.x) + rand(0.5, 0.9) * (j % 2 ? 1 : -1), 3, 30));
      }
      s.hole = Array.from({ length: 12 }, (_, k) => 18 + (k % 2 ? rand(0, 8) : rand(12, 22)));
      for (let i = 0; i < a.n(26); i++) { const ang = rand(0, TAU), sp = rand(300, 900); a.P({ type: "shard", x: s.x, y: s.y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 200, life: rand(0.8, 1.4), size: rand(6, 12), col: i % 2 ? "#fff" : "#ff8a80", rot: ang, vr: rand(-10, 10), g: 1000, drag: 1.2 }); }
      for (let i = 0; i < a.n(16); i++) a.P({ type: "smoke", x: s.x + rand(-40, 40), y: G - 20, vx: rand(-60, 60) + s.dir * 40, vy: rand(-280, -120), life: rand(1, 1.7), size: rand(14, 24), col: "rgba(255,255,255,.6)", drag: 1 });
    },
    front(ctx, s) {
      const pr = eo(s.t / 0.25);
      ctx.save(); ctx.globalAlpha = fade(s); ctx.lineJoin = "round"; ctx.lineCap = "round";
      ctx.beginPath(); ctx.rect(s.x - 1000, -2000, 2000, G - 4 + 2000); ctx.clip(); // nicht unter den Rasen
      // Risse: vorne dick, nach außen dünn; erst dunkle Kontur, dann weißes Glas
      for (const [k0, col] of [[1, INK], [0.45, "#fff"]]) {
        ctx.strokeStyle = col;
        for (const c of s.cracks) {
          const n = (c.length - 1) * pr;
          for (let k = 0; k < n; k++) {
            const q = Math.min(1, n - k), [x0, y0] = c[k], [x1, y1] = c[k + 1];
            ctx.lineWidth = (2 + 9 * (1 - k / (c.length - 1))) * k0 + (k0 < 1 ? 0 : 2);
            ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + (x1 - x0) * q, y0 + (y1 - y0) * q); ctx.stroke();
          }
        }
      }
      // Einschlag-Loch
      const hs = ob(s.t / 0.15);
      ctx.beginPath(); s.hole.forEach((r, k) => { const a = k / s.hole.length * TAU; ctx.lineTo(s.x + Math.cos(a) * r * hs, s.y + Math.sin(a) * r * hs); }); ctx.closePath();
      ctx.fillStyle = "rgba(255,255,255,.92)"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
      ctx.restore();
      if (s.t > 0.15) {
        const q = s.t - 0.15, sh = Math.max(0, 1 - q * 1.5), { x, y, k } = at(s);
        ctx.globalAlpha = fade(s); bigText(ctx, TX.crash, x + Math.sin(q * 40) * 5 * sh, y + Math.cos(q * 33) * 4 * sh, 66 * k, "#ff3b30", -0.06 * s.dir, ob(q / 0.25)); ctx.globalAlpha = 1;
      }
    },
    screen(ctx, s) {
      if (s.t > 1.5) return;
      const [w, h] = screenSize(ctx), a = (0.26 + 0.1 * Math.sin(s.t * 14)) * (1 - s.t / 1.5) ** 1.5;
      const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.7);
      g.addColorStop(0, "rgba(255,0,0,0)"); g.addColorStop(1, `rgba(255,20,20,${a})`);
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    },
  },

  // Peak: ein Berg schießt aus dem Boden, Fahne in der Teamfarbe, Schnee staubt
  peak: {
    dur: 3,
    start(s, a) {
      a.shake(16);
      s.ridge = Array.from({ length: 9 }, () => rand(-0.06, 0.06));
      const { mx, hw } = GFX.peak.shape({ ...s, t: 1 });
      for (let i = 0; i < a.n(22); i++) a.P({ type: "smoke", x: mx + rand(-hw, hw), y: G - 6, vx: rand(-120, 120), vy: rand(-140, -30), life: rand(0.6, 1.1), size: rand(10, 18), col: "rgba(190,170,140,.65)", drag: 2 });
    },
    shape(s) {
      const sink = eo((s.dur - s.t) / 0.4);
      return { mx: s.x + s.dir * (GOAL_W / 2 + 190), hw: 170, h: 215 * ob(s.t / 0.4) * sink };
    },
    back(ctx, s, a) {
      const { mx, hw, h } = GFX.peak.shape(s); if (h < 2) return;
      const top = G - h, L = [], R = [];
      for (let k = 0; k <= 8; k++) { const f = k / 8, j = s.ridge[k] * h; L.push([mx - hw + hw * f + j, G - h * f]); R.push([mx + hw - hw * f - j, G - h * f]); }
      ctx.save(); ctx.lineJoin = "round";
      const g = ctx.createLinearGradient(0, top, 0, G); g.addColorStop(0, "#9aa7c4"); g.addColorStop(1, "#4b5670");
      ctx.beginPath(); L.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); [...R].reverse().forEach(([x, y]) => ctx.lineTo(x, y)); ctx.closePath();
      ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
      // Schneekappe mit Zacken
      const cap = 0.32, cy = top + h * cap;
      ctx.beginPath(); ctx.moveTo(mx - hw * cap, cy);
      for (let k = 1; k <= 6; k++) ctx.lineTo(mx - hw * cap + hw * cap * 2 * k / 6, cy + (k % 2 ? 14 : -4));
      ctx.lineTo(mx, top); ctx.closePath(); ctx.fillStyle = "#fff"; ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
      // Fahne auf dem Gipfel
      const ph = 78 * eo((s.t - 0.35) / 0.25) * eo((s.dur - s.t) / 0.4);   // kurz genug, um unter dem Band zu bleiben
      if (ph > 1) {
        ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(mx, top); ctx.lineTo(mx, top - ph); ctx.stroke();
        const wv = Math.sin(s.t * 10) * 8, fx = mx - s.dir * 2, fy = top - ph, fh = 40 * Math.min(1, ph / 60);
        ctx.beginPath(); ctx.moveTo(fx, fy); ctx.quadraticCurveTo(fx - s.dir * 38, fy - 8 + wv, fx - s.dir * 76, fy + wv * 0.5);
        ctx.lineTo(fx - s.dir * 76, fy + fh + wv * 0.5); ctx.quadraticCurveTo(fx - s.dir * 38, fy + fh - 8 + wv, fx, fy + fh); ctx.closePath();
        ctx.fillStyle = s.col; ctx.fill(); ctx.lineWidth = 3.5; ctx.stroke();
      }
      ctx.restore();
      if (!s.snow && s.t > 0.45) { s.snow = true; for (let i = 0; i < a.n(30); i++) { const ang = rand(Math.PI * 1.05, Math.PI * 1.95); a.P({ type: "dot", x: mx, y: top, vx: Math.cos(ang) * rand(150, 500), vy: Math.sin(ang) * rand(150, 500), g: 500, life: rand(0.7, 1.3), size: rand(3, 6), col: "#fff", drag: 1.5 }); } }
    },
    front(ctx, s) {
      if (s.t < 0.5) return;
      const { mx } = GFX.peak.shape(s);
      ctx.globalAlpha = fade(s); bigText(ctx, TX.peak, mx, G - 62, 84, COL.gold, -0.06 * s.dir, ob((s.t - 0.5) / 0.25)); ctx.globalAlpha = 1;
    },
  },

  // Brainrot-Regen: absurde Dinge fallen vom Himmel und hüpfen, ein wackelndes Gehirn steigt auf
  brainrot: {
    dur: 3.2,
    start(s, a) {
      a.shake(10); a.flash("#ffffff", 0.25);
      const items = ["🦈", "👟", "☕", "🍌", "🥖", "🧠", "🗿", "🐸", "🍝", "🦆", "🥔", "🛞"];
      for (let i = 0; i < a.n(32); i++) a.P({ type: "emoji", text: items[i % items.length], x: s.x + s.dir * rand(-20, 560), y: rand(-420, 160), vx: rand(-70, 70), vy: rand(100, 320), g: 1300, life: 3.1, size: rand(34, 60), rot: rand(0, TAU), vr: rand(-4, 4) });
    },
    front(ctx, s) {
      const f = fade(s), k = eo(s.t / 0.5), wob = 1 + Math.sin(s.t * 12) * 0.08;
      const { x, y, k: m } = at(s);
      ctx.globalAlpha = f; emoji(ctx, "🧠", x, y + (90 - 60 * k) * m, 130 * m * k * wob * (0.85 + 0.15 * f), Math.sin(s.t * 5) * 0.2); ctx.globalAlpha = 1;
    },
  },

  // Dank 2016: Hitmarker, Lens-Flare, Regenbogen-Pixel, bunte "wow"-Schrift, Sonnenbrille fällt auf den Torschützen
  dank: {
    dur: 2.9,
    react: { me: "shades" },
    start(s, a) {
      a.shake(14); a.flash("#ffffff", 0.35);
      for (let i = 0; i < a.n(60); i++) { const ang = rand(0, TAU), sp = rand(300, 1000); a.P({ type: "pix", x: s.x, y: s.y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 150, g: 600, drag: 1.5, life: rand(0.8, 1.6), size: rand(6, 12), col: `hsl(${(i * 37) % 360},100%,60%)` }); }
      s.hits = [[-150, 60], [-60, -40], [-200, -60], [40, 70], [-110, 150]].map(([dx, dy], j) => ({ x: s.x + s.dir * (220 + dx), y: Math.min(G - 40, s.y + dy), t0: j * 0.12 }));
      s.words = TX.dank.map((txt, j) => ({ txt, x: [-60, 70, -10][j] * s.dir, y: [-8, 50, 112][j], t0: 0.2 + j * 0.25, col: ["#ff00e6", "#00ffea", "#ffe600"][j], rot: [-0.18, 0.12, -0.05][j] * s.dir }));
    },
    front(ctx, s) {
      const f = fade(s), t = s.t, { x, y, k: m } = at(s);
      // Lens-Flare
      ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = Math.max(0, 1 - t / 1.6);
      const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, 130); g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(0.3, "rgba(255,230,160,.5)"); g.addColorStop(1, "rgba(255,200,120,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(s.x, s.y, 130, 0, TAU); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.beginPath(); ctx.ellipse(s.x, s.y, 360, 4, 0, 0, TAU); ctx.fill();
      for (let k = 1; k <= 3; k++) { ctx.fillStyle = `hsla(${k * 90},100%,70%,.25)`; ctx.beginPath(); ctx.arc(s.x + s.dir * k * 110, s.y - k * 30, 14 + k * 9, 0, TAU); ctx.fill(); }
      ctx.restore();
      // Hitmarker
      ctx.save(); ctx.lineCap = "square";
      for (const h of s.hits) {
        const k = t - h.t0; if (k < 0 || k > 0.4) continue;
        const sc = 1.6 - eo(k / 0.15) * 0.6; ctx.globalAlpha = clamp((0.4 - k) / 0.12, 0, 1);
        for (const [w, c] of [[9, INK], [4.5, "#fff"]]) {
          ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath();
          for (const q of [0.25, 0.75, 1.25, 1.75]) { const ang = q * Math.PI; ctx.moveTo(h.x + Math.cos(ang) * 10 * sc, h.y + Math.sin(ang) * 10 * sc); ctx.lineTo(h.x + Math.cos(ang) * 28 * sc, h.y + Math.sin(ang) * 28 * sc); }
          ctx.stroke();
        }
      }
      ctx.restore();
      // "wow" in bunter Comic-Schrift
      for (const w of s.words) {
        const k = t - w.t0; if (k < 0) continue;
        ctx.save(); ctx.globalAlpha = f; ctx.translate(x + w.x * m, y + w.y * m); ctx.rotate(w.rot); const sc = ob(k / 0.2) * m; ctx.scale(sc, sc);
        ctx.font = `56px 'Comic Sans MS', 'Comic Neue', 'Chalkboard SE', ${displayFont()}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
        ctx.lineWidth = 20; ctx.strokeStyle = "#fff"; ctx.strokeText(w.txt, 0, 0); ctx.lineWidth = 11; ctx.strokeStyle = INK; ctx.strokeText(w.txt, 0, 0); ctx.fillStyle = w.col; ctx.fillText(w.txt, 0, 0);
        ctx.restore();
      }
    },
    screen(ctx, s) {
      if (s.t > 1.6) return;
      const [w, h] = screenSize(ctx);
      ctx.save(); ctx.globalCompositeOperation = "overlay"; ctx.fillStyle = `hsla(${(s.t * 300) % 360},100%,50%,${0.22 * (1 - s.t / 1.6)})`; ctx.fillRect(0, 0, w, h); ctx.restore();
    },
  },

  // K.O.: Boxhandschuh an einer Feder schießt aus dem Netz Richtung Gegner, Comic-Stern, Gegner sieht Sterne
  ko: {
    dur: 2.6,
    react: { opp: "ko" },
    start(s, a) { a.shake(8); s.gy = G - 78; s.a = a; s.weit = clamp((s.ox - s.x) * s.dir - 92, 240, 1250); },   // bis kurz vor den Gegner
    ext(t) {
      if (t < 0.18) return eo(t / 0.18);
      if (t < 1.15) return 1 + Math.sin((t - 0.18) * 25) * 0.05 * Math.exp(-(t - 0.18) * 4);
      return t < 1.5 ? 1 - eo((t - 1.15) / 0.35) : 0;
    },
    back(ctx, s) {   // hinter den Spielern: trifft den Gegner, nicht den Schützen davor
      const e = GFX.ko.ext(s.t); if (e <= 0.01) return;
      const L = s.weit, gx = s.x + s.dir * L * e, gy = s.gy, bx = gx - s.dir * 34;
      if (!s.hit && s.t >= 0.18) {
        s.hit = true; s.a.shake(22); s.a.flash("#ffffff", 0.3);
        for (let i = 0; i < s.a.n(14); i++) { const ang = rand(0, TAU), sp = rand(200, 600); s.a.P({ type: "star", x: gx + s.dir * 40, y: gy, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 100, life: rand(0.5, 0.9), size: rand(7, 13), col: COL.gold, vr: rand(-8, 8), g: 600, drag: 2 }); }
      }
      ctx.save(); ctx.lineJoin = "round"; ctx.lineCap = "round";
      // Feder: Windungen als schräge Schleifen, Metall mit dunkler Kontur
      const n = Math.max(11, Math.round(s.weit / 40)), len = bx - s.x;
      for (const [w, c] of [[8, INK], [4, "#d7dce5"]]) {
        ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(s.x, gy);
        for (let k = 0; k < n; k++) { const x0 = s.x + len * k / n, x1 = s.x + len * (k + 1) / n; ctx.bezierCurveTo(x0 + (x1 - x0) * 0.1, gy - 20, x1 + (x1 - x0) * 0.4, gy - 20, x1 - (x1 - x0) * 0.1, gy + 18); }
        ctx.lineTo(bx, gy); ctx.stroke();
      }
      // Stulpe
      ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.fillStyle = "#fff";
      ctx.beginPath(); ctx.rect(bx - (s.dir > 0 ? 24 : 0), gy - 30, 24, 60); ctx.fill(); ctx.stroke();
      // Handschuh: Körper, Daumen, Knöchel-Falte, Glanz
      ctx.fillStyle = "#e8302a";
      ctx.beginPath(); ctx.ellipse(gx, gy - 2, 52, 44, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(gx - s.dir * 10, gy + 30, 26, 16, s.dir * 0.35, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(gx - s.dir * 16, gy - 2, 30, s.dir > 0 ? -0.9 : Math.PI - 0.6, s.dir > 0 ? 0.6 : Math.PI + 0.9); ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,.6)"; ctx.beginPath(); ctx.ellipse(gx + s.dir * 12, gy - 24, 20, 9, -0.35 * s.dir, 0, TAU); ctx.fill();
      ctx.restore();
    },
    front(ctx, s) {
      // Comic-Stern "K.O." über dem Handschuh, nie im Band
      if (s.t >= 0.18 && s.t < 1.45) {
        const k = s.t - 0.18, a = at(s), sc = ob(k / 0.2), cx = s.x + s.dir * (s.weit + 130), cy = Math.max(s.gy - 170, a.y + 10 * a.k);
        ctx.save(); ctx.globalAlpha = clamp((1.45 - s.t) / 0.25, 0, 1) * s.deck; ctx.translate(cx, cy); ctx.scale(sc, sc); ctx.rotate(-0.12 * s.dir);
        starPath(ctx, 0, 0, 78, 0, 12, 0.72); ctx.fillStyle = "#ffe14a"; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
        ctx.restore();
        ctx.globalAlpha = clamp((1.45 - s.t) / 0.25, 0, 1) * s.deck; bigText(ctx, TX.ko, cx, cy, 52, "#e8302a", -0.12 * s.dir, sc); ctx.globalAlpha = 1;
      }
    },
  },

  // Aura +1000: goldene Lichtsäule, Zähler bis +1000 AURA, Sonnenbrillen schweben, Gegner wird grau
  aura: {
    dur: 3.4,
    react: { opp: "grey", me: "shades" },
    start(s, a) {
      a.shake(10); a.flash(COL.gold, 0.4);
      for (let i = 0; i < a.n(8); i++) a.P({ type: "emoji", text: "😎", x: s.x + s.dir * rand(0, 160), y: G - rand(40, 260), vx: rand(-40, 40), vy: rand(-120, -50), g: -20, life: 2.2, size: rand(26, 40), rot: rand(-0.4, 0.4), vr: rand(-1, 1), float: true });
      s.a = a;
    },
    back(ctx, s) {
      const f = fade(s), w = 150 * eo(s.t / 0.3) * f, x = s.x + s.dir * 50;
      ctx.save(); ctx.globalCompositeOperation = "lighter";
      const g = ctx.createLinearGradient(x - w, 0, x + w, 0);
      g.addColorStop(0, "rgba(255,200,60,0)"); g.addColorStop(0.35, "rgba(255,200,60,.55)"); g.addColorStop(0.5, "rgba(255,250,220,.95)"); g.addColorStop(0.65, "rgba(255,200,60,.55)"); g.addColorStop(1, "rgba(255,200,60,0)");
      ctx.globalAlpha = 0.9 + 0.06 * Math.sin(s.t * 18); ctx.fillStyle = g; ctx.fillRect(x - w, -400, w * 2, G + 400);
      for (let k = 0; k < 3; k++) { const ph = (s.t * 0.9 + k / 3) % 1; ctx.globalAlpha = (1 - ph) * f; ctx.strokeStyle = COL.gold; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(x, G - 2, 40 + ph * 260, (40 + ph * 260) * 0.16, 0, 0, TAU); ctx.stroke(); }
      ctx.restore();
      if (s.t < s.dur - 0.6 && Math.random() < 0.7) s.a.P({ type: "dot", x: x + rand(-w * 0.8, w * 0.8), y: G - rand(0, 40), vx: rand(-20, 20), vy: rand(-520, -300), life: rand(0.6, 1), size: rand(2, 4), col: "#fff3c0", add: true });
    },
    front(ctx, s) {
      if (s.t < 0.2) return;
      const n = s.t >= 0.95 ? 1000 : Math.round(eo((Math.floor(s.t / 0.08) * 0.08 - 0.16) / 0.75) * 1000), bump = s.t > 0.95 && s.t < 1.2 ? 1 + 0.25 * Math.sin((s.t - 0.95) / 0.25 * Math.PI) : 1;
      const { x, y, k } = at(s);
      ctx.globalAlpha = fade(s); bigText(ctx, `+${n} ${TX.aura}`, x, y, 62 * k, COL.gold, -0.05 * s.dir, ob((s.t - 0.2) / 0.25) * bump); ctx.globalAlpha = 1;
    },
  },

  // AI-Slop-Glitch: Bild zerfällt in verschobene Streifen, Farbbalken, ein falsch geschriebenes, schmelzendes "GOAOOL"
  glitch: {
    dur: 3,
    react: { opp: "glitch" },
    start(s, a) {
      a.shake(16); a.flash("#ff00d4", 0.3);
      const cols = ["#ff00d4", "#00f0ff", "#b6ff00", "#fff"];
      for (let i = 0; i < a.n(50); i++) { const ang = rand(0, TAU), sp = rand(200, 900); a.P({ type: "pix", x: s.x, y: s.y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, drag: 2, life: rand(0.6, 1.4), size: rand(6, 14), col: cols[i % 4] }); }
      s.q = a.n(10) >= 10;
    },
    front(ctx, s, a) {
      if (!a.calm) GFX.glitch.streifen(ctx, s);
      const words = TX.glitch, word = words[Math.floor(s.t * 3) % words.length];
      const { x: cx, y: cy, k } = at(s), sp = 60, x0 = cx - (word.length - 1) * sp / 2, step = Math.floor(s.t * 6);
      ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k); ctx.translate(-cx, -cy); ctx.globalAlpha = fade(s); ctx.font = `80px ${displayFont()}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
      [...word].forEach((ch, j) => {
        const melt = Math.max(0, s.t - 0.6) * (0.3 + ((j * 37) % 5) * 0.06), x = x0 + j * sp + (hn(step * 7 + j) < 0.15 ? (hn(step + j) - 0.5) * 16 : 0), y = cy + Math.sin(s.t * 6 + j) * 10 + melt * 60;
        ctx.save(); ctx.translate(x, y); ctx.scale(1 - melt * 0.25, 1 + melt);
        ctx.fillStyle = "rgba(255,0,212,.8)"; ctx.fillText(ch, -5, 0); ctx.fillStyle = "rgba(0,240,255,.8)"; ctx.fillText(ch, 5, 0);
        ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.strokeText(ch, 0, 0); ctx.fillStyle = "#fff"; ctx.fillText(ch, 0, 0);
        ctx.restore();
      });
      ctx.restore();
    },
    // Streifen des Bildes verschieben, vor dem eigenen Schriftzug und der Anzeige: beide bleiben lesbar. Springt 6-mal pro
    // Sekunde, dazwischen steht das Bild (wirkt gewollt statt flackernd)
    streifen(ctx, s) {
      const [w, h] = screenSize(ctx), k = 1 - s.t / s.dur, step = Math.floor(s.t * 6), u = w / 900;
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
      for (let i = 0; i < (s.q ? 9 : 5); i++) {
        const r = n => hn(step * 31 + i * 7 + n), sh = Math.round((6 + r(1) * 34) * u), sy = Math.round(r(2) * (h - sh)), dx = Math.round((r(3) - 0.5) * 80 * k * u);
        ctx.drawImage(ctx.canvas, 0, sy, w, sh, dx, sy, w, sh);
      }
      ctx.save(); ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 3; i++) { ctx.fillStyle = i % 2 ? `rgba(0,240,255,${0.22 * k})` : `rgba(255,0,212,${0.22 * k})`; ctx.fillRect(0, hn(step * 17 + i) * h, w, (4 + hn(step * 5 + i) * 22) * u); }
      ctx.restore();
      if (s.q) { ctx.fillStyle = `rgba(0,0,0,${0.12 * k})`; const ls = Math.max(3, Math.round(h / 180)); for (let y = 0; y < h; y += ls * 2) ctx.fillRect(0, y, w, ls); }
      ctx.restore();
    },
  },
};

// ---------- Meisterschaft: eine Torexplosion pro Kopf, Motiv wie sein Super ----------
// mode: burst (aus dem Netz), rain (von oben), rise (steigt auf), strike (Blitze), fall (schwere Brocken), orbit (kreist),
// chart (Kurs steigt und stürzt). hero = großes Zeichen vorne, items = was fliegt, col = Leuchtfarbe.
export const HEAD_FX = {
  kalle: { mode: "burst", hero: "🔥", items: ["🔥"], col: "#ff5a1f", flame: true },
  yuki: { mode: "burst", hero: "❄️", items: ["❄️"], col: "#7fe3ff", frost: true },
  bolt: { mode: "strike", hero: "⚡", items: ["⚡"], col: "#ffe14d" },
  rocco: { mode: "rise", hero: "🚀", items: ["🚀"], col: "#ff3d6e", fast: true },
  nala: { mode: "rain", hero: "🍌", items: ["🍌"], col: "#ffd43b" },
  flummi: { mode: "rise", hero: "🎈", items: ["🎈"], col: "#ff8bd1" },
  phantom: { mode: "rise", hero: "👻", items: ["👻"], col: "#c8b6ff" },
  tank: { mode: "burst", hero: "💪", items: ["💪", "🏋️"], col: "#ff9f43", quake: true },
  tina: { mode: "orbit", hero: "🌪️", items: ["🌪️", "💨"], col: "#5effc8" },
  magnus: { mode: "orbit", hero: "🧲", items: ["🔩", "⚙️"], col: "#ff4fd8", inward: true },
  max: { mode: "fall", hero: "☄️", items: ["☄️"], col: "#ff7a1a", quake: true },
  kaiser: { mode: "rain", hero: "👑", items: ["👑", "🪙"], col: "#ffe14d" },
  emo: { mode: "rain", hero: "🖤", items: ["💧", "🖤"], col: "#7f9cff" },
  rapper: { mode: "rain", hero: "💸", items: ["💸", "💵"], col: "#ffcf3a" },
  raver: { mode: "burst", hero: "🎧", items: ["🎧", "✨", "💜"], col: "#5effc8", disco: true },
  gamer: { mode: "burst", hero: "🎮", items: ["🎮", "🏆"], col: "#22d3ee" },
  npc: { mode: "rise", hero: "💬", items: ["💬"], col: "#c9d2e3" },
  moai: { mode: "fall", hero: "🗿", items: ["🗿"], col: "#a3a69c", quake: true },
  crypto: { mode: "chart", hero: "📈", items: ["🪙"], col: "#f7931a" },
  sigma: { mode: "rise", hero: "😎", items: ["😎", "🖤"], col: "#b8c0d8" },
  chad: { mode: "burst", hero: "💎", items: ["💎", "✨"], col: "#2f80ed" },
  brezel: { mode: "rain", hero: "🥨", items: ["🥨"], col: "#e63946" },
  oma: { mode: "rain", hero: "🧶", items: ["🧶", "🍪"], col: "#ff5c9a" },
  kaktus: { mode: "burst", hero: "🌵", items: ["🌵", "🌸"], col: "#3fb562" },
};
const HFX_DEFAULT = { mode: "burst", hero: "⭐", items: ["⭐"], col: COL.gold };
const hfx = s => HEAD_FX[s.head] || HFX_DEFAULT;
function bolt(ctx, x0, y0, x1, y1, col, seed) {
  const pts = [[x0, y0]];
  for (let k = 1; k < 9; k++) { const f = k / 9; pts.push([x0 + (x1 - x0) * f + (hn(seed + k) - 0.5) * 70, y0 + (y1 - y0) * f]); }
  pts.push([x1, y1]);
  const a0 = ctx.globalAlpha;
  for (const [w, c, a] of [[16, col, 0.6], [6, "#fff", 1]]) {
    ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.globalAlpha = a0 * a;
    ctx.beginPath(); pts.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
  }
  ctx.globalAlpha = a0;
}
GFX.mastery = {
  dur: 3,
  start(s, a) {
    const M = hfx(s), it = k => M.items[k % M.items.length], { x: ax } = at(s);
    a.flash(M.col, 0.35); a.shake(M.quake ? 20 : 12); s.a = a;
    if (M.mode === "burst") for (let i = 0; i < a.n(30); i++) { const ang = rand(Math.PI * 0.9, Math.PI * 2.1), sp = rand(350, 950); a.P({ type: "emoji", text: it(i), x: s.x, y: s.y, vx: Math.cos(ang) * sp + s.dir * 200, vy: Math.sin(ang) * sp - 250, g: 1100, life: rand(1.8, 2.6), size: rand(32, 54), rot: rand(-0.5, 0.5), vr: rand(-4, 4), drag: 0.8 }); }
    if (M.mode === "rain") for (let i = 0; i < a.n(30); i++) a.P({ type: "emoji", text: it(i), x: s.x + s.dir * rand(-20, 560), y: rand(-420, 160), vx: rand(-60, 60), vy: rand(100, 320), g: 1300, life: 3, size: rand(32, 54), rot: rand(-0.6, 0.6), vr: rand(-3, 3) });
    if (M.mode === "rise") for (let i = 0; i < a.n(16); i++) a.P({ type: "emoji", text: it(i), x: s.x + s.dir * rand(0, 480), y: G - rand(0, 40), vx: rand(-40, 40), vy: M.fast ? rand(-900, -600) : rand(-320, -160), g: M.fast ? -200 : -30, life: rand(2.2, 2.8), size: rand(34, 56), rot: M.fast ? -0.7 * s.dir : rand(-0.3, 0.3), vr: M.fast ? 0 : rand(-1, 1), float: true });
    if (M.mode === "fall") s.rocks = Array.from({ length: 4 }, (_, k) => ({ x: s.x + s.dir * (90 + k * 120), t0: 0.15 + k * 0.22, hit: false }));
    if (M.mode === "orbit") s.orb = Array.from({ length: a.n(12) }, (_, k) => ({ a: k / 12 * TAU, r: rand(90, 170), ch: it(k) }));
    if (M.mode === "chart") { s.pts = Array.from({ length: 14 }, (_, k) => (k < 10 ? 10 + k * 14 + hn(k) * 18 : 150 - (k - 9) * 45)); for (let i = 0; i < a.n(18); i++) a.P({ type: "emoji", text: it(i), x: ax + rand(-200, 200), y: rand(-500, -50), vx: rand(-40, 40), vy: rand(0, 200), g: 1200, life: 2.8, size: rand(28, 40), rot: 0, vr: rand(-6, 6) }); }
    if (M.flame) for (let i = 0; i < a.n(24); i++) a.P({ type: "flame", x: s.x + rand(-30, 30), y: s.y + rand(-30, 30), vx: s.dir * rand(100, 500), vy: rand(-500, -100), life: rand(0.5, 0.9), max: 0.9, size: rand(26, 44), col: "rgba(255,110,20,.8)", add: true, drag: 1.5 });
    if (M.frost) for (let i = 0; i < a.n(20); i++) { const ang = rand(0, TAU), sp = rand(300, 800); a.P({ type: "shard", x: s.x, y: s.y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 150, life: rand(0.7, 1.2), size: rand(7, 13), col: "#bdf3ff", rot: ang, vr: rand(-8, 8), g: 800, drag: 1.4 }); }
  },
  back(ctx, s) {
    const M = hfx(s), f = fade(s), r = 260 * eo(s.t / 0.4);
    ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.7 * f;
    const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, r); g.addColorStop(0, M.col); g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(s.x, s.y, r, 0, TAU); ctx.fill(); ctx.restore();
    if (M.mode === "chart") {
      // Kurs: steigt grün, stürzt rot
      const { x: cx } = at(s), x0 = cx - 260, n = Math.min(s.pts.length, 1 + Math.floor(s.t * 9)), base = G - 40;
      ctx.save(); ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.globalAlpha = f;
      for (let k = 1; k < n; k++) {
        const up = s.pts[k] >= s.pts[k - 1];
        for (const [w, c] of [[11, INK], [6, up ? "#3ddc84" : "#ff3d6e"]]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(x0 + (k - 1) * 40, base - s.pts[k - 1]); ctx.lineTo(x0 + k * 40, base - s.pts[k]); ctx.stroke(); }
      }
      ctx.restore();
    }
  },
  front(ctx, s) {
    const M = hfx(s), f = fade(s), t = s.t, { x: ax, y: ay, k: m } = at(s);
    if (M.mode === "strike") for (const [k, t0] of [[0, 0.05], [1, 0.3], [2, 0.55], [3, 0.8]]) {
      const q = t - t0; if (q < 0 || q > 0.18) continue;
      const bx = s.x + s.dir * (60 + k * 110); ctx.save(); ctx.globalAlpha = 1 - q / 0.18; bolt(ctx, bx + (hn(k) - 0.5) * 80, -260, bx, G - 4, M.col, k * 13); ctx.restore();
      if (!s["b" + k]) { s["b" + k] = true; s.a.shake(10); for (let i = 0; i < s.a.n(8); i++) s.a.P({ type: "spark", x: bx, y: G - 6, vx: rand(-400, 400), vy: rand(-500, -100), life: 0.4, size: 3, col: M.col, add: true, drag: 3, g: 900 }); }
    }
    if (M.mode === "fall") for (const r of s.rocks) {
      const q = (t - r.t0) / 0.35; if (q < 0) continue;
      const y = -300 + (G - 30 + 300) * Math.min(1, q), x = r.x + s.dir * 160 * (1 - Math.min(1, q));
      if (q < 1) {
        // Schweif aus Feuer und Rauch hinter dem Brocken, dann der Brocken selbst
        s.a.P({ type: "flame", x: x + rand(-10, 10), y: y + rand(-10, 10), vx: rand(-40, 40), vy: rand(-80, -20), life: 0.35, max: 0.35, size: rand(26, 38), col: "rgba(255,110,20,.8)", add: true });
        s.a.P({ type: "smoke", x: x + rand(-14, 14), y: y - 20, vx: rand(-30, 30), vy: rand(-60, -20), life: 0.6, size: rand(10, 16), col: "rgba(255,255,255,.35)", drag: 2 });
        emoji(ctx, M.items[0], x, y, 64, -0.4 * s.dir);
      }
      else if (!r.hit) { r.hit = true; s.a.shake(14); for (let i = 0; i < s.a.n(12); i++) s.a.P({ type: "rock", x: r.x, y: G - 4, vx: rand(-420, 420), vy: rand(-700, -250), life: rand(0.6, 1), size: rand(5, 10), col: "#7a5a40", g: 1800, rot: rand(0, TAU), vr: rand(-10, 10) }); s.a.P({ type: "emoji", text: M.items[0], x: r.x, y: G - 30, vx: 0, vy: -200, g: 1300, life: 2, size: 60, rot: 0, vr: 0 }); }
    }
    if (M.mode === "orbit") {
      const cx = ax, cy = G - 210, sp = M.inward ? 1 - eo(t / s.dur) * 0.6 : 1;
      ctx.save(); ctx.globalAlpha = f;
      for (const o of s.orb) { const a = o.a + t * 4, rr = o.r * sp * eo(t / 0.4); emoji(ctx, o.ch, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.55, 40, a); }
      ctx.restore();
    }
    // großes Zeichen des Kopfes
    const k = eo(t / 0.4), wob = 1 + Math.sin(t * 9) * 0.05, hero = M.mode === "chart" && t > 1.3 ? "📉" : M.hero;
    ctx.globalAlpha = f; emoji(ctx, hero, ax, ay + 34 * m, 140 * m * k * wob * (0.85 + 0.15 * f), Math.sin(t * 4) * 0.12); ctx.globalAlpha = 1;
  },
  screen(ctx, s) {
    const M = hfx(s), [w, h] = screenSize(ctx);
    if (M.frost && s.t < 2.2) {
      const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.7);
      g.addColorStop(0, "rgba(190,240,255,0)"); g.addColorStop(1, `rgba(190,240,255,${0.45 * (1 - s.t / 2.2)})`); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    }
    if (M.disco && s.t < 1.8) {   // Disco: vier bunte Lichtkegel schwenken von oben
      ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.3 * (1 - s.t / 1.8);
      ["#ff4fd8", "#5effc8", "#ffe14d", "#4fc3ff"].forEach((c, k) => { const x = w * (0.2 + k * 0.2), z = x + Math.sin(s.t * 3 + k * 1.6) * w * 0.12; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x - w * 0.006, 0); ctx.lineTo(z - w * 0.05, h * 0.86); ctx.lineTo(z + w * 0.05, h * 0.86); ctx.lineTo(x + w * 0.006, 0); ctx.fill(); });
      ctx.restore();
    }
  },
};

// ---------- Reaktionen am Kopf (nur optisch, gleiche Form wie die Figur-Emotes in render.js) ----------
function pixelShades(ctx, x, y, r, dir) {
  const fx = x + dir * r * 0.14, ey = y - r * 0.02, px = r * 0.09;
  // 2016-Sonnenbrille aus Pixeln: Bügel und zwei Gläser mit Glanz-Pixeln
  ctx.fillStyle = INK;
  ctx.fillRect(fx - px * 7, ey - px * 2, px * 14, px);
  for (const s of [-1, 1]) {
    const ex = fx + s * r * 0.27 - px * 2.5;
    ctx.fillRect(ex, ey - px, px * 5, px * 2); ctx.fillRect(ex + px, ey + px, px * 3, px);
  }
  ctx.fillStyle = "#fff";
  for (const s of [-1, 1]) ctx.fillRect(fx + s * r * 0.27 - px * 1.5, ey - px, px, px);
}
export const REACT = {
  // vom Drachen angesengt: ein Hauch Ruß, ein paar Schmierer an Wange, Kinn und Stirn, Qualm vom Kopf; das Gesicht bleibt gut zu sehen
  russ: (p, r, k, e) => ({
    mood: "sad", rot: -p.dir * 0.12 * e * Math.max(0, 1 - k * 3),
    face: ctx => {
      ctx.fillStyle = "#4a4350"; ctx.globalAlpha = 0.16 * e; ctx.beginPath(); ctx.arc(p.x, p.y, r * 1.02, 0, TAU); ctx.fill();
      ctx.globalAlpha = 0.5 * e;
      for (const [x, y, w, h, a] of [[0.62, 0.3, 0.24, 0.1, -0.5], [-0.42, 0.42, 0.26, 0.11, 0.4], [0.2, 0.72, 0.2, 0.08, 0.1], [0.05, -0.56, 0.22, 0.08, -0.2]]) { ctx.beginPath(); ctx.ellipse(p.x + p.dir * x * r, p.y + y * r, w * r, h * r, a * p.dir, 0, TAU); ctx.fill(); }
      ctx.globalAlpha = 1;
    },
    front: ctx => { ctx.lineCap = "round"; for (const [w, c] of [[11, INK], [6, "#d5d9e4"]]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.globalAlpha = e; ctx.beginPath(); for (const f of [-1, 0, 1]) { const x = p.x + f * r * 0.42, y = p.y - r * (f ? 1 : 1.12), h = r * 0.62 * Math.min(1, k * 4); ctx.moveTo(x, y); ctx.bezierCurveTo(x - 12, y - h * 0.35, x + 12, y - h * 0.65, x, y - h); } ctx.stroke(); } ctx.globalAlpha = 1; },
  }),
  // pitschnass von der Welle: Tropfen und ein Fisch auf dem Kopf
  nass: (p, r, k, e) => ({
    mood: "sad",
    front: ctx => {
      const q = Math.min(1, k * 5), y = p.y - r * 1.14 - (1 - q) * 70; ctx.globalAlpha = e; ctx.strokeStyle = INK; ctx.lineJoin = "round"; ctx.fillStyle = "#8fdcff"; ctx.lineWidth = 3;
      for (const [f, o] of [[-1, 0], [1, 0.4], [-0.75, 0.7]]) { const h = (k * 1.5 + o) % 1, x = p.x + f * r * 1.02, yy = p.y - r * 0.4 + h * r * 1.2; ctx.beginPath(); ctx.moveTo(x, yy - 11); ctx.quadraticCurveTo(x + 9, yy + 4, x, yy + 6); ctx.quadraticCurveTo(x - 9, yy + 4, x, yy - 11); ctx.fill(); ctx.stroke(); }
      ctx.save(); ctx.translate(p.x, y); ctx.rotate(Math.sin(k * 9) * 0.12 * Math.max(0.2, 1 - k)); ctx.lineWidth = 4; ctx.fillStyle = "#ff8a3c";
      ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(-50, -17); ctx.lineTo(-45, 13); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(4, 0, 37, 19, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(22, -5, 7, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(23, -5, 3, 0, TAU); ctx.fill();
      ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(8, 0, 13, -0.9, 0.9); ctx.stroke(); ctx.restore(); ctx.globalAlpha = 1;
    },
  }),
  grey: (p, r, k, e) => ({ mood: "sad", face: ctx => { ctx.globalAlpha = 0.6 * e; ctx.fillStyle = "#8d8d99"; ctx.beginPath(); ctx.arc(p.x, p.y, r * 1.02, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; } }),
  ko: (p, r, k, e) => ({
    rot: -p.dir * 0.35 * e * Math.min(1, k * 8), mood: "sad",
    front: ctx => { for (let j = 0; j < 3; j++) { const a = k * 6 + j * TAU / 3; starPath(ctx, p.x + Math.cos(a) * r * 0.8, p.y - r * 1.15 + Math.sin(a) * 8, 8, a); ctx.globalAlpha = e; ctx.fillStyle = COL.gold; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke(); ctx.globalAlpha = 1; } },
  }),
  glitch: (p, r, k, e) => {
    const st = Math.floor(k * 12) + p.i * 99;
    return {
      dx: hn(st) < 0.35 ? (hn(st + 1) - 0.5) * 14 * e : 0,
      face: ctx => { if (hn(st + 2) > 0.6) return; ctx.globalAlpha = 0.7 * e; for (let j = 0; j < 3; j++) { ctx.fillStyle = j % 2 ? "#00f0ff" : "#ff00d4"; ctx.fillRect(p.x - r * 1.1, p.y + (hn(st * 3 + j) * 2 - 1) * r, r * 2.2, 3 + hn(st * 5 + j) * 6); } ctx.globalAlpha = 1; },
    };
  },
  shades: (p, r, k) => ({ face: ctx => pixelShades(ctx, p.x, p.y - (1 - eo(k / 0.7)) * 110, r, p.dir) }),
};
export const REACT_DUR = 2.4;

// ---------- Szene aufbauen (Spiel: render.js, Vorschau: goalfx-preview.js) ----------
/** Szene name mit ihren Angaben: x, y Ort im Tor, dir ins Feld, i und col des Schützen, ch und gegner Köpfe, head Kopf der
 *  Meisterschaft, pos beide Spieler, skin Ball. null: gibt es nicht */
export function makeScene(name, o) {
  const def = Object.prototype.hasOwnProperty.call(GFX, name) && GFX[name];
  return def ? { fx: name, def, t: 0, dur: def.dur, deck: 1, gr: 1, ende: 1, ...o } : null;
}
/** Maß einer Szene, deren Zeichnung def.hoch hoch ist, bei so viel Platz (Welteinheiten) */
export const sceneScale = (def, platz) => (def.hoch ? clamp(platz / def.hoch, 0.45, 1.25) : 1);
/** „Weniger Bewegung“: dieselbe Szene, stehen geblieben bei der Pointe */
export const stillScene = s => Object.assign(Object.create(s), { t: s.def.still || 1, dur: 99 });
/** Reaktion am Kopf des Gegners (opp) oder Schützen (me) als { kind, t } mit Beginn nach der Verzögerung, oder null */
export function sceneReact(def, wer) { const [kind, ab = 0] = [def.react?.[wer]].flat(); return kind ? { kind, t: -ab } : null; }
/** Zeichnung einer laufenden Reaktion (wie die Figur-Emotes in render.js), null: noch nicht oder nicht mehr */
export const drawReact = (rc, p, r) => (rc && rc.t >= 0 && rc.t < REACT_DUR && REACT[rc.kind] ? REACT[rc.kind](p, r, rc.t, clamp(Math.min(rc.t * 6, (REACT_DUR - rc.t) * 3), 0, 1)) : null);
