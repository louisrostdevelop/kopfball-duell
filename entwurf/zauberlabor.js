// Zauberlabor: Der Zauberer hat seinen eigenen Größentrank probiert und ist jetzt ein Frosch. Seine Größe ist die Regel:
// Frosch riesig = die Kessel machen den Ball groß, Frosch winzig = klein. Ball rein in einen Kessel, raus aus dem anderen.
// Es gilt immer nur EIN Zeichen: Über Gold steigen Bälle auf, die wachsen, über Türkis schrumpfen sie; das Kesselschild zeigt
// dasselbe. Vor dem Wechsel hickst der Frosch dreimal: Die Bälle bleiben aus, das Schild leert sich, eine wackelnde Dampfwolke
// quillt auf und trägt das neue Schild. Es fällt genau dann in den Kessel, wenn der neue Trank hineinklatscht.
// Tor: Das Banner drückt den Riesen platt wie einen Pfannkuchen, danach springt er hoch und bläst die Schallblasen auf.
// Aufbau: Takt und Größe, Aufstellungen, Einhängepunkte (export default), Kleinteile, Raum, Regale, Frosch, Bannkreis, Kessel.
// s.calm: überblenden statt federn. s.lite: ohne Funken, Staub und Bläschen.
import { W, G } from "/js/content/config.js";
import { INK, TAU, blit, box, clamp, ell, eo, glow, inside, layer, lin, linX, poly, rng, shape, smooth } from "../kit.js";

const FT = 330, M = W / 2;
const kAt = y => 1 - 0.18 * (G - y) / (G - FT), at = (x, y) => M + (x - M) * kAt(y);
const L2 = "#2a1440";                                     // weichere Kontur für alles hinter dem Feld
const LF = "#33195c";                                     // Kontur des Froschs: violett, damit der Ball davor schwarz-weiß heraussticht
const TEAM = [["#ff8a3c", "#ffd0a0", "#c94a12"], ["#35cdf0", "#c6f6ff", "#0f7fae"]];

// ---------- Trank ----------
const GROSS = { id: "g", hell: "#fff4a6", col: "#ffcb2b", tief: "#d97a0c", rgb: "255,206,60" };
const KLEIN = { id: "k", hell: "#efffff", col: "#8ff2e4", tief: "#128f96", rgb: "150,250,236" };
export const TAKT = 9.5, WARN = 2.5, DAUER = 5, FAKTOR = { g: 1.75, k: 0.65 };
const START = 3.4, HICKS = 0.8, WURF = 1.75;              // Hickser alle 0,8 s, Tropfen fliegen ab 1,75 s
export function trank(t) {
  const n = Math.floor((t - START) / TAKT), ph = t - START - n * TAKT, gross = ((n % 2) + 2) % 2 === 1, wt = ph - TAKT + WARN;
  return { n, ph, wt, gross, warn: wt >= 0, jetzt: gross ? GROSS : KLEIN, dann: gross ? KLEIN : GROSS };
}
const feder = x => (x <= 0 ? 0 : 1 - Math.exp(-5.2 * x) * Math.cos(8.5 * x));
/** Tor in zwei Akten: Erst drückt das Banner den Riesen platt (Augen und Maul schauen darunter hervor), dann springt er hoch,
 *  plumpst hin und bläst die Schallblasen auf. Alle drei laufen von 0 bis 1 */
const LANDET = 1.6, ENDE = 3.2;                           // 1,6 s nach dem Tor ist das Banner im Spiel weg
const riese = (g, calm) => (g < ENDE + 0.5 ? (calm ? smooth(g / 0.4) : Math.min(1.1, feder(g / 0.45))) * (1 - smooth((g - ENDE) / 0.5)) : 0);
const presse = (g, calm) => (g < LANDET ? (calm ? smooth(g / 0.4) : Math.min(1.12, feder(g / 0.4))) * (1 - smooth((g - LANDET + 0.12) / 0.12)) : 0);
const jubel = (g, calm) => (g > LANDET - 0.05 && g < ENDE + 0.4 ? (calm ? smooth((g - LANDET) / 0.5) : Math.min(1.12, feder((g - LANDET + 0.05) / 0.5))) * (1 - smooth((g - ENDE) / 0.4)) : 0);
/** Größe des Froschs: 0 winzig, 1 riesig. Jeder Hickser ändert sie schon ein Stück */
function groesse(k, g, calm) {
  const a = k.gross ? 1 : 0, b = 1 - a, f = calm ? smooth : feder; let u = b + (a - b) * (0.24 + 0.76 * f(k.ph / 0.6));
  if (k.warn) for (let i = 0; i < 3; i++) u += (b - a) * 0.08 * f((k.wt - i * HICKS) / 0.2);
  return clamp(u + (1.04 - u) * riese(g, calm), -0.05, 1.12);
}
const verzaubert = t => Z.art && !(Z.halt > 0) && t >= Z.ab && t - Z.ab <= DAUER;
const hickser = k => (k.warn && k.wt < 3 * HICKS ? Math.sin(clamp((k.wt % HICKS) / 0.42, 0, 1) * Math.PI) : 0);

// ---------- Aufstellungen ----------
const KW = 150, KH = 88, STAND = 100;
/** Laufende Kessel: stehen innen oder außen und wechseln kurz nach jedem Trank. gang = 0 steht, 1 mitten im Schritt */
export function lauf(t) {
  const k = trank(t), a = k.gross ? 380 : 215, b = k.gross ? 215 : 380, p = clamp((k.ph - 0.9) / 1.7, 0, 1);
  return { r: b + (a - b) * smooth(p), ziel: k.warn ? b : a, zeigt: k.warn || p < 1, gang: Math.sin(p * Math.PI), p };
}
const ART = [{ art: "steht", r: 290, y: G - KH }, { art: "haengt", r: 385, y: 268 }, { art: "laeuft", r: 380, y: G - KH }];

// Nur für den Eindruck der Mechanik; im Spiel kommt das aus dem Spielstand
const Z = { b: null, r0: 0, art: null, ab: -9, halt: 0, nach: null, von: null, sprung: -9, vx: 0, py: 0, g: 9, i: 0, calm: false, lite: false };

export default {
  name: "Zauberlabor", idee: "Größenkessel",
  hinweis: "Ball rein in den einen Kessel, raus aus dem anderen, und zwar riesig oder winzig. Der Frosch zeigt, welcher Trank gerade brodelt",
  make(i = 0) {
    Object.assign(Z, { r0: 0, art: null, ab: -9, halt: 0, sprung: -9 }); const q = ART[i % 3];
    return [-1, 1].map(d => ({ t: "kessel", art: q.art, d, x: M + d * q.r, y: q.y, w: KW, h: KH, hitT: -9, rausT: -9, kopfT: -9 }));
  },

  bg(b, R, L) { wand(b, R); fenster(b); bilder(b); balken(b, R); boden(b, R, L); },

  mid(c, s) {
    const { t, st, goalT: g, V } = s, k = trank(t), { calm = false, lite = false } = s; Object.assign(Z, { g, i: s.goalI, calm, lite, b: st.b });
    const u = groesse(k, g, calm), v = clamp(u, 0, 1.1), hk = calm ? 0 : hickser(k), hoch = (V.y0 < -190 ? 128 : 112) * clamp(1 - v, 0, 1.04);   // Bücherstapel gibt unter dem Gewicht nach
    if (!lite) sterne(c, t);
    if (v < 0.95) { c.globalAlpha = 1 - v; blit(c, layer("zl-mondlicht", M - 335, FY, M + 335, 560, mondlicht)); c.globalAlpha = 1; }
    if (V.y0 < -190) kraeuter(c, t, k, g);
    portraet(c, v); regal(c, -1, v, hk, t, V); regal(c, 1, v, hk, t, V);
    c.fillStyle = v > 0.5 ? `rgba(255,140,40,${0.09 * Math.min(1, v * 2 - 1)})` : `rgba(28,30,130,${0.17 * (1 - v * 2)})`; c.fillRect(V.x0 - 80, V.y0 - 80, V.x1 - V.x0 + 160, V.y1 - V.y0 + 160);   // Raumlicht: Goldglanz oder Mondnacht
    if (v > 0.15) { c.globalAlpha = Math.min(1, v); blit(c, layer("zl-schatten", M - 640, FT - 4, M + 640, FT + 120, b => { b.fillStyle = "rgba(60,8,56,.5)"; b.beginPath(); b.ellipse(M, FT + 4, 520, 22, 0, 0, TAU); b.fill(); glow(b, M, FT + 6, 620, "60,8,56", 0.6, 0.15); })); blit(c, layer("zl-risse", M - 330, -190, M + 330, 200, risse)); c.globalAlpha = 1; }
    kolben(c, 92, t, k); sanduhr(c, W - 92, t, k);
    if (hoch >= PLATT) stapel(c, hoch);
    kreis(c, st.obs, s, k);
    stiefel(c, t, v, st.obs?.[0]?.art === "laeuft");
    const flach = Math.min(1, presse(g, calm)), vor = V.y0 < -190 ? 0 : 64 * flach;                         // am Handy hängt das Banner tiefer: Es drückt ihn bis auf den Teppich
    frosch(c, M, FT + 10 - hoch + vor, u, hk, s, k, () => { if (hoch < PLATT) { c.save(); c.translate(0, vor); platt(c, k, hoch, flach); c.restore(); } });
    fliegendeBuecher(c, k, g);
  },

  obs(c, o, q, t) { if (o.t !== "kessel") return false; kessel(c, o, q.x, q.y, t); return true; },

  back(c, s) {
    const { t, st } = s, k = trank(t), b = st.b;
    if (k.warn && k.wt > WURF && Z.g > 3.4) for (const o of st.obs || []) tropfen(c, o, (k.wt - WURF) / (WARN - WURF), k.dann, t);
    const e = t - Z.sprung;                                   // Sternenbogen von Kessel zu Kessel, wenn der Ball reist
    if (e >= 0 && e < 0.9 && Z.von) for (let i = 0; i < 14; i++) {
      const p = i / 13, x = Z.von.x + (Z.nach.x - Z.von.x) * p, y = Z.von.y - 6 - Math.sin(p * Math.PI) * 170, da = clamp(1 - Math.abs(e / 0.42 - p) * 2.6, 0, 1) + (e / 0.42 > p ? clamp(0.4 - e * 0.5, 0, 1) : 0);
      if (da > 0.3) { stern(c, x, y, 18 * Math.min(1, da), p * 5 + t * 2, Z.art.hell, INK); }
    }
    if (verzaubert(t)) { c.fillStyle = `rgba(${Z.art.rgb},.5)`; c.beginPath(); c.arc(b.x, b.y, b.r + (Z.art.id === "k" ? 23 : 18), 0, TAU); c.fill(); }
    if (!Z.halt && (b.y < FT + 40 || verzaubert(t))) for (const [q, col] of verzaubert(t) ? [[5, INK]] : [[17, "rgba(255,255,255,.28)"], [10.5, "#fff"], [4.5, INK]]) { c.fillStyle = col; c.beginPath(); c.arc(b.x, b.y, b.r + q, 0, TAU); c.fill(); }   // Rand wie an den Köpfen: der Ball löst sich von Frosch und Schaum
  },

  air(c, s) {
    const { t, st } = s, b = st.b, e = t - Z.ab;
    if (!Z.lite) { c.fillStyle = "rgba(255,226,160,.6)"; c.beginPath(); for (let i = 0; i < 16; i++) { const x = ((i * 0.618) % 1) * W + Math.sin(t * 0.4 + i * 1.9) * 50, y = 60 + ((i * 0.377 - t * 0.02 + 9) % 1) * 460, r = 1.4 + (i % 3) * 0.7; c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } c.fill(); }
    if (!verzaubert(t)) return;                              // geschlossene Seifenblase in Trankfarbe, dazu dieselben Pfeile wie auf dem Kessel
    const klein = Z.art.id === "k", r = b.r + (klein ? 23 : 18), ende = DAUER - e < 1.4 && !Z.calm ? 0.6 + 0.4 * Math.cos((DAUER - e) * TAU * 2) : 1, l = pfeil(Z.art), q = r + 17 + (Z.calm ? 0 : Math.sin(t * 7) * 4);
    c.globalAlpha = ende; c.lineWidth = 10; c.strokeStyle = INK; c.beginPath(); c.arc(b.x, b.y, r, 0, TAU); c.stroke(); c.lineWidth = 5; c.strokeStyle = Z.art.col; c.stroke();
    c.lineWidth = 5; c.lineCap = "round"; c.strokeStyle = "#fff"; c.beginPath(); c.arc(b.x, b.y, r - 1, Math.PI * 1.1, Math.PI * 1.4); c.stroke();
    for (const d of [-1, 1]) { c.save(); c.translate(b.x, b.y); c.rotate(klein ? d * Math.PI / 2 : d < 0 ? Math.PI : 0); c.translate(q, 0); c.scale(klein ? -0.62 : 0.8, klein ? 0.62 : 0.8); blit(c, l); c.restore(); }
    c.globalAlpha = 1;
  },

  near(c, s) { // vordere Schaumkante: Wer auf dem Kessel steht, sinkt sichtbar ein, der Schaum schwappt über
    const k = trank(s.t); for (const o of s.st.obs || []) { const e = s.t - (o.stehtT ?? -9); if (e < 0.25) { c.globalAlpha = 1 - clamp(e / 0.25, 0, 1); blit(c, schwapp(k.jetzt), o.x, o.y + 6); c.globalAlpha = 1; } }
  },

  physik(s) { // grob, nur für den Eindruck
    const { st, t, dt, obs } = s, b = st.b; if (!Z.r0) { Z.r0 = b.r; Z.py = st.p[0].y; }
    for (const o of obs) if (o.art === "laeuft") o.x = M + o.d * lauf(t).r;
    if (Z.halt > 0) {
      Z.halt -= dt; b.alpha = 0; b.x = Z.nach.x; b.y = Z.nach.y + 30; b.vx = b.vy = 0;
      if (Z.halt <= 0) { Z.halt = 0; b.alpha = 1; b.y = Z.nach.y - 14; b.vy = -1040; b.vx = clamp(Z.vx * 0.5, -150, 150) - Z.nach.d * 120; Z.nach.rausT = t; Z.ab = t; }
      return;
    }
    const ziel = Z.art && t - Z.ab < DAUER ? FAKTOR[Z.art.id] : 1; b.r += (Z.r0 * ziel - b.r) * Math.min(1, dt * 14);
    for (const o of obs) {
      const dx = b.x - o.x, zu = t - o.rausT > 0.9, unten = o.y + KH;
      if (zu && b.vy > 0 && Math.abs(dx) < 105 && b.y > o.y - 200 && b.y < o.y) b.x -= dx * Math.min(1, dt * 7);
      if (zu && b.vy > 0 && Math.abs(dx) < 58 && b.y + b.r > o.y && b.y < o.y + 40) { Object.assign(Z, { von: o, nach: obs.find(q => q !== o), halt: 0.42, sprung: t, art: trank(t).jetzt, vx: b.vx }); o.hitT = t; b.alpha = 0; break; }
      if (b.y > o.y + 10 && b.y < unten + b.r && Math.abs(dx) < KW / 2 + b.r) {
        if (b.y > unten - 20 && o.art === "haengt") { b.y = unten + b.r; b.vy = Math.abs(b.vy) * 0.7; } else { const d = Math.sign(dx) || 1; b.x = o.x + d * (KW / 2 + b.r); if (b.vx * d < 0) b.vx *= -0.7; if (b.y > G - b.r - 6 && Math.abs(b.vx) < 60) { b.vx = d * 200; b.vy = -640; } }   // eingeklemmt: springt heraus
        o.kopfT = t;
      }
      for (const p of st.p) {
        if (o.art !== "haengt" && Math.abs(p.x - o.x) < 84 && Math.abs(p.y - Z.py + STAND) < 14) o.stehtT = t;
        const pd = p.x - o.x; if (Math.abs(pd) > 132) continue;
        if (o.art === "haengt") { if (p.y - 60 < unten && p.vy < 0) { p.vy = 60; o.kopfT = t; } continue; }
        if (p.y > Z.py - STAND) { if (p.y < Z.py - 40 && Math.abs(pd) < 84) { p.y = Z.py - STAND; if (p.vy > 200) o.kopfT = t; p.vy = Math.min(p.vy, 0); } else p.x = o.x + Math.sign(pd || 1) * 132; }
      }
    }
  },
};

