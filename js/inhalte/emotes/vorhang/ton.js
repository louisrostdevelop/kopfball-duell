// Vorhang rauscht auf, Tusch, tiefe Verbeugung, Applaus, zwei Rosen landen, Vorhang rauscht zu und zur Zugabe noch einmal auf (Zeiten wie im Bild)
export default K => {
  K.hiss(0.24, { type: "bandpass", f0: 500, f1: 1500, vol: 0.09, d: 0.28 });
  for (const [i, f] of [523, 659, 784].entries()) K.tone(0.36 + i * 0.07, { type: "triangle", f0: f, d: 0.16 + i * 0.08, vol: 0.14 });
  K.tone(0.52, { type: "sine", f0: 420, f1: 210, glide: 0.18, d: 0.24, vol: 0.14 });
  for (let i = 0; i < 11; i++) K.hiss(0.72 + i * 0.075, { type: "bandpass", f0: 1300 + (i * 7 % 5) * 170, vol: 0.055 + 0.01 * (i % 3), d: 0.05 });
  for (const wann of [1.38, 1.54]) K.tone(wann, { type: "sine", f0: 880, f1: 660, glide: 0.05, d: 0.1, vol: 0.09 });
  K.hiss(1.54, { type: "bandpass", f0: 1400, f1: 450, vol: 0.09, d: 0.2 });
  K.hiss(1.78, { type: "bandpass", f0: 500, f1: 1500, vol: 0.08, d: 0.22 });
};
