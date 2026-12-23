// Winterdorf: wenig Publikum, leiser Wind, ferne Schlittenglöckchen, ab und zu Kirchenglocke und knirschender Schnee
export default {
  publikum: 0.55,
  dauer: 5,
  takt(K, n) {
    K.hiss(0, { type: "bandpass", f0: 420, f1: 760, vol: 0.022, d: 2.4 });
    K.hiss(2.5, { type: "bandpass", f0: 760, f1: 380, vol: 0.02, d: 2.3 });
    if (n % 2 === 0) for (let i = 0; i < 8; i++) K.tone(0.6 + i * 0.28, { type: "sine", f0: i % 2 ? 3136 : 2637, f1: i % 2 ? 3136 : 2637, d: 0.12, vol: 0.012 + 0.003 * Math.min(i, 7 - i), pan: -0.6 + i * 0.17 });   // Schlitten zieht vorbei
    if (n % 4 === 1) for (const w of [0.8, 2.6]) { K.tone(w, { type: "sine", f0: 523, f1: 523, d: 1.6, vol: 0.03, pan: 0.5 }); K.tone(w, { type: "sine", f0: 1255, f1: 1255, d: 0.7, vol: 0.011, pan: 0.5 }); }   // Kirchturm
    if (n % 4 === 3) for (let i = 0; i < 4; i++) K.hiss(1 + i * 0.42, { type: "bandpass", f0: 2400, f1: 1500, vol: 0.018, d: 0.09 });   // Schritte im Schnee
  },
};
