// Zeiten wie im Bild: zwei Häppchen, Schreck mit fliegendem Popcorn, Riesenflocke im Mund, zufriedenes Kauen
export default K => {
  for (const [i, wann] of [0.3, 0.38, 0.48, 0.75].entries()) K.tone(wann, { type: "triangle", f0: 620 + 90 * i, f1: 380, glide: 0.04, d: 0.06, vol: 0.09 });
  K.tone(0.92, { type: "triangle", f0: 340, f1: 1050, glide: 0.14, d: 0.26, vol: 0.15 });
  for (const [i, wann] of [0.98, 1.05, 1.13, 1.24].entries()) K.tone(wann, { type: "sine", f0: 900 + 130 * i, f1: 520, glide: 0.04, d: 0.07, vol: 0.1 });
  K.tone(1.6, { type: "sine", f0: 520, f1: 170, glide: 0.08, d: 0.14, vol: 0.2 });
  for (const wann of [1.7, 1.82, 1.94]) K.hiss(wann, { type: "bandpass", f0: 1500, f1: 700, vol: 0.05, d: 0.07 });
};
