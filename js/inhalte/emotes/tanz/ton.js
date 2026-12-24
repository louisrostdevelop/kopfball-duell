// Kleiner Disco-Takt: Bass auf jedem Schritt, Becken dazwischen, Wirbel zur Drehung, heller Akkord zur Pose (Zeiten wie im Bild)
export default K => {
  for (const [i, wann] of [0.34, 0.64, 0.9, 1.18].entries()) {
    K.tone(wann, { type: "triangle", f0: [131, 156, 175, 196][i], d: 0.16, vol: 0.22 }); K.hiss(wann + 0.14, { type: "highpass", f0: 6000, vol: 0.05, d: 0.05 });
  }
  for (const [wann, f] of [[0.48, 523], [0.76, 622], [1.02, 698]]) K.tone(wann, { type: "triangle", f0: f, d: 0.1, vol: 0.1 });
  K.tone(1.24, { type: "sine", f0: 392, f1: 1047, glide: 0.3, d: 0.34, vol: 0.11 });
  for (const f of [523, 659, 784, 1047]) K.tone(1.6, { type: "triangle", f0: f, d: 0.42, vol: 0.09 });
};
