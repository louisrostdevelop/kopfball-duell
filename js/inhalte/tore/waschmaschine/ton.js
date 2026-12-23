// Rums, Ball geschlürft, Tür zu, drei Beulen, Plopp und Wuff, Luftholen, Hatschi, Klatsch, Socke, zufriedenes Pling (Zeiten wie im Bild)
export default {
  spiel({ osc, noise }) {
    osc("sine", 110, 42, 0.22, 0.7, 0.12);
    osc("sine", 240, 1100, 0.13, 0.24, 0.13); noise(0.05, 0.4, "bandpass", 1500, 1, 0.28);
    for (let i = 0; i < 3; i++) { osc("sine", 120 + i * 25, 65, 0.06, 0.5, 0.33 + 0.08 * i); noise(0.07, 0.25, "lowpass", 700 + i * 300, 1, 0.33 + 0.08 * i, 300); }
    osc("sine", 190, 900, 0.11, 0.55, 0.54); noise(0.22, 0.4, "lowpass", 1400, 0.7, 0.57, 300);
    noise(0.13, 0.24, "bandpass", 900, 1.5, 0.76, 2600);
    noise(0.2, 0.65, "bandpass", 2600, 0.8, 0.9, 700); osc("triangle", 620, 240, 0.14, 0.28, 0.9);
    noise(0.12, 0.6, "lowpass", 900, 1, 1.07, 250);
    osc("sine", 300, 620, 0.09, 0.22, 1.12); osc("sine", 1568, 1568, 0.28, 0.16, 1.3);
  },
};
