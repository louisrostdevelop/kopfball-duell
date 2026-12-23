// Hamster-Kraftwerk: Der Hamster rennt, bis die Riesenbirne angeht. Der Schwung reißt ihn einmal im Rad herum, dann springt der Strom
// zurück und POFF: Er platzt zur riesigen Fellkugel auf, das Rad kippt um und kreist als Hula-Hoop-Reifen um seinen Bauch. Ist die Birne
// durchgebrannt, rutscht der Reifen herunter, und er springt über alle hinweg ins Tor.
import { INK, L, TAU, at, auge, aus, back, blit, box, clamp, einmal, ell, eo, feld, glow, inside, layer, mix, poly, rng, rohr, shade, shape, smooth, star, strich, GOAL_W, W } from "/skizzen/h.js";

const AN = 0.62, POFF = 0.82, PLOPP = 1.17, WEG = 1.38;   // Licht an, Hamster geladen, Birne durchgebrannt, Sprung ins Tor
const RR = 130, RY = -152, KY = -146, BAUCH = -92;       // Rad: Radius und Mitte; Mitte der Fellkugel; Höhe des Reifens. Nichts steht höher als 300: Luft bis zum Band
const F = "#f79a2e", D = "#c4661a", M = "#ffbd62", H = "#fff1d6", R = "#ff8fa6", GELB = "#ffe14d", HOLZ = "#8a5a33", STROM = "#8ff3ff", RUSS = "#4a4f63";

const pfote = (c, x, y, rot = 0, r = 12) => shape(c, ell(x, y, r * 1.25, r * 0.9, rot), R, INK, 4);
const schatten = (c, x, b) => { c.fillStyle = "rgba(8,10,44,.28)"; c.beginPath(); c.ellipse(x, 0, b, b * 0.13, 0, 0, TAU); c.fill(); };

/** Weltabstand von Hamster und Birne zur Torlinie: so, dass beide möglichst frei neben den Spielern stehen */
function platz(s) {
  const tor = s.dir > 0 ? GOAL_W : W - GOAL_W, zu = (x, b) => s.pos.reduce((n, p) => n + Math.max(0, b + 58 / s.ende - Math.abs((p - tor) * s.dir / s.ende - x)), 0);
  let best = 1e9;
  for (let x = 225; x * s.ende <= 930; x += 15) for (let b = 120; b * s.ende <= 1040; b += 15) {
    const n = zu(x, 165) * 1.5 + zu(b, 96) + (x + b) * 0.02; if (Math.abs(x - b) >= 345 && n < best) { best = n; s.X = x * s.ende; s.B = b * s.ende; }
  }
}
/** Comic-Wolke mit Schattenseite, Mitte 0,0, etwa 120 breit; ton: "staub" oder "rauch" */
const wolke = (c, x, y, gr, ton) => gr > 0.02 && at(c, x, y, 0, gr, () => blit(c, layer("hk-" + ton, -72, -56, 72, 46, q => {
  const ballen = [[-38, 10, 24], [-12, -14, 32], [24, -8, 27], [44, 14, 19], [4, 16, 24]], [hell, dunkel] = ton === "rauch" ? ["#8c93ab", "#646b86"] : ["#fff", "#c9d3ea"];
  const alle = (dx, dy, dr) => u => { for (const [bx, by, r] of ballen) { u.moveTo(bx + dx + r + dr, by + dy); u.arc(bx + dx, by + dy, r + dr, 0, TAU); } };
  shape(q, alle(0, 0, 5), INK, null); shape(q, alle(0, 0, 0), dunkel, null); inside(q, alle(0, 0, 0), () => shape(q, alle(-5, -9, -2), hell, null));
})));
/** Staub quillt seit k Sekunden links und rechts unter etwas Schwerem hervor */
const staub = (c, x, b, k) => { if (k > 0 && k < 0.34) for (const f of [-1, 1]) for (const [weit, gr] of [[1, 0.62], [0.55, 0.42]]) wolke(c, x + f * (b + 62 * weit * eo(k / 0.34)), -16 - k * 50 * (2 - weit), gr * eo(k / 0.07) * (1 - smooth((k - 0.14) / 0.2)), "staub"); };

