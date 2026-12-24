// Zeiten wie im Bild: landet 0,13 s, schlürft bis 0,60 s, volle Backen quietschen bis 0,82 s, pustet zurück, Gold bei 1,02 s
export default {
  laut: 0,
  spiel(K) {
    K.osc("sine", 150, 60, 0.18, 0.5, 0.12);
    for (let k = 0; k < 6; k++) K.osc("sine", 260 + k * 55, 420 + k * 80, 0.07, 0.2, 0.22 + k * 0.063);
    K.noise(0.38, 0.22, "bandpass", 700, 1.2, 0.22, 2600);
    K.osc("triangle", 700, 980, 0.18, 0.09, 0.63);
    K.noise(0.2, 0.35, "bandpass", 2400, 0.9, 0.82, 500); K.osc("triangle", 220, 880, 0.2, 0.2, 0.82);
    K.osc("sine", 420, 110, 0.09, 0.45, 1.02);
    [784, 988, 1175, 1568].forEach((f, k) => { K.osc("triangle", f, f, 0.42, 0.16, 1.03 + k * 0.05); K.osc("square", f, f, 0.12, 0.04, 1.03 + k * 0.05); });
    K.noise(0.4, 0.14, "highpass", 5000, 0.7, 1.03, 9000);
  },
};
