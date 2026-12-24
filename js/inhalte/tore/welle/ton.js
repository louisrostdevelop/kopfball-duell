// Rauschende Brandung, am Ende ein Platsch (Zeiten wie im Bild)
export default {
  laut: -6,
  spiel({ osc, noise }) {
    noise(1.4, 0.6, "lowpass", 350, 0.7, 0, 1800);
    noise(1, 0.3, "highpass", 2600, 0.6, 0.4, 5200);
    osc("sine", 70, 45, 0.9, 0.4, 0.1);
    osc("sine", 700, 260, 0.13, 0.16, 0.86);
  },
};
