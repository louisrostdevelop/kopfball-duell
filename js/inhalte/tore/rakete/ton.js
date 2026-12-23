// Countdown aus drei Pieptönen, Raketenstart, das Seil schnappt wie eine Feder, der Gegner juchzt im Takt des Kippelns, der
// zweite Schub reißt alles fort (Zeiten wie im Bild)
export default {
  laut: -9.9,
  spiel({ osc, noise }) {
    // Rampe klappt heraus, jede Lampe piept, die grüne höher und länger; die Düse gluckst vor
    noise(0.12, 0.35, "lowpass", 300, 1, 0, 900);
    for (const [wann, f, dauer] of [[0.08, 660, 0.06], [0.19, 660, 0.06], [0.3, 1320, 0.1]]) { osc("square", f, f, dauer, 0.12, wann); osc("sine", f, f, dauer, 0.16, wann); }
    noise(0.2, 0.2, "bandpass", 500, 2, 0.18, 1300);
    // Zündung: Bauch, Fauchen und ein aufsteigendes Triebwerk
    osc("sine", 120, 34, 0.4, 0.8, 0.38); noise(0.9, 0.5, "lowpass", 220, 1, 0.38, 1700); osc("sawtooth", 48, 190, 0.84, 0.18, 0.38);
    // Seil spannt sich und schnappt: drei fallende Federtöne
    osc("triangle", 160, 760, 0.13, 0.24, 0.53);
    for (let k = 0; k < 3; k++) osc("triangle", 430 - 90 * k, 210 - 50 * k, 0.07, 0.4 - 0.1 * k, 0.66 + 0.06 * k);
    // „Huiuiui“: die Stimme steigt und fällt mit dem Kippeln auf dem Ball
    for (const [wann, von, bis, dauer] of [[0.68, 520, 1250, 0.14], [0.82, 1250, 760, 0.14], [0.96, 760, 1180, 0.1], [1.06, 1180, 700, 0.12]]) osc("sine", von, bis, dauer, 0.24, wann);
    // Feder zurück, letzter Schub, die Stimme verschwindet in der Höhe
    osc("triangle", 340, 130, 0.1, 0.3, 1.14);
    osc("sine", 150, 40, 0.3, 0.7, 1.24); noise(0.32, 0.5, "bandpass", 700, 1, 1.24, 4200); osc("sine", 700, 1700, 0.24, 0.22, 1.25);
    // der Ball hüpft allein weiter, beide Spieler ploppen aus den Wolken
    osc("sine", 240, 90, 0.08, 0.3, 1.34); osc("sine", 320, 860, 0.07, 0.24, 1.43); osc("sine", 380, 980, 0.07, 0.24, 1.48);
  },
};
