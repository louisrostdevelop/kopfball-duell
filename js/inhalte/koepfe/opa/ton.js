// Zeiten wie im Bild. Super: Gummi dehnt sich, schnellt zurück, spannt knarzend. Den Schuss und die Ansage meldet die Mechanik
export default {
  super(K) {
    K.tone(0.1, { type: "triangle", f0: 180, f1: 620, glide: 0.4, d: 0.42, vol: 0.2 });
    K.tone(0.5, { type: "triangle", f0: 640, f1: 150, glide: 0.18, d: 0.22, vol: 0.24 });
    for (let k = 0; k < 4; k++) K.tone(0.74 + k * 0.06, { type: "sawtooth", f0: 120 + k * 22, f1: 135 + k * 24, glide: 0.04, d: 0.05, vol: 0.06 });
    K.hiss(0.12, { type: "bandpass", f0: 900, f1: 2600, vol: 0.08, d: 0.35 });
  },
  // Bart klebt fest und flattert
  treffer(K) {
    K.tone(0, { type: "square", f0: 420, f1: 180, glide: 0.08, d: 0.1, vol: 0.12 });
    for (let k = 0; k < 5; k++) K.hiss(0.12 + k * 0.17, { type: "bandpass", f0: 500, f1: 1300, vol: 0.12, d: 0.09 });
    K.tone(0.12, { type: "sine", f0: 380, f1: 760, glide: 0.8, d: 0.85, vol: 0.09 });
  },
  // Drehorgel-Walzer, am Ende ein Plopp
  meister(K) {
    [[0, 392], [0.16, 523], [0.32, 659], [0.52, 784], [0.68, 659], [0.84, 784], [1.02, 1047]].forEach(([t, f]) => { K.tone(t, { type: "triangle", f0: f, f1: f, glide: 0.01, d: 0.2, vol: 0.16 }); K.tone(t, { type: "square", f0: f * 2, f1: f * 2, glide: 0.01, d: 0.1, vol: 0.03 }); });
    for (const t of [0, 0.52, 1.02]) K.tone(t, { type: "sine", f0: 131, f1: 98, glide: 0.12, d: 0.2, vol: 0.2 });
    K.tone(1.25, { type: "sine", f0: 240, f1: 900, glide: 0.06, d: 0.09, vol: 0.24 });
  },
};
