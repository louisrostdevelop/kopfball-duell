// Schleichschritte, Zeitung raschelt weg, die Lupe schnellt auf (Pling), Tusch zum Grinsen (Zeiten wie im Bild)
export default {
  laut: 2,
  spiel({ osc, noise }) {
    [[0.03, 196], [0.15, 233], [0.27, 277], [0.39, 262]].forEach(([t, f]) => { osc("triangle", f, f, 0.1, 0.24, t); osc("sine", 90, 60, 0.05, 0.25, t); });
    noise(0.22, 0.4, "highpass", 2400, 0.8, 0.68, 900);
    osc("sine", 420, 1500, 0.2, 0.22, 0.74); osc("triangle", 1568, 1568, 0.35, 0.14, 0.9);
    for (const f of [392, 494, 587, 784]) osc("triangle", f, f, 0.4, 0.12, 0.98);
  },
};
