// Tor-Moment und Super-Moment: große Einblendungen über dem laufenden Spiel. Reine Zeichnung mit eigener Uhr, das Spiel
// rechnet unverändert weiter. render.js ruft die Teile an ihrer Stelle in der Tiefe auf:
//   momentCam    Kamera (nur Ziel und Zoom der vorhandenen Kamera)
//   momentBehind hinter Toren, Spielern und Ball: Abdunkeln, Strahlen, Zackenstern, Druckwelle, Blick-Einblendung des Supers
//   momentFront  vor den Spielern, hinter gekauften Torexplosionen: Konfetti, Band mit dem Schützen
//   momentKarte  über allem, online bei „Weniger Bewegung“ statt der Wiederholung: Spielstand und Schütze, steht still
// Bei „Weniger Bewegung“: keine Kamerafahrt, kein Blitz, nichts fliegt; die Einblendungen blenden nur auf und ab.
import { W, H, G, COL, SUPERS, charById } from "../../content/config.js";
import { displayFont } from "../../content/i18n.js";
import { REPLAY_START } from "../../core/physics.js";
import { drawHead } from "./art.js";
import { INK, TAU, shade } from "./paint.js";
import { back, blit, box, clamp, eo, glow, layer, rng, shape, smooth } from "./layers.js";

const TEAM = [COL.p1, COL.p2];
const TOR_BAND = 0.24, SUPER_DAUER = 0.76;
let tor = null;                    // { t, i, x, y, text, sub, ch, mood, gold, fx, aus, von }
const sup = [null, null];          // je Spieler { t, i, k, x, y, n Super-Zählung beim Start, aus 0..1 ausgeblendet, weg zurückgenommen, alt vom anderen Super abgelöst, von }
let karte = null;                  // letztes Tor für momentKarte { i, ch, mood, name }
let neu = 0;                       // Spieler mit dem neuesten Super

/** Tor von Spieler i. ch: Kopf im Band (beim Eigentor der Unglücksrabe), fx: gekaufte Torexplosion läuft */
export function startGoal(o) { tor = { t: 0, aus: 0, ...o }; karte = { i: o.i, ch: o.ch, mood: o.mood, name: o.name }; sup[0] = sup[1] = null; }
/** Super von Spieler i. Online kann derselbe Schuss nach einer Korrektur noch einmal gemeldet werden: Doppel, außer die
 *  Korrektur hatte ihn schon zurückgenommen */
export function startSuper(o) {
  const m = sup[o.i];
  if (tor || (m && m.k === o.k && m.t < 0.6 && !m.weg)) return;
  sup[o.i] = { t: 0, aus: 0, ...o }; neu = o.i;
  const andere = sup[1 - o.i]; if (andere) andere.alt = true;
}
export function clearMoments() { karte = tor = sup[0] = sup[1] = null; }
/** Für Tests: was gerade läuft */
export const momentInfo = () => ({ goal: tor && { ...tor }, karte: karte && { ...karte }, supers: sup.map(m => m && { ...m }) });
export const momentOn = () => !!(tor && tor.t < 2) || !!(sup[0] || sup[1]);

/** Uhren weiter; st: Spielstand, replay: Wiederholung läuft */
export function tickMoments(dt, st, replay) {
  if (tor) {
    tor.t += dt;
    // weg mit Beginn der Wiederholung, beim Überspringen und beim nächsten Anstoß
    if (replay || st.ph !== "goal" || st.pt < REPLAY_START - 0.05 || tor.t > 4) tor = null;
    else tor.aus = Math.max(smooth((REPLAY_START + 0.27 - st.pt) / 0.24), smooth((tor.t - 1.75) / 0.25));
  }
  for (const i of [0, 1]) {
    const m = sup[i]; if (!m) continue;
    m.t += dt;
    // Super gab es nach einer Korrektur doch nicht (seine Zählung geht zurück): Einblendung geht gleich wieder. Löst er
    // wenige Takte später doch aus, kommt sie zurück (rbpeer.js meldet ihn bis 2 Takte Abstand nicht noch einmal)
    if (st.stats) { m.n ??= st.stats[i].supers; m.weg = st.stats[i].supers < m.n; }
    m.aus = clamp(m.aus + (m.weg || m.alt ? dt : -dt) / 0.12, 0, 1);
    if (m.t > SUPER_DAUER || m.aus >= 1 || replay) sup[i] = null;
  }
}

