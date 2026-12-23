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
  // Fenster klappt auf
  "hof-fenster": K => {
    K.hiss(0.3, { type: "lowpass", f0: 900, f1: 300, vol: 0.3, d: 0.07 });
    K.tone(0.34, { type: "sine", f0: 587, f1: 880, glide: 0.06, d: 0.22, vol: 0.18 });
  },
};
