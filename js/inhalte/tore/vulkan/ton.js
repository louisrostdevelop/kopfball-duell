// Drei Atemzüge, jeder höher und praller, dann Stille und PLOPP; der Ball pfeift herunter, der Gegner hustet, der Vulkan rülpst (Zeiten wie im Bild)
export default {
  laut: -11,
  spiel({ osc, noise }) {
    noise(0.25, 0.5, "lowpass", 200, 1, 0, 800); osc("sine", 55, 90, 0.2, 0.5);   // bricht aus dem Rasen
    [0.2, 0.32, 0.44].forEach((z, n) => {   // Luft anhalten: Quietschen und Dampf
      osc("sawtooth", 95 + n * 45, 150 + n * 65, 0.1, 0.12, z); osc("sine", 240 + n * 130, 380 + n * 190, 0.1, 0.22, z);
      noise(0.09, 0.14 + n * 0.05, "highpass", 3200, 0.8, z + 0.02, 5200);
    });
    osc("sine", 220, 1500, 0.07, 0.65, 0.63); osc("sine", 95, 32, 0.45, 0.85, 0.64); noise(0.5, 0.5, "lowpass", 1700, 0.8, 0.64, 220);   // PLOPP und Ausbruch
    [260, 340, 230, 390].forEach((f, n) => osc("sine", f, f * 1.9, 0.05, 0.2, 0.71 + n * 0.055));   // Lava blubbert
    osc("sine", 1700, 480, 0.24, 0.14, 0.67);   // Ball pfeift herunter
    osc("triangle", 430, 150, 0.12, 0.55, 0.92); noise(0.14, 0.3, "bandpass", 900, 0.8, 0.92, 300); osc("triangle", 380, 170, 0.08, 0.2, 1.12);   // Tock, Hopser
    osc("sawtooth", 112, 58, 0.18, 0.32, 1.13); osc("square", 80, 50, 0.18, 0.12, 1.14); noise(0.2, 0.16, "bandpass", 700, 0.7, 1.16, 1500);   // Rülpser, Rauchring
    [1.25, 1.34].forEach(z => { noise(0.055, 0.4, "bandpass", 1300, 1.6, z, 600); osc("triangle", 330, 190, 0.05, 0.18, z); });   // Hust, hust
    osc("triangle", 460, 90, 0.1, 0.2, 1.42);   // taucht ab
  },
};
