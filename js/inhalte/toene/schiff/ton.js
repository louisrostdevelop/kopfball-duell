// Auf See: Wellen rollen heran und laufen aus, Holz knarrt, ab und zu eine Möwe oder die Schiffsglocke; das Publikum murmelt nur leise mit
export default {
  publikum: 0.35, dauer: 6, laut: -2,
  takt(K, n) {
    const s = n % 2 ? 0.45 : -0.45;
    K.hiss(0, { type: "lowpass", f0: 320, f1: 820, vol: 0.055, a: 1.3, d: 1.5, pan: s });
    K.hiss(2.3, { type: "bandpass", f0: 1100, f1: 420, vol: 0.04, a: 0.9, d: 2.4, pan: -s });
    K.hiss(3.4, { type: "highpass", f0: 3400, f1: 2300, vol: 0.012, a: 0.5, d: 1.3, pan: s });
    if (n % 2 === 0) { K.tone(1.7, { type: "sawtooth", f0: 96, f1: 78, glide: 0.5, d: 0.6, vol: 0.014, pan: 0.3 }); K.tone(1.95, { type: "sawtooth", f0: 141, f1: 118, glide: 0.4, d: 0.45, vol: 0.008, pan: 0.3 }); }
    if (n % 3 === 1) for (let i = 0; i < 3; i++) K.tone(4 + i * 0.27, { type: "triangle", f0: 1500 - i * 70, f1: 1020 - i * 50, glide: 0.18, d: 0.2, vol: 0.02 - i * 0.004, pan: 0.6 * Math.sign(s) });
    if (n % 5 === 3) for (const t of [0.6, 0.95]) { K.tone(t, { type: "sine", f0: 1320, f1: 1318, d: 1.1, vol: 0.022, pan: -0.2 }); K.tone(t, { type: "sine", f0: 3170, f1: 3166, d: 0.5, vol: 0.007, pan: -0.2 }); }
  },
};
