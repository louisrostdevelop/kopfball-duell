// Kuckuck: Ein Ei wackelt vor dem Tor, zwei Augen lugen durch den Spalt, zwei Hörner stechen durch den Deckel, das Küken
// springt hoch und trägt den Deckel als Hut. Es holt zum Feuerspucken aus, das Maul glüht, und heraus kommt eine Papiertröte.
// Alles steht hinter den Spielern (back) dicht am Tor, die Tröte steigt schräg über ihre Köpfe: Der Torschütze bleibt frei.
// Den Drachen zeichnet sein eigener Kopf (koepfe/drache) in der Haltung pose.
import { ENDE, INK, aus, back, bei, bigText, blit, clamp, drawHead, einmal, ell, eo, feld, frei, glow, inside, layer, lin, mix, poly, rohr, shape, smooth, star, staub, strich, trn } from "../../zeichnen.js";

const R = 92, SCHALE = "#c9f5ea", FLECK = "#2fb5b0", TIEF = "#86d8cc", BUNT = ["#8fe9d4", "#ffe2a8", "#ffb067", "#ff7fa6", "#ffffff"];
const MASS = 0.86, NEIG = -0.36;   // Maß der ganzen Szene, Neigung der Tröte
const HORN = 0.44, RAUS = 0.6, LUFT = 0.82, TROET = 1.08;   // Hörner stechen durch, schlüpft, holt Luft, trötet
const ZACK = [[-107, 4], [-78, -16], [-52, 12], [-22, -14], [8, 14], [38, -12], [64, 12], [88, -10], [107, 4]];
const oben = c => { c.moveTo(-107, 4); c.bezierCurveTo(-105, -62, -58, -140, 0, -140); c.bezierCurveTo(58, -140, 105, -62, 107, 4); for (const [x, y] of [...ZACK].reverse().slice(1)) c.lineTo(x, y); c.closePath(); };
const unten = c => { ZACK.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.bezierCurveTo(107, 66, 62, 102, 0, 102); c.bezierCurveTo(-62, 102, -107, 66, -107, 4); c.closePath(); };
const TUPFEN = [[-52, -58, 18, 24, 0.4], [30, -96, 19, 14, 0.2], [66, -40, 12, 17, -0.3], [-8, -44, 9, 9, 0], [-58, 48, 19, 14, 0.4], [20, 68, 22, 14, -0.1], [74, 36, 11, 16, 0.2]];
const teil = (name, form, hell) => layer("drache-ei-" + name, -125, -158, 125, 120, c => {
  shape(c, form, "#fff", "#fff", 22); shape(c, form, SCHALE, INK, 10);
  inside(c, form, () => { shape(c, ell(34, 24, 128, 130), null, TIEF, 26); for (const [x, y, a, b, w] of TUPFEN) shape(c, ell(x, y, a, b, w), FLECK, null); if (hell) shape(c, ell(-44, -96, 9, 24, 0.62), "#fff", null); });
  shape(c, form, null, INK, 7);
});
const horn = c => { c.moveTo(-17, 10); c.bezierCurveTo(-17, -18, -25, -35, -42, -46); c.bezierCurveTo(-9, -52, 16, -29, 17, 10); c.closePath(); };
const hornBild = () => layer("drache-ei-horn", -56, -64, 40, 26, c => {
  shape(c, horn, "#fff", "#fff", 21); shape(c, horn, lin(c, -46, 10, [[0, "#fff"], [0.4, "#fff0cc"], [1, "#f0b878"]]), INK, 8);
  c.beginPath(); c.moveTo(-24, 8); c.lineTo(-13, 15); c.lineTo(-3, 7); c.lineTo(8, 15); c.lineTo(24, 7); strich(c, 6, INK);
});
const SCHERBE = poly([[-15, 9], [-2, -16], [16, 2], [4, 13]]);
const scherbe = k => layer("drache-ei-scherbe" + k, -26, -28, 28, 26, c => { shape(c, SCHERBE, "#fff", "#fff", 13); shape(c, SCHERBE, k ? SCHALE : FLECK, INK, 5); });
/** Haltung des Drachen zur Zeit t: schlüpft jubelnd, saugt Luft ein, Backen dick, bläst; dann guckt er verdutzt auf die Tröte */
function pose(t) {
  const aus0 = { funke: 0, rauch: 0, traene: 0 };
  if (t < LUFT) return { ...aus0, maul: 0.6, mund: "lachen", augen: "froh", ohr: 0.6, rot: 0.1, hx: -0.02, hy: -0.2 * Math.sin(clamp((t - RAUS) / 0.22, 0, 1) * Math.PI), hw: -0.1 };
  if (t < 0.98) { const k = smooth((t - LUFT) / 0.1); return { ...aus0, maul: 0.45 + 0.4 * k, mund: "gross", augen: "gier", blick: [0.3, -0.3], brau: 0.8, ohr: 0.75, rot: 0.1 + 0.26 * k, hy: -0.06, hw: -0.14 }; }
  if (t < TROET) return { ...aus0, maul: 0, trotz: 1, mund: "schmoll", augen: "boese", brau: 1, ohr: 0.8, rot: 0.3, hy: -0.12, hw: -0.14, dampf: 1 };
  const k = back((t - TROET) / 0.11), roll = Math.max(0.02, k * (0.96 + 0.04 * Math.sin(t * 18)));
  if (t < 1.3) return { ...aus0, maul: 0, trotz: 1, mund: "schmoll", augen: "zu", ohr: 0.5, rot: mix(0.3, -0.04, k), hy: -0.1, hw: 0.04, troete: roll, troeteW: NEIG };
  return { ...aus0, maul: 0, trotz: 1, mund: "schmoll", augen: "gross", blick: [0.75, 0.35], brau: -0.8, ohr: 0.1, rot: -0.04, hy: -0.04, hw: 0, troete: roll, troeteW: NEIG };
}