// ---------- Kleinteile ----------
function sternPfad(c, x, y, r, a) { for (let i = 0; i < 8; i++) { const w = a + i * TAU / 8, q = i % 2 ? r * 0.4 : r; c[i ? "lineTo" : "moveTo"](x + Math.cos(w) * q, y + Math.sin(w) * q); } c.closePath(); }
function stern(c, x, y, r, a, col, line) { c.beginPath(); sternPfad(c, x, y, r, a); if (line) { c.lineWidth = 4; c.lineJoin = "round"; c.strokeStyle = line; c.stroke(); } c.fillStyle = col; c.fill(); }
/** Vorgezeichnetes Bild um (0,0) gestaucht oder vergrößert setzen */
const stempel = (c, l, x, y, k = 1) => c.drawImage(l.cv, x + l.x0 * k, y + l.y0 * k, l.w * k, l.h * k);
/** Pfeilspitze nach rechts, Mitte bei 0,0 */
const pfeil = tr => layer("zl-pfeil" + tr.id, -24, -32, 24, 32, b => { shape(b, poly([[-13, -23], [17, 0], [-13, 23]]), tr.col, INK, 7); b.fillStyle = tr.hell; b.beginPath(); poly([[-9, -14], [6, -3], [-9, -3]])(b); b.fill(); });
/** Fußball mit klarem Fünfeckmuster */
function fussball(b, x, y, R, feld, fleck, lw) {
  const f = (X, Y, q, a) => { b.beginPath(); for (let i = 0; i < 5; i++) b.lineTo(X + Math.cos(a + i * TAU / 5) * q, Y + Math.sin(a + i * TAU / 5) * q); b.fill(); };
  shape(b, ell(x, y, R), feld, INK, lw); inside(b, ell(x, y, R), () => { b.fillStyle = b.strokeStyle = fleck; b.lineWidth = R / 9; f(x, y, R * 0.4, -Math.PI / 2); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5, X = Math.cos(a) * R, Y = Math.sin(a) * R; f(x + X, y + Y, R * 0.36, a + Math.PI); b.beginPath(); b.moveTo(x + X * 0.3, y + Y * 0.3); b.lineTo(x + X * 0.8, y + Y * 0.8); b.stroke(); } });
}
/** Schild in Trankfarbe: vorher, Pfeil, nachher. Gold: kleiner Ball wird dick. Türkis: dicker Ball wird winzig. Ohne Trank: leer */
const schild = tr => layer("zl-schild" + (tr?.id ?? ""), -70, -44, 70, 44, b => {
  shape(b, box(-62, -30, 124, 60, 22), tr ? tr.col : "#22386c", INK, 6); if (!tr) return;
  b.fillStyle = tr.hell; b.beginPath(); b.roundRect(-50, -25, 100, 9, 5); b.fill();
  const g = tr.id === "g"; fussball(b, g ? -40 : -27, 0, g ? 11 : 29, "#fffdf2", INK, 5); fussball(b, g ? 26 : 43, 0, g ? 34 : 10, "#fffdf2", g ? "#b3560a" : INK, g ? 6 : 5);
  const x = g ? -17 : 17; shape(b, poly([[x - 7, -11], [x + 7, 0], [x - 7, 11]]), INK, INK, 4);
});
/** Ball in Trankfarbe, steigt aus dem Kessel auf */
const trankball = tr => layer("zl-trankball" + tr.id, -40, -40, 40, 40, b => { fussball(b, 0, 0, 32, tr.col, tr.tief, 6); b.fillStyle = "#fff"; b.beginPath(); b.ellipse(-13, -15, 8, 5, -0.7, 0, TAU); b.fill(); });
const blase = tr => layer("zl-blase" + tr.id, -34, -34, 34, 34, b => { shape(b, ell(0, 0, 30), tr.col, INK, 5); b.fillStyle = tr.hell; b.beginPath(); b.ellipse(-10, -11, 9, 6, -0.7, 0, TAU); b.fill(); b.strokeStyle = tr.tief; b.lineWidth = 4; b.beginPath(); b.arc(0, 0, 22, 0.2, 1.4); b.stroke(); });

