// Freches Klo: sein Deckel ist der Mund. Es schlürft eine Papierbahn wie Spaghetti ein, der eingewickelte Gegner kreiselt dabei
// frei. Mit dicken Backen zieht es die eigene Spülung: Luftschlangen-Fontäne, und der Gegner trägt eine Riesenschleife
import {
  COL, ENDE, G, INK, TAU, abstand, auge, back, bei, blit, bogen, box, clamp, einmal, ell, eo, feder, feld, form, frei, gefuellt, inside, layer, linie, mix, poly, rand, rohr,
  schatten, shape, smooth, staub, strich, welt,
} from "../../zeichnen.js";

const { sin, cos, abs, floor, sign } = Math;
const KERAMIK = "#eef3ff", SCHATT = "#a8bce6", ROSA = "#ff5fa2", ROSA_D = "#d92f7c", WASSER = "#4fc3ff", SCHLUND = "#5b1433";
// Gegner ist eingewickelt, Schlürfen, Papier alle, Spülung gezogen, Schleife sitzt, Klo spült sich weg (Sekunden)
const WICKEL = 0.24, SCHLURF = 0.3, ALLE = 0.68, SPUCK = 0.86, SITZT = 1.02, SPUEL = 1.32;
const SCHARNIER = [-58, -160], MAUL = [104, -186];
/** Weich von 0 auf 1, während t von a nach b läuft */
const weich = (t, a, b) => smooth((t - a) / (b - a));
/** Umdrehungen des Gegners: läuft an und trudelt aus */
const kreisel = t => 3.5 * weich(t, SCHLURF - 0.04, ALLE + 0.1);

// --- Klopapier: weiß mit rosa Tupfen ---
/** Bahn entlang f(u) -> [x, y], halbe Breite b, n Stücke; lauf schiebt das Muster */
function bahn(c, f, b, n, lauf, lw = 5.5, col = "#fff", tupfen = ROSA) {
  const orte = Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n, [x, y] = f(u), [x1, y1] = f(u - 0.01), [x2, y2] = f(u + 0.01), d = b / (Math.hypot(x2 - x1, y2 - y1) || 1);
    return { x, y, nx: (y1 - y2) * d, ny: (x2 - x1) * d };
  });
  const streifen = (von, bis) => poly([...orte.map(o => [o.x + o.nx * von, o.y + o.ny * von]), ...orte.map(o => [o.x + o.nx * bis, o.y + o.ny * bis]).reverse()]);
  shape(c, streifen(-1, 1), col, null); shape(c, streifen(0.45, 1), "rgba(70,90,180,.25)", null);
  c.fillStyle = tupfen; c.beginPath();
  orte.forEach((o, i) => { const k = i + floor(lauf); if (k % 3 === 0) { c.moveTo(o.x, o.y); c.arc(o.x, o.y, b * 0.32, 0, TAU); } });
  c.fill(); shape(c, streifen(-1, 1), null, INK, lw);
}

/** Schleife um 0,0, 250 breit */
const schleife = c => blit(c, layer("klo-schleife", -135, -90, 135, 100, q => {
  const tupfen = l => { for (const [x, y] of l) shape(q, ell(x, y, 8), ROSA, null); };
  for (const f of [-1, 1]) bei(q, 0, 0, 0, f, () => {
    gefuellt(q, form([4, 0], [34, 30, 40, 84], [62, 66], [86, 82], [84, 34, 26, -10]), "#fff", () => {
      shape(q, ell(16, 16, 40, 24, 0.7), SCHATT, null); tupfen([[64, 52], [46, 34]]);
    });
    gefuellt(q, form([4, 0], [28, -80, 116, -108, 124, -44], [130, 24, 92, 52, 4, 6]), "#fff", () => {
      shape(q, form([0, 0], [40, 20, 110, 30, 130, -20], [130, 60], [0, 60]), "#cbd8f7", null);
      tupfen([[62, -58], [96, -62], [110, -30], [104, 6], [72, 18], [34, -40]]);
    });
    shape(q, form([8, -2], [44, -46, 92, -50, 94, -28], [90, -4, 50, 8, 8, -2]), ROSA_D, INK, 5);
  }, 1);
  gefuellt(q, box(-23, -28, 46, 50, 18), ROSA, () => { shape(q, box(-30, 4, 60, 30, 0), ROSA_D, null); shape(q, ell(-8, -14, 8, 5, -0.4), "#fff", null); });
}));

