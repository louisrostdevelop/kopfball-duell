// Schlepptau: Eine Rakete mit dem Torschützen im Bullauge zündet am Tor und rast übers Feld. Das Seil an ihrem Heck reißt den
// Gegner im Raumanzug aus den Wolken: Er fährt auf dem Ball Wasserski, bis der letzte Schub ihn mitnimmt
import {
  back, bei, blit, box, clamp, COL, drawBall, drawHead, einmal, ell, ENDE, eo, feld, frei, INK, inside, layer, mix, poly, rand, rng, rohr, shade, shape, smooth, star, strich, TAU, welt,
} from "../../zeichnen.js";

const L = 5;   // Kontur
const ZUENDUNG = 0.38, LUGT = 0.5, RUCK = 0.66, TURM = 0.76, FEDERT = 1.12, SCHUB = 1.24, AUFTAUCHEN = 1.4;   // Zeitplan
const TAKT = 15.7;   // Kippeln auf dem Ball; Rakete und Gegner zerren im selben Takt aneinander
const HECK = 262, HAKEN = [-256, 146], SEIL = 346;   // Maße an der Rakete
const FIGUR = 1.12, HUEFTE = 84;   // Größe des Gegners und Höhe seines Drehpunkts über dem Ballfuß
const VIOLETT = "#7a4be0", GOLD_DUNKEL = "#d98e12", STAHL = "#8fa0c4", STAHL_DUNKEL = "#56658a", SCHATTEN = "#c9c5ec", GLAS = "#e2f2ff";
const WEISS = ["#b5aae6", "#e6e1fa", "#ffffff"], WELTALL = ["#43299c", "#5b3fc2", "#8263e6"];   // Wolken: Schatten, Mitte, Licht

/** weicher Übergang von 0 auf 1 ab der Zeit t0 */
const ab = (t, t0, dauer) => smooth((t - t0) / dauer);
/** Nachschwingen nach dem Ruck am Seil */
const ruckt = t => (t < RUCK ? 0 : Math.sin((t - RUCK) * 15) * Math.exp(-(t - RUCK) * 7));

// ---------- Bewegung ----------
const bahnY = x => -246 + 32 * smooth((x - 320) / 340) + 16 * Math.sin((x - 300) / 105) * smooth((x - 280) / 100) * (1 - smooth((x - 480) / 200));
/** Lage der Rakete; sx, sy: Größe längs und quer, sie duckt sich vor der Zündung und federt vor dem letzten Schub zurück */
function flug(t) {
  const start = clamp((t - ZUENDUNG - 0.03) / 0.31, 0, 1), fahrt = Math.max(0, t - 0.78) / 0.46, zerrt = ab(t, 0.86, 0.1) * Math.sin((t - 0.9) * TAKT);
  const duckt = ab(t, 0.18, 0.15) * (1 - ab(t, ZUENDUNG, 0.06)), federt = ab(t, FEDERT, 0.09) * (1 - ab(t, SCHUB, 0.04));
  const x = mix(-330, 312, eo(t / 0.17)) - 74 * duckt + 318 * start ** 1.35 - 46 * ruckt(t) + 104 * ab(t, RUCK, 0.18) - 8 * fahrt + 56 * Math.min(fahrt, 1) ** 2
    + 20 * zerrt - 58 * federt + 15000 * Math.max(0, t - SCHUB) ** 1.6;
  const bebt = Math.sin(t * 83) * (7 * duckt + 3 * federt + 2 * ab(t, ZUENDUNG, 0.1));
  const y = bahnY(x) - 24 * ab(t, 0.5, 0.14) * (1 - ab(t, RUCK, 0.1)) - 8 * fahrt + 14 * duckt - 6 * zerrt + bebt;
  const rot = -0.08 - 0.13 * duckt - 0.07 * Math.sin(start * Math.PI) - 0.05 * Math.min(fahrt, 1.3) - 0.12 * ruckt(t) - 0.05 * zerrt;
  const g = 0.68 + 0.27 * ab(t, 0.42, 0.42) + 0.02 * fahrt;
  return { x, y, rot, g, duckt, federt, sx: g * (1 - 0.22 * duckt - 0.09 * federt), sy: g * (1 + 0.17 * duckt + 0.05 * federt), heck: x - HECK * g };
}
/** Lage des Gegners: lugt aus den Wolken, wird herausgerissen, kippelt auf dem Ball.
    zug 1 = hängt gestreckt am Seil, 0 = balanciert; kippelt 1 = nach hinten gerissen, -1 = nach vorn gekippt */
