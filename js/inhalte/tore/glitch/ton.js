// Zerhackte Pieptöne und Störrauschen
export default {
  laut: 3,
  spiel({ osc, noise }) {
    for (let i = 0; i < 14; i++) { const t = i * 0.06 + Math.random() * 0.03, f = 100 + Math.random() * 1600; osc("square", f, f * (Math.random() < 0.5 ? 0.5 : 2), 0.05, 0.07, t); }
    noise(0.2, 0.3, "bandpass", 1200, 4, 0.1);
    noise(0.15, 0.3, "highpass", 4000, 1, 0.5);
  },
};
