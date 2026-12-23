// Idee: grübelt, die Glühbirne aus seiner Denkblase wächst und stülpt sich über ihn, er zieht an der Kette, Licht an
import { INK, TAU } from "/js/ui/render/paint.js";
import { drawHead } from "/js/ui/render/art.js";
const LW = 0.075, cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), glatt = u => { u = cl(u); return u * u * (3 - 2 * u); };
const auf = u => { u = cl(u); const q = u - 1; return 1 + 2.7 * q * q * q + 1.7 * q * q; }, huegel = u => Math.sin(cl(u) * Math.PI);
/** weich zwischen Stützpunkten [zeit, wert] */
const bahn = (k, ps) => { if (k <= ps[0][0]) return ps[0][1]; for (let i = 1; i < ps.length; i++) if (k < ps[i][0]) { const [a, x] = ps[i - 1], [b, y] = ps[i]; return x + (y - x) * glatt((k - a) / (b - a)); } return ps[ps.length - 1][1]; };
/** Aufkleber: erst weißer Rand um alles, dann Flächen mit Kontur; teile = [[Pfad, Farbe]] */
function kleb(c, teile, lw = LW, rand = 3.2) {
  c.lineJoin = c.lineCap = "round";
  c.strokeStyle = "#fff"; c.lineWidth = lw * rand; if (rand) for (const [p] of teile) { c.beginPath(); p(c); c.stroke(); }
  c.strokeStyle = INK; c.lineWidth = lw; for (const [p, f] of teile) { c.beginPath(); p(c); c.fillStyle = f; c.fill(); c.stroke(); }
}
/** eigener Zeichenraum: verschoben, gedreht, skaliert */
const an = (c, x, y, w, sx, sy, fn) => { c.save(); c.translate(x, y); c.rotate(w); c.scale(sx || 0.01, sy || 0.01); fn(c); c.restore(); };
/** Kopf selbst zeichnen (bei weg: true): Mitte x/y, Größe s */
const kopf = (c, p, x, y, s, w, sx, sy, o) => an(c, x, y, w, s * sx / 46, s * sy / 46, () => drawHead(c, p.ch || "kalle", 0, 0, 46, { dir: p.dir, look: p.dir > 0 ? 0 : Math.PI, ...o }));
// Birne in eigenen Einheiten: Glaskugel Radius 1 um 0/-0.56, Fußkontakt endet bei y = 1
const kolben = q => { q.moveTo(-0.42, 0.56); q.bezierCurveTo(-0.44, 0.2, -1, 0.05, -1, -0.56); q.arc(0, -0.56, 1, Math.PI, 0); q.bezierCurveTo(1, 0.05, 0.44, 0.2, 0.42, 0.56); q.closePath(); };
const kasten = (b, y, h, e) => q => q.roundRect(-b / 2, y, b, h, e), linie = (c, f, l, pf) => { c.strokeStyle = f; c.lineWidth = l; c.beginPath(); pf(c); c.stroke(); };
const FASSUNG = [[q => { q.moveTo(-0.3, 0.86); q.lineTo(0.3, 0.86); q.lineTo(0.16, 0.99); q.lineTo(-0.16, 0.99); q.closePath(); }, INK], [kasten(0.86, 0.74, 0.14, 0.07), "#8593b8"], [kasten(0.98, 0.61, 0.15, 0.07), "#aab6d6"], [kasten(1.06, 0.47, 0.16, 0.07), "#cbd4ea"]];
/** weißer Handschuh zur Faust geschlossen, Finger vorn */
const faust = c => kleb(c, [[kasten(0.5, -0.2, 0.42, 0.17), "#fff"], ...[-0.19, -0.05, 0.09].map(v => [q => q.roundRect(-0.29, v, 0.4, 0.145, 0.07), "#fff"])], 0.045, 4.4);
const zeige = q => q.roundRect(0.08, -0.52, 0.18, 0.5, 0.09);
/** Arm von der Fassung zur Hand bei x/y; finger = Zeigefinger nach oben */
function arm(c, x, y, g, finger) {
  if (g < 0.05) return; const v = Math.sign(x), hx = v * 0.3 + (x - v * 0.3) * g, bogen = q => { q.moveTo(v * 0.2, 0.62); q.quadraticCurveTo(x * 0.75, 0.84, hx, y); };
  c.lineCap = "round"; for (const [f, l] of [["#fff", 0.5], [INK, 0.36], ["#fff", 0.19]]) linie(c, f, l, bogen);
  an(c, hx, y, 0, v * g, g, () => { if (finger) kleb(c, [[zeige, "#fff"]], 0.06, 4); faust(c); if (finger) kleb(c, [[zeige, "#fff"]], 0.06, 0); });
}
/** Zugkette: Messingöse am Glas, dicke Perlen, rote Kugel als Griff */
function kette(c, x, zug, schwung) {
  const y = 0.12 + 0.22 * zug, ex = x + schwung * 0.12, l = q => { q.moveTo(x, -0.38); q.lineTo(ex, y); };
  c.lineCap = "round"; for (const [f, b] of [["#fff", 0.3], [INK, 0.19]]) linie(c, f, b, l); c.setLineDash([0.001, 0.125]); linie(c, "#ffe27a", 0.11, l); c.setLineDash([]);
  kleb(c, [[q => q.arc(ex, y + 0.1, 0.19, 0, TAU), "#ff4f5e"]], 0.075); c.fillStyle = "#fff"; c.beginPath(); c.arc(ex - 0.06, y + 0.04, 0.05, 0, TAU); c.fill();
  kleb(c, [[q => q.roundRect(x - 0.13, -0.5, 0.26, 0.17, 0.07), "#ffc93b"]], 0.07, 0);
}
/** Strahlenkranz: dicke Keile rund um das Glas, abwechselnd lang und kurz */
function strahlen(c, q, w) {
  if (q <= 0.2) return; const keile = z => { for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.43, R = 1.24, l = (i % 2 ? 0.26 : 0.38) * q * (1 + 0.14 * Math.sin(w * 9 + i * Math.PI)), n = Math.cos(a), s = Math.sin(a), b = 0.08, h = 0.17; z.moveTo(n * R - s * b, s * R + n * b); z.lineTo(n * (R + l) - s * h, s * (R + l) + n * h); z.lineTo(n * (R + l) + s * h, s * (R + l) - n * h); z.lineTo(n * R + s * b, s * R - n * b); z.closePath(); } };
  an(c, 0, -0.56, 0, 1, 1, () => kleb(c, [[keile, "#ffdf2e"]], 0.07, 3));
}
/** Lichtschein hinter dem Glas */
const schein = (c, g, al) => { const v = c.createRadialGradient(0, -0.56, 0.7, 0, -0.56, g); v.addColorStop(0, `rgba(255,247,170,${al})`); v.addColorStop(0.55, `rgba(255,226,70,${al * 0.6})`); v.addColorStop(1, "rgba(255,220,40,0)"); c.fillStyle = v; c.beginPath(); c.arc(0, -0.56, g, 0, TAU); c.fill(); };
/** Birne: Fassung (fass 0..1 schnappt unten an), Glas, darin malen(), Farbschein nur am Rand, ein Glanz */
function birne(c, licht, fass, malen) {
  const sockel = (f, l) => an(c, 0, 0.56, 0, fass, fass, () => { c.translate(0, -0.56); if (l) for (const [p] of FASSUNG) linie(c, f, l, p); else kleb(c, FASSUNG, 0.055, 0); });
  c.lineJoin = c.lineCap = "round"; if (fass > 0.05) sockel("#fff", 0.27); linie(c, "#fff", 0.27, kolben); if (fass > 0.05) sockel();
  c.save(); c.beginPath(); kolben(c); c.clip(); const f = (i, m, a) => { const g = c.createRadialGradient(0, -0.45, 0.45, 0, -0.45, 1.12); g.addColorStop(0, i); g.addColorStop(0.55, m); g.addColorStop(1, a); c.fillStyle = g; c.fillRect(-1.1, -1.7, 2.2, 2.3); };
  if (licht) f("#fffef0", "#fff6a6", "#ffc814"); else f("#e6f0ff", "#c3d6f5", "#8ea9d6"); c.save(); malen(); c.restore(); if (licht) f("rgba(255,240,150,0)", "rgba(255,225,80,0)", "rgba(255,200,20,.75)"); else f("rgba(142,169,214,.12)", "rgba(142,169,214,.15)", "rgba(110,140,200,.6)"); c.restore();
  linie(c, INK, 0.09, kolben); linie(c, "#fff", 0.1, q => q.arc(0, -0.56, 0.83, Math.PI * 1.14, Math.PI * 1.33));
}
const T = 1.02, RAUF = 0.4, DA = 0.66, S = 0.82, KS = 0.6; // Licht an, Birne wächst, Birne sitzt, Größe der Birne, Kopf im Glas
export const varianten = [{
  idee: "Grübelt, die Birne aus der Denkblase stülpt sich über ihn, er zieht an der Kette und strahlt",
  fx(c0, p, r, k, e, t) {
    const d = p.dir, u = k - T, licht = u > 0, weg = k > 0.03 && k < 2.16, sitzt = k > DA && k < 2.08, aus = cl((2.1 - k) * 8), hops = licht ? Math.abs(Math.sin(u * 7.6)) * aus : 0, nach = licht ? Math.exp(-u * 4) * Math.sin(u * 24) : 0;
    const zug = bahn(k, [[0.82, 0], [0.9, -0.15], [T - 0.02, 1], [T + 0.1, 0]]), stau = 0.11 * huegel((k - DA) / 0.13) - 0.06 * huegel((k - DA - 0.13) / 0.12) + 0.05 * zug * !licht - 0.1 * huegel(u / 0.16), kippt = -d * 0.08 * zug * !licht + nach * 0.05 + (licht ? Math.sin(u * 7.6) * 0.05 * aus : 0);
    // Birne: klein in der Denkblase, wächst über dem Kopf, fällt; x/y = Fußpunkt, g = Größe
    const g = bahn(k, [[RAUF, 0.36], [0.53, S * 0.86], [DA, S], [2.08, S], [2.15, 0.05]]) * (k < RAUF ? auf((k - 0.2) / 0.14) : 1), bx = d * bahn(k, [[RAUF, 1.02], [0.54, 0]]), by = bahn(k, [[RAUF, -0.72], [0.5, -0.3]]) + 1.3 * cl((k - 0.51) / (DA - 0.51)) ** 1.5 - hops * 0.06, fass = k < DA ? cl((RAUF + 0.06 - k) * 12) : auf((k - DA) / 0.14);
    const s = bahn(k, [[0, 1], [0.14, 0.76], [0.5, 0.72], [DA, KS * S], [2.06, KS * S], [2.16, 1]]), mood = licht ? "happy" : k > 0.8 ? "angry" : "", blick = { mood, t, ...(k < 0.8 && { look: -Math.PI / 2 + d * 0.55 }), blink: sitzt && k < DA + 0.1 }, ky = 1 - s - 0.6 * glatt((2.16 - k) / 0.08) * (k > 2), neig = d * (Math.sin(k * 9) * 0.05 - 0.08) * cl((0.54 - k) * 8);
    return {
      weg, ...blick, sc: s,
      front: c => {
        c.translate(p.x, p.y); c.scale(r, r); if (!weg) return;
        if (!sitzt) kopf(c, p, 0, ky, s, neig, 1, 1, blick);
        const kinn = auf((k - 0.03) / 0.12) * cl((0.5 - k) * 12); if (kinn > 0.05) an(c, d * 0.32, 0.84, 0, d * kinn * 0.85, kinn * 0.85, () => { c.translate(0, Math.sin(k * 24) * 0.03); kleb(c, [[zeige, "#fff"]], 0.055, 4); faust(c); kleb(c, [[zeige, "#fff"]], 0.055, 0); });
        // zwei Denkblasen führen vom Kopf zur kleinen Birne
        [[0.62, -0.5, 0.09], [0.8, -0.69, 0.12]].forEach(([x, y, h], i) => { const v = auf((k - 0.08 - i * 0.07) / 0.12) * cl((RAUF + 0.06 - k) * 14) * h; if (v > 0.02) kleb(c, [[q => q.arc(d * x, y, v, 0, TAU), "#cfe0ff"]], 0.055); });
        if (g > 0.03) an(c, bx, by, kippt + (k < RAUF ? d * 0.14 : 0), g * (1 + stau), g * (1 - stau), () => {
          c.translate(0, -1); if (licht) { schein(c, 1.45 + 0.35 * huegel((u + 0.04) / 0.26), 0.95 * aus); strahlen(c, auf(u / 0.16) * aus + 0.35 * huegel(u / 0.24), u); }
          const zieh = auf((k - 0.74) / 0.1) * cl((T + 0.2 - k) * 9), hoch = auf((u - 0.2) / 0.16) * aus * (u > 0.2), kx = -d * 1.08;
          if (sitzt) kette(c, kx, zug, nach); arm(c, kx * 1.02, 0.64 + 0.2 * zug, zieh); arm(c, d * 1.12, 0.42 - hops * 0.08, hoch, 1);
          // beim Überstülpen steht der Kopf noch auf dem Boden: Glasraum zurückrechnen
          birne(c, licht, fass, () => { if (sitzt) kopf(c, p, d * 0.1, -0.33, KS, 0, 1, 1, blick); else if (k > RAUF) { c.translate(-bx / g, 1 - by / g); kopf(c, p, 0, ky / g, s / g, neig, 1, 1, blick); } });
        });
      },
    };
  },
}];