// ---------- Hamster ----------
/** Läufer von der Seite, Füße bei y = 62; w Schrittphase, eile 0..1: aus vier Beinen werden zwei Wirbel */
function laeufer(c, w, t, eile, col) {
  const wirbel = smooth((eile - 0.4) / 0.2);
  const bein = (x, ph, farbe) => {
    const p = w + ph, fx = x + Math.cos(p) * 34, fy = 46 + Math.max(-0.5, Math.sin(p)) * -22;
    rohr(c, q => { q.moveTo(x, 26); q.lineTo(fx, fy); }, 15, farbe); pfote(c, fx + 4, fy + 4);
  };
  // Wischkreis mit Bewegungsstrichen, darin ein klar gezeichnetes Bein
  const kreis = (x, ph) => at(c, x, 40, 0, 1, () => {
    const p = w + ph; c.globalAlpha *= wirbel;
    shape(c, ell(0, 0, 40, 34), "rgba(255,205,130,.62)", null);
    for (const [r, l, b] of [[37, 2.5, 6], [26, 1.9, 5], [15, 1.4, 4]]) for (const d of [0, Math.PI]) { c.beginPath(); c.ellipse(0, 0, r, r * 0.85, 0, p + d - l, p + d - 0.4); strich(c, b, d ? D : "#fff"); }
    rohr(c, q => { q.moveTo(0, -16); q.lineTo(Math.cos(p) * 32, Math.sin(p) * 27); }, 15, F); pfote(c, Math.cos(p) * 38, Math.sin(p) * 32, p + Math.PI / 2, 14);
  });
  if (wirbel < 1) { bein(-34, 2.6, D); bein(34, 0.4, D); }
  at(c, eile * 10, Math.sin(w * 2) * 4 - eile * 14, 0.02 + eile * 0.1, 1, () => {
    for (const f of [0, 1]) rohr(c, q => { q.moveTo(0, -48); q.quadraticCurveTo(-24, -62 + f * 14, -46 - eile * 14, -58 + f * 20 + Math.sin(t * 30 + f * 2) * 7); }, 9, col);
    blit(c, layer("hk-lauf" + col, -104, -100, 112, 60, q => {
      shape(q, ell(-84, 0, 12, 10), R, INK, 4);
      for (const [x, y] of [[8, -64], [42, -72]]) { shape(q, ell(x, y, 15, 21, -0.5), F, INK, L); shape(q, ell(x + 1, y + 2, 7, 12, -0.5), R, null); }
      const leib = u => { u.moveTo(-30, 48); u.bezierCurveTo(-86, 50, -94, -12, -62, -34); u.bezierCurveTo(-42, -48, -16, -46, 2, -54); u.bezierCurveTo(24, -78, 68, -72, 82, -40); u.bezierCurveTo(106, -34, 106, -6, 86, 4); u.bezierCurveTo(78, 34, 40, 46, 4, 48); u.closePath(); };
      shape(q, leib, F, null);
      inside(q, leib, () => {
        shape(q, ell(-58, -26, 52, 15, -0.5), D, null); shape(q, ell(-6, 50, 70, 22), H, null); shape(q, ell(68, 10, 40, 27), H, null); shape(q, ell(-34, 8, 24, 22), M, null);
        q.beginPath(); q.moveTo(-4, -46); q.quadraticCurveTo(44, -64, 92, -42); strich(q, 21, INK); strich(q, 12, col);
      });
      shape(q, leib, null, INK, L + 1);
      auge(q, 76, -25, 12, 0.35); auge(q, 47, -24, 17, 0.4);
      shape(q, ell(34, 4, 12, 8), "rgba(255,90,110,.55)", null); shape(q, ell(100, -20, 9, 8), "#ff5f86", INK, 4);
      shape(q, u => { u.moveTo(56, 6); u.quadraticCurveTo(74, 10, 88, 0); u.quadraticCurveTo(88, 28, 70, 29); u.quadraticCurveTo(56, 26, 56, 6); u.closePath(); }, "#7a1f35", INK, 4);
      shape(q, box(75, 5, 10, 11, 2), "#fff", INK, 3);
      shape(q, ell(58, 25, 16, 7, -0.3), "#ff7d9c", INK, 4);
    }));
  });
  if (wirbel < 1) { bein(-42, 5.6, F); bein(42, 3.4, F); }
  if (wirbel > 0) { kreis(-46, 0); kreis(42, 2.2); }
  const n = Math.round(2 + eile * 3);
  for (let k = 0; k < n; k++) { const q = (t * 2.6 + k / n) % 1; at(c, -34 - q * 52, -70 - Math.sin(q * 3) * 18 + (k % 3) * 9, -1.1, 1.3 - q * 0.6, () => shape(c, u => { u.moveTo(0, -13); u.quadraticCurveTo(10, 4, 0, 7); u.quadraticCurveTo(-10, 4, 0, -13); }, "#8fdcff", INK, 3)); }
}