function schlepp(t, p) {
  const raus = eo((t - RUCK) / 0.13), lugt = back((t - LUGT) / 0.14), weg = ab(t, SCHUB, 0.08), schwung = Math.sin((t - 0.86) * TAKT), balance = ab(t, RUCK + 0.14, 0.24);
  const zug = Math.max(ab(t, RUCK - 0.01, 0.03) * (1 - ab(t, RUCK + 0.05, 0.12)), weg), kippelt = balance * schwung;
  const satz = 40 * Math.sin(clamp((t - RUCK) / 0.22, 0, 1) * Math.PI);
  return {
    x: mix(150, p.heck - 312, raus) - 20 * kippelt + 50 * p.federt - 235 * weg, y: mix(400 - 222 * lugt, -26, raus) - satz - 14 * balance * Math.abs(schwung) - 84 * weg,
    rot: mix(-0.13 - 0.23 * kippelt, mix(0.85, 1.32, weg), zug), zug, kippelt, raus, rollt: 24 * kippelt * (1 - zug),
    hand: [mix(114, 84, zug), mix(-104, -168, zug)],
  };
}
/** Punkt u,v einer gedrehten Figur im Feld */
const punkt = ({ x, y, rot }, u, v, sx, sy = sx) => ({ x: x + sx * u * Math.cos(rot) - sy * v * Math.sin(rot), y: y + sx * u * Math.sin(rot) + sy * v * Math.cos(rot) });
/** Verschiebung der Wolkenbank: rollt bei der Zündung aus dem Tor, zieht unter der Fahrt vorbei, wird vom letzten Schub mitgerissen */
const bankX = t => -1880 * (1 - eo((t - ZUENDUNG) / 0.34)) - 420 * clamp(t - 0.72, 0, 0.6) + 2500 * ab(t, 1.37, 0.21);
/** Die echten Spieler versinken in der Wolkenbank und springen am Ende Kopf voran heraus, solange sie noch davorliegt */
const taucht = (p, r, k, e, s) => {
  if (s.calm) return { feet: true, dy: k < 1.45 ? 250 : 0 };
  const hopp = clamp((k - AUFTAUCHEN) / 0.18, 0, 1), tief = k < SCHUB ? ab(k, 0.44, 0.12) : 1 - eo(hopp * 2);
  return { feet: true, dy: 250 * tief - 46 * Math.sin(Math.PI * clamp(hopp * 1.5 - 0.5, 0, 1)) };
};

// ---------- Zeichenhilfen ----------
/** Form mit Kontur; innen: Schatten und Muster, auf die Form beschnitten */
function koerper(c, pfad, farbe, breite, innen) { shape(c, pfad, farbe, null); inside(c, pfad, innen); shape(c, pfad, null, INK, breite); }
/** gebogener Strich */
const bogen = (c, breite, farbe, x0, y0, x1, y1, x2, y2) => { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x1, y1, x2, y2); strich(c, breite, farbe); };
/** Comic-Wolke aus Kreisen [x, y, r] mit gemeinsamer Kontur, Licht oben */
function wolken(c, kreise, [schatten, mitte, licht]) {
  if (!kreise.length) return;
  const pfad = (dx, dy) => { c.beginPath(); for (const [x, y, r] of kreise) { c.moveTo(x + dx * r + r, y + dy * r); c.arc(x + dx * r, y + dy * r, r, 0, TAU); } };
  c.save(); pfad(0, 0); strich(c, 12, INK); c.fillStyle = licht; c.fill(); c.clip();
  pfad(0.1, 0.26); c.fillStyle = mitte; c.fill();
  pfad(0.24, 0.86); c.fillStyle = schatten; c.fill(); c.restore();
}
/** Spiegelung am vorderen Rand eines runden Glases */
const glanz = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r * 0.95, -0.95, -0.1); c.moveTo(x + r * 0.94, y + r * 0.12); c.arc(x, y, r * 0.95, 0.13, 0.3); strich(c, r * 0.1, "#fff"); };

