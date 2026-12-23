// „Schlepptau“: Eine Rakete mit dem Torschützen im Bullauge schiebt sich aus dem Tor auf die Rampe, duckt sich, zündet und
// zischt übers Feld. Das Seil an ihrem Heck strafft sich und reißt den Gegner aus dem Rauch: Er fährt auf dem Ball Wasserski.
import { reducedMotion } from "/js/ui/render/powerup-art.js";
import { ENDE, INK, TAU, COL, L, feld, welt, at, mix, eo, einmal, smooth, back, shade, shape, ell, box, poly, star, rohr, strich, inside, layer, blit, clamp, rand, drawHead, drawBall } from "../kit.js";

const ZUENDUNG = 0.38, RUCK = 0.76, SCHUB = 1.24;
const VIOLETT = "#7a4be0", HECK = 262, HAKEN = [-256, 146];
const flammen = s => [VIOLETT, ...(s.i ? ["#1c9dff", "#5fe4ff", "#f0feff"] : ["#ff5a1c", "#ffb01f", "#fff6c4"])];
/** abklingendes Wackeln ab der Zeit t0 */
const nach = (t, t0, tempo, zaeh) => (t < t0 ? 0 : Math.sin((t - t0) * tempo) * Math.exp(-(t - t0) * zaeh));

// ---------- Bewegung ----------
/** Höhe der Flugbahn: von der Rampe in einem Bogen hinauf */
const bahnY = x => -166 - 34 * smooth((x - 260) / 420) + 20 * Math.sin((x - 250) / 105) * smooth((x - 200) / 120) * (1 - smooth((x - 480) / 200));
/** Mitte, Neigung, Größe und Schub der Rakete; sie wächst auf den Zuschauer zu */
function flug(s, a) {
  const t = s.t, los = clamp((t - ZUENDUNG - 0.04) / 0.36, 0, 1), fahrt = Math.max(0, t - 0.78) / 0.46, ab = Math.max(0, t - SCHUB);
  const duck = smooth((t - 0.22) / 0.13) * (1 - smooth((t - ZUENDUNG) / 0.07));
  const x = mix(-330, 236, eo(t / 0.22)) - 46 * duck + 372 * los ** 1.35 - (a.calm ? 0 : 46 * nach(t, RUCK, 15, 7)) + 96 * fahrt + 76 * fahrt ** 2 + 9500 * ab ** 1.7;
  const bebt = a.calm ? 0 : Math.sin(t * 83) * (4 * smooth((t - 0.26) / 0.1) - 1.5 * smooth((t - 0.6) / 0.1));
  const steigt = a.calm ? 0 : smooth((t - 0.52) / 0.14) * (1 - smooth((t - RUCK) / 0.1));   // zieht hoch, bis das Seil sie zurückreißt
  const g = 0.68 + 0.27 * smooth((t - 0.42) / 0.42) + 0.05 * fahrt;
  return { x, y: bahnY(x) - 32 * steigt - 16 * fahrt + bebt, rot: -0.08 - 0.07 * Math.sin(los * Math.PI) - 0.05 * clamp(fahrt, 0, 1.3) - 0.12 * nach(t, RUCK, 15, 7) * !a.calm, g, duck, heck: x - HECK * g, schub: smooth((t - ZUENDUNG) / 0.05) };
}
/** Ort und Neigung des Gegners samt Ball: erst im Rauch versteckt, dann mit einem Ruck heraus, danach hüpft er am Seil */
function schlepp(s, a, p) {
  const t = s.t, raus = eo((t - RUCK) / 0.13), frei = Math.max(0, t - RUCK - 0.2), huepf = a.calm ? 0.35 : t < RUCK + 0.2 ? 0 : Math.abs(Math.sin(frei * 13));
  const satz = a.calm ? 0 : 36 * Math.sin(clamp((t - RUCK) / 0.24, 0, 1) * Math.PI);
  const x = mix(88, p.heck - 274, raus) + (a.calm ? 0 : 16 * Math.sin(frei * 9)) - 260 * Math.max(0, t - SCHUB);
  return { x, y: mix(230, -14, raus) - satz - 24 * huepf, rot: a.calm ? -0.16 : mix(0.5, -0.16, raus) + 0.15 * Math.sin(frei * 13 + 0.6) * smooth(frei / 0.1), raus };
}
const GROSS = 1.12, GRIFF = [92, -60];
const griff = g => ({ x: g.x + GROSS * (GRIFF[0] * Math.cos(g.rot) - GRIFF[1] * Math.sin(g.rot)), y: g.y + GROSS * (-84 + GRIFF[0] * Math.sin(g.rot) + GRIFF[1] * Math.cos(g.rot)) });
/** Verschiebung der Rauchbank: rollt bei der Zündung aus dem Tor und wird am Ende von der Rakete mitgerissen */
const bank = t => -1720 * (1 - eo((t - ZUENDUNG) / 0.34)) + 1900 * smooth((t - SCHUB - 0.02) / 0.3);

