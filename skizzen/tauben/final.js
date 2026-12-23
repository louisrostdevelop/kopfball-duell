// Tauben-Abschleppdienst: Drei kleine Tauben zerren am Gegner, bis die Seile reißen. Da stampft die Chefin mit Kran und Blinklicht
// herein, spuckt ihre Brezel aus, hebt ihn mit dem Schnabel hoch wie ein Kätzchen, zuckt mit dem Flügel und watschelt mit ihm davon
import { COL, GOAL_W, INK, L, TAU, W, at, back, blit, box, clamp, drawHead, einmal, ell, eo, feld, glow, inside, layer, lin, mix, poly, rohr, shape, smooth, strich, welt } from "/skizzen/h.js";

const F = "#93a4cc", D = "#6072a6", H = "#c3cfea", WESTE = "#ffd22e", ORANGE = "#ff7a1a", MARINE = "#26356e", FUSS = "#ff7d5c", SCHNABEL = "#ffa62b";
const ENDE = 1.6, RISS = 0.42, LANDUNG = 0.6, TRITT = [0.36, 0.48, 0.6], GRIFF = 0.7, HUB = 0.77, TREFFER = 0.96, ZUCK = 1.05, LOS = 1.17, ZURUECK = 1.47;
const R = 50, RING = 106;                      // Gegner: Radius, Abstand Kopfmitte bis Ring
const KOPF = [84, -244], SPITZE = [124, 48];   // Kopf der Chefin am Körper, Schnabelspitze am Kopf
const VOR = KOPF[0] + SPITZE[0], NICK = 0.36;  // NICK: so weit neigt sie den Kopf, um von oben an den Ring zu kommen
const ZERREN = [[-152, -178, -1, 0.42], [14, -232, 1, -0.12], [178, -174, 1, -0.45]], GR = 0.85;   // Plätze der Kleinen um den Ring: x, y, Blick, Neigung; ihre Größe

let szene = null;   // die Reaktionen am echten Kopf kennen nur den Spieler
const feldX = (s, i) => (s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir / s.gr;
/** Nachbeben: Zeit seit dem letzten Tritt der Chefin */
const beben = t => t - (TRITT.findLast(z => z <= t) ?? 9);
const hopser = (t, h) => { const k = beben(t); return k > 0 && k < 0.12 ? -Math.sin(k / 0.12 * Math.PI) * h : 0; };

export const react = {
  // Der echte Gegner ist weg, solange er in der Szene mitspielt
  tbFort: (p, r, k) => (k < (szene?.ruhig ? ENDE - 0.02 : ZURUECK) ? { dy: 5000, feet: true } : { sc: mix(0.3, 1, back((k - ZURUECK) / 0.12)), dy: -46 * (1 - smooth((k - ZURUECK) / 0.12)), feet: true, mood: "happy" }),
  tbStaunt: (p, r, k) => (k < ENDE && szene ? { dy: hopser(k, 26), feet: true, dir: welt(szene, szene.ort.X + 60, 0).x > p.x ? 1 : -1, mood: k > 0.9 ? "happy" : undefined } : null),
};

// ---------- Teile ----------
/** Zwei deckende Wölkchen, die von x aus zur Seite rollen und dabei schrumpfen */
const woelkchen = (c, x, breite, gr, k) => {
  if (k <= 0 || k > 0.34) return;
  const q = eo(k / 0.34), sc = gr * (0.7 + q) * (1 - (k / 0.34) ** 3);
  for (const f of [-1, 1]) at(c, x + f * (breite + q * 70), -6 - q * 16, 0, sc * f, () => blit(c, layer("tb-wolke", -38, -40, 40, 12, u => {
    const w = v => { v.moveTo(-28, 6); v.bezierCurveTo(-42, -8, -26, -22, -14, -16); v.bezierCurveTo(-12, -38, 14, -38, 16, -20); v.bezierCurveTo(34, -24, 40, 0, 26, 6); v.closePath(); };
    shape(u, w, "#cfd8ee", null); inside(u, w, () => { u.fillStyle = "#fff"; u.beginPath(); u.ellipse(-4, -18, 30, 17, 0, 0, TAU); u.fill(); }); shape(u, w, null, INK, L);
  })), sc);
};
const schraffur = (q, x0, x1, y0, y1) => { q.fillStyle = "#fff"; q.fillRect(x0, y0, x1 - x0, y1 - y0); q.fillStyle = ORANGE; const h = y1 - y0; for (let x = x0 - h; x < x1; x += h * 1.5) { q.beginPath(); poly([[x, y1], [x + h * 0.75, y1], [x + h * 1.55, y0], [x + h * 0.8, y0]])(q); q.fill(); } };
/** Lichtkegel, der im Kreis wandert */
function kegel(c, x, y, w) {
  const l = 330 * Math.cos(w), h = 16 + 40 * Math.abs(Math.cos(w)), g = c.createLinearGradient(x, 0, x + l, 0); g.addColorStop(0, "rgba(255,232,120,.95)"); g.addColorStop(0.45, "rgba(255,205,70,.6)"); g.addColorStop(1, "rgba(255,190,60,0)");
  c.fillStyle = g; c.beginPath(); poly([[x, y - 10], [x + l, y - h], [x + l, y + h], [x, y + 10]])(c); c.fill();
}
const drehung = (t, calm) => (calm ? 2.6 : t * 13);
function leuchte(c, x, y, k, t, calm) {
  const w = drehung(t, calm), an = 0.5 + 0.5 * Math.sin(w);
  glow(c, x, y - 12 * k, 66 * k, "255,170,50", 0.25 + 0.7 * an);
  at(c, x, y, 0, k, () => {
    shape(c, q => { q.moveTo(-14, 0); q.lineTo(-12, -13); q.quadraticCurveTo(-10, -25, 0, -25); q.quadraticCurveTo(10, -25, 12, -13); q.lineTo(14, 0); q.closePath(); }, "#ff8a12", INK, 4);
    shape(c, ell(Math.cos(w) * 6, -11, 3 + 3 * an, 8), "#fff3b0", null);
  });
}
const schatten = (c, x, b, a = 0.3) => { c.fillStyle = `rgba(0,0,20,${a})`; c.beginPath(); c.ellipse(x, 3, b, b * 0.09 + 3, 0, 0, TAU); c.fill(); };
const seil = (c, x0, y0, x1, y1, durch) => rohr(c, q => { q.moveTo(x0, y0); q.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + durch, x1, y1); }, 9, "#fff2c9");
const brezel = (c, x, y, rot, sc) => at(c, x, y, rot, sc, () => blit(c, layer("tb-brezel", -36, -34, 36, 30, q => {
  for (const [w, f] of [[19, INK], [11, "#c9782b"]]) { q.beginPath(); q.moveTo(-15, 16); q.bezierCurveTo(34, -4, 28, -30, 7, -17); q.quadraticCurveTo(0, -11, -7, -17); q.bezierCurveTo(-28, -30, -34, -4, 15, 16); strich(q, w, f); }
  q.fillStyle = "#fff"; for (const [a, b] of [[-20, -15], [16, -18], [-2, 4], [20, -4]]) q.fillRect(a, b, 4, 4);
})));
const federn = (c, x, y, k) => {
  if (k <= 0 || k > 0.7) return;
  for (let i = 0; i < 5; i++) {
    const u = i / 2 - 1, q = 1 - Math.exp(-k * 6);
    at(c, x + u * 150 * q + Math.sin(k * 9 + i) * 8, y - (30 + (i % 3) * 24) * q + k * k * 190, u * 2 + Math.sin(k * 8 + i), 1.6 * (1 - (k / 0.7) ** 4), () => {
      shape(c, p => { p.moveTo(-18, 0); p.quadraticCurveTo(0, -15, 18, 0); p.quadraticCurveTo(0, 11, -18, 0); }, i % 2 ? "#fff" : H, INK, 3.5);
      c.beginPath(); c.moveTo(-24, 0); c.lineTo(8, 0); strich(c, 3, D);
    });
  }
};

