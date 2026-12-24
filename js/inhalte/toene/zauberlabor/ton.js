// Zauberlabor: gedämpftes Publikum, brodelnde Kessel, ab und zu ein Glöckchen im Glas oder ein Knistern im Feuer
const BLASEN = [180, 240, 205, 290, 160, 260, 220], GLAS = [1319, 1568, 1760, 2093];
export default {
  publikum: 0.45,
  dauer: 4,
  takt(K, n) {
    for (let i = 0; i < 9; i++) { const f = BLASEN[(n * 3 + i * 2) % 7]; K.tone(i * 0.44 + ((n + i * 5) % 7) * 0.03, { type: "sine", f0: f, f1: f * 1.8, glide: 0.06, d: 0.08, vol: 0.035, pan: i % 2 ? 0.45 : -0.45 }); }
    K.hiss(0, { type: "lowpass", f0: 260, f1: 340, vol: 0.02, d: 3.8 });
    if (n % 3 === 1) for (let i = 0; i < 3; i++) K.tone(1.2 + i * 0.16, { type: "triangle", f0: GLAS[(n + i * 3) % 4], d: 0.5, vol: 0.022, pan: 0.3 });
    if (n % 4 === 2) for (let i = 0; i < 5; i++) K.hiss(2.1 + i * 0.09 + (i % 2) * 0.04, { type: "highpass", f0: 3200, f1: 2600, vol: 0.02, d: 0.03, pan: -0.3 });
  },
};