// --- Das Klo: Fuß bei 0,0, das Maul zeigt nach +x ---
const topf = (c, s) => blit(c, layer("klo-topf" + s.col, -150, -290, 160, 10, q => {
  gefuellt(q, box(-134, -258, 78, 176, 14), KERAMIK, () => { q.fillStyle = SCHATT; q.fillRect(-82, -260, 30, 180); });
  shape(q, box(-143, -278, 96, 28, 11), "#fff", INK, 6);
  for (const x of [-34, 52]) shape(q, box(x - 32, -22, 72, 26, 13), s.col, INK, 6);
  gefuellt(q, form([-104, -152], [140, -152], [152, -78, 86, -66, 64, -44], [58, -30, 66, -10], [-52, -10], [-44, -36, -64, -52], [-104, -84, -104, -152]), KERAMIK, () => {
    shape(q, form([160, -120], [80, -62, 0, -82, -36, -56], [-14, -36, -14, 0], [160, 0]), SCHATT, null);
    shape(q, box(-110, -154, 270, 20, 0), SCHATT, null); shape(q, ell(-66, -106, 9, 20, -0.35), "#fff", null);
  });
}));
const arm = (c, von, ellbogen, hand) => { rohr(c, linie(von, [...ellbogen, ...hand]), 13, KERAMIK); shape(c, ell(...hand, 17), "#fff", INK, 5); };

/** Haltung zur Zeit t: Winkel des Deckels, Füllung der Backen, gezogene Spülung, Lachen, Höhe (gestaucht unter 1) */
function haltung(t) {
  const kaut = weich(t, SCHLURF - 0.05, SCHLURF) * (1 - weich(t, ALLE, ALLE + 0.05)), auf = t < SPUCK ? 0 : back((t - SPUCK) / 0.12), zu = weich(t, SPUEL - 0.02, SPUEL + 0.05);
  const backen = back((t - ALLE + 0.03) / 0.14) * (1 - weich(t, SPUCK, SPUCK + 0.04));
  const ruhe = mix(0.85, 0.3 + 0.13 * abs(sin(t * 24)), weich(t, WICKEL, SCHLURF)) + 0.2 * backen + 0.03 * sin(t * 90) * weich(t, ALLE, SPUCK);
  return {
    deckel: mix(mix(ruhe, 0.76 + 0.05 * sin(t * 34), auf), 0.06, zu), backen, kaut, auf, zu, lacht: t > SPUCK + 0.05,
    greift: weich(t, ALLE + 0.02, ALLE + 0.1), zieht: weich(t, SPUCK - 0.06, SPUCK),
    hoch: 1 - 0.13 * weich(t, ALLE, SPUCK - 0.03) * (1 - auf) + 0.12 * (t > SPUCK ? feder(t - SPUCK, 9, 24) : 0) + 0.025 * sin(t * 48) * kaut,
  };
}

/** Bahn vom Maul zum Gegner (gx, gy): schießt hin, wabert, wird eingesogen, das Ende peitscht hinterher */
function spaghetti(c, t, gx, gy) {
  const da = weich(t, 0.04, 0.17), los = weich(t, ALLE - 0.12, ALLE), lang = da * (1 - los), locker = 1 - 0.55 * weich(t, SCHLURF, ALLE - 0.1);
  if (lang < 0.03) return;
  const weite = gx - MAUL[0], wellen = weite / 36;
  bahn(c, n => {
    const u = n * lang, spiel = bogen(mix(u, u * 0.6, los));
    // Der Anfang taucht hinter der Brille ab, damit die Bahn aus dem Schlund kommt
    const y = mix(MAUL[1], gy, Math.max(0, u) ** 1.4) + 26 * Math.max(0, 1 - u * 9) ** 2 - 34 * bogen(u);
    return [MAUL[0] - 60 + (weite + 60) * u, y + sin(u * wellen + t * 42) * 24 * spiel * locker * (1 + los)];
  }, 19, Math.ceil(40 * lang) + 1, t * 60);
}