// ---------- Gegner im Abschleppgurt: hängt am Ring px,py und dreht sich um ihn ----------
function gegner(c, s, px, py, rot, o) {
  at(c, px, py, rot, 1, () => {
    c.translate(0, RING);
    rohr(c, q => { q.moveTo(-R * 0.72, -R * 0.8); q.lineTo(0, -RING + 18); q.lineTo(R * 0.72, -R * 0.8); }, 10, ORANGE);
    c.beginPath(); c.arc(0, 0, R * 1.1, 0, TAU); strich(c, 22, INK); strich(c, 13, "#fff"); c.setLineDash([15, 14]); c.lineCap = "butt"; strich(c, 13, ORANGE); c.setLineDash([]); c.lineCap = "round";
    drawHead(c, s.gegner, 0, 0, R, { dir: o.dir, mood: o.mood, look: o.look, t: s.t });
    at(c, 0, R * 0.9, o.fuss, 1.08, () => {
      shape(c, q => { q.moveTo(-24, 28); q.lineTo(-22, 7); q.quadraticCurveTo(-10, 1, 2, 7); q.quadraticCurveTo(12, 15, 26, 17); q.quadraticCurveTo(34, 21, 32, 28); q.closePath(); }, s.i ? COL.p1 : COL.p2, INK, L);
      shape(c, box(-25, 23, 59, 9, 4), "#fff", INK, 4); c.beginPath(); c.moveTo(-2, 9); c.lineTo(4, 15); c.moveTo(6, 12); c.lineTo(11, 18); strich(c, 3.5, "#fff");
    });
    c.beginPath(); c.arc(0, -RING, 17, 0, TAU); strich(c, 17, INK); strich(c, 9, "#eef2fa");
  }, o.dehn);
}