/** Weicher Übergang, wenn der Moment beginnt, während die Kamera noch nah dran ist (zweiter Super, Tor kurz nach Super) */
function blende(m, cam, ziel) {
  if (m.von === undefined) m.von = cam && cam.z > 1.001 ? { z: cam.z, x: cam.x, y: cam.y } : null;
  const v = m.von, k = v ? smooth(m.t / 0.2) : 1; if (k >= 1) return ziel;
  return { z: v.z + (ziel.z - v.z) * k, x: v.x + (ziel.x - v.x) * k, y: v.y + (ziel.y - v.y) * k };
}
/** Kameraziel des laufenden Moments { z, x, y } oder null. V: sichtbarer Ausschnitt ohne Zoom, cam: Kamera im vorigen Bild */
export function momentCam(st, V, calm, cam = null) {
  if (calm) return null;
  if (tor && tor.t < 0.95) {
    const { t, x, y } = tor, zu = smooth((t - 0.55) / 0.4);
    return blende(tor, cam, { z: t < 0.55 ? 1 + 0.42 * smooth(t / 0.07) - 0.1 * smooth((t - 0.1) / 0.45) : 1.32 - 0.24 * zu, x: x + (W / 2 - x) * zu, y: y - 60 });
  }
  const m = sup[neu]; if (!m || m.t > 0.68) return null;
  const p = st.p[m.i], b = st.b, w = V.x1 - V.x0, h = V.y1 - V.y0, punch = cam?.punch || 0;
  // Nur so nah heran, dass beide Spieler und der Ball ganz im Bild bleiben; ist der Ball darüber, bleibt der obere
  // Bildrand stehen (dort sitzt sein Hinweispfeil)
  const xs = [st.p[0].x, st.p[1].x, clamp(b.x, V.x0, V.x1)], ys = [st.p[0].y, st.p[1].y, b.y];
  const x0 = Math.max(V.x0, Math.min(...xs) - 90), x1 = Math.min(V.x1, Math.max(...xs) + 90), y0 = Math.max(V.y0, Math.min(...ys) - 90), y1 = Math.min(V.y1, Math.max(...ys) + 90);
  const nah = clamp(Math.min(w / (x1 - x0), h / (y1 - y0)) - punch, 1, 1.16);
  const vor = (m.von === undefined ? cam && cam.z > 1.001 : m.von) ? 1 : smooth(m.t / 0.1);   // schon nah dran: nicht erst wieder heraus
  const k = vor * (1 - smooth((m.t - 0.34) / 0.3)) * (1 - m.aus);
  const c = blende(m, cam, { z: 1 + (nah - 1) * k, x: p.x + (W / 2 - p.x) * (1 - k), y: p.y - 40 }), z = Math.min(c.z, nah), q = z + punch;
  // die Kamera zoomt um W/2, H/2 (render.js): Abstand von dort zu den vier Bildrändern
  return { z, x: clamp(c.x, x1 - (V.x1 - W / 2) / q, x0 + (W / 2 - V.x0) / q), y: clamp(c.y, y1 - (V.y1 - H / 2) / q, y0 + (H / 2 - V.y0) / q) };
}

