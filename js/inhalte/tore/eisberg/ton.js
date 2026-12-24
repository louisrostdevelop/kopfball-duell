// Eis grollt und knackt, das Mammut bricht heraus, pustet den Gegner ein und trötet; am Ende zerspringt der Eisblock (Zeiten wie im Bild)
export default {
  laut: -5,
  spiel({ osc, noise }) {
    // Berg schiebt sich hoch, zwei Augen gehen auf, das Eis reißt in immer höheren Knacksern
    noise(0.5, 0.34, "lowpass", 140, 1, 0, 620); osc("sine", 44, 110, 0.5, 0.32, 0);
    osc("sine", 520, 780, 0.07, 0.16, 0.22); osc("sine", 700, 1050, 0.07, 0.16, 0.32);
    [0.38, 0.42, 0.46, 0.49].forEach((t, i) => { noise(0.05, 0.3, "highpass", 2400 + i * 500, 1, t); osc("square", 1400 + i * 300, 240, 0.05, 0.1, t); });
    noise(0.18, 0.55, "lowpass", 1000, 1, 0.52, 180); noise(0.35, 0.24, "highpass", 4200, 1, 0.52, 7500);
    // Rüssel holt Luft, pustet, der Gegner gefriert mit Glasklingeln
    noise(0.1, 0.16, "bandpass", 1500, 2, 0.57, 3200); noise(0.2, 0.38, "bandpass", 2600, 1, 0.67, 600);
    [2093, 2637, 3136].forEach((f, i) => osc("sine", f, f * 0.98, 0.28, 0.08, 0.84 + i * 0.04));
    // Stampfer und Törööö: kurzer Auftakt, langer Ton mit rauem Schweben, im Takt weitergestampft
    osc("sine", 95, 38, 0.22, 0.5, 0.93); for (const t of [1.11, 1.29]) osc("sine", 80, 42, 0.12, 0.32, t);
    for (const [art, f, v] of [["sawtooth", 1, 0.2], ["sawtooth", 1.015, 0.12], ["square", 1.5, 0.06]]) {
      osc(art, 392 * f, 420 * f, 0.08, v, 0.93); osc(art, 440 * f, 700 * f, 0.09, v, 1.02); osc(art, 700 * f, 720 * f, 0.15, v, 1.1); osc(art, 720 * f, 480 * f, 0.12, v, 1.24);
    }
    // Ball fliegt hoch, das Mammut plumpst in den Schnee, der Eisblock klirrt
    osc("sine", 260, 720, 0.12, 0.16, 1.29); noise(0.2, 0.34, "lowpass", 900, 1, 1.4, 160);
    osc("triangle", 520, 180, 0.07, 0.3, 1.42); noise(0.1, 0.34, "highpass", 3200, 1, 1.45, 7000);
    [2793, 3520, 4186].forEach((f, i) => osc("sine", f, f * 0.96, 0.1, 0.07, 1.46 + i * 0.03));
  },
};
