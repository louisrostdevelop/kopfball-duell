// Zeiten wie im Bild; laut in dB
export default {
  laut: 0,
  spiel(K) { K.osc("sine", 300, 700, 0.9, 0.15); K.noise(0.2, 0.6, "highpass", 1800, 0.8, 1.05, 600); },
};
