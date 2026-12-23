// Eimerpokal: Herr Tropf hüpft aus dem Tor, sein Eimer schießt in die Luft, wird im Flug zu Gold und landet als Pokal auf
// seiner Glatze. Der Kleine plumpst hinein, schaut durchs Loch und taucht jubelnd wieder auf
import { ENDE, INK, TAU, aus, back, bei, blit, clamp, drawHead, einmal, ell, feld, frei, inside, layer, lin, mix, rand, shape, smooth, star, starPath, staub, strich, welt } from "../../zeichnen.js";

const L = 5, PI = Math.PI, DA = 0.2, LOS = 0.27, LAND = 0.68, REIN = 0.88, RAUS = 0.99;   // Ankunft, Plopp, Landung, hinein, heraus
const R = 56, BODEN = -14, KOPF = BODEN - R * 1.12, Q = 0.76;   // Kopf: Radius, Schneehaufen, Mitte; Maß des Pokals
const FARBEN = { blau: ["#2f6fe0", "#1c479f", "#77a8ff", "#ffffff", "#c4d9f2"], gold: ["#ffc93a", "#e08d0c", "#fff0a8", "#ffe27a", "#f0a91c"] };

/** Eimer mit der Öffnung nach oben, Fuß in der Mitte unten bei 0, 0; 150 breit, 132 hoch */
function eimer(c, art) {
  const [voll, dunkel, hell, kante, band] = FARBEN[art];
  const leib = u => { u.moveTo(-66, -120); u.lineTo(-46, -6); u.quadraticCurveTo(0, 8, 46, -6); u.lineTo(66, -120); u.closePath(); };
  shape(c, ell(0, -120, 72, 15), "#10193f", INK, L);
  shape(c, leib, voll, INK, L);
  inside(c, leib, () => {
    c.fillStyle = dunkel; c.beginPath(); c.moveTo(34, -130); c.lineTo(24, 10); c.lineTo(80, 10); c.lineTo(80, -130); c.fill();
    c.beginPath(); c.moveTo(-50, -104); c.lineTo(-36, -18); strich(c, 11, hell); c.beginPath(); c.moveTo(-36, -100); c.lineTo(-33, -80); strich(c, 7, "#fff");
    for (const y of [-26, -88]) { c.beginPath(); c.moveTo(-70, y - 6); c.quadraticCurveTo(0, y + 10, 70, y - 6); strich(c, 4, dunkel); }
    if (art === "blau") for (const [x, y, r] of [[-20, -30, 3], [14, -98, 3], [-42, -56, 3.5], [38, -40, 3], [-12, -74, 2.5]]) { c.fillStyle = "#eaf2ff"; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  });
  shape(c, star(4, -58, 21, 32, 8, 0.2), hell, INK, 3.5); shape(c, star(4, -58, 16, 25, 8, 0.2), "#10193f", null);
  shape(c, u => { u.moveTo(-74, -122); u.quadraticCurveTo(0, -98, 74, -122); u.lineTo(72, -106); u.quadraticCurveTo(0, -80, -72, -106); u.closePath(); }, kante, INK, L);
  inside(c, u => { u.moveTo(-72, -114); u.quadraticCurveTo(0, -90, 72, -114); u.lineTo(72, -106); u.quadraticCurveTo(0, -80, -72, -106); u.closePath(); }, () => { c.fillStyle = band; c.fillRect(-80, -130, 160, 60); });
}
const bild = art => layer(`schneemeister-${art}`, -90, -150, 90, 20, q => eimer(q, art));
/** Der Kleine, Mitte 0, 0, Radius 40; froh oder erschrocken, arm 0 unten bis 1 hoch */
function kleiner(c, froh, arm) {
  for (const s of [-1, 1]) for (const [w, col] of [[14, INK], [6, "#b06b3a"]]) { const ex = s * 72, ey = mix(24, -42, arm); c.beginPath(); c.moveTo(s * 32, 4); c.lineTo(ex, ey); c.moveTo(s * 56, mix(18, -24, arm)); c.lineTo(s * 78, mix(10, -14, arm)); strich(c, w, col); }
  blit(c, layer(`schneemeister-kleiner${froh ? 1 : 0}`, -48, -80, 60, 46, q => {
    q.beginPath(); q.moveTo(0, -36); q.quadraticCurveTo(0, -50, 6, -58); strich(q, 12, INK); strich(q, 5, "#b06b3a"); shape(q, ell(18, -61, 14, 8, -0.45), "#5fcf5a", INK, 4);
    shape(q, ell(0, 0, 40), "#f7fbff", INK, L); inside(q, ell(0, 0, 38), () => { q.fillStyle = "#c4d9f2"; q.beginPath(); q.rect(-60, -60, 120, 120); q.arc(-9, -11, 45, 0, TAU); q.fill("evenodd"); });
    for (const s of [-1, 1]) { const x = 5 + s * 16; if (froh) { q.beginPath(); q.arc(x, -4, 8, PI * 1.05, PI * 1.95); strich(q, 5, INK); } else { shape(q, ell(x, -9, 11, 13), "#fff", INK, 3.5); q.fillStyle = INK; q.beginPath(); q.arc(x + 1, -5, 5, 0, TAU); q.fill(); } }
    if (froh) shape(q, u => { u.arc(5, 12, 16, 0.06 * PI, 0.94 * PI); u.closePath(); }, "#17306e", INK, 3.5); else shape(q, ell(5, 23, 7, 9), "#17306e", INK, 3.5);
    shape(q, u => { u.moveTo(3, -2); u.lineTo(44, 6); u.lineTo(3, 12); u.closePath(); }, "#ff8a1f", INK, 4);
  }));
}
/** Henkel des Pokals wachsen aus dem Blech */
function ohren(c, k) { if (k < 0.03) return; for (const s of [-1, 1]) bei(c, s * 60, -84, 0, k, () => { for (const [w, col] of [[24, INK], [13, "#ffc93a"], [4, "#fff0a8"]]) { c.beginPath(); c.moveTo(0, -20); c.bezierCurveTo(s * 50, -34, s * 46, 40, s * -8, 34); strich(c, w, col); } }); }

/** Schneehaufen, auf dem er steht */
const haufen = c => shape(c, q => { q.moveTo(-84, 0); q.bezierCurveTo(-88, -22, -58, -24, -50, -18); q.bezierCurveTo(-34, -36, 34, -36, 48, -18); q.bezierCurveTo(60, -26, 90, -20, 84, 0); q.quadraticCurveTo(0, 9, -84, 0); q.closePath(); }, lin(c, -30, 6, [[0, "#ffffff"], [0.5, "#f2f8ff"], [1, "#b5cff0"]]), INK, L);
const buckel = (t, t0, d) => Math.sin(clamp((t - t0) / d, 0, 1) * PI);

export default {
  dur: ENDE, still: 1.3, hoch: 330,
  start(s) { s.X = frei(s, [300, 210, 160, 125, 400, 490, 600], 175); },
  back(c, s, a) {
    const k = smooth((s.t - RAUS) / 0.2) * aus(s, 0.16); if (k <= 0) return;
    feld(c, s, () => {   // ruhige Strahlen hinter dem Pokal
      c.translate(s.X, -190); c.scale(k, k); const w = a.calm ? 0.1 : s.t * 0.35;
      for (let i = 0; i < 12; i++) { const q = i / 12 * TAU + w; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, i % 2 ? 165 : 195, q - 0.13, q + 0.13); c.closePath(); c.fillStyle = i % 2 ? "rgba(255,255,255,.5)" : "rgba(255,225,77,.62)"; c.fill(); }
    });
  },
  front(c, s, a) {
    const t = s.t, X = s.X, weg = aus(s, 0.16), da = t >= LAND, los = t >= LOS;
    einmal(s, "an", DA, () => staub(s, a, X, 80, 10, "rgba(255,255,255,.9)"));
    einmal(s, "tritt", LAND, () => a.shake(8));
    einmal(s, "platsch", REIN, () => { for (let i = 0; i < a.n(16); i++) { const p = welt(s, X + rand(-34, 34), -240); a.P({ type: "smoke", ...p, vx: rand(-260, 260), vy: rand(-380, -120), life: rand(0.35, 0.6), size: rand(6, 12), col: "rgba(255,255,255,.95)", g: 900, drag: 1 }); } });
    // Herr Tropf: hüpft herein, geht in die Knie, schnellt hoch, der Pokal staucht ihn
    const u0 = clamp(t / DA, 0, 1), jubel = t > RAUS && !a.calm ? Math.abs(Math.sin((t - RAUS) * 8)) * 7 : 0;
    const x = mix(-30, X, u0), hopp = 300 * u0 * (1 - u0) + buckel(t, LOS, 0.16) * 12 + jubel;
    const druck = buckel(t, DA, LOS - DA + 0.03) * 0.24 - buckel(t, LOS + 0.02, 0.14) * 0.12 + buckel(t, LAND, 0.15) * 0.22 + buckel(t, REIN, 0.12) * 0.09;
    const auf = BODEN - R * 2.02 * (1 - druck) - hopp;   // Scheitel: hier steht der Pokal
    // Eimer: Wurf vom Kopf und zurück; v = 0 Plopp, 1 Landung
    const v = clamp((t - LOS) / (LAND - LOS), 0, 1), fuss = da ? back((t - LAND - 0.03) / 0.15) : 0, gold = smooth((v - 0.4) / 0.16);
    const ey = da ? auf + 5 - 21 * clamp(fuss, 0, 1.1) : mix(-78, auf + 5, v) - 4 * 122 * v * (1 - v), dreh = da ? 0 : (1 - v) ** 1.15 * -TAU * 2.5, d = da ? buckel(t, LAND, 0.14) * 0.16 + buckel(t, REIN, 0.13) * 0.14 : 0;
    const f = clamp((t - LOS) / (REIN - LOS), 0, 1), raus = back((t - RAUS) / 0.18), rand1 = ey - 119 * Q * (1 - d);
    if (weg <= 0) return;
    feld(c, s, () => {
      c.translate(X, 0); c.scale(weg, weg); c.translate(-X, 0);
      c.fillStyle = "rgba(0,0,20,.25)"; c.beginPath(); c.ellipse(x, 3, 88, 11, 0, 0, TAU); c.fill();
      if (t > DA - 0.02) bei(c, X, 0, 0, back((t - DA + 0.02) / 0.12), () => haufen(c));
      if (t < DA) for (let k = 1; k < 6; k++) { const w = u0 - k * 0.12; if (w < 0) break; shape(c, ell(mix(-30, X, w), -300 * w * (1 - w) - 50, 17 - k * 2.4), "#fff", INK, 3.5); }   // Schneespur des Sprungs
      if (t > RAUS) for (let i = 0; i < 8; i++) {   // Sterne und Schneebälle ringsum, über dem Kleinen bleibt Platz
        const q = -PI * (0.02 + i / 7 * 0.96), e = 1 - (1 - clamp((t - RAUS) / 0.25, 0, 1)) ** 3, r0 = 158 + (i % 2) * 24, px = X + Math.cos(q) * r0 * e, py = -170 + Math.sin(q) * r0 * 0.8 * e + (a.calm ? 0 : Math.sin(t * 3 + i) * 5), r = 15 * e;
        if (r < 4 || i === 3 || i === 4) continue; if (i % 2) shape(c, ell(px, py, r * 0.62), "#fff", INK, 4); else { starPath(c, px, py, r * 1.35, i, 5, 0.48); strich(c, 7, INK); c.fillStyle = "#ffe14d"; c.fill(); }
      }
      const m = los ? (t < REIN ? "" : "happy") : "angry";
      bei(c, x, BODEN - hopp, t < DA ? -0.25 * (1 - u0) : 0, 1 + druck * 0.7, () => drawHead(c, "schneemann", 0, KOPF - BODEN, R, { dir: 1, mood: m, look: los && t < REIN + 0.05 ? -1.45 : 0, t: 1.3 + t, szene: true, kahl: los }), 1 - druck);
      if (los) {
        // Plopp beim Abheben
        const p = clamp((t - LOS) / 0.16, 0, 1); if (p < 1) { c.globalAlpha *= 1 - p ** 3; for (const w of [-1, 1]) for (const q of [0.25, 0.75]) { const i = -PI / 2 + w * q * 1.3, r0 = 66 + 34 * p; c.beginPath(); c.moveTo(X + Math.cos(i) * r0, -92 + Math.sin(i) * r0); c.lineTo(X + Math.cos(i) * (r0 + 26), -92 + Math.sin(i) * (r0 + 26)); strich(c, 13, INK); strich(c, 6, "#fff"); } c.globalAlpha /= 1 - p ** 3; }
        // Schneebälle markieren den Wurf, dann Pokal: Innenseite, der Kleine, Henkel, Blech davor
        if (!da) for (let k = 1; k < 5; k++) { const w = v - k * 0.07; const yb = mix(-78, auf, w) - 488 * w * (1 - w) - 40; if (w < 0 || yb > auf - 16) break; shape(c, ell(X, yb, 14 - k * 2.2), "#fff", INK, 3.5); }
        const an = fn => bei(c, X, ey, da && !a.calm ? Math.sin((t - LAND) * 22) * 0.07 * (1 - smooth((t - LAND) / 0.4)) : 0, Q * (1 + d * 0.6), fn, Q * (1 - d));
        if (da) an(() => shape(c, ell(0, -119, 72, 15), "#8a5206", INK, L));
        if (t < REIN) bei(c, X - Math.sin(f * PI) * 112, mix(-150, rand1 + 10, f) - 4 * 92 * f * (1 - f), Math.sin(t * 20) * 0.12 - 0.3 * Math.sin(f * PI), Q, () => kleiner(c, false, 1));
        if (t >= RAUS) bei(c, X, rand1 + 26 - 56 * raus - (a.calm ? 0 : jubel * 0.8), a.calm ? 0 : Math.sin(t * 9) * 0.09, Q * 1.1, () => kleiner(c, true, a.calm ? 1 : 0.75 + 0.25 * Math.sin(t * 13)));
        an(() => {
          if (fuss > 0.02) bei(c, 0, 28 * clamp(fuss, 0, 1.1), 0, clamp(fuss, 0, 1.1), () => { shape(c, u => { u.moveTo(-18, -34); u.lineTo(18, -34); u.lineTo(24, -14); u.lineTo(-24, -14); u.closePath(); }, "#e08d0c", INK, L); shape(c, u => { u.moveTo(-46, 0); u.lineTo(-38, -17); u.lineTo(38, -17); u.lineTo(46, 0); u.quadraticCurveTo(0, 7, -46, 0); u.closePath(); }, "#1c479f", INK, L); });
          ohren(c, da ? back((t - LAND - 0.04) / 0.16) : 0);
          c.translate(0, -60); c.rotate(dreh); c.translate(0, 60);
          if (gold < 1) blit(c, bild("blau"));
          if (gold > 0) { if (gold < 1) c.globalAlpha *= gold; if (da) { c.save(); c.beginPath(); c.moveTo(-90, -113); c.quadraticCurveTo(0, -92, 90, -113); c.lineTo(90, 30); c.lineTo(-90, 30); c.closePath(); c.clip(); blit(c, bild("gold")); c.restore(); } else blit(c, bild("gold")); if (gold < 1) c.globalAlpha /= gold; }
          if (t >= REIN && t < RAUS) for (const w of [-1, 1]) { shape(c, ell(4 + w * 8.5, -58, 7.5, 9), "#fff", null); shape(c, ell(5 + w * 8.5, -60, 4), INK, null); }   // schaut kurz durchs Loch
          if (t >= REIN) for (const [q, r] of [[-46, 13], [-20, 17], [16, 18], [46, 13]]) shape(c, ell(q, -112, r, r * 0.8), "#fff", INK, 4);
        });
        // Goldblitz im Scheitel
        const g = clamp((v - 0.36) / 0.3, 0, 1); if (g > 0 && g < 1) { c.globalAlpha *= 1 - g ** 3; starPath(c, X, ey - 46, 44 + 50 * g, 0.3 + g, 8, 0.4); strich(c, 7, INK); c.fillStyle = "#fff6c2"; c.fill(); c.globalAlpha /= 1 - g ** 3; }
      }
    });
  },
};
