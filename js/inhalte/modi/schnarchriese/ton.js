// Schnarchen im Atemtakt: Einatmen rasselt tief, Luftanhalten ploppt, Ausatmen pfeift mit Wind. Nach einem Tor niest er.
export default {
  "schnarchriese-ein": { laut: -3, spiel: K => {
    K.hiss(0, { type: "bandpass", f0: 170, f1: 420, q: 2.2, vol: 0.34, a: 0.5, h: 0.9, d: 0.45, flutter: 23 });
    K.tone(0.1, { type: "sawtooth", f0: 46, f1: 62, glide: 1.6, vol: 0.1, a: 0.4, h: 0.9, d: 0.4, lp: 240 });
  } },
  "schnarchriese-halt": { laut: -4, spiel: K => { K.tone(0, { type: "sine", f0: 210, f1: 520, glide: 0.06, vol: 0.22, d: 0.09 }); } },
  "schnarchriese-aus": { laut: -2, spiel: K => {
    K.hiss(0, { type: "bandpass", f0: 1300, f1: 460, q: 0.8, vol: 0.2, a: 0.22, h: 1.2, d: 1, flutter: 6 });
    K.tone(0.12, { type: "sine", f0: 880, f1: 415, glide: 2, vol: 0.05, a: 0.25, h: 1, d: 0.8 });
  } },
  "schnarchriese-hatschi": { laut: 1, spiel: K => {
    K.hiss(0, { type: "highpass", f0: 3200, f1: 1500, vol: 0.2, d: 0.16 });
    K.hiss(0.05, { type: "lowpass", f0: 2600, f1: 240, q: 0.8, vol: 0.42, a: 0.01, d: 0.5 });
    K.tone(0.04, { type: "triangle", f0: 300, f1: 95, glide: 0.25, vol: 0.26, d: 0.3 });
    for (const [w, v] of [[0.75, 0.16], [0.95, 0.12], [1.2, 0.08]]) K.hiss(w, { type: "lowpass", f0: 700, f1: 160, vol: v, a: 0.02, d: 0.22 });
  } },
};
