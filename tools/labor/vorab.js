// Vor allen Modulen: Testfassung (alle Inhalte) und die Einstellungen aus der Adresse.
//   ?ruhig=1  wie „Weniger Bewegung“ im Gerät, ?fest=1  fester Zufall und stehende Uhr (gleiche Bilder bei jedem Lauf)
globalThis.HEADSTARS_INHALTE = "alle";
const labQ = new URLSearchParams(location.search);
if (labQ.get("ruhig") === "1") {
  const echt = window.matchMedia.bind(window);
  window.matchMedia = q => (/prefers-reduced-motion/.test(q) ? { matches: /reduce/.test(q), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} } : echt(q));
}
if (labQ.get("fest") === "1") {
  let a = 1; window.labSaat = n => { a = n >>> 0; }; window.labUhr = 0;
  Math.random = () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  window.labEcht = performance.now.bind(performance); performance.now = () => window.labUhr;
}
