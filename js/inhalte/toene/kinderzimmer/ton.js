// Kinderzimmer bei Nacht: kaum Publikum, eine Wanduhr tickt, eine Spieluhr spielt leise, ab und zu kullert eine Murmel
const LIED = [[659, 784, 1047, 784], [698, 880, 1047, 880], [587, 784, 988, 784], [659, 784, 1047, 1319]];   // je Durchgang ein Takt der Spieluhr

export default {
  publikum: 0.25, dauer: 4,
  takt(K, n) {
    for (let i = 0; i < 4; i++) K.tone(i, { type: "triangle", f0: i % 2 ? 1500 : 1900, f1: i % 2 ? 1300 : 1700, d: 0.03, vol: 0.022, pan: -0.5 });
    if (n % 8 < 4) LIED[n % 4].forEach((f, i) => { K.tone(i * 0.9 + 0.05, { type: "sine", f0: f, f1: f, d: 0.7, vol: 0.03, pan: 0.35 }); K.tone(i * 0.9 + 0.05, { type: "sine", f0: f * 3, f1: f * 3, d: 0.18, vol: 0.008, pan: 0.35 }); });
    if (n % 5 === 4) for (let i = 0; i < 9; i++) K.tone(1.2 + i * 0.13, { type: "triangle", f0: 1100 + (i % 3) * 120, f1: 1000 + (i % 3) * 120, d: 0.025, vol: 0.016, pan: -0.3 + i * 0.08 });
  },
};
