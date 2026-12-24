// Fang: Leder in weichem Schnee. Haufen: gedämpftes Stapfen. Winken: zwei Glöckchen als Vorwarnung. Wurf: Schwung und Pfiff
export default {
  "winterdorf-hand": (K, v) => {
    K.tone(0, { type: "sine", f0: 210, f1: 95, glide: 0.1, d: 0.16, vol: 0.34 * Math.min(1.2, 0.6 + v * 0.5) });
    K.hiss(0, { type: "lowpass", f0: 2600, f1: 500, vol: 0.2, d: 0.14 });
  },
  "winterdorf-haufen": (K, v) => {
    const l = Math.min(1.1, 0.4 + v * 0.6);
    K.hiss(0, { type: "bandpass", f0: 1500, f1: 420, vol: 0.26 * l, d: 0.2 });
    K.hiss(0.05, { type: "highpass", f0: 5200, f1: 3400, vol: 0.05 * l, d: 0.16 });
    K.tone(0, { type: "sine", f0: 130, f1: 62, glide: 0.1, d: 0.14, vol: 0.2 * l });
  },
  "winterdorf-winkt": K => [1568, 2093, 1568, 2093].forEach((f, i) => {
    K.tone(i * 0.13, { type: "sine", f0: f, f1: f, d: 0.22, vol: 0.085 });
    K.tone(i * 0.13, { type: "sine", f0: f * 2.76, f1: f * 2.76, d: 0.09, vol: 0.03 });
  }),
  "winterdorf-wurf": K => {
    K.hiss(0, { type: "bandpass", f0: 500, f1: 2200, vol: 0.2, d: 0.24 });
    K.tone(0, { type: "triangle", f0: 330, f1: 880, glide: 0.18, d: 0.24, vol: 0.15 });
  },
};
