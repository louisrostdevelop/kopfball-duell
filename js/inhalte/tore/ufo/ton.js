// Anflug, Beamen, zwei Töne für die 10, Abflug (Zeiten wie im Bild)
export default {
  laut: 2.5,
  spiel({ osc }) {
    osc("sine", 1300, 420, 0.4, 0.18);
    for (let i = 0; i < 7; i++) osc("sine", 380 + i * 70, 620 + i * 70, 0.09, 0.2, 0.4 + i * 0.08);
    [784, 1046].forEach((f, i) => osc("triangle", f, f, 0.14, 0.16, 0.97 + i * 0.1));
    osc("sine", 420, 2200, 0.28, 0.2, 1.3);
  },
};
