// Klang je eigenem Bauteil. Die Maschine meldet ihre drei Wendepunkte über v (mechanik.js): 1 Vorwarnung, 2 Stecker raus, 3 alles landet
const alarm = K => {   // zwei weiche Hupen im Takt des Blinkens (alle 0,8 s), dazu das Ruckeln am Stecker
  for (const [w, f] of [[0, 440], [0.8, 440], [1.6, 554]]) for (const [d, g] of [[0, 1], [0.2, 1.335]]) K.tone(w + d, { type: "triangle", f0: f * g, d: 0.2, vol: 0.15 });
  for (const w of [1.18, 1.42, 1.66, 1.88]) K.hiss(w, { type: "bandpass", f0: 900, f1: 500, vol: 0.09, d: 0.06 });
};
const plopp = K => {   // Plopp, die Maschine läuft aus, alles gleitet nach oben
  K.tone(0, { type: "sine", f0: 260, f1: 900, glide: 0.07, d: 0.12, vol: 0.34 });
  K.tone(0.05, { type: "sawtooth", f0: 190, f1: 48, glide: 0.7, d: 0.75, vol: 0.07 });
  [523, 659, 784, 1047, 1319].forEach((f, i) => K.tone(0.18 + i * 0.11, { type: "sine", f0: f, f1: f * 1.05, glide: 0.4, d: 0.55, vol: 0.08, pan: (i % 2 ? 1 : -1) * 0.4 }));
};
const landung = K => {   // Klick, die Maschine springt an, dumpfer Plumps
  K.hiss(0, { type: "highpass", f0: 2600, f1: 1800, vol: 0.14, d: 0.04 });
  K.tone(0.02, { type: "triangle", f0: 90, f1: 260, glide: 0.32, d: 0.4, vol: 0.12 });
  K.tone(0.26, { type: "sine", f0: 150, f1: 52, glide: 0.14, d: 0.26, vol: 0.36 }); K.hiss(0.26, { type: "lowpass", f0: 700, f1: 200, vol: 0.2, d: 0.16 });
};
export default {
  "station-null": (K, v) => (v < 1.5 ? alarm : v < 2.5 ? plopp : landung)(K),
  // Ball prallt an der schwebenden Kiste ab: hohles Holz mit Nachhall
  "station-kiste": (K, v) => { K.tone(0, { type: "triangle", f0: 330, f1: 170, glide: 0.09, d: 0.16, vol: 0.3 * Math.min(1.2, v) }); K.tone(0.01, { type: "sine", f0: 820, f1: 780, d: 0.24, vol: 0.07 }); K.hiss(0, { type: "bandpass", f0: 1300, f1: 600, vol: 0.12, d: 0.06 }); },
};
