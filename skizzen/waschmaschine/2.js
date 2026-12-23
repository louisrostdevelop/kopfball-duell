// Schleudergang 2 „Auf der Leine“: die Maschine schluckt den Gegner, schleudert und spuckt die ganze Wäsche aus. Er hängt tropfend zwischen
// Socke, Herzchen-Unterhose und Trikot an der Wäscheleine, die sich unter ihm durchbiegt
import { COL, INK, TAU, at, aus, back, blit, box, clamp, drawHead, einmal, ell, eo, feld, inside, layer, mix, rohr, shade, shape, smooth, staub, strich } from "/skizzen/h.js";
import { blase, feldX, klammer, pling, schuh, socke, trommel, tuer, versteckt } from "./teile.js";

export const react = { wmweg: versteckt };
const R = 62, AUF = 0.7, MX = 185, A = 322, B = 1010, OBEN = -300, KX = 675;
const leine = x => { const q = x < KX ? (x - A) / (KX - A) : (B - x) / (B - KX); return OBEN + 58 * Math.sin(clamp(q, 0, 1) * Math.PI / 2) ** 1.25; };
const HOSE = c => blit(c, layer("wm2-hose", -70, -10, 70, 90, k => {
  const p = q => { q.moveTo(-54, 0); q.lineTo(54, 0); q.lineTo(62, 62); q.quadraticCurveTo(38, 72, 14, 66); q.lineTo(0, 40); q.lineTo(-14, 66); q.quadraticCurveTo(-38, 72, -62, 62); q.closePath(); };
  shape(k, p, "#fff", INK, 5); shape(k, box(-55, -3, 110, 14, 4), "#ff5f8f", INK, 4);
  for (const [x, y] of [[-34, 30], [2, 27], [36, 32], [-42, 52], [42, 53]]) shape(k, q => { q.moveTo(x, y + 9); q.bezierCurveTo(x - 16, y - 3, x - 7, y - 12, x, y - 4); q.bezierCurveTo(x + 7, y - 12, x + 16, y - 3, x, y + 9); }, "#ff3f6f", null);
}));
const HEMD = (c, col) => blit(c, layer("wm2-hemd" + col, -80, -10, 80, 120, k => {
  const p = q => { q.moveTo(-28, 0); q.quadraticCurveTo(0, 18, 28, 0); q.lineTo(72, 26); q.lineTo(56, 56); q.lineTo(42, 48); q.lineTo(44, 110); q.lineTo(-44, 110); q.lineTo(-42, 48); q.lineTo(-56, 56); q.lineTo(-72, 26); q.closePath(); };
  shape(k, p, col, null); inside(k, p, () => { k.fillStyle = "#fff"; k.fillRect(-9, 0, 18, 120); k.fillStyle = "rgba(10,18,48,.15)"; k.fillRect(-80, 92, 160, 30); }); shape(k, p, null, INK, 5);
}));
export default {
  dur: 1.6, still: 1.12, hoch: 330, react: { opp: ["wmweg", 0.2] },
  start(s, a) { s.von = feldX(s, 1 - s.i); s.z = 0; },
  back(c, s, a) {
    const t = s.t, da = back(t / 0.24), weg = 1, sch = smooth((t - 0.36) / 0.08) * (1 - smooth((t - AUF) / 0.04)), druck = smooth((t - 0.6) / 0.1) * (1 - smooth((t - AUF) / 0.05));
    einmal(s, "schwall", AUF, () => { a.shake(16); staub(s, a, 300, 120, 12, "rgba(150,225,255,.85)"); });
    const mast = back((t - 0.44) / 0.2), rueck = t > AUF ? Math.exp(-(t - AUF) * 8) : 0;
    feld(c, s, () => {
      c.scale(1, Math.max(0.001, aus(s, 0.2)));   // Abgang: alles klappt zum Rasen hin weg
      // Pfosten und Leine
      if (mast > 0.02) {
        for (const x of [A, B]) at(c, x, 0, 0, weg, () => { rohr(c, q => { q.moveTo(0, 0); q.lineTo(0, OBEN * mast); }, 12, "#c98a4b"); rohr(c, q => { q.moveTo(-24, OBEN * mast + 4); q.lineTo(24, OBEN * mast + 4); }, 10, "#e0a562"); });
        const vol = back((t - AUF - 0.12) / 0.22); c.save(); c.globalAlpha *= weg; rohr(c, q => { q.moveTo(A, OBEN * mast); for (let x = A; x <= B; x += 26) q.lineTo(x, mix(OBEN * mast, leine(x), vol)); }, 4, "#fff"); c.restore();
      }
      // Pfütze unter ihm
      const pf = eo((t - 0.95) / 0.3) * weg; if (pf > 0.02) shape(c, ell(KX, 6, 104 * pf, 13 * pf), "#6fd0ff", INK, 4.5);
      // Wäsche fliegt in Bögen auf ihren Platz
      const stueck = (x, d, tief, rot, fn) => {
        const k = clamp((t - AUF - d) / 0.2, 0, 1); if (k <= 0) return; const v = eo(k), hx = mix(MX + 60, x, v), hy = mix(-110, leine(x), v) - Math.sin(v * Math.PI) * 8, sw = k < 1 ? (1 - v) * -5 : Math.sin((t - AUF - d - 0.2) * 11) * rot * (0.35 + Math.exp(-(t - AUF - d - 0.2) * 5));
        at(c, hx, hy, a.calm ? rot * 0.4 : sw, mix(0.5, 1, v) * weg, () => fn(k >= 1));
      };
      stueck(388, 0.06, 0, 0.22, an => { at(c, 0, 48, 0, 1.12, () => socke(c, "#ffe14d", "#ff5a4f")); if (an) klammer(c); });
      stueck(505, 0.03, 0, 0.16, an => { HOSE(c); if (an) for (const x of [-42, 42]) at(c, x, 0, 0, 1, () => klammer(c, "#7be0a0")); });
      stueck(838, 0.02, 0, 0.16, an => { HEMD(c, s.col); if (an) for (const x of [-26, 26]) at(c, x, 2, 0, 1, () => klammer(c, "#ff9f5a")); });
      stueck(948, 0.05, 0, 0.24, an => { at(c, 0, 48, 0, 1.05, () => socke(c, "#59c7ff", "#fff")); if (an) klammer(c); });
      stueck(KX, 0, 0, 0.13, an => {
        // Schopf langgezogen: er hängt an den Haaren, darunter baumeln die Schuhe an Schnürsenkeln
        for (const f of [-1, 1]) { c.beginPath(); c.moveTo(f * 26, 150); c.lineTo(f * 32, 194); strich(c, 11, INK); strich(c, 4, "#fff"); at(c, f * 32 - 4, 222, an && !a.calm ? Math.sin(t * 10 + f) * 0.2 : 0.1 * f, 1, () => schuh(c, s.i ? COL.p1 : COL.p2)); }
        const st = an ? 1 + 0.1 * Math.exp(-(t - AUF - 0.2) * 7) * Math.cos((t - AUF - 0.2) * 34) : 1.1;
        at(c, 0, 0, 0, 2 - st, () => drawHead(c, s.gegner, 0, 92, 78, { dir: 1, mood: "sad", look: 0, t }), st);
        if (an) for (const f of [-1, 1]) at(c, f * 36, 14, f * 0.14, 1.35, () => klammer(c, "#ff6f61"));
      });
      if (t > AUF + 0.22) for (const [x, y0, o] of [[KX - 58, -112, 0], [KX + 50, -104, 0.45], [KX + 4, -92, 0.75], [505, -170, 0.3]]) { const q = a.calm ? o : (t * 1.9 + o) % 1, y = mix(y0, -4, q * q); shape(c, u => { u.moveTo(x, y - 14); u.quadraticCurveTo(x + 11, y + 3, x, y + 6); u.quadraticCurveTo(x - 11, y + 3, x, y - 14); }, "#6fd0ff", INK, 3.5); }
      // Schwall aus dem Bullauge
      const w0 = smooth((t - AUF) / 0.08) * (1 - smooth((t - AUF - 0.14) / 0.2)); if (w0 > 0.02) shape(c, q => { q.moveTo(MX + 30, -156); q.quadraticCurveTo(MX + 240 * w0, -210, MX + 420 * w0, -70); q.quadraticCurveTo(MX + 330 * w0, -96, MX + 300 * w0, -40); q.quadraticCurveTo(MX + 200 * w0, -90, MX + 30, -56); q.closePath(); }, "#6fd0ff", INK, 5);
      // Maschine: bläht sich vor dem Ausspucken auf
      const z = sch * Math.sin(t * 58);
      c.fillStyle = "rgba(0,0,20,.28)"; c.beginPath(); c.ellipse(MX, 3, 104 * da * weg, 11, 0, 0, TAU); c.fill();
      at(c, MX + z * 4 - rueck * 26, -Math.abs(Math.sin(t * 19)) * 16 * sch, z * 0.03 - rueck * 0.12 - druck * 0.05, da * weg * (1 + druck * 0.13), () => {
        blit(c, layer("wm2-korpus", -110, -230, 110, 6, k => {
          for (const x of [-64, 64]) shape(k, box(x - 16, -18, 32, 20, 6), "#4b5878", INK, 5);
          shape(k, box(-94, -218, 188, 206, 40), "#39c9b4", INK, 6.5); inside(k, box(-91, -215, 182, 200, 37), () => { k.fillStyle = "#1f9d8d"; k.fillRect(-100, -34, 200, 30); k.fillStyle = "#c9fff4"; k.fillRect(-100, -215, 200, 34); });
          k.beginPath(); k.moveTo(-90, -181); k.lineTo(90, -181); strich(k, 4.5, INK); for (const x of [30, 58]) shape(k, ell(x, -198, 9), x > 40 ? "#ff5a4f" : COL.gold, INK, 4); shape(k, box(-66, -206, 56, 14, 5), "#fff", INK, 3.5);
        }));
        at(c, 0, -96, 0, 1, () => { const drin = t > 0.34 && t < AUF; trommel(c, s, R, (t - 0.3) * 16, { kopf: drin ? 36 : 0, wasser: drin ? 1 : 0 }); tuer(c, R, t < 0.3 ? 1 : t < AUF ? 1 - smooth((t - 0.31) / 0.07) : back((t - AUF) / 0.12), "#fff"); });
      }, da * weg * (1 - druck * 0.08));
      pling(c, MX, -236, 34, (t - AUF + 0.02) / 0.22);
      // Der Gegner wird eingesaugt
      const e = clamp((t - 0.2) / 0.15, 0, 1); if (e > 0 && e < 1 && !a.calm) at(c, mix(s.von, MX, e * e), mix(-60, -96, e), -e * 5, mix(1.1, 0.6, e), () => drawHead(c, s.gegner, 0, 0, 56, { dir: -1, mood: "sad", look: 0, t }));
      const b = eo((t - AUF) / 0.5) * weg; if (b > 0.02) for (const [x, y, r, p] of [[284, -230, 16, 0], [300, -130, 11, 2], [556, -60, 13, 1], [738, -86, 17, 3], [880, -60, 12, 5]]) blase(c, x + Math.sin(t * 5 + p) * 7, y - (a.calm ? 0 : (t - AUF) * 34), r * b);
    });
  },
};
