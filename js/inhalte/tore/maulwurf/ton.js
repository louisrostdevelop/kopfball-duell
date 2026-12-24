// Plopp, Reißen, Plumps, Schnarchen, Schaf bricht durch und plumpst auf den Bauch, Mäh, Knurren, Decke zu, Ball ploppt (Zeiten wie im Bild)
export default {
  laut: 0,
  spiel({ osc, noise }) {
    osc("sine", 160, 620, 0.09, 0.4, 0.02);
    noise(0.2, 0.45, "bandpass", 700, 0.8, 0.14, 2600);
    osc("sine", 120, 48, 0.2, 0.45, 0.46);
    osc("sawtooth", 62, 96, 0.2, 0.16, 0.51); noise(0.2, 0.25, "bandpass", 420, 3, 0.51, 760);
    osc("sine", 1200, 300, 0.1, 0.35, 0.72);
    osc("sine", 150, 45, 0.22, 0.7, 0.82); osc("triangle", 420, 980, 0.1, 0.26, 0.84);
    for (let i = 0; i < 5; i++) osc("sawtooth", 470 - i * 12, 400 - i * 12, 0.045, 0.3, 0.95 + i * 0.036);
    osc("sawtooth", 130, 84, 0.12, 0.2, 1.13);
    noise(0.14, 0.35, "bandpass", 1500, 0.8, 1.24, 500);
    osc("sine", 220, 760, 0.08, 0.35, 1.42);
  },
};
