// Streichholz und Glöckchen je Kerze (höher und höher), Knarzen vor der letzten, Knall mit Tusch und Pusten
const LEITER = [0, 523, 587, 659, 784, 880, 1047, 1175];   // C-Dur ohne Halbtöne, eine Stufe je Kerze
export default {
  "kerzenknall-kerze": { laut: 5, spiel: (K, v) => {
    const f = LEITER[v] || 523;
    K.hiss(0, { type: "highpass", f0: 3200, f1: 7000, vol: 0.07, d: 0.09 });
    K.fm(0.02, { f, ratio: 3.5, index: 1.6, idxD: 0.06, vol: 0.17, d: 0.32 }); K.tone(0.02, { type: "sine", f0: f / 2, vol: 0.09, d: 0.14 });
    if (v === 7) for (const [w, a] of [[0.12, 260], [0.2, 330], [0.27, 420]]) K.tone(w, { type: "sawtooth", f0: a, f1: a * 1.35, glide: 0.06, vol: 0.05, d: 0.07, lp: 1500 });
  } },
  "kerzenknall-knall": { laut: 5.5, spiel: K => {
    K.hiss(0, { type: "bandpass", f0: 2600, f1: 500, vol: 0.4, d: 0.12 }); K.tone(0, { type: "sine", f0: 340, f1: 70, glide: 0.12, vol: 0.45, d: 0.2 });
    K.hiss(0.1, { type: "bandpass", f0: 900, f1: 380, vol: 0.13, d: 0.5 });
    [784, 1047, 1319, 1568].forEach((f, i) => K.fm(0.1 + i * 0.07, { f, ratio: 2, index: 1.2, idxD: 0.1, vol: 0.11, d: 0.35 }));
  } },
};
