// Sternengitarre: rockt im Takt, singt, springt und landet mit einem Blitz als Schlussakkord
import { INK, TAU } from "/js/ui/render/paint.js";
const LW = 0.075, cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), glatt = u => { u = cl(u); return u * u * (3 - 2 * u); }, mix = (a, b, u) => a + (b - a) * u;
const auf = u => { const q = cl(u) - 1; return 1 + 2.7 * q * q * q + 1.7 * q * q; };
/** Aufkleber: erst weißer Rand um alles, dann Flächen mit Kontur */
function kleb(c, teile, lw = LW) {
  c.lineJoin = c.lineCap = "round";
  c.strokeStyle = "#fff"; c.lineWidth = lw * 3.4; for (const [p] of teile) { c.beginPath(); p(c); c.stroke(); }
  c.strokeStyle = INK; c.lineWidth = lw; for (const [p, f] of teile) { c.beginPath(); p(c); c.fillStyle = f; c.fill(); c.stroke(); }
}
const an = (c, x, y, s, w, fn) => { if (s < 0.14) return; c.save(); c.translate(x, y); c.rotate(w); c.scale(s, s); fn(c); c.restore(); };
const zug = (...ps) => q => { ps.forEach(([x, y], i) => q[i ? "lineTo" : "moveTo"](x, y)); q.closePath(); };
const oval = (x, y, a, b, w = 0) => q => { q.moveTo(x + a * Math.cos(w), y + a * Math.sin(w)); q.ellipse(x, y, a, b, w, 0, TAU); };
/** Stern mit runden Zacken um x/0, eine Zacke zeigt zum Hals */
const stern = (x, R) => q => { const p = j => { const a = j / 10 * TAU, m = j % 2 ? R * 0.56 : R; return [x + Math.cos(a) * m, Math.sin(a) * m]; }; q.moveTo(...p(-0.999)); for (let j = 0; j < 10; j++) q.arcTo(...p(j), ...p(j + 1), R * (j % 2 ? 0.1 : 0.13)); q.closePath(); };
const korpus = stern(-0.3, 0.76);
const HALS = "#4a2fb8";
/** Handschuh mit drei Fingern, Finger nach unten */
function faust(c) {
  kleb(c, [[q => q.roundRect(-0.23, -0.21, 0.46, 0.42, 0.17), "#fff"]], 0.065);
  c.lineWidth = 0.05; c.beginPath(); for (const x of [-0.08, 0.07]) { c.moveTo(x, -0.05); c.lineTo(x, 0.17); } c.stroke();
}
/** Gitarre: Hals nach +x, schwung = Saiten 0..1, hub = Lage der Schlaghand -1..1, griff = Greifhand auf dem Hals */
function gitarre(c, k, schwung, hub, griff) {
  kleb(c, [[q => q.rect(0.04, -0.13, 1.24, 0.26), HALS], [zug([1.2, -0.14], [1.4, -0.32], [1.82, -0.2], [1.62, 0], [1.82, 0.2], [1.4, 0.32], [1.2, 0.14]), "#ffd23e"], [korpus, "#ff2f7d"]]);
  c.save(); c.beginPath(); korpus(c); c.clip();
  c.fillStyle = "#c4145f"; c.save(); c.translate(-0.03, -0.13); c.beginPath(); c.rect(-2, -2, 4, 4); korpus(c); c.fill("evenodd"); c.restore();
  c.fillStyle = "#ffd23e"; c.beginPath(); stern(-0.3, 0.45)(c); c.fill();
  c.fillStyle = "#ffb3d0"; c.beginPath(); oval(-0.11, -0.5, 0.045, 0.11, 0.3)(c); c.fill(); c.restore();
  c.lineWidth = LW; c.strokeStyle = INK; c.beginPath(); korpus(c); c.stroke();
  c.fillStyle = HALS; c.beginPath(); c.rect(0.04, -0.13, 1.18, 0.26); c.fill(); c.stroke();
  c.fillStyle = "#ffd23e"; for (const x of [0.44, 0.7, 0.96]) c.fillRect(x, -0.09, 0.055, 0.18);
  c.fillStyle = "#fff"; c.beginPath(); c.roundRect(-0.72, -0.17, 0.14, 0.34, 0.04); c.fill(); c.lineWidth = 0.05; c.stroke();
  // zwei Saiten als stehende Welle
  c.lineWidth = 0.04; c.strokeStyle = "#fff"; for (const v of [-1, 1]) { c.beginPath(); for (let i = 0; i <= 8; i++) { const u = i / 8; c[i ? "lineTo" : "moveTo"](mix(-0.62, 1.14, u), v * 0.055 + Math.sin(u * Math.PI) * Math.sin(k * 52 + v * 1.2) * 0.075 * schwung); } c.stroke(); }
  an(c, griff, 0.03, 0.8, 0.1, faust);
  an(c, -0.3, 0.1 + hub * 0.2, 1, -0.5 + hub * 0.3, faust);
}
const NOTE = [[zug([-0.42, 0.55], [-0.42, -0.72], [0.75, -0.95], [0.75, 0.35], [0.51, 0.35], [0.51, -0.42], [-0.18, -0.29], [-0.18, 0.55]), "#ffd23e"], [oval(-0.46, 0.58, 0.36, 0.28, -0.3), "#ffd23e"], [oval(0.47, 0.4, 0.36, 0.28, -0.3), "#ffd23e"]];
const BLITZ = zug([0.1, -1.05], [-0.56, 0.16], [-0.1, 0.16], [-0.3, 1.02], [0.6, -0.32], [0.14, -0.32], [0.44, -1.05]);
const TAKT = 9.6, SCHLAG = Math.PI / TAKT, SPRUNG = 1.32, LAND = 1.7;
export const varianten = [{
  idee: "Rockt auf der Sternengitarre, springt ab und landet mit einem Blitz als Schlussakkord",
  fx(c0, p, r, k, e) {
    const d = p.dir, akk = k > LAND, stoss = akk ? Math.exp(-(k - LAND) * 9) : 0, rockt = glatt(k / 0.15) * (1 - glatt((k - 1.12) / 0.12)), b = Math.sin(k * TAKT) * rockt;
    // Kopf steht hoch über dem Schuh, geht in die Hocke, springt mit Schuh, federt nach der Landung wieder hoch
    const u = cl((k - SPRUNG) / (LAND - SPRUNG)), hoch = 4 * u * (1 - u), luft = u > 0 && u < 1, hocke = glatt((k - 1.12) / 0.2) * (1 - glatt((k - LAND) / 0.2)), duck = Math.sin(cl((k - 1.14) / 0.26) * Math.PI), reck = glatt((k - 1.12) / 0.2);
    const dy = luft ? -0.75 * hoch : -0.86 * e * (1 - hocke), sprung = luft ? dy : 0, dx = -d * mix(0.36, 0.46, reck) * e;
    // Spielpose: Korpus vorn unten, Hals frei neben dem Kinn. Schluss: Gitarre steil rechts über dem Schuh
    const g = mix(1, 0.88, reck) * auf(k / 0.26) * cl((2.2 - k) * 7), w = mix(-0.44 + b * 0.09, -1.45, reck), gx = mix(-0.36, 0.95, reck), gy = mix(0.34 - Math.abs(b) * 0.05, -0.2, reck) + sprung + stoss * 0.14;
    return {
      dx: dx * r, rot: d * (b * 0.24 - 0.08 * e - reck * 0.08 * e), dy: dy * r, feet: luft, sc: 1 - 0.14 * e * (1 - hocke), sy: 1 - duck * 0.14 - stoss * 0.24 + hoch * 0.14 + Math.abs(b) * 0.05, sx: 1 + duck * 0.08 + stoss * 0.14 - Math.abs(b) * 0.03, mood: k > 0.1 ? "happy" : "",
      back: c => { if (!luft) return; c.fillStyle = "rgba(10,18,48,.35)"; c.beginPath(); c.ellipse(p.x + d * 0.2 * r, p.y + r, r * (0.85 - hoch * 0.25), r * 0.11, 0, 0, TAU); c.fill(); },
      // singender Mund über dem normalen, geht im Takt auf und zu
      face: c => { if (e < 0.6) return; c.translate(p.x + d * 0.14 * r, p.y + (0.33 - 0.1 * hocke) * r); c.scale(r, r); const m = 0.36 + 0.08 * Math.abs(b) + 0.12 * reck, q = () => { c.beginPath(); c.moveTo(-0.33, 0); c.quadraticCurveTo(0, -0.09, 0.33, 0); c.bezierCurveTo(0.34, m * 1.3, -0.34, m * 1.3, -0.33, 0); c.closePath(); };
        c.lineJoin = "round"; q(); c.fillStyle = "#7a1f2b"; c.fill(); c.save(); c.clip(); c.fillStyle = "#ff6b7d"; c.beginPath(); oval(0, m * 1.02, 0.22, 0.17)(c); c.fill(); c.fillStyle = "#fff"; c.fillRect(-0.4, -0.1, 0.8, 0.17); c.restore(); q(); c.strokeStyle = INK; c.lineWidth = 0.065; c.stroke(); },
      front: c => {
        c.translate(p.x - dx * r, p.y - dy * r); c.scale(d * r, r);
        const q = cl((k - LAND) / 0.34); if (akk && q < 0.7) for (const v of [-1, 1]) kleb(c, [[0.98, 0.86, 0.22], [0.76, 0.93, 0.15]].map(([x, y, R]) => [oval(0.1 + v * (x + q * 0.4), y - q * 0.1, R * (1 - q * 0.8), R * 0.8 * (1 - q * 0.8)), "#f3e6cf"]), 0.05);
        // Schlussakkord: ein großer Blitz fährt aus der Gitarre
        if (akk) an(c, 1.6, -0.9 + stoss * 0.3, 0.86 * auf((k - LAND) / 0.13) * cl((2.12 - k) * 10), 0.12 + Math.sin(k * 13) * 0.05, () => kleb(c, [[BLITZ, "#ffe23e"]], 0.105));
        const schlag = akk ? 0.8 : luft ? mix(-1, 0.8, glatt((k - LAND + 0.1) / 0.1)) : Math.sin(k * TAKT * 2) * e;
        an(c, gx, gy, g, w, () => gitarre(c, k, akk ? 1.2 * Math.exp(-(k - LAND) * 3) : 0.35 + 0.65 * Math.abs(b), schlag, mix(0.86 + 0.16 * b, 0.78, reck)));
        // auf jeden Taktschlag eine Note vom Kopfstück, immer derselbe Bogen
        for (let j = 0; j < 3; j++) { const z = (k - (j + 0.5) * SCHLAG) / 0.46; if (z <= 0 || z >= 1) continue; const v = 1 - (1 - z) * (1 - z); an(c, mix(1.4, 1.62, v), mix(-1.0, -1.75, v), 0.42 * auf(z * 4) * cl((1 - z) * 6), Math.sin(z * 7) * 0.22, () => kleb(c, NOTE, 0.17)); }
      },
    };
  },
}];
