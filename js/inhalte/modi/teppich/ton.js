// Klänge des Teppichs. Der Zug (reißen, sausen) und das Einwickeln (Wickelgeräusch, Boing, drei Lacher der Hofkapelle) sind die lautesten
export default {
  // Vorhang rauscht auf, Pauken, Fanfare; beim Stolpern (1,75 s) rutscht der letzte Ton ab, dann sitzt die Krone wieder
  "teppich-auftritt": K => {
    K.hiss(0.3, { type: "bandpass", f0: 400, f1: 1500, q: 0.7, vol: 0.22, a: 0.2, d: 0.8, flutter: 14 });
    for (let i = 0; i < 5; i++) K.tone(0.35 + i * 0.09, { type: "sine", f0: 92, f1: 70, d: 0.12, vol: 0.14 + i * 0.05 });
    [[0.95, 392], [1.13, 392], [1.31, 523], [1.49, 659]].forEach(([t, f]) => { K.tone(t, { type: "sawtooth", f0: f, d: 0.17, vol: 0.12, voices: 2, lp: 2400 }); K.tone(t, { type: "sawtooth", f0: f / 2, d: 0.17, vol: 0.07, lp: 1400 }); });
    K.tone(1.75, { type: "sawtooth", f0: 659, f1: 180, glide: 0.5, d: 0.55, vol: 0.12, lp: 2000 }); K.tone(2.42, { type: "sine", f0: 120, f1: 48, d: 0.16, vol: 0.34 });
    [1568, 2093].forEach((f, i) => K.fm(2.95 + i * 0.09, { f, ratio: 2, index: 1, d: 0.5, vol: 0.09 }));
  },
  "teppich-krone": K => { [523, 659, 784, 1047].forEach((f, i) => K.tone(i * 0.11, { type: "sawtooth", f0: f, d: i === 3 ? 0.6 : 0.13, vol: 0.12, voices: 2, lp: 2600 })); K.fm(0.42, { f: 2093, ratio: 2, index: 1, d: 0.7, vol: 0.08 }); },
  // kleine Fanfare: gleich kommt der Teppich
  "teppich-warn": K => { [392, 392, 523].forEach((f, i) => K.tone(i * 0.13, { type: "sawtooth", f0: f, d: i < 2 ? 0.1 : 0.32, vol: 0.09, lp: 1800 })); },
  "teppich-aus": K => { K.hiss(0, { type: "bandpass", f0: 700, f1: 1900, q: 0.8, vol: 0.24, a: 0.05, d: 0.85, flutter: 24 }); },
  "teppich-liegt": K => { K.hiss(0, { type: "lowpass", f0: 900, f1: 200, vol: 0.3, d: 0.12 }); K.tone(0, { type: "sine", f0: 150, f1: 70, d: 0.14, vol: 0.22 }); },
  "teppich-ein": K => { K.hiss(0, { type: "bandpass", f0: 1700, f1: 600, q: 0.8, vol: 0.16, a: 0.05, d: 0.7, flutter: 20 }); },
  "teppich-zug": K => {
    K.hiss(0, { type: "highpass", f0: 1800, f1: 5200, vol: 0.34, d: 0.11 });
    K.tone(0, { type: "triangle", f0: 240, f1: 980, glide: 0.16, d: 0.22, vol: 0.26 });
    K.hiss(0.05, { type: "bandpass", f0: 500, f1: 3200, q: 0.9, vol: 0.3, a: 0.03, d: 0.3 });
  },
  "teppich-lupf": K => { K.tone(0, { type: "sine", f0: 260, f1: 840, glide: 0.12, d: 0.18, vol: 0.28 }); },
  "teppich-wickel": {
    laut: 2,
    spiel(K) {
      for (let i = 0; i < 4; i++) K.hiss(i * 0.055, { type: "bandpass", f0: 900 + i * 420, q: 2, vol: 0.32, d: 0.05 });
      K.tone(0.2, { type: "triangle", f0: 130, f1: 420, glide: 0.09, d: 0.5, vol: 0.4 });
      K.tone(0.24, { type: "sine", f0: 420, f1: 170, glide: 0.4, d: 0.45, vol: 0.24 });
      [494, 466, 440].forEach((f, i) => K.tone(0.62 + i * 0.17, { type: "sawtooth", f0: f, f1: f * (i === 2 ? 0.86 : 0.99), glide: 0.3, d: i === 2 ? 0.42 : 0.13, vol: 0.12, lp: 1500 }));
    },
  },
  "teppich-landung": K => { K.tone(0, { type: "sine", f0: 120, f1: 44, d: 0.2, vol: 0.42 }); K.hiss(0, { type: "lowpass", f0: 700, f1: 200, vol: 0.32, d: 0.14 }); },
  "teppich-frei": K => { K.hiss(0, { type: "bandpass", f0: 2200, f1: 700, q: 0.8, vol: 0.2, d: 0.22 }); K.tone(0.05, { type: "sine", f0: 640, f1: 300, glide: 0.1, d: 0.14, vol: 0.18 }); },
  "teppich-hol": K => { K.tone(0, { type: "triangle", f0: 110, f1: 330, glide: 0.7, d: 0.75, vol: 0.2 }); },
  "teppich-stampf": K => { K.tone(0, { type: "sine", f0: 140, f1: 42, d: 0.26, vol: 0.5 }); K.hiss(0.03, { type: "bandpass", f0: 420, f1: 1500, q: 0.7, vol: 0.22, a: 0.08, d: 0.6 }); },
};
