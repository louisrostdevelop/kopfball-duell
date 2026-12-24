// Stahl, Riegel und die aufschwingende Tresortür
const stahl = (K, wann, vol, f = 1) => { K.hiss(wann, { type: "lowpass", f0: 1500, f1: 240, vol: vol * 1.3, d: 0.12 }); for (const [h, v, d] of [[147, 1, 0.5], [392, 0.5, 0.34], [811, 0.3, 0.22], [1490, 0.16, 0.14]]) K.tone(wann, { type: "sine", f0: h * f, f1: h * f * 0.985, vol: vol * v, d }); };
const muenzen = (K, wann, n) => { for (let i = 0; i < n; i++) K.tone(wann + i * 0.055, { type: "triangle", f0: 1900 + (i * 467) % 1500, vol: 0.07, d: 0.14, pan: ((i * 3) % 5) / 5 - 0.4 }); };
export default {
  "tresorknacker-dumpf": K => stahl(K, 0, 0.16, 0.8),
  "tresorknacker-treffer": K => stahl(K, 0, 0.26),
  // Lichtgitter: gläserner Doppelton, leiser als alles, was Stahl ist
  "tresorknacker-gitter": K => { for (const [w, f, v] of [[0, 1175, 0.09], [0.05, 1760, 0.07]]) K.tone(w, { type: "sine", f0: f, f1: f * 0.98, vol: v, d: 0.22 }); K.hiss(0, { type: "highpass", f0: 5200, vol: 0.04, d: 0.05 }); },
  "tresorknacker-riegel": K => { stahl(K, 0, 0.26, 1.12); K.hiss(0.03, { type: "highpass", f0: 2600, vol: 0.3, d: 0.05 }); for (const [w, f] of [[0.05, 1300], [0.17, 980], [0.27, 1150]]) K.tone(w, { type: "square", f0: f, f1: f * 0.7, vol: 0.07, d: 0.07, lp: 3200 }); },
  "tresorknacker-stufe": K => { K.tone(0, { type: "sawtooth", f0: 62, f1: 44, vol: 0.16, a: 0.03, h: 0.16, d: 0.14, lp: 420 }); K.hiss(0, { type: "bandpass", f0: 420, f1: 260, q: 1.4, vol: 0.16, a: 0.03, h: 0.14, d: 0.14, flutter: 24 }); K.tone(0.3, { type: "sine", f0: 96, f1: 52, vol: 0.26, d: 0.14 }); },
  "tresorknacker-tick": K => { K.hiss(0, { type: "highpass", f0: 3200, vol: 0.2, d: 0.03 }); K.tone(0, { type: "square", f0: 1040, vol: 0.08, d: 0.05, lp: 4000 }); K.tone(0.09, { type: "sine", f0: 180, f1: 90, vol: 0.24, d: 0.09 }); },
  "tresorknacker-auf": K => {
    for (let i = 0; i < 5; i++) K.tone(i * 0.045, { type: "square", f0: 700 + i * 60, vol: 0.05, d: 0.03, lp: 3600 });
    stahl(K, 0.24, 0.3, 0.7); K.hiss(0.26, { type: "lowpass", f0: 300, f1: 1600, vol: 0.34, a: 0.3, d: 0.8 });
    [523, 659, 784, 1047].forEach((f, i) => K.tone(0.5 + i * 0.09, { type: "triangle", f0: f, vol: 0.17, d: i === 3 ? 0.7 : 0.22 })); muenzen(K, 0.95, 5);
  },
  "tresorknacker-riesig": K => { [392, 523, 659, 784].forEach((f, i) => K.tone(i * 0.08, { type: "triangle", f0: f, vol: 0.18, d: i === 3 ? 0.6 : 0.2 })); K.tone(0, { type: "sine", f0: 70, f1: 180, glide: 0.5, vol: 0.3, d: 0.5 }); },
  "tresorknacker-krach": K => { stahl(K, 0, 0.34, 0.62); K.tone(0, { type: "sine", f0: 90, f1: 34, vol: 0.5, d: 0.4 }); muenzen(K, 0.18, 14); },
};