// ---------- Kleine Taube: 0,0 = Boden, schaut nach +x ----------
const kleinLeib = u => { u.moveTo(24, -92); u.bezierCurveTo(-4, -84, -58, -74, -56, -32); u.bezierCurveTo(-54, 2, -18, 2, 6, 1); u.bezierCurveTo(52, 0, 70, -30, 62, -56); u.bezierCurveTo(58, -74, 56, -84, 54, -92); u.closePath(); };
const kleinRumpf = () => layer("tb-rumpf", -114, -98, 72, 8, q => {
  shape(q, poly([[-44, -46], [-104, -40], [-108, -22], [-98, -14], [-40, -14]]), D, INK, L); q.beginPath(); q.moveTo(-100, -28); q.lineTo(-56, -30); strich(q, 4, INK);
  shape(q, kleinLeib, F, null);
  inside(q, kleinLeib, () => {
    q.fillStyle = lin(q, -96, -68, [[0, "#39c79a"], [1, "#a068e0"]]); q.fillRect(0, -100, 80, 32);
    q.beginPath(); q.moveTo(-34, -90); q.lineTo(0, -72); q.quadraticCurveTo(30, -60, 80, -72); q.lineTo(80, -16); q.lineTo(-34, -16); q.closePath(); q.fillStyle = WESTE; q.fill(); inside(q, u => u.rect(-34, -46, 120, 18), () => schraffur(q, -34, 80, -46, -28));
    q.beginPath(); q.moveTo(-34, -46); q.lineTo(80, -46); q.moveTo(-34, -28); q.lineTo(80, -28); q.moveTo(-34, -16); q.lineTo(80, -16); q.moveTo(-34, -92); q.lineTo(-34, -16); q.moveTo(-10, -78); q.quadraticCurveTo(28, -60, 80, -72); strich(q, 3.5, INK);
  });
  shape(q, kleinLeib, null, INK, L);
});
/** art: "" wach, "muede" zugekniffen, "schreck" reißt Auge und Schnabel auf, "hoch" schielt nach oben */
const kleinKopf = art => layer("tb-kopf" + art, -36, -42, 56, 32, q => {
  shape(q, ell(0, 0, 28, 27), F, INK, L);
  if (art === "schreck") shape(q, poly([[14, 8], [42, 24], [12, 22]]), "#e07f17", INK, 4);
  shape(q, u => { u.moveTo(21, -5); u.quadraticCurveTo(44, -3, 50, 10); u.quadraticCurveTo(34, 13, 20, 11); u.closePath(); }, SCHNABEL, INK, 4); shape(q, ell(25, -4, 8, 6), "#fff", INK, 3);
  if (art === "muede") { q.beginPath(); q.moveTo(-2, -9); q.lineTo(14, -1); q.lineTo(-2, 6); strich(q, 6, INK); shape(q, ell(3, 15, 10, 6), "rgba(255,95,110,.75)", null); }
  else if (art === "schreck") { shape(q, ell(7, -1, 14), "#fff", INK, 4); shape(q, ell(9, -1, 4), INK, null); }
  else { shape(q, ell(7, 0, 12), "#ff9a1f", INK, 4); const y = art ? -6 : -3; shape(q, ell(10, y, 5), INK, null); shape(q, ell(12, y - 2, 1.8), "#fff", null); }
  shape(q, u => { u.moveTo(-27, -12); u.quadraticCurveTo(-29, -37, 0, -37); u.quadraticCurveTo(24, -37, 25, -16); u.lineTo(40, -13); u.quadraticCurveTo(12, -8, -27, -12); }, MARINE, INK, 4);
  q.beginPath(); q.moveTo(-23, -20); q.lineTo(22, -21); strich(q, 5, WESTE);
});
const schwinge = fern => layer("tb-schwinge" + fern, -76, -94, 34, 10, q => {
  shape(q, u => { u.moveTo(22, 2); u.quadraticCurveTo(34, -44, 10, -86); u.quadraticCurveTo(-4, -90, -10, -78); u.quadraticCurveTo(-26, -86, -32, -68); u.quadraticCurveTo(-50, -74, -53, -54); u.quadraticCurveTo(-72, -54, -68, -36); u.quadraticCurveTo(-52, -4, -20, 4); u.closePath(); }, fern ? D : H, INK, L);
  if (!fern) { q.beginPath(); q.moveTo(-10, -72); q.lineTo(-2, -34); q.moveTo(-32, -60); q.lineTo(-18, -26); q.moveTo(-52, -44); q.lineTo(-34, -18); strich(q, 4, D); }
});
const tropfen = q => { q.moveTo(0, -13); q.quadraticCurveTo(11, 5, 0, 8); q.quadraticCurveTo(-11, 5, 0, -13); };
/** Geknickter Arm: Schulter bei 0,0, Ellenbogen nach hinten, die Federspitzen liegen am Mützenrand; das Auge bleibt frei */
const grussFluegel = () => layer("tb-gruss", -84, -112, 56, 26, q => {
  const arm = u => { u.moveTo(0, 0); u.quadraticCurveTo(-40, -4, -50, -34); u.lineTo(4, -78); }, finger = [[-0.62, 26], [-0.3, 30], [0.04, 25]];
  q.beginPath(); arm(q); strich(q, 36, INK);
  for (const [w, n] of finger) at(q, 2, -76, w, 1, () => shape(q, ell(n * 0.6, 0, n * 0.75, 8), H, INK, L));
  q.beginPath(); arm(q); strich(q, 26, H);
  q.beginPath(); q.moveTo(-58, -30); q.quadraticCurveTo(-46, -26, -38, -34); q.moveTo(-34, -52); q.lineTo(-20, -42); q.moveTo(-18, -66); q.lineTo(-5, -56); strich(q, 4, D);
});
/** o: ph Phase, flug, gruss 0..1, art (Gesicht), lauf Schrittphase, schweiss, dir, rot, platt (Stauchung) */
function kleine(c, x, y, o, t, calm) {
  const sy = o.flug ? 0.2 + 0.8 * Math.sin(t * 38 + o.ph * 2.1) : 0;
  at(c, x, y, o.rot, GR * o.dir * (1 + o.platt * 0.6), () => {
    if (o.flug) at(c, 14, -80, 0.35, 0.95, () => blit(c, schwinge(true)), sy * 0.95);
    for (const f of [-1, 1]) { const g = o.lauf ? Math.max(0, f * Math.sin(o.lauf)) * 15 : 0, bx = 5 + f * 11; rohr(c, q => { q.moveTo(bx, -18); q.lineTo(bx, -4 - g); if (!o.flug) q.lineTo(bx + 14, -4 - g); }, 5, FUSS); }
    c.translate(0, -15); c.rotate(-0.1 * o.gruss); c.scale(1 - 0.05 * o.gruss, 1 + 0.08 * o.gruss);
    blit(c, kleinRumpf());
    at(c, 40, -108 - 4 * o.gruss, o.lauf ? 0.1 * Math.sin(o.lauf) : -0.06 * o.gruss, 1.2, () => { leuchte(c, -1, -36, 0.8, t + o.ph * 0.1, calm); blit(c, kleinKopf(o.art)); });
    if (o.flug) at(c, -8, -66, 0, 1.05, () => blit(c, schwinge(false)), sy);
    else if (o.gruss > 0.05) at(c, -4, -56, 1.5 * (o.gruss - 1), 1, () => blit(c, grussFluegel()));
    else at(c, -6, -62, -1.15, 0.72, () => blit(c, schwinge(false)));
    for (let k = 0; k < (o.schweiss ? 2 : 0); k++) { const q = calm ? 0.35 + k * 0.3 : (t * 2.2 + k / 2 + o.ph * 0.3) % 1; at(c, 6 - q * 58, -150 - Math.sin(q * 3) * 18, -0.8, 1.25 * (1 - q * 0.5), () => shape(c, tropfen, "#8fe0ff", INK, 3)); }
  }, GR * (1 - o.platt));
}

