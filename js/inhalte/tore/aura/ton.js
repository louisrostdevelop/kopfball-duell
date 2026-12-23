// Glitzernder Lauf nach oben über einem weichen Akkord
export default {
  laut: -0.5,
  spiel({ osc, noise }) {
    [523, 659, 784, 988, 1175, 1319, 1568].forEach((f, i) => osc("sine", f, f, 0.3, 0.07, i * 0.07));
    [262, 330, 392].forEach(f => osc("triangle", f, f, 1.6, 0.06, 0.2));
    noise(1.4, 0.12, "highpass", 6000, 0.5, 0.1);
  },
};
