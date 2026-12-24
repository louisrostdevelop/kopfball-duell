// Bot-Stufen: wie gut er sieht, wie klug er wählt, wie sauber er ausführt (eingestellt mit tools/botlab/duel.mjs: jede Stufe
// schlägt die darunter in rund 70 % der Spiele)
// react: Reaktionszeit auf einen neuen Plan und auf Schüsse des Gegners (s), nie unter der eines sehr guten Menschen, der den
//   Schuss kommen sieht · think: Denkpause (s) · perr: Fehler beim Schätzen des Balltempos (px/s)
// tjit: Timing-Streuung von Sprung und Schwung (s) · best: Anteil, mit dem er die beste Option wählt (sonst eine der nächstbesten)
// hes: Zögern beim Schuss (Anteil, halb gewertet) · slide/sup: Neigung zu Grätsche und Super · tap: Tastendrücke je Sekunde im Eisblock
// go: so gut muss ein Treffer sein, dass er dafür die Deckung verlässt · guard: Stellung zwischen eigenem Tor (0) und Ball (1)
// wise: wartet mit dem Super auf eine freie Bahn, läuft beim Anstoß nicht in ein verlorenes Rennen
// ease: lässt nach, solange er führt (so viel langsamer und ungenauer); 0 = nie
// Locker sieht und reagiert fast wie Normal, denkt aber selten nach und wählt schlecht: das macht ihn für Menschen leicht, ohne
// dass der Abstand zu Normal zu groß wird (Reaktion und Sehfehler schwächen ihn vor allem gegen Normal)
export const LEVELS = [
  { react: 0.255, think: 0.48, perr: 56, tjit: 0.05, best: 0.42, hes: 0.3, slide: 0.15, sup: 0.3, tap: 4, go: 0.04, guard: 0.33, wise: false, ease: 2 },
  { react: 0.25, think: 0.225, perr: 66, tjit: 0.053, best: 0.74, hes: 0.13, slide: 0.25, sup: 0.6, tap: 5.5, go: 0.04, guard: 0.4, wise: false, ease: 0 },
  { react: 0.15, think: 0.14, perr: 28, tjit: 0.025, best: 0.9, hes: 0.05, slide: 0.32, sup: 0.85, tap: 7, go: 0.04, guard: 0.4, wise: false, ease: 0 },
  { react: 0.12, think: 0.08, perr: 6, tjit: 0.008, best: 1, hes: 0, slide: 0.35, sup: 1, tap: 9, go: 0.12, guard: 0.3, wise: true, ease: 0 },
];
/**
 * Gegner im geführten ersten Spiel (core/first.js), milder als Locker: bleibt hinten, schießt selten, lässt nach, sobald er führt.
 * leap: so oft springt er über einen flachen Schuss, statt ihn zu halten (der Ball geht unter ihm durch)
 */
export const FIRST = -1;
const FIRST_LEVEL = { react: 0.45, think: 1, perr: 140, tjit: 0.09, best: 0.3, hes: 1, slide: 0, sup: 0, tap: 3, go: 0.3, guard: 0.35, wise: false, ease: 3, leap: 0.8 };
/** Zwischen dem ersten Spiel und Locker: Schnelles Spiel auf Level 2 und 3 (core/first.js easeIn) */
export const SOFT = -2, SOFT2 = -3;
const SOFT_LEVEL = { react: 0.42, think: 0.95, perr: 130, tjit: 0.085, best: 0.31, hes: 0.9, slide: 0, sup: 0.05, tap: 3, go: 0.28, guard: 0.34, wise: false, ease: 4 };
const SOFT2_LEVEL = { react: 0.34, think: 0.75, perr: 100, tjit: 0.07, best: 0.34, hes: 0.65, slide: 0.05, sup: 0.1, tap: 3.5, go: 0.16, guard: 0.34, wise: false, ease: 3 };
const EASY = { [FIRST]: FIRST_LEVEL, [SOFT]: SOFT_LEVEL, [SOFT2]: SOFT2_LEVEL };
export const levelOf = n => EASY[n] || LEVELS[Math.max(0, Math.min(LEVELS.length - 1, n | 0))];
