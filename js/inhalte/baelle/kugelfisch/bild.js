// Kugelfisch von vorn: beim Treffer (und ab und zu von selbst, halb so stark) bläst er sich auf, die Stacheln fahren aus; dann wippt er nach und eine Luftblase entwischt
import { INK, TAU, ballBlick, ballPunkte, ballPupille, ballSchattierung, circ, clamp, ell, gedreht, hash, mitDeckkraft, shape, strich, trefferFeder, trefferFlug, trefferStoss } from "../../zeichnen.js";

const STACHELN = 9, STACHEL = "#ff9226", TUERKIS = "#16c4c4", STRAHLEN = "#b6fff2";
// Aufpusten: hit = Sekunden seit dem Beginn, stark = wie prall. Nach dem Treffer, sonst alle 3 s von selbst (blendet weich ein)
const pusten = s => (s.hit < 1.2 ? { hit: s.hit, stark: 1 } : { hit: s.t % 3 - 0.6, stark: 0.6 * clamp((s.hit - 1.2) * 4, 0, 1) });
// Luft im Bauch: 0 = Ruhe, 1 = prall, beim Nachwippen kurz darunter
const luft = s => { const p = pusten(s); return p.stark * (trefferStoss(p) - 0.35 * trefferFeder({ hit: p.hit - 0.45 }, 20, 6)); };
const koerper = s => 0.86 + 0.14 * luft(s);

// ---------- Umriss (alle Teile laufen im Uhrzeigersinn, damit sie zu einer Fläche verschmelzen) ----------
// Breite Stacheln, rollen mit; in Ruhe liegen die Spitzen etwas schräg, prall stehen sie gerade ab
function kranz(c, r, s) {
  const k = luft(s), R = koerper(s), d = TAU / STACHELN, spitze = R + 0.23 + 0.13 * k, lage = 0.1 * (1 - k);
  const P = (w, z) => [Math.cos(w) * z * r, Math.sin(w) * z * r];
  for (let i = 0; i < STACHELN; i++) {
    const m = s.a + i * d;
    if (i) c.lineTo(...P(m - d * 0.38, R)); else c.moveTo(...P(m - d * 0.38, R));
    c.lineTo(...P(m + lage, spitze)); c.lineTo(...P(m + d * 0.38, R));
  }
  c.closePath();
}
// Fächerflosse, Wurzel im Ursprung, zeigt nach +x, vorn drei runde Lappen
function faecher(c, z) {
  c.moveTo(0, -z * 0.3); c.quadraticCurveTo(z * 0.45, -z * 0.8, z * 0.86, -z * 0.66);
  c.quadraticCurveTo(z * 1.06, -z * 0.42, z * 0.9, -z * 0.22);
  c.quadraticCurveTo(z * 1.16, 0, z * 0.9, z * 0.22); c.quadraticCurveTo(z * 1.06, z * 0.42, z * 0.86, z * 0.66);
  c.quadraticCurveTo(z * 0.45, z * 0.8, 0, z * 0.3); c.closePath();
}
// Seitenflossen paddeln, beim Treffer spreizen sie sich nach oben
function seitenflossen(c, r, s, fn) {
  const w = 0.12 + Math.sin(s.t * 7) * 0.38 - luft(s) * 0.5, x = koerper(s) * r * 0.84;
  gedreht(c, x, r * 0.2, w, fn); gedreht(c, -x, r * 0.2, Math.PI - w, fn);
}
// Rückenflosse: schmales Segel mit drei Lappen, weht leicht; der Körper verdeckt ihre Wurzel
const segel = s => [Math.sin(s.t * 3) * 0.05, -koerper(s) - 0.06 * luft(s)];   // Ausschlag der Spitze, Höhe der Wurzel
function rueckenflosse(c, r, s) {
  const [weht, y] = segel(s), bogen = (a, b, u, v) => c.quadraticCurveTo((a + weht) * r, (y - b) * r, (u + weht) * r, (y - v) * r);
  c.moveTo(-0.32 * r, (y + 0.32) * r); bogen(-0.5, 0, -0.4, 0.13); bogen(-0.28, 0.3, -0.14, 0.19); bogen(0, 0.38, 0.14, 0.19); bogen(0.28, 0.3, 0.4, 0.13);
  c.quadraticCurveTo((0.5 + weht) * r, y * r, 0.32 * r, (y + 0.32) * r); c.closePath();
}