// ---------- Bausteine ----------
function zacken(c, x, y, r1, r2, n, rot, seed = 3) { const r = rng(seed); c.beginPath(); for (let k = 0; k < n * 2; k++) { const a = rot + k * Math.PI / n, q = k % 2 ? r1 : r2 * r(0.78, 1.12); if (k) c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); else c.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); }
/** Tempolinien vom Bildrand auf einen Punkt zu; drehen langsam statt zu flackern */
function linien(c, x, y, innen, a, col, seed, dreh, n) {
  const r = rng(seed); c.fillStyle = col; c.globalAlpha = a; c.beginPath();
  for (let k = 0; k < n; k++) { const an = k / n * TAU + r(-0.04, 0.04) + dreh, w = r(0.008, 0.03) * 54 / n, q = innen * r(0.85, 1.35); c.moveTo(x + Math.cos(an) * q, y + Math.sin(an) * q); c.lineTo(x + Math.cos(an - w) * 2300, y + Math.sin(an - w) * 2300); c.lineTo(x + Math.cos(an + w) * 2300, y + Math.sin(an + w) * 2300); c.closePath(); }
  c.fill(); c.globalAlpha = 1;
}
/** Comic-Schrift mit Verlauf als Ebene in Entwurfs-Punkten (1280 breit), Mitte bei 0,0; k: Auflösung gegenüber der Welt */
function schrift(txt, size, col, breit, k) {
  return layer(`mo-${txt}|${size}|${col}`, -breit / 2 - size * 0.42, -size * 0.75, breit / 2 + size * 0.42, size * 0.75, c => {
    c.transform(1, 0, -0.14, 1, 0, 0); c.font = `${size}px ${displayFont()}`; c.textAlign = "center"; c.textBaseline = "middle";
    c.lineWidth = size * 0.3; c.strokeStyle = "#fff"; c.strokeText(txt, 0, 0); c.lineWidth = size * 0.17; c.strokeStyle = INK; c.strokeText(txt, 0, 0); c.fillStyle = INK; c.fillText(txt, size * 0.05, size * 0.07);
    const g = c.createLinearGradient(0, -size * 0.4, 0, size * 0.4); g.addColorStop(0, shade(col, 0.45)); g.addColorStop(0.48, col); g.addColorStop(0.52, shade(col, -0.12)); g.addColorStop(1, shade(col, -0.22)); c.fillStyle = g; c.fillText(txt, 0, 0);
  }, k);
}
const breite = (c, txt, size) => { c.font = `${size}px ${displayFont()}`; return c.measureText(txt).width; };
/** Maß der Einblendungen: Entwurf 1280 x 720, auf flachen Bildschirmen und beim Aufwärmen kleiner */
const mass = S => Math.min(S.w / 1280, S.h / 600) * (S.eng ? 0.78 : 1);

// ---------- Hinter den Spielern ----------
/** Druckwelle: dünner Ring, läuft vom Ort des Moments nach außen */
function druckwelle(c, m) {
  if (m.t >= 0.6) return;
  const q = eo(m.t / 0.5), a = 1 - m.t / 0.6; for (const [w, f] of [[17, INK], [10, "#fff"]]) { c.lineWidth = w * a; c.strokeStyle = f; c.beginPath(); c.arc(m.x, m.y, 60 + q * 640, 0, TAU); c.stroke(); }
}
// S: { V sichtbarer Ausschnitt, w, h Bildschirm, k Entwurfs-Punkte zu Welt, top Unterkante der Anzeige in px, eng Aufwärmen,
//      unten: gespielt wird an der Decke, die Bänder liegen deshalb über dem Boden (px, sonst 0), hi, calm,
//      screen(fn) zeichnet in Bildschirmpunkten }
export function momentBehind(c, st, S) {
  const { V, hi, calm } = S, dunkel = a => { c.fillStyle = `rgba(10,18,48,${a})`; c.fillRect(V.x0 - 80, V.y0 - 80, V.x1 - V.x0 + 160, V.y1 - V.y0 + 160); };
  if (tor) {
    const { t, i, x, y, fx } = tor, ein = clamp(t / (calm ? 0.2 : 0.1), 0, 1), d = clamp(1 - (t - 0.35) / 0.5, 0, 1) * (calm ? 0.36 : 0.62) * (fx ? 0.6 : 1) * ein;
    if (d > 0) { dunkel(d); if (!calm) linien(c, x, y, 250 + t * 60, d * 0.9, "#fff", 3, t * 0.25, hi ? 54 : 26); }
    const ende = fx ? 0.62 : 0.95;   // eine gekaufte Torexplosion hat das Tor bald für sich
    if (t < ende && !calm) {
      const q = back(t / 0.16) * (1 + t * 0.35) * smooth((ende - t) / 0.18);
      for (const [r1, r2, f] of [[196, 300, INK], [184, 284, "#fff"], [150, 226, COL.gold], [104, 164, TEAM[i]]]) { zacken(c, x, y, r1 * q, r2 * q, 13, 0.1); c.fillStyle = f; c.fill(); }
    }
    if (!calm) druckwelle(c, tor);
    return;
  }
  const m = sup[neu], alt = sup[1 - neu]; if (!m && !alt) return;
  if (m) {
    const t = m.t, p = st.p[m.i], d = clamp(t / (calm ? 0.2 : 0.1), 0, 1) * clamp(1 - (t - 0.36) / 0.4, 0, 1) * (calm ? 0.36 : 0.72) * (1 - m.aus);
    if (d > 0) {
      dunkel(d);
      if (!calm) linien(c, p.x, p.y, 150 + t * 60, d * 0.85, SUPERS[m.k].col, 5, t * 0.3 * (m.i ? -1 : 1), hi ? 44 : 22);
      if (hi && t < 0.5) glow(c, p.x, p.y, 240, "255,220,120", 0.8 * d);
    }
  }
  if (!calm) for (const n of sup) if (n) druckwelle(c, n);
  S.screen(() => { if (alt) blick(c, st, alt, S); if (m) blick(c, st, m, S); });
}