// ---------- Rauch und Feuer ----------
/** Comic-Rauch: l = [[x, y, r], …] als eine Form mit gemeinsamer Kontur, unten violetter Schatten, oben Licht */
function rauch(c, l, [schatten, mitte, licht]) {
  const pfad = (dx, dy, k) => { c.beginPath(); for (const [x, y, r] of l) { c.moveTo(x + (dx + k) * r, y + dy * r); c.arc(x + dx * r, y + dy * r, r * k, 0, TAU); } };
  pfad(0, 0, 1); strich(c, 12, INK); c.fillStyle = schatten; c.fill();
  pfad(-0.03, -0.13, 0.85); c.fillStyle = mitte; c.fill();
  pfad(-0.16, -0.38, 0.46); c.fillStyle = licht; c.fill();
}
const WEISS = ["#aea3e2", "#ebe8fb", "#ffffff"], FLIEDER = ["#8877cf", "#c6bdf0", "#e9e4ff"];
/** Rauchspur entlang der Flugbahn; löst sich vom Tor her auf */
function spur(c, s, p) {
  const l = [];
  for (let i = 0; i < 22; i++) {
    const x = -130 + i * 58, weit = p.heck - 30 - x; if (weit < 0 || s.t < ZUENDUNG) continue;
    const r = (20 + (38 + 13 * Math.sin(i * 2.4)) * smooth(weit / 240)) * (1 - smooth((s.t - 1.26 - i * 0.008) / 0.16));
    if (r > 9) l.push([x, bahnY(x + HECK * 0.9) + 12 + 16 * Math.sin(i * 1.9), r]);
  }
  if (l.length) rauch(c, l, FLIEDER);
}
/** Triebwerksflamme nach -x, Wurzel bei 0,0 */
function flamme(c, len, b, t, farben) {
  const zug = (kl, kb) => {
    const e = -len * kl * (1 + 0.05 * Math.sin(t * 34)), w = b * kb, u = b * 0.22 * Math.sin(t * 27) * kl;
    c.beginPath(); c.moveTo(0, -w); c.bezierCurveTo(e * 0.3, -w * 1.6, e * 0.5, -w, e * 0.86, -w * 0.95 + u); c.quadraticCurveTo(e * 0.7, -w * 0.45, e, u);
    c.quadraticCurveTo(e * 0.7, w * 0.45, e * 0.86, w * 0.95 + u); c.bezierCurveTo(e * 0.5, w, e * 0.3, w * 1.6, 0, w); c.closePath();
  };
  zug(1, 1); strich(c, 12, INK);
  [[1, 1], [0.86, 0.78], [0.64, 0.54], [0.4, 0.28]].forEach(([l, w], k) => { zug(l, w); c.fillStyle = farben[k]; c.fill(); });
}
/** Zündung: gezackter Blitz am Heck, springt auf und fällt gleich wieder zusammen */
function blitz(c, s, p) {
  const k = (s.t - ZUENDUNG) / 0.2; if (k <= 0 || k >= 1) return;
  const f = flammen(s), g = back(k * 3) * (1 - smooth((k - 0.55) / 0.45));
  at(c, p.heck - 20, p.y + 10, 0.2, g, () => [[250, f[0]], [204, f[2]], [138, "#fff"]].forEach(([r, col], i) => shape(c, star(0, 0, r * 0.58, r, 11, i * 0.2), col, i ? null : INK, 8)));
}