// ---------- Rauch und Feuer ----------
/** Vorfreude: Wölkchen quellen an der Düse auf, bis es knallt */
function vorrauch(c, t, p) {
  const da = 1 - ab(t, 0.42, 0.1), kreise = [];
  for (const [i, [x, y, r]] of [[-14, 8, 25], [-50, 26, 36], [-94, 12, 29], [-76, 58, 30], [-128, 44, 20]].entries()) {
    const k = back((t - 0.1 - i * 0.03) / 0.14) * da; if (k > 0.2) kreise.push([p.heck + x * k - 60 * (t - 0.1), p.y + 14 + y + 40 * (t - 0.1), r * k + 3 * Math.sin(t * 30 + i * 2)]);
  }
  wolken(c, kreise, WEISS);
}
/** Rauchspur wie ein Stück Weltall bis zur Düse bei bis: türmt sich hinter dem Gegner auf und zerfällt nach dem letzten Schub
    vom Tor her in Wölkchen */
function spurwolken(c, t, bis) {
  const oben = [], unten = [], kern = [], sterne = [], turm = ab(t, LUGT, TURM - LUGT), bug = Math.min(bis, 330), ende = mix(-900, 2000, clamp((t - SCHUB) / 0.32, 0, 1) ** 1.7);
  for (let i = 0; i < 46; i++) {
    const x = -230 + i * 44; if (x > bis - 34) break;
    const rest = smooth((x - ende) / 900) * (i % 3 ? 1 : 1.3) - (i % 3 ? 0 : 0.3); if (rest < 0.25) continue;
    const hoehe = turm * Math.min(rest, 1) ** 2, dick = hoehe * smooth((bug - 50 - x) / 230), hoch = hoehe * smooth((bug + 40 - x) / 190), y = bahnY(x + HECK * 0.9) + 4 + 7 * Math.sin(i * 1.9);
    const r = 32 + 4 * Math.sin(i * 2.4) + (30 + 12 * Math.sin(i * 1.7)) * dick;
    kern.push([x, y + 22 * dick, r * rest]);
    if (i % 2 && hoch > 0.15) oben.push([x - 6, y - 106 * hoch, (30 + 52 * hoch + 6 * Math.sin(i)) * mix(0.4, 1, rest)]);
    if (i % 2 && dick > 0.15) unten.push([x + 8, y + 112 * dick, r * rest]);
    if (i % 2 && dick > 0.6 && rest > 0.8) sterne.push([x + 9 * Math.sin(i * 5), y - 60 + 118 * Math.sin(i * 2.9), 6 + 5 * (i % 3)]);
  }
  for (const kreise of [oben, unten, kern]) wolken(c, kreise, WELTALL);
  c.beginPath(); for (const [x, y, r] of sterne) star(x, y, r * 0.32, r, 4)(c); c.fillStyle = "#e9e0ff"; c.fill();
}
function spur(c, t, p) {
  if (t < ZUENDUNG) return;
  if (t < TURM || t > SCHUB) { spurwolken(c, t, p.heck); return; }
  // dazwischen steht der Turm still und kommt vorgezeichnet; ein Bausch an der Düse verdeckt die Schnittkante
  const x = p.heck - 72;
  inside(c, box(-240, -460, x + 240, 480, 0), () => blit(c, layer("rakete-spur", -240, -460, 760, 20, k => spurwolken(k, SCHUB, 720))));
  blit(c, layer("rakete-bausch", -56, -56, 76, 56, k => wolken(k, [[-4, 0, 42], [34, 4, 32]], WELTALL)), x, bahnY(x + HECK * 0.9) + 4);
}
/** Zündung: violetter Zackenkranz hinter der Flamme */
function knall(c, t, p) {
  const k = (t - ZUENDUNG) / 0.2; if (k <= 0 || k >= 1) return;
  bei(c, p.heck - 34, p.y + 10, 0.2, back(k * 3) * (1 - smooth((k - 0.55) / 0.45)), () => {
    shape(c, star(0, 0, 112, 190, 8), VIOLETT, INK, 8); shape(c, star(0, 0, 84, 138, 8, 0.1), "#b79bff", null);
  });
}
/** Fahrtwind unter dem Rumpf, gleichlaufend mit der Rakete */
function fahrtwind(c, t) {
  const k = ab(t, 0.5, 0.12) * (1 - ab(t, SCHUB + 0.1, 0.1)); if (k <= 0) return;
  c.beginPath();
  for (const [y, lang, dick, vor] of [[118, 290, 12, 300], [168, 230, 15, 70]]) {
    const x = 330 - ((vor + t * 2100) % 640), e = x - lang * k;
    c.moveTo(x, y); c.quadraticCurveTo(x - 30, y - dick, e, y); c.quadraticCurveTo(x - 30, y + dick, x, y);
  }
  c.fillStyle = "#fff"; c.fill();
}
/** Triebwerksflamme nach hinten, Wurzel bei 0,0, dazu der glühende Düsenrand */
function flamme(c, t, lang, breit, farben) {
  const zunge = (kl, kb) => {
    const e = -lang * kl, w = breit * kb, u = breit * 0.3 * Math.sin(t * 25) * kl;
    c.beginPath(); c.moveTo(0, -w); c.bezierCurveTo(e * 0.3, -w * 1.6, e * 0.5, -w, e * 0.86, -w * 0.95 + u); c.quadraticCurveTo(e * 0.7, -w * 0.45, e, u);
    c.quadraticCurveTo(e * 0.7, w * 0.45, e * 0.86, w * 0.95 + u); c.bezierCurveTo(e * 0.5, w, e * 0.3, w * 1.6, 0, w); c.closePath();
  };
  zunge(1, 1); strich(c, 12, INK);
  [[1, 1], [0.86, 0.78], [0.64, 0.54], [0.4, 0.28]].forEach(([kl, kb], i) => { zunge(kl, kb); c.fillStyle = farben[i]; c.fill(); });
}