/** Blick-Einblendung: Schrägstreifen in der Farbe des Spielers mit entschlossenem Blick und Namen des Supers */
function blick(c, st, m, S) {
  const { w, h, calm } = S, s = mass(S), t = m.t, d = m.i ? -1 : 1, ab = Math.max(smooth((t - 0.54) / 0.2), m.aus), an = calm ? 1 : eo(t / 0.12);
  const hoch = 150 * s * (calm ? 1 : an * (1 - ab)), y = S.unten ? S.unten - 80 * s : Math.max(h * 0.245, S.top + 84 * s + 0.035 * w); if (hoch < 2) return;
  c.save(); if (calm) c.globalAlpha = Math.min(1, t / 0.1) * (1 - ab);
  c.save(); c.translate(w / 2, y); c.transform(1, -0.07 * d, 0, 1, 0, 0);
  c.fillStyle = INK; c.fillRect(-w, -hoch / 2 - 9 * s, w * 2, hoch + 18 * s); c.fillStyle = "#fff"; c.fillRect(-w, -hoch / 2 - 4 * s, w * 2, hoch + 8 * s);
  c.beginPath(); c.rect(-w, -hoch / 2, w * 2, hoch); c.clip();
  const g = c.createLinearGradient(-w / 2 * d, 0, w / 2 * d, 0), col = TEAM[m.i]; g.addColorStop(0, shade(col, 0.05)); g.addColorStop(0.45, shade(col, -0.25)); g.addColorStop(1, shade(SUPERS[m.k].col, -0.5)); c.fillStyle = g; c.fillRect(-w, -hoch, w * 2, hoch * 2);
  const r = rng(8); c.fillStyle = "rgba(255,240,190,.45)"; c.beginPath();
  for (let k = 0; k < (S.hi ? 26 : 12); k++) { const yy = r(-75, 75) * s, l = r(120, 460) * s, x = ((r() + (calm ? 0 : t) * r(2, 4)) % 1) * (w + 900 * s) - 450 * s; c.rect(d > 0 ? w / 2 - x : x - w / 2, yy, l, r(2, 6) * s); } c.fill();
  drawHead(c, st.p[m.i].ch, -d * (330 - (calm ? 60 : 60 * an - t * 40)) * s, 26 * s, 132 * s, { dir: d, mood: "angry", look: d > 0 ? 0 : Math.PI, t });
  c.restore();
  const txt = SUPERS[m.k].name.toUpperCase(), bw = m.bw ||= breite(c, txt, 92), q = Math.min(1, 660 / bw), sc = s * q * (calm ? 1 : 1 + 0.25 * (1 - eo((t - 0.05) / 0.12)));
  if (!calm) c.globalAlpha = 1 - ab;
  c.translate(w / 2 + d * (Math.max(170, -105 + bw * q / 2) + (calm ? 0 : (1 - an) * 500)) * s, y - 6 * s - 0.07 * 150 * s); c.rotate(-0.07 * d); c.scale(sc, sc);
  blit(c, schrift(txt, 92, COL.gold, bw, S.k)); c.restore();
}

