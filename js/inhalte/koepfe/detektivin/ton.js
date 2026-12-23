// super: drei Stiche ins Holz und der Faden schnurrt los; treffer: Faden reißt, winziges Quieken; meister: Spürnasen-Melodie
export default {
  super: K => {
    [0, 0.09, 0.18].forEach((t, k) => { K.tone(t, { type: "triangle", f0: 1500 + k * 260, f1: 700, glide: 0.04, d: 0.07, vol: 0.16 }); K.hiss(t, { type: "bandpass", f0: 2600, f1: 1400, vol: 0.12, d: 0.04 }); });
    K.tone(0.3, { type: "sawtooth", f0: 180, f1: 760, glide: 0.4, d: 0.42, vol: 0.07 });
  },
  treffer: K => {
    K.tone(0, { type: "triangle", f0: 980, f1: 240, glide: 0.05, d: 0.09, vol: 0.2 }); K.hiss(0, { type: "highpass", f0: 3200, f1: 1800, vol: 0.12, d: 0.06 });
    K.tone(0.1, { type: "sine", f0: 620, f1: 1900, glide: 0.22, d: 0.28, vol: 0.15 });
  },
  meister: K => [[0, 220], [0.18, 262], [0.36, 330], [0.54, 311], [0.86, 440], [0.86, 554], [0.86, 659]].forEach(([t, f]) => K.tone(t, { type: "triangle", f0: f, f1: f, glide: 0.01, d: t > 0.8 ? 0.6 : 0.15, vol: t > 0.8 ? 0.11 : 0.17 })),
};
