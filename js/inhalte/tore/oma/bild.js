// Omas Pulli: Oma stülpt beiden Spielern zusammen einen Pulli mit zwei Rollkragen über und zieht am Faden. Beide sinken
// auf ihre Schuhe, jedem bleiben ein Rollkragen und ein zu langer Ärmel zum Winken
import {
  COL, ENDE, G, INK, abstand, back, bei, blit, box, clamp, drawHead, einmal, ell, feder, feld, form, gefuellt, herz, inside, layer, linie, mix, rohr, schatten, shade,
  shape, smooth, strich, torlinie,
} from "../../zeichnen.js";

const { sin, cos, abs, min, max } = Math;
const TEINT = "#f6c7a0", JACKE = "#8d5be0", HAAR = "#eef0fa", ROSA = "#ff5b8c", HOLZ = "#b9602f";
const CREME = "#fff4dc", DUNKEL = "rgba(10,10,50,.22)";
const ZEIG = 0.36, WURF = 0.52, DRUEBER = 0.62, LANDE = 0.7, LACH = 0.8, ZIEH = 1.1, UNTEN = 1.27;   // Sekunden, ton.js hängt daran
const L = 5, HOCH = 365, KRAGEN = 184, LUFT = 14;   // Kontur, Höhe der Zeichnung, Kragenrand des Pullis, Luft unter dem Saum
const HALS = 46;   // Kragenrand über dem Boden (Weltmaße), wenn die Spieler auf den Schuhen sitzen
const LOCH = 52;   // Kragen neben der Mitte des Pullis (im Maß des Pullis)

/** Weicher Übergang 0 -> 1 ab der Zeit von */
const ab = (t, von, dauer) => smooth((t - von) / dauer);
/** Wie weit aufgeribbelt: 0 ganz, 1 nur noch Kragen und Ärmel */
const ribbel = s => clamp((s.t - ZIEH) / (UNTEN - ZIEH), 0, 1) ** 1.5;
/** Sie federn nach dem Plumps auf ihren Schuhen (Weltmaße) */
const federt = s => (s.t > UNTEN ? 14 * abs(sin((s.t - UNTEN) * 19)) : 0);
/** Weg zurück an den eigenen Platz, sobald der Pulli fast weg ist: 0 im Pulli, 1 daheim */
const heim = s => ab(s.t, UNTEN - 0.05, 0.1);
/** Ort des Spielers auf der Seite f (-1, 1; Weltmaße): an seinem Kragen, am Ende auf seinem Platz */
const platzVon = (s, f) => mix(s.pulliX + f * LOCH * weite(s) * s.gr, s.orte[f * s.gegnerSeite > 0 ? 1 - s.i : s.i], heim(s));
/** Größe des Pullis: der Kopf passt noch unter das Band */
const weite = s => clamp((HOCH * 0.93 * s.gr - 115) / KRAGEN, 0.6, 1.02) / s.gr;
const ziehe = (c, w, col, ...pfade) => { c.beginPath(); for (const p of pfade) p(c); strich(c, w, col); };
/** Weißer Rand hinter Form oder Rohr */
const saum = (c, pfad, w = 0) => ziehe(c, w + 16, "#fff", pfad);
const nadel = (c, x, y, rot, len) => bei(c, x, y, rot, 1, () => { rohr(c, linie([-26, 0], [len, 0]), 8, "#ffd257"); shape(c, ell(-28, 0, 10), ROSA); });
/** Kulleraugen, blick: oben (-1) oder unten (1) */
const kuller = (c, p, r, blick) => {
  for (const f of [-0.15, 0.45]) bei(c, p.x + p.dir * r * f, p.y, 0, r, () => {
    shape(c, ell(0, 0, 0.31, 0.36), "#fff", INK, 5 / r); shape(c, ell(0, blick * 0.16, 0.14), INK, null);
  });
};

// --- Pulli: Saum bei 0,0 ---
const LEIB = form([-94, -168], [-118, -166, -136, -148, -140, -114], [-142, -92, -154, -56, -142, -26], [-138, -8, -124, -4], [0, 14, 124, -4],
  [138, -8, 142, -26], [154, -56, 142, -92, 140, -114], [136, -148, 118, -166, 94, -168], [52, -156, 10, -168], [0, -164, -10, -168], [-52, -156, -94, -168]);