// ---------- Rakete ----------
/** Seitenansicht, Nase nach +x, Mitte 0,0, Länge 580 */
function rakete(c, s, rot) {
  const col = s.col, dk = shade(col, -0.32), hell = shade(col, 0.32);
  blit(c, layer("rakete-seite" + col, -320, -190, 320, 190, k => {
    const rumpf = q => { q.moveTo(-226, -52); q.bezierCurveTo(-140, -114, 60, -114, 160, -66); q.quadraticCurveTo(262, -26, 296, 0); q.quadraticCurveTo(262, 26, 160, 66); q.bezierCurveTo(60, 114, -140, 114, -226, 52); q.closePath(); };
    const ring = (x, b, unten) => q => { q.moveTo(x, -120); q.quadraticCurveTo(x + 26, 0, x, 120); q.lineTo(x + b, 120); q.quadraticCurveTo(x + b + 26, 0, x + b, -120); if (unten) q.closePath(); };
    // Düse
    shape(k, poly([[-220, -44], [-262, -62], [-262, 62], [-220, 44]]), "#56658a", INK, L + 1);
    k.fillStyle = "#8fa0c4"; k.fillRect(-256, -50, 30, 24); k.fillStyle = "#2f3b5c"; k.fillRect(-257, -56, 9, 112);
    // Leitwerk
    for (const f of [-1, 1]) {
      shape(k, q => { q.moveTo(-70, f * 78); q.quadraticCurveTo(-150, f * 162, -292, f * 172); q.quadraticCurveTo(-240, f * 100, -224, f * 44); q.closePath(); }, f < 0 ? col : dk, INK, L + 2);
      if (f < 0) { k.beginPath(); k.moveTo(-122, -114); k.quadraticCurveTo(-182, -149, -250, -157); strich(k, 9, hell); shape(k, star(-196, -112, 10, 23), COL.gold, INK, 4); }
    }
    // Rumpf mit Schatten, Nase und Ringen
    shape(k, rumpf, "#f7f8ff", null);
    inside(k, rumpf, () => {
      k.fillStyle = "#c5c4ea"; k.beginPath(); k.moveTo(-320, 180); k.lineTo(-320, 22); k.quadraticCurveTo(40, 78, 320, 6); k.lineTo(320, 180); k.fill();
      k.fillStyle = "#9d9bd2"; k.beginPath(); k.moveTo(-320, 180); k.lineTo(-320, 58); k.quadraticCurveTo(40, 112, 320, 30); k.lineTo(320, 180); k.fill();
      shape(k, q => { q.moveTo(152, -120); q.quadraticCurveTo(186, 0, 152, 120); q.lineTo(320, 120); q.lineTo(320, -120); q.closePath(); }, col, INK, L);
      k.beginPath(); k.moveTo(170, 120); k.lineTo(180, 26); k.quadraticCurveTo(240, 18, 320, -4); k.lineTo(320, 120); k.fillStyle = dk; k.fill();
      k.beginPath(); k.moveTo(186, -44); k.quadraticCurveTo(222, -34, 250, -18); strich(k, 10, hell);
      for (const [x, b] of [[-196, 34], [-140, 16]]) { shape(k, ring(x, b, true), col, INK, 4); inside(k, ring(x, b, true), () => { k.fillStyle = dk; k.fillRect(-320, 40, 640, 90); }); }
      k.beginPath(); k.moveTo(-92, -80); k.quadraticCurveTo(-52, -88, -30, -88); strich(k, 10, "#fff");
    });
    shape(k, rumpf, null, INK, L + 3);
    shape(k, q => { q.moveTo(-250, -10); q.lineTo(-90, -10); q.quadraticCurveTo(-64, 0, -90, 12); q.lineTo(-250, 12); q.closePath(); }, dk, INK, L);
    k.beginPath(); k.moveTo(-240, -4); k.lineTo(-96, -4); strich(k, 5, col);
    for (const [x, y] of [[-56, -48], [-56, 50], [134, -44], [134, 44]]) shape(k, ell(x, y, 6), "#8fa0c4", INK, 3);
    // Öse für das Seil
    shape(k, ell(...HAKEN, 18), COL.gold, INK, L); shape(k, ell(...HAKEN, 7), "#56658a", INK, 3);
    // Bullauge
    shape(k, ell(40, 0, 88), COL.gold, INK, L + 2); k.beginPath(); k.arc(40, 0, 78, 0.4, 2.4); strich(k, 7, "#e39b12"); k.beginPath(); k.arc(40, 0, 78, 3.5, 5); strich(k, 7, "#fff8c8");
    shape(k, ell(40, 0, 68), "#3a2a86", INK, L); for (const [x, y, r] of [[-4, -36, 9], [88, -30, 7], [86, 34, 6]]) shape(k, star(x, y, r * 0.35, r, 4), "#d9c8ff", null);
  }, 1.4));
  inside(c, ell(40, 0, 66), () => at(c, 40, 14, -rot, 1, () => drawHead(c, s.ch, 0, 0, 55, { dir: 1, mood: "happy", look: 0, t: s.t })));
  c.beginPath(); c.arc(40, 0, 56, 3.45, 4.25); strich(c, 7, "rgba(255,255,255,.85)");
}
/** Startrampe vor dem Tor; versinkt nach der Zündung hinter dem Rauch */
function rampe(c, t) {
  const auf = back(t / 0.18), ab = smooth((t - 0.5) / 0.16); if (ab >= 1) return;
  at(c, 0, 210 * ab, 0, 1, () => blit(c, layer("rakete-rampe", -150, -120, 350, 10, k => {
    rohr(k, q => { for (let x = -110; x < 310; x += 70) { q.moveTo(x, 0); q.lineTo(x + 35, -46 - (x + 120) * 0.09); q.lineTo(x + 70, 0); } }, 9, "#8fa0c4");
    const balken = poly([[-140, -60], [335, -102], [335, -74], [-140, -30]]);
    shape(k, balken, COL.gold, null);
    inside(k, balken, () => { k.fillStyle = INK; k.beginPath(); for (let x = -160; x < 350; x += 56) { k.moveTo(x, 0); k.lineTo(x + 26, 0); k.lineTo(x + 86, -130); k.lineTo(x + 60, -130); } k.fill(); });
    shape(k, balken, null, INK, L + 1);
  })), auf);
}

