// Hühnerhof als Maschine: Gackern (quäkende Säge), Getriebe, goldenes „Dong“, Knacks und ein Dreiklang zum Schlüpfen (Zeiten wie im Bild)
export default {
  laut: -9,
  spiel({ osc, noise }) {
    const gack = (t, von, bis, d, v = 0.3) => { osc("sawtooth", von, bis, d, v, t); osc("square", von * 2, bis * 2, d, v * 0.3, t); };
    // Landen, zuschnappen, schlucken
    osc("sine", 120, 42, 0.2, 0.7, 0.1); noise(0.1, 0.3, "lowpass", 700, 1, 0.1);
    gack(0.02, 420, 620, 0.07);
    osc("square", 1300, 600, 0.05, 0.16, 0.19); osc("sine", 460, 100, 0.14, 0.5, 0.365);
    // Das Getriebe rattert immer schneller hoch, dann ploppt das Ei heraus
    for (let i = 0; i < 6; i++) osc("square", 170 + i * 45, 150 + i * 45, 0.025, 0.14, 0.44 + i * 0.02 - i * i * 0.0008);
    osc("sine", 260, 1200, 0.1, 0.55, 0.55); noise(0.12, 0.2, "highpass", 3000, 1, 0.55);
    // Dong auf dem Rasen, Hammer auf Gold, Bruch
    osc("sine", 190, 70, 0.12, 0.45, 0.7);
    for (const [f, v] of [[1180, 0.2], [2950, 0.1]]) osc("triangle", f, f, 0.3, v, 0.795);
    noise(0.05, 0.5, "bandpass", 1800, 1, 0.795); noise(0.09, 0.4, "bandpass", 900, 1.5, 0.84, 2600);
    // Pointe: Schale platzt, Dreiklang steigt auf, das Spiegelei klatscht
    noise(0.22, 0.6, "highpass", 1800, 1, 0.925, 5000); osc("sine", 140, 45, 0.25, 0.6, 0.925);
    [784, 988, 1175, 1568].forEach((f, i) => osc("triangle", f, f, 0.34, 0.2, 0.93 + i * 0.045));
    noise(0.1, 0.55, "lowpass", 1000, 1, 1.12, 250); osc("sine", 330, 80, 0.13, 0.45, 1.12);
    // Ga-gack, ga-gaaack! Das Huhn rennt, das Küken schwirrt piepsend ab
    gack(1.0, 400, 360, 0.05, 0.2); gack(1.17, 400, 360, 0.05, 0.24); gack(1.24, 430, 760, 0.17, 0.34);
    noise(0.18, 0.2, "bandpass", 700, 0.8, 1.25, 1800);
    for (let i = 0; i < 3; i++) osc("sine", 2200 + i * 250, 3000 + i * 250, 0.05, 0.18, 1.32 + i * 0.06);
    noise(0.2, 0.25, "bandpass", 900, 0.8, 1.33, 2600); osc("sine", 520, 160, 0.1, 0.2, 1.45);
  },
};
