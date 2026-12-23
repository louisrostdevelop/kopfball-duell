// Schleudergang 3 „Zu heiß gewaschen“: riesiges Bullauge aus der Nähe, das Thermometer steigt ins Rote, Tür auf, Dampf, und in der
// großen Öffnung steht der Gegner: auf Daumengröße eingelaufen. Die Maschine schielt verlegen zu ihm hinunter
import { COL, INK, TAU, at, aus, back, blit, box, clamp, drawHead, einmal, ell, eo, feld, glow, inside, layer, mix, rohr, shape, smooth, staub, strich } from "/skizzen/h.js";
import { blase, feldX, pling, schaum, schuh, socke, trommel, tuer, versteckt } from "./teile.js";

export const react = { wmweg: versteckt };
const R = 104, CY = -124, AUF = 0.72;
export default {
  dur: 1.6, still: 1.15, hoch: 352, react: { opp: ["wmweg", 0.2] },
  start(s, a) { s.von = feldX(s, 1 - s.i); const m = feldX(s, s.i); s.X = [500, 420, 580, 660, 340].reduce((b, x) => (Math.abs(x - m) > Math.abs(b - m) + 40 && Math.abs(b - m) < 250 ? x : b)); staub(s, a, s.X, 210, 14); },
  back(c, s, a) {
    const t = s.t, X = s.X, da = back(t / 0.3), weg = aus(s, 0.2), heiss = smooth((t - 0.36) / 0.34), sch = smooth((t - 0.36) / 0.08) * (1 - smooth((t - AUF + 0.03) / 0.03)), auf = back((t - AUF) / 0.16), offen = t > AUF;
    einmal(s, "auf", AUF, () => { a.shake(12); staub(s, a, X, 160, 14, "rgba(255,255,255,.75)"); });
    const z = Math.sin(t * 60) * sch;
    feld(c, s, () => {
      c.fillStyle = "rgba(0,0,20,.28)"; c.beginPath(); c.ellipse(X, 3, 215 * da * weg, 13, 0, 0, TAU); c.fill();
      at(c, X + z * 5, -Math.abs(Math.sin(t * 21)) * 12 * sch, z * 0.018, weg * (1 + sch * 0.03), () => {
        blit(c, layer("wm3-korpus", -205, -320, 205, 6, k => {
          for (const x of [-150, 150]) shape(k, box(x - 26, -18, 52, 20, 7), "#3a2f63", INK, 5);
          shape(k, box(-190, -312, 380, 300, 34), "#8e6bff", INK, 7); inside(k, box(-186, -308, 372, 292, 30), () => { k.fillStyle = "#6a47d8"; k.fillRect(-190, -36, 380, 30); k.fillRect(154, -312, 40, 310); k.fillStyle = "#b9a2ff"; k.fillRect(-190, -304, 380, 9); });
        }));
        // Thermometer an der Seite: läuft voll, wird rot und platzt fast
        const g = 1 + 0.12 * heiss * (offen ? 0 : 1) * Math.abs(Math.sin(t * 9));
        at(c, 152, -44, 0, g, () => { shape(c, box(-11, -132, 22, 132, 11), "#fff", INK, 5); shape(c, ell(0, 0, 19), heiss > 0.5 ? "#ff3524" : "#ffb01f", INK, 5); c.fillStyle = heiss > 0.5 ? "#ff3524" : "#ffb01f"; c.fillRect(-5.5, -10 - 112 * mix(0.15, 1, heiss), 11, 112 * mix(0.15, 1, heiss)); c.beginPath(); for (const y of [-100, -76, -52]) { c.moveTo(11, y); c.lineTo(20, y); } strich(c, 4, INK); });
        // Bullauge
        at(c, -20, CY, 0, 1, () => {
          c.beginPath(); c.arc(0, 0, R + 9, 0, TAU); strich(c, 32, INK); strich(c, 22, "#fff");
          const drin = t > 0.35 && !offen; trommel(c, s, R, (t - 0.3) * 15, { kopf: drin ? 60 : 0, wasser: drin ? 1 : 0 });
          if (offen) inside(c, ell(0, 0, R), () => { glow(c, 0, 30, 130, "255,240,190", 0.95 * auf); });
          if (!offen) tuer(c, R, t < 0.3 ? 1 : 1 - smooth((t - 0.31) / 0.07), "#fff"); else tuer(c, R, 0.55 + 0.45 * auf, "#fff");
        });
        // Augen: kreisen beim Schleudern, danach schielen sie nach unten; verlegene Schweißperle
        for (const f of [-1, 1]) {
          const x = -20 + f * 31, y = -272, dx = offen ? -f * 7 : sch > 0.3 ? Math.cos(t * 22 + f) * 9 : 6, dy = offen ? 13 : sch > 0.3 ? Math.sin(t * 22 + f) * 10 : 2;
          shape(c, ell(x, y, 27, 29), "#fff", INK, 5); shape(c, ell(x + dx, y + dy, 12), INK, null); shape(c, ell(x + dx + 4, y + dy - 5, 4), "#fff", null);
          if (offen) { c.beginPath(); c.moveTo(x - 20, y - 32 + (f > 0 ? -4 : 4) - f * 0); c.lineTo(x + 20, y - 32 + (f > 0 ? 6 : -6)); strich(c, 8, INK); }
        }
        if (offen) { const q = eo((t - 0.95) / 0.3); if (q > 0) at(c, 66, -290 + q * 26, 0, 1, () => shape(c, u => { u.moveTo(0, -20); u.quadraticCurveTo(16, 4, 0, 9); u.quadraticCurveTo(-16, 4, 0, -20); }, "#8fe3ff", INK, 4)); }
      }, da * weg * (1 - sch * 0.02));
      // Eingesaugt
      const e = clamp((t - 0.2) / 0.15, 0, 1); if (e > 0 && e < 1 && !a.calm) at(c, mix(s.von, X - 20, e * e), mix(-60, CY, e), -e * 5, 1, () => drawHead(c, s.gegner, 0, 0, 60, { dir: -1, mood: "sad", look: 0, t }));
      if (!offen) return;
      // Der Eingelaufene: hüpft aus dem Dampf auf den Rand
      const k = back((t - AUF - 0.12) / 0.18), hop = Math.sin(clamp((t - AUF - 0.12) / 0.2, 0, 1) * Math.PI) * 40, bx = X - 20, by = CY + R + 8, kx = bx - 34;
      if (k > 0.02) at(c, mix(bx, kx, weg), by * weg - hop, 0, k * weg, () => {
        for (const f of [-1, 1]) at(c, f * 15 - 3, 0, 0, 0.62, () => schuh(c, s.i ? COL.p1 : COL.p2));
        drawHead(c, s.gegner, 0, -50, 38, { dir: 1, mood: "sad", look: -1.2, t });
      });
      // Seine Socke daneben: normal groß, also doppelt so groß wie er
      const so = back((t - AUF - 0.22) / 0.2); if (so > 0.02) at(c, bx + 42 * weg, (by - 72) * weg, 0.1, 1.3 * so * weg, () => socke(c, "#ffe14d", "#ff5a4f"));
      // Dampf quillt oben heraus und verzieht sich
      const d = clamp((t - AUF) / 0.36, 0, 1); if (d < 1 && !a.calm) { const l = []; for (let i = 0; i < 9; i++) { const u = i / 9 * TAU, r = 66 * (1 - d) ** 0.8 * (i % 2 ? 1 : 0.75); if (r > 2) l.push([bx + Math.cos(u) * (40 + 130 * eo(d)), CY + Math.sin(u) * (30 + 80 * eo(d)) - d * 20, r]); } if (l.length) schaum(c, l, 8); }
      pling(c, X + 152, -190, 36, (t - AUF) / 0.22);
    });
  },
};
