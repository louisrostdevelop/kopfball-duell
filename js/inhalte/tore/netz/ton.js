// Zischen, Feuer läuft, dumpfes Auflodern, Knistern (Zeiten wie im Bild)
export default {
  laut: -10,
  spiel({ osc, noise }) {
    noise(0.6, 0.35, "highpass", 1800, 0.7, 0, 5000);
    noise(0.5, 0.35, "bandpass", 600, 0.7, 0.15, 1400);
    noise(0.6, 0.6, "lowpass", 900, 0.8, 0.6, 250);
    osc("sine", 120, 42, 0.45, 0.7, 0.6);
    for (let i = 0; i < 8; i++) noise(0.03, 0.25, "highpass", 3500, 1, 0.75 + i * 0.09);
  },
};