// ---------- Rakete ----------
/** Seitenansicht, Nase nach +x, Mitte 0,0, Länge 580 */
const raketenbild = col => layer("rakete-seite" + col, -320, -190, 320, 190, c => {
  const dunkel = shade(col, -0.32), hell = shade(col, 0.36);
  const rumpf = q => {
    q.moveTo(-226, -52); q.bezierCurveTo(-140, -114, 60, -114, 160, -66); q.quadraticCurveTo(262, -26, 296, 0);
    q.quadraticCurveTo(262, 26, 160, 66); q.bezierCurveTo(60, 114, -140, 114, -226, 52); q.closePath();
  };
  const ring = (x, b) => q => { q.moveTo(x, -120); q.quadraticCurveTo(x + 26, 0, x, 120); q.lineTo(x + b, 120); q.quadraticCurveTo(x + b + 26, 0, x + b, -120); q.closePath(); };
  const schatten = (farbe, y0, y1, y2) => { c.fillStyle = farbe; c.beginPath(); c.moveTo(-320, 180); c.lineTo(-320, y0); c.quadraticCurveTo(40, y1, 320, y2); c.lineTo(320, 180); c.fill(); };
  // Düse
  shape(c, poly([[-220, -44], [-262, -62], [-262, 62], [-220, 44]]), STAHL_DUNKEL, INK, L + 1);
  c.fillStyle = STAHL; c.fillRect(-256, -50, 30, 24);
  // Leitwerk, jede Flosse mit Lichtkante
  for (const f of [-1, 1]) {
    const flosse = q => { q.moveTo(-70, f * 78); q.quadraticCurveTo(-150, f * 162, -292, f * 172); q.quadraticCurveTo(-240, f * 100, -224, f * 44); q.closePath(); };
    shape(c, flosse, f < 0 ? col : shade(col, -0.2), INK, L + 2);
  }
  bogen(c, 9, hell, -122, -114, -182, -149, -250, -157); bogen(c, 8, col, -206, 96, -218, 124, -238, 148);
  shape(c, star(-196, -112, 10, 23), COL.gold, INK, 4);
  // Rumpf mit Nase und Ringen
  koerper(c, rumpf, "#f7f8ff", L + 3, () => {
    schatten("#c5c4ea", 22, 78, 6); schatten("#9d9bd2", 58, 112, 30);
    shape(c, q => { q.moveTo(152, -120); q.quadraticCurveTo(186, 0, 152, 120); q.lineTo(320, 120); q.lineTo(320, -120); q.closePath(); }, col, INK, L);
    c.beginPath(); c.moveTo(170, 120); c.lineTo(180, 26); c.quadraticCurveTo(240, 18, 320, -4); c.lineTo(320, 120); c.fillStyle = dunkel; c.fill();
    bogen(c, 10, hell, 186, -44, 222, -34, 250, -18);
    for (const [x, b] of [[-196, 34], [-140, 16]]) koerper(c, ring(x, b), col, 4, () => { c.fillStyle = dunkel; c.fillRect(-320, 40, 640, 90); });
    bogen(c, 10, "#fff", -92, -80, -52, -88, -30, -88);
  });
  shape(c, q => { q.moveTo(-250, -10); q.lineTo(-90, -10); q.quadraticCurveTo(-64, 0, -90, 12); q.lineTo(-250, 12); q.closePath(); }, dunkel, INK, L);
  bogen(c, 5, col, -240, -4, -170, -4, -96, -4);
  for (const [x, y] of [[-56, -48], [-56, 50], [134, -44], [134, 44]]) shape(c, ell(x, y, 6), STAHL, INK, 3);
  // Öse für das Seil
  shape(c, ell(...HAKEN, 18), COL.gold, INK, L); shape(c, ell(...HAKEN, 7), STAHL_DUNKEL, INK, 3);
  // Bullauge
  shape(c, ell(40, 0, 88), COL.gold, INK, L + 2);
  c.beginPath(); c.arc(40, 0, 78, 0.4, 2.4); strich(c, 7, GOLD_DUNKEL); c.beginPath(); c.arc(40, 0, 78, 3.5, 5); strich(c, 7, "#fff8c8");
  shape(c, ell(40, 0, 70), "#a9cbee", INK, L); inside(c, ell(40, 0, 67), () => shape(c, ell(47, 7, 66), GLAS, null));
}, 1.1);
function rakete(c, s, p) {
  const t = s.t, puls = Math.sin(t * 17), feuer = Math.max(ab(t, ZUENDUNG, 0.05), 0.42 * p.duckt);   // beim Ducken züngelt schon ein Flämmchen
  const farben = [VIOLETT, ...(s.i ? ["#1c9dff", "#5fe4ff", "#f0feff"] : ["#ff5a1c", "#ffb01f", "#fff6c4"])];
  const kopf = layer("rakete-kopf" + s.ch, -102, -107, 102, 77, k => drawHead(k, s.ch, 0, 0, 51, { dir: 1, mood: "happy", look: 0, t: 0 }), 1.1);
  bei(c, p.x, p.y, p.rot, p.sx, () => {
    if (feuer > 0.05) bei(c, 2 - HECK, 0, 0, feuer, () => flamme(c, t, 116 + 16 * puls - 40 * p.federt + 95 * ab(t, SCHUB, 0.05), 46 + 5 * puls, farben));
    blit(c, raketenbild(s.col));
    inside(c, ell(40, 0, 67), () => bei(c, 37, 15 + 5 * Math.sin(t * 19), -p.rot, 1, () => blit(c, kopf)));
    glanz(c, 40, 0, 64);
    if (feuer > 0.05) { shape(c, ell(3 - HECK, 0, 9, 54), farben[2], INK, 4); shape(c, ell(2 - HECK, 0, 5, 30), farben[3], null); }
  }, p.sy);
}
/** Startrampe vor dem Tor: drei Lampen zählen herunter, nach der Zündung versinkt sie */
function rampe(c, t) {
  const versinkt = ab(t, 0.48, 0.16); if (versinkt >= 1) return;
  bei(c, 92, 260 * versinkt, 0, 1, () => {
    blit(c, layer("rakete-rampe", -130, -220, 230, 24, k => {
      const bock = poly([[-60, 0], [-46, -134], [66, -148], [74, 0]]), schiene = poly([[-108, -148], [176, -191], [182, -161], [-108, -116]]);
      k.beginPath(); bock(k); schiene(k); strich(k, 20, "#fff");   // helle Außenkontur vor Netz und Knall
      koerper(k, bock, "#52659c", L + 1, () => { shape(k, poly([[42, 0], [40, -160], [90, -160], [90, 0]]), "#3d4b75", null); k.fillStyle = "#3d4b75"; k.fillRect(-70, -136, 150, 20); });
      shape(k, box(-70, -10, 154, 20, 8), STAHL, INK, L);
      koerper(k, schiene, COL.gold, L + 1, () => bogen(k, 16, GOLD_DUNKEL, -120, -112, 40, -136, 200, -160));
    }));
    for (const [i, x] of [-28, 9, 46].entries()) {
      const an = t > 0.08 + 0.11 * i, farbe = i < 2 ? "#ff4d42" : "#6dff5c";
      shape(c, ell(x, -62, 17), an ? farbe : "#1b2340", INK, L);
      if (an) { bogen(c, 5, "#fff", x - 8, -65, x - 6, -72, x, -72); c.beginPath(); c.arc(x, -62, 24, 0, TAU); c.save(); c.globalAlpha *= 0.55; strich(c, 8, farbe); c.restore(); }
    }
  }, back(t / 0.16));
}

