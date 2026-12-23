// v: 0,33 Schuss der Kanone, ab 0,7 zerspringt die Kokosnuss (siehe mechanik.js)
export default {
  // Der Arm klatscht auf die Reling: nasser Schlag, Holz knarrt, Wasser spritzt
  "schiff-deck": {
    laut: -3,
    spiel(K) {
      K.tone(0, { type: "sine", f0: 150, f1: 62, glide: 0.12, d: 0.22, vol: 0.34 });
      K.hiss(0, { type: "bandpass", f0: 1300, f1: 420, vol: 0.3, d: 0.12 });
      K.hiss(0.06, { type: "highpass", f0: 2200, f1: 5200, vol: 0.12, d: 0.5 });
      K.tone(0.2, { type: "sawtooth", f0: 118, f1: 92, glide: 0.45, d: 0.5, vol: 0.035 });
      K.tone(0.34, { type: "sawtooth", f0: 168, f1: 128, glide: 0.4, d: 0.42, vol: 0.02 });
    },
  },
  "schiff-nuss": (K, v) => {
    if (v < 0.5) {   // Kanone: dumpfes Plopp mit Rauch
      K.tone(0, { type: "sine", f0: 190, f1: 48, glide: 0.16, d: 0.3, vol: 0.42 });
      K.hiss(0, { type: "lowpass", f0: 2400, f1: 260, vol: 0.3, d: 0.3 });
      K.tone(0.05, { type: "sine", f0: 520, f1: 1150, glide: 0.5, d: 0.5, vol: 0.03 });   // die Nuss pfeift davon
      return;
    }
    K.tone(0, { type: "triangle", f0: 780, f1: 420, glide: 0.04, d: 0.07, vol: 0.34 });   // zwei hohle Schalen
    K.tone(0.05, { type: "triangle", f0: 1020, f1: 560, glide: 0.04, d: 0.08, vol: 0.24 });
    K.hiss(0, { type: "bandpass", f0: 1900, f1: 900, vol: 0.2, d: 0.07 });
    K.hiss(0.05, { type: "highpass", f0: 2600, f1: 4200, vol: 0.09, d: 0.22 });
  },
  "schiff-fass": (K, v) => {
    const k = 0.5 + 0.5 * Math.min(1, v);
    K.tone(0, { type: "triangle", f0: 230, f1: 132, glide: 0.07, d: 0.18, vol: 0.4 * k });
    K.tone(0, { type: "sine", f0: 96, f1: 70, d: 0.2, vol: 0.28 * k });
    K.hiss(0, { type: "bandpass", f0: 900, f1: 500, vol: 0.14 * k, d: 0.06 });
  },
};