// ---------- Statt der Wiederholung ----------
/** Ruhiges Standbild: neuer Spielstand, Schütze (beim Eigentor der Unglücksrabe) und Zeile dazu. a: Deckkraft 0..1, nur sie ändert sich */
export function momentKarte(c, st, S, a) {
  const m = karte; if (!m || a <= 0) return;
  m.a = a;
  const { w, h } = S, s = Math.min(w / 1280, h / 600), y = h / 2 - 300 * s;
  c.save(); c.globalAlpha = a * 0.68; c.fillStyle = INK; c.fillRect(0, 0, w, h); c.globalAlpha = a;
  const teil = (txt, x, col, size = 190) => { const bw = breite(c, txt, size); c.save(); c.translate(w / 2 + x * s, y + 178 * s); c.scale(s, s); blit(c, schrift(txt, size, col, bw, S.k)); c.restore(); return bw; };
  const weit = [0, 1].map(i => { c.font = `190px ${displayFont()}`; return 95 + c.measureText(String(st.s[i])).width / 2; });
  teil(String(st.s[0]), -weit[0], TEAM[0]); teil("–", 0, "#ffffff", 110); teil(String(st.s[1]), weit[1], TEAM[1]);
  drawHead(c, charById(m.ch).id, w / 2, y + 400 * s, 66 * s, { dir: m.i ? -1 : 1, mood: m.mood, look: m.i ? Math.PI : 0, t: 0 });
  const schild = zusatz(c, m.schild ||= { sub: m.name }, S), q = s * Math.min(1, 760 / m.schild.bw);
  c.translate(w / 2, y + 506 * s); c.scale(q, q); blit(c, schild); c.restore();
}