// ---------- Raum ----------
const FY = 80, FR = 242;
function wand(b, R) {
  const w = R.x1 - R.x0; b.fillStyle = lin(b, R.y0, FT, [[0, "#191448"], [0.45, "#33276c"], [1, "#573a80"]]); b.fillRect(R.x0, R.y0, w, FT - R.y0);
  const r = rng(12); // grobe Steine, nur angedeutet
  for (let y = -300, i = 0; y < 200; y += 62, i++) for (let x = R.x0 - 60 + (i % 2) * 60; x < R.x1; x += 122) { const q = r(); if (q > 0.6) { b.fillStyle = q > 0.82 ? "rgba(190,150,255,.11)" : "rgba(20,8,60,.17)"; b.beginPath(); b.roundRect(x + 4, y + 4, 114, 54, 14); b.fill(); } }
  for (const d of [-1, 1]) { const y = d < 0 ? -200 : -64, x = M + d * (d < 0 ? 636 : 676); glow(b, x, y, 400, "255,140,70", 0.75); glow(b, x, y, 170, "255,205,120", 0.6); }        // Kerzenhöfe
  // Holzvertäfelung unten trennt Wand und Boden
  b.fillStyle = lin(b, 206, FT, [[0, "#8a4a58"], [1, "#5a2c52"]]); b.fillRect(R.x0, 206, w, FT - 206);
  b.fillStyle = "rgba(42,20,64,.34)"; for (let x = M - 1560; x < R.x1; x += 78) b.fillRect(x, 218, 5, FT - 218);
  b.fillStyle = "#c97f5c"; b.fillRect(R.x0, 200, w, 14); b.fillStyle = "rgba(255,226,180,.5)"; b.fillRect(R.x0, 201, w, 4); b.fillStyle = L2; b.fillRect(R.x0, 214, w, 4); b.fillRect(R.x0, 197, w, 4);
}
function fenster(b) {
  glow(b, M, FY, 470, "140,190,255", 0.5);
  shape(b, ell(M, FY, FR + 36), linX(b, M - FR, M + FR, [[0, "#c4764a"], [0.5, "#f0b068"], [1, "#b9683f"]]), L2, 7);
  b.strokeStyle = "rgba(90,34,40,.45)"; b.lineWidth = 4; for (let i = 0; i < 16; i++) { const a = (i + 0.5) / 16 * TAU; b.beginPath(); b.moveTo(M + Math.cos(a) * FR, FY + Math.sin(a) * FR); b.lineTo(M + Math.cos(a) * (FR + 34), FY + Math.sin(a) * (FR + 34)); b.stroke(); }
  inside(b, ell(M, FY, FR), () => {
    b.fillStyle = lin(b, FY - FR, FY + FR, [[0, "#132a6b"], [0.5, "#2f68b0"], [1, "#7cc4cc"]]); b.fillRect(M - FR, FY - FR, FR * 2, FR * 2);
    const mx = M - 128, my = FY - 66; glow(b, mx, my, 250, "255,226,150", 0.7); shape(b, ell(mx, my, 80), "#ffe3a0", null); b.fillStyle = "rgba(226,160,90,.34)"; for (const [x, y, q] of [[-32, -30, 17], [34, 8, 20], [-14, 38, 12], [26, -46, 8]]) { b.beginPath(); b.arc(mx + x, my + y, q, 0, TAU); b.fill(); }
    b.fillStyle = "rgba(255,240,220,.2)"; for (const [x, y, w2] of [[-150, 40, 90], [130, 70, 110], [-60, 96, 70]]) { b.beginPath(); b.ellipse(M + x, FY + y, w2, 11, 0, 0, TAU); b.fill(); }
    // ein schiefer Zauberturm mit zwei hellen Fenstern vor Hügeln
    for (const [x, y, q, col] of [[-150, 330, 190, "#3a74a4"], [190, 350, 200, "#2d5f97"]]) { b.fillStyle = col; b.beginPath(); b.arc(M + x, FY + y, q, 0, TAU); b.fill(); }
    b.save(); b.translate(M + 158, FY + 170); b.rotate(0.09); b.fillStyle = "#1a2a63"; b.fillRect(-27, -196, 54, 260); b.fillRect(-37, -206, 74, 18); b.fillRect(24, -112, 30, 40); poly([[-46, -204], [10, -318], [46, -204]])(b); b.fill(); b.beginPath(); poly([[20, -110], [40, -152], [60, -110]])(b); b.fill();
    for (const [x, y] of [[-8, -168], [8, -104]]) { glow(b, x, y, 40, "255,200,90", 0.55); b.fillStyle = "#ffd25e"; b.beginPath(); b.roundRect(x - 9, y - 14, 18, 28, 9); b.fill(); } b.restore();
  });
  b.strokeStyle = L2; b.lineWidth = 7; b.beginPath(); b.arc(M, FY, FR, 0, TAU); b.stroke(); b.strokeStyle = "rgba(255,240,200,.6)"; b.lineWidth = 5; b.beginPath(); b.arc(M, FY, FR + 27, Math.PI * 1.1, Math.PI * 1.45); b.stroke();
}
/** Der Rahmen knirscht, wenn der Riese klemmt */
function risse(b) {
  b.lineWidth = 5; b.strokeStyle = L2; b.lineJoin = "miter";
  for (const [a, d] of [[2.7, 1], [0.44, -1], [3.35, 1], [-0.3, -1]]) { const p = (q, n) => [M + Math.cos(a + n) * q, FY + Math.sin(a + n) * q]; b.beginPath(); [[FR + 2, 0], [FR + 12, 0.035 * d], [FR + 20, -0.02 * d], [FR + 38, 0.03 * d], [FR + 56, 0]].forEach(([q, n], i) => b[i ? "lineTo" : "moveTo"](...p(q, n))); b.stroke(); }
}
/** Der Zauberer, wie er vorher aussah. Wird der Frosch riesig, staunt er aus dem Rahmen */
function gesicht(b, staunt) {
  const h = staunt ? -8 : 0; b.fillStyle = "#7fb6c4"; b.fillRect(-50, -60, 100, 120);
  shape(b, q => { q.moveTo(-40, 60); q.quadraticCurveTo(-34, 22, 0, 22); q.quadraticCurveTo(34, 22, 40, 60); }, "#4a63e6", L2, 3.5); shape(b, ell(0, 4, 21, 23), "#f2c29c", L2, 3.5); shape(b, poly([[-22, 8], [22, 8], [13, 36], [0, 47], [-13, 36]]), "#efe7fb", L2, 3.5);
  if (staunt) shape(b, ell(0, 25, 6, 8), "#7c2148", L2, 3); shape(b, ell(0, 11, 7, 6), "#ffb08e", L2, 3);
  for (const d of [-1, 1]) { if (staunt) shape(b, ell(d * 10, -2, 8.5), "#fff", L2, 3); b.fillStyle = L2; b.beginPath(); b.arc(d * 9 + (staunt ? 3 : 0), staunt ? 0 : 1, 3.2, 0, TAU); b.fill(); }
  shape(b, poly([[-19, -11 + h], [4, -50 + h], [19, -11 + h]]), "#4a63e6", L2, 3.5); shape(b, ell(0, -11 + h, 29, 6), "#3246c0", L2, 3.5);
}
const BILD = [M - 368, 26, -0.05, 1.28];
const rahmen = (b, staunt) => { b.save(); b.translate(BILD[0], BILD[1]); b.rotate(BILD[2]); b.scale(BILD[3], BILD[3]); inside(b, box(-41, -55, 82, 106, 4), () => gesicht(b, staunt)); shape(b, box(-41, -55, 82, 106, 4), null, L2, 4); b.restore(); };
function portraet(c, v) { const a = smooth((v - 0.45) / 0.2); if (a <= 0) return; c.globalAlpha = a; blit(c, layer("zl-portraet", BILD[0] - 70, BILD[1] - 90, BILD[0] + 70, BILD[1] + 90, b => rahmen(b, true))); c.globalAlpha = 1; }
/** Portrait und Rezept: Goldkessel macht den Frosch so groß, dass er nicht aufs Blatt passt */
function bilder(b) {
  b.save(); b.translate(BILD[0], BILD[1]); b.rotate(BILD[2]); b.scale(BILD[3], BILD[3]); shape(b, box(-54, -68, 108, 132, 8), "#f0b04c", L2, 5); b.restore(); rahmen(b, false);
  b.save(); b.translate(M + 366, 20); b.rotate(0.05); shape(b, poly([[-66, -96], [68, -92], [64, 88], [18, 80], [-16, 90], [-68, 84]]), "#f6e2b8", L2, 5); shape(b, ell(0, -90, 8), "#e0567a", L2, 3.5);
  b.save(); b.translate(-30, -28); b.scale(0.46, 0.46); shape(b, ell(0, -84, 48, 13), GROSS.col, L2, 7); shape(b, q => { q.moveTo(-46, -82); q.bezierCurveTo(-66, -50, -44, -24, -24, -24); q.lineTo(24, -24); q.bezierCurveTo(44, -24, 66, -50, 46, -82); q.quadraticCurveTo(0, -60, -46, -82); q.closePath(); }, "#3d62a4", L2, 7); shape(b, ell(-16, -96, 15), GROSS.col, L2, 6); shape(b, ell(14, -99, 18), GROSS.hell, L2, 6); b.restore();
  for (const d of [-1, 1]) shape(b, ell(34 + d * 7, -52, 6), "#8fd84c", L2, 3); shape(b, ell(34, -44, 15, 8), "#8fd84c", L2, 3); b.fillStyle = L2; for (const d of [-1, 1]) { b.beginPath(); b.arc(34 + d * 7, -52, 2.4, 0, TAU); b.fill(); }   // vorher: winzig
  shape(b, poly([[-8, -26], [8, -26], [8, -12], [19, -12], [0, 6], [-19, -12], [-8, -12]]), "#e0567a", L2, 3.5);
  b.translate(-14, 12); b.scale(0.86, 0.86);
  for (const d of [-1, 1]) shape(b, ell(d * 72, 66, 26, 24), "#6fbd48", L2, 5); for (const d of [-1, 1]) shape(b, ell(d * 40, 24, 21), "#8fd84c", L2, 5); shape(b, ell(0, 58, 80, 34), "#8fd84c", L2, 5); b.fillStyle = "#8fd84c"; b.beginPath(); b.ellipse(0, 48, 62, 24, 0, 0, TAU); b.fill();
  for (const d of [-1, 1]) { shape(b, ell(d * 40, 22, 13), "#ffc845", L2, 3); b.fillStyle = L2; b.beginPath(); b.arc(d * 40, 23, 7, 0, TAU); b.fill(); } b.lineWidth = 5; b.strokeStyle = L2; b.beginPath(); b.moveTo(-48, 56); b.quadraticCurveTo(0, 82, 48, 56); b.stroke(); b.restore();
}
function balken(b, R) { // Decke mit gespannter Schnur, daran hängen die Kräuter
  shape(b, box(R.x0 - 20, -300, R.x1 - R.x0 + 40, 60, 4), "#7a3f4c", L2, 6); b.fillStyle = "rgba(255,210,170,.25)"; b.fillRect(R.x0, -254, R.x1 - R.x0, 7);
  for (const d of [-1, 1]) { b.strokeStyle = "#e8c08a"; b.lineWidth = 4; b.beginPath(); b.moveTo(M + d * 318, -238); b.quadraticCurveTo(M + d * 394, -206, M + d * 470, -238); b.stroke(); for (const x of [318, 470]) shape(b, ell(M + d * x, -238, 6), "#f0b04c", L2, 3); }
}
/** Zwei Bündel je Seite: gebundene Stiele, Blätter nach unten; sie schwingen nach, wenn der Frosch landet */
function kraeuter(c, t, k, g) {
  const e = g < 6 ? g - LANDET : k.gross ? k.ph : 9, a = Z.calm ? 0 : (e > 0 && e < 3 ? Math.sin(e * 7) * Math.exp(-e * 1.4) * 0.35 : 0);
  for (const d of [-1, 1]) { c.save(); c.translate(M + d * 394, -238); c.scale(d, 1); c.rotate(a + (Z.calm ? 0 : Math.sin(t * 1.1 + d) * 0.03)); blit(c, layer("zl-kraut", -70, 0, 74, 100, b => { buendel(b, -30, "#c9688c", 44); buendel(b, 30, "#5f9a62", 56); })); c.restore(); }
}
function buendel(b, x, col, l) {
  b.save(); b.translate(x, 16);
  for (const d of [-0.42, 0.42, -0.16, 0.16]) { b.save(); b.translate(0, 14); b.rotate(d); shape(b, q => { q.moveTo(0, 0); q.quadraticCurveTo(-13, 26, 0, l); q.quadraticCurveTo(13, 26, 0, 0); }, col, L2, 3.5); b.restore(); }
  for (const d of [-1, 0, 1]) { b.strokeStyle = "#8a6a3a"; b.lineWidth = 4; b.beginPath(); b.moveTo(d * 7, -6); b.lineTo(d * 2, 14); b.stroke(); }
  shape(b, box(-9, 7, 18, 10, 4), "#f0d29a", L2, 3); b.restore();
}
function boden(b, R, L) {
  const w = R.x1 - R.x0; b.fillStyle = "#b25a80"; b.fillRect(R.x0, FT, w, R.y1 - FT); L.pitch(b, R, "#b25a80", "#b25a80", null);
  b.save(); b.beginPath(); b.rect(R.x0, FT, w, R.y1 - FT); b.clip();
  // Rautenfliesen in Perspektive: nur Flächen, fast keine Fugen, damit Feldlinien und Ballschatten klar bleiben
  const ys = [306, 336, 372, 416, 470, 536, 614, 708, 820], e = W / 10;
  for (let i = 1; i < ys.length - 1; i++) for (let k = -4; k < 15; k++) { const u = (k + (i % 2) * 0.5) * e; shape(b, poly([[at(u, ys[i - 1]), ys[i - 1]], [at(u + e / 2, ys[i]), ys[i]], [at(u, ys[i + 1]), ys[i + 1]], [at(u - e / 2, ys[i]), ys[i]]]), i % 2 ? "rgba(120,26,86,.13)" : null, "rgba(110,24,78,.09)", 2); }
  b.globalCompositeOperation = "lighter"; glow(b, M, 490, 700, "255,160,170", 0.14, 0.36); b.globalCompositeOperation = "source-over";
  // Einlegearbeit Ton in Ton: Mondphasen in einer Fliesenreihe; dazu alte Trankspritzer und Kreidestaub
  for (let k = -4; k <= 4; k++) { const x = at(M + k * e, 416), h = (k + 4) / 8, mond = ell(x, 416, 25, 12); shape(b, mond, "rgba(96,22,92,.3)", null); inside(b, mond, () => { b.fillStyle = "rgba(255,216,228,.42)"; b.beginPath(); b.ellipse(x + (h - 0.5) * 100, 416, 25, 12, 0, 0, TAU); b.fill(); }); }
  for (const [x, y, q, col] of [[250, 520, 1, "84,214,214"], [1475, 470, 0.8, "255,206,80"], [760, 392, 0.6, "84,214,214"], [1190, 676, 0.9, "255,206,80"], [560, 690, 0.8, "84,214,214"]]) { b.fillStyle = `rgba(${col},.55)`; b.beginPath(); for (const [dx, dy, rx] of [[0, 0, 26], [30, 6, 9], [-32, -5, 7], [16, -11, 6], [44, 1, 4]]) { b.moveTo(x + dx * q + rx * q, y + dy * q); b.ellipse(x + dx * q, y + dy * q, rx * q, rx * q * 0.42, 0, 0, TAU); } b.fill(); }
  const r = rng(23); b.fillStyle = "rgba(255,236,246,.2)"; b.beginPath(); for (let i = 0; i < 90; i++) { const a = r(0, TAU), x = M + Math.cos(a) * r(250, 420), y = 634 + Math.sin(a) * r(60, 110), q = r(1, 3.4); b.moveTo(x + q, y); b.ellipse(x, y, q, q * 0.6, 0, 0, TAU); } b.fill();
  for (const d of [-1, 1]) { b.fillStyle = linX(b, M + d * 1000, M + d * 560, [[0, "rgba(74,14,74,.5)"], [1, "rgba(74,14,74,0)"]]); b.fillRect(d < 0 ? R.x0 : M + 560, FT, w / 2, R.y1 - FT); }
  b.restore();
  b.fillStyle = lin(b, FT, FT + 70, [[0, "rgba(60,10,70,.5)"], [1, "rgba(60,10,70,0)"]]); b.fillRect(R.x0, FT, w, 70);
  L.fieldLines(b, "rgba(255,244,230,.92)", R);
  b.fillStyle = "#4a2050"; b.fillRect(R.x0, FT - 13, w, 16); b.fillStyle = "#e39a78"; b.fillRect(R.x0, FT - 14, w, 5); b.fillStyle = L2; b.fillRect(R.x0, FT + 1, w, 4);
  L.front(b, R, "", "#481243", "", true);
}
/** Mondstrahl durchs runde Fenster und sein heller Fleck auf den Fliesen, darin der Schatten des Winzlings; der Riese verdeckt ihn */
function mondlicht(b) {
  b.fillStyle = lin(b, FY, 520, [[0, "rgba(190,216,255,0)"], [0.45, "rgba(190,216,255,.18)"], [1, "rgba(190,216,255,.03)"]]); b.beginPath(); b.moveTo(M - 170, FY); b.lineTo(M + 190, FY); b.lineTo(M + 330, 480); b.lineTo(M - 330, 480); b.fill();
  const fleck = ell(M, 470, 326, 88); shape(b, fleck, "rgba(196,222,255,.3)", null);
  inside(b, fleck, () => { b.fillStyle = "#8a4c96"; b.globalAlpha = 0.6; b.beginPath(); for (const [x, y, rx, ry] of [[0, 402, 138, 44], [-66, 440, 40, 38], [66, 440, 40, 38], [0, 484, 104, 11]]) { b.moveTo(M + x + rx, y); b.ellipse(M + x, y, rx, ry, 0, 0, TAU); } poly([[M - 52, 482], [M + 52, 482], [M + 26, 552]])(b); b.fill(); b.globalAlpha = 1; });
  b.strokeStyle = "rgba(226,240,255,.28)"; b.lineWidth = 5; b.beginPath(); fleck(b); b.stroke();
}
/** Zwei Lagen Sterne, die abwechselnd heller und dunkler werden */
function sterne(c, t) { for (let n = 0; n < 2; n++) { c.globalAlpha = 0.6 + (n ? 0.4 : -0.4) * Math.sin(t * 1.3); blit(c, layer("zl-sterne" + n, M - 270, FY - 240, M + 270, FY, b => { b.fillStyle = "#fff3c8"; b.beginPath(); for (let i = n; i < 10; i += 2) { const a = i * 2.4 + 0.5, q = 130 + (i * 53) % 112; sternPfad(b, M - 30 + Math.cos(a) * q, FY - Math.abs(Math.sin(a)) * q * 0.86, 6 + (i % 3) * 2, 0); } b.fill(); })); } c.globalAlpha = 1; }

