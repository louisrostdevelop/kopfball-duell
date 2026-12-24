// Rakete zischt los und klettert als Tonleiter, Zündung mit offenem Akkord, Ausholen, „Bock!“ und Pfiff ins Tor; dort löst
// sich der Akkord nach oben auf, dann Prasseln und das Klingeln zum Zwinkern (Zeiten wie im Bild)
const LOS = 0.12, KNALL = 0.54, HOLT = 0.68, STOSS = 0.96, DRIN = 1.12, ZWINKERT = 1.18;
const LEITER = [392, 440, 494, 587, 659, 784, 880, 988];
const FRAGE = [294, 440, 587, 740], ANTWORT = [392, 494, 587, 784, 1175];   // D-Dur wartet, G-Dur löst auf

export default {
  laut: -10.5,
  spiel({ osc, noise }) {
    const wumms = (wann, vol) => { osc("sine", 135, 36, 0.42, vol, wann); noise(0.4, vol * 0.6, "lowpass", 1900, 0.7, wann, 240); };
    noise(0.16, 0.4, "bandpass", 700, 1, 0, 3400);
    noise(KNALL - LOS, 0.16, "highpass", 5200, 0.8, LOS, 7800);
    LEITER.forEach((f, i) => { osc("triangle", f, f, 0.1, 0.16, LOS + i * 0.052); osc("sine", f * 2, f * 2, 0.14, 0.07, LOS + i * 0.052); });
    wumms(KNALL, 0.6);
    FRAGE.forEach(f => osc("triangle", f, f, 0.36, 0.1, KNALL + 0.02));
    osc("triangle", 330, 150, 0.24, 0.2, HOLT);
    osc("square", 230, 88, 0.12, 0.28, STOSS);
    noise(0.07, 0.45, "lowpass", 1400, 1, STOSS);
    osc("sine", 700, 1700, DRIN - STOSS, 0.14, STOSS);
    wumms(DRIN, 0.8);
    ANTWORT.forEach(f => osc("triangle", f, f, 0.42, 0.1, DRIN + 0.01));
    for (let i = 0; i < 9; i++) noise(0.035, 0.16 - i * 0.012, "highpass", 3800 + (i * 1700) % 3000, 1, DRIN + 0.1 + i * 0.04);
    [1568, 2349].forEach((f, i) => osc("sine", f, f, 0.16, 0.1, ZWINKERT + i * 0.06));
  },
};