// ---------- Gegner am Seil ----------
/** Kopf im Glashelm, einmal gezeichnet: aufgerissene Augen, offener Mund */
const helm = s => layer("rakete-helm" + s.gegner + s.i, -90, -100, 90, 84, k => {
  shape(k, ell(0, 0, 73), "#4c3aa8", INK, L + 2);
  inside(k, ell(0, 0, 70), () => {
    k.fillStyle = "#6f5bd0"; k.beginPath(); k.arc(-16, -20, 62, 0, TAU); k.fill();
    drawHead(k, s.gegner, -4, 11, 49, { dir: 1, mood: "sad", look: 0, t: 0 });
    for (const f of [-1, 1]) { shape(k, ell(4 + f * 16, 6, 13.5, 17), "#fff", INK, 3.5); shape(k, ell(8 + f * 15, 7, 4.5), INK, null); }
    shape(k, ell(5, 39, 13, 14), "#7a1f2b", INK, 4); shape(k, ell(5, 47, 8, 5), "#ff7a8a", null);
  });
  k.beginPath(); k.arc(0, 0, 58, 3.4, 4.3); strich(k, 8, "rgba(255,255,255,.9)"); k.beginPath(); k.arc(0, 0, 58, 0.35, 0.8); strich(k, 5, "rgba(255,255,255,.6)");
}, 1.5);
/** 0,0 = Ball berührt den Rauch; Fahrtrichtung +x */
function wasserski(c, s, a, g) {
  const t = a.calm ? 0.3 : s.t, col = s.i ? COL.p1 : COL.p2, dk = shade(col, -0.3);
  drawBall(c, s.skin, 0, -46, 46, t * 15);
  at(c, 0, -84, g.rot, 1, () => {
    // Schal flattert im Fahrtwind
    const w = u => Math.sin(t * 24 - u * 3.4) * 13 * u;
    shape(c, q => { q.moveTo(-10, -84); q.bezierCurveTo(-50, -88 + w(0.4), -74, -70 + w(0.7), -126, -84 + w(1)); q.lineTo(-114, -66 + w(1)); q.lineTo(-128, -50 + w(1)); q.bezierCurveTo(-74, -44 + w(0.7), -50, -62 + w(0.4), -10, -60); q.closePath(); }, col, INK, L);
    // Beine, Anzug, Schuhe
    rohr(c, q => { q.moveTo(-22, -34); q.lineTo(-2, -26); q.lineTo(-20, -6); q.moveTo(-8, -32); q.lineTo(28, -28); q.lineTo(22, -6); }, 17, "#e2dff7");
    for (const x of [-18, 25]) shape(c, q => { q.moveTo(x - 14, 5); q.quadraticCurveTo(x - 14, -13, x + 2, -11); q.quadraticCurveTo(x + 24, -8, x + 24, 5); q.closePath(); }, col, INK, 4);
    at(c, -20, -52, -0.12, 1, () => { shape(c, box(-25, -30, 50, 56, 20), "#f7f8ff", INK, L + 1); inside(c, box(-23, -28, 46, 52, 18), () => { c.fillStyle = "#c5c4ea"; c.fillRect(-26, 4, 60, 30); c.fillStyle = col; c.fillRect(-26, -8, 60, 11); }); });
    // Arme zum Griff
    rohr(c, q => { q.moveTo(GRIFF[0], GRIFF[1] - 24); q.lineTo(GRIFF[0], GRIFF[1] + 24); }, 10, COL.gold);
    rohr(c, q => { q.moveTo(-12, -58); q.quadraticCurveTo(30, -44, GRIFF[0] - 14, GRIFF[1] + 9); }, 15, "#f7f8ff");
    shape(c, ell(GRIFF[0] - 2, GRIFF[1] + 8, 12), dk, INK, 4); shape(c, ell(GRIFF[0] - 2, GRIFF[1] - 10, 12), col, INK, 4);
    at(c, -22, -140, 0.1 - g.rot * 0.4, 1, () => blit(c, helm(s)));
  });
}
/** Seil vom Haken zum Griff: hängt erst durch, strafft sich und schwingt nach dem Ruck */
function seil(c, a, t, von, bis) {
  const lose = 1 - smooth((t - 0.6) / (RUCK - 0.6)), mx = (von.x + bis.x) / 2, my = (von.y + bis.y) / 2 + 90 * lose + 10 + (a.calm ? 0 : 26 * nach(t, RUCK - 0.06, 70, 9));
  const linie = q => { q.moveTo(von.x, von.y); q.quadraticCurveTo(mx, my, bis.x, bis.y); };
  rohr(c, linie, 11, "#ffd98a"); c.save(); c.lineCap = "butt"; c.setLineDash([7, 15]); c.beginPath(); linie(c); strich(c, 11, "#c98a3c"); c.restore();
}