/** Gesicht von vorn: blick -1..1, lid 0..1 geschlossen, staun: kleiner runder Mund statt Grinsen */
function gesicht(c, blick, lid, staun) {
  for (const f of [-1, 1]) shape(c, ell(f * 52, 12, 13, 9), "rgba(255,90,110,.6)", null);
  if (staun) shape(c, ell(0, 27, 11, 13), "#7a1f35", INK, 4);
  else {
    shape(c, q => { q.moveTo(-32, 9); q.quadraticCurveTo(0, 18, 32, 9); q.quadraticCurveTo(30, 47, 0, 48); q.quadraticCurveTo(-30, 47, -32, 9); q.closePath(); }, "#7a1f35", INK, 4);
    shape(c, ell(0, 40, 14, 6), "#ff7d9c", null);
    for (const x of [-15, 3]) shape(c, box(x, 13, 12, 15, 2), "#fff", INK, 3);   // Zahnlücke
  }
  for (const f of [-1, 1]) {
    const r = f < 0 ? 27 : 22, x = f * 27;
    if (lid > 0.5) { c.beginPath(); c.arc(x, -18, r * 0.7, 3.5, 5.9); strich(c, 7, INK); continue; }
    shape(c, ell(x, -23, r, r * 1.08), "#fff", INK, L); shape(c, ell(x + blick * r * 0.45, -22, staun ? 11 : 7), INK, null); shape(c, ell(x + blick * r * 0.45 + 3, -25, 2.5), "#fff", null);
  }
  shape(c, ell(0, 4, 10, 7), "#ff5f86", INK, 4);
}

/** Beim Überschlag: von vorn, alle viere von sich gestreckt */
function strecker(c) {
  for (const f of [-1, 1]) for (const [x, y, x2, y2, r] of [[26, 38, 66, 74, 16], [44, -4, 92, -40, 13]]) { rohr(c, q => { q.moveTo(f * x, y); q.lineTo(f * x2, y2); }, 17, F); pfote(c, f * x2 * 1.05, y2 * 1.06, f * 0.7, r); }
  blit(c, layer("hk-vorn", -80, -90, 80, 72, q => {
    for (const f of [-1, 1]) { shape(q, ell(f * 42, -56, 20, 22), F, INK, L); shape(q, ell(f * 42, -54, 10, 12), R, null); }
    const leib = ell(0, 0, 70, 65);
    shape(q, leib, F, null); inside(q, leib, () => { shape(q, ell(0, -68, 16, 26), D, null); shape(q, ell(0, 40, 56, 40), H, null); }); shape(q, leib, null, INK, L + 1);
  }));
  gesicht(c, 0, 0, false);
}