// ---------- Regale ----------
const HOLZ = "#b3603f", HELL = "#e39a5c", DUNKEL = "#4b2148";
const buch = (b, x, y, w, h, col, rot = 0) => { b.save(); b.translate(x, y); b.rotate(rot); shape(b, box(0, -h, w, h, 5), col, L2, 5); b.fillStyle = "rgba(255,226,150,.85)"; b.fillRect(4, -h + 14, w - 8, 6); b.fillRect(4, -24, w - 8, 6); b.restore(); };
const liegend = (b, x, y, w, h, col) => { shape(b, box(x, y - h, w, h, 5), col, L2, 5); b.fillStyle = "#fff0d0"; b.fillRect(x + w - 26, y - h + 6, 20, h - 12); b.fillStyle = "rgba(255,226,150,.85)"; b.fillRect(x + 22, y - h + 4, 8, h - 8); };
const daempfen = (b, y, h) => { b.fillStyle = "rgba(52,18,72,.27)"; b.beginPath(); b.roundRect(-112, y, 224, h, 6); b.fill(); };
const glanz = (b, x, y, h) => { b.fillStyle = "rgba(255,255,255,.55)"; b.beginPath(); b.roundRect(x, y, 9, h, 5); b.fill(); };
function kerze(b, x, y, h) { glow(b, x, y - h - 20, 190, "255,180,90", 0.62); shape(b, box(x - 17, y - h, 34, h, 5), "#fbead0", L2, 5); b.fillStyle = "rgba(230,150,90,.5)"; b.fillRect(x + 4, y - h + 4, 10, h - 8); shape(b, ell(x, y - 2, 30, 7), "#e8a33a", L2, 4); }
/** Links: hohes Regal (Inhalt gedämpft, damit Kolben und Sanduhr leuchten) mit Sternenglas, Pilztopf und Kristallkugel */
function regalLinks(b) {
  shape(b, box(-134, -450, 268, 456, 10), HOLZ, L2, 7); b.fillStyle = DUNKEL; b.beginPath(); b.roundRect(-112, -430, 224, 420, 6); b.fill(); shape(b, box(-148, -474, 296, 30, 8), HELL, L2, 6);
  // oben: Kristallkugel und drei dicke Bücher
  buch(b, -104, -304, 38, 100, "#e0566e"); buch(b, -64, -304, 32, 84, "#3f8fb0"); buch(b, -22, -306, 32, 96, "#f0a63c", 0.16); shape(b, poly([[34, -304], [96, -304], [84, -326], [46, -326]]), "#e8a33a", L2, 3.5); shape(b, ell(65, -358, 36), "#9fd0ff", L2, 3.5); b.fillStyle = "rgba(255,255,255,.7)"; b.beginPath(); b.ellipse(52, -374, 8, 13, 0.6, 0, TAU); b.fill(); stern(b, 72, -350, 13, 0.3, "#fff6c8");
  // Mitte: Sternenglas
  glow(b, -34, -218, 100, "255,220,110", 0.75); shape(b, box(-84, -278, 100, 118, 24), "rgba(180,226,255,.45)", L2, 3.5); for (const [x, y, q] of [[-56, -200, 15], [-20, -222, 12], [-44, -240, 9], [-8, -188, 9]]) stern(b, x, y, q, q, "#fff0a0"); glanz(b, -74, -254, 66); shape(b, box(-76, -292, 84, 20, 6), "#e8a33a", L2, 3.5); liegend(b, 26, -160, 82, 28, "#6d9c4c"); liegend(b, 32, -188, 72, 26, "#e0566e"); glow(b, 68, -250, 90, "255,190,100", 0.6);
  // unten: Pilztopf
  shape(b, box(-64, -66, 26, 34, 6), "#fff0d8", L2, 3.5); shape(b, q => { q.moveTo(-108, -62); q.bezierCurveTo(-104, -132, 4, -132, 8, -62); q.closePath(); }, "#ff6a5a", L2, 3.5); b.fillStyle = "#fff4e0"; for (const [x, y, q] of [[-74, -90, 9], [-44, -104, 7], [-22, -80, 8]]) { b.beginPath(); b.arc(x, y, q, 0, TAU); b.fill(); } shape(b, poly([[-94, -38], [-8, -38], [-20, -10], [-82, -10]]), "#e8a33a", L2, 3.5); buch(b, 24, -10, 38, 116, "#6d9c4c"); buch(b, 64, -10, 34, 94, "#f0a63c");
  daempfen(b, -430, 420);
  shape(b, box(56, -242, 24, 28, 4), "#fbead0", L2, 3.5);                                                       // Kerzenstummel auf den Büchern, Flamme in regal()
  for (const y of [-304, -160, -10]) shape(b, box(-124, y, 248, 16, 4), HELL, L2, 3.5);
}
/** Rechts: niedriger Schrank mit Ei und Flaschen, oben das Fernrohr */
function regalRechts(b) {
  shape(b, box(-134, -308, 268, 314, 10), HOLZ, L2, 7); b.fillStyle = DUNKEL; b.beginPath(); b.roundRect(-112, -290, 224, 280, 6); b.fill(); shape(b, box(-148, -332, 296, 30, 8), HELL, L2, 6);
  buch(b, 54, -160, 40, 106, "#3f8fb0"); buch(b, 22, -160, 30, 88, "#e0566e");                              // daneben liegt das Ei, siehe ei()
  b.save(); b.translate(-46, 0); shape(b, poly([[-8, -106], [14, -106], [14, -76], [46, -12], [-40, -12], [-8, -76]]), "#a4d85a", L2, 3.5); glanz(b, -14, -50, 26); shape(b, box(-6, -118, 18, 14, 3), "#b3603f", L2, 3.5); b.restore(); liegend(b, 18, -10, 84, 32, "#e0566e");
  daempfen(b, -290, 280);
  for (const y of [-160, -10]) shape(b, box(-124, y, 248, 16, 4), HELL, L2, 3.5);
}
/** Obenauf: Kerze links nur auf hohen Bildschirmen, das Fernrohr steht rechts so tief, dass es auch am Handy im Bild ist */
const aufLinks = b => kerze(b, -64, -474, 70);
function aufRechts(b) {
  b.strokeStyle = L2; b.lineWidth = 15; b.beginPath(); b.moveTo(4, -374); b.lineTo(-32, -336); b.moveTo(4, -374); b.lineTo(4, -336); b.moveTo(4, -374); b.lineTo(40, -336); b.stroke(); b.strokeStyle = "#c97f5c"; b.lineWidth = 7; b.stroke();
  b.save(); b.translate(4, -386); b.rotate(0.3); b.scale(0.86, 0.86); shape(b, box(-128, -30, 120, 60, 8), "#e8a33a", L2, 6); shape(b, box(-14, -22, 78, 44, 6), "#ffcf6a", L2, 6); shape(b, box(60, -14, 40, 28, 5), "#e8a33a", L2, 6); shape(b, box(-142, -37, 24, 74, 6), "#b3603f", L2, 6); b.fillStyle = "rgba(255,255,255,.45)"; b.fillRect(-112, -20, 100, 9); b.fillRect(-8, -14, 66, 6); b.restore();
  kerze(b, 104, -332, 58);
}
function regal(c, d, v, hk, t, V) {
  const l = layer("zl-regal" + d, -330, -760, 330, 20, d < 0 ? regalLinks : regalRechts), ruettel = v > 0.9 ? Math.sin(t * 1.8) * 0.004 : 0;
  c.save(); c.translate(M + d * (572 + v * 56 + hk * 5), FT - 6); c.rotate(d * (0.07 * v ** 2 + hk * 0.012 + ruettel)); blit(c, l);
  const flamme = (x, y, q) => { const f = Z.calm ? 0 : Math.sin(t * 5 + d + q) * 3; shape(c, p => { p.moveTo(x + f * q, y - 32 * q); p.quadraticCurveTo(x + 17 * q, y - 4 * q, x, y + 6 * q); p.quadraticCurveTo(x - 17 * q, y - 4 * q, x + f * q, y - 32 * q); }, "#ffd35e", "#d9702a", 4 * q); };
  if (d > 0 || V.y0 < -190) { blit(c, layer("zl-auf" + d, -330, -760, 330, -320, d < 0 ? aufLinks : aufRechts)); flamme(d < 0 ? -64 : 104, d < 0 ? -548 : -394, 1); }
  if (d < 0) {
    flamme(68, -248, 0.7); const b = Z.b, hell = clamp((Math.hypot(b.vx, b.vy) - 650) / 700, 0, 1);       // harter Schuss: Die Sterne im Glas leuchten auf
    if (hell > 0.02) { c.globalAlpha = hell; blit(c, layer("zl-funkeln", -170, -350, 100, -80, q => { glow(q, -34, -218, 125, "255,226,120", 0.85); for (const [x, y, z] of [[-56, -200, 19], [-20, -222, 16], [-44, -240, 12], [-8, -188, 12]]) stern(q, x, y, z, z, "#fffbe0"); })); c.globalAlpha = 1; }
  }
  if (d > 0) ei(c, -48, -162, t, Z.g, hk);
  c.restore();
}
/** Das Ei im Schrank: wackelt beim Hicksen, beim Tor schaut jemand heraus */
function ei(c, x, y, t, g, hk) {
  const auf = g < 5 ? eo(g / 0.4) * (1 - smooth((g - 4.6) / 0.4)) : 0, w = (hk + auf * 0.6) * Math.sin(t * 17) * 0.09;
  c.save(); c.translate(x, y); c.rotate(w); const p = q => { q.moveTo(-42, -40); q.bezierCurveTo(-42, 12, 42, 12, 42, -40); q.bezierCurveTo(38, -82, 20, -104, 0, -104); q.bezierCurveTo(-20, -104, -38, -82, -42, -40); }; blit(c, layer("zl-ei", -50, -112, 50, 10, b => { shape(b, p, "#c9a4ff", L2, 5); b.fillStyle = "#8d63d6"; for (const [x1, y1, r] of [[-22, -30, 8], [18, -20, 10], [22, -72, 6]]) { b.beginPath(); b.arc(x1, y1, r, 0, TAU); b.fill(); } }));
  if (auf > 0.1) { shape(c, poly([[-36, -64], [-18, -56], [-6, -66], [8, -56], [22, -66], [36, -62], [34, -62 + 28 * auf], [20, -66 + 28 * auf], [6, -58 + 28 * auf], [-8, -66 + 28 * auf], [-22, -58 + 28 * auf], [-38, -62 + 28 * auf]]), "#2a1440", L2, 3); c.fillStyle = "#ffe46a"; for (const d of [-1, 1]) { c.beginPath(); c.ellipse(d * 13, -61 + 14 * auf, 6, 8 * auf, 0, 0, TAU); c.fill(); } }
  c.restore();
}

