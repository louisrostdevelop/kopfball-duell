// Zeiten wie im Bild: leises Schnarchen, die Blase steigt, der Vogel pickt, Plopp, Landung, Piepsen auf der Mütze
export default K => {
  for (const wann of [0.3, 0.66]) { K.tone(wann, { type: "triangle", f0: 95, f1: 130, glide: 0.2, d: 0.24, vol: 0.13 });
    K.hiss(wann + 0.02, { type: "bandpass", f0: 380, f1: 620, vol: 0.05, d: 0.24 }); }
  K.tone(0.55, { type: "sine", f0: 260, f1: 560, glide: 0.5, d: 0.6, vol: 0.06 });
  K.tone(1.32, { type: "sine", f0: 900, f1: 260, glide: 0.06, d: 0.1, vol: 0.2 });
  K.tone(1.6, { type: "sine", f0: 190, f1: 90, glide: 0.08, d: 0.14, vol: 0.18 });
  for (const wann of [1.8, 1.92]) K.tone(wann, { type: "sine", f0: 1700, f1: 2300, glide: 0.05, d: 0.08, vol: 0.07 });
};