/** Zackiger Fellrand */
const fell = (r, n, tief, seed) => c => {
  const z = rng(seed), p = (w, l) => [Math.cos(w) * l, Math.sin(w) * l]; c.moveTo(r, 0);
  for (let k = 0; k < n; k++) { const m = (k + 0.5) / n * TAU, l = r + tief * z(0.6, 1.25); c.quadraticCurveTo(...p(m - 0.03, r * 1.03), ...p(m, l)); c.quadraticCurveTo(...p(m + 0.03, r * 1.03), ...p((k + 1) / n * TAU, r)); }
  c.closePath();
};
/** Fellkugel, Mitte 0,0; die Fellschichten zittern gegeneinander. schein -1..1: Kantenlicht der Birne von links oder rechts */
function kugel(c, { zit, winken, blick, lid, staun, schein }) {
  for (const f of [-1, 1]) at(c, f * 104, -6, f * (-0.55 + (f > 0 ? winken : -winken) * 0.4), 1, () => { rohr(c, q => { q.moveTo(0, 0); q.lineTo(f * 58, 0); }, 19, F); pfote(c, f * 64, 0, 0, 17); });
  at(c, 0, 0, zit * 0.035, 1 + zit * 0.012, () => {
    blit(c, layer("hk-fell", -160, -160, 160, 160, q => {
    for (const f of [-1, 1]) { shape(q, ell(f * 72, -108, 27, 31, f * 0.5), F, INK, L); shape(q, ell(f * 73, -110, 14, 17, f * 0.5), R, null); }
    shape(q, fell(118, 23, 26, 7), F, INK, L + 1);
    inside(q, fell(118, 23, 26, 7), () => { q.beginPath(); q.arc(-14, -20, 168, 0, TAU); strich(q, 54, D); });
    }));
    if (schein) { c.globalAlpha *= Math.abs(schein); const f = Math.sign(schein); blit(c, layer("hk-schein" + f, -160, -160, 160, 160, q => inside(q, fell(114, 23, 24, 7), () => { q.beginPath(); q.arc(-f * 52, 10, 180, 0, TAU); strich(q, 50, "#fff08a"); }))); }
  }, 1 - zit * 0.012);
  at(c, -4, -6, -zit * 0.06, 1, () => blit(c, layer("hk-fell2", -130, -130, 130, 130, q => { shape(q, fell(92, 21, 24, 12), M, null); q.translate(4, 40); shape(q, fell(62, 19, 20, 5), H, null); })));
  at(c, 0, -14, zit * 0.02, 1.25, () => gesicht(c, blick, lid, staun));
}

// ---------- Rad, Birne, Kabel ----------
function rad(c, rot, col, eile) {
  shape(c, ell(0, 0, RR), "rgba(222,238,255,.5)", null);
  // jede Speiche zieht einen Schweif, je schneller, desto breiter
  c.fillStyle = "rgba(255,255,255,.5)"; for (let k = 0; k < 6; k++) { const w = rot + k * TAU / 6; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, RR - 14, w - 0.55 * eile, w); c.fill(); }
  at(c, 0, 0, rot, 1, () => blit(c, layer("hk-rad" + col, -RR - 20, -RR - 20, RR + 20, RR + 20, q => {
    q.beginPath(); for (let k = 0; k < 3; k++) { const w = k / 3 * Math.PI, x = Math.cos(w) * RR, y = Math.sin(w) * RR; q.moveTo(x, y); q.lineTo(-x, -y); } strich(q, 8, "#7185b8");
    q.beginPath(); q.arc(0, 0, RR, 0, TAU); strich(q, 30, INK); strich(q, 20, col);
    q.beginPath(); for (let k = 0; k < 20; k++) { const w = k / 20 * TAU; q.moveTo(Math.cos(w) * (RR - 10), Math.sin(w) * (RR - 10)); q.lineTo(Math.cos(w) * (RR + 10), Math.sin(w) * (RR + 10)); } q.lineCap = "butt"; strich(q, 7, "#fff");
  })));
}
/** Dasselbe Rad als Reifen: halb = 0 hinter, 1 vor dem Bauch */
function reifen(c, rx, ry, dreh, col, halb) {
  c.beginPath(); c.ellipse(0, 0, rx, ry, 0, halb ? 0 : Math.PI, halb ? Math.PI : TAU); strich(c, 30, INK); strich(c, 20, halb ? col : shade(col, -0.3));
  c.beginPath(); for (let k = 0; k < 20; k++) { const w = (k / 20 * TAU + dreh) % TAU; if (w < Math.PI === !!halb) { const x = Math.cos(w), y = Math.sin(w), dx = x * 9 * ry / rx, dy = mix(9, y * 9, ry / rx); c.moveTo(x * rx - dx, y * ry - dy); c.lineTo(x * rx + dx, y * ry + dy); } }
  c.lineCap = "butt"; strich(c, 6, "#fff"); c.lineCap = "round";
}
/** Ständer; fall 0..1: ohne Rad klappen die Beine auseinander */
function staender(c, x, fall) {
  c.save(); c.globalAlpha *= 1 - fall ** 3;
  for (const f of [-1, 1]) at(c, x + f * 100, -6, f * fall * 1.05, 1, () => rohr(c, q => { q.moveTo(0, 0); q.lineTo(-f * 100, RY + 6); }, 13, "#8fa0c4"));
  c.restore();
}

