// Pokal klingt auf, Ächzen beim Drücken, Sprung mit Plopp, kleine Fanfare und Glitzern (Zeiten wie im Bild)
export default {
  laut: -1,
  spiel(K) {
    K.tone(0.04, { type: "triangle", f0: 1320, d: 0.25, vol: 0.12 });
    K.tone(0.25, { type: "triangle", f0: 170, f1: 230, glide: 0.14, d: 0.18, vol: 0.16 });
    K.tone(0.47, { type: "sine", f0: 200, f1: 820, glide: 0.12, d: 0.16, vol: 0.28 });
    K.hiss(0.49, { type: "bandpass", f0: 900, f1: 3200, vol: 0.12, d: 0.25 });
    [[0.62, 523, 0.12], [0.74, 659, 0.12], [0.86, 784, 0.12], [1, 1047, 0.45]].forEach(([wann, f, d]) => K.tone(wann, { type: "triangle", f0: f, d, vol: 0.2 }));
    [2093, 2637].forEach((f, i) => K.tone(1.3 + i * 0.1, { type: "sine", f0: f, d: 0.25, vol: 0.06 }));
  },
};