function gesicht(c, s, h) {
  const t = s.t, [hx, hy] = SCHARNIER, ca = cos(h.deckel), sa = sin(h.deckel), spitze = [hx + ca * 196, hy - sa * 196];
  // Schlund mit Zunge
  gefuellt(c, form([hx, hy], [138, -158], [mix(96, 60, h.auf), (spitze[1] - 158) / 2, spitze[0] - 6, spitze[1]]), SCHLUND, () => {
    bei(c, 40, -152, -0.12 - 0.1 * h.auf, 1, () => shape(c, ell(0, 0, 74, 24 + 10 * h.auf), "#ff6d8f", INK, 5));
  });
  if (t < ALLE) spaghetti(c, t, (s.gx - s.X) * s.r, s.gy);
  if (t > SPUCK) fontaene(c, s);
  shape(c, box(-70, -172, 218, 25, 12), s.col, INK, 6);
  // Deckel mit zwei Schneidezähnen
  bei(c, hx, hy - 8, -h.deckel, 1, () => {
    for (const x of [142, 170]) shape(c, box(x, -8, 26, 32, 6), "#fff", INK, 5);
    gefuellt(c, box(-14, -30, 220, 32, 15), s.col, () => {
      c.fillStyle = "rgba(0,0,40,.22)"; c.fillRect(-20, -9, 240, 14); c.fillStyle = "rgba(255,255,255,.45)"; c.fillRect(110, -24, 74, 6);
    });
  });
  // Pustebacke quillt zwischen Brille und Deckel hervor
  if (h.backen > 0.1) {
    const b = h.backen, x = 62 + 8 * b, y = -170 - 26 * b;
    shape(c, ell(x, y, 70 * b, 56 * b), KERAMIK, INK, 6); shape(c, ell(x + 8, y + 10 * b, 34 * b, 23 * b), "#ff9dbd", null);
    shape(c, ell(x - 26 * b, y - 28 * b, 13 * b, 7 * b, -0.5), "#fff", null);
  }
  // Augen sitzen auf dem Deckel: frech, dann schielend vor Druck, dann lachend
  const ax = hx + ca * 74 - sa * 58, ay = hy - sa * 74 - ca * 58, druck = t > ALLE && !h.lacht;
  for (const f of [-1, 1]) {
    const x = ax + f * 33, r = druck ? 38 : 34;
    if (!h.lacht) { auge(c, x, ay, r, druck ? -f * 0.45 : 0.4); continue; }
    shape(c, ell(x, ay, r, r * 1.1), "#fff", INK, 5); shape(c, q => q.arc(x, ay + 11, 17, Math.PI * 1.08, Math.PI * 1.92), null, INK, 9);
  }
  if (!druck && !h.lacht) { c.beginPath(); for (const f of [-1, 1]) linie([ax + f * 60, ay - 42 - 5 * h.kaut], [ax + f * 12, ay - 27])(c); strich(c, 11, INK); }
}

/** Fontäne: bunte Papierschlangen als Regenbogen über die Köpfe, von außen (weit, hoch) nach innen, darunter spritzt Wasser */
function fontaene(c, s) {
  const t = s.t, vorn = back((t - SPUCK) / 0.24), hinten = weich(t, SPUEL - 0.12, SPUEL + 0.05), x0 = 78, y0 = -176;
  if (vorn - hinten < 0.03) return;
  [s.col, COL.gold, "#fff", ROSA].forEach((col, i) => {
    const weite = [660, 470, 560, 300][i], hoch = 140 - i * 30, welle = 30 + i * 5;
    bahn(c, n => {
      const u = mix(hinten, vorn, n);
      return [x0 + weite * u, y0 - hoch * bogen(u * 0.94) + (60 - i * 9) * u ** 3 + sin(u * weite / welle - t * (17 + i * 3) + i * 2) * (16 + 16 * u) * smooth(u * 1.4)];
    }, 15 - i, [30, 22, 25, 14][i], -t * 30, 5, col, i === 2 ? ROSA : "#fff");
  });
  if (hinten < 0.5) for (let i = 0; i < 5; i++) {
    const k = (t * 2 + i * 0.4) % 1, x = x0 + 30 + (90 + i * 60) * k, y = y0 - (60 + i % 3 * 70) * k + 270 * k * k;
    bei(c, x, y, 0.8 + k * 1.6, 0.95 * bogen(0.15 + k * 0.85) * eo(vorn), () => shape(c, form([0, -34], [30, 8, 0, 22], [-30, 8, 0, -34]), WASSER, INK, 6));
  }
}

