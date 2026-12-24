// Zeiten wie im Bild: Lupe hoch, Suchen hin und her, Summen des Käfers, Fund, Hüpfer auf die Nase
export default K => {
  K.tone(0.04, { type: "sine", f0: 420, f1: 700, glide: 0.12, d: 0.16, vol: 0.12 });
  for (const [wann, von, bis] of [[0.22, 520, 640], [0.46, 640, 500]]) K.tone(wann, { type: "triangle", f0: von, f1: bis, glide: 0.1, d: 0.12, vol: 0.08 });
  K.tone(0.3, { type: "triangle", f0: 190, f1: 250, glide: 0.5, d: 0.6, vol: 0.05 });
  K.tone(0.92, { type: "triangle", f0: 700, f1: 1150, glide: 0.07, d: 0.2, vol: 0.16 }); K.tone(1, { type: "sine", f0: 1400, d: 0.18, vol: 0.09 });
  K.tone(1.42, { type: "sine", f0: 380, f1: 820, glide: 0.12, d: 0.16, vol: 0.12 });
  for (const [i, f] of [660, 880].entries()) K.tone(1.64 + i * 0.09, { type: "triangle", f0: f, d: 0.16, vol: 0.11 });
};
