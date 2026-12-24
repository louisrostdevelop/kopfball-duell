// Vier Stampfer mit einem steigenden Rodeo-Lauf, Kopfstoß und Brüllen, langer Schlabber mit Schnalzer, Galopp mit Juchzer (Zeiten wie im Bild)
export default {
  laut: -9.3,
  spiel({ osc, noise }) {
    const zupf = (f, wann, vol = 0.2) => { osc("triangle", f, f * 0.99, 0.16, vol, wann); osc("square", f * 2, f * 1.98, 0.05, vol * 0.3, wann); };
    [[0.08, 196], [0.2, 247], [0.33, 294], [0.47, 392]].forEach(([wann, f], k) => {
      osc("sine", 96 + k * 6, 32, 0.24, 0.5 + k * 0.07, wann); noise(0.13, 0.28, "lowpass", 260, 0.7, wann);
      zupf(f, wann); zupf(f * 1.5, wann + 0.06, 0.13);
    });
    // Ball steigt, der Rex holt aus und stößt zu, der Ball schlägt ins Netz
    osc("triangle", 260, 900, 0.22, 0.12, 0.5); noise(0.12, 0.16, "bandpass", 500, 1.2, 0.65, 1900);
    osc("sine", 190, 46, 0.2, 0.6, 0.77); osc("square", 460, 130, 0.09, 0.22, 0.77); noise(0.2, 0.2, "bandpass", 2400, 0.8, 0.88);
    // Brüllen: zwei gegeneinander verstimmte Stimmen und Atem
    for (const v of [1, 1.06]) { osc("sawtooth", 120 * v, 300 * v, 0.08, 0.13, 0.8); osc("sawtooth", 300 * v, 110 * v, 0.17, 0.14, 0.87); }
    noise(0.22, 0.2, "bandpass", 700, 1.5, 0.8, 380);
    osc("sine", 86, 30, 0.22, 0.5, 1);
    // Schlabber von unten nach oben, dann schnalzt die Zunge los, und es tropft
    noise(0.15, 0.4, "bandpass", 420, 4, 1.01, 3000); osc("sine", 230, 1050, 0.14, 0.26, 1.01);
    osc("sine", 1250, 380, 0.07, 0.3, 1.15); osc("sine", 700, 1500, 0.05, 0.13, 1.23); osc("sine", 560, 1250, 0.05, 0.1, 1.3);
    // Galopp und Juchzer
    [1.37, 1.42, 1.45, 1.51].forEach((wann, k) => osc("sine", 110, 42, 0.07, 0.42 - k * 0.08, wann));
    osc("triangle", 520, 1180, 0.09, 0.14, 1.36); osc("triangle", 1180, 700, 0.13, 0.12, 1.45);
  },
};