/** Glühbirne, Fassung bei 0,0, Kolben bis -215; glut 0..1 im Draht, an 0..1; hin: durchgebrannt, verrußt und mit Sprung */
function birne(c, glut, an, hin) {
  const glas = u => { u.moveTo(-34, -26); u.bezierCurveTo(-36, -66, -86, -74, -86, -128); u.bezierCurveTo(-86, -240, 86, -240, 86, -128); u.bezierCurveTo(86, -74, 36, -66, 34, -26); u.closePath(); };
  const bild = (art, rand, mitte) => layer("hk-birne" + art, -96, -222, 96, 14, q => {
    shape(q, glas, rand, null); inside(q, glas, () => shape(q, ell(-8, -136, 62), mitte, null));
  });
  blit(c, hin ? bild("hin", RUSS, "#7d849c") : bild("aus", "#a9c3dc", "#cfe2f2")); if (an > 0) { c.save(); c.globalAlpha *= an; blit(c, bild("an", "#ffe24a", "#fffbd0")); c.restore(); }
  if (glut > 0) inside(c, glas, () => glow(c, 0, -116, 40 + 70 * glut, "255,150,30", glut));
  const draht = hin ? q => { q.moveTo(-16, -26); q.lineTo(-30, -96); q.lineTo(-48, -84); q.moveTo(16, -26); q.lineTo(28, -70); q.lineTo(44, -56); } : q => { q.moveTo(-16, -26); q.lineTo(-30, -106); q.lineTo(-15, -136); q.lineTo(0, -108); q.lineTo(15, -136); q.lineTo(30, -106); q.lineTo(16, -26); };
  c.beginPath(); draht(c); strich(c, 13, INK); strich(c, 6, an > 0.3 ? "#ff8a1c" : glut > 0.6 ? "#ffd23c" : glut > 0.05 ? "#ff8a1c" : HOLZ);
  blit(c, layer("hk-fassung", -96, -224, 96, 14, q => {
    q.beginPath(); q.arc(0, -128, 66, 3.4, 4.3); strich(q, 12, "rgba(255,255,255,.9)"); shape(q, glas, null, INK, L + 1);
    shape(q, box(-38, -32, 76, 40, 8), "#dbe4f4", INK, L); q.beginPath(); q.moveTo(-35, -18); q.lineTo(35, -14); q.moveTo(-35, -5); q.lineTo(35, -1); strich(q, 5, "#6f80a6");
  }));
  if (hin) { c.beginPath(); for (const [x, y] of [[26, -208], [12, -180], [34, -164], [16, -138], [40, -116]]) c.lineTo(x, y); c.moveTo(34, -164); c.lineTo(62, -156); strich(c, 11, INK); strich(c, 4, "#fff"); }
}