function klo(c, s) {
  const t = s.t, h = haltung(t), weg = clamp((t - SPUEL) / (ENDE - 0.03 - SPUEL), 0, 1), da = back(t / 0.2);
  // Am Ende dreht es sich wie ein Kreisel in den Abfluss
  const quer = cos(weg ** 1.5 * 5 * Math.PI), kipp = -0.12 * h.zieht * (1 - h.auf) + 0.05 * h.auf * (1 - weg) + 0.03 * sin(t * 24) * h.kaut;
  bei(c, s.X, weg ** 1.6 * 350, kipp * s.r, s.r * da * (2 - h.hoch) * (abs(quer) < 0.12 ? 0.12 * sign(quer || 1) : quer), () => {
    topf(c, s);
    // Spülhebel, die eigene Hand zieht ihn
    const hebel = [-204, mix(-270, -176, h.zieht)];
    rohr(c, linie([-136, -222], hebel), 15, COL.gold); shape(c, ell(...hebel, 25), COL.gold, INK, 6);
    gesicht(c, s, h);
    // Hinterer Arm: trommelt auf den Bauch, greift zum Hebel. Vorderer Arm: trommelt, stemmt sich ein, jubelt
    const trommelt = 16 * sin(t * 34) * h.kaut, punktMix = (von, nach, k) => von.map((v, i) => mix(v, nach[i], k));
    arm(c, [-46, -112], punktMix([-20, -70], [-150, -80], h.greift), punktMix([22, -92 + trommelt], hebel, h.greift));
    arm(c, [60, -108], [mix(70, 150, h.auf), -70], punktMix(punktMix([88, -92 - trommelt], [104, -128], h.greift), [176, -150 + 10 * sin(t * 26)], h.auf));
  }, da * h.hoch);
}

/** Abfluss am Boden, dreht sich; vorn: Rand vor dem Klo mit Wellenkrone */
function strudel(c, s, vorn) {
  const t = s.t, g = back((t - SPUEL + 0.05) / 0.1) * (1 - weich(t, ENDE - 0.05, ENDE)); if (t < SPUEL - 0.05) return;
  bei(c, s.X, 0, 0, 0.85 * g, () => {
    if (!vorn) {
      shape(c, ell(0, 0, 205, 34), WASSER, INK, 6); shape(c, ell(0, 2, 150, 22), "#1668b8", null);
      for (const f of [0, 2.1, 4.2]) shape(c, q => q.ellipse(0, 1, 176, 27, 0, f + t * 16, f + t * 16 + 1.2), null, "#d8f3ff", 7);
      return;
    }
    shape(c, q => {
      q.moveTo(-205, 0); q.bezierCurveTo(-190, 46, 190, 46, 205, 0);
      for (let x = 154; x > -210; x -= 51.3) { const tief = 26 * Math.sqrt(1 - (x / 206) ** 2); q.quadraticCurveTo(x + 40, tief - 34 - 12 * sin(x / 26 + t * 26), x, tief); }
    }, WASSER, INK, 6);
  });
}

