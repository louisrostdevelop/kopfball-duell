// Nasses Gummi in vier Akten: Glucksen, Schmatzen, drei Pustestöße mit quietschender Blase, Plopp. Zeiten wie im Bild
export default {
  laut: -6.5,
  spiel({ osc, noise }) {
    // Rasen bricht auf, drei Blubberer steigen hoch: die Stimme der Krake
    noise(0.35, 0.34, "lowpass", 280, 1, 0.02, 110);
    for (let k = 0; k < 3; k++) osc("sine", 130 + k * 50, 360 + k * 110, 0.08, 0.24, 0.05 + k * 0.07);
    // Wurf, Haps, zweimal schmatzen
    osc("triangle", 300, 800, 0.1, 0.09, 0.27);
    osc("sine", 460, 90, 0.12, 0.34, 0.4);
    for (let k = 0; k < 2; k++) { noise(0.06, 0.3, "bandpass", 850 - k * 200, 4, 0.44 + k * 0.06, 380); osc("sine", 210 - k * 40, 110, 0.05, 0.18, 0.44 + k * 0.06); }
    // drei Atemstöße, jeder höher: Luft und Gummi
    for (let k = 0; k < 3; k++) { osc("triangle", 220 * 1.5 ** k, 330 * 1.5 ** k, 0.08, 0.17, 0.55 + k * 0.087); noise(0.08, 0.1, "bandpass", 1400 + k * 700, 2, 0.55 + k * 0.087, 2600 + k * 900); }
    // die pralle Blase quietscht, dann ein Wimpernschlag Stille
    osc("triangle", 1250, 1750, 0.11, 0.06, 0.81); osc("sine", 1290, 1840, 0.11, 0.06, 0.81);
    // PLOPP: heller Korken, tiefer Bauch, nasser Klatscher
    osc("sine", 1400, 90, 0.11, 0.55, 0.95); osc("sine", 170, 48, 0.24, 0.6, 0.955);
    noise(0.1, 0.45, "bandpass", 1500, 1, 0.95, 400); noise(0.12, 0.3, "lowpass", 1000, 2, 1.03, 220);
    // der Ball federt auf dem Kopf aus, dann zwinkert sie: zwei helle Töne
    osc("sine", 190, 380, 0.09, 0.24, 1.11); osc("sine", 240, 440, 0.07, 0.15, 1.2);
    osc("triangle", 880, 890, 0.08, 0.12, 1.25); osc("triangle", 1319, 1330, 0.13, 0.12, 1.32);
    // die Restblase des Gegners platzt, die Krake taucht mit ihren Blubberern rückwärts ab, das Loch gluckst zu
    osc("sine", 1500, 500, 0.05, 0.16, 1.42); noise(0.14, 0.2, "lowpass", 500, 1, 1.41, 160);
    osc("sine", 520, 170, 0.07, 0.2, 1.42); osc("sine", 380, 110, 0.07, 0.24, 1.48); osc("sine", 160, 620, 0.06, 0.32, 1.54);
  },
};
