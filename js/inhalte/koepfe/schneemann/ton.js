// Blecheimer: Scheppern beim Zünden und Rutschen, Klonk am Fuß, kleine Fanfare für den Pokal
const blech = (K, w, f, vol = 0.16) => { for (const [q, v, d] of [[1, 1, 0.22], [2.76, 0.5, 0.14], [5.4, 0.25, 0.08]]) K.tone(w, { type: "triangle", f0: f * q, f1: f * q * 0.97, glide: d, d, vol: vol * v }); };
export default {
  super: K => { blech(K, 0, 420, 0.2); blech(K, 0.12, 330, 0.14); blech(K, 0.2, 520, 0.12); K.hiss(0.2, { type: "bandpass", f0: 1400, f1: 3200, vol: 0.12, d: 0.7 }); K.tone(0.22, { type: "sine", f0: 620, f1: 1250, glide: 0.25, d: 0.3, vol: 0.1 }); },
  treffer: K => { blech(K, 0, 300, 0.24); blech(K, 0.16, 360, 0.16); blech(K, 0.32, 330, 0.11); K.tone(0.05, { type: "sine", f0: 240, f1: 90, glide: 0.2, d: 0.25, vol: 0.18 }); },
  meister: K => { K.hiss(0, { type: "highpass", f0: 1200, f1: 5000, vol: 0.09, d: 0.5 }); blech(K, 0.05, 420, 0.14); [523, 659, 784, 1047].forEach((f, n) => K.tone(0.5 + n * 0.13, { type: "square", f0: f, f1: f, glide: 0.1, d: n > 2 ? 0.6 : 0.14, vol: 0.07 })); blech(K, 1.0, 620, 0.12); },
};
