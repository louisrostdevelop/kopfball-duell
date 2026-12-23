// Rasendecke: Unter dem Rasen schläft ein Riesendachs. Er zieht sich das Feld bis über die Brust, der Ball wird sein Kissen,
// der Gegner kuschelt sich unter seinen Arm, das Stadion dimmt zum Nachtlicht, und der Schütze bittet um Ruhe.
// Sogar der Videowürfel flüstert nur noch.
import * as K from "../kit.js";
const { INK, TAU, COL, GOAL_W, W, at, aus, back, blit, box, clamp, drawBall, drawHead, drawWornShoe, einmal, ell, eo, feld, glow, inside, layer, lin, mix, poly, shape, smooth, star, staub, strich } = K;
const startX = (s, i) => (s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir / s.gr;
const figur = (c, ch, col, r, o = {}) => { drawHead(c, ch, 0, -r, r, { dir: 1, look: 0, t: 1, ...o }); drawWornShoe(c, undefined, (o.dir || 1) * r * 0.16, -r * 0.08, r * 0.4, o.dir || 1, col, 0, 1); };
const FELL = "#a3adbd", FHELL = "#cdd5e0", FTIEF = "#76809a", SCHWARZ = "#262638", ARM = "#34364f", WEISS = "#fbfaf4", ERDE = "#8a5636", EHELL = "#e3b98a", ETIEF = "#5f3823", GRAS = "#4fc94a", GHELL = "#7be05c", GTIEF = "#2f9a43";

// ---------- Decke: vier Haltungen (flach, Beule, aufgesetzt, zugedeckt); hs = Höhen von links nach rechts ----------
const POSE = [
  { l: 200, r: 950, u: 200, hs: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { l: 236, r: 900, u: 236, hs: [0, 96, 144, 170, 184, 191, 192, 187, 176, 156, 128, 84, 0] },
  { l: 318, r: 940, u: 296, hs: [84, 118, 136, 140, 130, 114, 100, 92, 90, 94, 108, 86, 0] },
  { l: 488, r: 966, u: 560, hs: [158, 186, 212, 232, 245, 249, 242, 224, 196, 164, 140, 124, 0] },
];
const misch = (a, b, k) => ({ l: mix(a.l, b.l, k), r: mix(a.r, b.r, k), u: mix(a.u, b.u, k), hs: a.hs.map((h, i) => mix(h, b.hs[i], k)) });
/** Höhe der Decke an der Stelle x (weich zwischen den Stützen) */
const hoehe = (d, x) => { const q = (x - d.l) / (d.r - d.l) * 12; if (q >= 12) return 0; if (q <= 0) return d.hs[0]; const i = Math.floor(q), f = q - i, h = k => d.hs[clamp(k, 0, 12)], a = h(i - 1), b = h(i), e = h(i + 1), g = h(i + 2); return b + 0.5 * f * (e - a + f * (2 * a - 5 * b + 4 * e - g + f * (3 * (b - e) + g - a))); };
const UNTEN = 24;
/** Ort auf der Decke: x am oberen Rand, v = 0 oben bis 1 vorn; links läuft die Kante schräg */
const ort = (d, x, v) => { const q = (x - d.l) / (d.r - d.l); return [x + (d.u - d.l) * v * (1 - clamp(q * 1.6, 0, 1)), mix(-hoehe(d, x), UNTEN, v ** 1.25)]; };
const kante = (d, v) => { const [x, y] = [mix(d.l, d.u, v) + Math.sin(v * 9) * 7, mix(-d.hs[0], UNTEN, v)]; return [x, y]; };
const umriss = d => q => { const n = 60; for (let k = 0; k <= n; k++) { const x = mix(d.l, d.r, k / n), y = -Math.max(0, hoehe(d, Math.min(x, d.r - 0.01))); (k ? q.lineTo : q.moveTo).call(q, x, y); } q.quadraticCurveTo(d.r + 12, UNTEN - 4, d.r - 6, UNTEN); q.lineTo(d.u, UNTEN); for (let k = 9; k > 0; k--) q.lineTo(...kante(d, k / 10)); q.closePath(); };

function decke(c, d) {
  const p = umriss(d), top = -Math.max(...d.hs), hub = clamp(-top / 120, 0, 1);
  shape(c, p, GRAS, INK, 8);
  inside(c, p, () => {
    const n = 11, xs = k => mix(d.l, d.r, k / n);
    for (let k = 0; k < n; k++) { const li = [], re = []; for (let j = 0; j <= 8; j++) { li.push(ort(d, xs(k), j / 8)); re.push(ort(d, xs(k + 1), j / 8)); } c.beginPath(); for (let m = 0; m <= 5; m++) { const o = ort(d, mix(xs(k), xs(k + 1), m / 5), 0); (m ? c.lineTo : c.moveTo).call(c, o[0], o[1] - 4); } re.forEach(o => c.lineTo(...o)); li.reverse().forEach(o => c.lineTo(...o)); c.closePath(); c.fillStyle = k % 2 ? GRAS : "#64d552"; c.fill(); }
    // Licht oben, Schatten unten
    c.beginPath(); for (let k = 0; k <= 50; k++) { const o = ort(d, mix(d.l, d.r - 2, k / 50), 0); (k ? c.lineTo : c.moveTo).call(c, o[0], o[1] + 9); } strich(c, 15, "rgba(214,255,150,.6)");
    c.fillStyle = lin(c, -90, UNTEN, [[0, "rgba(14,84,60,0)"], [1, `rgba(14,84,60,${0.55 * hub})`]]); c.fillRect(0, -100, 1100, 140);
    // Feldlinien gehen mit: Mittellinie, Mittelkreis, Seitenlinie
    const m = mix(d.l, d.r, 0.52), linie = (f, k0 = 40) => { c.beginPath(); for (let k = 0; k <= k0; k++) (k ? c.lineTo : c.moveTo).call(c, ...f(k / k0)); };
    linie(q => ort(d, m, q)); strich(c, 8, "#fff"); linie(q => { const w = q * TAU; return ort(d, m + Math.cos(w) * 124, 0.5 + Math.sin(w) * 0.27); }, 60); strich(c, 8, "#fff"); const mp = ort(d, m, 0.5); c.fillStyle = "#fff"; c.beginPath(); c.ellipse(mp[0], mp[1], 13, 8, 0, 0, TAU); c.fill();
    linie(q => ort(d, mix(d.l, d.r, q), 0.9)); strich(c, 7, "#fff");
    // Falten
    c.globalAlpha *= hub; for (const [x, v0, v1, b] of [[0.17, 0.12, 0.6, 26], [0.3, 0.3, 0.75, -18], [0.76, 0.08, 0.5, -26], [0.86, 0.15, 0.7, 20]]) { linie(q => { const o = ort(d, mix(d.l, d.r, x), mix(v0, v1, q)); return [o[0] + Math.sin(q * Math.PI) * b, o[1]]; }, 14); strich(c, 8, "rgba(24,110,56,.55)"); }
  });
  shape(c, p, null, INK, 8);
  // Grasbüschel auf der Silhouette und an der Vorderkante
  for (const [u, g] of [[0.1, 0.9], [0.27, 1.1], [0.66, 1], [0.8, 1.15], [0.9, 0.9]]) { const x = mix(d.l, d.r, u), y = -hoehe(d, x); at(c, x, y + 3, Math.atan2(-hoehe(d, x + 8) - y, 8), g, () => { c.beginPath(); poly([[-15, 3], [-19, -10], [-8, -4], [-3, -18], [4, -5], [14, -13], [14, 3]])(c); c.fillStyle = GHELL; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.beginPath(); c.moveTo(-15, 1); c.lineTo(-19, -10); c.lineTo(-8, -4); c.lineTo(-3, -18); c.lineTo(4, -5); c.lineTo(14, -13); c.lineTo(14, 1); c.stroke(); }); }
}
/** Umgeschlagene Kante: breiter, weicher Wulst über der Brust, oben Gras, unten die braune Erdseite */
function umschlag(c, d, k, t) {
  if (k < 0.05) return; const n = 20, bogen = v => Math.sin(clamp(v, 0, 1) * Math.PI) ** 0.6;
  const aussen = Array.from({ length: n + 1 }, (_, i) => { const v = i / n, [x, y] = kante(d, v); return [x + 52 * k, y - 10 * (1 - v)]; }), innen = aussen.map(([x, y], i) => [x - (84 + 34 * bogen(i / n)) * k - 14 * k, y + 5 * (1 - i / n)]);
  const zug = (q, l, erst) => l.forEach(([x, y], i) => { if (!i) return void (erst ? q.moveTo(x, y) : q.quadraticCurveTo(...erst0(l), x, y)); const [u, v] = l[i - 1]; q.quadraticCurveTo(u, v, (u + x) / 2, (v + y) / 2); if (i === l.length - 1) q.lineTo(x, y); }), erst0 = l => [l[0][0] + (l === innen ? 0 : 0), l[0][1]];
  const um = innen.slice().reverse(), o0 = aussen[0], i0 = innen[0], on = aussen[n], iN = innen[n];
  const p = q => { zug(q, aussen, true); q.quadraticCurveTo((on[0] + iN[0]) / 2, on[1] + 14, iN[0], iN[1]); um.forEach(([x, y], i) => { if (!i) return; const [u, v] = um[i - 1]; q.quadraticCurveTo(u, v, (u + x) / 2, (v + y) / 2); }); q.quadraticCurveTo((o0[0] + i0[0]) / 2 - 6, o0[1] - 26 * k, o0[0], o0[1]); q.closePath(); };
  c.save(); c.translate(13, 5); c.beginPath(); p(c); c.fillStyle = "rgba(8,60,44,.4)"; c.fill(); c.restore();
  shape(c, p, EHELL, INK, 7);
  const linie = f => { c.beginPath(); for (let i = 0; i <= n; i++) { const x = mix(aussen[i][0], innen[i][0], f), y = mix(aussen[i][1], innen[i][1], f); (i ? c.lineTo : c.moveTo).call(c, x, y); } };
  inside(c, p, () => {
    c.fillStyle = ERDE; c.fillRect(200, -400, 700, 460); linie(0.86); strich(c, 30 * k, "#a86c44"); linie(0.2); strich(c, 62 * k, GRAS); linie(0.1); strich(c, 26 * k, GHELL);
    // Grasnarbe als weiche Zacken über der Erdseite, ein paar Steinchen
    for (let i = 1; i < n; i += 2) { const x = mix(aussen[i][0], innen[i][0], 0.5), y = aussen[i][1]; c.fillStyle = GRAS; c.beginPath(); c.moveTo(x + 14, y - 11); c.lineTo(x - 13 * k, y + 2); c.lineTo(x + 14, y + 13); c.fill(); }
    c.fillStyle = "#e3b98a"; for (const [v, q, r] of [[0.2, 0.74, 5], [0.45, 0.82, 6], [0.62, 0.7, 4], [0.85, 0.8, 5]]) { const i = Math.round(v * n); c.beginPath(); c.ellipse(mix(aussen[i][0], innen[i][0], q), aussen[i][1], r, r * 0.75, 0.3, 0, TAU); c.fill(); }
    c.fillStyle = lin(c, -70, 26, [[0, "rgba(40,20,20,0)"], [1, "rgba(40,20,20,.35)"]]); c.fillRect(200, -80, 700, 120);
  });
  shape(c, p, null, INK, 7);
}
const muetze = (c, w) => {   // Ringelnachtmütze, wippt um w
  const z = q => { q.moveTo(-62, -70); q.bezierCurveTo(-56, -132, 6, -142, 60, -128 + w * 0.3); q.bezierCurveTo(104, -118 + w * 0.5, 126, -84 + w, 132, -52 + w); q.bezierCurveTo(104, -72 + w * 0.7, 84, -84, 60, -70); q.closePath(); };
  shape(c, z, "#ff6f61", INK, 6); inside(c, z, () => { c.lineCap = "butt"; for (const [x, a] of [[-34, -0.25], [8, 0], [50, 0.3], [88, 0.75], [118, 1.15]]) at(c, x, -96 + (x > 60 ? w * 0.4 + 6 : 0), a, 1, () => { c.fillStyle = "#fff3dc"; c.fillRect(-9, -70, 18, 130); }); c.lineCap = "round"; c.beginPath(); c.moveTo(-54, -82); c.bezierCurveTo(-20, -74, 30, -74, 66, -78); strich(c, 14, "rgba(90,20,40,.28)"); }); shape(c, z, null, INK, 6);
  shape(c, box(-74, -86, 144, 27, 13), "#fff3dc", INK, 6); shape(c, ell(133, -42 + w, 19), "#fff3dc", INK, 6); c.beginPath(); c.arc(130, -45 + w, 9, 3.3, 5); strich(c, 4, "#fff");
};
const dachs = c => {   // Kopf ohne Augen und Mütze, 0,0 = Mitte
  for (const f of [-1, 1]) { shape(c, ell(f * 86, -66, 29, 27), SCHWARZ, INK, 6); shape(c, ell(f * 90, -72, 14, 12), WEISS, null); }
  const k = q => { q.moveTo(0, -92); q.bezierCurveTo(72, -96, 124, -50, 122, 8); q.bezierCurveTo(120, 58, 74, 78, 44, 92); q.quadraticCurveTo(0, 112, -44, 92); q.bezierCurveTo(-74, 78, -120, 58, -122, 8); q.bezierCurveTo(-124, -50, -72, -96, 0, -92); };
  shape(c, k, FELL, INK, 7);
  inside(c, k, () => {
    c.fillStyle = FTIEF; c.beginPath(); c.ellipse(0, 100, 130, 42, 0, 0, TAU); c.fill(); c.fillStyle = FHELL; for (const f of [-1, 1]) { c.beginPath(); c.ellipse(f * 104, -34, 24, 34, f * -0.5, 0, TAU); c.fill(); }
    // weißes Gesicht, zwei schwarze Streifen
    c.fillStyle = WEISS; c.beginPath(); c.moveTo(-84, -100); c.bezierCurveTo(-108, 0, -84, 60, -50, 110); c.lineTo(50, 110); c.bezierCurveTo(84, 60, 108, 0, 84, -100); c.fill();
    c.fillStyle = SCHWARZ; for (const f of [-1, 1]) { c.beginPath(); c.moveTo(f * 24, -100); c.bezierCurveTo(f * 22, -30, f * 22, 10, f * 20, 34); c.bezierCurveTo(f * 48, 48, f * 74, 26, f * 78, -8); c.bezierCurveTo(f * 82, -40, f * 78, -70, f * 72, -100); c.fill(); }
    c.fillStyle = "rgba(120,130,160,.28)"; c.beginPath(); c.ellipse(0, 108, 90, 26, 0, 0, TAU); c.fill();
    c.fillStyle = "rgba(255,120,130,.4)"; for (const f of [-1, 1]) { c.beginPath(); c.ellipse(f * 74, 48, 19, 12, 0, 0, TAU); c.fill(); }
  });
  shape(c, k, null, INK, 7);
  shape(c, q => { q.moveTo(-27, 32); q.quadraticCurveTo(0, 20, 27, 32); q.quadraticCurveTo(24, 58, 0, 62); q.quadraticCurveTo(-24, 58, -27, 32); }, SCHWARZ, INK, 5); c.fillStyle = "#fff"; c.beginPath(); c.ellipse(-9, 36, 9, 4.5, -0.2, 0, TAU); c.fill();
};
const pfote = (c, r = 1) => at(c, 0, 0, 0, r, () => { for (const x of [-21, -7, 8, 21]) shape(c, ell(x, 21, 6, 8), "#fff3dc", INK, 3.5); shape(c, ell(0, 0, 37, 26), ARM, INK, 6); c.beginPath(); c.moveTo(-14, 9); c.lineTo(-14, 19); c.moveTo(1, 11); c.lineTo(1, 22); c.moveTo(15, 9); c.lineTo(15, 19); strich(c, 4, "#6a6f92"); c.fillStyle = "#6a6f92"; c.beginPath(); c.ellipse(-6, -11, 19, 6, -0.12, 0, TAU); c.fill(); });
/** Was in der ersten Sekunde am Rand hervorschaut: Zipfel der Nachtmütze und ein Ohr */
const zipfel = c => {
  shape(c, ell(-14, -72, 32, 30), SCHWARZ, INK, 6); shape(c, ell(-20, -79, 15, 13), WEISS, null);
  const z = q => { q.moveTo(40, -58); q.bezierCurveTo(-20, -66, -74, -50, -104, -8); q.bezierCurveTo(-70, -20, -30, -8, 40, 22); q.closePath(); };
  shape(c, z, "#ff6f61", INK, 6); inside(c, z, () => { for (const [x, w] of [[-78, 0.7], [-44, 0.35], [-8, 0.1], [26, 0]]) at(c, x, -30, w, 1, () => { c.fillStyle = "#fff3dc"; c.fillRect(-8, -60, 16, 120); }); }); shape(c, z, null, INK, 6);
  shape(c, ell(-108, 0, 21), "#fff3dc", INK, 6); c.beginPath(); c.arc(-111, -3, 10, 3.3, 5); strich(c, 4, "#fff");
};
const sohle = c => { shape(c, ell(0, 0, 42, 50), SCHWARZ, INK, 6); for (const [x, y] of [[-27, -46], [-9, -56], [11, -56], [28, -45]]) shape(c, ell(x, y, 12, 14), SCHWARZ, INK, 5); shape(c, ell(0, 8, 24, 22), "#e79a9d", null); for (const [x, y] of [[-26, -44], [-9, -54], [11, -54], [27, -43]]) shape(c, ell(x, y, 6, 7), "#e79a9d", null); };

const RUHE = [288, -222], NEIG = -0.88, KISSEN = [196, -84], KR = 88, GX = 416;   // Kopf im Schlaf, Neigung, Ball als Kissen
export default {
  name: "Rasendecke", satz: "Unter dem Rasen schläft ein Dachs. Der Ball ist sein neues Kopfkissen.",
  momente: [0.32, 0.7, 1.18],
  szene: {
    dur: K.ENDE, still: 1.18, hoch: 362, ball: true, react: { opp: ["daWeg", 0], me: ["daWeg", 0] }, reaktionen: { daWeg: () => ({ feet: true, dy: 5000 }) },
    front(c, s, a) {
      const t = s.t, ende = aus(s, 0.2), i = s.i, kP = s.col, kG = i ? COL.p1 : COL.p2, r0 = 54 / s.gr;
      const beule = back((t - 0.14) / 0.2), auf = smooth((t - 0.42) / 0.2), um = smooth((t - 0.78) / 0.24) ** 1.3, nach = t > 1.02 ? Math.sin((t - 1.02) * 22) * 0.035 * Math.exp(-(t - 1.02) * 8) : 0;
      einmal(s, "treff", 0.14, () => { a.shake(12); staub(s, a, 455, 110, 12, "rgba(190,150,100,.8)"); }); einmal(s, "plumps", 1, () => { a.shake(14); staub(s, a, 200, 150, 12, "rgba(190,150,100,.75)"); });
      let d = misch(POSE[0], POSE[1], beule); d = misch(d, POSE[2], auf); d = misch(d, POSE[3], um + nach);
      const atem = a.calm ? 0 : Math.sin(t * 6) * 4 * um; d.hs = d.hs.map((h, k) => (h + atem * Math.sin(k / 12 * Math.PI)) * ende + (t < 0.42 ? Math.sin(k * 1.9 + t * 30) * 9 * beule * (1 - auf) * Math.sin(k / 12 * Math.PI) : 0));
      const boden = x => -Math.max(0, hoehe(d, x));
      // Nachtlicht: Stadion und Spielfeld werden dunkel und kühl, die Decke bleibt satt grün
      const nacht = smooth((t - 0.8) / 0.25) * ende; if (nacht > 0) { c.fillStyle = `rgba(10,22,74,${0.42 * nacht})`; c.fillRect(-900, -900, W + 1800, 2400);
        // Videowürfel im Schlummerlicht: ein geflüstertes Tor
        c.save(); c.globalAlpha *= smooth((t - 0.88) / 0.14) * ende; inside(c, box(W / 2 - 145, 11, 290, 136, 6), () => {
          c.fillStyle = "#14225a"; c.fillRect(W / 2 - 150, 0, 300, 160); c.fillStyle = "#1d3077"; c.beginPath(); c.arc(W / 2 - 78, 78, 62, 0, TAU); c.fill();
          c.fillStyle = "#ffe9a8"; c.beginPath(); c.arc(W / 2 - 78, 78, 36, 0.35, 4.6); c.arc(W / 2 - 62, 66, 32, 4.1, 0.75, true); c.fill(); for (const [x, y, q] of [[-22, 34, 5], [104, 40, 6], [60, 24, 3.5], [116, 118, 4]]) shape(c, star(W / 2 + x, y, q * 0.45, q * 1.5, 4), "#cfe0ff", null);
          c.font = `34px 'Lilita One'`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#cfe0ff"; c.fillText("tor …", W / 2 + 44, 82);
        }); c.restore(); }
      feld(c, s, () => {
        const sch = Math.max(beule * 0.7, auf) * ende; if (sch > 0.02) { c.save(); c.beginPath(); c.rect(-900, -310 / s.gr, 2600, 900); c.clip(); glow(c, 560, -20, 640, "4,34,62", 0.75 * sch, 0.42); c.restore(); c.fillStyle = `rgba(3,24,44,${0.45 * sch})`; c.beginPath(); c.ellipse(mix(575, 740, um), 30, mix(400, 290, um), 26, 0, 0, TAU); c.fill(); }
        // Erdmulde: hier fehlt der Rasen jetzt
        const mulde = auf * ende; if (mulde > 0.05) { const m = ell(330, 12, 262 * mulde, 26 * mulde); shape(c, m, ERDE, INK, 6); inside(c, m, () => { c.fillStyle = ETIEF; c.beginPath(); c.ellipse(330, -6, 262, 22, 0, 0, TAU); c.fill(); }); }
        // Tatzen am Fußende
        const fuss = back((t - 0.92) / 0.18) * ende; if (fuss > 0.03) for (const [x, y, w, p] of [[972, -64, 0.3, 0], [1042, -48, 0.6, 1.4]]) at(c, mix(890, x, fuss), y, w + Math.sin(t * 9 + p) * 0.09, 0.98 * Math.min(1, fuss), () => { shape(c, box(-22, 20, 44, 60, 12), SCHWARZ, INK, 6); blit(c, layer("da-sohle", -55, -80, 55, 60, sohle)); });
        const zi = back((t - 0.2) / 0.12) * (1 - smooth((t - 0.4) / 0.08)); if (zi > 0.02) at(c, mix(330, 246, zi), 14, Math.sin(t * 16) * 0.05, 1, () => blit(c, layer("da-zipfel", -136, -122, 50, 34, zipfel)));
        // Ball: schlägt ein, reitet auf der Beule, rollt voraus, plustert sich auf und wird zum Kissen
        const bz = clamp((t - 0.7) / 0.22, 0, 1), platt = smooth((t - 0.95) / 0.07) * ende, bx = t < 0.14 ? mix(-40, 455, t / 0.14) : t < 0.7 ? 455 + 145 * smooth((t - 0.4) / 0.26) : mix(600, KISSEN[0], bz), by = t < 0.14 ? mix(-110, -20, t / 0.14) - Math.sin(t / 0.14 * Math.PI) * 170 : t < 0.7 ? boden(bx) - 24 : mix(boden(600) - 24, KISSEN[1], bz) - Math.sin(bz * Math.PI) * 120, br = mix(26, KR, smooth((bz - 0.3) / 0.7)) * (ende < 1 ? mix(0.3, 1, ende) : 1);
        const ball = () => at(c, bx, by + platt * 6, 0, 1 + 0.07 * platt, () => { drawBall(c, s.skin, 0, 0, br, t < 0.95 ? t * 8 : 7.3); if (br > 40) { c.beginPath(); c.arc(0, 0, br, 0, TAU); strich(c, 7, INK); } }, 1 - 0.07 * platt);
        const kopfX = mix(455, RUHE[0], um), kopfY = mix(mix(90, -176, auf), RUHE[1] + nach * 160, um) - Math.sin(um * Math.PI) * 24 + (1 - ende) * 340, kopfR = NEIG * um + (auf > 0 && um <= 0 ? Math.sin(t * 9) * 0.03 : 0);
        const zeigKopf = t > 0.44 && ende > 0.02;
        if (bz >= 0.6) ball();
        c.save(); c.beginPath(); c.rect(-300, -900, 1900, 900 + 22); c.clip();
        if (zeigKopf) {
          if (um > 0) {   // Rücken, Brust und Schulter mit Kontur
            const k = um * ende, r = q => { q.moveTo(306, 22); q.bezierCurveTo(290, -70 * k, 300, -190 * k, 372, -226 * k); q.bezierCurveTo(440, -248 * k, 520, -214 * k, 580, -150 * k); q.lineTo(580, 22); q.closePath(); };
            shape(c, r, "#8b95ab", INK, 7); inside(c, r, () => {
              c.beginPath(); c.moveTo(372, -217 * k); c.bezierCurveTo(440, -239 * k, 520, -205 * k, 580, -141 * k); strich(c, 13, "#b9c3d3");
              c.fillStyle = "#6d7791"; c.beginPath(); c.ellipse(360, -150 * k, 74, 60, 0, 0, TAU); c.fill();   // Schatten unter dem Kinn
              shape(c, ell(424, -34, 100, 104 * k), "#f3f1ea", "#6d7791", 5); c.fillStyle = "rgba(120,130,160,.25)"; c.beginPath(); c.ellipse(424, 24, 110, 34, 0, 0, TAU); c.fill();
            });
          }
          at(c, kopfX, kopfY, kopfR, 1.02, () => {
            blit(c, layer("da-kopf", -135, -115, 135, 115, dachs));
            const w = Math.sin(t * 10) * 4 * (1 - um) - 74 * um;
            // Augen: erst eins halb offen, dann beide zu
            for (const f of [-1, 1]) {
              if (f < 0 && um < 0.4 && t > 0.56) { shape(c, ell(-50, 0, 17, 17), "#fff", INK, 3); c.fillStyle = INK; c.beginPath(); c.arc(-46, 5, 8, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(-43, 2, 2.6, 0, TAU); c.fill(); shape(c, q => { q.arc(-50, 0, 19, Math.PI * 1.02, -0.05); q.closePath(); }, "#4a4a62", INK, 3.5); }
              else { c.beginPath(); c.arc(f * 50, -9, 19, 0.35, Math.PI - 0.35); strich(c, 7, "#fff"); }
            }
            c.beginPath(); if (um > 0.6) { c.moveTo(-36, 68); c.quadraticCurveTo(-18, 88, 0, 74); c.quadraticCurveTo(18, 88, 36, 68); } else { c.moveTo(-18, 78); c.quadraticCurveTo(0, 70, 20, 80); } strich(c, 5.5, INK);
            at(c, 0, 0, 0, 1, () => { c.scale(-1, 1); muetze(c, w); });
          });
        }
        c.restore();
        // Figuren reiten auf der Decke
        const gx0 = startX(s, 1 - i), px0 = startX(s, i);
        const flug = clamp((t - 0.72) / 0.28, 0, 1), rutG = mix(gx0, 800, smooth((t - 0.36) / 0.26)), neig = x => clamp(Math.atan2(boden(x + 14) - boden(x - 14), 28), -0.6, 0.6);
        const gegner = () => { const x = ende < 1 ? mix(gx0, GX, ende) : mix(rutG, GX, flug), y = mix(boden(rutG) + 4, 10, flug) * ende - Math.sin(flug * Math.PI) * 260, gr = mix(1, 1.36, flug * ende); at(c, x, y - r0 * gr, ende < 1 ? 0 : flug > 0 ? mix(-TAU, 0.2, flug) : neig(rutG), gr, () => { c.translate(0, r0); figur(c, s.gegner, kG, r0, { dir: flug >= 1 && ende >= 1 ? -1 : 1, mood: flug >= 1 ? "" : "sad", blink: flug >= 1, look: 0, t: flug >= 1 ? 1 : t }); }); };
        const dl = d.hs.some(h => h > 3); if (dl) { decke(c, d); umschlag(c, d, smooth((t - 0.84) / 0.18) * ende, t); }
        if (flug <= 0) gegner();
        if (bz < 0.6) ball();
        // Pfoten halten die Decke; im Schlaf liegt ein ganzer Arm über dem Umschlag
        const griff = back((t - 0.56) / 0.12) * ende, arm = um * ende;
        if (griff > 0.03 && um < 0.6) for (const f of [-1, 1]) at(c, kopfX + f * 82, boden(kopfX + f * 82) + 8, 0, Math.min(1.1, griff), () => blit(c, layer("da-pfote", -45, -35, 45, 48, q => pfote(q))));
        const leg = back((t - 0.94) / 0.14) * ende;
        if (leg > 0.03 && arm > 0.5) {   // der Arm liegt um den Gegner, die Pfote sanft auf dem Ball
          const hx = mix(400, 262, leg), hy = mix(-120, -88, leg); c.lineCap = "round";
          const weg = q => { q.moveTo(470, -148 * arm); q.bezierCurveTo(430, -176 * arm, 340, -166 * arm, hx, hy); }; c.beginPath(); weg(c); strich(c, 62, INK); c.beginPath(); weg(c); strich(c, 49, ARM); c.save(); c.translate(-2, -13); c.beginPath(); weg(c); strich(c, 11, "#5a5f82"); c.restore();
          at(c, hx - 4, hy + 4, 0.35, 1.1, () => blit(c, layer("da-pfote", -45, -35, 45, 48, q => pfote(q))));
        }
        if (flug > 0) gegner();
        const zu = back((t - 1.0) / 0.14) * ende; if (zu > 0.03) at(c, 540, 26, 0, zu, () => {   // Rasenzipfel deckt ihn zu
          const p = q => { q.moveTo(26, 0); q.bezierCurveTo(24, -44, -14, -72, -46, -58); q.bezierCurveTo(-72, -46, -88, -36, -120, -40); q.bezierCurveTo(-150, -44, -176, -52, -198, -34); q.bezierCurveTo(-214, -18, -206, 0, -188, 0); q.closePath(); };
          shape(c, p, GRAS, INK, 6); inside(c, p, () => { c.beginPath(); c.moveTo(16, -20); c.bezierCurveTo(4, -50, -20, -60, -46, -49); c.bezierCurveTo(-72, -37, -88, -27, -120, -31); c.bezierCurveTo(-150, -35, -176, -43, -200, -22); strich(c, 11, GHELL); for (const [x, y] of [[-40, -34], [-104, -16], [-158, -22]]) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 10, y + 12, x - 4, y + 24); strich(c, 6, "rgba(24,110,56,.55)"); } c.fillStyle = ERDE; c.fillRect(-210, -9, 220, 12); }); shape(c, p, null, INK, 6);
        });
        // Regenwurm mit eigener Mütze schläft am Fußende in seinem Erdhäufchen
        const wurm = back((t - 1) / 0.16) * ende; if (wurm > 0.03) at(c, 876, 22, 0, wurm * 1.2, () => { at(c, 0, -14, Math.sin(t * 8) * 0.06, 1, () => regenwurm(c)); shape(c, q => { q.moveTo(-54, 6); q.quadraticCurveTo(-40, -16, -18, -12); q.quadraticCurveTo(4, -22, 20, -8); q.quadraticCurveTo(40, -8, 46, 6); q.closePath(); }, ERDE, INK, 5); });
        // Schütze sitzt auf dem Bauchberg und macht Psst
        const rutP = mix(mix(px0, 690, smooth((t - 0.34) / 0.24)), 672, um), px = ende < 1 ? mix(px0, rutP, ende) : rutP, psst = back((t - 1) / 0.14) * ende;
        at(c, px, boden(px) + 5 - Math.sin(clamp((t - 0.8) / 0.22, 0, 1) * Math.PI) * 46, um > 0.9 ? 0 : neig(px), 1, () => {
          figur(c, s.ch, kP, r0, { dir: t > 0.75 && ende >= 1 ? -1 : 1, mood: psst > 0.1 ? "" : "happy", look: psst > 0.1 ? Math.PI - 0.5 : 0, t });
          if (psst > 0.03 && ende > 0.8) at(c, -9, -4, 0, psst * 1.2, () => { shape(c, box(-6.5, -27, 13, 31, 6.5), "#fff", INK, 4.5); shape(c, ell(2, 6, 18, 15), "#fff", INK, 4.5); c.beginPath(); c.moveTo(-6, 2); c.lineTo(-7, 14); c.moveTo(4, 2); c.lineTo(4, 15); strich(c, 3, INK); });
        });
        // Schlafblase: hängt mit einem Stiel am Nasenloch und schwebt frei neben dem Gesicht
        const bl = back((t - 1.0) / 0.14) * ende; if (bl > 0.03) { const g = (54 + (a.calm ? 0 : Math.sin(t * 7) * 5)) * bl, nx = kopfX + 47, ny = kopfY + 15, bx2 = nx + 122 * bl, by2 = ny - 108 * bl, w = Math.atan2(ny - by2, nx - bx2), nor = [-Math.sin(w), Math.cos(w)];
          // spitz am Nasenloch, ein deutlicher Stiel, dann rund und frei neben dem Kopf
          const stiel = f => [mix(bx2, nx, 0.62) + nor[0] * 5 * f, mix(by2, ny, 0.62) + nor[1] * 5 * f], tr = q => { q.arc(bx2, by2, g, w + 0.4, w - 0.4 + TAU); q.quadraticCurveTo(...stiel(-1), nx + nor[0] * -5, ny + nor[1] * -5); q.lineTo(nx + nor[0] * 5, ny + nor[1] * 5); q.quadraticCurveTo(...stiel(1), bx2 + Math.cos(w + 0.4) * g, by2 + Math.sin(w + 0.4) * g); q.closePath(); };
          c.beginPath(); tr(c); strich(c, 17, INK); strich(c, 7, "#fff"); c.fillStyle = "#8fdcff"; c.fill(); inside(c, tr, () => { c.fillStyle = "#c4f0ff"; c.beginPath(); c.arc(bx2 - 7, by2 - 9, g * 0.8, 0, TAU); c.fill(); });
          c.beginPath(); c.arc(bx2, by2, g * 0.66, 3.5, 4.7); strich(c, 11, "#fff"); c.beginPath(); c.arc(bx2, by2, g * 0.7, 0.4, 1.0); strich(c, 6, "#fff"); shape(c, ell(nx, ny, 7, 6), INK, null); }
      });
    },
  },
};
function regenwurm(c) {
  c.beginPath(); c.moveTo(-26, 10); c.quadraticCurveTo(-10, -12, 6, 2); c.quadraticCurveTo(24, 14, 28, -22); strich(c, 25, INK); strich(c, 16, "#ff9aa2"); c.beginPath(); c.moveTo(-14, -5); c.lineTo(-11, 7); c.moveTo(1, -6); c.lineTo(-3, 6); c.moveTo(15, 0); c.lineTo(17, 11); strich(c, 3, "#d5606f");
  shape(c, q => { q.moveTo(17, -27); q.quadraticCurveTo(24, -52, 46, -48); q.quadraticCurveTo(58, -44, 58, -32); q.quadraticCurveTo(46, -38, 40, -26); q.closePath(); }, "#5aa7ff", INK, 4); shape(c, ell(59, -28, 6), "#fff", INK, 3.5); c.beginPath(); c.moveTo(16, -26); c.lineTo(41, -25); strich(c, 10, INK); strich(c, 4.5, "#fff");
  c.beginPath(); c.arc(24, -15, 3, 0.2, Math.PI - 0.2); c.moveTo(36, -15); c.arc(33, -15, 3, 0.2, Math.PI - 0.2); strich(c, 2.5, INK);
}
