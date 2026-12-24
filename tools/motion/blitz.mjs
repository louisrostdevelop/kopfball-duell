// Blitze zählen (ohne Browser): eine Bildfolge aus verkleinerten Bildern, je Feld die Gegenbewegungen der Helligkeit.
// blitze: nach WCAG 2.3.1. Ein Blitz ist ein Wechsel hin und zurück um mindestens 10 % der größten Helligkeit, das dunklere
// Bild unter 0,8 (oder dasselbe mit sattem Rot), gleichzeitig auf einem Viertel eines Ausschnitts von 10 Grad (ein Drittel
// der Bildbreite und -höhe). Zieht nur ein Muster vorbei, werden gleich viele Felder heller wie dunkler: kein Blitz.
// flimmern: strenger, Anteil der Felder, die für sich öfter als 3-mal je Sekunde wechseln, egal ob im selben Takt.
export const HZ = 3;
const HUB = 0.1, DUNKEL = 0.8, ROT = 20, TAKT = 6;   // TAKT: so viele Bilder gelten als gleichzeitig (0,1 s)
const lin = Array.from({ length: 256 }, (_, v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });

/** Gegenbewegungen einer Reihe als [Bild, Richtung]: jeder Hub von mindestens hub nach dem letzten Hoch- oder Tiefpunkt */
export function wechsel(werte, hub, dunkel = Infinity) {
  const out = []; let tief = werte[0], hoch = werte[0], dir = 0;
  werte.forEach((v, k) => {
    tief = Math.min(tief, v); hoch = Math.max(hoch, v);
    if (dir <= 0 && v - tief >= hub && tief < dunkel) { out.push([k, 1]); dir = 1; hoch = v; } else if (dir >= 0 && hoch - v >= hub && v < dunkel) { out.push([k, -1]); dir = -1; tief = v; }
    if (dir > 0) tief = v; else if (dir < 0) hoch = v;
  });
  return out;
}
/** Höchste Zahl ganzer Blitze (zwei Gegenbewegungen) in einer Sekunde; l: Bildnummern in Reihenfolge */
const jeSekunde = (l, fps) => l.reduce((m, k, i) => Math.max(m, l.filter((q, j) => j >= i && q < k + fps).length), 0) >> 1;

/** Blitze in einem Ausschnitt: nur, wenn deutlich mehr Felder in dieselbe Richtung gehen als zurück */
function ausschnitt(netto, zeit, breite, x0, y0, w, h, fps) {
  const n = new Float64Array(zeit); let dir = 0; const l = [];
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { const r = netto[y * breite + x]; for (const [k, d] of r) n[k] += d; }
  for (let k = 0, s = 0; k < zeit; k++) { s += n[k] - (k >= TAKT ? n[k - TAKT] : 0); const d = Math.abs(s) >= w * h * 0.25 ? Math.sign(s) : 0; if (d && d !== dir) { l.push(k); dir = d; } }
  return jeSekunde(l, fps);
}

/** bilder: Liste von RGBA-Feldern gleicher Größe (breite Felder je Zeile), fps: Bilder je Sekunde */
export function auswerten(bilder, breite, fps = 60) {
  const n = bilder[0].length / 4, zeit = bilder.length, hoehe = n / breite, hell = [], rot = [];
  for (let f = 0; f < n; f++) {
    const a = new Float32Array(zeit), b = new Float32Array(zeit);
    bilder.forEach((p, k) => { const r = lin[p[f * 4]], g = lin[p[f * 4 + 1]], bl = lin[p[f * 4 + 2]], sum = r + g + bl; a[k] = 0.2126 * r + 0.7152 * g + 0.0722 * bl; b[k] = sum > 0.02 && r / sum >= 0.8 ? Math.max(0, r - g - bl) * 320 : 0; });
    hell.push(a); rot.push(b);
  }
  const wh = hell.map(r => wechsel(r, HUB, DUNKEL)), wr = rot.map(r => wechsel(r, ROT));
  const w = Math.round(breite / 3), h = Math.round(hoehe / 3); let blitze = 0;
  for (const l of [wh, wr]) for (let y = 0; y + h <= hoehe; y += h >> 1) for (let x = 0; x + w <= breite; x += w >> 1) blitze = Math.max(blitze, ausschnitt(l, zeit, breite, x, y, w, h, fps));
  let flimmern = 0, sprung = 0, bewegung = 0;
  for (let f = 0; f < n; f++) flimmern += Math.max(jeSekunde(wh[f].map(q => q[0]), fps), jeSekunde(wr[f].map(q => q[0]), fps)) > HZ;
  for (let k = 1; k < zeit; k++) { let m = 0; for (let f = 0; f < n; f++) { const d = Math.abs(hell[f][k] - hell[f][k - 1]); bewegung += d; m += d >= HUB; } sprung = Math.max(sprung, m / n); }
  return { blitze, flimmern: flimmern / n, sprung, bewegung: bewegung / n / (zeit / fps) };
}