/** Vom Kästchen am Rad zur Birne laufen die Stromkugeln immer schneller, beim Rückschlag kommt eine große blaue zurück */
function kabel(c, s, X, B) {
  const t = s.t, d = Math.sign(B - X), von = X + d * 100, bis = B - d * 34, ort = q => [mix(von, bis, q), -10 + 30 * Math.min(1, Math.sin(q * Math.PI) * 2.4) + Math.sin(q * 16) * 4];
  c.save(); c.globalAlpha *= smooth(t / 0.2) * aus(s, 0.16); rohr(c, q => { for (let i = 0; i <= 24; i++) q.lineTo(...ort(i / 24)); }, 11, "#5d6fb0");
  shape(c, box(von - 19, -36, 38, 36, 7), "#dbe4f4", INK, L); shape(c, ell(von, -18, 7), t > AN && t < PLOPP ? GELB : "#6f80a6", INK, 3);
  const kugeln = (q, r, col, rgb) => { if (q <= 0 || q >= 1) return; const [x, y] = ort(q); glow(c, x, y, r * 2.8, rgb, 0.9); shape(c, star(x, y, r * 0.62, r * 1.3, 4, t * 5), col, INK, 4); };
  if (t < AN) for (const t0 of [0.12, 0.26, 0.39, 0.49]) kugeln((t - t0) / (0.19 - t0 * 0.13), 20, GELB, "255,226,90");
  kugeln(1 - (t - POFF + 0.15) / 0.15, 30, STROM, "120,235,255"); c.restore();
}
const blitz = (c, x, y, rot, sc) => at(c, x, y, rot, sc, () => shape(c, poly([[4, -36], [-19, 5], [-3, 5], [-9, 36], [19, -9], [3, -9], [16, -36]]), STROM, INK, L + 1));
const licht = t => smooth((t - AN) / 0.05) * (1 - smooth((t - PLOPP) / 0.04));

export const react = {
  // So hell, dass dem Gegner eine Sonnenbrille auf die Nase fällt; geht das Licht aus, hüpft sie wieder weg
  blenden: (p, r, k, e) => {
    const an = clamp(k / 0.13, 0, 1), ab = clamp((k - PLOPP + AN) / 0.2, 0, 1); if (ab >= 1) return {};
    return {
      rot: -p.dir * 0.08 * Math.sin(an * Math.PI),
      front: ctx => {
        ctx.save(); ctx.globalAlpha = e * (1 - ab); ctx.translate(p.x + p.dir * r * 0.14, p.y - (1 - an * an) * r * 1.6 - ab * r * 1.2 - Math.sin(clamp((k - 0.13) / 0.14, 0, 1) * Math.PI) * r * 0.12); ctx.rotate(ab * 1.2); ctx.scale(r / 50 * p.dir, r / 50); ctx.lineCap = ctx.lineJoin = "round";
        ctx.beginPath(); ctx.moveTo(-50, -12); ctx.lineTo(36, -12); strich(ctx, 8, INK);
        for (const x of [-32, 3]) { shape(ctx, box(x, -13, 31, 25, [4, 4, 13, 13]), "#1d2747", INK, 4); ctx.beginPath(); ctx.moveTo(x + 8, 3); ctx.lineTo(x + 17, -7); strich(ctx, 4, GELB); }
        ctx.restore();
      },
    };
  },
};

/** Fellkugel von POFF bis ins Tor */
function fellkugel(c, s, a, X, seite) {
  const t = s.t, k = t - POFF, ruhig = a.calm, geladen = t < PLOPP, auf = ruhig ? 1 : back((k - 0.02) / 0.15), nach = Math.max(0, k - 0.1), feder = ruhig ? 0 : Math.exp(-nach * 7) * Math.sin(nach * 38) * 0.1;
  // Abgang: tief in die Knie, dann ein hoher Bogen mit Salto hinter den Köpfen ins Tor
  const hocke = Math.sin(clamp((t - WEG + 0.09) / 0.1, 0, 1) * Math.PI) * 0.2, flug = clamp((t - WEG) / 0.2, 0, 1), hoch = Math.sin(flug * Math.PI) ** 0.7, klein = smooth(flug / 0.2), wiegen = ruhig || !geladen ? 0 : Math.cos(k * 13) * 9 * auf;
  const gr = mix(0.66, 1, auf) * mix(1, 0.56, klein), x = mix(X, -80, flug), y = mix(mix(-112, KY, auf), -84, klein) - 86 * hoch + hocke * 110;
  schatten(c, x, 135 * gr * (1 - hoch * 0.4));
  if (!flug) for (const f of [-1, 1]) { rohr(c, q => { q.moveTo(X + f * 37 + wiegen, -52); q.lineTo(X + f * 46, -18); }, 22, F); pfote(c, X + f * 53, -10, 0, 20); }
  at(c, x + wiegen, y, wiegen * 0.004 - flug * TAU * 1.1, gr * (1 - feder + hocke), () => {
    if (flug) for (const f of [-1, 1]) pfote(c, f * 46, 134, 0, 20);
    const froh = t > WEG - 0.06;
    kugel(c, { zit: ruhig || !geladen ? 0 : Math.sin(t * 34), winken: ruhig || froh ? 1 : geladen ? Math.sin(t * 17) : -1, blick: !geladen || k < 0.15 ? seite : 0, lid: !ruhig && (froh || t > 1.03 && t < 1.09) ? 1 : 0, staun: !geladen && !froh, schein: seite * licht(t) });
  }, gr * (1 + feder - hocke));
}