// ---------- Chefin: 0,0 = Boden unter dem Bauch, schaut nach +x ----------
const bauch = u => { u.moveTo(-26, -240); u.bezierCurveTo(-126, -226, -184, -172, -174, -98); u.bezierCurveTo(-164, -54, -84, -46, -4, -46); u.bezierCurveTo(92, -46, 160, -60, 164, -118); u.bezierCurveTo(166, -176, 138, -218, 104, -240); u.closePath(); };
const chefFluegel = u => { u.moveTo(-92, -206); u.bezierCurveTo(-32, -214, -4, -146, -32, -96); u.quadraticCurveTo(-66, -56, -122, -62); u.quadraticCurveTo(-168, -52, -216, -66); u.quadraticCurveTo(-164, -96, -148, -132); u.quadraticCurveTo(-138, -190, -92, -206); u.closePath(); };
const chefKoerper = () => layer("tb-chef", -250, -248, 176, -26, q => {
  for (const [y, f] of [[0, "#4a588c"], [22, D]]) shape(q, poly([[-120, -136 + y], [-232, -100 + y], [-240, -78 + y], [-224, -62 + y], [-110, -72 + y]]), f, INK, L);
  shape(q, bauch, lin(q, -240, -186, [[0, "#39c79a"], [0.45, "#4f9fc0"], [1, "#a068e0"]]), null);
  inside(q, bauch, () => {
    q.fillStyle = F; q.fillRect(-190, -110, 380, 90);
    q.beginPath(); for (const [x, y] of [[-70, -62], [-30, -56], [10, -57], [50, -61], [90, -68]]) { q.moveTo(x - 9, y - 5); q.quadraticCurveTo(x, y + 6, x + 9, y - 5); } strich(q, 4, D);
    // Die Weste ist zu kurz: der Saum rutscht über den Bauch hoch, der Verschluss zieht Falten
    const weste = u => { u.moveTo(-190, -250); u.lineTo(-62, -224); u.quadraticCurveTo(50, -148, 184, -192); u.lineTo(184, -92); u.quadraticCurveTo(20, -46, -190, -84); u.closePath(); };
    shape(q, weste, WESTE, null);
    inside(q, weste, () => {
      q.fillStyle = "rgba(255,255,255,.55)"; q.beginPath(); q.ellipse(128, -160, 13, 24, -0.35, 0, TAU); q.fill();
      const band = d => { q.moveTo(-200, -124 + d); q.quadraticCurveTo(20, -82 + d, 200, -132 + d); };
      for (const [w, f] of [[40, INK], [31, "#fff"]]) { q.beginPath(); band(0); strich(q, w, f); }
      q.lineCap = "butt"; q.setLineDash([24, 22]); q.beginPath(); band(0); strich(q, 31, ORANGE); q.setLineDash([]); q.lineCap = "round";
      q.beginPath(); q.moveTo(84, -176); q.quadraticCurveTo(116, -120, 100, -60); strich(q, L, INK);
      q.beginPath(); for (const [y, x] of [[-152, 97], [-84, 104]]) for (const f of [-1, 1]) for (const d of [-14, 0, 14]) { q.moveTo(x + f * 12, y + d * 0.3); q.quadraticCurveTo(x + f * 28, y + d * 0.5, x + f * 46, y + d * 1.3); } strich(q, 4, "#b86b00");
      for (const [y, x] of [[-152, 97], [-84, 104]]) shape(q, ell(x, y, 7), "#fff", INK, 3.5);
    });
    shape(q, weste, null, INK, L);
    // Schatten hinten und unten: alles außerhalb der beleuchteten Brust
    q.fillStyle = "rgba(40,20,90,.34)"; q.beginPath(); q.rect(-260, -260, 520, 260); q.ellipse(36, -176, 172, 108, 0.12, 0, TAU); q.fill("evenodd");
    q.beginPath(); q.ellipse(92, -226, 84, 34, 0.1, 0, TAU); q.fill();   // Schatten unter dem Kinn
    q.beginPath(); q.moveTo(-160, -140); q.bezierCurveTo(-146, -196, -96, -224, -34, -231); strich(q, 9, "rgba(255,255,255,.75)");   // Lichtkante
  });
  shape(q, bauch, null, INK, L + 2);
});
/** Angelegter Flügel, einzeln: damit zuckt sie. Lange Schwungfedern, darüber zwei Reihen Deckfedern */
const chefSchwinge = () => layer("tb-chefschwinge", -222, -212, -4, -48, q => {
  shape(q, chefFluegel, "#4a588c", null);
  inside(q, chefFluegel, () => {
    for (const [x, y] of [[-168, -66], [-128, -62], [-88, -62]]) shape(q, ell(x, y, 46, 15, 0.12), D, INK, 4);
    for (const [n, x0, y0, f] of [[5, -146, -100, F], [5, -132, -134, H]]) for (let i = 0; i < n; i++) shape(q, ell(x0 + i * 31, y0 + i * 2, 20, 27, 0.25), f, INK, 4);
    shape(q, ell(-84, -186, 64, 42), H, INK, 4); q.beginPath(); q.arc(-88, -178, 40, 3.6, 4.6); strich(q, 7, "#fff");
  });
  shape(q, chefFluegel, null, INK, L);
});
/** Abschleppkran auf dem Rücken, der Haken baumelt */
function kran(c, schwung) {
  const arm = q => { q.moveTo(-84, -180); q.lineTo(-176, -326); };
  rohr(c, arm, 22, WESTE); c.save(); c.lineCap = "butt"; c.setLineDash([15, 17]); c.beginPath(); arm(c); strich(c, 22, INK); c.restore();
  at(c, -178, -328, schwung, 1, () => {
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 44); strich(c, 7, INK);
    rohr(c, q => { q.moveTo(0, 46); q.lineTo(0, 58); q.bezierCurveTo(36, 66, 30, 112, 0, 110); q.bezierCurveTo(-20, 109, -28, 96, -24, 82); }, 11, "#eef2fa");
    shape(c, ell(0, 0, 15), ORANGE, INK, L);
  });
}
const chefKappe = () => layer("tb-kappe", -74, -78, 94, -6, q => {
  shape(q, u => { u.moveTo(-66, -14); u.quadraticCurveTo(-80, -74, -12, -74); u.quadraticCurveTo(48, -74, 56, -38); u.quadraticCurveTo(80, -38, 86, -26); u.quadraticCurveTo(40, -16, -66, -14); }, MARINE, INK, L);
  q.beginPath(); q.moveTo(-64, -28); q.quadraticCurveTo(4, -28, 54, -38); strich(q, 9, WESTE);
  q.beginPath(); q.moveTo(14, -67); q.lineTo(14, -60); q.bezierCurveTo(36, -54, 24, -34, 10, -38); q.quadraticCurveTo(3, -41, 3, -48); strich(q, 7, "#fff");   // Abschlepphaken
});
function chefKopf(c, x, y, rot, lid, auf, t, calm) {
  const lx = -30, ly = -78; kegel(c, x + lx * Math.cos(rot) - ly * Math.sin(rot), y + lx * Math.sin(rot) + ly * Math.cos(rot), drehung(t, calm));
  at(c, x, y, rot, 1, () => {
    shape(c, ell(0, 4, 66, 60), F, INK, L + 1); blit(c, chefKappe()); at(c, -36, -56, -0.4, 1, () => leuchte(c, 0, 0, 1.5, t, calm));
    at(c, 40, 44, auf, 1, () => shape(c, u => { u.moveTo(-6, -6); u.quadraticCurveTo(40, 2, 72, 10); u.quadraticCurveTo(40, 24, -4, 14); u.closePath(); }, "#e07f17", INK, L));
    for (const [ex, r, b] of [[60, 27, 0.8], [8, 35, 1]]) {
      const auge = ell(ex, 0, r * b, r); shape(c, auge, "#ff9a1f", null);
      inside(c, auge, () => { shape(c, ell(ex + 3, 6, r * 0.66 * b, r * 0.66), "#ffe08a", null); const bx = ex + (b < 1 ? 5 : 7), by = b < 1 ? 5 : 12; shape(c, ell(bx, by, 10 * b, 11), INK, null); shape(c, ell(bx + 4, by - 4, 3.5), "#fff", null); c.fillStyle = D; c.fillRect(ex - r, -r - 2, r * 2, 2 + r * 2 * lid); c.fillStyle = INK; c.fillRect(ex - r, -r + r * 2 * lid, r * 2, 5); });
      shape(c, auge, null, INK, L);
    }
    shape(c, u => { u.moveTo(34, 28); u.quadraticCurveTo(90, 12, 130, 40); u.quadraticCurveTo(136, 56, 122, 60); u.quadraticCurveTo(88, 50, 32, 52); u.closePath(); }, SCHNABEL, INK, L); c.beginPath(); c.moveTo(76, 30); c.quadraticCurveTo(96, 30, 112, 39); strich(c, 5, "#ffe0a0");
    shape(c, ell(50, 28, 16, 11, 0.2), "#fff", INK, 4);
  });
}
const fuss = (c, x, y, rot) => at(c, x, y, rot, 1, () => { rohr(c, q => { q.moveTo(0, -84); q.lineTo(0, -12); }, 26, FUSS); shape(c, ell(0, -56, 44, 21), F, INK, L); c.beginPath(); c.moveTo(-9, -30); c.lineTo(9, -30); strich(c, 4, "#c94a35"); shape(c, u => { u.moveTo(-32, 0); u.quadraticCurveTo(-24, -22, 8, -21); u.quadraticCurveTo(70, -20, 70, 0); u.closePath(); }, FUSS, INK, L); c.beginPath(); c.moveTo(24, -11); c.lineTo(24, -1); c.moveTo(46, -10); c.lineTo(46, -1); strich(c, 4, INK); });

