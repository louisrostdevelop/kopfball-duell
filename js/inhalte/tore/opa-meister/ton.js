// Drehorgel-Walzer: Mütze hoch, wup wird sie ein Ball, zwei Hüpfer, plopp (Zeiten wie im Bild)
export default {
  laut: -3,
  spiel({ osc, noise }) {
    [[0.05, 392], [0.16, 523], [0.51, 659], [0.64, 784], [0.76, 988], [0.89, 784], [1.01, 659], [1.18, 1047], [1.3, 1319]].forEach(([t, f]) => { osc("triangle", f, f, 0.17, 0.2, t); osc("square", f * 2, f * 2, 0.09, 0.03, t); });
    for (const t of [0.51, 0.76, 1.01]) osc("sine", 150, 98, 0.12, 0.3, t);
    // zweimal pumpen, dann plopp und ein Glitzern zum Zwinkern
    osc("sine", 180, 360, 0.1, 0.22, 0.25); osc("sine", 300, 640, 0.11, 0.22, 0.41);
    noise(0.1, 0.2, "bandpass", 1500, 2, 1.15); osc("sine", 260, 980, 0.07, 0.3, 1.15);
    osc("sine", 2093, 2637, 0.18, 0.07, 1.26);
  },
};