/** Trankkolben links: Farbe = was jetzt gilt, Füllstand = wie lange noch. Dicke Blasen für groß, Sprudel für klein */
function kolben(c, x, t, k) {
  const y = FT + 2, tr = k.jetzt, voll = k.ph < 0.5 ? eo(k.ph / 0.5) : 1 - (k.ph - 0.5) / (TAKT - 0.5), oben = y - 70 - 116 * voll;
  const p = q => { q.moveTo(x - 20, y - 262); q.lineTo(x - 20, y - 206); q.bezierCurveTo(x - 106, y - 178, x - 98, y - 62, x, y - 62); q.bezierCurveTo(x + 98, y - 62, x + 106, y - 178, x + 20, y - 206); q.lineTo(x + 20, y - 262); q.closePath(); };
  blit(c, layer("zl-kolben" + tr.id, x - 240, y - 330, x + 240, y + 60, b => { glow(b, x, y - 130, 200, tr.rgb, 0.55); shape(b, box(x - 90, y - 24, 180, 28, 6), HOLZ, L2, 5); for (const d of [-1, 1]) { b.strokeStyle = L2; b.lineWidth = 13; b.beginPath(); b.moveTo(x + d * 34, y - 82); b.lineTo(x + d * 58, y - 26); b.stroke(); b.strokeStyle = "#f0b04c"; b.lineWidth = 6; b.stroke(); } b.fillStyle = "rgba(60,30,90,.55)"; b.beginPath(); p(b); b.fill(); }));
  inside(c, p, () => {
    c.fillStyle = tr.col; c.beginPath(); c.moveTo(x - 100, y - 50); const w = Math.sin(t * 3) * 14; c.lineTo(x - 100, oben); c.bezierCurveTo(x - 34, oben - w, x + 34, oben + w, x + 100, oben); c.lineTo(x + 100, y - 50); c.fill();
    if (!Z.lite) { const n = k.gross ? 3 : 7; c.fillStyle = tr.hell; c.beginPath(); for (let i = 0; i < n; i++) { const q = (t * (k.gross ? 0.4 : 0.8) + i / n) % 1, X = x + Math.sin(i * 2.3) * 52, Y = y - 66 - q * (y - 66 - oben), r = k.gross ? 11 + (i % 2) * 5 : 3.2; c.moveTo(X + r, Y); c.arc(X, Y, r, 0, TAU); } c.fill(); }
  });
  blit(c, layer("zl-kolbenglas", x - 110, y - 290, x + 110, y - 50, b => { shape(b, p, null, L2, 6); b.fillStyle = "rgba(255,255,255,.6)"; b.beginPath(); b.ellipse(x - 50, y - 152, 8, 24, 0.45, 0, TAU); b.fill(); shape(b, box(x - 28, y - 274, 56, 16, 6), "#f0b04c", L2, 5); }));
}
/** Sanduhr rechts: Zeit bis zum nächsten Trank, dreht sich beim Wechsel */
function sanduhr(c, x, t, k) {
  const y = FT - 124, u = clamp(k.ph / TAKT, 0, 1), dreh = k.ph < 0.6 && !Z.calm ? (1 - eo(k.ph / 0.6)) * Math.PI : 0;
  c.save(); c.translate(x, y); shape(c, box(-66, 94, 132, 34, 6), HOLZ, L2, 5); c.rotate(-dreh);
  const p = q => { q.moveTo(-50, -82); q.bezierCurveTo(-50, -26, -9, -14, -7, 0); q.bezierCurveTo(-9, 14, -50, 26, -50, 82); q.lineTo(50, 82); q.bezierCurveTo(50, 26, 9, 14, 7, 0); q.bezierCurveTo(9, -14, 50, -26, 50, -82); q.closePath(); };
  shape(c, p, "#4f3a78", null); inside(c, p, () => { c.fillStyle = k.jetzt.col; c.fillRect(-54, -74 + u * 70, 108, 74 - u * 70); c.beginPath(); c.moveTo(-64, 84); c.lineTo(-64, 82 - u * 24); c.quadraticCurveTo(0, 82 - u * 90, 64, 82 - u * 24); c.lineTo(64, 84); c.fill(); if (!dreh) c.fillRect(-2.5, 0, 5, 82); });
  blit(c, layer("zl-uhr", -76, -108, 76, 108, b => { shape(b, p, null, L2, 6); for (const d of [-1, 1]) { shape(b, box(d * 59 - 5, -82, 10, 164, 3), "#f0b04c", L2, 4); shape(b, box(-68, d * 90 - 9, 136, 18, 6), "#f0b04c", L2, 5); } b.fillStyle = "rgba(255,255,255,.4)"; b.fillRect(-36, -76, 9, 34); b.fillRect(-36, 48, 9, 28); })); c.restore();
}
const PLATT = 58, STAPEL = ["#e0566e", "#3f8fb0", "#f0a63c", "#8a5ad0"];
function stapel(c, h) {
  const n = 4, e = h / n;
  for (let i = 0; i < n; i++) { const y = FT + 12 - (i + 1) * e, w = 270 - i * 14, x = M - w / 2 + [0, 14, -10, 6][i]; shape(c, box(x, y, w, e, 6), STAPEL[i], INK, 5); if (e < 14) continue; c.fillStyle = "#fff0d6"; c.fillRect(x + (i % 2 ? 6 : w - 36), y + 5, 30, e - 10); c.fillStyle = "rgba(255,226,150,.9)"; for (const q of [0.28, 0.64]) c.fillRect(x + w * q, y + 3, 10, e - 6); }
}
/** Der Riese sitzt: Die Bücher biegen sich unter ihm durch, die Deckel stehen hoch, beim Aufprall stieben Staub und Seiten */
function platt(c, k, h, flach) {
  const y0 = FT + 16; c.save(); c.translate(M, y0); c.scale(1 - h / 250 + 0.12 * flach, (1 + h / 80) * (1 - 0.62 * flach)); c.translate(-M, -y0);
  blit(c, layer("zl-platt", M - 260, FT - 70, M + 260, FT + 24, b => { for (let i = 0; i < 3; i++) {
    const y = FT + 16 - i * 14, w = 226 - i * 16, h2 = 24 + i * 6;
    for (const d of [-1, 1]) for (const q of [0, 1, 2]) shape(b, p => { p.moveTo(M + d * (w - 60), y - h2 * 0.5 - 6); p.quadraticCurveTo(M + d * (w - 20), y - h2 * 0.7 - 10, M + d * (w + 10 - q * 5), y - h2 - 12 - q * 7); }, null, q % 2 ? "#e6c79a" : "#fff0d6", 5);
    shape(b, p => { p.moveTo(M - w, y - h2); p.quadraticCurveTo(M - w + 60, y, M, y); p.quadraticCurveTo(M + w - 60, y, M + w, y - h2); p.lineTo(M + w - 8, y - h2 - 14); p.quadraticCurveTo(M + w - 70, y - 15, M, y - 15); p.quadraticCurveTo(M - w + 70, y - 15, M - w + 8, y - h2 - 14); p.closePath(); }, STAPEL[i], INK, 4.5);
  } })); c.restore();
  const e = Z.g < 6 ? Z.g - LANDET - 0.3 : k.gross ? k.ph - 0.12 : 9; if (e < 0 || e > 1.7 || Z.lite) return;
  if (e < 0.9) { c.fillStyle = "#f3dcec"; c.globalAlpha = 0.8 * (1 - e / 0.9); c.beginPath(); for (const d of [-1, 1]) for (let i = 0; i < 4; i++) { const q = eo(e / 0.9), x = M + d * (210 + q * (40 + i * 34)), y = FT + 8 - q * (12 + (i * 17) % 30), r = 10 + q * (12 + (i % 2) * 8); c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } c.fill(); }
  c.globalAlpha = clamp((1.7 - e) / 0.4, 0, 1); for (let i = 0; i < 6; i++) { const d = i % 2 ? 1 : -1, q = eo(e / 1.7); c.save(); c.translate(M + d * (190 + q * (90 + i * 26)), FT - 10 - Math.sin(clamp(e / 1.7, 0, 1) * Math.PI) * (70 + i * 16)); c.rotate(d * (e * 2.4 + i)); c.scale(1, 0.45 + 0.4 * Math.cos(e * 7 + i)); blit(c, layer("zl-seite", -20, -24, 20, 24, b => { shape(b, box(-14, -18, 28, 36, 3), "#fff4dc", L2, 3.5); b.fillStyle = "rgba(120,80,110,.5)"; for (const y of [-10, -3, 4]) b.fillRect(-8, y, 16, 3); })); c.restore(); } c.globalAlpha = 1;
}
/** Die leeren Stiefel rauchen noch. Wächst der Frosch, kippen sie um. In der Lauf-Aufstellung tragen die Kessel sie */
function stiefel(c, t, v, weg) {
  if (weg) return; const x = M - 372 - 116 * v, y = FT - 3, l = layer("zl-stiefel", -30, -96, 74, 12, b => { shape(b, q => { q.moveTo(-18, -72); q.lineTo(18, -72); q.lineTo(16, -34); q.quadraticCurveTo(44, -32, 50, -50); q.quadraticCurveTo(68, -22, 42, 0); q.lineTo(-20, 0); q.closePath(); }, "#39458f", L2, 5); b.fillStyle = "rgba(10,18,48,.35)"; b.fillRect(-18, -9, 62, 7); shape(b, box(-24, -86, 48, 20, 7), "#c9973a", L2, 4.5); stern(b, 0, -46, 9, 0, "#c9b070"); });
  if (!Z.lite && v < 0.5) { c.fillStyle = "#e6d4ff"; for (let i = 0; i < 8; i++) { const q = (t * 0.3 + (i >> 1) / 4 + (i % 2) * 0.12) % 1; c.globalAlpha = 0.75 * (1 - q) * (1 - v * 2 > 0 ? 1 - v * 2 : 0); c.beginPath(); c.arc(x + (i % 2 ? 32 : -34) + Math.sin(q * 5 + i) * 9, y - 80 - q * 104, 7 + q * 14, 0, TAU); c.fill(); } c.globalAlpha = 1; }
  for (const d of [-1, 1]) { c.save(); c.translate(x + d * 33 - v * (d > 0 ? 10 : 30), y - v * (d > 0 ? 8 : 30)); c.rotate(-v * (d > 0 ? 0.35 : 1.45)); c.scale(d * 0.86, 0.86); blit(c, l); c.restore(); }
}

