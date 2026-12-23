// Plumps, Nadeln klappern, Tadaa, Überstülpen, Plopp (Pointe), Kichern, Ribbeln, Plumps auf die Schuhe, Lachen (Zeiten wie im Bild)
export default {
  laut: 1,
  spiel({ osc, noise }) {
    noise(0.1, 0.35, "lowpass", 500, 0.8, 0.11, 140);
    for (let i = 0; i < 4; i++) osc("square", i % 2 ? 1900 : 1500, 1200, 0.025, 0.07, 0.14 + i * 0.05);
    [523, 784].forEach((f, i) => osc("triangle", f, f, 0.14, 0.2, 0.38 + i * 0.07));
    noise(0.14, 0.45, "bandpass", 1600, 0.8, 0.61, 300);
    osc("sine", 240, 980, 0.1, 0.45, 0.73);
    [880, 1109].forEach((f, i) => osc("sine", f, f * 1.06, 0.12, 0.13, 0.85 + i * 0.07));
    osc("sawtooth", 320, 1900, 0.22, 0.12, 1.1);
    osc("sine", 420, 130, 0.09, 0.38, 1.27);
    [988, 1175, 1319].forEach((f, i) => osc("sine", f, f * 1.08, 0.08, 0.13, 1.35 + i * 0.07));
  },
};