const FAUST = form([12, -19], [48, -26, 58, 26, 12, 19]), BUND = box(-10, -28, 26, 56, 9), ROLLE = box(-47, 0, 94, 32, 15);
const kragen = (c, s) => blit(c, layer("oma-kragen" + s.col, -62, -14, 62, 46, q => {
  saum(q, ROLLE); gefuellt(q, ROLLE, CREME, () => {
    ziehe(q, 13, s.col, linie([-50, 16], [50, 16])); for (let x = -34.5; x <= 35; x += 11.5) ziehe(q, 4, DUNKEL, linie([x, 4], [x, 30]));
  }, L);
}));
const leib = (q, s) => gefuellt(q, LEIB, s.col, () => {
  shape(q, herz(0, -88, 62), "#fff", INK, L); shape(q, herz(0, -89, 44), "#ff6f9c", null);
  for (const [w, col, y] of [[9, CREME, -52], [42, INK, -17], [34, CREME, -17]]) ziehe(q, w, col, linie([-158, y], [0, y + 20, 158, y]));
  for (let x = -140; x < 146; x += 14) ziehe(q, 4, DUNKEL, linie([x, -20], [x, 12]));
}, L);
/** Pulli bis zur Kante y; hebt(f): 0 Ärmel hängt, 1 Ärmel oben; mitte(f): x des Kragens. Ohne Leib rücken die Ärmel an den Kragen */
function pulli(c, s, kante, hebt, mitte) {
  const eng = smooth((-70 - kante) / 80);
  const aermel = [-1, 1].map(f => {
    const h = hebt(f), a = mix(1.3, -1.25, h), x = mitte(f) + f * mix(58, 34, eng), y = mix(-122, -164, eng), cx = x + f * 54, cy = y + mix(42, 12 - 24 * eng, h);
    const ex = x + f * (18 + cos(a) * 104), ey = y + sin(a) * mix(90, 112 + 34 * eng, h);
    return { pfad: linie([x, y], [cx, cy, ex, ey]), hand: fn => bei(c, ex, ey, Math.atan2(ey - cy, ex - cx), 1, fn) };
  });
  const ebene = (name, fn) => kante > -KRAGEN + 20 && inside(c, box(-200, -400, 400, 400 + kante, 0), () => blit(c, layer("oma-pulli" + name, -172, -190, 172, 26, fn)));
  for (const [w, col] of [[22, "#fff"], [12, INK]]) {
    for (const e of aermel) { ziehe(c, 48 + w, col, e.pfad); e.hand(() => { for (const p of [FAUST, BUND]) shape(c, p, col, col, w); }); }
    ebene(w, q => shape(q, LEIB, col, col, w));
  }
  for (const e of aermel) {
    c.save(); c.lineCap = "butt"; ziehe(c, 48, shade(s.col, -0.14), e.pfad); c.setLineDash([19, 24]); c.lineDashOffset = -44; ziehe(c, 48, CREME, e.pfad); c.restore();
    e.hand(() => { shape(c, FAUST, s.col, null); shape(c, BUND, CREME); });
  }
  ebene(s.col, q => leib(q, s));
}
/** Saum x, y, Größe g, Stauchen q, kante = gestrickt bis (im Maß des Pullis) */
function lagePulli(s) {
  const t = s.t, voll = weite(s), z = back((t - ZEIG) / 0.13), h = ab(t, WURF, 0.1), k = clamp((t - DRUEBER) / (LANDE - DRUEBER), 0, 1) ** 2, u = ribbel(s);
  const g = mix(mix(0.46, 0.84, z), voll, h), oben = mix(mix(-40, -120, z), -min(128 / s.gr, HOCH * 0.95 - KRAGEN * voll), h);
  // Beim Aufribbeln sinkt er, die Kante bleibt am Boden
  const y = mix(mix(oben, -LUFT, k), KRAGEN * g - (HALS + federt(s)) / s.gr, u);
  return {
    x: mix(s.omaX / s.gr + s.seite * mix(96, 212, z), s.pulliX / s.gr, h), y, g,
    q: 1 - 0.22 * feder(t - LANDE, 14, 36) * (1 - u), rot: s.seite * 0.1 * z * (1 - h), kante: u < 1 ? (u ? -(y + LUFT) / g : 40) : -KRAGEN,
  };
}
const zacken = y => q => { const w = mix(142, 100, smooth((-90 - y) / 60)); for (let i = 0; i <= 16; i++) q.lineTo((i / 8 - 1) * w, y + (i % 2 ? -8 : 8)); };
function malePulli(c, s, p) {
  const t = s.t, u = ribbel(s);
  const mitte = f => (t < LANDE ? f * LOCH : (platzVon(s, f) / s.gr - p.x) / p.g);
  const hebt = f => (t < LANDE ? (f === -s.seite ? 0 : 0.42) : mix(0.86, 0.95, u) + 0.16 * sin((t - LANDE) * 26 + (u < 1 ? f * 1.2 : 0)));   // am Ende im Takt
  bei(c, p.x, p.y, p.rot, p.g * (2 - p.q), () => {
    inside(c, box(-2000, -500, 4000, t < ZEIG ? 316 + 220 * smooth(t / 0.3) : 900, 0), () => {   // wächst beim Stricken nach unten
      pulli(c, s, p.kante, hebt, mitte);
      for (const f of [-1, 1]) if (t < LANDE) bei(c, f * LOCH, -KRAGEN, 0, 1, () => kragen(c, s)); else if (u < 1) shape(c, ell(f * LOCH, -KRAGEN + 5, 44, 9), INK, null);
    });
    if (u && u < 1) rohr(c, zacken(p.kante), 7, s.col);
  }, p.g * p.q);
}
/** Wollknäuel, Radius 48 */
const knaeuel = (c, col) => blit(c, layer("oma-knaeuel" + col, -58, -58, 58, 58, q => {
  const rund = ell(0, 0, 48); saum(q, rund);
  gefuellt(q, rund, col, () => { for (const [w, y0] of [[0.5, -50], [-0.75, -8], [1.75, 4]]) bei(q, 0, 0, w, 1, () => {
    shape(q, form([-60, y0], [0, y0 - 20, 60, y0], [60, 60], [-60, 60]), col, shade(col, -0.45), L);
    for (let y = y0 + 9; y < 56; y += 9) ziehe(q, 3.5, shade(col, y % 2 ? -0.32 : 0.3), linie([-60, y], [0, y - 12, 60, y]));
  }); }, L);
}));

