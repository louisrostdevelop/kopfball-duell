// Rad quietscht immer schneller, Licht klingelt, Fell plustert sich, POFF, Reifen schwirrt im Takt, er rollt davon, Kabel macht Boing, Birne hüpft hinterher
export default {
  laut: 0,
  spiel({ osc, noise }) {
    for (const t of [0.12, 0.27, 0.37, 0.44]) osc("triangle", 500 + t * 900, 760 + t * 1300, 0.05, 0.16, t);
    osc("sawtooth", 70, 210, 0.3, 0.07, 0.2);
    for (const f of [1046, 1568]) osc("sine", f, f, 0.4, 0.13, 0.5);
    osc("sine", 240, 720, 0.11, 0.2, 0.61);
    noise(0.28, 0.5, "lowpass", 1500, 0.8, 0.72, 260); osc("sine", 170, 60, 0.28, 0.65, 0.72);
    for (const t of [0.82, 1]) osc("triangle", 300, 520, 0.12, 0.18, t);
    noise(0.36, 0.26, "bandpass", 500, 0.9, 1.18, 1900);
    osc("triangle", 150, 620, 0.14, 0.3, 1.24);
    for (const t of [1.41, 1.57]) osc("sine", 880, 1240, 0.06, 0.13, t);
  },
};
