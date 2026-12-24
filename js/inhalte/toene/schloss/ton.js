// Rittersaal bei Nacht: Kaminknistern, tickende Standuhr, gemurmelte Zuschauer in den Bildern, mal eine Eule, mal ein gesummtes „Huuu“
export default {
  publikum: 0.55,
  dauer: 6,
  takt(K, n) {
    for (let i = 0; i < 6; i++) K.tone(i, { type: "triangle", f0: i % 2 ? 760 : 920, f1: 500, glide: 0.02, d: 0.03, vol: 0.022, pan: 0.45 });   // Standuhr
    for (let i = 0; i < 9; i++) K.hiss(((n * 7 + i * 13) % 58) / 10, { type: "bandpass", f0: 1500 + ((i * 370 + n * 90) % 1900), f1: 900, vol: 0.016 + (i % 3) * 0.008, d: 0.03 });   // Kerzen und Kamin
    if (n % 3 === 0) for (const [wann, d] of [[1.2, 0.16], [1.5, 0.5]]) K.tone(wann, { type: "sine", f0: 430, f1: 380, glide: d, d, vol: 0.03, pan: -0.6 });   // Eule
    if (n % 4 === 2) [[2, 392, 440], [2.7, 440, 349], [3.5, 349, 392]].forEach(([wann, f0, f1]) => K.tone(wann, { type: "sine", f0, f1, glide: 0.4, d: 0.65, vol: 0.022, pan: 0.2 }));   // jemand summt im Bild
  },
};