// --- Oma: schaut nach rechts, 0,0 unter der Kufe ---
const ROHRE = [...[-86, -56, -26].map(x => linie([x, -62], [x - 20, -214])), linie([-74, -56], [-82, -14]),
  linie([46, -56], [56, -14]), linie([-150, -34], [-10, 22, 136, -38])];
const LEHNE = form([-120, -206], [-84, -256, -30, -214], [-35, -188], [-82, -214, -114, -182]), SITZ = box(-98, -68, 164, 18, 8);
const ROCK = form([-74, -108], [-20, -130, 50, -128, 86, -104], [108, -90, 106, -70, 102, -48], [78, -38, 52, -46], [46, -58, 34, -64, 18, -64], [-74, -64]);
const WESTE = form([-34, -174], [-80, -164, -86, -108, -76, -80], [-30, -68, 20, -88], [30, -128, 26, -164, 4, -174]);
const WADE = linie([0, 0], [3, 32]), SCHUH = ell(13, 38, 24, 12);
const sitzt = c => blit(c, layer("oma-sitzt", -180, -265, 165, 25, q => {
  const beine = fn => { for (const x of [86, 66]) bei(q, x, -56, 0.44 - x / 100, 1, fn); };
  for (const p of ROHRE) saum(q, p, 14);
  for (const p of [LEHNE, SITZ, ROCK, WESTE]) saum(q, p);
  beine(() => { saum(q, WADE, 20); saum(q, SCHUH); });
  for (const p of ROHRE) rohr(q, p, 12, HOLZ);
  for (const p of [LEHNE, SITZ]) shape(q, p, HOLZ, INK, L);
  beine(() => { rohr(q, WADE, 18, "#fff"); shape(q, SCHUH, ROSA, INK, L); });
  gefuellt(q, ROCK, "#19b59b", () => { for (let i = 0; i < 10; i++) shape(q, ell(i * 18 - 70, i % 2 * 28 - 104 - i, 5), "#fff", null); }, L);
  shape(q, WESTE, JACKE, INK, L);
  for (const y of [-144, -124, -104]) shape(q, ell(12, y, 5), "#ffe14d", INK, 3);
}));
const DUTT = ell(-20, -66, 31, 28), SCHOPF = ell(-6, -4, 61, 56);
/** miene: 0 strickt mit Zunge, 1 stolz, 2 zwinkert, 3 lacht */
const kopf = (c, miene) => blit(c, layer("oma-kopf" + miene, -80, -110, 80, 80, q => {
  const hoch = miene ? 5 : -7; for (const p of [DUTT, SCHOPF]) shape(q, p, HAAR, INK, L);
  shape(q, ell(8, 10, 49, 46), TEINT);
  shape(q, form([12, -46], [-24, -60, -62, -28, -52, 26], [-40, 24, -36, 4, -30, -10], [-10, -14, 6, -26, 12, -46], [20, -26, 38, -16, 54, -10],
    [52, -34, 34, -50, 12, -46]), HAAR);
  for (const x of [-6, 34]) {
    shape(q, ell(x * 1.5 - 6, 30, 9, 8), "rgba(255,110,130,.5)", null);
    shape(q, ell(x, 6, 19), "#fff", INK, 9);
    if (miene === 3 || (miene === 2 && x > 0)) ziehe(q, 6, INK, k => k.arc(x, 13, 10, 3.5, 5.9));
    else shape(q, ell(x + 6, 7 - hoch, 9, 10), INK, null);
    shape(q, ell(x, 6, 19), null, ROSA, 4.5);
  }
  ziehe(q, 6, "#b4bbd8", linie([-20, hoch - 20], [4, -21 - hoch]), linie([24, -21 - hoch], [46, hoch - 20]));
  shape(q, ell(17, 21, 8, 7), "#dbae8b");
  if (miene) gefuellt(q, form([-8, 32], [16, 38, 38, 32], [34, 56, 15, 56], [-4, 55, -8, 32]), "#8c1f3a", () => shape(q, box(-8, 30, 48, 10), "#fff", null), L);
  else { ziehe(q, 5, INK, linie([0, 38], [16, 42, 32, 35])); shape(q, ell(26, 44, 8, 9), "#ff7d8f"); }
}));

