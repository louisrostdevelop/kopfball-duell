// Rattern, Quietschen, Juchzer, Rums, dreimal Plopp auf den Kopf, Kassenklingel, Ball auf den Kopf des Schützen, Wagen rollt davon (Zeiten wie im Bild)
export default {
  spiel({ osc, noise }) {
    for (let i = 0; i < 5; i++) noise(0.03, 0.22, "highpass", i % 2 ? 2400 : 3300, 1.2, 0.28 + i * 0.046);
    osc("triangle", 1900, 1250, 0.17, 0.13, 0.52); noise(0.2, 0.3, "bandpass", 2300, 2, 0.52, 900);
    osc("sine", 520, 1150, 0.16, 0.16, 0.56);
    osc("sine", 150, 45, 0.2, 0.6, 0.7);
    [0.75, 0.83, 0.91].forEach((t, i) => osc("sine", 300 * 1.3 ** i, 520 * 1.3 ** i, 0.08, 0.34, t));
    [1046, 1568].forEach((f, i) => osc("triangle", f, f, 0.24, 0.2, 0.95 + i * 0.06));
    osc("sine", 900, 420, 0.09, 0.14, 1.22); osc("sine", 260, 620, 0.12, 0.42, 1.31);
    noise(0.2, 0.26, "bandpass", 700, 1.5, 1.38, 2600);
  },
};
