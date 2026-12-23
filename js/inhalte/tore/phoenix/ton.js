// Aufflammen und Phönixschrei über schweren Flügelschlägen; die Feder klingelt herab und verpufft, in die Stille piepst das
// Küken; mit Schrei und Fauchen geht es davon, das Küken piepst hinterher (Zeiten wie im Bild)
export default {
  laut: -2.3,
  spiel({ osc, noise }) {
    const schrei = (wann, dauer, vol) => {
      for (const [art, f, v] of [["triangle", 1, 1], ["sawtooth", 1.01, 0.3], ["sine", 1.5, 0.45]]) {
        osc(art, 620 * f, 1480 * f, dauer * 0.35, vol * v, wann);
        osc(art, 1480 * f, 880 * f, dauer, vol * v, wann + dauer * 0.3);
      }
    };
    const schlag = (wann, vol) => { noise(0.24, vol, "lowpass", 900, 0.7, wann, 140); osc("sine", 120, 42, 0.22, vol * 1.3, wann); };
    const piep = (wann, f, vol) => { osc("sine", f, f * 1.55, 0.06, vol, wann); osc("triangle", f * 1.55, f * 1.2, 0.05, vol * 0.7, wann + 0.05); };

    noise(0.45, 0.32, "bandpass", 240, 0.7, 0, 1700);
    schrei(0.1, 0.36, 0.15);
    schlag(0.3, 0.3); schlag(0.68, 0.22);
    [1319, 1175, 988, 784].forEach((f, i) => { osc("sine", f, f * 0.98, 0.2, 0.09, 0.44 + i * 0.09); osc("sine", f * 2, f * 1.96, 0.1, 0.03, 0.44 + i * 0.09); });
    noise(0.2, 0.3, "bandpass", 900, 1, 0.9, 240);
    piep(1.02, 1900, 0.2); piep(1.13, 2200, 0.22);
    schlag(1.2, 0.3); schrei(1.19, 0.2, 0.12); noise(0.36, 0.3, "bandpass", 380, 0.8, 1.2, 2600);
    piep(1.32, 2000, 0.13); piep(1.41, 2500, 0.08);
  },
};
