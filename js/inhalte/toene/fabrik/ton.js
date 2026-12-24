// Süßigkeitenfabrik: das Förderband tuckert ruhig im Takt, Dampf zischt, irgendwo blubbert es, ab und zu klimpert eine Spieluhr
const LIED = [[523, 659, 784], [587, 698, 880], [659, 784, 1047], [784, 659, 523]];

export default {
  laut: -3,
  publikum: 0.45,
  dauer: 4.8,
  takt(K, n) {
    // Band und Zahnräder: acht weiche Schläge, jeder zweite tiefer
    for (let i = 0; i < 8; i++) {
      K.tone(i * 0.6, { type: "triangle", f0: i % 2 ? 98 : 74, f1: i % 2 ? 80 : 58, glide: 0.08, d: 0.1, vol: 0.07, pan: i % 2 ? 0.25 : -0.25 });
      K.hiss(i * 0.6 + 0.3, { type: "bandpass", f0: 2600, f1: 1900, vol: 0.012, d: 0.05 });
    }
    // Dampf links oder rechts
    if (n % 2 === 0) K.hiss(1.9, { type: "highpass", f0: 1400, f1: 3200, vol: 0.022, d: 0.7 });
    // Blubbern im Kessel
    for (let i = 0; i < 3; i++) K.tone(0.75 + i * 0.17 + (n % 3) * 0.6, { type: "sine", f0: 240 + ((n + i) % 3) * 60, f1: 460 + ((n + i) % 3) * 90, glide: 0.07, d: 0.08, vol: 0.035, pan: n % 2 ? 0.4 : -0.4 });
    // Spieluhr: drei leise Töne, jedes zweite Mal
    if (n % 2 === 1) LIED[(n >> 1) % LIED.length].forEach((f, i) => K.tone(2.4 + i * 0.3, { type: "sine", f0: f * 2, d: 0.35, vol: 0.022, pan: 0.1 }));
  },
};
