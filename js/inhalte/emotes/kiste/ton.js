// Zeiten wie im Bild: Truhe ploppt auf, Hüpfer, Schnapp, zwei Bisse, Luftholen, Ausspucken, Landung
export default K => {
  K.tone(0.04, { type: "sine", f0: 240, f1: 480, glide: 0.1, d: 0.14, vol: 0.13 });
  K.tone(0.42, { type: "triangle", f0: 210, f1: 80, glide: 0.06, d: 0.12, vol: 0.2 }); K.hiss(0.42, { type: "lowpass", f0: 1600, vol: 0.12, d: 0.05 });
  for (const wann of [0.6, 0.8]) {
    K.hiss(wann, { type: "bandpass", f0: 900, f1: 500, q: 2, vol: 0.14, d: 0.09 });
    K.tone(wann, { type: "triangle", f0: 170, f1: 120, d: 0.09, vol: 0.1 });
  }
  K.hiss(0.92, { type: "bandpass", f0: 500, f1: 1500, vol: 0.07, d: 0.18 });
  K.tone(1.12, { type: "sine", f0: 300, f1: 1100, glide: 0.18, d: 0.24, vol: 0.18 });
  for (const [i, f] of [784, 988, 1175].entries()) K.tone(1.2 + i * 0.08, { type: "triangle", f0: f, d: 0.16, vol: 0.08 });
  K.tone(1.88, { type: "sine", f0: 190, f1: 90, glide: 0.08, d: 0.13, vol: 0.18 });
};
