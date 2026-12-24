// Zwei Flüge mit dickem Plopp in den Schnee, Küken quietscht auf die Füße, Ball auf den Kopf mit Tusch und Füßeklatschen, der Haufen saust davon (Zeiten wie im Bild)
export default {
  laut: -5.6,
  spiel({ osc, noise }) {
    [0.32, 0.5].forEach((z, k) => {
      osc("triangle", 380 + k * 90, 820 + k * 120, 0.2, 0.12, z - 0.27);
      osc("sine", 170 + k * 40, 50, 0.18, 0.65, z);
      noise(0.18, 0.42, "lowpass", 1300, 0.8, z, 300);
    });
    osc("sine", 700, 1500, 0.24, 0.14, 0.45);
    osc("triangle", 180, 640, 0.14, 0.4, 0.72);
    osc("sine", 880, 660, 0.09, 0.4, 0.84);
    [784, 1046, 1318].forEach((f, k) => osc("triangle", f, f, 0.2, 0.18, 0.9 + k * 0.07));
    [0.98, 1.1, 1.22].forEach(z => noise(0.05, 0.3, "bandpass", 1500, 1.2, z));
    osc("sawtooth", 160, 90, 0.07, 0.1, 1.35);
    osc("sine", 420, 1700, 0.18, 0.3, 1.42);
    noise(0.18, 0.4, "highpass", 1200, 0.7, 1.42, 4200);
  },
};