// Schultern (vorn, hinten) und Armhaltungen [Ellbogen x, y, Hand x, y]
const SCHULTER = [[-34, -144], [0, -146]], STRICK = [[10, -76, 50, -118], [60, -82, 136, -124]];
const JUBEL = [[-104, -152, -90, -228], [82, -112, 100, -204]], KURBEL = [[14, -66, 82, -116], [48, -76, 104, -130]];
/** Omas Ort, Stauchen, Schaukeln und Arme */
function lageOma(s) {
  const t = s.t, p = lagePulli(s), froh = back((t - LANDE) / 0.16), zug = ab(t, ZIEH - 0.06, 0.08) - ab(t, UNTEN, 0.05), x = s.omaX / s.gr;
  const wipp = t < LANDE ? 0.22 * ab(t, DRUEBER, 0.08) : mix(0.12, -0.07, froh) + sin((t - LANDE) * 15) * 0.05 + zug * 0.08;
  const arme = SCHULTER.map(([sx, sy], i) => {
    // Eine Hand am Saum, eine an der Schulter; Gummiarme hängen durch
    const quer = (p.x - x) * s.seite - (i ? 100 : 136) * p.g, h = p.y - (i ? 148 : 36) * p.g, hx = quer + h * wipp, hy = h - quer * wipp;
    const griff = [mix(sx, hx, 0.45), max(sy, hy) + 30, hx, hy], w = t * 40 + i * 3, dreh = [0, 0, cos(w) * 16 * zug, sin(w) * mix(4, 16, zug)];
    return [[sx, sy], griff.map((n, k) => (t < ZEIG ? STRICK[i][k] + dreh[k] : t < LANDE ? n : mix(n, mix(JUBEL[i][k], KURBEL[i][k], zug) + dreh[k], froh)))];
  });
  const n = t - 0.11, sy = 1 - 0.2 * sin(n * 34) * Math.exp(-abs(n) * 13);
  return { x, y: -430 * (1 - clamp(t / 0.11, 0, 1) ** 2), sy, wipp, zug, arme, pulli: p, jubelt: t > LANDE && !zug };
}
function arm(c, m, i, col, nadelWinkel) {
  const a = m.arme[i], [[sx, sy], [ex, ey, x, y]] = a, pfad = linie(...a), w = Math.atan2(y - ey, x - ex), schulter = ell(sx, sy + 3, 21, 22);
  if (m.jubelt) nadel(c, x, y, nadelWinkel, 50);
  shape(c, schulter, INK, INK, 8); rohr(c, pfad, 30, col); shape(c, schulter, col, null);
  bei(c, x, y, w, 1, () => { shape(c, box(-23, -20, 15, 40, 6), "#b48cf5"); shape(c, ell(0, 0, 16), TEINT); });
}
const beiOma = (c, s, m, fn) => bei(c, m.x, m.y, 0, s.seite, () => { c.rotate(m.wipp); fn(); }, m.sy);
/** Pulli und vorderer Arm: beim Überstülpen vor den Spielern */
function vorn(c, s, m) {
  const [a, b] = m.arme.map(w => w[1].slice(2)), z = sin(s.t * 58) * 0.09;
  bei(c, 0, m.y, 0, 1, () => malePulli(c, s, m.pulli));
  beiOma(c, s, m, () => {
    if (s.t < ZEIG) { nadel(c, ...a, z - 0.05, 112); nadel(c, ...b, 3.7 - z * 3, 88); }
    arm(c, m, 0, JACKE, -1.75); if (s.t < LANDE) shape(c, ell(...b, 16), TEINT);
  });
}
const haelt = s => s.t >= ZEIG && s.t < LANDE;

