// Muh und Kauen, die Zunge schleckt hoch und ploppt ins Nasenloch, drei Pumpstöße im Takt der Zunge (takt in bild.js) immer höher, Knall,
// die Mütze klatscht auf, zum Gruß ein kurzes Muh, sie taucht ab (Zeiten wie im Bild; laut in dB)
export default {
  laut: 0,
  spiel({ osc, noise }) {
    osc("sawtooth", 150, 118, 0.3, 0.24, 0.1); osc("triangle", 300, 236, 0.28, 0.16, 0.1);
    for (const t of [0.17, 0.3]) noise(0.07, 0.25, "bandpass", 900, 1.5, t, 500);
    noise(0.18, 0.28, "bandpass", 700, 2, 0.41, 2200); osc("sine", 260, 720, 0.17, 0.16, 0.42);
    [0.62, 0.78, 0.94].forEach((t, i) => { osc("sine", 190 + i * 110, 620 + i * 260, 0.1, 0.42, t); noise(0.09, 0.2, "bandpass", 900 + i * 500, 2, t, 2000 + i * 700); });
    noise(0.16, 0.6, "highpass", 1100, 1, 1.06, 500); osc("square", 420, 70, 0.1, 0.24, 1.06);
    osc("sine", 320, 90, 0.1, 0.45, 1.16);
    osc("sawtooth", 140, 190, 0.17, 0.2, 1.29); osc("triangle", 280, 380, 0.17, 0.16, 1.29);
    osc("sine", 420, 130, 0.12, 0.16, 1.47); noise(0.12, 0.14, "bandpass", 900, 1, 1.47, 300);
  },
};
