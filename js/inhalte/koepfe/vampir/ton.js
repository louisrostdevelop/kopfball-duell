// Zeiten: der Schuss beginnt mit gut 0,3 s Zeitlupe, danach läuft die Uhr des Halms (Mündung nach 1,25 s, Schuss nach 1,45 s)
export default {
  super: {
    laut: -1,
    spiel(K) {
      K.hiss(0, { type: "bandpass", f0: 500, f1: 2600, vol: 0.35, d: 0.5 });                                    // ansaugen
      for (let k = 0; k < 7; k++) K.tone(0.5 + k * 0.1, { type: "sine", f0: 260 + k * 45, f1: 420 + k * 60, glide: 0.07, d: 0.09, vol: 0.16 });   // gluckert durch den Halm
      K.tone(1.22, { type: "triangle", f0: 620, f1: 1500, glide: 0.22, d: 0.24, vol: 0.16 });                   // Mündung bläht sich, pfeift
      K.tone(1.46, { type: "sine", f0: 520, f1: 90, glide: 0.09, d: 0.16, vol: 0.5 });                          // plopp
      K.hiss(1.46, { type: "bandpass", f0: 1800, f1: 500, vol: 0.4, d: 0.22 });
    },
  },
  treffer(K) {   // Quietschen auf dem Saft, Klecks
    K.tone(0, { type: "triangle", f0: 1250, f1: 780, glide: 0.12, d: 0.14, vol: 0.14 }); K.tone(0.13, { type: "triangle", f0: 1050, f1: 1450, glide: 0.1, d: 0.12, vol: 0.12 });
    K.hiss(0.02, { type: "lowpass", f0: 1400, f1: 300, vol: 0.4, d: 0.2 });
  },
  meister(K) {   // schlürft leer, bläst wieder voll, Tröte
    for (let k = 0; k < 5; k++) K.tone(k * 0.1, { type: "sine", f0: 240 + k * 60, f1: 420 + k * 80, glide: 0.07, d: 0.09, vol: 0.18 });
    K.hiss(0.62, { type: "bandpass", f0: 400, f1: 2200, vol: 0.3, d: 0.35 });
    [523, 659, 784, 1047].forEach((f, k) => { K.tone(1 + k * 0.09, { type: "square", f0: f, f1: f, d: 0.14, vol: 0.07 }); K.tone(1 + k * 0.09, { type: "triangle", f0: f, f1: f, d: 0.3, vol: 0.14 }); });
  },
};
