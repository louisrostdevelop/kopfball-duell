// Wolke: weiches „Puff“ mit hellem Hüpfer, Ballon: dumpfer Stoffklang mit kurzem Nachwackeln
export default {
  "wolkenreich-wolke": (K, v) => {
    const k = Math.min(1.2, v);
    K.hiss(0, { type: "lowpass", f0: 1500, f1: 260, vol: 0.2 * k, d: 0.16 });
    K.tone(0.02, { type: "sine", f0: 210, f1: 520, glide: 0.15, d: 0.22, vol: 0.24 * k });
    K.tone(0.1, { type: "triangle", f0: 660, f1: 880, glide: 0.08, d: 0.12, vol: 0.05 * k });
  },
  "wolkenreich-ballon": (K, v) => {
    const k = Math.min(1.2, v);
    K.tone(0, { type: "sine", f0: 190, f1: 92, glide: 0.12, d: 0.26, vol: 0.34 * k });
    K.hiss(0, { type: "bandpass", f0: 900, f1: 420, vol: 0.12 * k, d: 0.1 });
    K.tone(0.12, { type: "sine", f0: 130, f1: 165, glide: 0.1, d: 0.16, vol: 0.1 * k });
  },
};
