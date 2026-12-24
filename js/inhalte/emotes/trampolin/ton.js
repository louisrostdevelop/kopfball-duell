// Zeiten wie im Bild: drei Federn, immer höher, Salto, Landung mit nachwippendem Tuch und Konfetti
export default K => {
  for (const [i, wann] of [0.2, 0.56, 1.06].entries()) K.tone(wann,
    { type: "triangle", f0: 150 + 30 * i, f1: 420 + 220 * i, glide: 0.12 + 0.06 * i, d: 0.2 + 0.08 * i, vol: 0.15 + 0.02 * i });
  K.hiss(1.2, { type: "bandpass", f0: 700, f1: 2200, vol: 0.07, d: 0.36 });
  K.tone(1.72, { type: "sine", f0: 260, f1: 110, glide: 0.1, d: 0.2, vol: 0.2 });
  for (const [i, wann] of [1.8, 1.87, 1.94].entries()) K.tone(wann,
    { type: "triangle", f0: [784, 988, 1319][i], f1: [784, 988, 1319][i], glide: 0.05, d: 0.18, vol: 0.1 });
};
