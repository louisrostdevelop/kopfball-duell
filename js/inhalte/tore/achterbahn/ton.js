// Klackernde Kette, dann saust der Zug durch den Looping (Zeiten wie im Bild)
export default {
  laut: 3,
  spiel({ osc, noise }) {
    for (let i = 0; i < 6; i++) osc("square", 900, 700, 0.03, 0.06, i * 0.05);
    osc("sine", 260, 900, 0.45, 0.16, 0.35);
    osc("sine", 900, 380, 0.5, 0.16, 0.85);
    noise(1.1, 0.3, "bandpass", 700, 1.2, 0.3, 2200);
  },
};
