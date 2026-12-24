// Ei wackelt, Augen gucken, zwei Hörner stechen durch, Küken schlüpft, saugt Luft ein, Papiertröte (Zeiten wie im Bild)
export default {
  laut: 0,
  spiel(K) {
    for (const t of [0.05, 0.12, 0.19]) K.tone(t, { type: "triangle", f0: 540, f1: 300, glide: 0.04, d: 0.06, vol: 0.25 });
    K.tone(0.27, { type: "sine", f0: 660, f1: 520, glide: 0.07, d: 0.09, vol: 0.2 }); K.tone(0.36, { type: "sine", f0: 520, f1: 415, glide: 0.07, d: 0.1, vol: 0.2 });
    for (const [t, f] of [[0.44, 700], [0.5, 880]]) { K.hiss(t, { type: "bandpass", f0: 2800, f1: 1400, vol: 0.32, d: 0.05 }); K.tone(t, { type: "sine", f0: f, f1: f * 1.5, glide: 0.04, d: 0.06, vol: 0.2 }); }
    K.hiss(0.6, { type: "bandpass", f0: 1800, f1: 600, vol: 0.42, d: 0.14 }); K.tone(0.61, { type: "triangle", f0: 380, f1: 1150, glide: 0.14, d: 0.18, vol: 0.24 });
    K.hiss(0.82, { type: "bandpass", f0: 500, f1: 2600, vol: 0.2, d: 0.2 }); K.tone(0.84, { type: "sine", f0: 160, f1: 420, glide: 0.2, d: 0.22, vol: 0.16 });
    K.tone(1.08, { type: "sawtooth", f0: 392, f1: 523, glide: 0.1, d: 0.42, vol: 0.17 }); K.tone(1.08, { type: "square", f0: 588, f1: 784, glide: 0.1, d: 0.42, vol: 0.07 });
  },
};
