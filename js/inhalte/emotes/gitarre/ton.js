// Zeiten wie im Bild: vier Anschläge im Takt, Absprung, Landung mit Schlussakkord
const saite = (K, wann, f, vol, d) => {
  K.tone(wann, { type: "sawtooth", f0: f, d, vol, lp: 1800, lp1: 500 });
  K.tone(wann, { type: "triangle", f0: f * 1.5, d, vol });
};
export default K => {
  for (const [i, f] of [196, 233, 262, 294].entries()) saite(K, 0.16 + i * 0.327, f, 0.09, 0.26);
  K.tone(1.32, { type: "sine", f0: 260, f1: 620, glide: 0.24, d: 0.28, vol: 0.1 });
  K.tone(1.7, { type: "sine", f0: 130, f1: 60, glide: 0.08, d: 0.14, vol: 0.2 });
  for (const f of [196, 392]) saite(K, 1.7, f, 0.1, 0.48);
  K.hiss(1.7, { type: "highpass", f0: 4500, vol: 0.06, d: 0.3 });
};