/** Lage der Chefin: drei Stampfer, Ausholen, Schnabel an den Ring, Ruck nach oben, müder Blick, Flügelzucken, davonwatscheln */
function lage(s, calm) {
  const t = s.t, n = TRITT.filter(z => z <= t).length, vor = n ? TRITT[n - 1] : TRITT[0] - 0.12, q = n < 3 ? clamp((t - vor) / 0.12, 0, 1) : 1, k = beben(t), g = Math.max(0, t - HUB);
  const flucht = clamp((t - LOS) / (ENDE - LOS - 0.03), 0, 1), lauf = flucht > 0 ? (t - LOS) * 27 : 0, schritt = Math.abs(Math.sin(lauf));
  const zuck = calm ? 0 : Math.sin(clamp((t - ZUCK) / 0.17, 0, 1) * Math.PI), luft = n < 3 ? Math.sin(q * Math.PI) : 0;
  const hoch = calm ? 1 : 1 - Math.exp(-g * 15) * Math.cos(g * 23), nick = smooth((t - 0.64) / 0.06) * (1 - hoch), holt = smooth((t - 0.58) / 0.05) * (1 - smooth((t - 0.64) / 0.05)), stemmt = smooth((t - GRIFF) / 0.05) * (1 - hoch);
  // Bauch: federt nach jedem Tritt, geht vor dem Ruck in die Knie, atmet beim Warten
  const st = calm ? 0 : (n ? 0.15 * Math.exp(-k * 13) * Math.cos(k * 26) : 0) + 0.13 * stemmt - 0.05 * zuck + 0.02 * Math.sin(t * 16) + (lauf ? 0.07 * Math.cos(lauf * 2) : 0);
  const ruck = luft * 22 + (lauf ? 14 * Math.sin(lauf * 2) : 0);   // Taubenruck: der Kopf stößt je Schritt nach vorn
  const wende = s.heim ? Math.cos(smooth((t - LOS) / 0.1) * Math.PI) : 1;
  return {
    x: s.X - s.weite * (3 - n - (n < 3 ? smooth(q) : 0)) + flucht ** (s.heim ? 2.2 : 1.7) * s.raus, y: -luft * 18 - schritt * 16, st, lauf, n, q, zuck, stemmt, dreh: Math.abs(wende) < 0.25 ? (wende < 0 ? -0.25 : 0.25) : wende,
    wipp: calm ? 0 : 0.05 * Math.sin(lauf) + 0.05 * Math.sin(g * 21) * Math.exp(-g * 5), rot: (n < 3 ? (n % 2 ? 1 : -1) * 0.07 * luft : 0) + 0.12 * Math.sin(lauf),
    kx: KOPF[0] + ruck + 24 * nick + 26 * hoch - 20 * holt, ky: KOPF[1] - 34 * nick - 30 * hoch - 26 * holt - 24 * stemmt + 40 * smooth(flucht * 5) + st * 110 + 12 * zuck, krot: NICK * nick - 0.2 * (1 - smooth((t - 0.58) / 0.06)) - 0.3 * holt - 0.24 * hoch,
    lid: mix(0.34, 0.6, smooth((t - 0.94) / 0.06)) + 0.1 * zuck, auf: 0.42 * smooth((t - 0.52) / 0.03) * (1 - smooth((t - 0.68) / 0.03)),
  };
}
/** Punkt am Körper der Chefin ins Feld */
const amKoerper = (p, x, y) => [p.x + x * Math.cos(p.rot) - y * Math.sin(p.rot), p.y + x * Math.sin(p.rot) + y * Math.cos(p.rot)];

