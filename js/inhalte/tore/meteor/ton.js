// Der Brocken pfeift herab und schlägt ein, der Stein knackt immer höher, der Pokal bricht mit Fanfare heraus, der Helm
// klonkt dem Gegner hohl auf den Kopf, dann zündet die Rakete (Zeiten wie im Bild)
export default {
  laut: -6.7,
  spiel({ osc, noise }) {
    // Anflug und Einschlag
    osc("triangle", 2100, 260, 0.34, 0.24, 0);
    noise(0.3, 0.3, "bandpass", 2600, 0.8, 0, 350);
    osc("sine", 130, 30, 0.5, 0.42, 0.2);
    noise(0.36, 0.26, "lowpass", 1000, 0.7, 0.2, 110);
    // Drei Risse, jeder höher, dazu wächst der Druck im Stein
    osc("sawtooth", 60, 210, 0.7, 0.13, 0.32);
    [0.33, 0.45, 0.56].forEach((z, i) => {
      noise(0.06, 0.5, "highpass", 1700 + i * 500, 1, z);
      noise(0.04, 0.35, "highpass", 2600 + i * 500, 1, z + 0.045);
      osc("square", 180 + i * 90, 120 + i * 60, 0.09, 0.16, z);
    });
    // Platzen und Fanfare: der Schlusston steht als Akkord
    noise(0.3, 0.32, "bandpass", 1600, 0.6, 0.68, 260);
    osc("sine", 170, 45, 0.24, 0.32, 0.68);
    [523, 659, 784].forEach((f, i) => { osc("square", f, f, 0.12, 0.07, 0.72 + i * 0.065); osc("triangle", f, f, 0.16, 0.26, 0.72 + i * 0.065); });
    for (const f of [523, 659, 784, 1047]) { osc("triangle", f, f, 0.75, 0.15, 0.915); osc("square", f, f, 0.5, 0.03, 0.915); }
    // Helm: hohler Klonk, der nachklingt
    osc("sine", 620, 230, 0.09, 0.55, 1.02);
    osc("square", 310, 150, 0.07, 0.14, 1.02);
    osc("sine", 415, 395, 0.4, 0.26, 1.04);
    // Zündung und Start, der Helm zerspringt
    noise(0.25, 0.4, "lowpass", 250, 0.8, 1.28, 900);
    noise(0.4, 0.6, "bandpass", 450, 0.7, 1.37, 3200);
    osc("sawtooth", 90, 520, 0.36, 0.16, 1.37);
    osc("sine", 300, 1900, 0.32, 0.2, 1.38);
    noise(0.05, 0.4, "highpass", 2400, 1, 1.42);
  },
};
