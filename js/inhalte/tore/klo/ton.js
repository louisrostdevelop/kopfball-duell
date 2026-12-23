// Plumps, Schlüürf mit Schmatzern, Backen quietschen, Hebel, PFFFT mit Tusch, Schleife sitzt, Gurgeln (Zeiten wie im Bild)
export default {
  laut: 0,
  spiel({ osc, noise }) {
    osc("sine", 170, 60, 0.09, 0.3, 0.06);
    noise(0.38, 0.32, "bandpass", 420, 4, 0.3, 2600);
    for (const t of [0.32, 0.42, 0.52, 0.62]) osc("sine", 180 + t * 300, 460 + t * 500, 0.07, 0.22, t);
    osc("triangle", 260, 620, 0.14, 0.24, 0.7); osc("square", 1500, 700, 0.03, 0.12, 0.83);
    noise(0.42, 0.34, "bandpass", 2600, 0.8, 0.86, 700); osc("sine", 420, 70, 0.12, 0.45, 0.86);
    for (const [i, f] of [523, 659, 784, 1047].entries()) osc("triangle", f, f, 0.12, 0.24, 0.88 + i * 0.05);
    osc("sine", 320, 1150, 0.09, 0.3, 1.02);
    for (const t of [1.32, 1.39, 1.46]) osc("sine", 420 - (t - 1.32) * 1500, 110, 0.07, 0.3, t);
    noise(0.24, 0.3, "lowpass", 1800, 1, 1.32, 300);
  },
};
