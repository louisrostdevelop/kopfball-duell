// Gewitterschaf: Fell plustert sich in drei steigenden Stufen, der Funke zischt los, ein weicher Wumms beim Treffer, Staunen und
// „Mäh“ beim Ausweichen. Auftritt: Sausen, Rubbeln an der Wolle, großer Puff, Pfiff.
const puff = (K, wann, stufe, laut) => {
  K.noise(0.26, laut * 0.9, "lowpass", 700 + stufe * 420, 0.8, wann, 260); K.osc("sine", 180 + stufe * 70, 330 + stufe * 150, 0.13, laut, wann);
  for (let i = 0; i < stufe * 2; i++) K.noise(0.018, laut * 0.5, "highpass", 3600 + i * 500, 1, wann + 0.09 + i * 0.045);
};
const maeh = (K, wann, f, laut, lang = 0.42) => { for (let i = 0; i < 6; i++) K.osc("sawtooth", f * (i % 2 ? 0.94 : 1.03), f * (i % 2 ? 1 : 0.95), lang / 6 + 0.02, laut * (i ? 0.8 : 1) * (1 - i * 0.1), wann + i * lang / 6); };
const sausen = (K, wann, auf) => { K.noise(0.5, 0.2, "bandpass", auf ? 500 : 2600, 1.1, wann, auf ? 2800 : 480); K.osc("triangle", auf ? 240 : 980, auf ? 980 : 260, 0.42, 0.1, wann); };
export default {
  "gewitterschaf-puff": (K, v) => puff(K, 0, v, 0.2 + v * 0.05),
  "gewitterschaf-los": K => { K.osc("sawtooth", 1500, 260, 0.2, 0.12); K.osc("square", 2100, 700, 0.09, 0.05); K.noise(0.34, 0.2, "bandpass", 3200, 1.4, 0, 900); for (let i = 0; i < 5; i++) K.noise(0.02, 0.12, "highpass", 4200, 1, 0.12 + i * 0.07); },
  "gewitterschaf-hops": K => { K.osc("sine", 260, 620, 0.14, 0.2); K.noise(0.05, 0.08, "highpass", 3600, 1); },
  "gewitterschaf-treffer": K => { K.osc("sine", 420, 110, 0.24, 0.34); K.osc("triangle", 210, 520, 0.2, 0.14, 0.1); for (let i = 0; i < 4; i++) K.noise(0.025, 0.14, "highpass", 3000, 1, i * 0.05); maeh(K, 0.3, 330, 0.035, 0.3); },
  "gewitterschaf-daneben": K => { K.osc("sine", 520, 780, 0.09, 0.16); K.osc("sine", 780, 1170, 0.13, 0.16, 0.08); maeh(K, 0.22, 250, 0.055); K.osc("sine", 160, 60, 0.2, 0.3, 0.42); },
  "gewitterschaf-aus": K => { K.noise(0.2, 0.12, "bandpass", 1800, 1, 0, 500); K.osc("sine", 420, 180, 0.16, 0.1); },
  "gewitterschaf-auftritt": K => {
    sausen(K, 0.05, true); for (let i = 0; i < 6; i++) K.noise(0.12, 0.13, "bandpass", i % 2 ? 1500 : 1050, 1.4, 0.68 + i * 0.19);
    puff(K, 0.72, 1, 0.16); puff(K, 1.05, 2, 0.18); maeh(K, 1.3, 300, 0.04, 0.4); puff(K, 1.95, 3, 0.4); sausen(K, 2.35, false);
    K.osc("sine", 170, 60, 0.16, 0.3, 2.7); for (const t of [2.95, 3.12]) K.osc("sine", 2100, 2060, t > 3 ? 0.26 : 0.1, 0.09, t);
  },
};
