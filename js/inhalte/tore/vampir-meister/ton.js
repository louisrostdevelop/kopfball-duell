// Zeiten wie im Bild: aufkommen 0,14 s, schlürfen bis 0,66 s, zurückpusten ab 0,84 s, Gold bei 1,06 s
export default {
  laut: 0,
  spiel(K) {
    K.osc("sine", 150, 60, 0.18, 0.5, 0.12);
    for (let k = 0; k < 6; k++) K.osc("sine", 260 + k * 55, 420 + k * 80, 0.07, 0.2, 0.24 + k * 0.07);
    K.noise(0.42, 0.22, "bandpass", 700, 1.2, 0.24, 2600);
    K.noise(0.24, 0.35, "bandpass", 2400, 0.9, 0.84, 500); K.osc("triangle", 220, 880, 0.22, 0.2, 0.84);
    [784, 988, 1175, 1568].forEach((f, k) => { K.osc("triangle", f, f, 0.45, 0.16, 1.06 + k * 0.05); K.osc("square", f, f, 0.12, 0.04, 1.06 + k * 0.05); });
    K.noise(0.4, 0.14, "highpass", 5000, 0.7, 1.06, 9000);
  },
};