function zeichne(c, s, a) {
  // Die Plätze gelten für das Maß am Ende der Kamerafahrt; so bleiben sie auch bei anderem Maß neben den Spielern
  const z = s.ende / s.gr, o = s.ort; Object.assign(s, { heim: o.heim, X: o.X * z, weite: o.weite * z, raus: o.raus * z });
  const t = s.t, calm = a.calm, p = lage(s, calm), OX = s.X + VOR;
  if (calm) c.globalAlpha = 1;   // sonst scheinen beim Ausblenden die übereinanderliegenden Teile durch
  TRITT.forEach((z, i) => einmal(s, "tritt" + i, z, () => a.shake([12, 16, 28][i])));

  // Zerren: zweimal rucken sie ihn ein Stück hoch, dann reißen die Seile und er plumpst zurück
  const da = eo(t / 0.15), zug = smooth((t - 0.1) / 0.07) * (1 - smooth((t - RISS) / 0.05)), ab = zug * (calm ? 16 : 14 + 12 * Math.sin((t - 0.1) * 40)), zittern = calm ? 0 : Math.sin(t * 95) * 3 * zug;
  const hart = t > RISS + 0.05 ? 0.2 * Math.exp(-(t - RISS - 0.05) * 14) * Math.cos((t - RISS - 0.05) * 30) : 0;
  const haengt = t >= GRIFF, g = t - HUB, frei = g > 0;
  let px = mix(feldX(s, 1 - s.i), OX, smooth(t / 0.2)), py = -78 - RING - ab + (t > RISS && !haengt ? hopser(t, 30) : 0), rot = calm ? 0 : 0.09 * zug * Math.sin(t * 26), dehn = 1 + 0.12 * zug - hart;
  const [kx, ky] = amKoerper(p, p.kx, p.ky), kr = p.rot + p.krot;
  if (haengt) {
    // Bis zum Ruck bleibt der Schuh am Boden: der Gurt spannt sich
    px = p.x + p.dreh * (kx + SPITZE[0] * Math.cos(kr) - SPITZE[1] * Math.sin(kr) - p.x); py = ky + SPITZE[0] * Math.sin(kr) + SPITZE[1] * Math.cos(kr);
    dehn = frei ? 1 + 0.24 * Math.exp(-g * 11) * Math.cos(g * 30) * !calm : -py / (RING + 78);
    rot = !frei ? 0 : calm ? -0.25 : (-0.1 - 0.5 * Math.sin(g * 12) * Math.exp(-g * 2.8) - 0.3 * Math.sin(p.lauf)) * p.dreh;
  }
  // Brezel: erst im Schnabel, dann im Bogen auf den Helm der mittleren Kleinen; die geht in die Knie und schielt hinauf
  const f = clamp((t - 0.54) / (TREFFER - 0.54), 0, 1), seit = t - TREFFER, stoss = seit > 0 && !calm ? 0.34 * Math.exp(-seit * 11) * Math.cos(seit * 24) : 0;
  // Die Kleinen laufen vom Schützen weg, nie an ihm vorbei
  const flitzt = clamp((t - LOS - 0.02) / 0.36, 0, 1) ** (s.heim ? 2.2 : 1.15), platz = o.reihe.map((q, i) => ({ x: (q + o.flucht[i] * flitzt) * z, dir: Math.sign(o.flucht[i]), hops: p.lauf ? Math.abs(Math.sin(p.lauf + i * 1.4)) * 16 : 0 }));

  feld(c, s, () => {
    const kleineTauben = () => platz.forEach((o, i) => {
      const [dx, dy, blick, neig] = ZERREN[i], ph = i * 1.4, l = clamp((t - RISS) / (LANDUNG - RISS + i * 0.02), 0, 1), steht = l >= 1, wob = calm ? 0 : Math.sin(t * 24 + ph) * 6;
      const x0 = OX + dx + (1 - da) * 500 + wob, y0 = dy - ab * 0.6 + 14 * (1 - zug), x = mix(x0, o.x, l ** 1.3), y = mix(y0, 0, l * l) - Math.sin(l * Math.PI) * 60 - o.hops, auf = t - LANDUNG - i * 0.02;
      if (steht) schatten(c, x, 50);
      else if (l) seil(c, x - 6, y - 20, x - 62, y + 12 + 16 * Math.sin(t * 30 + ph), 14);   // gerissenes Ende flattert hinterher
      else if (da > 0.6) seil(c, x0 + blick * 6, y0 - 14, px, py, (1 - zug) * 30 + zittern);
      // Nach dem Riss purzeln sie rückwärts, das Gesicht bleibt zu sehen
      kleine(c, x, y, {
        ph, flug: !steht, lauf: p.lauf && p.lauf + ph, schweiss: zug > 0.3 && !l, dir: l ? (p.lauf ? o.dir : -1) : blick, rot: l ? 0.7 * Math.sin(l * Math.PI) : neig * zug, art: l > 0 && auf < 0.06 ? "schreck" : zug > 0.3 ? "muede" : i === 1 && seit > 0 && !p.lauf ? "hoch" : "",
        gruss: steht ? back((t - 0.82 - i * 0.03) / 0.12) * (1 - smooth((t - LOS + 0.03) / 0.05)) : 0, platt: (i === 1 ? stoss : 0) + (steht && !calm ? 0.25 * Math.exp(-auf * 14) * Math.cos(auf * 28) : 0),
      }, t, calm);
    });
    const snack = () => {
      const m = platz[1], x = m.x + (p.lauf ? m.dir : -1) * 36, y = -178 * (1 - stoss) - m.hops - (seit > 0 && !calm ? Math.abs(Math.sin(seit * 16)) * 26 * Math.exp(-seit * 9) : 0);
      brezel(c, f ? mix(OX - s.weite / 2, x, 1 - (1 - f) ** 2) : kx + SPITZE[0] - 2, f ? mix(-215, y, f) - Math.sin(f * Math.PI) * 140 : ky + SPITZE[1] + 18, f * TAU + 0.16 * Math.sin(seit * 22) * (f === 1 && !calm), 1.3);
    };
    const gewendet = fn => at(c, p.x, 0, 0, p.dreh, () => { c.translate(-p.x, 0); fn(); }, 1);
    const chefin = () => {
      schatten(c, p.x, 180 + p.y, 0.42);
      for (const f of [1, -1]) { const heb = p.lauf ? Math.max(0, f * Math.sin(p.lauf)) * 34 : p.n < 3 ? Math.sin(p.q * Math.PI) * ((p.n % 2 ? 1 : -1) === f ? 30 : 12) : 0; fuss(c, p.x + (p.lauf ? f * (36 - Math.cos(p.lauf) * 56) : f * 56), -heb, p.lauf ? -heb * 0.014 : 0); }
      at(c, p.x, p.y, p.rot, 1, () => {
        kran(c, calm ? 0.15 : 0.3 * Math.sin(t * 11));
        c.beginPath(); c.moveTo(22, -176); c.quadraticCurveTo(mix(22, p.kx, 0.4), mix(-176, p.ky, 0.8), p.kx - 6, p.ky + 8); strich(c, 108, INK); strich(c, 96, lin(c, p.ky + 10, p.ky + 60, [[0, F], [1, "#39c79a"]]));
        c.transform(1 + p.st * 0.7, 0, -p.wipp, 1 - p.st, -p.wipp * 46, 0);
        blit(c, chefKoerper()); at(c, -60, -180 - 20 * p.zuck, 0.5 * p.zuck + 0.12 * p.stemmt + 0.07 * Math.sin(p.lauf * 2), 1, () => { c.translate(60, 180); blit(c, chefSchwinge()); });
      });
    };
    const opfer = () => {
      schatten(c, px, frei ? 34 : 50 - ab * 0.5);
      gegner(c, s, px, py, rot, { dehn, fuss: frei ? (calm ? 0.3 : Math.sin(t * 17) * 0.45) : zug * 0.3, dir: 1, mood: haengt ? "" : "sad", look: haengt ? -2.2 : t < RISS ? -1 : -2.6 });
    };
    if (!calm) { TRITT.forEach((z, i) => woelkchen(c, s.X - s.weite * (2 - i), [170, 170, 290][i], [0.9, 0.9, 1.3][i], t - z)); woelkchen(c, OX, 50, 0.8, t - RISS - 0.05); woelkchen(c, feldX(s, 1 - s.i), 34, 1.3, (t - ZURUECK) * 2.7); }
    const kommt = t > TRITT[0] - 0.12;
    kleineTauben(); if (f) snack();
    federn(c, OX + 120, -210, t - RISS);
    if (kommt) gewendet(chefin);
    if (!haengt) opfer();
    if (kommt) gewendet(() => { if (!f) snack(); chefKopf(c, kx, ky, kr, p.lid, p.auf, t, calm); });
    if (haengt) opfer();
  });
}

