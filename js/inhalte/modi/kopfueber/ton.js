export default {
  // drei Ticks vor dem Dreh, jeder höher (v = 1, 2, 3)
  "kopfueber-tick": (K, v) => {
    const f = [0, 660, 830, 1050][Math.round(v)] || 660;
    K.tone(0, { type: "triangle", f0: f * 1.5, f1: f, glide: 0.03, d: 0.09, vol: 0.3 });
    K.tone(0.012, { type: "sine", f0: f / 2, d: 0.07, vol: 0.22 });
  },
  // Dreh: Rutschflöte und Wind, danach plumpsen die drei Schafe
  "kopfueber-kipp": K => {
    K.tone(0, { type: "sine", f0: 240, f1: 980, glide: 0.24, d: 0.3, vol: 0.26 });
    K.tone(0.26, { type: "sine", f0: 980, f1: 170, glide: 0.38, d: 0.42, vol: 0.26 });
    K.hiss(0, { type: "bandpass", f0: 500, f1: 2400, vol: 0.16, d: 0.55 });
    [0.66, 0.78, 0.92].forEach((t, i) => { K.tone(t, { type: "triangle", f0: 210 + i * 60, f1: 420 + i * 90, glide: 0.09, d: 0.14, vol: 0.09 }); });
  },
  "kopfueber-plumps": K => {
    K.tone(0, { type: "sine", f0: 170, f1: 58, glide: 0.12, d: 0.2, vol: 0.42 });
    K.hiss(0, { type: "lowpass", f0: 1500, f1: 300, vol: 0.2, d: 0.16 });
  },
  "kopfueber-decke": (K, v) => { K.tone(0, { type: "sine", f0: 230, f1: 110, glide: 0.07, d: 0.12, vol: 0.3 * v }); K.hiss(0, { type: "lowpass", f0: 2200, f1: 700, vol: 0.12 * v, d: 0.08 }); },
};
