// Grübeln, Birne ploppt auf, Klick und heller Akkord mit dem Zeigefinger (Zeiten wie im Bild)
export default {
  laut: -2,
  spiel(K) {
    for (const [wann, f] of [[0.04, 330], [0.13, 392], [0.22, 370]]) K.tone(wann, { type: "sine", f0: f, d: 0.09, vol: 0.12 });
    K.tone(0.32, { type: "sine", f0: 190, f1: 620, glide: 0.06, d: 0.1, vol: 0.3 });
    K.hiss(0.53, { type: "highpass", f0: 3200, f1: 3200, vol: 0.1, d: 0.03 });
    [784, 988, 1175, 1568].forEach((f, i) => K.tone(0.55 + i * 0.05, { type: "triangle", f0: f, d: 0.45, vol: 0.12 }));
  },
};
