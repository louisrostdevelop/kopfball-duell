// Stimmungen im Stadion. regen: Ein Meer aus Schirmen in Teamfarben hüpft beim Tor.
// lichtermeer: Stromausfall, und alle halten ihr Handy hoch.
import { blit, box, feldX, FT, glow, layer, lin, rng, shade, TAU, TEAM_RGB, TEAMFARBE, wetterEnte, wetterGlanz, wetterHell, wetterHopser, wetterJubel, wetterMitte, wetterOrt, wetterPfuetze, wetterRegen, wetterRinge, wetterSchein, wetterSchirm, wetterSpiegelung } from "../../zeichnen.js";

const MASTEN = [-690, -400, 400, 690];               // Flutlichter unter dem Dach
/** Frei bleiben: Anzeigetafel und die vier Schwenkfahnen */
const frei = (x, y) => { const d = (x - wetterMitte()) / feldX(1); return (Math.abs(d) < 205 && y < 190) || (y < 226 && [[-712, -578], [-364, -234], [234, 364], [578, 712]].some(([a, e]) => d > a - 20 && d < e + 20)); };

// ---------- Regen ----------
const SCHIRME = [[122, 0.46, -0.44], [152, 0.58, -0.32], [190, 0.76, -0.18], [234, 0.94, -0.04]];   // Höhe, Größe, Helligkeit
function schirme(c, s, t) {
  for (const i of [0, 1]) for (const k of [0, 1]) {
    const x0 = i ? wetterMitte() : s.x0, x1 = i ? s.x1 : wetterMitte(), tor = i === s.goalI ? wetterHopser(s, k * 1.6, 20) : 0;
    const l = layer(`wetter-schirme${i}${k}`, x0 - 50, 70, x1 + 50, 290, b => {
      SCHIRME.forEach(([y, q, f], j) => { const r = rng(31 + i * 7 + j * 1013); let n = 0; for (let x = x0 - 20 - r(0, 90) * q; x < x1 + 20; x += r(92, 170) * q) { const wer = r(), neig = r(-0.14, 0.14), Y = y + r(-6, 8); if ((n++ + j) % 2 !== k || frei(x, Y)) continue; wetterSchirm(b, x, Y, q, shade(wer < 0.7 ? TEAMFARBE[i] : wer < 0.85 ? "#ffd23f" : "#dfe6fb", f), neig, wer < 0.24); } });
    });
    blit(c, l, 0, -tor - (s.calm ? 0 : Math.sin(t * 2 + k * 2 + i) * 1.8));
  }
}
/** Was sich in den Pfützen spiegelt, steht auf dem Kopf: Schirme einer Seite oder ein Flutlicht */
const spiegelschirme = i => (b, h) => { b.globalAlpha = 0.6; b.scale(1, -1); for (const [u, v, q, zier] of [[-62, 0.75, 0.62], [4, 0.35, 0.85, true], [70, 0.8, 0.66]]) wetterSchirm(b, u, v * h - 6, q, TEAMFARBE[i], u * 0.002, zier); };
const spiegellicht = (b, h) => { const r = rng(5); wetterHell(b, () => { glow(b, 0, 0, 90, "215,232,255", 0.5, h / 70); for (let k = 0; k < 9; k++) { const v = (k / 8 - 0.5) * 1.8; b.fillStyle = `rgba(240,248,255,${0.55 - Math.abs(v) * 0.4})`; b.beginPath(); b.ellipse(r(-9, 9), v * h, 44 * r(0.6, 1), 2.4, 0, 0, TAU); b.fill(); } }); };
/** [x ab Mitte, y, halbe Breite, Spiegelbild]; in der ersten schwimmt die Ente */
const PFUETZEN = [[-450, 408, 140, spiegelschirme(0)], [-160, 384, 78, spiegellicht], [300, 400, 118, spiegelschirme(1)], [-655, 512, 92, spiegellicht], [610, 470, 116, spiegellicht]];
// ---------- Lichtermeer ----------
const LAMPE = ["255,206,140", "150,216,255"];
/** Eine Reihe Handys: y, Abstand, Größe; vorn wenige große in Teamfarbe, hinten viele feine */
const HANDYS = [[-52, 40, 0.36], [-22, 44, 0.42], [12, 48, 0.5], [128, 62, 0.8], [168, 82, 1.2], [226, 104, 1.75]];
function handys(c, s, t) {
  const n = 14, w = (s.x1 - s.x0) / n, fest = wetterJubel(s);
  for (let k = 0; k < n; k++) {
    const x0 = s.x0 + k * w, i = x0 + w / 2 < wetterMitte() ? 0 : 1, mal = (hinten, vorn) => b => HANDYS.forEach(([y, d, q], j) => {
      const rgb = q > 1 ? vorn : hinten;
      const r = rng(700 + j * 40 + k); for (let x = Math.ceil((x0 - (j % 2) * d / 2) / d) * d + (j % 2) * d / 2; x < x0 + w; x += d) {
        const X = x + r(-7, 7) * q, Y = y + r(-6, 6) * q, a = r(-0.25, 0.25); if (frei(X, Y) && y > 100) continue;
        glow(b, X, Y, 27 * q, rgb, 0.9); b.save(); b.translate(X, Y); b.rotate(a);
        if (q > 0.6) { b.strokeStyle = "rgba(16,24,66,.9)"; b.lineWidth = 6 * q; b.beginPath(); b.moveTo(0, 6 * q); b.lineTo(3 * q, 26 * q); b.stroke(); }
        b.fillStyle = `rgba(${rgb},1)`; b.beginPath(); box(-4.4 * q, -7 * q, 8.8 * q, 14 * q, 2 * q)(b); b.fill(); b.fillStyle = "rgba(255,255,255,.92)"; b.beginPath(); b.arc(0, -2 * q, 3 * q, 0, TAU); b.fill(); b.restore();
      }
    });
    // Die Welle läuft einmal rundum; beim Tor leuchtet die Seite des Schützen in seiner Farbe
    const welle = s.calm ? 0.75 : 0.42 + 0.58 * Math.max(0, Math.sin(t * 1.1 - k * 0.8)) ** 1.5, an = fest && i === s.goalI ? fest : 0;
    c.globalAlpha = welle * (1 - an); blit(c, layer("wetter-handy" + k, x0 - 28, -90, x0 + w + 28, 290, mal(LAMPE[i], TEAM_RGB[i])));
    if (an) { c.globalAlpha = an * (s.calm ? 1 : 0.7 + 0.3 * Math.sin(s.goalT * 7 - k)); blit(c, layer("wetter-handyt" + k, x0 - 28, -90, x0 + w + 28, 290, mal(TEAM_RGB[i], TEAM_RGB[i]))); }
    c.globalAlpha = 1;
  }
}
/** Verfolger vom Dach mit weichen Rändern und Lichtfleck auf dem Rasen; bleibt neben der Anzeigetafel */
function verfolger(c, s, t) {
  wetterHell(c, () => { for (const d of [-1, 1]) {
    const x = wetterOrt(d * 400), y = -92, z = wetterOrt(d * 350 + Math.sin(t * 0.4 + d) * 100), h = 560;
    const kegel = layer("wetter-kegel", -105, 0, 105, h, b => { for (let k = 0; k < 10; k++) { const q = (k + 1) / 10; b.fillStyle = lin(b, 0, h, [[0, "rgba(220,234,255,.034)"], [0.25, "rgba(212,230,255,.034)"], [0.6, "rgba(205,226,255,.024)"], [1, "rgba(200,225,255,0)"]]); b.beginPath(); b.moveTo(-40 * q, 0); b.lineTo(40 * q, 0); b.lineTo(105 * q, h); b.lineTo(-105 * q, h); b.fill(); } }, 0.5);
    c.save(); c.translate(x, y); c.rotate(-Math.atan2(z - x, h)); blit(c, kegel); c.restore();
    wetterSchein(c, x, y - 20, 120, "235,244,255", 0.8, 0.7); wetterSchein(c, z, 556, 250, "214,234,255", 0.34, 0.24);
  } });
}

