// Holz, Glasmurmel und Spielzeugpfeife. Die Klänge „ansage“, „kipp“ und „pfiff“ gehören zu keinem Bauteil auf dem Feld
export default {
  // Ball auf der Holzrinne: Holzklack und kurzes Kullern
  "kinderzimmer-rinne": (K, v) => {
    const l = Math.min(1.2, 0.5 + v * 0.5);
    K.tone(0, { type: "triangle", f0: 640, f1: 420, glide: 0.05, d: 0.09, vol: 0.26 * l }); K.hiss(0, { type: "bandpass", f0: 1500, f1: 900, vol: 0.12 * l, d: 0.05 });
    for (let k = 0; k < 4; k++) K.tone(0.09 + k * 0.055, { type: "triangle", f0: 880 - k * 40, f1: 820 - k * 40, d: 0.03, vol: 0.05 * l });
  },
  // Ball trifft Lok oder Bauklotz: zwei Klötze stoßen aneinander, dazu ein Hüpfer nach oben
  "kinderzimmer-zug": (K, v) => {
    const l = Math.min(1.2, 0.6 + v * 0.4);
    K.tone(0, { type: "triangle", f0: 330, f1: 210, glide: 0.06, d: 0.12, vol: 0.34 * l }); K.tone(0.045, { type: "triangle", f0: 520, f1: 390, glide: 0.04, d: 0.08, vol: 0.2 * l });
    K.tone(0.05, { type: "sine", f0: 300, f1: 760, glide: 0.16, d: 0.18, vol: 0.13 * l }); K.hiss(0, { type: "lowpass", f0: 2200, f1: 500, vol: 0.12 * l, d: 0.06 });
  },
  // Rinne kippt gleich: Glasmurmel tickt schneller werdend
  "kinderzimmer-ansage": K => { for (let k = 0, w = 0; k < 6; k++) { K.tone(w, { type: "sine", f0: 1500 + k * 90, f1: 1450 + k * 90, d: 0.06, vol: 0.05 + k * 0.012 }); w += 0.32 - k * 0.04; } },
  // Rinne kippt: Holz knarrt und schlägt an
  "kinderzimmer-kipp": K => { K.tone(0, { type: "sawtooth", f0: 120, f1: 190, glide: 0.2, d: 0.2, vol: 0.05 }); K.tone(0.36, { type: "triangle", f0: 300, f1: 170, glide: 0.06, d: 0.13, vol: 0.28 }); K.hiss(0.36, { type: "lowpass", f0: 1400, f1: 400, vol: 0.1, d: 0.06 }); },
  // Zug kommt: zwei Töne aus der Holzpfeife
  "kinderzimmer-pfiff": K => { for (const [w, d] of [[0, 0.16], [0.24, 0.42]]) { for (const f of [622, 784]) K.tone(w, { type: "triangle", f0: f * 0.97, f1: f, glide: 0.05, d, vol: 0.11 }); K.hiss(w, { type: "bandpass", f0: 2400, f1: 2000, vol: 0.035, d }); } },
};
