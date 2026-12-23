// Glas springt, Splitter klirren, Dampf zischt
export default {
  laut: -11.5,
  spiel({ osc, noise }) {
    noise(0.6, 0.55, "highpass", 3500, 0.7, 0, 9000);
    osc("sine", 110, 35, 0.4, 0.7);
    [0.02, 0.06, 0.11, 0.17, 0.24].forEach(t => osc("triangle", 2400 + Math.random() * 2600, 1800, 0.12, 0.08, t));
    noise(1.2, 0.2, "highpass", 2500, 0.5, 0.3);
  },
};
