// Turm-Bremsung: Schütze schiebt den Gegner im Wagen, Vollbremsung, die Ware landet als perfekter Turm samt Ball auf dem Kopf des Gegners
import { INK, at, aus, back, blit, drawBall, drawHead, einmal, eo, feld, mix, rohr, smooth, staub, strich, welt, clamp } from "/skizzen/h.js";
import { WARE, fort, gegenfarbe, handschuh, hopp, merke, schuh, wagenHinten, wagenVorn, ware, zettel } from "/skizzen/einkaufswagen/teile.js";

const X = 540, BR = 0.7;
// Turm von unten nach oben: [Ware, Platz im Korb, Landezeit]
const TURM = [["melone", 62, 0.9], ["kaese", -62, 0.97], ["ball", 80, 1.06]];
const hoehe = n => (n === "ball" ? 50 : WARE[n].h);
export const react = { ekGegner1: fort(0.08), ekSchuetze1: fort(0.14) };
export default {
  dur: 1.6, still: 1.24, hoch: 425, ball: true, react: { opp: "ekGegner1", me: "ekSchuetze1" },
  start(s, a) { merke(s); a.shake(8); staub(s, a, 120, 110, 10); },
  front(c, s, a) {
    const t = s.t, weg = aus(s, 0.16), f = clamp((t - 0.2) / (BR - 0.2), 0, 1), rutsch = eo((t - BR) / 0.16) * 50;
    const x = mix(-150, 130, eo(t / 0.3)) + (X - 180) * f ** 1.5 + rutsch, faehrt = t < BR, da = back(t / 0.22);
    const kipp = t < BR ? -0.05 * Math.sin(f * Math.PI) : 0.34 * Math.sin(clamp((t - BR) / 0.24, 0, 1) * Math.PI) - 0.06 * Math.sin(clamp((t - BR - 0.24) / 0.12, 0, 1) * Math.PI);
    const ruck = faehrt && t > 0.3 ? Math.abs(Math.sin(t * 38)) * 6 : 0, eier = faehrt ? Math.sin(t * 44) : 0;
    einmal(s, "bremse", BR, () => { a.shake(16); staub(s, a, X + 60, 90, 14); });
    einmal(s, "rums", BR + 0.24, () => { a.shake(12); staub(s, a, X - 60, 60, 8); });
    if (!a.calm && faehrt && t > 0.3 && Math.floor(t * 18) !== s.tapp) { s.tapp = Math.floor(t * 18); a.P({ type: "smoke", ...welt(s, x - 200, -8), vx: -s.dir * 80, vy: -40, life: 0.45, size: 15, col: "rgba(255,255,255,.6)", drag: 2 }); }
    const naeh = TURM.reduce((n, w) => n + (t > w[2] ? Math.exp(-(t - w[2]) * 26) : 0), 0), wank = t > 1.06 && !a.calm ? Math.sin((t - 1.06) * 13) * 0.035 : 0;
    feld(c, s, () => {
      c.fillStyle = "rgba(0,0,20,.25)"; c.beginPath(); c.ellipse(x - 30, 3, 190 * weg * da, 11, 0, 0, 7); c.fill();
      // Bremsspur
      if (t > BR) { const l = 190 * eo((t - BR) / 0.12); c.globalAlpha *= weg * 0.75; c.beginPath(); for (const o of [-62, 86]) { c.moveTo(x + o - l, 0); c.lineTo(x + o - 14, 0); } strich(c, 9, INK); c.globalAlpha = s.deck; }
      if (faehrt && t > 0.38 && !a.calm) { c.globalAlpha *= 0.8; c.beginPath(); for (const [o, y, l] of [[-290, -190, 120], [-320, -110, 170], [-270, -48, 110]]) { c.moveTo(x + o, y); c.lineTo(x + o - l * f, y); } strich(c, 6, "#fff"); c.globalAlpha = s.deck; }
      const P = 86, dreh = (px, py) => { const u = px - P, co = Math.cos(kipp), si = Math.sin(kipp); return { x: x + P + u * co - py * si, y: u * si + py * co - ruck }; };
      const imWagen = fn => at(c, x + P, -ruck, kipp, 1, () => { c.translate(-P, 0); c.scale(weg * Math.max(0.01, da), weg * Math.max(0.01, da)); fn(); });
      imWagen(() => wagenHinten(c));
      // Zettel weht hinterher und schwappt beim Bremsen nach vorn über
      { const g = dreh(-120, -150), z = [], lang = 300 * smooth((t - 0.24) / 0.3) * weg, still = smooth((t - BR) / 0.3); if (lang > 12) { for (let k = 0; k <= 8; k++) { const q = k / 8; z.push([g.x - q * lang * (1 - 0.25 * still), g.y + 10 + mix(Math.sin(q * 9 - (a.calm ? 0 : t * 22)) * 26 * q, q * 118 + Math.sin(q * 11) * 14, still) - 10 * q]); } zettel(c, z, 24); } }
      const geg = hopp(s, 1 - s.i, 0.08, 0.26, { ...dreh(-4, -182 + naeh * 9), r: 58 });
      // lose Ware im Korb (bleibt drin)
      if (t > 0.1) imWagen(() => { ware(c, "brot", -72, -140, -0.3); ware(c, "milch", 88, -118, 0.16); });
      at(c, geg.x, geg.y, (geg.da ? kipp * 0.4 : geg.rot), 1, () => drawHead(c, s.gegner, 0, 0, geg.r, { dir: 1, mood: "sad", look: t > 0.85 ? -1.5 : 0, t: s.t }), 1 - naeh * 0.1);
      if (!geg.da) schuh(c, geg.x + 6, geg.y + geg.r + 12, geg.rot, gegenfarbe(s), 0.8);
      else imWagen(() => { schuh(c, 88, -128 - ruck * 0.6, -0.9, gegenfarbe(s), 0.8); });
      imWagen(() => wagenVorn(c, s, x / 17, eier));
      // Turm: hüpft im Korb, fliegt beim Bremsen hoch, landet Stück für Stück
      let oben = geg.y - 58 * (1 - naeh * 0.1) + 7;
      for (const [k, [n, ox, tl]] of TURM.entries()) {
        const h = hoehe(n), zy = oben - h / 2 + 5, zx = geg.x + (k % 2 ? 5 : -4) + (geg.y - zy) * wank * (1 + k * 0.3), sc = weg * back((t - 0.12 - k * 0.03) / 0.16); oben -= h - 6;
        if (sc < 0.02) continue;
        const start = { ...dreh(ox, -142) }, q = clamp((t - BR) / (tl - BR), 0, 1), hup = faehrt && t > 0.32 ? Math.abs(Math.sin(t * 15 + k * 2)) * 34 : 0;
        const wx = mix(start.x, zx, smooth(q)), wy = mix(start.y - hup, zy, q) - Math.sin(q * Math.PI) * (56 - k * 14), rot = q < 1 ? q * 6.283 * (k % 2 ? 1 : -1) : wank * 2;
        const st = t > tl ? Math.exp(-(t - tl) * 20) * 0.25 : 0;
        if (n === "ball") at(c, wx, wy, 0, sc * (1 + st), () => drawBall(c, s.skin, 0, 0, 26, rot), sc * (1 - st)); else ware(c, n, wx, wy, rot, sc * (1 + st), sc * (1 - st));
      }
      // Schütze am Griff: rennt, hebt beim Bremsen ab, jubelt dann
      const gr = dreh(-150, -172), jub = smooth((t - 1.1) / 0.12), hoch = clamp(kipp / 0.34, 0, 1), sch = hopp(s, s.i, 0.14, 0.2, { x: gr.x - 62 - 34 * hoch - jub * 14, y: mix(-92, gr.y - 30, hoch * 0.8) - (faehrt ? Math.abs(Math.sin(t * 24)) * 9 : 0) - jub * Math.abs(Math.sin((t - 1.1) * 14)) * 22, r: 50 });
      const lauf = t * 26, luft = hoch > 0.15;
      if (sch.da) {
        rohr(c, q => { q.moveTo(sch.x + 34, sch.y + 22); q.lineTo(gr.x, gr.y); }, 10, "#fff");
        if (jub > 0.1) { rohr(c, q => { q.moveTo(sch.x - 38, sch.y - 8); q.lineTo(sch.x - 74, sch.y - 62 * jub); }, 10, "#fff"); handschuh(c, sch.x - 76, sch.y - 66 * jub); }
        handschuh(c, gr.x, gr.y);
      }
      for (const o of [0, Math.PI]) { const fx = sch.x + (sch.da && faehrt ? Math.sin(lauf + o) * 36 : (o ? -18 : 20) - hoch * 40), fy = sch.da && faehrt ? -Math.max(0, Math.cos(lauf + o)) * 26 - 3 : luft || !sch.da ? sch.y + sch.r + 14 : Math.min(-3, sch.y + 89); schuh(c, fx, fy, luft ? 0.7 : 0, s.col, 0.85); }
      at(c, sch.x, sch.y, sch.da ? (faehrt ? 0.14 : hoch * 0.6) : sch.rot, 1, () => drawHead(c, s.ch, 0, 0, sch.r, { dir: 1, mood: "happy", look: 0, t: s.t }));
    });
  },
};
