// Geflatter, Pfeifen im Fall, Plumps, Haken klickt, die Kleine plumpst um, Schaukel quietscht, zwei Jauchzer, Salto, Kleine aufgegabelt, Plopp, Flügelschläge
export default {
  laut: 1,
  spiel({ osc, noise }) {
    for (let i = 0; i < 4; i++) noise(0.05, 0.16, "bandpass", 1500, 0.8, 0.06 + i * 0.07);
    osc("sine", 1100, 320, 0.18, 0.16, 0.26);
    osc("sine", 120, 34, 0.34, 0.85, 0.44); noise(0.28, 0.5, "lowpass", 700, 0.9, 0.44, 140);
    osc("square", 900, 500, 0.03, 0.12, 0.6); osc("triangle", 300, 90, 0.1, 0.4, 0.67);
    for (let i = 0; i < 3; i++) osc("triangle", i % 2 ? 980 : 760, i % 2 ? 700 : 1040, 0.09, 0.1, 0.71 + i * 0.25);
    osc("sine", 520, 1250, 0.2, 0.26, 0.86); osc("sine", 620, 1500, 0.16, 0.28, 1.13);
    osc("sine", 1500, 480, 0.15, 0.2, 1.26); osc("sine", 380, 900, 0.07, 0.3, 1.42);
    osc("triangle", 240, 420, 0.06, 0.2, 1.39);
  for (let i = 0; i < 3; i++) noise(0.05, 0.3, "bandpass", 620, 0.9, 1.4 + i * 0.06, 280);
  },
};
