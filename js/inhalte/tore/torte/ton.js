// Knarren und Abschuss, Pfeifen im Sturz, Platsch, Kichern beim Auftauchen, Happs mit Schlürfen, zweimal Mampfen, Schluck, Hicks (Zeiten wie im Bild)
export default {
  laut: 0,
  spiel({ osc, noise }) {
    osc("sawtooth", 90, 150, 0.12, 0.08, 0.04);
    osc("triangle", 150, 640, 0.16, 0.34, 0.2);
    osc("sine", 1300, 420, 0.1, 0.13, 0.33);
    noise(0.26, 0.75, "lowpass", 1100, 0.8, 0.43, 180);
    osc("sine", 150, 42, 0.22, 0.6, 0.43);
    for (const wann of [0.56, 0.66, 0.76]) osc("sine", 620, 880, 0.06, 0.2, wann);
    osc("sine", 240, 950, 0.1, 0.26, 0.87);
    noise(0.17, 0.35, "bandpass", 700, 2, 0.88, 2600);
    for (const wann of [1.05, 1.17]) { noise(0.09, 0.5, "bandpass", 900, 1.5, wann, 350); osc("sine", 210, 120, 0.07, 0.3, wann); }
    osc("sine", 520, 110, 0.08, 0.5, 1.29);
    osc("triangle", 430, 1250, 0.07, 0.42, 1.38);
  },
};
