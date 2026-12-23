// Drache holt Luft, brüllt und faucht Feuer (Zeiten wie im Bild)
export default {
  laut: -2,
  spiel({ osc, noise }) {
    osc("sawtooth", 70, 150, 0.45, 0.25);
    osc("sawtooth", 160, 55, 0.7, 0.3, 0.5);
    noise(0.75, 0.6, "bandpass", 500, 0.6, 0.54, 1600);
    noise(0.7, 0.35, "lowpass", 300, 1, 0.55, 700);
  },
};
