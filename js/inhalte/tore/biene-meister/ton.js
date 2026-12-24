// Tusch, Summen beim Lüften der Krone, Plumps und Glitzern (Zeiten wie im Bild)
export default {
  laut: 2,
  spiel(K) {
    [[0, 392], [0.12, 523], [0.24, 659]].forEach(([w, f]) => { K.osc("square", f, f, 0.12, 0.09, w); K.osc("triangle", f / 2, f / 2, 0.2, 0.16, w); });
    K.osc("sawtooth", 170, 260, 0.5, 0.05, 0.36); K.osc("sawtooth", 174, 254, 0.5, 0.04, 0.36);
    K.osc("sine", 180, 70, 0.14, 0.3, 1.0); K.osc("square", 1047, 1047, 0.4, 0.08, 1.02); K.osc("triangle", 523, 523, 0.45, 0.16, 1.02);
    [1.14, 1.22, 1.3].forEach((w, k) => K.osc("sine", 1760 + k * 350, 1760 + k * 350, 0.12, 0.08, w));
  },
};
