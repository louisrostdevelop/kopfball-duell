// High Five: von außen kommt eine zweite Hand, beide holen aus, klatschen Handfläche an Handfläche und bleiben zusammen
import { INK, TAU, shade } from "/js/ui/render/paint.js";
import { drawHead } from "/js/ui/render/art.js";
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), glatt = u => { u = cl(u); return u * u * (3 - 2 * u); };
const auf = u => { u = cl(u); const q = u - 1; return 1 + 2.7 * q * q * q + 1.7 * q * q; }, huegel = u => Math.sin(cl(u) * Math.PI);
/** weich zwischen Stützpunkten [zeit, wert] */
const bahn = (k, ps) => { if (k <= ps[0][0]) return ps[0][1]; for (let i = 1; i < ps.length; i++) if (k < ps[i][0]) { const [a, x] = ps[i - 1], [b, y] = ps[i]; return x + (y - x) * glatt((k - a) / (b - a)); } return ps[ps.length - 1][1]; };
/** eigener Zeichenraum: verschoben, gedreht, skaliert */
const an = (c, x, y, w, sx, sy, fn) => { c.save(); c.translate(x, y); c.rotate(w); c.scale(sx || 0.01, sy || 0.01); fn(c); c.restore(); };
/** Kopf selbst zeichnen (bei weg: true): Mitte x/y, Größe s */
const kopf = (c, p, x, y, s, w, sx, sy, o) => an(c, x, y, w, s * sx / 46, s * sy / 46, () => drawHead(c, p.ch || "kalle", 0, 0, 46, { dir: p.dir, look: p.dir > 0 ? 0 : Math.PI, ...o }));
/** Finger als Kapsel: Fuß x/y, Länge l, Neigung a, halbe Breite h */
const kapsel = (x, y, l, a, h) => q => { const s = Math.sin(a), k = Math.cos(a); q.moveTo(x - h * k, y - h * s); q.lineTo(x - h * k + s * l, y - h * s - k * l); q.arc(x + s * l, y - k * l, h, Math.PI + a, TAU + a); q.lineTo(x + h * k, y + h * s); q.closePath(); };
/** Arm mit Hand im Profil, links der Berührungslinie x = 0: Handgelenk bei y = 0, Finger nach oben; sp = gespreizt, w = Wackeln je Finger */
function armteile(sp, w) {
  const finger = [0, 1, 2].map(i => [-0.15 - i * 0.19, -0.42, [0.72, 0.72, 0.6][i], -i * (0.16 + 0.24 * sp) - Math.abs(w(i)) * (i ? 0.8 : 0), 0.135]);
  return { finger, hand: [kapsel(-0.42, -0.06, 0.52, -1.1 - 0.25 * sp - w(3), 0.13), ...finger.map(f => kapsel(...f)), q => q.roundRect(-0.64, -0.56, 0.625, 0.68, [0.16, 0.06, 0.2, 0.26])], bund: q => { q.moveTo(-0.72, -0.05); q.lineTo(-0.14, 0.2); q.lineTo(-0.26, 0.44); q.lineTo(-0.84, 0.19); q.closePath(); }, arm: q => { q.moveTo(-0.7, 0.16); q.lineTo(-1.02, 0.66); q.lineTo(-0.62, 0.9); q.lineTo(-0.28, 0.36); q.closePath(); } };
}
const pfad = (c, p, f, l) => { c.beginPath(); for (const q of [p].flat()) q(c); if (l) { c.strokeStyle = f; c.lineWidth = l; c.stroke(); } else { c.fillStyle = f; c.fill(); } };
function maleArm(c, a, [f, bund, arm], rand) {
  if (rand) { pfad(c, [...a.hand, a.bund, a.arm], "#fff", 0.32); return; }
  for (const [p, g] of [[a.arm, arm], [a.hand, f], [a.bund, bund]]) {
    pfad(c, p, INK, 0.16); pfad(c, p, shade(g, -0.24));
    c.save(); c.beginPath(); for (const q of [p].flat()) q(c); c.clip(); c.translate(-0.07, -0.05); pfad(c, p, g); c.restore();
    if (p !== a.hand) continue; pfad(c, q => { q.moveTo(-0.44, -0.3); q.quadraticCurveTo(-0.24, -0.22, -0.3, 0.02); }, INK, 0.06);
    pfad(c, q => { for (const [x, y, l, w] of a.finger) { const m = Math.sin(w), n = Math.cos(w); q.moveTo(x - 0.04 + m * l * 0.55, y - n * l * 0.55); q.lineTo(x - 0.04 + m * l, y - n * l); } }, "rgba(255,255,255,.8)", 0.065);
  }
}
const T = 0.78, X = 0.62, Y = -0.24; // Treffer: Zeit, Berührungslinie, Höhe der Handgelenke
const ROT = ["#ff5a4f", "#ffd23b", "#ff5a4f"], BLAU = ["#25b9ee", "#fff", "#3553d8"];
export const varianten = [{
  idee: "Eine zweite Hand kommt von außen, beide klatschen ab, Druckwelle, die Finger wackeln",
  fx(c0, p, r, k, e, t) {
    const d = p.dir, u = k - T, lach = u > 0, geh = cl((2.14 - k) * 9), weg = k > 0.04 && k < 2.16, mood = lach ? "happy" : k > 0.34 ? "angry" : "";
    const stau = huegel((u + 0.02) / 0.16), hops = lach ? Math.abs(Math.sin((u - 0.32) * 7)) * cl((u - 0.32) * 6) * geh : 0;
    // 0 = Handflächen aufeinander, 1 = weit ausgeholt; nach dem Treffer bleiben sie zusammen
    const offen = bahn(k, [[0.1, 0.35], [0.5, 1], [0.63, 1.1], [T, 0], [2.02, 0], [2.14, 0.5]]), rein = auf((k - 0.04) / 0.24) * geh, von = 1 - glatt((k - 0.12) / 0.3);
    const s = bahn(k, [[0.02, 1], [0.16, 0.6], [2.06, 0.6], [2.17, 1]]), px = -0.72 * (1 - s) / 0.4, tief = bahn(k, [[0.3, 0], [0.56, 1], [0.66, 1], [T, -0.7], [T + 0.2, 0]]), sy = 1 - 0.13 * tief, y = 1 - s * sy - hops * 0.1;
    const teile = armteile(lach ? 0.75 : 0.25 + 0.2 * offen, i => (lach ? Math.sin(u * 15 - i * 1.1) * 0.12 * cl((u - 0.15) * 5) : 0));
    /** v = 1 rote Hand (seine, links), -1 blaue Hand (Mitspieler); Drehpunkt am Ellenbogen */
    const arm = (c, v, farben, rand) => an(c, X + v * 0.05 * stau, Y - hops * 0.1 + 0.05 * Math.sin(u * 14) * cl(u * 5) * geh, 0, v * rein, rein, () => {
      c.translate(-0.8 - (v < 0 ? von * 0.5 : 0) - 0.12 * offen, 0.75); c.rotate(-(v < 0 ? 0.62 : 0.4) * offen); c.scale(1 - 0.1 * stau, 1 + 0.05 * stau); c.translate(0.8, -0.75); maleArm(c, teile, farben, rand);
    });
    return {
      weg, mood, sc: s,
      front: c => {
        c.translate(p.x, p.y); c.scale(r, r); c.lineCap = c.lineJoin = "round"; if (!weg) return;
        c.save(); c.scale(d, 1);
        for (const rand of [1, 0]) { arm(c, 1, ROT, rand); arm(c, -1, BLAU, rand); }
        // Druckwelle: ein Ring läuft vom Berührungspunkt über die Hände nach außen und wird dünn
        const q = cl(u / 0.3); if (q > 0 && q < 1) { const g = 0.2 + 0.75 * (1 - (1 - q) ** 2), ring = z => z.ellipse(X, Y - 0.4, g, g * 0.95, 0, 0, TAU); c.globalAlpha = cl((1 - q) * 3); pfad(c, ring, "#fff", 0.24 * (1 - q * 0.7)); pfad(c, ring, "#ffd91f", 0.12 * (1 - q * 0.7)); c.globalAlpha = 1; }
        // Knallstriche über den Fingern, klopfen im Takt der wackelnden Hände nach
        const kn = lach ? auf((u + 0.02) / 0.14) * cl((2.04 - k) * 9) * (0.85 + 0.15 * Math.cos(u * 14)) : 0; if (kn > 0.05) { const st = z => { for (const i of [-1, 0, 1]) { const w = i * 0.34, a = 1.08, l = (i ? 0.2 : 0.24) * kn; z.moveTo(X + Math.sin(w) * a, Y - 0.34 - Math.cos(w) * a - hops * 0.05); z.lineTo(X + Math.sin(w) * (a + l), Y - 0.34 - Math.cos(w) * (a + l) - hops * 0.05); } }; for (const [f, l] of [["#fff", 0.3], [INK, 0.22], ["#ffd91f", 0.1]]) pfad(c, st, f, l); }
        c.restore();
        kopf(c, p, d * px, y, s, d * (lach ? Math.sin(u * 7) * 0.06 * geh : -0.12 * offen), 2 - sy, sy, { mood, t, look: Math.PI * (d > 0 ? -0.2 : -0.8) });
      },
    };
  },
}];