// ---------- Gesicht ----------
function gesicht(c, r, s) {
  const k = luft(s), [lx, ly] = ballBlick(s), z = r * (0.28 + 0.1 * k), q = z * (0.62 - 0.24 * k);
  c.save(); c.translate(lx * r * 0.05, ly * r * 0.04);
  for (const d of [-1, 1]) {
    const x = d * r * (0.34 + 0.05 * k), y = -r * 0.16;
    shape(c, ell(d * r * (0.62 + 0.06 * k), r * 0.3, r * (0.14 + 0.08 * k), r * (0.09 + 0.08 * k)), "#ff8a9c", null);
    shape(c, ell(x, y, z), "#fff", INK, r * 0.065); ballPupille(c, x + lx * (z - q) * 0.7, y + ly * (z - q) * 0.7, q, true);
  }
  // Kussmund, wird beim Treffer zum O
  shape(c, ell(0, r * 0.38, r * (0.17 + 0.04 * k), r * (0.12 + 0.12 * k)), "#ff5f8a", INK, r * 0.055);
  shape(c, ell(0, r * 0.38, r * (0.075 + 0.02 * k), r * (0.03 + 0.12 * k)), INK, null);
  c.restore();
}
function blase(c, x, y, z, kontur) {
  shape(c, ell(x, y, z), "#6fd0ff", "#12337a", Math.min(kontur, z * 0.4));
  c.beginPath(); c.arc(x, y, z * 0.62, 0.2, 1.5); c.lineCap = "round"; strich(c, z * 0.22, "#d8f5ff");
  shape(c, ell(x - z * 0.32, y - z * 0.34, z * 0.27), "#fff", null);
}

export default {
  shade: false,
  path(c, r, s) { kranz(c, r, s); seitenflossen(c, r, s, () => faecher(c, r * 0.4)); rueckenflosse(c, r, s); },
  under(c, r, s) {
    trefferFlug(s, (u, weg, gr) => mitDeckkraft(c, (1 - u) * 2.5, () => {
      for (let i = 0; i < 6; i++) {
        const w = -TAU / 4 + (i - 2.5) * 0.5, d = r * (1.3 + (0.26 + 0.15 * hash(i * 7)) * weg);
        blase(c, Math.cos(w) * d, Math.sin(w) * d, r * (0.08 + 0.08 * hash(i * 3 + 1)) * gr, r * 0.06);
      }
    }), 0.48);
  },
  draw(c, r, s) {
    const R = koerper(s) * r, z = r * 0.4; c.lineJoin = c.lineCap = "round";
    shape(c, p => kranz(p, r, s), STACHEL, INK, r * 0.085);
    shape(c, p => rueckenflosse(p, r, s), TUERKIS, INK, r * 0.085);
    const [weht, y] = segel(s); c.beginPath();
    for (const x of [-0.26, 0, 0.26]) { c.moveTo(x * 0.85 * r, (y + 0.08) * r); c.lineTo((x + weht) * r, (y - 0.15) * r); }
    strich(c, r * 0.055, STRAHLEN);
    seitenflossen(c, r, s, () => {
      shape(c, p => faecher(p, z), TUERKIS, INK, r * 0.085);
      c.beginPath(); for (const d of [-0.36, 0, 0.36]) { c.moveTo(z * 0.45, d * z * 0.7); c.lineTo(z * 0.76, d * z * 1.1); } strich(c, r * 0.055, STRAHLEN);
    });
    // Rücken satt, Bauch hell; Flecken rollen mit
    c.save(); circ(c, 0, 0, R * 0.97); c.clip(); c.fillStyle = "#ffb514"; c.fillRect(-R, -R, 2 * R, 2 * R);
    for (let i = 0; i < 7; i++) {
      const w = s.a + i * TAU / 7, q = R * (i % 2 ? 0.12 : 0.18); shape(c, ell(Math.cos(w) * R * 0.76, Math.sin(w) * R * 0.76, q, q * 1.15, w), "#d9560b", null);
    }
    shape(c, ell(0, R * 0.74, R * 0.84, R * 0.72), "#fff6dc", null); ballSchattierung(c, R, "rgba(120,30,0,.32)");
    c.restore(); shape(c, ell(-R * 0.5, -R * 0.66, R * 0.18, R * 0.08, -0.65), "#fff", null);
    gesicht(c, R, s);
  },
  // Nach dem Aufpusten entwischt dem Mund eine Luftblase
  over(c, r, s) {
    trefferFlug({ hit: pusten(s).hit - 0.35 }, (u, weg, gr) => blase(c, (0.2 + weg) * r, (0.45 + 0.9 * u * (0.35 - u)) * r, r * 0.19 * gr, r * 0.06), 0.8);
  },
  // Luftblasen steigen auf, große und kleine im Wechsel
  trail(c, pts, r) {
    ballPunkte(pts, 2, (p, u) => mitDeckkraft(c, p.k * Math.min(1, (1 - u) * 3), () => {
      const z = p.id % 6 ? 0.13 + 0.1 * hash(p.id * 5) : 0.34, x = p.x + ((hash(p.id) - 0.5) * 1.3 + Math.sin(u * 7 + p.id) * 0.12) * r;
      blase(c, x, p.y + ((hash(p.id * 3) - 0.5) * 1.1 - u * 0.8) * r, z * r * (0.8 + 0.4 * u), r * 0.075);
    }));
  },
};