// --- Die Spieler ---
/** Reaktion für beide: Sie staunen hoch; ab dem Wurf ist der echte Spieler aus dem Bild und spieler() zeichnet ihn */
const imPulli = schuetze => (p, r, k, e, s) => {
  const i = schuetze ? s.i : 1 - s.i; s.leute[i] = { p, r }; s.orte[i] = abstand(s, p.x);   // er rutscht noch, der Pulli folgt ein Bild später
  if (s.t < ZEIG || s.deck < 0.5) return {};
  return s.t < WURF ? { mood: "happy", feet: true, face: c => kuller(c, p, r, -1) } : { dx: 5000, dy: 5000, feet: true };
};
/** Spieler im Pulli (Weltmaße): Er rutscht darunter, der Kopf ploppt aus seinem Kragen, sinkt mit dem Pulli auf den Schuh und hopst zurück an seinen Platz */
function spieler(c, s, i) {
  const t = s.t; if (!s.leute[i] || t < WURF || s.deck < 0.5) return;   // drawHead blendet nicht mit
  const { p, r } = s.leute[i], g = r / 50, u = ribbel(s), l = lagePulli(s), hals = G + (l.y - KRAGEN * l.g * l.q) * s.gr, drin = t >= LANDE;
  const ziel = platzVon(s, i === s.i ? -s.gegnerSeite : s.gegnerSeite), x = torlinie(s) + s.dir * mix(s.orte[i], ziel, ab(t, WURF, LANDE - WURF));
  // im Sprung sinkt er schon vor dem Pulli zum Kragen
  const y = drin ? hals - r * mix(0.05, 0.8, 1 - feder(t - LANDE + 0.01, 16, 34)) : p.y + max(0, G - (LUFT + KRAGEN * weite(s)) * s.gr - p.y) * ab(t, DRUEBER, LANDE - DRUEBER);
  const blick = !drin ? -1 : t < LACH || (t > ZIEH && u < 1) ? 1 : 0;
  bei(c, x, y + r, drin ? sin((t - LACH) * 22) * 0.08 : 0, 1, () => {
    drawHead(c, i === s.i ? s.ch : s.gegner, 0, -r, r, { dir: p.dir, mood: "happy", look: 0, t }); if (blick) kuller(c, { x: 0, y: -r, dir: p.dir }, r, blick);
  });
  bei(c, x, drin ? G : min(G, y + r * 1.6), 0, g * p.dir, () => {
    shape(c, form([-24, -4], [-22, -25], [-10, -31, 2, -25], [12, -17, 26, -15], [34, -11, 32, -4]), i ? COL.p2 : COL.p1, INK, L); shape(c, box(-25, -9, 59, 9, 4), "#fff", INK, 4);
  }, g);
  if (drin) bei(c, x, hals, 0, weite(s) * s.gr * mix(1, 0.92, u), () => kragen(c, s));
}

