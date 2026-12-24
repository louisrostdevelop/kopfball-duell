// Trommeln und Klatschen der Fans, dann ein Akkord (Zeiten wie im Bild)
export default {
  laut: -6.5,
  spiel({ osc, noise }) {
    for (const t of [0.1, 0.32, 0.54, 0.65, 0.76]) { osc("sine", 130, 60, 0.16, 0.6, t); noise(0.05, 0.25, "highpass", 2200, 0.8, t); }
    [392, 494, 587, 784].forEach((f, i) => osc("sawtooth", f, f, 0.55, 0.06, 0.88 + i * 0.03));
    noise(0.8, 0.18, "bandpass", 1100, 0.7, 0.6);
  },
};
