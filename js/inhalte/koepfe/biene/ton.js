// Fanfare, dann summen die Hofbienen mit der Rolle davon; Abwehr: ein klebriges Plopp; Meister: königlicher Tusch
const summen = (K, wann, d, f, vol) => { K.osc("sawtooth", f, f * 1.25, d, vol, wann); K.osc("sawtooth", f * 1.02, f * 1.22, d, vol * 0.7, wann); };
export default {
  super: { laut: 1, spiel(K) {
    [[0, 523], [0.1, 523], [0.2, 784]].forEach(([w, f]) => { K.tone(w, { type: "square", f0: f, f1: f, d: w ? 0.16 : 0.09, vol: 0.09 }); K.tone(w, { type: "triangle", f0: f / 2, f1: f / 2, d: 0.14, vol: 0.12 }); });
    summen(K, 0.35, 0.6, 165, 0.05); K.noise(0.55, 0.12, "lowpass", 320, 0.8, 0.35, 700);
  } },
  treffer: K => { K.tone(0, { type: "sine", f0: 240, f1: 90, glide: 0.12, d: 0.16, vol: 0.3 }); K.noise(0.18, 0.22, "bandpass", 500, 3, 0.02, 1500); K.tone(0.2, { type: "sine", f0: 300, f1: 620, glide: 0.09, d: 0.12, vol: 0.16 }); },
  meister: K => { [[0, 392], [0.14, 523], [0.28, 659], [0.42, 784], [1, 1047]].forEach(([w, f]) => { K.tone(w, { type: "square", f0: f, f1: f, d: w === 1 ? 0.5 : 0.18, vol: 0.09 }); K.tone(w, { type: "triangle", f0: f / 2, f1: f / 2, d: 0.3, vol: 0.14 }); }); summen(K, 0.3, 0.65, 180, 0.04); },
};
