// Kran und Magnet: Warnpiepen, Brummen des Griffs, Scheppern, Losreißen; Auftritt: Seilwinde, Plumps, Helm, Miau
const blech = (K, wann, laut) => { for (const [f, n] of [[523, 0], [811, 0.012], [1290, 0.02]]) K.osc("triangle", f, f * 0.96, 0.16, laut, wann + n); K.noise(0.07, laut * 0.9, "highpass", 2600, 1, wann); };
export default {
  "schrottkran-warnung": K => { for (const t of [0, 0.5, 1]) { K.osc("square", 660, 660, 0.09, 0.07, t); K.osc("sine", 660, 660, 0.14, 0.2, t); } K.osc("sawtooth", 62, 88, 1.3, 0.05); },
  "schrottkran-griff": K => { blech(K, 0.3, 0.16); K.osc("sine", 210, 640, 0.42, 0.22); K.osc("triangle", 105, 320, 0.42, 0.14); for (let i = 0; i < 4; i++) K.osc("sine", 330, 300, 0.3, 0.05, 0.45 + i * 0.32); },
  "schrottkran-schrott": K => { blech(K, 0, 0.2); blech(K, 0.09, 0.14); blech(K, 0.21, 0.1); K.osc("triangle", 330, 247, 0.22, 0.16, 0.42); K.osc("triangle", 247, 165, 0.34, 0.16, 0.66); },
  "schrottkran-los": K => { blech(K, 0, 0.14); K.osc("sine", 240, 980, 0.12, 0.3); K.osc("triangle", 980, 520, 0.2, 0.16, 0.1); K.osc("sine", 130, 52, 0.16, 0.3); },
  "schrottkran-fallen": K => { K.osc("sine", 560, 170, 0.36, 0.2); K.noise(0.05, 0.12, "highpass", 3000, 1, 0); },
  "schrottkran-auftritt": K => {
    K.osc("sawtooth", 90, 62, 1.3, 0.05); for (let i = 0; i < 8; i++) K.noise(0.03, 0.08, "bandpass", 1500, 3, 0.06 + i * 0.16);
    K.osc("sine", 520, 190, 0.24, 0.14, 1.46); K.osc("sine", 150, 48, 0.24, 0.5, 1.72); K.noise(0.12, 0.2, "lowpass", 500, 1, 1.72); blech(K, 1.84, 0.12);
    K.osc("sine", 300, 620, 0.14, 0.16, 2.45); K.osc("triangle", 500, 860, 0.15, 0.16, 2.8); K.osc("triangle", 860, 460, 0.26, 0.16, 2.94);
  },
};