export default {
  dur: 1.6, still: 1.08, hoch: 362, react: { opp: ["blenden", AN] },
  start(s) { platz(s); },
  back(c, s, a) {
    const t = s.t, g = back(t / 0.32), k = t - POFF, an = licht(t), ruhig = a.calm, X = s.X / s.gr, B = s.B / s.gr, seite = Math.sign(B - X), hin = t >= PLOPP; if (g < 0.03) return;
    einmal(s, "an", AN, () => a.shake(10));
    einmal(s, "poff", POFF, () => a.shake(20));
    einmal(s, "plopp", PLOPP, () => a.shake(7));
    feld(c, s, () => {
      // vor dem Licht wird es etwas dunkler, damit es knallt
      const dunkel = 0.3 * smooth((t - 0.27) / 0.27) * (1 - smooth((t - AN) / 0.04)); if (dunkel > 0.01) { c.fillStyle = `rgba(8,10,44,${dunkel})`; c.fillRect(-2500, -1500, 5000, 2200); }

      // Birne: der Draht glüht in drei Stufen auf
      const glut = [0.31, 0.42, 0.52].reduce((n, t0) => n + smooth((t - t0) / 0.04) / 3, 0) * (hin ? 0 : 1), knall = clamp((t - (hin ? PLOPP : AN)) / 0.24, 0, 1), pop = 1 + 0.22 * Math.sin(knall * TAU * 0.75) * (1 - knall), klein = aus(s, 0.16);
      if (an > 0.02) {
        c.save(); c.globalAlpha *= an; c.translate(B, -140); const w0 = ruhig ? 0 : t * 0.5;
        const strahl = c.createRadialGradient(0, 0, 60, 0, 0, 430); strahl.addColorStop(0, "rgba(255,240,130,.55)"); strahl.addColorStop(1, "rgba(255,240,130,0)"); c.fillStyle = strahl; c.beginPath(); for (let i = 0; i < 11; i++) { const w = i / 11 * TAU + w0, l = 430 * eo((t - AN) / 0.16); c.moveTo(0, 0); c.lineTo(Math.cos(w) * l, Math.sin(w) * l); c.lineTo(Math.cos(w + 0.27) * l, Math.sin(w + 0.27) * l); } c.fill();
        glow(c, 0, 0, 300, "255,226,90", 0.95); glow(c, 0, 140, 420, "255,236,120", 0.6, 0.18);
        c.beginPath(); for (let i = 0; i < 11; i++) { const w = -Math.PI / 2 + (i - 5) * 0.43, l = (i % 2 ? 134 : 148) + (ruhig ? 0 : Math.sin(t * 12 + i * 2) * 6); c.moveTo(Math.cos(w) * 112, Math.sin(w) * 112); c.lineTo(Math.cos(w) * l, Math.sin(w) * l); } strich(c, 19, INK); strich(c, 10, GELB); c.restore();
      }
      schatten(c, B, 62 * klein); kabel(c, s, X, B);
      at(c, B, -6, t < AN ? Math.sin(t * 46) * 0.035 * glut : 0, 1.04 * g * klein * (2 - pop), () => birne(c, glut, an, hin), 1.04 * g * klein * pop);
      // Rauch pufft oben heraus und steigt in zwei Ballen auf
      if (hin) for (const [x, y, gr, t0] of [[-14, -228, 1, 0], [52, -250, 0.6, 0.07]]) { const q = t - PLOPP - t0; wolke(c, B + x + q * 60, y - q * 60, gr * back(q / 0.12) * klein, "rauch"); }
      if (!ruhig) { staub(c, X, 105, t - 0.04); staub(c, B, 40, t - 0.04); }

      if (k < 0) {
        const eile = smooth((t - 0.18) / 0.36), lauf = 5 * t + 15 * t * t; schatten(c, X, 125 * g);
        at(c, X, 0, Math.sin(t * 41) * 0.03 * eile, g, () => {
          staender(c, 0, 0);
          at(c, 0, RY, 0, 1, () => {
            c.scale(seite, 1); rad(c, lauf, s.col, eile);
            if (t < AN) at(c, 0, 46, 0, 1.12, () => laeufer(c, 34 * t + 16 * t * t, t, eile, s.col));
            else {
              const q = (t - AN) / (POFF - AN), w = Math.PI / 2 + TAU * (0.35 * q + 0.65 * q * q);
              c.beginPath(); for (const d of [58, 82, 106]) { c.moveTo(Math.cos(w - 2.4) * d, Math.sin(w - 2.4) * d); c.arc(0, 0, d, w - 2.4, w - 0.8); } strich(c, 10, "rgba(255,255,255,.9)");
              at(c, Math.cos(w) * 40, Math.sin(w) * 40, w - Math.PI / 2, 1.18, () => strecker(c));
            }
          });
        });
        return;
      }

      // Das Rad kippt nach vorn um: Die hintere Hälfte sinkt hinter ihm herab, die vordere bleibt unter dem Gesicht. Ohne Strom rutscht es zu Boden
      const kipp = ruhig ? 1 : smooth(k / 0.12), liegt = smooth((t - PLOPP - 0.06) / 0.1), hula = ruhig ? 0.6 : k * 13, kreist = kipp * (1 - liegt);
      const gurt = halb => at(c, X + (ruhig ? 0 : Math.cos(hula) * 8 * kreist), mix(mix(RY, BAUCH, kipp), -14, liegt), (ruhig ? -0.1 : Math.sin(hula) * 0.12) * kreist, klein, () => reifen(c, mix(RR, 146, kipp), mix(mix(RR, 32, kipp), 24, liegt), hula, s.col, halb));
      if (k < 0.15 && !ruhig) staender(c, X, eo(k / 0.15));
      gurt(0); if (t > WEG) gurt(1);
      fellkugel(c, s, a, X, seite);
      if (t <= WEG) gurt(1);
      if (!ruhig) staub(c, X, 120, k);
      // Blitze an beiden Ohren, abwechselnd groß und klein
      if (kipp === 1 && !hin) for (const f of [-1, 1]) blitz(c, X + f * 172, KY - 84, f * 0.6, 1.1 + (ruhig ? 0.15 : 0.25 * f * Math.sin(k * 15)));
    });
  },
  front(c, s, a) {
    const an = licht(s.t);
    if (an > 0.02 && a.hi) feld(c, s, () => glow(c, s.B / s.gr, -120, 460, "255,232,130", 0.1 * an));   // Lampenschein fällt auch auf die Spieler
  },
};

export const ton = ({ osc, noise }) => {
  for (const t of [0.12, 0.3, 0.44, 0.55]) osc("triangle", 500 + t * 900, 760 + t * 1300, 0.05, 0.16, t);   // Rad quietscht immer schneller
  osc("sawtooth", 70, 210, 0.38, 0.07, 0.24);
  for (const f of [1046, 1568]) osc("sine", f, f, 0.4, 0.13, AN);
  noise(0.28, 0.5, "lowpass", 1500, 0.8, POFF, 260); osc("sine", 170, 60, 0.28, 0.65, POFF);
  for (const t of [0.18, 0.34]) osc("triangle", 300, 520, 0.1, 0.16, POFF + t);
  osc("sine", 700, 170, 0.09, 0.3, PLOPP); noise(0.22, 0.28, "bandpass", 900, 0.8, PLOPP, 300); osc("sine", 260, 900, 0.17, 0.2, WEG);
};
