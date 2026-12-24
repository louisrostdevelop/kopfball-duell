// Lustig statt gruselig: gepfiffenes „Huuu“, das der Ball mitnimmt, und ein rappelnder Bilderrahmen als Vorwarnung
const huu = (K, wann, f0, f1, d, vol, pan = 0) => { K.tone(wann, { type: "sine", f0, f1, glide: d * 0.7, d, vol, pan }); K.tone(wann + 0.02, { type: "triangle", f0: f0 * 2.01, f1: f1 * 2.01, glide: d * 0.7, d: d * 0.8, vol: vol * 0.22, pan }); };
export default {
  "schloss-graf": K => { huu(K, 0, 330, 523, 0.5, 0.2); huu(K, 0.42, 523, 392, 0.7, 0.17); K.hiss(0, { type: "bandpass", f0: 500, f1: 1400, vol: 0.08, d: 0.6 }); },
  "schloss-post": K => { huu(K, 0, 523, 784, 0.42, 0.16, -0.3); huu(K, 0.62, 659, 988, 0.5, 0.16, 0.3); K.hiss(0, { type: "bandpass", f0: 700, f1: 1800, vol: 0.07, d: 0.8 }); },
  "schloss-lift": K => { huu(K, 0, 587, 1175, 0.7, 0.16); for (let i = 0; i < 4; i++) K.tone(0.1 + i * 0.16, { type: "sine", f0: 880 * (1 + i * 0.19), f1: 900 * (1 + i * 0.19), d: 0.1, vol: 0.06 }); },
  "schloss-bild": K => { for (let i = 0; i < 6; i++) { K.tone(i * 0.075, { type: "triangle", f0: i % 2 ? 210 : 260, f1: 150, glide: 0.04, d: 0.06, vol: 0.13 }); K.hiss(i * 0.075, { type: "bandpass", f0: 1900, f1: 900, vol: 0.06, d: 0.03 }); } },
};