// --- Der Gegner: eingewickelt bis auf die Augen, kreiselt frei, bekommt die Schleife ---
function gegner(p, r, k, e, s) {
  const t = s.t, dreh = kreisel(t), dreht = t > SCHLURF && t < ALLE + 0.08, sitzt = t >= SITZT, stoss = feder(t - SITZT, 9, 26);
  const torkel = feder(t - ALLE, 6, 20) * (t < SITZT ? 1 : 0);
  const lagen = 6 * weich(t, 0.12, WICKEL) * (1 - weich(t, SCHLURF, ALLE - 0.08)), weg = weich(t, ENDE - 0.17, ENDE - 0.02);
  s.gx = abstand(s, p.x) / s.gr; s.gy = (p.y - G) / s.gr;   // die Papierbahn folgt ihm, falls er noch rutscht oder fällt
  return {
    dir: dreht && floor(dreh * 2) % 2 ? -p.dir : p.dir, mood: t > SPUCK ? "happy" : "",
    dx: dreht ? sin(dreh * TAU) * 7 : 0, rot: 0.2 * torkel + (sitzt ? 0.07 * sin(t * 22) : 0), sc: 1 - 0.14 * stoss,
    front: c => {
      c.globalAlpha *= e * s.deck;
      // Lagen von unten nach oben, die Augen bleiben frei
      inside(c, ell(p.x, p.y, r * 1.12), () => [0.92, 0.66, 0.42, -0.4, -0.64, -0.88].forEach((h, i) => {
        const da = clamp(lagen - i, 0, 1), schraeg = (i % 2 ? 0.1 : -0.08) * r;
        if (da) bahn(c, u => [p.x + mix(-1.15, mix(-1.15, 1.15, da), u) * r, p.y + r * h + schraeg * (u * 2 - 1) + r * 0.16 * bogen(u)], r * 0.17, 9, dreh * 12 + i, 3.5);
      }));
      if (dreht) for (const [y, w] of [[-0.95, 1.2], [0.8, 1.5]]) {
        const a = dreh * TAU; c.beginPath(); c.ellipse(p.x, p.y + y * r, w * r, r * 0.3, 0, a, a + 2); strich(c, 9, INK); strich(c, 4.5, "#fff");
      }
      if (t < SPUCK) return;
      // Schleife fliegt an, sitzt oben auf dem Kopf und hüpft zum Schluss kreiselnd davon
      const flug = clamp((t - SPUCK) / (SITZT - SPUCK), 0, 1), von = welt(s, s.X + s.r * MAUL[0], MAUL[1]), mass = r / 66 * mix(0.35, 1, flug) * (1 - weg);
      bei(c, mix(von.x, p.x, flug), mix(von.y, p.y - r * 1.32, flug) - 90 * bogen(flug) - 110 * weg, (1 - flug) * 5 + (sitzt ? 0.06 * sin(t * 22) : 0) + 5 * weg,
        mass * (1 + 0.3 * stoss), () => schleife(c), mass * (1 - 0.25 * stoss + 0.05 * sin(t * 30)));
    },
  };
}

export default {
  vorschau: [250, 1340],
  dur: ENDE, still: 1.2, hoch: 350, react: { opp: gegner },
  start(s, a) {
    // Platz mit guter Schlürfweite zum Gegner, das Maul zeigt zu ihm
    s.gx = abstand(s, s.pos[1 - s.i] ?? s.x + s.dir * 700) / s.ende; s.gy = -78 / s.ende;
    const weite = x => abs(abs(s.gx - x) - 460), orte = Array.from({ length: 21 }, (_, i) => 150 + i * 30).sort((x, y) => weite(x) - weite(y));
    s.X = frei(s, orte.filter(x => weite(x) < 220).concat(orte[0]), 140 * s.ende); s.r = sign(s.gx - s.X) || 1;
    a.shake(12); staub(s, a, s.X, 120, 12);
  },
  // Alles hinter den Spielern: sie bleiben ganz zu sehen
  back(c, s, a) {
    const t = s.t;
    einmal(s, "spuckt", SPUCK, () => {
      a.shake(18); const p = welt(s, s.X + s.r * MAUL[0], -230), vor = s.r * s.dir;
      for (let i = 0; i < a.n(26); i++) a.P({
        type: "conf", ...p, vx: vor * rand(-150, 900), vy: rand(-520, -80), life: rand(0.5, 0.75), size: rand(7, 12),
        col: [ROSA, COL.gold, "#fff", s.col][i % 4], g: 1500, rot: rand(0, TAU), vr: rand(-12, 12), drag: 1.4,
      });
    });
    feld(c, s, () => {
      if (t < SPUEL) schatten(c, s.X, 120 * eo(t / 0.2));
      strudel(c, s, false);
      inside(c, q => q.rect(-900, -900, 3400, t < SPUEL ? 1000 : 912), () => klo(c, s));
      strudel(c, s, true);
    });
  },
};
