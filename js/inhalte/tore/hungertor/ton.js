// Haps, Mampf, Gluck und der Bauch wächst, Böörps, Hütchen-Tock, Plopp, Hihi, Hicks, Puff (Zeiten wie im Bild)
export default {
  laut: 0,
  spiel({ osc, noise }) {
    osc("square", 210, 90, 0.06, 0.3, 0.22);
    noise(0.05, 0.25, "bandpass", 900, 2, 0.28);
    osc("sine", 420, 130, 0.12, 0.4, 0.36);
    osc("triangle", 130, 430, 0.24, 0.2, 0.44);
    osc("sawtooth", 125, 62, 0.38, 0.4, 0.7);
    osc("square", 88, 48, 0.38, 0.22, 0.7);
    noise(0.36, 0.45, "bandpass", 340, 1.2, 0.7, 170);
    osc("triangle", 620, 300, 0.06, 0.35, 0.95);
    osc("sine", 260, 1100, 0.08, 0.45, 1.08);
    for (const [i, t] of [1.17, 1.23].entries()) osc("triangle", 740 - i * 70, 580 - i * 70, 0.05, 0.2, t);
    osc("sine", 340, 980, 0.07, 0.45, 1.3);
    noise(0.1, 0.2, "bandpass", 700, 1, 1.47);
  },
};
