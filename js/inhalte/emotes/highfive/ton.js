// Ausholen, satter Klatscher, Hände schütteln, kleiner Klaps hinterher (Zeiten wie im Bild)
const klatsch = (K, wann, vol) => {
  K.hiss(wann, { type: "bandpass", f0: 1900, f1: 900, vol: 0.5 * vol, d: 0.09 });
  K.tone(wann, { type: "sine", f0: 260, f1: 120, glide: 0.07, d: 0.1, vol: 0.3 * vol });
};
export default {
  laut: 0,
  spiel(K) {
    K.hiss(0.44, { type: "bandpass", f0: 400, f1: 1500, vol: 0.1, d: 0.16 });
    klatsch(K, 0.6, 1);
    [659, 880].forEach((f, i) => K.tone(0.66 + i * 0.08, { type: "triangle", f0: f, d: 0.2, vol: 0.12 }));
    klatsch(K, 1.42, 0.6);
    K.tone(1.47, { type: "triangle", f0: 1047, d: 0.28, vol: 0.12 });
  },
};