export default {
  dur: ENDE, still: 1.4, hoch: 365,
  start(s) { s.X = frei(s, [128, 170, 640, 760], 100); },
  back(c, s, a) {
    const t = s.t, da = back(t / 0.14), weg = aus(s, 0.16), auf = smooth((t - 0.24) / 0.1), wackel = t < 0.26 ? Math.sin(t * 44) * 0.13 : 0.025 * Math.sin(t * 13), y0 = -104;
    einmal(s, "stich", HORN, () => a.shake(3));
    einmal(s, "platzt", RAUS, () => { a.shake(8); staub(s, a, s.X, 90, 8); });
    einmal(s, "troet", TROET, () => a.shake(6));
    feld(c, s, () => {
      c.translate(s.X, -12); c.scale(MASS, MASS); shape(c, ell(0, 2, 96 * da * weg, 11), "rgba(0,0,20,.25)", null); c.translate(0, 4 * (1 - weg)); c.scale(da * weg, da * weg);
      // Knall hinter dem Küken, wenn der Deckel aufspringt
      if (t >= RAUS && t < RAUS + 0.2) bei(c, 0, y0 - 40, 0.2, 0.6 + 0.6 * eo((t - RAUS) / 0.14), () => { c.globalAlpha *= clamp((RAUS + 0.2 - t) / 0.08, 0, 1); shape(c, star(0, 0, 128, 178, 11), "#fff8dc", INK, 7); });
      splitter(c, RAUS, t, y0 - 70, 9, 200);
      if (t >= RAUS) kueken(c, t, y0);
      bei(c, 0, y0, t < RAUS ? wackel : 0, 1, () => {
        if (t < RAUS && auf > 0.02) spalt(c, t, auf);
        blit(c, teil("unten", unten, false));
        if (t < RAUS) bei(c, 0, -58 * auf, -0.1 * auf, 1, () => {
          blit(c, teil("oben", oben, true));
          [[-46, -108, -0.2, HORN], [34, -126, 0.42, HORN + 0.06]].forEach(([x, y, w, ab]) => { const k = back((t - ab) / 0.08); if (k > 0.02 && t > ab) bei(c, x, y, w, k, () => blit(c, hornBild())); });
        });
      });
      if (t < RAUS) splitter(c, HORN, t, y0 - 172, 5, 60);
      if (t < 0.24) for (const q of [-1, 1]) for (const d of [0, 20]) { c.beginPath(); c.arc(q * (96 + d), y0 - 20, 40, q > 0 ? -0.6 : Math.PI - 0.6, q > 0 ? 0.6 : Math.PI + 0.6); strich(c, 12, INK); c.beginPath(); c.arc(q * (96 + d), y0 - 20, 40, q > 0 ? -0.6 : Math.PI - 0.6, q > 0 ? 0.6 : Math.PI + 0.6); strich(c, 5, "#fff"); }
      if (t >= TROET) tusch(c, s, t, y0, a.calm);
    });
  },
};
/** Dunkler Spalt, zwei Augen gucken nach links und rechts, dann nach oben zu den Hörnern */
function spalt(c, t, auf) {
  shape(c, poly([[-100, 10], [-96, -72 * auf], [96, -72 * auf], [100, 10]]), "#4a0f35", INK, 8);
  const zu = t > 0.37 && t < 0.405, hin = t > HORN ? 0 : Math.sin((t - 0.26) * 26) * 11, hoch = t > HORN ? -9 : 2;
  for (const x of [-34, 36]) {
    if (zu) { c.beginPath(); c.moveTo(x - 20, -26 * auf); c.lineTo(x + 20, -26 * auf); strich(c, 7, "#fff"); continue; }
    shape(c, ell(x, -28 * auf, 28, 31 * auf), "#fff", INK, 7); shape(c, ell(x + hin, (-28 + hoch) * auf, 15, 18 * auf), INK, null); shape(c, ell(x + hin - 5, (-35 + hoch) * auf, 5.5, 6 * auf), "#fff", null);
  }
}
/** Der Drache in der unteren Eihälfte; beim Ausholen zieht er Luftstreifen ein und das Maul glüht */
function kueken(c, t, y0) {
  const h = Math.sin(clamp((t - RAUS) / 0.24, 0, 1) * Math.PI), y = y0 - 56 - 48 * h, luft = clamp((t - LUFT) / 0.06, 0, 1) * clamp((TROET - t) / 0.03, 0, 1), P = pose(t), auf = 30 * smooth((t - LUFT) / 0.07) * (1 - smooth((t - 0.98) / 0.05)), X = t > LUFT && t < TROET ? -10 * luft : 0;
  drawHead(c, "drache", X, y - auf, R, { dir: 1, mood: "happy", t, pose: P });
  if (luft <= 0) return;
  const mx = X + 82, my = y + 14 - auf, k = clamp((t - LUFT) / 0.14, 0, 1);
  c.save(); c.globalCompositeOperation = "lighter"; glow(c, mx, my, 70 + 65 * k, "255,130,30", 0.85 * luft * (0.4 + 0.6 * k)); c.restore();
  if (t < 0.98) for (let i = 0; i < 5; i++) { const w = -0.62 + i * 0.31, q = ((t - LUFT) * 5 + i * 0.37) % 1, d = 230 - 150 * q; bei(c, mx, my, w, 1, () => shape(c, poly([[d, 0], [d + 70 * (1 - q) + 24, -8], [d + 70 * (1 - q) + 24, 8]]), "#fff", INK, 4)); }
}
/** Eierschalen-Splitter ab der Zeit t0 um (0, y), n Stück, weit = wie weit */
function splitter(c, t0, t, y, n, weit) {
  const q = (t - t0) / 0.27; if (q <= 0 || q >= 1) return;
  const e = eo(q), a0 = c.globalAlpha; c.globalAlpha = a0 * Math.min(1, (1 - q) * 4);
  for (let i = 0; i < n; i++) { const w = -Math.PI * (0.06 + 0.88 * i / (n - 1)), d = 40 + weit * e; bei(c, Math.cos(w) * d * 1.1, y + Math.sin(w) * d * 0.8 + 130 * q * q, i * 1.7 + q * 5, n > 5 ? 1.25 : 0.8, () => blit(c, scherbe(i % 2))); }
  c.globalAlpha = a0;
}
/** Statt Feuer: Konfetti aus der Tröte, Schallbögen und das Wort darüber (steht auch gespiegelt richtig herum) */
function tusch(c, s, t, y0, ruhig) {
  const q = t - TROET, x = 330, y = y0 - 106, a0 = c.globalAlpha;
  const f = q - 0.05;   // sobald die Tröte ausgerollt ist
  if (f > 0) for (let i = 0; i < 18; i++) {
    const w = -1.4 + (i % 11) * 0.16, v = 120 + (i * 137 % 190), z = 0.16 + 0.84 * eo(f / 0.4), X = x + 10 + Math.cos(w) * v * z, Y = y + Math.sin(w) * v * z + 300 * f * f; if (Y > 0) continue;
    c.globalAlpha = a0 * clamp(f / 0.03, 0, 1); bei(c, X, Y, i + q * 7, 1, () => { c.fillStyle = INK; c.fillRect(-12, -8, 24, 16); c.fillStyle = BUNT[i % BUNT.length]; c.fillRect(-9, -5, 18, 10); }, Math.max(0.35, Math.abs(Math.cos(i + q * 9))));
  }
  for (const d of [0, 1]) { const k = ruhig ? 1 : clamp((q - 0.09 - d * 0.05) / 0.08, 0, 1); if (k <= 0) continue; c.globalAlpha = a0; const r = 26 + d * 24 + 6 * k, bog = g => { g.arc(x + 12, y, r, NEIG - 0.75, NEIG + 0.75); }; rohr(c, bog, 8 * k, d ? "#ffe2a8" : "#8fe9d4"); }
  c.globalAlpha = a0; bei(c, 212, y - 46, 0, 1, () => { c.scale(s.dir, 1); bigText(c, trn("goalfx.drache-meister.troet"), 0, 0, 80, "#8fe9d4", (NEIG + 0.04) * s.dir, back((q - 0.02) / 0.12)); });
}
