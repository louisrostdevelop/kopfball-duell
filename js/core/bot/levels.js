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
export const levelOf = n => LEVELS[Math.max(0, Math.min(LEVELS.length - 1, n | 0))];