// ---------- Der Zauberer als Frosch ----------
const kopfPfad = q => { q.moveTo(-412, 6); q.bezierCurveTo(-496, -76, -492, -196, -346, -236); q.arc(-240, -268, 102, Math.PI * 0.9, Math.PI * 1.95); q.quadraticCurveTo(0, -240, 140, -286); q.arc(240, -268, 102, Math.PI * 1.05, Math.PI * 2.1); q.bezierCurveTo(492, -196, 496, -76, 412, 6); q.closePath(); };
function koerper(b, lw) {
  const pfad = kopfPfad;
  for (const d of [-1, 1]) { const p = ell(d * 446, -96, 136, 108, d * -0.25); shape(b, p, lin(b, -210, 10, [[0, "#93d84c"], [1, "#2f7d4a"]]), LF, lw); inside(b, p, () => { b.fillStyle = "rgba(38,104,60,.35)"; for (const [x, y, q] of [[486, -146, 22], [530, -96, 15], [452, -178, 12]]) { b.beginPath(); b.arc(d * x, y, q, 0, TAU); b.fill(); } b.strokeStyle = "rgba(255,196,110,.85)"; b.lineWidth = 20; b.beginPath(); b.ellipse(d * 442, -92, 136, 106, d * -0.25, d > 0 ? -1.25 : Math.PI * 1.02 + 0.2, d > 0 ? 0.35 - 0.4 : TAU - 1.9 + 0.0); b.stroke(); }); }
  shape(b, pfad, lin(b, -370, 0, [[0, "#b4ec58"], [0.42, "#86d046"], [0.8, "#4fa64a"], [1, "#2f8048"]]), LF, lw);
  inside(b, pfad, () => {
    b.fillStyle = "#e4f0a0"; b.beginPath(); b.ellipse(0, 26, 356, 160, 0, 0, TAU); b.fill(); b.fillStyle = "rgba(98,150,70,.28)"; b.beginPath(); b.ellipse(0, 58, 380, 122, 0, 0, TAU); b.fill(); b.fillStyle = lin(b, -60, 6, [[0, "rgba(20,66,60,0)"], [1, "rgba(20,66,60,.5)"]]); b.fillRect(-500, -60, 1000, 70);   // Bauchschatten
    glow(b, -60, -226, 320, "240,255,150", 0.5, 0.36);
    b.fillStyle = "rgba(48,122,62,.32)"; for (const [x, y, q] of [[-398, -184, 20], [-374, -216, 11], [400, -186, 22], [366, -220, 11], [-76, -240, 13], [66, -236, 16], [108, -254, 9]]) { b.beginPath(); b.ellipse(x, y, q * 1.25, q, 0, 0, TAU); b.fill(); }
    b.lineWidth = 34; b.strokeStyle = lin(b, -370, -130, [[0, "rgba(214,244,255,.95)"], [1, "rgba(214,244,255,0)"]]); b.beginPath(); pfad(b); b.stroke();                                   // Mondkante oben
    for (const d of [-1, 1]) { b.fillStyle = linX(b, d * 480, d * 340, [[0, "rgba(255,170,80,.55)"], [1, "rgba(255,170,80,0)"]]); b.fillRect(d > 0 ? 340 : -490, -200, 150, 200); b.fillStyle = "rgba(255,122,110,.85)"; b.beginPath(); b.ellipse(d * 376, -112, 42, 24, 0, 0, TAU); b.fill(); b.fillStyle = "rgba(255,255,255,.5)"; b.beginPath(); b.ellipse(d * 376 - 14, -121, 10, 5, -0.4, 0, TAU); b.fill(); }   // Kerzenlicht von der Seite, Backen
    b.fillStyle = "rgba(74,44,140,.13)"; b.fillRect(-620, -400, 1240, 430);                                   // tritt hinter den Ball zurück
  });
}
/** buecher: zeichnet die platten Bücher zwischen Bauch und Bart */
function frosch(c, x, y, u, hk, s, tr, buecher) {
  const { t, st, goalT: g, V } = s, ball = st.b, calm = Z.calm, jub = jubel(g, calm), auf = Math.min(1, jub), pr = presse(g, calm), hochbild = V.y0 < -190, flach = Math.min(1, pr);
  const kx0 = 0.29 + 0.63 * u, ky0 = 0.29 + (hochbild ? 0.63 : 0.55) * u, kx = kx0 + (1.06 - kx0) * pr, ky = ky0 + ((hochbild ? 0.42 : 0.38) - 0.1 * smooth((g - 0.9) / 0.6) - ky0) * pr, kk = clamp((0.66 - kx) / 0.35, 0, 1), klein = kk > 0, winz = kx < 0.42, lw = winz ? 14 : klein ? 11 : 7.5, atem = calm ? 0 : Math.sin(t * 1.8) * 0.008, puls = jub > 0.1 && !calm ? Math.sin(g * 9) * 0.02 : 0;
  const staun = Math.max(clamp(1 - Math.abs(t - Z.sprung - 0.4) / 0.4, 0, 1) ** 0.5, tr.warn ? clamp(1 - Math.abs(tr.wt - WURF) / 0.32, 0, 1) ** 0.5 : 0) * (1 - Math.max(auf, flach)), lacht = Math.max(auf, flach * 0.9);
  const flug = g > LANDET && !calm ? clamp((g - LANDET) / 0.42, 0, 1) : 0, platsch = g > LANDET + 0.4 && !calm ? Math.sin(clamp((g - LANDET - 0.4) / 0.3, 0, 1) * Math.PI) * 0.12 : 0, zittern = flach && !calm ? Math.sin(g * 9) * 0.012 * flach : 0;
  const sx = kx * (1 + hk * 0.035 - atem + puls + platsch), sy = ky * (1 - hk * 0.05 + atem * 2 + puls * 1.5 - platsch + zittern * 3), hy = hk * (10 + 12 * (1 - u)) + Math.sin(flug * Math.PI) * 58 - 12 * flach;
  c.save(); c.translate(x, y - hy); c.scale(sx, sy);
  if (klein) { c.save(); c.scale(3.2, 3.2); blit(c, layer(winz ? "zl-frosch-w" : "zl-frosch-k", -188, -124, 188, 8, b => { b.scale(1 / 3.2, 1 / 3.2); koerper(b, lw); })); c.restore(); }   // klein vorgezeichnet, bleibt so glatt
  else blit(c, layer("zl-frosch-g", -600, -392, 600, 22, b => koerper(b, lw)));
  if (jub > 0.02) schallblasen(c, jub, g, s.goalI);
  // Maul
  c.lineCap = "round"; c.strokeStyle = LF;
  if (lacht > 0.1) { const p = q => { q.moveTo(-310, -180); q.quadraticCurveTo(0, -142, 310, -180); q.bezierCurveTo(270, -160 + 150 * lacht, -270, -160 + 150 * lacht, -310, -180); q.closePath(); }; shape(c, p, "#7c2148", LF, lw); inside(c, p, () => { c.fillStyle = "#ff7d92"; c.beginPath(); c.ellipse(0, -40, 170, 46, 0, 0, TAU); c.fill(); }); }
  else { c.lineWidth = lw * 1.1; c.beginPath(); c.moveTo(-330, -188); c.quadraticCurveTo(-312, -166, -290, -166); c.quadraticCurveTo(0, -106, 290, -166); c.quadraticCurveTo(312, -166, 330, -188); c.stroke(); }
  c.fillStyle = "#2c6a3c"; for (const d of [-1, 1]) { c.beginPath(); c.ellipse(d * 26, -202, klein ? 11 : 8, 6, d * 0.4, 0, TAU); c.fill(); }
  c.restore(); buecher(); c.save(); c.translate(x, y - hy); c.scale(sx, sy);
  bart(c, lw, t, hk, lacht, Math.max(staun, hk * 0.7), winz);
  augen(c, x, y - hy, sx, sy, ball, { t, tr, jub, hk, staun: Math.max(staun, flach), klein, winz, lw, kk, flach });
  c.restore();
  haende(c, x, y + 10 * flach, sx, kx, ky + 0.12 * flach, hk, Math.max(jub, flach));
  hut(c, x, y - hy, u, sy, ball, t, g, hk, flach);
}
/** Schallblasen: Hautwulst an der Backe, der sich zur dünnen, durchscheinenden Blase in der Farbe des Schützen aufbläht */
function schallblasen(c, jub, g, i) {
  const [col, hell, tief] = TEAM[i], l = layer("zl-schall" + i, -250, -170, 170, 170, b => {
    const p = q => { q.moveTo(-236, -74); q.bezierCurveTo(-190, -66, -170, -92, -138, -82); q.arc(0, 0, 160, Math.PI + 0.54, Math.PI - 0.54); q.bezierCurveTo(-170, 92, -190, 70, -236, 80); q.closePath(); };
    b.globalAlpha = 0.93; shape(b, p, linX(b, -236, 160, [[0, "#7cc845"], [0.2, "#86c84a"], [0.44, col], [1, col]]), null); b.globalAlpha = 1;
    inside(b, p, () => { glow(b, 10, 10, 120, i ? "210,250,255" : "255,226,170", 0.55); b.lineCap = "round"; b.strokeStyle = tief; b.lineWidth = 26; b.globalAlpha = 0.45; b.beginPath(); b.arc(0, 0, 154, -0.6, 1.9); b.stroke(); b.globalAlpha = 1;
      b.strokeStyle = "#2f7d4a"; b.lineWidth = 8; for (const [x, h, a] of [[-196, 60, 0.9], [-164, 74, 0.7], [-128, 66, 0.45]]) { b.globalAlpha = a; b.beginPath(); b.moveTo(x, -h); b.quadraticCurveTo(x + 34, 0, x, h); b.stroke(); }
      b.globalAlpha = 0.5; b.strokeStyle = hell; b.lineWidth = 6; for (const q of [70, 112]) { b.beginPath(); b.arc(-60, 0, q + 40, -0.62, 0.3); b.stroke(); } b.globalAlpha = 1; });
    shape(b, p, null, LF, 9); b.fillStyle = "rgba(255,255,255,.75)"; b.beginPath(); b.ellipse(-30, -108, 38, 13, -0.35, 0, TAU); b.fill();
  });
  for (const d of [-1, 1]) {
    const r = Math.max(0.01, jub * (1 + (Z.calm ? 0 : Math.sin(g * 9) * 0.06)));
    c.save(); c.translate(d * (302 + 230 * r), -150); c.scale(d * r, r); blit(c, l); c.restore();
  }
}
/** Schnurrbart und Kinnbart in Fast-Weiß: beim Riesen drei Zacken mit Strähnen, beim Winzling zwei klare Spitzen */
function bart(c, lw, t, hk, auf, o, winz) {
  const w = Z.calm ? 0 : Math.sin(t * 1.5) * 9, k = winz ? 0.9 : 1;
  c.save(); c.translate(0, -132 + 132 * k); c.scale(k, k); c.save(); c.translate(0, 6 - 48 * auf + o * 16); c.scale(1 - 0.25 * auf, 0.86 - 0.3 * auf); c.translate(0, 80 * auf);
  c.transform(1, 0, w * 0.007, 1, w * 0.6, 0); blit(c, layer("zl-bart" + lw, -186, -152, 186, 40, b => {
    shape(b, winz ? poly([[-120, -138], [-104, -52], [-56, 14], [0, -34], [56, 14], [104, -52], [120, -138]]) : q => { q.moveTo(-150, -138); q.quadraticCurveTo(-168, -84, -146, -30); q.quadraticCurveTo(-118, -46, -98, -44); q.quadraticCurveTo(-84, -2, -56, 14); q.quadraticCurveTo(-44, -14, -30, -20); q.quadraticCurveTo(-14, 10, 4, 26); q.quadraticCurveTo(18, 8, 34, -20); q.quadraticCurveTo(48, -14, 60, 14); q.quadraticCurveTo(88, -4, 98, -44); q.quadraticCurveTo(120, -46, 146, -30); q.quadraticCurveTo(168, -84, 150, -138); q.closePath(); }, lin(b, -140, 20, [[0, "#cdbcec"], [0.5, "#efe8fc"], [1, "#fbf8ff"]]), LF, lw * 0.85);
    if (winz) return; b.strokeStyle = "rgba(120,92,184,.6)"; b.lineWidth = lw * 0.75; b.beginPath(); for (const [x, y] of [[-84, -52], [-38, -34], [8, -8], [46, -34], [90, -56]]) { b.moveTo(x, -100); b.quadraticCurveTo(x + 9, y - 26, x * 0.96, y); } b.stroke();
  })); c.restore();
  if (o > 0.05) shape(c, ell(0, -112 + o * 10, 34 + 12 * o, 40 * o), "#7c2148", LF, lw);                    // O-Maul: staunt, hickst, spuckt den Tropfen
  c.save(); c.translate(0, 22 - 34 * auf - o * 14); c.transform(1, 0, 0, 1 + (hk + auf) * 0.12, 0, (hk + auf) * 16); blit(c, layer("zl-schnurr" + lw, -224, -204, 224, -96, b => { for (const d of [-1, 1]) { shape(b, q => { q.moveTo(0, -170); q.quadraticCurveTo(d * 70, -200, d * 132, -164); q.quadraticCurveTo(d * 170, -146, d * 210, -172); q.quadraticCurveTo(d * 194, -108, d * 116, -112); q.quadraticCurveTo(d * 40, -112, 0, -150); q.closePath(); }, "#f6f1ff", LF, lw * 0.85); if (winz) continue; b.strokeStyle = "rgba(120,92,184,.5)"; b.lineWidth = lw * 0.6; b.beginPath(); for (const y of [0, 14]) { b.moveTo(d * 44, -160 + y); b.quadraticCurveTo(d * 96, -168 + y, d * 146, -138 + y * 0.5); } b.stroke(); } })); c.restore();
  c.restore();
}
/** Bernsteinfarbene Augen: folgen dem Ball, weiten sich vor dem Wechsel, lachen beim Tor */
function augen(c, x, y, sx, sy, ball, { t, tr, jub, hk, staun, klein, winz, lw, kk, flach }) {
  const ex = clamp((ball.x - x) / 700, -1, 1), ey = clamp((ball.y - 180) / 380, -1, 1), blinzelt = !jub && (Math.sin(t * 0.9) > 0.985 || hk > 0.75) && staun < 0.9 && !flach, weit = tr.warn || staun > 0.2, lacht = jub > 0.5, R = 80 + 40 * kk, rund = 1 + 0.85 * flach, gr = 1 + 0.3 * kk;
  for (const d of [-1, 1]) {
    const X = d * (240 + 34 * kk) / (1 - 0.3 * flach), Y = 0, nah = Math.hypot(ball.x - x - X * (1 - 0.3 * flach) * sx, (ball.y - y + (270 + 8 * kk) * sy)) < R * sx * 0.8 + ball.r, zu = blinzelt || (nah && !flach), p = ell(X, Y, R, R);
    c.save(); c.translate(0, -270 - 8 * kk); c.scale(1 - 0.3 * flach, rund);                                                 // Fliegt der Ball davor, kneift er das Auge zu; plattgedrückt bleiben die Augen rund
    if (klein || zu || lacht) shape(c, p, zu || lacht ? "#8fd84c" : "#ffc845", LF, lw * 0.85); else blit(c, layer("zl-auge", -88, -88, 88, 88, b => shape(b, ell(0, 0, R), "#ffc845", LF, lw * 0.85)), X, Y);
    if (zu || lacht) { const q = lacht ? -1 : 1; c.lineWidth = lw * 1.3; c.beginPath(); c.moveTo(X - R * 0.62, Y + (lacht ? 24 : 6)); c.quadraticCurveTo(X, Y + q * 44, X + R * 0.62, Y + (lacht ? 24 : 6)); c.stroke(); }
    else {
      const w = (weit ? 40 : 46) * gr, h = (weit ? 44 : 34) * gr * (1 + 0.2 * kk), X2 = X + ex * 28, Y2 = Y + 8 + ey * 22; c.fillStyle = "#23103c"; c.beginPath(); c.ellipse(X2, Y2, w, h, 0, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(X2 - 15, Y2 - 12, 11 * gr * gr, 0, TAU); c.fill();
      if (!weit && !klein) blit(c, layer("zl-lid", -88, -88, 88, 88, b => shape(b, q => { q.arc(0, 0, R, Math.PI * 1.1, Math.PI * 1.9); q.quadraticCurveTo(0, -R * 0.12, -R * 0.95, -R * 0.31); q.closePath(); }, "#7cc845", LF, lw * 0.7)), X, Y);   // schweres Lid: ihm ist das peinlich
    }
    if (winz) { c.restore(); continue; }
    c.save(); c.translate(X, Y - R + 2 - (jub * 0.6 + hk + staun) * 20); c.rotate(d * (0.16 - staun * 0.2)); blit(c, layer("zl-braue" + lw, -84, -38, 86, 24, b => shape(b, q => { q.moveTo(-72, 10); q.quadraticCurveTo(-46, -30, 0, -24); q.quadraticCurveTo(46, -32, 76, 8); q.quadraticCurveTo(50, 2, 38, 14); q.quadraticCurveTo(16, 0, 0, 14); q.quadraticCurveTo(-24, 0, -40, 14); q.closePath(); }, "#d6c8f0", LF, lw * 0.75))); c.restore(); c.restore();   // Brauen
  }
}
/** Pfote: flacher Handrücken in Hautfarbe, vier Finger mit runden Kuppen */
function pfote(b, w) { shape(b, box(-52, -30, 104, 46, 24), "#6fbd48", LF, w); for (const x of [-62, -22, 22, 62]) shape(b, ell(x, 6 + (Math.abs(x) < 40 ? 6 : 0), 25, 17), "#8fd250", LF, w); b.fillStyle = "#6fbd48"; b.beginPath(); b.roundRect(-46, -24, 92, 24, 14); b.fill(); }
/** Beim Riesen liegen die Unterarme auf der Feldkante, beim Tor trommeln sie auf den Boden */
function haende(c, x, y, sx, kx, ky, hk, jub) {
  const kl = kx < 0.5, l = layer("zl-hand" + (kl ? "k" : "g"), -100, -120, 100, 40, b => { const w = kl ? 13 : 9, arm = q => { q.moveTo(30, -108); q.quadraticCurveTo(66, -60, 44, -8); q.lineTo(-44, -8); q.quadraticCurveTo(-46, -64, -14, -104); }; b.save(); b.beginPath(); arm(b); b.fillStyle = "#6fbd48"; b.fill(); b.clip(); b.fillStyle = "rgba(24,84,62,.45)"; b.beginPath(); b.moveTo(30, -112); b.quadraticCurveTo(80, -60, 50, 0); b.lineTo(16, 0); b.quadraticCurveTo(40, -60, 8, -106); b.fill(); b.restore(); shape(b, arm, null, LF, w); pfote(b, w); b.fillStyle = "#6fbd48"; b.beginPath(); b.roundRect(-36, -44, 72, 34, 12); b.fill(); });
  for (const d of [-1, 1]) { const auf = jub > 0.3 && !Z.calm ? Math.max(0, Math.sin(Z.g * 9 + (d > 0 ? Math.PI : 0))) * 30 * jub : 0; c.save(); c.translate(x + d * 316 * sx, y + 4 - hk * 6 - auf); c.scale(kx * d, ky); blit(c, l); c.restore(); }
}
/** Der Hut wächst nicht mit: beim Winzling sitzt er schwer auf den Augen, auf dem Riesen ist er ein Witz. Nach dem Banner macht er einen Salto */
function hut(c, x, y, u, sy, ball, t, g, hk, flach) {
  const q = clamp((g - LANDET) / 0.95, 0, 1), salto = Z.calm ? 0 : q, hy = y - (236 + 176 * clamp(1 - u, 0, 1) + 70 * flach) * sy - Math.sin(salto * Math.PI) * 150 - hk * 12, nah = clamp(1 - Math.hypot(ball.x - x, ball.y - hy + 60) / 230, 0, 1) * (ball.x > x ? -1 : 1);
  c.save(); c.translate(x, hy); c.rotate(-0.08 + nah * 0.4 + (Z.calm ? 0 : Math.sin(t * 1.3) * 0.02) + smooth(salto) * TAU); c.scale(1 + 0.25 * flach, 1 - 0.6 * flach);
  blit(c, layer("zl-hut", -110, -160, 110, 34, b => {
    const p = q2 => { q2.moveTo(-52, 2); q2.quadraticCurveTo(-34, -66, -14, -108); q2.quadraticCurveTo(4, -150, 58, -138); q2.quadraticCurveTo(28, -118, 30, -92); q2.quadraticCurveTo(44, -40, 54, 2); q2.closePath(); };
    shape(b, ell(0, 4, 94, 19), "#3246c0", LF, 5.5); shape(b, p, linX(b, -50, 50, [[0, "#6d86ff"], [0.5, "#4a63e6"], [1, "#2f43b4"]]), LF, 5.5);
    inside(b, p, () => { b.fillStyle = "#ffcf3a"; b.fillRect(-70, -26, 140, 18); b.fillStyle = "rgba(10,18,48,.6)"; b.fillRect(-70, -28, 140, 3); b.fillRect(-70, -9, 140, 3); }); stern(b, 4, -62, 16, 0.3, "#ffe46a"); stern(b, -20, -44, 7, 0, "#ffe46a"); stern(b, 14, -104, 9, 0.5, "#ffe46a");
    b.beginPath(); b.ellipse(0, 4, 94, 19, 0, 0.15, Math.PI - 0.15); b.lineWidth = 5.5; b.strokeStyle = LF; b.stroke();
  })); c.restore();
}
/** Zwei Zauberbücher: gewölbte Seiten als Flügel, Lesebändchen als Schwanz, oben gucken Augen heraus. Sie flattern beim Tor los und wenn der Riese die Regale schiebt */
function fliegendeBuecher(c, k, g) {
  const tor = g < 3.8, e = tor ? g : k.gross && k.ph < 1.9 && !Z.calm ? k.ph : -1; if (e < 0) return;
  for (let i = 0; i < 2; i++) {
    const d = i % 2 ? 1 : -1, q = eo((e - i * 0.1) / 1.1), f = Z.calm ? 0.25 : Math.sin(e * 10 + i * 2) * 0.42 + 0.2, x = M + d * (570 - q * 95 + Math.sin(e * 1.7 + i) * 12), y = 90 - q * 236 + Math.sin(e * 2.6 + i) * 14 + (tor ? 0 : clamp(e - 1, 0, 1) * 60);
    c.save(); c.globalAlpha = clamp(((tor ? 3.8 : 1.9) - e) / 0.4, 0, 1) * clamp(e / 0.15, 0, 1); c.translate(x, y); c.rotate(d * 0.12 + Math.sin(e * 2.6 + i) * 0.1);
    shape(c, p => { p.moveTo(-5, 4); p.quadraticCurveTo(-20, 40, 2, 52); p.quadraticCurveTo(18, 66, 4, 88); p.lineTo(18, 82); p.quadraticCurveTo(34, 60, 14, 46); p.quadraticCurveTo(-2, 34, 7, 4); p.closePath(); }, "#ffcf3a", L2, 4);
    const l = layer("zl-buch" + i, -8, -52, 92, 34, b => { shape(b, p => { p.moveTo(-3, 0); p.bezierCurveTo(22, -40, 54, -46, 86, -30); p.lineTo(84, 6); p.bezierCurveTo(54, -10, 24, 0, -3, 30); p.closePath(); }, STAPEL[i], L2, 5); shape(b, p => { p.moveTo(0, -8); p.bezierCurveTo(22, -46, 50, -50, 76, -36); p.lineTo(74, -8); p.bezierCurveTo(50, -20, 22, -12, 0, 18); p.closePath(); }, "#fff4dc", L2, 3.5); b.strokeStyle = "rgba(120,80,110,.5)"; b.lineWidth = 3; for (const y1 of [0, 9]) { b.beginPath(); b.moveTo(14, -12 + y1); b.quadraticCurveTo(36, -36 + y1, 64, -30 + y1); b.stroke(); } });
    for (const z of [-1, 1]) { c.save(); c.scale(z * 1.1, 1.1); c.rotate(-f); blit(c, l); c.restore(); }
    blit(c, layer("zl-buchaugen", -26, -34, 26, 6, b => { for (const z of [-1, 1]) { shape(b, ell(z * 10, -16, 11), "#fff", L2, 4); b.fillStyle = L2; b.beginPath(); b.arc(z * 8, -15, 4.5, 0, TAU); b.fill(); } })); c.restore();
  }
}

// ---------- Bannkreis: ruht dunkel im Boden, leuchtet golden auf, wenn der Trank wechselt ----------
function kreis(c, obs, s, k) {
  if (!obs?.length) return; const { t } = s, o = obs[1], r = o.x - M, cy = G - 6, ry = Math.min(76, r * 0.3), lauft = o.art === "laeuft", r0 = lauft ? 380 : r, y0 = Math.min(76, r0 * 0.3);
  const bild = hell => b => {                               // breites Band mit groben Sternen und Sicheln: ruhend dunkel eingelegt, vor dem Wechsel golden, nie weiß wie die Feldlinien
    const br = 34, by = 15; b.beginPath(); b.ellipse(0, 0, r0, y0, 0, 0, TAU); b.ellipse(0, 0, r0 - br, y0 - by, 0, 0, TAU, true); b.fillStyle = hell ? "rgba(255,170,30,.5)" : "rgba(92,18,96,.17)"; b.fill();
    if (hell) { b.strokeStyle = "#ffb52e"; b.lineWidth = 4; for (const [q, w] of [[r0, y0], [r0 - br, y0 - by]]) { b.beginPath(); b.ellipse(0, 0, q, w, 0, 0, TAU); b.stroke(); } }
    b.fillStyle = hell ? "#7a1c4c" : "rgba(92,18,96,.2)"; for (let i = 0; i < 14; i++) { const a = (i + 0.5) / 14 * TAU; b.save(); b.translate(Math.cos(a) * (r0 - br / 2), Math.sin(a) * (y0 - by / 2)); b.scale(1, 0.5); b.beginPath(); if (i % 2) sternPfad(b, 0, 0, 16, 0); else { b.arc(0, 0, 13, 0.7, TAU - 0.7); b.quadraticCurveTo(-4, 0, 10, 8.4); } b.fill(); b.restore(); }
  };
  const an = smooth(k.wt / 0.8) + (k.warn ? 0 : 1 - smooth((k.ph - 0.4) / 1.2));
  for (const hell of [0, 1]) if (!hell || an > 0) { c.globalAlpha = hell ? Math.min(1, an) : 1; c.save(); c.translate(M, cy); c.scale(r / r0, ry / y0); blit(c, layer("zl-kreis" + hell + r0, -r0 - 6, -y0 - 6, r0 + 6, y0 + 6, bild(hell))); c.restore(); } c.globalAlpha = 1;
  // Portalflug: Licht läuft hell zum anderen Kessel hinüber
  c.lineCap = "round"; const e = t - Z.sprung, bogen = (a0, a1, col, lw, al) => { c.globalAlpha = al; c.lineWidth = lw; c.strokeStyle = col; c.beginPath(); c.ellipse(M, cy, r, ry, 0, a0, a1); c.stroke(); c.globalAlpha = 1; };
  if (e >= 0 && e < 0.8 && Z.von) { const q = clamp(e / 0.42, 0, 1), a = Z.von.d < 0 ? Math.PI + q * Math.PI : TAU - q * Math.PI, d = Z.von.d < 0 ? -1 : 1, al = 1 - clamp((e - 0.42) / 0.38, 0, 1), z = Z.von.d < 0 ? Math.PI : TAU; bogen(Math.min(a, z), Math.max(a, z), Z.art.col, 14, al * 0.6); bogen(Math.min(a, a + d * 0.5), Math.max(a, a + d * 0.5), Z.art.hell, 10, al); }
  if (!lauft) return; const L = lauf(t); if (!L.zeigt) return;                                            // Laufende Kessel: Fußspuren und Zielkreis zeigen vorher, wohin es geht
  const spur = layer("zl-spur", -24, -8, 24, 8, b => { b.fillStyle = "#ffe9a0"; b.beginPath(); b.ellipse(6, 0, 13, 5, 0, 0, TAU); b.ellipse(-13, 0, 5, 4, 0, 0, TAU); b.fill(); });
  const ring = layer("zl-zielring", -92, -20, 92, 20, b => { b.beginPath(); b.ellipse(0, 0, 86, 15, 0, 0, TAU); b.fillStyle = "rgba(255,233,160,.28)"; b.fill(); b.setLineDash([18, 13]); b.lineWidth = 6; b.strokeStyle = "#ffe9a0"; b.stroke(); });
  for (const d of [-1, 1]) {
    blit(c, ring, M + d * L.ziel, G + 4); const von = o.x - M, hin = (Math.sign(L.ziel - von) || 1) * d;
    for (let i = 0; i < 4; i++) { c.save(); c.globalAlpha = k.warn ? clamp(k.wt / WARN * 4 - i, 0, 1) : 0.9; c.translate(M + d * (von + (L.ziel - von) * (i + 0.5) / 4), G + 14 + (i % 2) * 12); c.scale(hin, 1); blit(c, spur); c.restore(); }
  }
}

// ---------- Kessel ----------
/** Tropfen neuer Trank: fliegt aus dem Maul in den Kessel und landet genau beim Wechsel */
function tropfen(c, o, q, tr, t) {
  const y0 = FT - 110, x = M + (o.x - M) * q, spitze = Math.min(y0, o.y) - 150, y = (1 - q) ** 2 * y0 + 2 * q * (1 - q) * (2 * spitze - (y0 + o.y) / 2) + q * q * o.y;
  for (let i = 3; i > 0; i--) { const p = q - i * 0.07; if (p < 0) continue; const X = M + (o.x - M) * p, Y = (1 - p) ** 2 * y0 + 2 * p * (1 - p) * (2 * spitze - (y0 + o.y) / 2) + p * p * o.y; stempel(c, blase(tr), X, Y, 0.5 - i * 0.1); }
  stempel(c, blase(tr), x, y, 1.05 + Math.sin(t * 20) * 0.05);
}
/** Zauberdampf: weiche Schwaden, die sich nach oben in Kringel und Sternchen auflösen */
const saeule = tr => layer("zl-saeule" + tr.id, -190, -260, 190, 60, b => {
  glow(b, 0, -10, 180, tr.rgb, 0.6, 0.32); for (let i = 0; i < 9; i++) glow(b, Math.sin(i * 1.1) * (6 + i * 3), -14 - i * 23, 68 + i * 3, tr.rgb, 0.3 - i * 0.028, 0.8);
  b.lineCap = "round"; b.strokeStyle = `rgba(${tr.rgb},.5)`; b.lineWidth = 6; for (const [x, y, d] of [[-34, -176, -1], [30, -206, 1]]) { b.beginPath(); b.moveTo(x - d * 14, y + 52); b.bezierCurveTo(x - d * 22, y + 18, x + d * 26, y + 26, x + d * 20, y); b.arc(x + d * 8, y, 12, d > 0 ? 0 : Math.PI, d > 0 ? -Math.PI * 1.3 : Math.PI * 2.3, d > 0); b.stroke(); }
  for (const [x, y, q] of [[-62, -130, 8], [58, -152, 9], [2, -236, 8]]) stern(b, x, y, q, 0.2, `rgba(${tr.rgb},.75)`);
});
/** Schaumkrone: wenige dicke Blasen für groß, viele winzige für klein */
const schaum = tr => layer("zl-schaum" + tr.id, -100, -50, 100, 40, b => { const r = rng(9), dick = tr.id === "g", n = dick ? 5 : 34; for (let i = 0; i < n; i++) { const a = Math.PI + (i + 0.5) / n * Math.PI, q = dick ? [18, 23, 15, 20, 24][i] : r(4, 9), x = Math.cos(a) * (dick ? 60 : 62 - r(0, 8)), y = Math.sin(a) * 13 - (dick ? 0 : r(0, 15)); shape(b, ell(x, y - q * 0.4, q), i % 3 ? tr.col : tr.hell, INK, dick ? 4.5 : 2.5); b.fillStyle = "#fff"; b.beginPath(); b.arc(x - q * 0.35, y - q * 0.75, q * 0.24, 0, TAU); b.fill(); } });
/** Überschwappender Schaum vor dem Schuh, Ursprung = Kessel */
const schwapp = tr => layer("zl-schwapp" + tr.id, -110, -20, 110, 60, b => { const p = [[-82, 14, 15], [-90, 32, 9], [82, 14, 15], [92, 34, 9], [-60, 20, 14], [60, 20, 14], [-38, 25, 15], [38, 25, 15], [-13, 28, 16], [14, 28, 15]]; for (const [x, y, q] of p) shape(b, ell(x, y, q), tr.col, INK, 9); for (const [x, y, q] of p) { b.fillStyle = tr.col; b.beginPath(); b.arc(x, y, q, 0, TAU); b.fill(); b.fillStyle = tr.hell; b.beginPath(); b.ellipse(x - q * 0.2, y - q * 0.4, q * 0.5, q * 0.3, 0, 0, TAU); b.fill(); } });
const strudel = tr => layer("zl-strudel" + tr.id, -62, -62, 62, 62, b => { shape(b, ell(0, 0, 60), tr.col, null); inside(b, ell(0, 0, 60), () => { for (let a = 0; a < 4; a++) { b.beginPath(); for (let i = 0; i <= 14; i++) { const q = i / 14, an = a * TAU / 4 + q * 3; b.lineTo(Math.cos(an) * q * 64, Math.sin(an) * q * 64); } b.lineWidth = 10; b.strokeStyle = a % 2 ? tr.hell : tr.tief; b.stroke(); } b.fillStyle = "#fff"; b.beginPath(); b.arc(0, 0, 13, 0, TAU); b.fill(); }); });
function kesselBild(art) {
  return layer("zl-kessel-" + art, -100, -132, 100, 16, b => {
    if (art === "steht") for (const d of [-1, 1]) shape(b, q => { q.moveTo(d * 44 - 14, -28); q.lineTo(d * 44 + 14, -28); q.lineTo(d * 52 + 12, -4); q.quadraticCurveTo(d * 52 + 24, 6, d * 52, 6); q.quadraticCurveTo(d * 52 - 24, 6, d * 52 - 12, -4); q.closePath(); }, "#f0a83a", INK, 5);
    for (const d of [-1, 1]) { shape(b, ell(d * 76, -62, 13, 16), null, INK, 14); shape(b, ell(d * 76, -62, 13, 16), null, "#f0a83a", 6); }
    const p = q => { q.moveTo(-62, -96); q.bezierCurveTo(-94, -70, -84, -8, -34, -6); q.lineTo(34, -6); q.bezierCurveTo(84, -8, 94, -70, 62, -96); q.closePath(); };
    shape(b, p, linX(b, -80, 80, [[0, "#4c78c2"], [0.3, "#86b6f2"], [0.62, "#5583cc"], [1, "#35549c"]]), INK, 6); inside(b, p, () => { b.strokeStyle = "rgba(206,234,255,.75)"; b.lineWidth = 13; b.beginPath(); p(b); b.stroke(); }); shape(b, p, null, INK, 6);   // helle Kante: dunkle Köpfe heben sich davor ab
    inside(b, p, () => { b.fillStyle = "rgba(255,255,255,.55)"; b.beginPath(); b.ellipse(-62, -56, 6, 19, 0.2, 0, TAU); b.fill(); b.fillStyle = "rgba(10,18,48,.32)"; b.fillRect(-90, -84, 180, 8); });
    shape(b, ell(0, -98, 74, 23), "#f8bd4c", INK, 6); b.fillStyle = "rgba(255,255,255,.6)"; b.beginPath(); b.ellipse(-44, -83, 14, 3, 0.25, 0, TAU); b.fill();
  });
}
function kessel(c, o, x, yo, t) {
  const g = Z.g, k = trank(t), tr = k.jetzt, e = t - o.hitT, r = t - o.rausT, still = Z.calm, f = q => (q >= 0 && q < 1.2 && !still ? Math.sin(q * 20) * Math.exp(-q * 4) : 0), haengt = o.art === "haengt", lauft = o.art === "laeuft", dieser = Z.sprung > 0 && t - Z.sprung < 0.42 && Z.nach === o;
  const w = f(e) + f(r) * 1.3 + f(t - o.kopfT) * 0.6 + f(k.ph) + (k.warn && !still ? hickser(k) * Math.sin(k.wt * 26) * 0.55 : 0) + (dieser && !still ? Math.sin(t * 40) * 0.25 : 0), jub = g < 2.8 && !still ? 1 - g / 2.8 : 0, tanz = haengt ? 0 : Math.abs(Math.sin(g * 7 + (o.d > 0 ? 1.5 : 0))) * 24 * jub, L = lauft ? lauf(t) : null, schritt = L && !still ? L.gang * Math.sin(L.p * TAU * 4) : 0;
  const neig = (k.warn && !still ? Math.sin(k.wt * 15) * hickser(k) * 0.05 : 0) + Math.sin(g * 7) * 0.1 * jub + schritt * 0.07 + (haengt && !still ? Math.sin(t * 1.1 + o.d) * 0.018 + f(t - o.kopfT) * 0.06 : 0), hub = Math.abs(schritt) * 7, ry = haengt ? yo : yo - tanz - hub;
  c.fillStyle = `rgba(70,6,56,${haengt ? 0.28 : 0.5})`; c.beginPath(); c.ellipse(x, G + 4, haengt ? 66 : 88, 12, 0, 0, TAU); c.fill();
  if (!Z.lite) { c.save(); c.translate(x, ry + 2); if (!still) c.transform(1, 0, Math.sin(t * 1.4 + o.d) * 0.09, 1, 0, 0); c.globalAlpha = 0.9 * (k.ph < 0.4 ? k.ph / 0.4 : 1); blit(c, saeule(tr)); c.restore(); }
  if (haengt) kette(c, x, yo, neig);
  if (lauft) for (const d of [-1, 1]) { const h = Math.max(0, schritt * d) * 22, l = layer("zl-schuh", -34, -40, 50, 10, b => { shape(b, q => { q.moveTo(-18, -34); q.lineTo(16, -34); q.lineTo(16, -20); q.quadraticCurveTo(34, -18, 38, -30); q.quadraticCurveTo(52, -10, 34, 2); q.lineTo(-20, 2); q.closePath(); }, "#5a74f0", INK, 5); b.fillStyle = "#ffcf3a"; b.fillRect(-15, -31, 28, 7); }); c.save(); c.translate(x + d * 34, G - tanz - h); c.scale(L.ziel > o.x * o.d - M * o.d ? o.d : -o.d, 1); blit(c, l); c.restore(); }
  c.save(); c.translate(x, haengt ? yo : ry + KH); if (haengt) { c.rotate(neig); c.translate(0, KH); } else c.rotate(neig); c.scale(1 + w * 0.08, 1 - w * 0.1); if (lauft) { c.translate(0, -14); c.scale(1, 0.75); } else c.scale(1, 0.89);
  blit(c, kesselBild(haengt ? "haengt" : lauft ? "laeuft" : "steht"));
  // Öffnung: leuchtender Strudel. Vor dem Wechsel färbt jeder Hickser einen breiteren Rand um, beim Wechsel schließt sich der Rest
  const alt = k.warn ? 1 - 0.24 * [0, 1, 2].reduce((n, i) => n + smooth((k.wt - i * HICKS) / 0.3), 0) : k.ph < 0.3 ? 0.28 * (1 - k.ph / 0.3) : 0;
  shape(c, ell(0, -100, 61, 16.5), k.warn ? k.dann.col : tr.col, INK, 5);
  const wirbel = (a, q) => { c.save(); c.translate(0, -100); c.scale(0.98 * q, 0.265 * q); if (!still) c.rotate(t * (dieser ? 9 : 3)); blit(c, strudel(a)); c.restore(); };
  if (k.warn) { wirbel(k.dann, 1); c.fillStyle = INK; c.beginPath(); c.ellipse(0, -100, 61 * alt + 3, 16.5 * alt + 2, 0, 0, TAU); if (alt < 0.97) c.fill(); wirbel(tr, alt); } else { wirbel(tr, 1); if (alt > 0.02) wirbel(k.dann, alt); }
  // Schaum hinten am Rand; kurz nach dem Austritt schließt er die Öffnung (Kesselsperre)
  const s0 = schaum(tr), wipp = still ? 0 : Math.sin(t * 4 + o.d) * 2; const tief = clamp(1 - (t - (o.stehtT ?? -9)) / 0.25, 0, 1); c.save(); c.translate(0, -106 + wipp + tief * 8); c.scale(1 + tief * 0.1, 1 - tief * 0.45); blit(c, s0); c.restore(); if (r >= 0 && r < 0.9) { c.globalAlpha = clamp((0.9 - r) / 0.2, 0, 1); stempel(c, s0, 0, -98, 0.72); stempel(c, s0, 0, -106, 0.4); c.globalAlpha = 1; }
  // Schild: das, was jetzt gilt. Vor dem Wechsel leert es sich, das neue fällt aus der Wolke hinein
  c.save(); c.translate(0, -46); c.scale(1, lauft ? 1.2 : 1.1); const ab = k.ph < 0.22 ? 1 - (k.ph / 0.22) ** 2 : 0, voll = 1 - smooth((k.wt - 0.05) / 0.6);
  if (k.warn || ab) stempel(c, schild(), 0, 0); if (voll > 0.02) stempel(c, schild(tr), haengt ? o.d * 118 * ab : 0, still ? 0 : (haengt ? 96 : -140) * ab, k.warn ? voll : 1); c.restore();
  c.restore();
  if (!Z.lite) aufstieg(c, x, ry, t, k, o.d);
  if (k.warn || k.ph < 0.25) vorschau(c, haengt ? x + o.d * 128 : x, haengt ? yo + 110 : yo, t, k); if (!k.warn && k.ph < 0.45) platsch(c, x, ry, k.ph / 0.45, tr);
  for (const [q, hoch, breit] of [[e, 70, 1], [r, 160, 1.5], [g < 2.6 ? (g * 0.9 + (o.d > 0 ? 0.35 : 0)) % 0.8 : 9, 230, 1.3]]) if (q >= 0 && q < 0.8) fontaene(c, x, ry, q / 0.8, tr, hoch, breit);
}
function kette(c, x, y, neig) {
  c.save(); c.translate(x, y); c.rotate(neig); blit(c, layer("zl-kette", -90, -640, 90, 50, b => {
    for (const d of [-1, 1]) { b.strokeStyle = INK; b.lineWidth = 15; b.beginPath(); b.moveTo(d * 74, 24); b.quadraticCurveTo(d * 78, -90, 0, -128); b.stroke(); b.strokeStyle = "#f0a83a"; b.lineWidth = 6; b.stroke(); }
    for (let y1 = -150, i = 0; y1 > -640; y1 -= 30, i++) { const p = i % 2 ? box(-4, y1 - 18, 8, 38, 4) : ell(0, y1, 11, 18); shape(b, p, i % 2 ? "#ffcf6a" : null, INK, i % 2 ? 4 : 12); if (!(i % 2)) shape(b, p, null, "#f0a83a", 5); }
    shape(b, ell(0, -132, 13), "#ffcf6a", INK, 5);
  })); c.restore();
}
/** Die Wirkung in einem Blick: Über Gold steigen Bälle auf und wachsen, über Türkis schrumpfen sie. Vor dem Wechsel bleiben
 *  sie aus, um den echten Ball herum bleibt es frei */
function aufstieg(c, x, y, t, k, d) {
  const an = k.warn ? 1 - smooth(k.wt / 0.5) : smooth((k.ph - 0.3) / 0.5); if (an <= 0) return;
  const b = Z.b, l = trankball(k.jetzt), n = 3; for (let i = 0; i < n; i++) {
    const q = (t * 0.2 + i / n + (d > 0 ? 0.12 : 0)) % 1, gr = k.gross ? 0.3 + 0.85 * q : 1.02 - 0.8 * q, X = x + Math.sin(q * 5 + i * 2) * 9, Y = y - 24 - (k.gross ? q ** 1.25 : q ** 0.8) * 205;
    const frei = b ? clamp((Math.hypot(b.x - X, b.y - Y) - b.r - 34 * gr - 8) / 40, 0, 1) : 1; c.globalAlpha = 0.94 * an * frei * Math.min(1, q * 9, (1 - q) * 6); stempel(c, l, X, Y, gr); } c.globalAlpha = 1;
}
/** Ankündigung: Der erste Hickser pufft eine leere Dampfwolke hoch, dann trägt sie wackelnd das Schild des nächsten Tranks */
const wolke = tr => layer("zl-wolke" + tr.id, -112, -78, 112, 78, b => { const p = [[-62, 6, 38], [62, 6, 38], [-30, -22, 42], [32, -22, 40], [0, 18, 44]]; for (const [x, y, q] of p) shape(b, ell(x, y, q), INK, INK, 11); b.fillStyle = "#fbf3ff"; b.beginPath(); for (const [x, y, q] of p) { b.moveTo(x + q, y); b.arc(x, y, q, 0, TAU); } b.fill(); b.fillStyle = "#dccbf2"; b.beginPath(); b.ellipse(0, 50, 46, 7, 0, 0, TAU); b.fill(); });
function vorschau(c, x, y, t, k) {
  const weg = k.warn ? 0 : k.ph / 0.25, tr = k.warn ? k.dann : k.jetzt; let q = 1; if (k.warn) { q = 0; for (let i = 0; i < 3; i++) q += (Z.calm ? smooth : feder)((k.wt - i * HICKS) / 0.24) / 3; } if (q < 0.03) return;
  c.save(); c.globalAlpha = 1 - weg; c.translate(x, y - 116 - (Z.calm ? 0 : Math.sin(t * 3) * 3)); if (!Z.calm) c.rotate(Math.sin(t * 14) * (0.03 + 0.09 * hickser(k))); const gr = (0.5 + 0.42 * q) * (1 + weg * 0.3); c.scale(gr, gr); blit(c, wolke(tr));
  const da = (Z.calm ? smooth : feder)((k.wt - HICKS * 0.8) / 0.3); if (k.warn && da > 0.02) stempel(c, schild(tr), 0, -3, 1.12 * da); c.restore();
}
function platsch(c, x, y, q, tr) {
  c.globalAlpha = 1 - q; c.lineWidth = 14 * (1 - q) + 2; c.strokeStyle = tr.hell; c.beginPath(); c.ellipse(x, y, 66 + q * 80, 20 + q * 24, 0, 0, TAU); c.stroke();
  for (let i = 0; i < 9; i++) { const a = -Math.PI * (i + 0.5) / 9; stempel(c, blase(tr), x + Math.cos(a) * (40 + q * 100), y - 8 + Math.sin(a) * (0.2 + q) * 120 + q * q * 70, tr.id === "g" ? 0.5 : 0.24); } c.globalAlpha = 1;
}
function fontaene(c, x, y, q, tr, hoch, breit) {
  c.globalAlpha = 1 - q * q; const l = blase(tr); for (let i = 0; i < 9; i++) { const a = (i - 4) / 4; stempel(c, l, x + a * (22 + q * 74 * breit), y - 6 - Math.sin(Math.min(1, q * 1.1 + 0.1) * Math.PI) * hoch * (1 - a * a * 0.5), (tr.id === "g" ? 0.52 : 0.3) * (1 - q * 0.4) * (1 + (i % 3) * 0.2)); } c.globalAlpha = 1;
}
