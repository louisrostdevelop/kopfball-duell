// Watscheln, Trillerpfeife, zweimal Quak (Zeiten wie im Bild)
export default {
  laut: 4,
  spiel({ osc, noise }) {
    for (const t of [0.05, 0.2, 0.35]) osc("sine", 220, 140, 0.07, 0.25, t);
    for (const f of [2350, 2480]) osc("square", f, f * 1.02, 0.34, 0.07, 0.57);
    noise(0.34, 0.12, "bandpass", 2600, 5, 0.57);
    for (const t of [0.95, 1.12]) { osc("sawtooth", 520, 300, 0.13, 0.22, t); osc("square", 780, 470, 0.11, 0.08, t); }
  },
};