// ---------- Gegner am Seil ----------
/** Raumhelm in der Farbe des Gegners, im Visier aufgerissene Augen und offener Mund */
const helm = (s, col, dunkel) => layer("rakete-helm" + s.gegner + s.i, -100, -104, 100, 92, c => {
  const visier = ell(8, 4, 69, 66);
  shape(c, box(-91, -16, 30, 44, 12), dunkel, INK, L);
  koerper(c, ell(0, 0, 82, 80), "#fff", L + 2, () => {
    c.fillStyle = SCHATTEN; c.beginPath(); c.rect(-90, -90, 180, 180); c.arc(12, -14, 84, 0, TAU, true); c.fill("evenodd");
    shape(c, q => { q.moveTo(-26, -90); q.quadraticCurveTo(-16, -70, -14, -50); q.lineTo(14, -50); q.quadraticCurveTo(12, -70, 2, -90); }, col, INK, 4);
  });
  koerper(c, visier, GLAS, L, () => {
    drawHead(c, s.gegner, 4, 18, 48, { dir: 1, mood: "sad", look: 0, t: 0 });
    for (const f of [-1, 1]) { shape(c, ell(11 + f * 16, 13, 14.5, 18), "#fff", INK, 3.5); shape(c, ell(15 + f * 15, 14, 4.8), INK, null); }
    shape(c, ell(12, 47, 13, 14), "#7a1f2b", INK, 4); shape(c, ell(12, 55, 8, 5), "#ff7a8a", null);
  });
  glanz(c, 8, 4, 63);
}, 1.15);
function schuh(c, x, y, rot, farbe) {
  bei(c, x, y, rot, 1, () => {
    shape(c, q => { q.moveTo(-17, 7); q.quadraticCurveTo(-18, -17, 3, -14); q.quadraticCurveTo(31, -11, 30, 7); q.closePath(); }, farbe, INK, L);
    bogen(c, 4, "#fff", -13, 3, 6, 3, 26, 3);
  });
}
/** Schal knattert im Fahrtwind */
function schal(c, t, col, dunkel) {
  const w = u => Math.sin(t * 21 - u * 4.2) * 34 * u;
  shape(c, q => {
    q.moveTo(0, -13); q.bezierCurveTo(-50, -9 + w(0.35), -84, 21 + w(0.7), -152, 15 + w(1)); q.lineTo(-136, 32 + w(1));
    q.lineTo(-156, 51 + w(1)); q.bezierCurveTo(-84, 53 + w(0.7), -50, 23 + w(0.35), 0, 13); q.closePath();
  }, col, INK, L);
  bogen(c, 7, dunkel, -120, 39 + w(0.9), -76, 39 + w(0.65), -40, 19 + w(0.3));
}
/** Der Gegner um seine Hüfte: Ein Fuß tänzelt auf dem Ball, das andere Bein und der hintere Arm rudern */
function figur(c, s, g) {
  const col = s.i ? COL.p1 : COL.p2, dunkel = shade(col, -0.3), hell = "#f9f9ff", fern = "#c2d0e6", z = g.zug, k = g.kippelt;
  // hinterer Arm mit gespreizter Hand
  const hx = mix(-152 + 14 * Math.abs(k), -96, z), hy = mix(-112 - 64 * k, -30, z), richtung = Math.atan2(hy + 92, hx + 84);
  rohr(c, q => { for (const f of [-0.7, 0, 0.7]) { q.moveTo(hx, hy); q.lineTo(hx + 18 * Math.cos(richtung + f), hy + 18 * Math.sin(richtung + f)); } }, 8, dunkel);
  rohr(c, q => { q.moveTo(-40, -86); q.quadraticCurveTo(-90, -78, hx, hy); }, 17, fern);
  shape(c, ell(hx, hy, 14), dunkel, INK, L);
  bei(c, -20, -87, -0.6 * g.rot, 1, () => schal(c, s.t, col, dunkel));
  // freies Bein strampelt nach vorn, Standbein in der Hocke
  const fx = mix(66 + 8 * k, -14, z), fy = mix(-12 - 34 * k, 8, z);
  rohr(c, q => { q.moveTo(-26, -34); q.lineTo(mix(26, -20, z), mix(-50 - 14 * k, -14, z)); q.lineTo(fx, fy); }, 21, fern);
  schuh(c, fx + 4, fy - 1, mix(-0.5 - 0.35 * k, 1.1, z), dunkel);
  rohr(c, q => { q.moveTo(-28, -38); q.lineTo(mix(24, -34, z), mix(-37, -10, z)); q.lineTo(mix(-4, -46, z), mix(-8, 14, z)); }, 22, hell);
  schuh(c, mix(0, -44, z), mix(-3, 14, z), mix(0, 1.2, z), col);
  // Rucksack, Rumpf mit Gurt, Helm
  shape(c, box(-76, -104, 34, 56, 11), dunkel, INK, L); shape(c, box(-70, -92, 14, 8, 3), COL.gold, null);
  koerper(c, q => { q.moveTo(-52, -106); q.quadraticCurveTo(-62, -62, -52, -34); q.quadraticCurveTo(-34, -12, -6, -26); q.quadraticCurveTo(10, -62, 2, -106); q.closePath(); }, hell, L + 1, () => {
    c.fillStyle = SCHATTEN; c.beginPath(); c.moveTo(-70, -96); c.quadraticCurveTo(-40, -40, 20, -50); c.lineTo(20, 0); c.lineTo(-70, 0); c.fill();
    shape(c, poly([[-70, -62], [20, -66], [20, -51], [-70, -46]]), col, null);
  });
  bei(c, mix(-24, -14, z), -160, 0.1 - g.rot * 0.55, 0.92, () => blit(c, helm(s, col, dunkel)));
  // vorderer Arm am Griff
  const [gx, gy] = g.hand;
  rohr(c, q => { q.moveTo(gx, gy - 27); q.lineTo(gx, gy + 27); }, 11, COL.gold);
  rohr(c, q => { q.moveTo(-14, -84); q.quadraticCurveTo(mix(34, 48, z), mix(-78, -96, z), gx - 12, gy + 2); }, 19, hell);
  shape(c, ell(gx - 1, gy, 16), col, INK, L);
  for (const y of [gy - 5, gy + 5]) bogen(c, 4, dunkel, gx - 3, y, gx + 3, y, gx + 9, y);
}
function wasserski(c, s, g) {
  const t = s.t;
  bei(c, g.x, g.y, 0, FIGUR, () => {
    if (g.raus > 0 && t < SCHUB) {
      drawBall(c, s.skin, g.rollt, -46, 46, t * 24);
      c.beginPath(); for (const w of [2.5, 3.3]) { c.moveTo(g.rollt + 62 * Math.cos(w), -46 + 62 * Math.sin(w)); c.arc(g.rollt, -46, 62, w, w + 0.5); } strich(c, 13, INK); strich(c, 6, "#fff");
    }
    bei(c, g.rollt * 0.3, -HUEFTE, g.rot, 1, () => figur(c, s, g));
  });
}
/** Seil fester Länge: hängt durch, sobald sich beide näher kommen, und schwirrt nach dem Ruck */
function seil(c, t, von, bis) {
  const d = Math.hypot(von.x - bis.x, von.y - bis.y), lose = 1 - ab(t, LUGT, 0.1), schwirrt = t < RUCK - 0.06 ? 0 : 26 * Math.sin((t - RUCK + 0.06) * 70) * Math.exp(-(t - RUCK + 0.06) * 9);
  const bauch = 30 * lose + 2 * Math.sqrt(0.375 * d * Math.max(0, SEIL - d)) * ab(t, RUCK, 0.1) + schwirrt;
  const linie = q => { q.moveTo(von.x, von.y); q.quadraticCurveTo((von.x + bis.x) / 2 + bauch * 0.25, (von.y + bis.y) / 2 + bauch, bis.x, bis.y); };
  rohr(c, linie, 11, "#ffd98a"); c.save(); c.lineCap = "butt"; c.setLineDash([7, 15]); c.beginPath(); linie(c); strich(c, 11, "#c98a3c"); c.restore();
}

