// Hoch über den Wolken: sanfter Wind, leises Glockenspiel, ab und zu faucht ein Ballonbrenner oder blökt ein Wolkenschaf
const TOENE = [784, 988, 1175, 1319, 1568];   // G-Dur ohne Halbtöne: passt immer zusammen
export default {
  publikum: 0.45,
  dauer: 5,
  takt(K, n) {
    const l = n % 2 ? 0.4 : -0.4;
    K.hiss(0, { type: "bandpass", f0: 320, f1: 620, vol: 0.035, d: 2.6 });
    K.hiss(2.4, { type: "bandpass", f0: 600, f1: 300, vol: 0.03, d: 2.6 });
    for (let i = 0; i < 3; i++) { const f = TOENE[(n * 2 + i * 3) % 5]; K.tone(0.5 + i * 0.42, { type: "sine", f0: f, f1: f, d: 0.7, vol: 0.022, pan: l * (1 - i * 0.6) }); }
    if (n % 4 === 1) K.hiss(3.2, { type: "lowpass", f0: 500, f1: 1100, vol: 0.05, d: 0.9 });
    if (n % 5 === 3) for (let i = 0; i < 4; i++) K.tone(2.7 + i * 0.09, { type: "triangle", f0: i % 2 ? 415 : 455, f1: i % 2 ? 405 : 440, d: 0.11, vol: 0.03, pan: -l });
  },
};
