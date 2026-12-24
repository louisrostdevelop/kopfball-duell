// Umgebung der Raumstation: tiefes Summen der Lüftung, ab und zu Computer-Piepser, ein Funkspruch und das Saugen des Roboters
export default {
  publikum: 0.35,   // Fans sind nur über Funk dabei
  dauer: 4,
  takt(K, n) {
    // Lüftung: zwei fast gleiche tiefe Töne schweben langsam gegeneinander, die Abschnitte überlappen
    K.tone(0, { type: "sine", f0: 72, f1: 74, glide: 2, a: 0.9, h: 2.4, d: 1.5, vol: 0.05 }); K.tone(0, { type: "sine", f0: 108.6, f1: 108, glide: 2, a: 0.9, h: 2.4, d: 1.5, vol: 0.022 });
    K.hiss(0, { type: "lowpass", f0: 260, f1: 340, vol: 0.022, a: 0.9, h: 2.4, d: 1.4 });
    // Computer: kurze Tonfolge, jedes Mal eine andere
    if (n % 2) [[0, 4, 7], [7, 4, 9], [0, 7, 12], [12, 9, 4]][(n >> 1) % 4].forEach((h, i) => K.tone(1.1 + i * 0.13, { type: "sine", f0: 880 * Math.pow(2, h / 12), d: 0.09, vol: 0.02, pan: n % 4 > 1 ? 0.6 : -0.6 }));
    // Funk von der Raumfahrerin: Knacken, Gebrabbel, Piep
    if (n % 5 === 3) { K.hiss(2.2, { type: "bandpass", f0: 1800, vol: 0.02, d: 0.7 }); [420, 520, 380, 610, 470].forEach((f, i) => K.tone(2.3 + i * 0.1, { type: "triangle", f0: f, f1: f * 1.2, glide: 0.07, d: 0.08, vol: 0.022, pan: 0.5 })); K.tone(2.95, { type: "sine", f0: 1500, d: 0.09, vol: 0.022, pan: 0.5 }); }
    // Der Roboter saugt links
    if (n % 5 === 0) K.hiss(0.6, { type: "bandpass", f0: 500, f1: 900, vol: 0.026, a: 0.4, h: 0.6, d: 0.6 });
  },
};