// ---------- Wolken und Ball ----------
/** Wolkenbank vor den Spielern, läuft an beiden Enden klein aus */
function wolkenbank(c, t) {
  const v = bankX(t); if (v < -1870 || v > 2300) return;
  blit(c, layer("rakete-bank", -480, -90, 2050, 170, k => {
    const kreise = [], z = rng(29), auslauf = x => clamp((x + 470) / 330, 0.3, 1) * clamp((2030 - x) / 330, 0.3, 1);
    for (let x = -440, gross = 0; x < 2000; gross ^= 1) {
      const e = auslauf(x), r = (gross ? z(56, 88) : z(34, 52)) * e;
      kreise.push([x, (gross ? z(42, 56) : 42) + 16 * (1 - e), r]); x += r * (gross ? 0.92 : 1.05);
    }
    for (let x = -300; x < 1870; x += 58) kreise.push([x, z(122, 146), z(66, 84)]);
    wolken(k, kreise, WEISS);
  }), v);
}
/** Die Wolken beulen sich aus, wo der Gegner auftaucht, und spritzen beim Ruck auseinander */
function ausbruch(c, t) {
  const beule = ab(t, LUGT, 0.12), u = clamp((t - RUCK) / 0.12, 0, 1); if (beule <= 0 || u >= 1) return;
  wolken(c, [[-150, 20, 30], [-104, 74, 40], [-54, 60, 46], [4, 40, 54], [66, 74, 44], [116, 84, 36], [158, 34, 26]].map(([x, h, r]) =>
    [150 + x * (0.7 + 0.5 * eo(u)), 60 - 40 * beule * (1 - u) - (0.6 * h + 80) * Math.sin(u * Math.PI) * 0.9, r * beule * (1 - 0.6 * u ** 3)]), WEISS);
}
/** Der Ball pflügt durch die Wolken: flache Heckwelle, Flocken spritzen hoch */
function gischt(c, t, g) {
  const k = smooth((g.raus - 0.9) / 0.1) * (1 - ab(t, SCHUB, 0.08)); if (k < 0.3) return;
  const w = i => Math.sin(t * 19 - i * 1.3), x = g.x + g.rollt;
  wolken(c, [[70, -2, 20], [36, 8, 26], [-10, 14, 28], [-62, 0, 30], [-104, -8, 23], [-138, -8, 15]].map(([u, y, r], i) => [x + u, y + 5 * w(i), r * k * (1 + 0.12 * w(i + 2))]), WEISS);
  for (const [i, [weit, hoch, r]] of [[118, 84, 15], [160, 62, 19], [190, 108, 12]].entries()) {
    const u = (t * 3.4 + i * 0.24) % 1;
    shape(c, ell(x - 40 - weit * u, 4 - hoch * 4 * u * (1 - u), r * k * (1 - 0.4 * u)), "#fff", INK, L);
  }
}
/** Nach dem letzten Schub hüpft der Ball allein in eine Lücke zwischen den Spielern */
function ballAllein(c, s) {
  const u = s.t - SCHUB; if (u < 0) return;
  s.absprung ??= schlepp(SCHUB, flug(SCHUB));
  const { x, y } = s.absprung, ziel = s.ballZiel ??= frei(s, [260, 180, 340, 100, 420, 0, 520].map(d => x + d), 85);
  const h = -y * Math.max(0, 1 - (u / 0.1) ** 2) + (u > 0.1 ? 90 * Math.abs(Math.sin((u - 0.1) * 15)) * Math.exp(-(u - 0.1) * 5) : 0), k = eo(u / 0.4);
  bei(c, mix(x, ziel, k), -h, 0, FIGUR, () => drawBall(c, s.skin, 0, -46, 46, SCHUB * 24 + 9 * k));
}
function funken(s, a, p) {
  a.shake(22);
  for (let i = 0; i < a.n(10); i++) {
    const ort = welt(s, p.heck - rand(40, 160), p.y + rand(-70, 70)), col = i % 2 ? "#b79bff" : COL.gold;
    a.P({ type: "star", ...ort, vx: s.dir * rand(-200, 900), vy: rand(-520, 160), g: 700, life: rand(0.4, 0.8), size: rand(8, 15), col, vr: rand(-8, 8), drag: 1.6 });
  }
}

export default {
  vorschau: [0, 1290],
  dur: ENDE, still: 1.05, hoch: 412, ball: true, react: { opp: taucht, me: taucht },
  start(s, a) { s.calm = a.calm; a.shake(12); },
  back(c, s, a) {
    const t = s.t, p = flug(t);
    einmal(s, "zuendet", ZUENDUNG, () => funken(s, a, p));
    einmal(s, "schiebt", SCHUB, () => a.shake(20));
    feld(c, s, () => {
      rampe(c, t); spur(c, t, p); vorrauch(c, t, p);
      bei(c, p.x, p.y, p.rot, p.g, () => fahrtwind(c, t));
      knall(c, t, p); ballAllein(c, s); rakete(c, s, p);
    });
  },
  front(c, s) {
    const t = s.t, p = flug(t), g = schlepp(t, p);
    feld(c, s, () => {
      if (t > LUGT) wasserski(c, s, g);
      if (t > ZUENDUNG + 0.06) seil(c, t, punkt(p, ...HAKEN, p.sx, p.sy), punkt({ ...g, y: g.y - HUEFTE * FIGUR }, ...g.hand, FIGUR));
      gischt(c, t, g); ausbruch(c, t); wolkenbank(c, t);
    });
  },
};
