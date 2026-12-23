// Zirkusnummer: Trommelwirbel und Lunte, Knall, Pfeifen im Flug, Splittern, Tusch „Ta-daa“ beim Fangen (Zeiten wie im Bild)
export default {
  laut: -9.8,
  spiel({ osc, noise }) {
    // Wirbel schwillt an, dazu zischt die Lunte
    for (let i = 0; i < 13; i++) noise(0.03, 0.12 + i * 0.022, "bandpass", 1500 + i * 60, 0.8, 0.05 + i * 0.031);
    noise(0.36, 0.08, "highpass", 4200, 1, 0.08, 7000);
    // Knall, dann pfeift er hinauf und hinunter
    osc("sine", 120, 32, 0.45, 0.7, 0.47); noise(0.35, 0.5, "lowpass", 1600, 0.8, 0.47, 180);
    osc("sine", 700, 1500, 0.14, 0.15, 0.5); osc("sine", 1500, 560, 0.14, 0.15, 0.63);
    // Aufprall, die Scheibe reißt
    osc("triangle", 170, 80, 0.09, 0.45, 0.76);
    for (let i = 0; i < 3; i++) noise(0.025, 0.35, "highpass", 1800 + i * 500, 1, 0.78 + i * 0.025);
    osc("triangle", 210, 60, 0.2, 0.55, 0.87); noise(0.16, 0.45, "bandpass", 1700, 0.7, 0.87, 450);
    // Tusch: kurz beim Durchbruch, lang und höher, wenn er den Ball fängt; Becken dazu
    for (const [wann, dauer, akkord] of [[0.91, 0.09, [392, 494, 587]], [1.02, 0.42, [523, 659, 784, 1047]]]) {
      for (const f of akkord) { osc("sawtooth", f * 0.97, f, dauer, 0.07, wann); osc("square", f, f, dauer, 0.035, wann); }
    }
    osc("sine", 760, 300, 0.1, 0.3, 1.02); noise(0.4, 0.14, "highpass", 5200, 0.7, 1.02, 7500);
    // Die Scheibe kullert davon
    for (let i = 0; i < 5; i++) osc("sine", 170 - i * 12, 80, 0.05, 0.26 - i * 0.04, 1.2 + i * 0.055);
  },
};
