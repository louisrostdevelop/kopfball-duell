// Heulender Wind saugt beide ein, Plopp, die Drehorgel spielt Walzer und leiert aus, der Wirbel saust ins Netz (Zeiten wie im Bild)
const MELODIE = [784, 1047, 1319, 1568, 1319, 1047], BASS = [262, 523, 523, 196, 494, 494], ACHTEL = 0.085;
const orgel = (osc, f, dauer, t, ende = f) => { osc("square", f, ende, dauer, 0.07, t); osc("triangle", f * 1.006, ende, dauer, 0.13, t); osc("sine", f * 2, ende * 2, dauer, 0.05, t); };

export default {
  laut: -6,
  spiel({ osc, noise }) {
    noise(0.58, 0.5, "bandpass", 240, 2.2, 0, 1900); osc("sine", 170, 620, 0.55, 0.13);
    for (const t of [0.08, 0.17]) osc("sine", 260 + t * 500, 1050 + t * 900, 0.15, 0.22, t);
    osc("sine", 95, 40, 0.3, 0.6, 0.55); noise(0.1, 0.3, "highpass", 3000, 1, 0.55);
    MELODIE.forEach((f, i) => { orgel(osc, f, 0.08, 0.6 + i * ACHTEL); osc("triangle", BASS[i], BASS[i], 0.09, 0.22, 0.6 + i * ACHTEL); });
    orgel(osc, 1047, 0.17, 1.11, 420);
    osc("sine", 110, 45, 0.2, 0.45, 1.21); noise(0.25, 0.45, "bandpass", 700, 1.4, 1.21, 3200); osc("sine", 420, 1500, 0.22, 0.14, 1.23);
    osc("sine", 150, 60, 0.12, 0.45, 1.37); osc("sine", 600, 1300, 0.06, 0.2, 1.46);
  },
};
