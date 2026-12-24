// Die Steine spielen einen fallenden Holzlauf, immer schneller und tiefer; der Riese knarzt, saust und kracht; dann steigt das
// Gold als Dreiklang auf, der Ball tickt oben auf und es zwinkert (Zeiten wie im Bild)
export default {
  laut: -10,
  spiel({ osc, noise }) {
    [1047, 880, 784, 659, 587, 523, 440].forEach((f, i) => {
      const t = 0.12 + 0.42 * (i / 6) ** 0.8, v = 0.2 + i * 0.03;
      osc("triangle", f, f * 0.97, 0.12, v, t); osc("sine", f * 4, f * 3.8, 0.03, v * 0.4, t); noise(0.03, v, "bandpass", 2600 - i * 270, 2, t);
    });
    osc("sawtooth", 120, 78, 0.12, 0.06, 0.57);
    noise(0.2, 0.22, "bandpass", 300, 1.2, 0.69, 1500);
    osc("sine", 98, 30, 0.45, 0.8, 0.895); noise(0.28, 0.5, "lowpass", 900, 1, 0.895, 150); noise(0.05, 0.4, "bandpass", 420, 1.5, 0.895);
    [523, 659, 784, 1047].forEach((f, i) => { osc("triangle", f, f, 0.42, 0.13, 0.95 + i * 0.05); osc("sine", f * 2, f * 2, 0.3, 0.05, 0.95 + i * 0.05); });
    osc("sine", 340, 700, 0.09, 0.22, 1.04); osc("triangle", 520, 420, 0.07, 0.22, 1.2);
    osc("sine", 2093, 2093, 0.3, 0.09, 1.24); osc("sine", 700, 180, 0.13, 0.14, 1.36);
  },
};
