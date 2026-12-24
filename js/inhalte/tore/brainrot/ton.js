// Glucksende Töne purzeln durcheinander
export default {
  laut: 1.5,
  spiel({ osc }) {
    [0, 0.35, 0.6, 0.9, 1.15, 1.4].forEach((t, i) => osc("sine", 180 + i * 40, 700 + i * 90, 0.18, 0.22, t));
    osc("sine", 1800, 300, 0.9, 0.1, 0.1);
  },
};