export default {
  regen: {
    karte: { ton: ["#6a7fc6", "#8fa4de", "#8fb0b4"], feld: ["215,235,255", 0.55], lampen: [[0, 84, 270, "255,255,255", 1, 0.62], [-90, 100, 170, "255,255,255", 0.7, 0.9], [90, 100, 170, "255,255,255", 0.7, 0.9], ...MASTEN.map(x => [x, -120, 230, "210,225,255", 0.5]), [-560, 200, 420, "255,235,215", 0.22, 0.4], [560, 200, 420, "215,240,255", 0.22, 0.4]] },
    // Nasser Rasen: Flutlichter, Tafel und Teamfarben spiegeln sich, in den Senken stehen Pfützen
    boden(b, R) {
      b.fillStyle = lin(b, FT, FT + 60, [[0, "rgba(24,44,120,.6)"], [1, "rgba(24,44,120,0)"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, 60);
      wetterGlanz(b, R, [[-690, 80, "205,225,255", 0.22], [690, 80, "205,225,255", 0.22]]);
      [[-690, 78, "225,238,255", 0.34], [-545, 40, "255,150,80", 0.26], [-400, 84, "225,238,255", 0.34], [-250, 38, "255,150,80", 0.24], [0, 60, "190,215,255", 0.24], [250, 38, "90,215,250", 0.24], [400, 84, "225,238,255", 0.34], [545, 40, "90,215,250", 0.26], [690, 78, "225,238,255", 0.34]].forEach(([x, w, rgb, a], i) => wetterSpiegelung(b, wetterOrt(x), FT + 6, FT + 290, w, rgb, a, 40 + i));
      for (const [x, y, w, bild] of PFUETZEN) wetterPfuetze(b, wetterOrt(x), y, w, ["#78a8e4", "#2f66a8"], [], y, bild);
    },
    mal(c, s, t) {
      schirme(c, s, t);
      wetterRegen(c, s, t, { n: 130, a: 0.5, bis: FT + 20, q: 0.85 }); wetterRegen(c, s, t + 5.1, { n: 56, rgb: "232,242,255", a: 0.72, bis: FT + 70, q: 1.6 }); wetterRinge(c, s, t, 26, "235,246,255", 0.75);
      // Die Ente im Regenhut paddelt in ihrer Pfütze und schimpft beim Tor
      const [px, py] = PFUETZEN[0], w = t * 0.25, x = wetterOrt(px + Math.sin(w) * 62), y = py + 8;
      c.strokeStyle = "rgba(235,246,255,.75)"; c.lineWidth = 2.5; for (const q of [1, 1.4]) { c.beginPath(); c.ellipse(x, y - 4, 38 * q, 9 * q, 0, 0.1, Math.PI - 0.1); c.stroke(); }
      wetterEnte(c, x, y - wetterHopser(s, 0, 16) + (s.calm ? 0 : Math.sin(t * 2) * 1.5), 0.92, Math.cos(w) > 0 ? 1 : -1, { schwimmt: true, hut: "#3f7fe0", schrei: s.goalT < 3 });
    },
  },
  lichtermeer: {
    karte: { ton: ["#2c387e", "#44549c", "#4f7f8e"], feld: ["200,232,255", 0.95], lampen: [[0, 80, 290, "255,255,255", 1, 0.8], [-520, 190, 520, "255,205,150", 0.42, 0.42], [520, 190, 520, "150,215,255", 0.42, 0.42]] },
    mal(c, s, t) { handys(c, s, t); if (s.hi) verfolger(c, s, t); },
  },
};
