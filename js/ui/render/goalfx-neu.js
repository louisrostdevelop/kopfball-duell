// Gezeichnete Torexplosionen: kleine Szenen mit einer Pointe. Vom Tor bis zur Wiederholung sind es 1,6 s, das große Band
// steht solange im oberen Bilddrittel. Darum ist alles nach ENDE vorbei, und hoch nennt die Höhe der Zeichnung: render.js
// macht sie so groß (s.gr), dass sie zwischen Rasen und Band passt. Ohne hoch: Originalgröße, für Zeichnungen am Tor.
// Gezeichnet wird in Feld-Koordinaten: 0,0 = Fuß der Torlinie, x zeigt ins Feld, y nach oben negativ (feld() spiegelt).
import { COL, G, GOAL_W, W, clamp, rand } from "../../content/config.js";
import { drawBall, drawHead } from "./art.js";
import { INK, TAU, shade } from "./paint.js";
import { back, blit, box, ell, eo, glow, inside, layer, lin, poly, rng, shape, smooth, star } from "./layers.js";

export const ENDE = 1.6;
const L = 5;   // Kontur
const feld = (c, s, fn) => { c.save(); c.translate(s.dir > 0 ? GOAL_W : W - GOAL_W, G); c.scale(s.dir * s.gr, s.gr); c.lineJoin = c.lineCap = "round"; fn(); c.restore(); };
/** Ort im Feld -> Welt, für Teilchen */
const welt = (s, x, y) => ({ x: (s.dir > 0 ? GOAL_W : W - GOAL_W) + s.dir * x * s.gr, y: G + y * s.gr });
/** Platz im Feld mit dem größten Abstand zu beiden Spielern; b = halbe Breite der Zeichnung */
const frei = (s, xs, b) => { const voll = x => s.pos.reduce((n, p) => n + Math.max(0, b + 55 - Math.abs((p - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir - x * s.ende)), 0); return xs.reduce((m, x) => (voll(x) < voll(m) ? x : m)); };
/** 1, kurz vor Schluss weich auf 0 */
const aus = (s, d = 0.22) => smooth((s.dur - s.t) / d);
const mix = (a, b, k) => a + (b - a) * k;
const at = (c, x, y, rot, sc, fn, sy = sc) => { c.save(); c.translate(x, y); if (rot) c.rotate(rot); if (sc !== 1 || sy !== 1) c.scale(sc, sy); fn(); c.restore(); };
/** Einmal je Szene, sobald die Zeit t0 erreicht ist */
const einmal = (s, name, t0, fn) => { if (s.t >= t0 && !s[name]) { s[name] = true; fn(); } };
const staub = (s, a, x, breite, n, col = "rgba(255,255,255,.6)") => { for (let i = 0; i < a.n(n); i++) { const u = rand(-1, 1), p = welt(s, x + u * breite, -8); a.P({ type: "smoke", ...p, vx: u * s.dir * 260, vy: rand(-120, -20), life: rand(0.4, 0.75), size: rand(12, 24), col, drag: 3 }); } };
const strich = (c, w, col) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
/** Linie mit dunkler Kontur: path zweimal gezogen */
const rohr = (c, path, w, col) => { c.beginPath(); path(c); strich(c, w + 8, INK); strich(c, w, col); };
const auge = (c, x, y, r, blick = 0.3) => { shape(c, ell(x, y, r, r * 1.12), "#fff", INK, 4); c.fillStyle = INK; c.beginPath(); c.arc(x + r * blick, y + r * 0.1, r * 0.5, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x + r * blick + r * 0.18, y - r * 0.1, r * 0.17, 0, TAU); c.fill(); };

// ---------- Flammen: je Farbe ein Pfad ----------
/** Feuer in der Farbe des Torschützen: links orange, rechts blau */
const glut = s => (s.i ? ["#1c7dff", "#35d6ff", "#e6fdff"] : ["#ff4a1c", "#ffb01f", "#fff3b0"]);
/** l: Zungen { x, y, w halbe Breite, h Höhe, p Phase } */
function zungen(c, l, t, farben) {
  const pfad = (kw, kh) => {
    c.beginPath();
    for (const f of l) {
      if (f.h < 6) continue;
      const w = f.w * kw, h = f.h * kh * (1 + 0.1 * Math.sin(t * 13 + f.p)), sw = Math.sin(t * 9 + f.p * 1.7) * f.w * 0.35 * kh, y = f.y || 0;
      c.moveTo(f.x - w, y); c.bezierCurveTo(f.x - w * 1.35, y - h * 0.42, f.x - w * 0.15 + sw, y - h * 0.5, f.x + sw * 1.5, y - h);
      c.bezierCurveTo(f.x + w * 0.35 + sw, y - h * 0.6, f.x + w * 1.35, y - h * 0.42, f.x + w, y); c.quadraticCurveTo(f.x, y + w * 0.4, f.x - w, y);
    }
  };
  pfad(1, 1); strich(c, 11, INK);
  [[1, 1], [0.66, 0.7], [0.34, 0.4]].forEach(([kw, kh], k) => { pfad(kw, kh); c.fillStyle = farben[k]; c.fill(); });
}

export const NEU = {
  // Drache: steigt aus dem Tor, holt Luft und faucht quer übers Feld; der Gegner steht verrußt da
  drache: {
    dur: ENDE, still: 1, hoch: 335, react: { opp: ["russ", 0.8] },
    start(s, a) { a.shake(14); staub(s, a, 0, 110, 14); },
    lage(s) {
      const t = s.t, hoch = back(t / 0.4) * aus(s, 0.26), luft = smooth((t - 0.34) / 0.14) * (1 - smooth((t - 0.52) / 0.07)), f = smooth((t - 0.54) / 0.06) * (1 - smooth((t - 1.2) / 0.12));
      return { hoch, f, luft, x: mix(-70, 190, hoch) - luft * 60 + f * 14, y: mix(10, -204, hoch) - luft * 26 + Math.sin(t * 15) * 3 * f, rot: 0.16 * f - luft * 0.3 };
    },
    feuer(c, s, p) {
      const t = s.t, von = 900 * smooth((t - 1.12) / 0.26), bis = 900 * eo((t - 0.55) / 0.26); if (bis - von < 20) return;
      const n = 16, rand0 = (q, kw) => (q < 0.04 ? 0 : 1) * (14 + q * 92) * kw * (1 - 0.72 * Math.max(0, q - 0.82) / 0.18) + Math.sin(q * 17 - t * 17) * (4 + 15 * q) * kw;
      const pfad = (kw, kl) => {
        c.beginPath(); const pt = [];
        for (let k = 0; k <= n; k++) { const q = k / n; pt.push([von + (bis * kl - von) * q, q]); }
        pt.forEach(([x, q], k) => (k ? c.lineTo(x, -rand0(q, kw)) : c.moveTo(x, 0)));
        const [xe] = pt[n]; c.quadraticCurveTo(xe + 60 * kw, 0, xe, rand0(1, kw)); for (let k = n; k >= 0; k--) c.lineTo(pt[k][0], rand0(pt[k][1] + 0.05, kw)); c.closePath();
      };
      at(c, p.x + 150, p.y + 34, 0.15, 1, () => { pfad(1, 1); strich(c, 12, INK); [[1, 1], [0.64, 0.93], [0.3, 0.8]].forEach(([kw, kl], k) => { if (bis * kl > von + 10) { pfad(kw, kl); c.fillStyle = glut(s)[k]; c.fill(); } }); });
    },
    back(c, s, a) {
      const p = NEU.drache.lage(s); if (p.hoch < 0.02) return;
      einmal(s, "fauch", 0.55, () => a.shake(16));
      const col = s.col, dk = shade(col, -0.3);
      feld(c, s, () => {
        NEU.drache.feuer(c, s, p);
        // Hals: Schlauch entlang einer Kurve, hinten breit, dazu Zacken und Bauchschuppen
        const P = [[-86, 20], [-150, -225 * p.hoch], [p.x - 130, p.y - 60], [p.x - 16, p.y + 16]], N = 12, li = [], re = [], mi = [];
        for (let k = 0; k <= N; k++) {
          const q = k / N, r = 1 - q, b = [r * r * r, 3 * r * r * q, 3 * r * q * q, q * q * q], g = [r * r, 2 * r * q, q * q], w = mix(74, 42, q);
          const x = P.reduce((n, v, i) => n + v[0] * b[i], 0), y = P.reduce((n, v, i) => n + v[1] * b[i], 0);
          let dx = 0, dy = 0; for (let i = 0; i < 3; i++) { dx += (P[i + 1][0] - P[i][0]) * g[i]; dy += (P[i + 1][1] - P[i][1]) * g[i]; }
          const d = Math.hypot(dx, dy) || 1, nx = dy / d, ny = -dx / d; li.push([x + nx * w, y + ny * w]); re.push([x - nx * w, y - ny * w]); mi.push([x, y, nx, ny, w]);
        }
        inside(c, k => k.rect(-400, -700, 1400, 700), () => {
          c.beginPath();
          for (let k = 1; k < N; k += 2) { const [x, y, nx, ny, w] = mi[k], [x2, y2] = mi[k + 1]; c.moveTo(li[k - 1][0], li[k - 1][1]); c.lineTo(x + nx * (w + 34) - (x2 - x) * 0.4, y + ny * (w + 34) - (y2 - y) * 0.4); c.lineTo(li[k + 1][0], li[k + 1][1]); }
          c.fillStyle = COL.gold; c.fill(); strich(c, L, INK);
          shape(c, poly([...li, ...re.reverse()]), col, INK, L + 1); re.reverse();
          c.beginPath(); mi.forEach(([x, y, nx, ny, w], k) => (k ? c.lineTo(x - nx * w * 0.3, y - ny * w * 0.3) : c.moveTo(x - nx * w * 0.3, y - ny * w * 0.3))); [...re].reverse().forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.fillStyle = "#ffe9b0"; c.fill(); strich(c, 4, INK);
          c.beginPath(); for (let k = 1; k < N; k++) { const [x, y, nx, ny, w] = mi[k]; c.moveTo(x - nx * w * 0.34, y - ny * w * 0.34); c.lineTo(re[k][0], re[k][1]); } strich(c, 3, "#c98f3c");
        });
        const auf = 0.1 + p.f * 0.42 + p.luft * 0.2;
        at(c, p.x, p.y, p.rot, 1.2, () => {
          at(c, -14, 16, auf, 1, () => {
            shape(c, k => { k.moveTo(-26, 0); k.lineTo(104, 6); k.quadraticCurveTo(124, 14, 108, 30); k.quadraticCurveTo(50, 50, -8, 40); k.quadraticCurveTo(-40, 28, -26, 0); }, dk, INK, L);
            shape(c, k => { for (const x of [62, 82, 100]) { k.moveTo(x - 8, 8); k.lineTo(x, -9); k.lineTo(x + 7, 9); } }, "#fff", INK, 3);
          });
          if (p.f > 0.05 || p.luft > 0.1) { c.globalAlpha *= Math.max(p.f, p.luft); glow(c, 60, 22, 70, "255,190,60", 0.95); c.globalAlpha = s.deck; }
          blit(c, layer("gn-drk" + col, -120, -140, 160, 60, k => {
            for (const [x, y] of [[-34, -96], [4, -104]]) shape(k, q => { q.moveTo(x + 14, -46); q.quadraticCurveTo(x - 26, y + 20, x - 56, y); q.quadraticCurveTo(x - 6, y - 10, x + 44, -52); }, "#ffe9b0", INK, L);
            shape(k, q => { q.moveTo(-36, -30); q.lineTo(-100, -44); q.lineTo(-78, -14); q.lineTo(-106, 8); q.lineTo(-40, 14); }, COL.gold, INK, L);
            const kopf = q => { q.moveTo(-46, 24); q.bezierCurveTo(-66, -34, -22, -72, 30, -62); q.quadraticCurveTo(62, -56, 82, -36); q.bezierCurveTo(116, -46, 144, -26, 140, 0); q.quadraticCurveTo(136, 16, 112, 17); q.lineTo(8, 22); q.quadraticCurveTo(-20, 40, -46, 24); q.closePath(); };
            shape(k, q => { for (const x of [52, 74, 96, 118]) { q.moveTo(x - 9, 14); q.lineTo(x, 34); q.lineTo(x + 8, 13); } }, "#fff", INK, 3);
            shape(k, kopf, col, INK, L + 1);
            inside(k, kopf, () => { k.fillStyle = shade(col, 0.28); k.beginPath(); k.ellipse(20, -58, 60, 16, 0.12, 0, TAU); k.fill(); k.fillStyle = dk; k.beginPath(); k.ellipse(30, 26, 100, 13, -0.03, 0, TAU); k.fill(); });
            shape(k, ell(122, -20, 7, 5, 0.5), INK, null);
            shape(k, ell(28, -30, 18, 18), "#fff", INK, 4); shape(k, ell(34, -29, 5, 13), INK, null);
            k.beginPath(); k.moveTo(2, -58); k.lineTo(54, -40); strich(k, 11, INK);
          }));
        });
      });
    },
  },

  // Achterbahn: aus dem Tor in den Looping; vorn der Torschütze, dahinter der Ball, hinten der Gegner
  achterbahn: {
    dur: ENDE, still: 1.02, hoch: 335, ball: true,
    start(s, a) { a.shake(10); staub(s, a, 420, 420, 18); },
    bahn() {
      if (NEU.achterbahn.pts) return NEU.achterbahn.pts;
      const p = [], R = 142, y0 = -34; for (let x = -160; x < 300; x += 12) p.push([x, y0]);
      for (let k = 0; k <= 54; k++) { const a = k / 54 * TAU; p.push([300 + Math.sin(a) * R + k / 54 * 90, y0 - R + Math.cos(a) * R]); }
      for (let k = 1; k <= 80; k++) p.push([390 + k * 12, y0 - 62 * (1 - Math.cos(clamp((k - 8) / 50, 0, 1) * TAU)) ]);
      let d = 0; const l = p.map(([x, y], k) => { if (k) d += Math.hypot(x - p[k - 1][0], y - p[k - 1][1]); return { x, y, d }; }); l.ges = d;
      return (NEU.achterbahn.pts = l);
    },
    ort(d) { const l = NEU.achterbahn.bahn(); let i = 1; while (i < l.length - 1 && l[i].d < d) i++; const a = l[i - 1], b = l[i], q = (d - a.d) / (b.d - a.d); return { x: mix(a.x, b.x, q), y: mix(a.y, b.y, q), r: Math.atan2(b.y - a.y, b.x - a.x) }; },
    back(c, s) {
      const l = NEU.achterbahn.bahn(), auf = back(s.t / 0.32) * aus(s); if (auf < 0.09) return;
      feld(c, s, () => {
        c.scale(1, auf);
        blit(c, layer("gn-bahn" + s.col, -170, -350, 1370, 10, k => {
          const steg = x => { const y = l.filter(p => Math.abs(p.x - x) < 9).reduce((m, p) => Math.max(m, p.y), -999); rohr(k, q => { q.moveTo(x, y); q.lineTo(x, 0); }, 8, "#dfe6f2"); };
          for (let x = -60; x < 1300; x += 120) steg(x);
          rohr(k, q => { q.moveTo(345, -308); q.lineTo(238, 0); q.moveTo(345, -308); q.lineTo(452, 0); }, 9, "#c3cde0");
          const zieh = q => l.forEach((p, i) => (i ? q.lineTo(p.x, p.y) : q.moveTo(p.x, p.y)));
          k.beginPath(); zieh(k); strich(k, 27, INK); strich(k, 19, s.col); k.setLineDash([5, 13]); k.lineCap = "butt"; strich(k, 19, INK); k.setLineDash([]); k.lineCap = "round"; strich(k, 7, "#fff");
        }));
      });
    },
    // Der Zug fährt vor den Spielern vorbei, damit er im Looping immer zu sehen ist
    front(c, s, a) {
      const l = NEU.achterbahn.bahn(), auf = back(s.t / 0.32) * aus(s); if (auf < 0.09 || s.t < 0.2) return;
      const zug = 40 + (l.ges + 60) * Math.max(0, (s.t - 0.26) / 1.24) ** 1.12;
      feld(c, s, () => {
        c.scale(1, auf);
        for (const n of [2, 1, 0]) {
          const p = NEU.achterbahn.ort(Math.max(0, zug - n * 98)); if (p.x < -110) continue;
          at(c, p.x, p.y, p.r, 1, () => {
            c.translate(0, -12);
            if (n === 1) drawBall(c, s.skin, 2, -62, 30, -s.t * 4);
            else {
              if (!n) rohr(c, q => { q.moveTo(-30, -52); q.lineTo(-46, -112); q.moveTo(30, -52); q.lineTo(46, -112); }, 9, "#fff");
              drawHead(c, n ? s.gegner : s.ch, 0, -70, 40, { dir: 1, mood: n ? "sad" : "happy", look: 0, t: s.t });
            }
            blit(c, layer("gn-wagen" + s.col + !n, -60, -60, 70, 20, k => {
              shape(k, q => { q.moveTo(-46, -46); q.quadraticCurveTo(-52, 0, -36, 2); q.lineTo(38, 2); q.quadraticCurveTo(n ? 46 : 66, -8, n ? 46 : 44, -46); q.quadraticCurveTo(0, -32, -46, -46); }, n ? "#fff" : COL.gold, INK, L);
              shape(k, q => { q.moveTo(-46, -24); q.lineTo(48, -24); q.lineTo(44, -10); q.lineTo(-44, -10); }, s.col, INK, 3);
              for (const x of [-24, 24]) shape(k, ell(x, 4, 10), "#dfe6f2", INK, 4);
            }));
          });
        }
        if (!a.calm && s.t > 0.35 && a.hi) { const p = NEU.achterbahn.ort(Math.max(0, zug - 260)); c.beginPath(); for (let k = 0; k < 4; k++) { const q = NEU.achterbahn.ort(Math.max(0, zug - 260 - k * 26)); c.moveTo(p.x + (q.x - p.x) - 16, q.y - 30 - k * 14); c.lineTo(q.x - 70, q.y - 30 - k * 14); } c.globalAlpha *= 0.7; strich(c, 5, "#fff"); }
      });
    },
  },

  // Tresor: schlägt auf, das Rad dreht, die Tür fliegt weg und rollt davon; Gold sprudelt, drin liegt der Ball
  tresor: {
    dur: ENDE, still: 1.05, hoch: 306, ball: true,
    start(s) { s.X = frei(s, [290, 230, 380, 470], 150); },
    back(c, s, a) {
      const X = s.X, t = s.t, fall = Math.min(1, t / 0.17) ** 2, y = -620 * (1 - fall), offen = t >= 0.62, weg = aus(s);
      einmal(s, "rums", 0.17, () => { a.shake(18); staub(s, a, X, 170, 16); });
      einmal(s, "bumm", 0.62, () => { a.shake(24); staub(s, a, X, 120, 10, "rgba(255,225,120,.8)"); });
      const druck = t > 0.42 && !offen ? Math.sin(t * 60) * 3 * smooth((t - 0.42) / 0.2) : 0, sq = t > 0.17 && t < 0.35 ? 1 - 0.09 * Math.sin((t - 0.17) / 0.18 * Math.PI) : 1;
      feld(c, s, () => {
        c.translate(X + druck, y); c.scale(weg * (2 - sq), weg * sq);
        if (offen && a.hi) { c.save(); c.globalAlpha *= 0.55; c.fillStyle = "#fff3a8"; c.beginPath(); for (let k = 0; k < 9; k++) { const w = k / 9 * TAU + (a.calm ? 0 : t * 0.7); c.moveTo(0, -150); c.lineTo(Math.cos(w) * 330, -150 + Math.sin(w) * 330); c.lineTo(Math.cos(w + 0.3) * 330, -150 + Math.sin(w + 0.3) * 330); } c.fill(); c.restore(); }
        blit(c, layer("gn-tresor", -165, -310, 165, 10, k => {
          for (const x of [-100, 100]) shape(k, box(x - 26, -22, 52, 24, 5), "#2f3b5c", INK, L);
          shape(k, box(-150, -300, 300, 286, 22), "#6f80a6", INK, L + 2); shape(k, box(-132, -282, 264, 250, 12), "#56658a", INK, 4);
          k.fillStyle = "rgba(255,255,255,.22)"; k.fillRect(-140, -292, 280, 9);
          for (const x of [-136, 136]) for (const yy of [-284, -30]) shape(k, ell(x, yy, 7), COL.gold, INK, 3);
          shape(k, ell(0, -157, 118), "#1d2747", INK, L + 1);
        }));
        if (offen) {
          inside(c, ell(0, -157, 114), () => {
            glow(c, 0, -120, 150, "255,214,80", 1);
            blit(c, layer("gn-barren", -130, -120, 130, -30, k => { for (const [x, yy] of [[-74, -62], [0, -62], [74, -62], [-38, -92], [38, -92]]) { shape(k, poly([[x - 38, yy + 26], [x - 28, yy], [x + 28, yy], [x + 38, yy + 26]]), COL.gold, INK, 4); k.fillStyle = "#fff8c8"; k.fillRect(x - 20, yy + 6, 24, 5); } }));
          });
          const p = back((t - 0.62) / 0.3); drawBall(c, s.skin, 0, -150 - 14 * p, 40 * p, s.t * 2);
        }
      });
    },
    front(c, s, a) {
      const X = s.X, t = s.t, y = -620 * (1 - Math.min(1, t / 0.17) ** 2), k = t - 0.62;
      feld(c, s, () => {
        if (k > 0 && !a.calm) {
          // Goldstücke: Wurfbahn aus der Zeit, drehen sich; bleiben am Boden liegen
          const m = layer("gn-taler", -18, -18, 18, 18, q => { shape(q, ell(0, 0, 14), COL.gold, INK, 4); shape(q, ell(0, 0, 8), "#ffc21a", null); }), r = rng(11), n = a.n(44), al = aus(s);
          for (let i = 0; i < n; i++) {
            const vx = r(-430, 620), vy = r(-820, -260), e = k - r(0, 0.3), sp = r(5, 9), gr = r(0.8, 1.35); if (e <= 0) continue;
            const yy = -150 + vy * e + 1150 * e * e, liegt = yy > -12;
            at(c, X + vx * Math.min(e, 1.1), liegt ? -10 : yy, 0, gr * al, () => blit(c, m), liegt ? gr * 0.45 * al : gr * Math.max(0.25, Math.abs(Math.cos(e * sp))) * al);
          }
        }
        // Tür: erst zu mit drehendem Rad, dann fliegt sie ab, landet und rollt ins Feld davon
        let x = X, yy = y - 157, rot = 0, g = 1;
        if (k > 0) { const f = Math.min(1, k / 0.3); x = X + 160 * f + Math.max(0, k - 0.3) * 760; yy = mix(-157, -112, f) - Math.sin(f * Math.PI) * 40; g = 1 + 0.12 * Math.sin(f * Math.PI); rot = k * 6; }
        if (a.calm && k > 0) { x = X + 330; yy = -112; rot = 0.4; }
        at(c, x, yy, rot, g * aus(s, 0.15), () => {
          blit(c, layer("gn-tuer", -125, -125, 125, 125, q => {
            shape(q, ell(0, 0, 112), "#8fa0c4", INK, L + 2); shape(q, ell(0, 0, 92), "#b9c6e0", INK, 4);
            for (let i = 0; i < 8; i++) { const w = i / 8 * TAU; shape(q, ell(Math.cos(w) * 104, Math.sin(w) * 104, 6), COL.gold, INK, 3); }
            q.beginPath(); q.arc(0, 0, 76, 3.5, 4.5); strich(q, 9, "rgba(255,255,255,.75)");
          }));
          at(c, 0, 0, k > 0 ? 0 : 7 * smooth((t - 0.2) / 0.36), 1, () => blit(c, layer("gn-rad", -66, -66, 66, 66, q => { rohr(q, u => { for (let i = 0; i < 3; i++) { const w = i / 3 * Math.PI; u.moveTo(Math.cos(w) * 56, Math.sin(w) * 56); u.lineTo(-Math.cos(w) * 56, -Math.sin(w) * 56); } }, 9, COL.gold); q.beginPath(); q.arc(0, 0, 40, 0, TAU); strich(q, 17, INK); strich(q, 9, COL.gold); shape(q, ell(0, 0, 14), "#ff5a4f", INK, 4); })));
        });
      });
    },
  },

  // Schiedsrichter-Ente: watschelt herein, pfeift mit dicken Backen und zückt die goldene Karte
  ente: {
    dur: ENDE, still: 1.2, hoch: 306,
    start(s) { s.X = frei(s, [300, 200, 400, 480], 110); },
    front(c, s, a) {
      const t = s.t, k = eo(t / 0.55), geht = t < 0.55, x = mix(-190, s.X, k), wat = geht ? Math.sin(t * 21) : 0, pf = smooth((t - 0.56) / 0.08) * (1 - smooth((t - 0.92) / 0.08)), karte = back((t - 0.92) / 0.2), weg = aus(s, 0.18);
      einmal(s, "tritt", 0.5, () => staub(s, a, s.X, 70, 8));
      feld(c, s, () => {
        c.translate(x, 0); c.fillStyle = "rgba(0,0,20,.25)"; c.beginPath(); c.ellipse(0, 2, 92 * weg, 11, 0, 0, TAU); c.fill();
        for (const f of [-1, 1]) { const h = geht ? Math.max(0, Math.sin(t * 21 + (f > 0 ? Math.PI : 0))) * 20 : 0; at(c, f * 30 + 10, -h, 0, weg, () => shape(c, q => { q.moveTo(-14, -34); q.lineTo(2, -34); q.lineTo(4, -14); q.quadraticCurveTo(40, -14, 42, 0); q.lineTo(-22, 0); q.quadraticCurveTo(-20, -10, -12, -14); q.closePath(); }, "#ff9a1f", INK, L)); }
        c.rotate(wat * 0.09); c.scale(weg * (1 + pf * 0.03), weg * (1 - Math.abs(wat) * 0.03 + pf * 0.03));
        // Flügel mit der Karte (hinter dem Körper) und Körper mit Trikot
        if (karte > 0.02) at(c, 44, -120, -0.25, 1, () => {
          at(c, 70 * karte, -104 * karte, 0.18, Math.min(1, karte), () => { shape(c, box(-30, -84, 60, 84, 8), COL.gold, INK, L); shape(c, star(0, -43, 10, 23), "#fff", INK, 3.5); });
          shape(c, q => { q.moveTo(-26, 26); q.quadraticCurveTo(20 * karte, -20, 50 * karte, -118 * karte); q.quadraticCurveTo(92 * karte, -112 * karte, 82 * karte, -84 * karte); q.quadraticCurveTo(66, 10, 6, 52); q.closePath(); }, "#fff", INK, L);
        });
        blit(c, layer("gn-ente", -130, -225, 110, -10, q => {
          shape(q, u => { u.moveTo(-64, -96); u.quadraticCurveTo(-112, -128, -122, -98); u.quadraticCurveTo(-112, -60, -62, -44); }, "#fff", INK, L);
          const rumpf = u => { u.moveTo(-34, -166); u.bezierCurveTo(-100, -120, -92, -28, -8, -26); u.bezierCurveTo(86, -26, 88, -112, 40, -166); u.closePath(); };
          shape(q, rumpf, "#fff", null); inside(q, rumpf, () => { q.fillStyle = INK; for (let x0 = -84; x0 < 90; x0 += 36) q.fillRect(x0, -190, 17, 132); q.fillStyle = "#1b2550"; q.fillRect(-110, -62, 220, 50); }); shape(q, rumpf, null, INK, L + 1);
          shape(q, box(-34, -128, 30, 32, 4), "#fff", INK, 3); shape(q, star(-19, -112, 4.5, 10), "#ff5a4f", null);
        }));
        at(c, 6, -168, pf * -0.12 + wat * 0.05, 1, () => {
          blit(c, layer("gn-entkopf", -80, -120, 130, 40, q => {
            shape(q, u => { u.moveTo(-14, -94); u.quadraticCurveTo(-34, -120, -8, -112); u.quadraticCurveTo(-4, -122, 14, -98); }, "#fff", INK, 4);
            shape(q, ell(4, -44, 62, 57), "#fff", INK, L + 1); shape(q, ell(18, -20, 34, 12), "rgba(255,120,120,.35)", null);
            auge(q, 26, -58, 15); q.beginPath(); q.moveTo(8, -88); q.lineTo(44, -80); strich(q, 8, INK);
            shape(q, u => { u.moveTo(50, -46); u.quadraticCurveTo(96, -58, 112, -34); u.quadraticCurveTo(90, -14, 48, -18); u.closePath(); }, "#ff9a1f", INK, L); q.beginPath(); q.moveTo(54, -32); q.lineTo(104, -34); strich(q, 4, INK);
          }));
          if (pf > 0.05) shape(c, ell(40, -14, 24 * pf, 19 * pf), "#fff", INK, 4);
          // Trillerpfeife
          at(c, 116, -30, 0, 1 + pf * 0.15, () => { shape(c, q => { q.moveTo(-10, -9); q.lineTo(26, -9); q.arc(24, 6, 15, -1.4, 2.6); q.lineTo(-10, 4); q.closePath(); }, "#ff5a4f", INK, 4); shape(c, ell(24, 6, 5), "#fff", INK, 3); });
          if (pf > 0.1) { c.beginPath(); const w = a.calm ? 0 : Math.sin(t * 17) * 4; for (const q of [-0.62, -0.12, 0.38]) { c.moveTo(152 + Math.cos(q) * 14, -30 + Math.sin(q) * 14); c.lineTo(152 + Math.cos(q) * (62 + w), -30 + Math.sin(q) * (62 + w)); } strich(c, 15, INK); strich(c, 7, "#fff"); }
        });
      });
    },
  },

  // Katze: lauert, schnappt sich den Ball und saust damit über den Platz
  katze: {
    dur: ENDE, still: 1.12, hoch: 225, ball: true,
    start() {},
    front(c, s, a) {
      const t = s.t, lauf = Math.max(0, t - 0.68), x = mix(-150, 120, eo(t / 0.36)) + (lauf > 0 ? 130 * smooth(lauf / 0.12) + lauf * lauf * 1750 + lauf * 200 : 0), hat = t > 0.66, w = lauf * 19, duck = smooth((t - 0.3) / 0.1) * (1 - smooth((t - 0.6) / 0.08)), po = duck * Math.sin(t * 24) * 5;
      const hop = hat ? Math.abs(Math.sin(w / 2)) * 26 : 0, sprung = smooth((t - 0.58) / 0.05) * (1 - smooth((t - 0.66) / 0.06)), F = "#ff9d3c", D = "#d8701a";
      if (hat && !a.calm && lauf < 0.75 && Math.floor(t * 14) !== s.tapp) { s.tapp = Math.floor(t * 14); const p = welt(s, x - 110, -6); a.P({ type: "smoke", ...p, vx: -s.dir * 60, vy: -40, life: 0.45, size: 15, col: "rgba(255,255,255,.55)", drag: 2 }); }
      feld(c, s, () => {
        if (!hat) { const bx = 300 + 14 * Math.sin(t * 4); c.fillStyle = "rgba(0,0,20,.25)"; c.beginPath(); c.ellipse(bx, 2, 30, 6, 0, 0, TAU); c.fill(); drawBall(c, s.skin, bx, -30, 30, t * 3); }
        c.translate(x + sprung * 60, -hop - sprung * 40); c.scale(1.12, 1.12);
        c.fillStyle = "rgba(0,0,20,.22)"; c.beginPath(); c.ellipse(-10, 2 + hop, 120, 10, 0, 0, TAU); c.fill();
        // Schwanz, Beine hinten, Körper, Beine vorn
        const sch = Math.sin(t * 8) * 16; rohr(c, q => { q.moveTo(-96, -78 + duck * 14); q.bezierCurveTo(-150, -80, -128 + sch, -150, -166 + sch, -176); }, 17, F);
        const bein = (bx, ph, hinten) => { const st = hat ? Math.sin(w + ph) * 40 : duck * (hinten ? -6 : 22), he = hat ? Math.max(0, Math.cos(w + ph)) * 16 : 0; rohr(c, q => { q.moveTo(bx, -48); q.quadraticCurveTo(bx + st * 0.2, -26, bx + st, -9 + hop * 0.5 - he); }, 19, hinten ? D : F); shape(c, ell(bx + st + 6, -7 + hop * 0.5 - he, 15, 9), "#fff", INK, 4); };
        bein(-72, 0.6, true); bein(46, 3.4, true);
        at(c, -10, -66 + duck * 12, (hat ? Math.sin(w) * 0.07 : duck * -0.1) + po * 0.006, 1, () => blit(c, layer("gn-katze", -110, -56, 100, 56, q => {
          const leib = u => { u.moveTo(-92, -8); u.bezierCurveTo(-92, -52, -30, -44, 20, -42); u.bezierCurveTo(74, -46, 92, -20, 86, 8); u.bezierCurveTo(70, 46, -20, 32, -50, 40); u.bezierCurveTo(-86, 42, -94, 18, -92, -8); u.closePath(); };
          shape(q, leib, F, null); inside(q, leib, () => { q.fillStyle = "#fff"; q.beginPath(); q.ellipse(20, 44, 78, 20, 0, 0, TAU); q.fill(); q.beginPath(); for (const x0 of [-66, -36, -6, 24]) { q.moveTo(x0, -56); q.quadraticCurveTo(x0 + 12, -26, x0 + 4, -8); } strich(q, 11, D); }); shape(q, leib, null, INK, L + 1);
        })));
        bein(-50, 0, false); bein(66, 2.8, false);
        // Kopf; der Ball sitzt im Maul
        at(c, 92 + duck * 12 + sprung * 16, -104 + duck * 34 + (hat ? Math.sin(w + 1) * 5 : 0), duck * 0.1, 1, () => {
          const groß = duck > 0.4;
          blit(c, layer("gn-katzkopf" + groß, -80, -80, 80, 60, q => {
            for (const f of [-1, 1]) { shape(q, poly([[f * 14, -44], [f * 46, -76], [f * 56, -20]]), F, INK, L); shape(q, poly([[f * 28, -44], [f * 42, -60], [f * 47, -30]]), "#ffc4c4", null); }
            shape(q, ell(0, -4, 60, 50), F, INK, L + 1); q.beginPath(); for (const x0 of [-14, 0, 14]) { q.moveTo(x0, -50); q.lineTo(x0 * 0.8, -32); } strich(q, 7, D);
            shape(q, ell(10, 20, 30, 20), "#fff", null);
            for (const x0 of [-20, 32]) { shape(q, ell(x0, -10, 15, 17), "#d8ff6a", INK, 4); shape(q, ell(x0 + 3, -9, groß ? 10 : 5, 13), INK, null); shape(q, ell(x0 + 6, -14, 3.5), "#fff", null); }
            shape(q, poly([[4, 8], [18, 8], [11, 16]]), "#ff7d9c", INK, 3); q.beginPath(); for (const f of [-1, 1]) for (const y0 of [10, 20]) { q.moveTo(10 + f * 30, y0); q.lineTo(10 + f * 62, y0 + (y0 - 14)); } strich(q, 3, INK);
          }));
          if (hat) { drawBall(c, s.skin, 34, 36, 30, 0.4); shape(c, q => { q.moveTo(4, 18); q.quadraticCurveTo(26, 4, 52, 18); q.quadraticCurveTo(30, 24, 4, 18); }, "#fff", INK, 4); shape(c, q => { for (const x0 of [16, 38]) { q.moveTo(x0 - 5, 18); q.lineTo(x0, 30); q.lineTo(x0 + 6, 18); } }, "#fff", INK, 2.5); }
        });
      });
    },
  },

  // Netz fängt Feuer: der Ball brennt sich durchs Netz, das Feuer läuft wie an einer Zündschnur über den Rasen und lodert dort um den Ball hoch auf
  netz: {
    dur: ENDE, still: 1.05, ball: true,
    start(s, a) {
      a.shake(16); const r = rng(5); s.X = frei(s, [600, 860, 760, 520, 300], 100); s.z = [];
      for (let k = 0; k * 60 + 60 < s.X - 60; k++) s.z.push({ x: 60 + k * 60 + r(-12, 12), h0: r(62, 118) * (k % 2 ? 1 : 0.7), w: r(32, 42), p: r(0, 9) });
      s.g = [[-104, 118, 40], [104, 128, 40], [-58, 196, 52], [60, 184, 52], [0, 262, 66]].map(([x, h0, w], p) => ({ x: s.X + x, h0, w, p: p * 2 }));
      s.o = []; for (let k = 0; k < 5; k++) s.o.push({ x: -104 + k * 27, h0: r(110, 170), w: r(24, 32), p: r(0, 9), y: -k % 2 * 6 });
      s.d = []; for (let k = 0; k < 4; k++) s.d.push({ x: -92 + k * 30, h0: r(62, 100), w: r(20, 27), p: r(0, 9), y: -220 });
    },
    brand(s, x) { const an = eo((s.t - 0.12 - Math.max(0, x) / 1500) / 0.24), ab = smooth((s.t - 1.06 - Math.max(0, x) / 3200) / 0.3); return an * (1 - ab); },
    back(c, s, a) {
      const k = back((s.t - 0.6) / 0.24) * aus(s, 0.26); einmal(s, "wumm", 0.6, () => { a.shake(20); staub(s, a, s.X, 130, 10, "rgba(60,50,60,.5)"); });
      feld(c, s, () => {
        for (const f of s.z) f.h = f.h0 * NEU.netz.brand(s, f.x); zungen(c, s.z, s.t, glut(s));
        if (k > 0.05) { for (const f of s.g) f.h = f.h0 * k; zungen(c, s.g, s.t, glut(s)); }
      });
    },
    front(c, s, a) {
      if (!a.calm && s.t < 1.3 && Math.random() < (a.hi ? 0.6 : 0.3)) { const p = welt(s, rand(-90, 900), rand(-140, -30)); a.P({ type: "dot", ...p, vx: rand(-40, 40), vy: rand(-260, -120), life: rand(0.4, 0.8), size: rand(3, 6), col: glut(s)[1] }); }
      feld(c, s, () => {
        for (const l of [s.o, s.d]) for (const f of l) f.h = f.h0 * NEU.netz.brand(s, 0);
        zungen(c, s.d, s.t + 2, glut(s)); zungen(c, s.o, s.t, glut(s));
        // Loch im Netz mit glühendem Rand, davor der glimmende Ball
        const k = back((s.t - 0.05) / 0.2) * aus(s), y = s.y - G;
        if (s.t > 0.6) { const g = back((s.t - 0.6) / 0.24) * aus(s, 0.2); if (g > 0.05) { shape(c, ell(s.X, -84, 47 * g), glut(s)[2], INK, L); drawBall(c, s.skin, s.X, -84 + (a.calm ? 0 : Math.sin(s.t * 9) * 4), 40 * g, s.t * 5); } }
        const loch = q => { for (let i = 0; i < 14; i++) { const w = i / 14 * TAU, r = (i % 2 ? 38 : 50) * k; q[i ? "lineTo" : "moveTo"](-58 + Math.cos(w) * r * 0.8, Math.min(-60, y) + Math.sin(w) * r); } q.closePath(); };
        if (k > 0.02) { shape(c, loch, "#1a0f1c", glut(s)[0], 11); shape(c, loch, null, glut(s)[2], 4); }
      });
    },
  },

  // Choreo der Fans: riesiges Banner mit dem Torschützen geht hoch, vorn springen die Fans mit Schals und Rauchfackeln
  choreo: {
    dur: ENDE, still: 1, hoch: 308,
    start(s, a) { s.X = frei(s, [400, 340, 480, 560], 110); a.shake(6); },
    back(c, s, a) {
      const t = s.t, auf = eo((t - 0.08) / 0.34), weg = aus(s, 0.26), H = 288, k = Math.min(auf, weg); if (k < 0.02) return;
      const wel = a.calm ? 0 : Math.sin(t * 5) * 5;
      feld(c, s, () => {
        c.translate(s.X, 0);
        for (const f of [-1, 1]) rohr(c, q => { q.moveTo(f * 318, 0); q.lineTo(f * 318, -H * k - 16); }, 11, "#e8c170");
        inside(c, q => q.rect(-340, -H * k - 80, 680, H * k + 80), () => {   // Platz für hohe Köpfe (Brezel)
          c.translate(0, H * (1 - k)); const w = 316, ob = -H - 6, un = -26;
          const tuch = q => { q.moveTo(-w, ob); q.quadraticCurveTo(-w / 2, ob + 16 + wel, 0, ob + 8); q.quadraticCurveTo(w / 2, ob - wel, w, ob); q.lineTo(w, un); q.quadraticCurveTo(w / 2, un + 14 + wel, 0, un + 4); q.quadraticCurveTo(-w / 2, un - wel, -w, un); q.closePath(); };
          inside(c, tuch, () => {
            blit(c, layer("gn-tuch" + s.col, -330, -345, 330, 0, q => {
              q.fillStyle = s.col; q.fillRect(-330, -345, 660, 345); q.fillStyle = "#fff"; q.beginPath(); for (let i = 0; i < 12; i++) { const u = i / 12 * TAU; q.moveTo(0, -156); q.lineTo(Math.cos(u) * 460, -156 + Math.sin(u) * 460); q.lineTo(Math.cos(u + 0.26) * 460, -156 + Math.sin(u + 0.26) * 460); } q.fill();
              shape(q, ell(0, -156, 134), INK, null); shape(q, ell(0, -156, 125), COL.gold, null); shape(q, ell(0, -156, 111), shade(s.col, -0.35), null);
              for (const f of [-1, 1]) for (const [x, y, r] of [[226, -218, 40], [250, -96, 30]]) shape(q, star(f * x, y, r * 0.45, r), COL.gold, INK, L);
            }));
          });
          shape(c, tuch, null, INK, L + 2);
          at(c, 0, -148, a.calm ? 0 : Math.sin(t * 6) * 0.05, 1, () => drawHead(c, s.ch, 0, 0, 94, { dir: 1, mood: "happy", look: 0, t }));
        });
      });
    },
    front(c, s, a) {
      const t = s.t, k = eo((t - 0.05) / 0.25) * aus(s, 0.26); if (k < 0.02) return;
      feld(c, s, () => {
        const r = rng(9);
        for (let i = 0; i < 15; i++) {
          const x = -100 + i * 104 + r(-12, 12), hop = a.calm ? 0 : Math.abs(Math.sin(t * 8.5 + i * 1.9)) * 26, y = 126 - 74 * k - hop, n = i % 4, f = i % 3 ? s.col : "#fff", haut = ["#f1c08c", "#8a5a3a", "#ffd9b0", "#b97a4c"][n];
          at(c, x, y, 0, 1, () => {
            const u = a.calm ? 0 : Math.sin(t * 8.5 + i) * 10;
            if (n === 1) { rohr(c, q => { q.moveTo(-26, 30); q.lineTo(-44, -46); q.moveTo(26, 30); q.lineTo(44, -46); }, 11, haut); shape(c, q => { q.moveTo(-56, -62); q.quadraticCurveTo(0, -44 + u, 56, -62); q.lineTo(56, -38); q.quadraticCurveTo(0, -20 + u, -56, -38); q.closePath(); }, s.col, INK, 4); c.beginPath(); for (const v of [-34, 0, 34]) { c.moveTo(v, -55 + (v ? 0 : 3)); c.lineTo(v, -31 + (v ? 0 : 3)); } strich(c, 9, "#fff"); }
            else if (n === 3) { rohr(c, q => { q.moveTo(22, 30); q.lineTo(38 + u * 0.4, -48); }, 11, haut); rohr(c, q => { q.moveTo(38 + u * 0.4, -44); q.lineTo(42 + u * 0.5, -74); }, 8, "#ff5a4f"); if (!a.calm && t < 1.35 && Math.random() < (a.hi ? 0.8 : 0.4)) { const p = welt(s, x + 42, y - 80); a.P({ type: "dot", ...p, vx: rand(-120, 120), vy: rand(-300, -100), g: 600, life: rand(0.35, 0.6), size: rand(3, 7), col: Math.random() < 0.5 ? COL.gold : s.col }); } }
            else rohr(c, q => { q.moveTo(-24, 30); q.lineTo(-38 - u * 0.4, -40); q.moveTo(24, 30); q.lineTo(38 + u * 0.4, -40); }, 11, haut);
            shape(c, box(-32, 20, 64, 90, 20), f, INK, L); shape(c, ell(0, 0, 25), haut, INK, L); shape(c, q => { q.arc(0, -3, 25, Math.PI, TAU); q.closePath(); }, i % 2 ? INK : s.col, INK, 4);
          });
        }
      });
    },
  },

  // Riesenwelle: rollt aus dem Tor übers Feld, der Torschütze surft; der Gegner hat danach einen Fisch auf dem Kopf
  welle: {
    dur: ENDE, still: 0.95, hoch: 348, react: { opp: ["nass", 0.85] }, ball: true,
    start(s, a) { a.shake(12); },
    ort: s => -260 + 1240 * Math.max(0, s.t - 0.04) ** 1.05 / 1.4,
    back(c, s, a) {
      const t = s.t, x = NEU.welle.ort(s), h = eo(t / 0.4) * aus(s, 0.24); if (h < 0.08) return;
      feld(c, s, () => {
        c.scale(1, h);
        // Wasser hinter der Welle
        shape(c, q => { q.moveTo(-300, 4); q.lineTo(-300, -70); for (let u = -300; u < x - 40; u += 40) q.quadraticCurveTo(u + 20, -92 - Math.sin(u * 0.02 + t * 6) * 10, u + 40, -76); q.lineTo(x + 60, -80); q.lineTo(x + 60, 4); }, "#1f8fe0", INK, L);
        blit(c, layer("gn-welle", -330, -350, 260, 8, q => {
          const w = u => { u.moveTo(-320, 4); u.bezierCurveTo(-220, -70, -150, -300, 40, -326); u.bezierCurveTo(150, -338, 226, -268, 216, -186); u.bezierCurveTo(196, -232, 132, -240, 96, -196); u.bezierCurveTo(52, -140, 84, -50, 190, 4); u.closePath(); };
          shape(q, w, "#2aa7f0", null); inside(q, w, () => {
            q.fillStyle = "#1677c9"; q.beginPath(); q.moveTo(-320, 10); q.bezierCurveTo(-150, -20, -40, -120, 60, -190); q.bezierCurveTo(20, -110, 60, -30, 190, 10); q.fill();
            q.beginPath(); for (const [o, y0] of [[0, -250], [-46, -190], [-96, -130]]) { q.moveTo(-150 + o, y0 + 120); q.quadraticCurveTo(-90 + o, y0, 40 + o, y0 - 18); } strich(q, 9, "#8fdcff");
          });
          shape(q, w, null, INK, L + 1);
          shape(q, u => { u.moveTo(-30, -312); for (const [x0, y0, r] of [[10, -330, 24], [58, -336, 27], [108, -326, 28], [156, -302, 28], [194, -262, 27], [214, -216, 24], [212, -180, 18]]) { u.moveTo(x0 + r, y0); u.arc(x0, y0, r, 0, TAU); } }, "#fff", INK, L);
          q.fillStyle = "#fff"; q.beginPath(); for (const [x0, y0, r] of [[10, -326, 22], [34, -326, 20], [58, -330, 25], [84, -326, 22], [108, -320, 26], [132, -308, 22], [156, -296, 26], [178, -276, 20], [194, -258, 24], [206, -234, 18], [212, -212, 20], [212, -190, 16]]) { q.moveTo(x0 + r, y0); q.arc(x0, y0, r, 0, TAU); } q.fill();
        }), x);
        // Torschütze auf dem Brett, Ball obenauf
        at(c, x + 100, -160 + Math.sin(t * 9) * 7, 0.42 + Math.sin(t * 7) * 0.06, 1, () => {
          shape(c, q => { q.moveTo(-112, -4); q.quadraticCurveTo(0, 26, 122, -22); q.quadraticCurveTo(10, 2, -112, -4); }, COL.gold, INK, L); c.beginPath(); c.moveTo(-60, 4); c.quadraticCurveTo(10, 12, 76, -5); strich(c, 5, s.col);
          rohr(c, q => { q.moveTo(-40, -52); q.lineTo(-84, -78); q.moveTo(40, -52); q.lineTo(86, -66); }, 10, "#fff");
          drawHead(c, s.ch, 0, -58, 56, { dir: 1, mood: "happy", look: 0, t }); drawBall(c, s.skin, 112, -84, 24, t * 8);
        });
      });
      if (!a.calm && t > 0.2 && t < 1.3) for (let i = 0; i < (a.hi ? 2 : 1); i++) { const p = welt(s, x + rand(150, 230), rand(-250, -120)); a.P({ type: "dot", ...p, vx: s.dir * rand(100, 420), vy: rand(-260, 20), g: 900, life: rand(0.4, 0.7), size: rand(5, 11), col: i ? "#fff" : "#8fdcff" }); }
    },
    front(c, s) {
      const t = s.t, x = NEU.welle.ort(s) + 180, h = eo(t / 0.4) * aus(s, 0.24); if (h < 0.08) return;
      feld(c, s, () => {
        // Flut vor den Spielern bis zum unteren Bildrand: steigt mit der Welle, läuft am Ende nach unten ab
        c.translate(0, (1 - h) * 260); const v = Math.round((x + 300) / 46), x1 = -300 + v * 46, u = (t * 160) % 46;
        const flut = (o, r) => q => { q.moveTo(-340, 420); q.lineTo(-340, o); for (let k = 0; k < v; k++) q.arc(-300 + k * 46 + u - 23, o, r, Math.PI, TAU); q.quadraticCurveTo(x1 + u + 60, o + 40, x1 + u + 14, o + 110); q.quadraticCurveTo(x1 + u + 80, o + 180, x1 + u + 30, 420); q.closePath(); };
        shape(c, flut(-10, 24), "#fff", INK, 10); shape(c, flut(12, 24), "#2aa7f0", null); c.beginPath(); for (let k = 0; k < v - 1; k++) { const b = -290 + k * 46 + u; c.moveTo(b, 40 + (k % 3) * 22); c.lineTo(b + 26, 40 + (k % 3) * 22); } strich(c, 6, "#8fdcff");
      });
    },
  },

  // Denkmal: goldene Büste des Torschützen kracht auf den Rasen; eine Taube landet darauf und lässt etwas fallen
  denkmal: {
    dur: ENDE, still: 1.3, hoch: 372,
    start(s) { s.X = frei(s, [320, 240, 400, 490], 110); },
    back(c, s, a) {
      const t = s.t, X = s.X, y = -640 * (1 - Math.min(1, t / 0.22) ** 2), sq = t > 0.22 && t < 0.42 ? Math.sin((t - 0.22) / 0.2 * Math.PI) * 0.1 : 0, weg = aus(s, 0.2);
      einmal(s, "rums", 0.22, () => { a.shake(24); staub(s, a, X, 190, 20); for (let i = 0; i < a.n(14); i++) a.P({ type: "rock", ...welt(s, X + rand(-90, 90), -4), vx: rand(-420, 420), vy: rand(-620, -240), life: rand(0.5, 0.9), size: rand(6, 12), col: i % 2 ? "#7a5a40" : "#2f9e4c", g: 1800, rot: rand(0, TAU), vr: rand(-10, 10) }); });
      feld(c, s, () => {
        c.translate(X, 0);
        if (t > 0.22) { const k = eo((t - 0.22) / 0.12) * weg; c.beginPath(); for (const [x, y1, x2, y2] of [[-110, 6, -190, 14], [-190, 14, -250, 4], [110, 6, 180, 16], [180, 16, 262, 6], [-90, 14, -130, 34], [90, 14, 140, 36]]) { c.moveTo(x * k, y1); c.lineTo(x2 * k, y2); } strich(c, 6, "#123f28"); }
        c.translate(0, y); c.scale((1 + sq) * weg, (1 - sq) * weg);
        if (t > 0.25 && a.hi) glow(c, 0, -190, 210, "255,220,90", 0.6 * s.deck);
        blit(c, layer("gn-sockel", -130, -116, 130, 10, q => {
          shape(q, box(-120, -26, 240, 30, 5), "#aab4c8", INK, L + 1); shape(q, poly([[-94, -26], [-80, -96], [80, -96], [94, -26]]), "#cfd7e6", INK, L); shape(q, box(-96, -112, 192, 20, 5), "#aab4c8", INK, L);
          shape(q, box(-44, -80, 88, 42, 5), COL.gold, INK, 4); for (const x of [-24, 0, 24]) shape(q, star(x, -59, 4.6, 10.5), "#fff", INK, 2.5);
        }));
        // Büste: Kopf einmal gezeichnet und vergoldet
        blit(c, layer("gn-gold" + s.ch, -170, -390, 170, -90, q => {
          shape(q, u => { u.moveTo(-58, -110); u.quadraticCurveTo(-44, -146, -30, -150); u.lineTo(30, -150); u.quadraticCurveTo(44, -146, 58, -110); u.closePath(); }, "#ffc21a", INK, L);
          drawHead(q, s.ch, 0, -226, 86, { dir: 1, mood: "happy", look: 0, t: 0 });
          q.save(); q.globalCompositeOperation = "source-atop"; q.fillStyle = "rgba(255,184,0,.56)"; q.fillRect(-170, -390, 340, 300); q.fillStyle = "rgba(255,255,255,.4)"; q.beginPath(); for (const x of [-60, -18]) { q.moveTo(x, -400); q.lineTo(x + 24, -400); q.lineTo(x - 70, -90); q.lineTo(x - 94, -90); } q.fill(); q.restore();
        }));
      });
    },
    front(c, s, a) {
      const t = s.t, X = s.X, weg = aus(s, 0.2); if (t < 0.4) return;
      feld(c, s, () => {
        c.translate(X, 0); c.scale(weg, weg);
        if (t < 0.85 && !a.calm) { const k = (t - 0.42) / 0.36; for (const [x, y, d] of [[-70, -280, 0], [66, -250, 0.25], [-86, -190, 0.5]]) { const q = clamp(1 - Math.abs(k - d - 0.25) / 0.3, 0, 1); if (q > 0) shape(c, star(x, y, 7 * q, 28 * q, 4), "#fff", INK, 3); } }
        // Taube: fliegt ein, setzt sich, drückt, der Klecks läuft über die Stirn
        const k = eo((t - 0.4) / 0.36), sitzt = t > 0.76, x = mix(430, -6, k), y = mix(-345, -312, k) - Math.sin(k * Math.PI) * 24, fl = sitzt || a.calm ? 0 : Math.sin(t * 34), druck = sitzt ? Math.sin(clamp((t - 0.82) / 0.22, 0, 1) * Math.PI) : 0;
        const kl = eo((t - 0.95) / 0.16); if (kl > 0) shape(c, q => { q.moveTo(-34, -290); q.quadraticCurveTo(-10, -302, 14, -290); q.quadraticCurveTo(18, -276, 8, -274); q.lineTo(6, -274 + 34 * kl); q.quadraticCurveTo(0, -264 + 34 * kl, -5, -274 + 34 * kl); q.lineTo(-7, -272); q.lineTo(-14, -272 + 16 * kl); q.quadraticCurveTo(-20, -264 + 16 * kl, -25, -273 + 16 * kl); q.closePath(); }, "#fff", INK, 4);
        at(c, x, y, sitzt ? 0 : -0.1, 1.15 * (1 + druck * 0.12), () => {
          rohr(c, q => { q.moveTo(-6, 16); q.lineTo(-8, 30); q.moveTo(8, 16); q.lineTo(10, 30); }, 3, "#ff8a6a");
          blit(c, layer("gn-taube", -70, -66, 66, 34, q => {
            shape(q, poly([[30, -4], [64, 2], [60, 18], [26, 16]]), "#8a97b8", INK, 4); shape(q, ell(2, 2, 38, 24, 0.1), "#a9b6d6", INK, L); shape(q, u => { u.moveTo(-34, 6); u.quadraticCurveTo(-42, -28, -26, -44); u.lineTo(-6, -36); u.quadraticCurveTo(-10, -14, 6, -8); }, "#5fb08d", INK, 4); shape(q, ell(-22, -40, 18, 17), "#a9b6d6", INK, 4); shape(q, poly([[-38, -44], [-58, -36], [-37, -32]]), "#ffb01f", INK, 3); auge(q, -25, -43, 7, -0.2);
          }));
          at(c, 6, -6, sitzt || a.calm ? 0.2 : fl * 0.8 - 0.3, 1, () => shape(c, q => { q.moveTo(-14, 0); q.quadraticCurveTo(4, sitzt || a.calm ? -14 : -46, 46, sitzt || a.calm ? 2 : -42); q.quadraticCurveTo(34, 14, -4, 14); q.closePath(); }, "#7c8bb0", INK, 4));
        }, 1.15 * (1 - druck * 0.16));
      });
    },
  },

  // UFO: schwebt heran, beamt den Ball hoch; das Männchen hält die 10 hoch, dann sausen sie davon
  ufo: {
    dur: ENDE, still: 1.12, hoch: 335, ball: true,
    start(s) { s.X = frei(s, [360, 290, 440, 520], 60); },
    lage(s) {
      const t = s.t, an = back(t / 0.38), fort = clamp((t - 1.3) / 0.3, 0, 1) ** 2;
      return { x: mix(1150, s.X, an) + fort * 1250, y: mix(-520, -196, an) + Math.sin(t * 5) * 7 - fort * 420, r: (1 - clamp(t / 0.38, 0, 1)) * -0.3 + Math.sin(t * 5 + 1) * 0.03 - fort * 0.4, fort, st: smooth((t - 0.36) / 0.1) * (1 - smooth((t - 0.98) / 0.08)) };
    },
    back(c, s, a) {
      const p = NEU.ufo.lage(s), t = s.t; if (p.st < 0.02) return;
      feld(c, s, () => {
        const w = 150 * p.st; c.globalAlpha *= 0.78; c.fillStyle = lin(c, p.y, 0, [[0, "#fbffd0"], [1, "#b4ff7a"]]); c.beginPath(); c.moveTo(p.x - 52, p.y + 20); c.lineTo(p.x + 52, p.y + 20); c.lineTo(p.x + w, 0); c.lineTo(p.x - w, 0); c.closePath(); c.fill();
        c.beginPath(); c.ellipse(p.x, 0, w, 15, 0, 0, TAU); c.fill(); c.globalAlpha = s.deck;
        c.beginPath(); c.moveTo(p.x - 52, p.y + 20); c.lineTo(p.x - w, 0); c.moveTo(p.x + 52, p.y + 20); c.lineTo(p.x + w, 0); strich(c, 5, "#fff");
        for (let k = 0; k < 3; k++) { const q = a.calm ? k / 3 : (t * 1.4 + k / 3) % 1, y = mix(0, p.y + 20, q), b = mix(w, 52, q); c.globalAlpha = s.deck * (1 - q) * 0.9; c.beginPath(); c.ellipse(p.x, y, b, b * 0.13, 0, 0, TAU); strich(c, 5, "#fff"); } c.globalAlpha = s.deck;
        // mitgerissen: Grasbüschel und Eckfahne
        const k = clamp((t - 0.45) / 0.6, 0, 1); for (const [x, d, w0] of [[-70, 0.1, 2], [62, 0, -3], [28, 0.25, 4]]) at(c, p.x + x * (1 - k * 0.6), -200 * Math.max(0, k - d) - 8, w0 * k, 1 - k * 0.4, () => shape(c, poly([[-16, 8], [-14, -8], [-7, 0], [0, -13], [6, 0], [14, -9], [16, 8]]), "#3ddc6a", INK, 3.5));
      });
    },
    front(c, s, a) {
      const t = s.t, p = NEU.ufo.lage(s), k = smooth((t - 0.42) / 0.55), zehn = back((t - 0.95) / 0.16);
      feld(c, s, () => {
        if (t < 1.02) at(c, mix(s.X, p.x, k), mix(-30, p.y + 26, k), 0, 1 - 0.45 * smooth((t - 0.85) / 0.14), () => drawBall(c, s.skin, 0, 0, 34, t * 7));
        at(c, p.x, p.y, p.r, 1.12 + p.fort * 0.3, () => {
          // Kuppel mit Männchen
          shape(c, q => { q.arc(0, -26, 76, Math.PI, TAU); q.closePath(); }, "rgba(190,240,255,.55)", INK, L);
          blit(c, layer("gn-alien" + s.col, -60, -110, 60, 0, q => { shape(q, box(-28, -44, 56, 40, 14), s.col, INK, 4); shape(q, u => { u.moveTo(0, -92); u.bezierCurveTo(50, -92, 44, -44, 0, -34); u.bezierCurveTo(-44, -44, -50, -92, 0, -92); }, "#8ef06a", INK, L); for (const f of [-1, 1]) { shape(q, ell(f * 17, -66, 9, 13, f * -0.5), INK, null); shape(q, ell(f * 17 + 3, -71, 3), "#fff", null); } q.beginPath(); q.arc(0, -52, 9, 0.3, Math.PI - 0.3); strich(q, 3.5, INK); }));
          if (zehn > 0.02) at(c, 74, -36, 0.12, Math.min(1.1, zehn), () => { rohr(c, q => { q.moveTo(-14, 10); q.lineTo(6, -30); }, 8, "#8ef06a"); shape(c, box(-36, -86, 88, 68, 10), "#fff", INK, L); c.save(); c.translate(8, -51); c.scale(s.dir, 1); c.font = "52px 'Lilita One', sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#e8302a"; c.fillText("10", 0, 3); c.restore(); });
          c.beginPath(); c.arc(0, -26, 60, 3.6, 4.3); strich(c, 7, "rgba(255,255,255,.9)");
          blit(c, layer("gn-ufo", -190, -50, 190, 56, q => {
            shape(q, u => { u.moveTo(-60, 26); u.lineTo(60, 26); u.lineTo(44, 46); u.lineTo(-44, 46); u.closePath(); }, "#56658a", INK, L);
            const r = ell(0, 0, 178, 38); shape(q, r, "#c9d4ea", INK, L + 1); inside(q, r, () => { q.fillStyle = "#8fa0c4"; q.fillRect(-190, 6, 380, 50); q.fillStyle = "#fff"; q.beginPath(); q.ellipse(-60, -22, 90, 7, -0.04, 0, TAU); q.fill(); }); shape(q, r, null, INK, L + 1);
          }));
          const n = a.calm ? 0 : Math.floor(t * 5); for (let i = 0; i < 7; i++) { const x = -132 + i * 44; shape(c, ell(x, 12 - Math.abs(x) * 0.05, 11), (i + n) % 2 ? COL.gold : s.col, INK, 4); }
        }, 1.12 - p.fort * 0.3);
      });
    },
  },
};
