// Dumpfer Schlag, dann zweimal die Ringglocke
export default {
  laut: -8,
  spiel({ osc, noise }) {
    noise(0.12, 0.5, "lowpass", 1200, 1, 0.12, 200);
    osc("sine", 95, 38, 0.3, 0.8, 0.12);
    osc("triangle", 1250, 1250, 0.5, 0.12, 0.45);
    osc("triangle", 1250, 1250, 0.6, 0.12, 0.7);
  },
};
