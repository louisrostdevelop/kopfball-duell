// Aufschlag, das Rad rastert, die Tür fliegt weg, Münzen klimpern (Zeiten wie im Bild)
export default {
  laut: -8,
  spiel({ osc, noise }) {
    osc("sine", 80, 34, 0.3, 0.7, 0.16);
    for (let i = 0; i < 6; i++) osc("square", 1500, 1300, 0.02, 0.07, 0.24 + i * 0.055);
    noise(0.35, 0.6, "lowpass", 1400, 1, 0.62, 200);
    osc("sine", 100, 36, 0.35, 0.7, 0.62);
    for (let i = 0; i < 9; i++) osc("triangle", 2100 + (i * 370) % 1300, 2000, 0.13, 0.07, 0.75 + i * 0.07);
  },
};
