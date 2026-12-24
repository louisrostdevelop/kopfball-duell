// Klänge der Kessel. v wächst mit der Wucht: Hickser werden bis zum Trankwechsel lauter und höher, der große Ball klingt tiefer
const blub = (K, t, f, vol) => K.tone(t, { type: "sine", f0: f, f1: f * 2.1, glide: 0.07, d: 0.09, vol });
export default {
  // Ball fällt hinein: Platsch und Gluckern abwärts
  "zauberlabor-kessel": K => { K.hiss(0, { type: "lowpass", f0: 1600, f1: 300, vol: 0.22, d: 0.16 }); [420, 330, 250].forEach((f, i) => blub(K, 0.04 + i * 0.09, f, 0.2)); },
  // Auswurf: Plopp nach oben, groß (v = 1) tief, klein (v = 0,67) hoch, dazu Funkeln
  "zauberlabor-auswurf": (K, v) => {
    const f = v > 0.8 ? 110 : 300;
    K.tone(0, { type: "sine", f0: f, f1: f * 3.2, glide: 0.12, d: 0.18, vol: 0.34 }); K.hiss(0, { type: "bandpass", f0: 700, f1: 2400, vol: 0.12, d: 0.14 });
    [5, 6, 8].forEach((q, i) => K.tone(0.06 + i * 0.05, { type: "triangle", f0: 220 * q * (v > 0.8 ? 0.75 : 1), d: 0.12, vol: 0.06 }));
  },
  // Ankündigung: ein Hickser, jeder höher als der vorige
  "zauberlabor-hicks": (K, v) => { const f = 150 + 330 * v; K.tone(0, { type: "square", f0: f, f1: f * 1.9, glide: 0.05, d: 0.07, vol: 0.05 }); blub(K, 0.06, f * 1.3, 0.12); },
  // neuer Trank: kleine Leiter und Zischen
  "zauberlabor-wechsel": K => { [523, 659, 784, 1047].forEach((f, i) => K.tone(i * 0.05, { type: "triangle", f0: f, d: 0.16, vol: 0.07 })); K.hiss(0, { type: "highpass", f0: 2500, f1: 5000, vol: 0.05, d: 0.25 }); },
  // Ball wird wieder normal
  "zauberlabor-ende": K => { K.tone(0, { type: "sine", f0: 640, f1: 360, glide: 0.14, d: 0.18, vol: 0.12 }); },
};
