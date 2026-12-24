// Klang je Ereignis (Name wie k im Ereignis „modus“)
export default {
  // Schalter, dann summt die Laterne auf
  "hof-laterne": K => {
    K.tone(0, { type: "square", f0: 1900, f1: 900, glide: 0.02, d: 0.03, vol: 0.12 }); K.hiss(0, { type: "highpass", f0: 3000, f1: 3000, vol: 0.12, d: 0.03 });
    [262, 330, 392, 523].forEach((f, i) => K.tone(0.12 + i * 0.09, { type: "sine", f0: f, f1: f, glide: 0.1, d: 0.7 - i * 0.08, vol: 0.13 }));
  },
  // zwei Kreidestriche, dann ein Ruf
  "hof-matchball": K => {
    for (const t of [0, 0.16]) K.hiss(t, { type: "bandpass", f0: 2600, f1: 1500, vol: 0.22, d: 0.11 });
    K.tone(0.34, { type: "triangle", f0: 523, f1: 523, glide: 0.05, d: 0.14, vol: 0.2 }); K.tone(0.48, { type: "triangle", f0: 784, f1: 784, glide: 0.05, d: 0.34, vol: 0.24 });
  },
  // Karte: Absprung, ein langer Kreidestrich (ab 0,5 s), Landung, dann zählt der Stand weiter
  "hof-karte": K => {
    K.tone(0.12, { type: "sine", f0: 240, f1: 520, glide: 0.12, d: 0.16, vol: 0.16 });
    K.hiss(0.5, { type: "bandpass", f0: 2800, f1: 1300, vol: 0.26, d: 0.42 }); K.hiss(0.52, { type: "highpass", f0: 4200, f1: 3400, vol: 0.07, d: 0.38 });
    K.hiss(1.1, { type: "lowpass", f0: 500, f1: 160, vol: 0.4, d: 0.09 }); K.tone(1.02, { type: "triangle", f0: 659, f1: 659, glide: 0.05, d: 0.2, vol: 0.2 });
  },
  // Siegerbild: Querstrich, Fenster gehen der Reihe nach auf, die Dose landet, dann der Tusch für beide
  "hof-sieg": K => {
    K.hiss(0.3, { type: "bandpass", f0: 2600, f1: 1500, vol: 0.26, d: 0.4 });
    for (let i = 0; i < 8; i++) K.tone(0.78 + i * 0.09, { type: "sine", f0: 392 * (1 + i * 0.12), f1: 440 * (1 + i * 0.12), glide: 0.04, d: 0.09, vol: 0.08 });
    K.tone(1.1, { type: "square", f0: 1150, f1: 980, glide: 0.05, d: 0.12, vol: 0.08 }); K.tone(1.1, { type: "triangle", f0: 220, f1: 150, glide: 0.08, d: 0.16, vol: 0.3 });
    [[1.35, 523], [1.5, 659], [1.65, 784], [1.85, 1047]].forEach(([t, f], i) => { K.tone(t, { type: "triangle", f0: f, f1: f, glide: 0.05, d: i === 3 ? 0.8 : 0.16, vol: 0.24 }); K.tone(t, { type: "sine", f0: f / 2, f1: f / 2, glide: 0.05, d: i === 3 ? 0.8 : 0.16, vol: 0.18 }); });
  },
  // Fenster klappt auf
  "hof-fenster": K => {
    K.hiss(0.02, { type: "lowpass", f0: 900, f1: 300, vol: 0.3, d: 0.07 });
    K.tone(0.06, { type: "sine", f0: 587, f1: 880, glide: 0.06, d: 0.22, vol: 0.18 });
  },
};
