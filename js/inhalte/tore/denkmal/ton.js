// Schwerer Aufschlag, Glanz, die Taube gurrt und lässt etwas fallen (Zeiten wie im Bild)
export default {
  laut: -10.5,
  spiel({ osc, noise }) {
    osc("sine", 95, 32, 0.45, 0.8, 0.2);
    noise(0.3, 0.5, "lowpass", 900, 1, 0.2, 160);
    [1046, 1318, 1568].forEach((f, i) => osc("sine", f, f, 0.35, 0.07, 0.42 + i * 0.06));
    for (const t of [0.72, 0.82]) osc("sine", 330, 410, 0.09, 0.2, t);
    osc("sine", 900, 240, 0.12, 0.2, 0.96);
  },
};
