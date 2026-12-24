// Grollen aus der Tiefe, dann ein breiter Akkord
export default {
  laut: -8,
  spiel({ osc, noise }) {
    osc("sine", 50, 120, 0.7, 0.6);
    noise(0.7, 0.4, "lowpass", 300, 1, 0, 900);
    [392, 494, 587].forEach(f => osc("sawtooth", f, f, 0.8, 0.07, 0.5));
    osc("sawtooth", 784, 784, 0.6, 0.05, 0.7);
  },
};