export default {
  vorschau: [340, 1340],
  dur: ENDE, still: 1, hoch: HOCH, react: { opp: imPulli(false), me: imPulli(true) },
  start(s) {
    // Abstände zum Tor: Pulli zwischen beiden, im Bild und nicht zu weit vom Gegner
    s.leute = []; s.orte = s.pos.map(p => abstand(s, p)); const ich = s.orte[s.i], er = s.orte[1 - s.i], x = clamp(er + clamp((ich - er) / 2, -140, 140), 150, 1130);
    s.pulliX = x; s.gegnerSeite = er > ich ? 1 : -1; let best = Infinity; const fehlt = (d, soll) => max(0, soll - abs(d));
    // Oma sitzt, wo sie am wenigsten stört: am Pulli, dann am Schützen, zuletzt der Weg
    for (let O = 170; O <= 1000; O += 15) {
      const n = abs(O - x) + fehlt(O - x, (180 + 145 * weite(s)) * s.gr) * 40 + fehlt(O - ich, 180 * s.gr + 60) * 8
        + ((ich - O) * (ich - x) < 0 ? 200 : 0);
      if (n < best) { best = n; s.omaX = O; }
    }
    s.seite = x > s.omaX ? 1 : -1;
  },
  back(c, s, a) {
    const t = s.t, m = lageOma(s), u = ribbel(s), p = m.pulli, [, , hx, hy] = m.arme[0][1];
    einmal(s, "landet", LANDE, () => a.shake(12)); einmal(s, "plumps", UNTEN, () => a.shake(5));
    c.globalAlpha = clamp(s.deck * 8 - 0.8, 0, 1);   // „Weniger Bewegung“: erst mit dem Pulli ist der Kopf oben
    feld(c, s, () => {
      schatten(c, m.x, 160 + m.y * 0.25, 13);
      beiOma(c, s, m, () => {
        const amKopf = fn => bei(c, 2, -204, t < ZEIG ? 0.1 : sin(t * 22) * 0.05 - 0.08, 0.94, fn);
        for (const w of m.arme) { saum(c, linie(...w), 32); saum(c, ell(...w[1].slice(2), 16)); }
        amKopf(() => { saum(c, DUTT); saum(c, SCHOPF); });
        arm(c, m, 1, "#6b3fbd", -1.3); sitzt(c); amKopf(() => kopf(c, t < ZEIG ? 0 : t < LANDE ? 1 : t > LACH && t < ZIEH ? 2 : 3));
      });
      // Das Knäuel wächst; der Faden liegt locker, dann spannt er über Omas Hand
      const r = 34 + 32 * smooth(u), kx = m.x - s.seite * (100 + u * 20), ky = m.y - r;
      if (!haelt(s)) vorn(c, s, m);
      if (t > LANDE && u < 1) rohr(c, q => {
        const ex = p.x - s.seite * 134 * p.g; q.moveTo(kx, ky + r - 6);
        if (m.zug > 0.5) { q.lineTo(m.x + s.seite * hx, hy); q.lineTo(ex, -LUFT); }
        else q.bezierCurveTo(m.x, -60, m.x, 40, ex, -10);
      }, 7, s.col);
      bei(c, kx, ky, (t < ZEIG ? t : ZEIG + u * 0.3) * 14 * s.seite, r / 48, () => knaeuel(c, s.col));
    });
  },
  front(c, s) {
    for (const i of [0, 1]) spieler(c, s, i);
    if (haelt(s)) feld(c, s, () => vorn(c, s, lageOma(s)));
  },
};
