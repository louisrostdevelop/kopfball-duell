// Hüpfer, Plopp, Wirbeln, Klonk auf der Glatze, Platsch in den Schnee, kleine Fanfare (Zeiten wie im Bild)
export default {
  laut: 2,
  spiel({ osc, noise }) {
    osc("sine", 260, 420, 0.16, 0.16, 0);
    osc("sine", 300, 900, 0.09, 0.3, 0.27);
    for (let k = 0; k < 5; k++) osc("triangle", 420 + k * 90, 700 + k * 110, 0.07, 0.12, 0.33 + k * 0.065);
    for (const [q, v] of [[1, 0.3], [2.76, 0.14], [5.4, 0.07]]) osc("triangle", 330 * q, 320 * q, 0.3, v, 0.68);
    noise(0.2, 0.4, "highpass", 1500, 0.8, 0.88, 700);
    [523, 659, 784, 1047].forEach((f, n) => osc("square", f, f, n > 2 ? 0.34 : 0.08, 0.08, 0.99 + n * 0.08));
  },
};