// ---------- Vor den Spielern ----------
const FARBEN = [COL.gold, "#ffffff", "#ff4fd8", "#3ddc84"];
export function momentFront(c, S) {
  const { V, hi, calm } = S;
  if (!tor) return;
  if (!calm && !tor.fx) konfetti(c, tor.t, V, TEAM[tor.i], hi ? 120 : 40);
  if (tor.t > TOR_BAND && tor.aus < 1) S.screen(() => band(c, S));
  else if (tor.t <= TOR_BAND) {   // Schrift vorzeichnen, je Bild ein Stück: sonst stockt das erste Bild des Bands
    c.save(); const L = satz(c, tor), k = tor.vor = (tor.vor ?? -1) + 1;
    if (k < L.z.length) { if (L.z[k] !== " ") buchstabe(tor, k, S); } else if (k === L.z.length && tor.sub) zusatz(c, tor, S);
    c.restore();
  }
}
/** Zwei Kanonen links und rechts, Bahn aus der Zeit gerechnet; je Farbe ein Pfad */
function konfetti(c, t, V, col, n) {
  const e = t - 0.2; if (e < 0) return;
  for (let f = 0; f < 5; f++) {
    const r = rng(17); c.fillStyle = f === 4 ? col : FARBEN[f]; c.beginPath();
    for (let k = 0; k < n; k++) {
      const s = k % 2 ? 1 : -1, vx = s * r(180, 1050), vy = r(-1250, -560), a = r(0, TAU), w = r(9, 18) / 2; if (k % 5 !== f) continue;
      const z = (1 - Math.exp(-1.5 * e)) / 1.5, x = (s > 0 ? V.x0 + 20 : V.x1 - 20) + vx * z, y = G - 40 + vy * z + 190 * e * e; if (y > G + 60) continue;
      const w1 = a + e * 6 * s, ux = Math.cos(w1) * w, uy = Math.sin(w1) * w, q = Math.cos(a + e * 9) * 0.67, vx2 = -uy * q, vy2 = ux * q;
      c.moveTo(x - ux - vx2, y - uy - vy2); c.lineTo(x + ux - vx2, y + uy - vy2); c.lineTo(x + ux + vx2, y + uy + vy2); c.lineTo(x - ux + vx2, y - uy + vy2); c.closePath();
    }
    c.fill();
  }
}
/** Buchstaben und Abstände der Zeile */
const satz = (c, m) => m.L ||= (() => { const z = [...m.text], b = z.map(q => breite(c, q, 172) * 1.12 + 8), sum = b.reduce((p, q) => p + q, 0); let x = -sum / 2; return { z, b, sum, x: b.map(q => { x += q; return x - q / 2; }), k: Math.min(1, 800 / sum) }; })();
const farbe = (m, k) => (k >= m.L.z.length - 1 || m.gold ? COL.gold : "#ffffff");
const buchstabe = (m, k, S) => schrift(m.L.z[k], 172, farbe(m, k), m.L.b[k] - 8, S.k);
const zusatz = (c, m, S) => {
  const bw = m.bw ||= breite(c, m.sub, 34);
  return layer("mo-sub" + m.sub, -bw / 2 - 40, -30, bw / 2 + 40, 30, b => { b.transform(1, 0, -0.18, 1, 0, 0); shape(b, box(-bw / 2 - 24, -23, bw + 48, 46, 8), INK, "#fff", 4); b.font = `34px ${displayFont()}`; b.textAlign = "center"; b.textBaseline = "middle"; b.fillStyle = "#fff"; b.fillText(m.sub, 0, 2); }, S.k);
};
/** Band quer durchs Bild: Kopf des Schützen, Buchstaben knallen einzeln herein, darunter die Zeile dazu */
function band(c, S) {
  const m = tor, { w, h, calm } = S, s = mass(S) * (m.fx ? 0.8 : 1), e = m.t - TOR_BAND, d = m.i ? -1 : 1, an = calm ? 1 : eo(e / 0.16), ab = m.aus, col = TEAM[m.i];
  const y = S.unten ? S.unten - 56 * s : Math.max(h * (m.fx ? 0.24 : 0.32), S.top + 78 * s + 0.0225 * w), deck = calm ? clamp(e / 0.2, 0, 1) * (1 - ab) : 1;
  c.save(); c.globalAlpha = deck; if (!calm) c.translate(d * ab * w * 1.4, -d * ab * w * 0.063);
  c.save(); c.translate(w / 2 + d * (an - 1) * w, y); c.transform(1, -0.045 * d, 0, 1, 0, 0);
  for (const [hh, f] of [[142, INK], [132, "#fff"], [116, shade(col, -0.18)]]) { c.fillStyle = f; c.fillRect(-w, -hh * s / 2, w * 2, hh * s); }
  c.fillStyle = "rgba(255,255,255,.16)"; c.beginPath();
  for (let x = -w * 0.75 + (calm ? 0 : (m.t * 260 * s) % (96 * s)); x < w * 0.75; x += 96 * s) { c.moveTo(x, -58 * s); c.lineTo(x + 38 * s, -58 * s); c.lineTo(x + 8 * s, 58 * s); c.lineTo(x - 30 * s, 58 * s); c.closePath(); }
  c.fill(); c.restore();
  // Buchstaben: natürliche Abstände, lange Wörter werden kleiner statt abgeschnitten
  const L = satz(c, m);
  const mitte = Math.max(80, -190 + L.sum * L.k / 2), tx = w / 2 + d * mitte * s, schritt = Math.min(0.055, 0.3 / L.z.length);
  L.z.forEach((z, k) => {
    const q = calm ? 1 : (e - k * schritt) / 0.17; if (q <= 0 || z === " ") return;
    const hop = calm || e < 0.5 ? 0 : Math.abs(Math.sin((e - 0.5) * 7 - k * 0.6)) * 13 * clamp((e - 0.5) * 5, 0, 1), sc = s * L.k * (q < 1 ? 2.3 - 1.3 * back(q) : 1);
    c.save(); c.translate(tx + L.x[k] * L.k * s, y - hop * s - d * 0.045 * (tx + L.x[k] * L.k * s - w / 2)); c.rotate(calm ? 0 : (k % 2 ? 1 : -1) * 0.06); c.scale(sc, sc); blit(c, buchstabe(m, k, S)); c.restore();
  });
  if (m.sub && e > 0.2) {
    const schild = zusatz(c, m, S), q = Math.min(1, 760 / m.bw), k = calm ? 1 : back((e - 0.2) / 0.18);
    c.save(); c.translate(tx, y + 92 * s - d * 0.045 * (tx - w / 2)); c.scale(s * q * Math.max(0.01, k), s * q * Math.max(0.01, k));
    blit(c, schild); c.restore();
  }
  // Kopf des Schützen springt am Rand herein
  if (e > 0.1) {
    const k = calm ? 1 : back((e - 0.06) / 0.3), wipp = calm || m.mood === "sad" ? 0 : Math.abs(Math.sin(e * 8)) * 12;
    c.translate(w / 2 - d * 330 * s, y + ((1 - k) * 90 - wipp + 14) * s); if (!calm) c.rotate(-d * 0.1 + Math.sin(e * 8) * 0.06);
    drawHead(c, charById(m.ch).id, 0, 0, 92 * s * Math.max(0.3, k), { dir: d, mood: m.mood, look: d > 0 ? 0 : Math.PI, t: e });
  }
  c.restore();
}
