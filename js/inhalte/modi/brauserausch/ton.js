// Zischen kurz vor voll, Sprudeln bei voller Flasche, Korken-Knall mit Schaum, Doppelschlag beim Konter
export default {
  "brauserausch-fast": { laut: 7, spiel: K => { K.hiss(0, { type: "highpass", f0: 4200, f1: 6500, vol: 0.05, d: 0.18 }); K.tone(0.02, { type: "sine", f0: 620, f1: 930, glide: 0.06, vol: 0.05, d: 0.08 }); } },
  "brauserausch-voll": { laut: 3, spiel: K => {
    K.hiss(0, { type: "highpass", f0: 2400, f1: 6200, vol: 0.09, d: 0.55 });
    [520, 690, 860, 640, 980].forEach((f, i) => K.tone(0.03 + i * 0.075, { type: "sine", f0: f, f1: f * 1.6, glide: 0.05, vol: 0.09, d: 0.07 }));
  } },
  "brauserausch-knall": { laut: 5.5, spiel: K => {
    K.tone(0, { type: "sine", f0: 260, f1: 900, glide: 0.035, vol: 0.42, d: 0.06 }); K.tone(0.03, { type: "sine", f0: 420, f1: 90, glide: 0.09, vol: 0.34, d: 0.13 });
    K.hiss(0.02, { type: "bandpass", f0: 1800, f1: 5200, vol: 0.24, d: 0.12 }); K.hiss(0.1, { type: "highpass", f0: 5200, f1: 2600, vol: 0.1, d: 0.7 });
  } },
  "brauserausch-konter": { laut: 6.5, spiel: K => { for (const [w, f] of [[0, 392], [0.09, 587]]) { K.tone(w, { type: "triangle", f0: f, f1: f * 1.02, glide: 0.05, vol: 0.24, d: 0.16 }); K.tone(w, { type: "sine", f0: f / 4, f1: f / 6, glide: 0.08, vol: 0.3, d: 0.1 }); } } },
};
