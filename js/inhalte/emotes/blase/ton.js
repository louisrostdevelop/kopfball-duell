// Blubbern beim Aufsteigen, Purzelbaum als weicher Bogen, Plopp, Plumps in den Schaum und ein Quieken der Ente (Zeiten wie im Bild)
export default K => {
  for (const [i, wann] of [0.08, 0.2, 0.31, 0.45].entries()) K.tone(wann, { type: "sine", f0: 300 + 70 * i, f1: 520 + 110 * i, glide: 0.07, d: 0.1, vol: 0.13 });
  K.tone(0.58, { type: "triangle", f0: 480, f1: 900, glide: 0.35, d: 0.5, vol: 0.07 });
  K.tone(1.34, { type: "sine", f0: 1500, f1: 420, glide: 0.05, d: 0.09, vol: 0.22 });
  K.tone(1.57, { type: "sine", f0: 210, f1: 95, glide: 0.1, d: 0.2, vol: 0.22 });
  K.hiss(1.57, { type: "bandpass", f0: 2600, f1: 1200, vol: 0.08, d: 0.32 });
  for (const [wann, f] of [[1.74, 900], [1.86, 1100]]) K.tone(wann, { type: "triangle", f0: f, f1: f * 1.25, glide: 0.05, d: 0.09, vol: 0.11 });
};
