// Vorlage: Abendwiese, leises Publikum, Grillen und ab und zu ein Vogel
export default {
  publikum: 0.5,   // Gemurmel, 0 = keins, 1 = wie im Stadion
  dauer: 4,        // alle so viele Sekunden ruft das Spiel takt auf
  takt(K, n) {
    for (let i = 0; i < 6; i++) K.tone(i * 0.62, { type: "triangle", f0: 4200, f1: 4300, d: 0.05, vol: 0.02, pan: n % 2 ? 0.5 : -0.5 });
    if (n % 3 === 1) K.tone(1.4, { type: "sine", f0: 1800, f1: 2600, glide: 0.12, d: 0.16, vol: 0.05, pan: -0.3 });
  },
};
