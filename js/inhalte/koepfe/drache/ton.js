// super: Zuschnappen, Schluck, Backen brummen. treffer: Klammer schnappt zu, Näseln. meister: Ei tickt, knackt, Tröte
export default {
  super(K) {
    K.tone(0, { type: "triangle", f0: 620, f1: 170, glide: 0.09, d: 0.12, vol: 0.3 });
    K.hiss(0.02, { type: "bandpass", f0: 1500, f1: 500, vol: 0.2, d: 0.08 });
    K.tone(0.16, { type: "sine", f0: 150, f1: 420, glide: 0.12, d: 0.16, vol: 0.32 });
    K.tone(0.3, { type: "sine", f0: 260, f1: 110, glide: 0.14, d: 0.18, vol: 0.26 });
    for (let k = 0; k < 3; k++) K.tone(0.5 + k * 0.17, { type: "triangle", f0: 105 + k * 14, f1: 130 + k * 14, glide: 0.1, d: 0.13, vol: 0.14 });
  },
  treffer(K) {
    K.hiss(0, { type: "highpass", f0: 2600, f1: 1800, vol: 0.25, d: 0.04 });
    K.tone(0.01, { type: "square", f0: 900, f1: 500, glide: 0.05, d: 0.07, vol: 0.12 });
    for (const [t, f] of [[0.1, 330], [0.26, 262]]) K.tone(t, { type: "sawtooth", f0: f, f1: f * 0.86, glide: 0.12, d: 0.14, vol: 0.09 });
  },
  meister(K) {
    for (const t of [0, 0.12, 0.24]) K.tone(t, { type: "triangle", f0: 520, f1: 300, glide: 0.04, d: 0.06, vol: 0.2 });
    K.hiss(0.36, { type: "bandpass", f0: 2400, f1: 900, vol: 0.3, d: 0.1 });
    K.tone(0.42, { type: "sine", f0: 500, f1: 1100, glide: 0.16, d: 0.2, vol: 0.22 });
    K.osc("sawtooth", 78, 52, 0.42, 0.22, 0.66); K.osc("square", 41, 34, 0.4, 0.12, 0.68);
    K.tone(1.14, { type: "sawtooth", f0: 420, f1: 560, glide: 0.3, d: 0.36, vol: 0.16 });
    K.tone(1.14, { type: "square", f0: 630, f1: 840, glide: 0.3, d: 0.36, vol: 0.07 });
  },
};
