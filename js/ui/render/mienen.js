// Mienen als stetige Werte: weich mischbar, für jeden Kopf überschreibbar. Reine Zahlen, gezeichnet wird in gesicht.js.
//   oben/lidT  Oberlid (0 offen, 1 zu) und seine Schräge (+ grimmig, − traurig)     auge/pup  Größe von Auge und Pupille
//   bh/bt/ba   Brauen: Höhe, Neigung (+ grimmig, − besorgt), vordere Braue extra hoch
//   hoch       das ganze Gesicht rückt nach oben, damit der Mund Platz hat
//   s/o/w/z    Mund: Bogen (+ lächelt), Öffnung, Breite, Zähne     schief/v/zunge  Grinsen, Wellenmund, Zunge
//   bogen/kneif/wirbel  Augen als Freudenbogen, zugekniffen, benommen
//   tropfen/traene/striche/atem  Comic-Zeichen, je Miene höchstens eines
export const RUHE = { oben: 0.06, lidT: 0, auge: 1, pup: 1, bh: 0, bt: 0.08, ba: 0, hoch: 0, s: 0.5, o: 0, w: 1, z: 0, schief: 0, v: 0, zunge: 0, bogen: 0, kneif: 0, wirbel: 0, tropfen: 0, traene: 0, striche: 0, atem: 0 };
export const MIENEN = {
  gespannt: { oben: 0, auge: 1.07, pup: 1.14, bh: 0.6, bt: -0.1, s: 0.75, o: 0.34, w: 0.95 },
  angst: { oben: 0, auge: 1.1, pup: 0.55, bh: 0.5, bt: -0.95, s: -0.25, w: 1.25, v: 1, tropfen: 1 },
  jubel: { bogen: 1, hoch: 1, bh: 0.7, bt: -0.12, s: 0.95, o: 1, w: 1.5 },
  traurig: { oben: 0.34, lidT: -0.8, bh: 0.2, bt: -1.15, s: -1, w: 0.95, traene: 1 },
  pfosten: { oben: 0, auge: 1.02, pup: 0.6, hoch: 1.2, bh: 0.55, bt: -0.95, s: -1.1, o: 1.15, w: 0.95 },
  erleichtert: { oben: 1, bh: 0.75, bt: -0.55, s: 0.95, o: 0.3, w: 1.2, atem: 1 },
  kampf: { oben: 0.2, lidT: 0.9, pup: 0.86, bh: -0.45, bt: 1.15, s: 0.4, o: 0.62, w: 1.5, z: 1 },
  schreck: { oben: 0, auge: 1.14, pup: 0.42, hoch: 0.8, bh: 0.8, bt: -0.25, s: -0.1, o: 1, w: 0.72, striche: 1 },
  anstrengung: { kneif: 1, bh: -0.45, bt: 1, s: -0.2, o: 0.52, w: 1.3, z: 1 },
  benommen: { oben: 0, wirbel: 1, bh: 0.35, bt: -0.55, s: 0.1, w: 1.15, v: 1.15, zunge: 1 },
};
/** Einfache Stimmungen der Menüs und des Spielstands */
const EINFACH = { happy: "jubel", sad: "traurig", angry: "kampf" };
export const mieneZu = mood => EINFACH[mood] || (MIENEN[mood] ? mood : "");

const ZIELE = new WeakMap(), KEINE = {};
function ziel(eigene, name) {
  let z = ZIELE.get(eigene); if (!z) ZIELE.set(eigene, z = {});
  return (z[name] ||= { ...RUHE, ...MIENEN[name], ...eigene[name] });
}
/**
 * Werte eines Gesichts. o.mimik (mimik.js): { teile: [[Miene, Stärke], …] von unwichtig nach wichtig, lid }; ohne: o.mood, o.effort, o.blink.
 * eigene: Mienen des Kopfes { ruhe: {…}, jubel: {…}, … , regung: { angst: 0.4 } } (regung dämpft einzelne Mienen)
 * auf: wie weit der Blick nach oben geht (0..1); das Oberlid geht mit, damit die Pupille frei bleibt
 */
export function werte(o = {}, eigene = KEINE, auf = 0) {
  const M = { ...ziel(eigene, "ruhe") }, name = mieneZu(o.mood) || (o.effort ? "anstrengung" : "");
  for (const [n, k0] of o.mimik ? o.mimik.teile : name ? [[name, 1]] : []) {
    const z = ziel(eigene, n), k = k0 * (eigene.regung?.[n] ?? 1);
    if (k > 0.002) for (const q in z) M[q] += (z[q] - M[q]) * k;
  }
  const offen = Math.max(0, 1 - 2 * M.oben) * Math.max(0, auf); M.oben *= 1 - offen; M.lidT *= 1 - 0.5 * offen;
  const lid = o.mimik ? o.mimik.lid : o.lid ?? (o.blink ? 1 : 0);
  // Freudenbogen und zugekniffen: erst fällt das Lid, dann wechselt die Form
  M.oben = Math.min(1, Math.max(0, Math.max(M.oben, M.bogen * 1.9, M.kneif * 1.9) * (1 - lid) + lid));
  for (const q of ["o", "z", "pup", "zunge"]) M[q] = Math.max(0, M[q]);
  return M;
}
/** Für Köpfe mit eigenem Mund: Miene als "" | happy | sad | angry */
export function grob(o = {}) {
  if (!o.mimik) return ["happy", "sad", "angry"].includes(o.mood) ? o.mood : grobName(mieneZu(o.mood)) || (o.effort ? "angry" : "");
  let n = ""; for (const [m, k] of o.mimik.teile) if (k > 0.5) n = grobName(m);
  return n;
}
const grobName = m => ({ jubel: "happy", erleichtert: "happy", kampf: "angry", anstrengung: "angry", traurig: "sad", pfosten: "sad", angst: "sad", schreck: "sad", benommen: "sad" })[m] || "";