export default {
  dur: ENDE, still: 1.0, hoch: 410, ball: true, react: { opp: "rauchweg", me: "rauchweg" },
  // Die echten Köpfe verschwinden in der Rauchbank und ploppen wieder auf, wenn die Rakete den Rauch mitnimmt
  // („Weniger Bewegung“: gleich weg, wieder da beim Ausblenden)
  reaktionen: { rauchweg: (p, r, k) => ({ sc: Math.max(0.01, reducedMotion() ? +(k > 1.45) : 1 - smooth((k - 0.46) / 0.09) + back((k - 1.33) / 0.12)) }) },
  start(s, a) { a.shake(12); },
  back(c, s, a) {
    const t = s.t, p = flug(s, a), f = flammen(s), puls = a.calm ? 0 : Math.sin(t * 17);
    einmal(s, "zuend", ZUENDUNG, () => { a.shake(22); for (let i = 0; i < a.n(16); i++) a.P({ type: "star", ...welt(s, p.heck - rand(40, 160), p.y + rand(-70, 70)), vx: s.dir * rand(-200, 900), vy: rand(-520, 160), g: 700, life: rand(0.4, 0.8), size: rand(8, 15), col: i % 2 ? "#b79bff" : COL.gold, vr: rand(-8, 8), drag: 1.6 }); });
    einmal(s, "schub", SCHUB, () => { a.shake(20); s.knallX = p.heck; });
    feld(c, s, () => {
      rampe(c, t);
      // Tempolinien neben dem Rumpf
      const tempo = smooth((t - 0.55) / 0.15) * (1 - smooth((t - 1.4) / 0.1));
      if (tempo > 0) { c.fillStyle = "rgba(255,255,255,.8)"; c.beginPath(); for (let i = 0; i < 8; i++) { const x = p.x + 460 - ((i * 263 + (a.calm ? 0 : t * 2300)) % 1200), y = -70 - ((i * 97) % 280), l = (170 + (i % 3) * 60) * tempo; c.moveTo(x, y - 5); c.lineTo(x - l, y); c.lineTo(x, y + 5); } c.fill(); }
      spur(c, s, p);
      blitz(c, s, p);
      // Rauchring beim letzten Schub
      const knall = (t - SCHUB) / 0.2;
      if (knall > 0 && knall < 0.8) rauch(c, Array.from({ length: 22 }, (_, i) => [s.knallX - 30 + 62 * eo(knall) * Math.cos(i / 22 * TAU), -184 + 112 * eo(knall) * Math.sin(i / 22 * TAU), 40 * (1 - knall ** 3)]), WEISS);
      at(c, p.x, p.y, p.rot, p.g * (1 - 0.13 * p.duck), () => {
        if (p.schub > 0.05) at(c, -HECK + 2, 0, 0, p.schub, () => flamme(c, 128 + 16 * puls + 90 * smooth((t - SCHUB) / 0.06), 50 + 5 * puls, a.calm ? 0 : t, f));
        rakete(c, s, p.rot);
      }, p.g * (1 + 0.1 * p.duck));
    });
  },
  front(c, s, a) {
    const t = s.t, p = flug(s, a), g = schlepp(s, a, p), v = bank(t);
    feld(c, s, () => {
      if (t > ZUENDUNG + 0.06) {
        const w = Math.cos(p.rot) * p.g, q = Math.sin(p.rot) * p.g;
        const h = griff(g), hand = smooth(g.raus * 2);   // vor dem Ruck steckt das Seilende knapp im Rauch
        seil(c, a, t, { x: p.x + HAKEN[0] * w - HAKEN[1] * q, y: p.y + HAKEN[0] * q + HAKEN[1] * w }, { x: mix(20, h.x, hand), y: mix(40 - 90 * smooth((t - 0.6) / 0.1), h.y, hand) });
      }
      if (g.raus > 0) at(c, g.x, g.y, 0, GROSS, () => wasserski(c, s, a, g));
      // Der Ruck: Rauch spritzt dort hoch, wo der Gegner herausschießt
      const u = (t - RUCK) / 0.28;
      if (u > 0 && u < 1) rauch(c, [[-150, 40, 34], [-112, 84, 40], [-62, 66, 46], [0, 30, 50], [62, 72, 46], [112, 96, 40], [156, 44, 32]].map(([x, h, r]) => [130 + x * (0.6 + 0.5 * eo(u)), 56 - (h + 66) * Math.sin(u * Math.PI) * 1.2, r]), WEISS);
      // Rauchbank vor den Spielern: an beiden Enden hoch, damit sie die Köpfe verdeckt, dazwischen flach
      if (v > -1700 && v < 1880) blit(c, layer("rakete-bank", -260, -170, 1640, 200, k => {
        const l = []; for (let i = 0; i < 31; i++) { const x = -160 + i * 56, rand = Math.max(1 - (x + 160) / 230, 1 - (1520 - x) / 230, 0), r = 58 + 16 * Math.sin(i * 2.3) + 9 * Math.sin(i * 5.1) + 18 * rand; l.push([x, 30 - 78 * rand + 10 * Math.sin(i * 1.7), r]); }
        for (let i = 0; i < 26; i++) l.push([-170 + i * 66, 110, 72], [-170 + i * 66, 185, 72]);
        rauch(k, l, WEISS);
        k.fillStyle = WEISS[1]; k.fillRect(-170, 44, 1640, 160);
        k.beginPath(); for (let i = 0; i < 22; i++) { const x = -60 + i * 70, y = 48 + 30 * Math.sin(i * 2.6), r = 24 + 8 * Math.sin(i * 1.7); k.moveTo(x + r, y); k.arc(x, y, r, 0, 2.2); } strich(k, 8, WEISS[0]);
      }), v + (a.calm ? 0 : 50 * (t - 0.7)));
    });
  },
  ton({ osc, noise }) {
    // Rampe klappt heraus, zwei Warntöne
    noise(0.2, 0.3, "lowpass", 300, 1, 0, 900); for (const t of [0.1, 0.24]) osc("square", 620, 620, 0.07, 0.1, t);
    // Zündung und Flug
    osc("sine", 120, 34, 0.4, 0.8, ZUENDUNG); noise(0.95, 0.55, "lowpass", 220, 1, ZUENDUNG, 1700); osc("sawtooth", 48, 190, 0.8, 0.2, ZUENDUNG);
    // Seil strafft sich, Ruck, Gegner juchzt erschrocken und hüpft
    osc("triangle", 160, 760, 0.14, 0.24, RUCK - 0.13); osc("triangle", 420, 180, 0.12, 0.4, RUCK); osc("sine", 520, 1250, 0.16, 0.24, RUCK + 0.02); osc("sine", 1250, 700, 0.28, 0.2, RUCK + 0.18);
    for (const t of [1.0, 1.2]) osc("sine", 210, 420, 0.09, 0.28, t);
    // letzter Schub
    osc("sine", 150, 40, 0.3, 0.6, SCHUB); noise(0.34, 0.5, "bandpass", 700, 1, SCHUB, 4200);
  },
};
