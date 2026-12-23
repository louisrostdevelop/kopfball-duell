// Pfanne plumpst und brutzelt, ein Korn ploppt, das andere macht nur pff, der Ball kichert, POPP, Wurf, Kerlchen landet beim Gegner, Rutsch, Puff und ein trockenes Tock
export default {
  laut: -9.5,
  spiel({ osc, noise }) {
    osc("triangle", 210, 90, 0.14, 0.4, 0.19); noise(0.6, 0.12, "highpass", 4200, 0.6, 0.2);
    osc("sine", 520, 1040, 0.07, 0.35, 0.34); noise(0.04, 0.25, "highpass", 2600, 1, 0.34); noise(0.08, 0.16, "bandpass", 900, 1, 0.44, 400);
    [0.52, 0.58, 0.64, 0.7, 0.75].forEach((t, i) => osc("triangle", 520 + i * 70, 400 + i * 70, 0.045, 0.22, t));
    osc("sine", 170, 48, 0.4, 0.8, 0.82); noise(0.22, 0.6, "bandpass", 1300, 0.7, 0.82, 350); osc("sine", 420, 1500, 0.1, 0.35, 0.82);
    osc("sine", 380, 820, 0.09, 0.18, 1.02); osc("sine", 600, 1250, 0.07, 0.3, 1.15); osc("sine", 900, 260, 0.13, 0.3, 1.29); noise(0.12, 0.35, "lowpass", 1400, 0.7, 1.42, 400);
    osc("triangle", 330, 240, 0.05, 0.4, 1.47);
  },
};