export default {
  dur: ENDE, still: 1.12, hoch: 415, react: { opp: "tbFort", me: "tbStaunt" },
  start(s, a) {
    szene = s; s.ruhig = a.calm;
    // Die Chefin kommt vom Tor, die Kleinen stehen vor ihr im Feld, möglichst alle auf derselben Seite des Schützen. Zu weit rechts zeigt
    // die Kamera am Anfang nichts. Steht der Schütze im Weg, kehrt die Chefin um und geht zurück ins Tor
    const ich = feldX(s, s.i), er = feldX(s, 1 - s.i) - VOR, rand = GOAL_W / s.ende, ende = W / s.ende - 2 * rand;
    let best = 1e9;
    for (let X = 160; X <= 640; X += 10) for (const abstand of [104, 84]) {
      const reihe = []; for (let x = X + VOR + 186; reihe.length < 3; x += 10) if (Math.abs(x - ich) >= 112) { reihe.push(x); x += abstand - 10; }
      const n = 4 * Math.max(0, Math.min(ich + 65 - (X - 150), X + VOR + 115 - (ich - 65))) + 0.3 * Math.abs(X - er) + 1.5 * Math.max(0, X - 360) + 4 * Math.max(0, reihe[2] - ende + 60) + (104 - abstand) * 2 + (reihe[0] < ich && reihe[2] > ich ? 160 : 0);
      if (n >= best) continue;
      best = n; const heim = ich > X;
      s.ort = { X, reihe, heim, weite: (X + 190) / 3, raus: heim ? -(X + rand + 270) : ende + rand + 260 - X, flucht: reihe.map(x => (x < ich ? -(x + rand + 120) : ende + rand + 120 - x)) };
    }
  },
  back: zeichne,
};

/** Töne der Szene, passend zu den Bildzeiten oben */
export const ton = ({ osc, noise }) => {
  for (let i = 0; i < 5; i++) noise(0.05, 0.16, "bandpass", 1500, 0.8, 0.04 + i * 0.07);
  osc("triangle", 300, 620, 0.2, 0.2, 0.2); osc("triangle", 700, 170, 0.12, 0.24, RISS);
  TRITT.forEach((z, i) => osc("sine", 120, 36, 0.16 + i * 0.1, 0.5 + i * 0.18, z)); noise(0.3, 0.5, "lowpass", 700, 0.9, TRITT[2], 140);
  osc("square", 900, 500, 0.03, 0.12, GRIFF); osc("sine", 260, 980, 0.16, 0.26, HUB);
  osc("triangle", 880, 420, 0.09, 0.3, TREFFER); osc("triangle", 330, 230, 0.16, 0.26, ZUCK);
  for (let i = 0; i < 3; i++) osc("sine", 150, 60, 0.07, 0.42, LOS + 0.1 + i * 0.116);
  osc("sine", 380, 900, 0.07, 0.26, ZURUECK);
};
