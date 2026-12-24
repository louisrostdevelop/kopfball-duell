// Straße bei Nacht: Grillen, ab und zu eine Eule in der Ferne. Kein Publikum
const GRILLE = [[0.2, 4300, -0.6], [1.5, 4650, 0.5], [2.6, 4300, -0.6]];
export default {
  publikum: 0, dauer: 4,
  takt(K, n) {
    for (const [t, f, pan] of GRILLE) for (let k = 0; k < 5; k++) K.tone(t + k * 0.055, { type: "sine", f0: f, d: 0.035, vol: 0.02, pan });
    if (n % 4 === 2) for (const [t, d] of [[0.9, 0.22], [1.35, 0.14], [1.6, 0.5]]) K.tone(t, { type: "sine", f0: 392, f1: 370, glide: d, a: 0.04, d, vol: 0.035, pan: 0.7, send: 0.5 });
  },
};
