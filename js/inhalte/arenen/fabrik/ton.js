// Klänge der Süßigkeitenfabrik: Gummi, das sich dehnt und ploppt, Bänder, die umschalten. K = Klangkasten, v = Stärke
const saugt = (K, v) => { K.tone(0, { type: "sine", f0: 520, f1: 150, glide: 0.16, d: 0.2, vol: 0.3 * Math.min(1.2, 0.5 + v) }); K.hiss(0, { type: "bandpass", f0: 700, f1: 260, vol: 0.12, d: 0.1 }); K.tone(0.12, { type: "triangle", f0: 170, f1: 330, glide: 0.45, d: 0.5, vol: 0.1 }); };

export default {
  // Der Ball klatscht ins Gummi, es spannt sich quietschend
  "fabrik-gum": saugt, "fabrik-kleb": saugt,
  // Plopp: runder Knall, dahinter flatternde Fetzen
  "fabrik-plopp": (K, v) => { K.tone(0, { type: "sine", f0: 210, f1: 760, glide: 0.07, d: 0.12, vol: 0.42 * Math.min(1.2, 0.4 + v) }); K.hiss(0, { type: "highpass", f0: 1600, f1: 3000, vol: 0.16, d: 0.05 }); K.tone(0.09, { type: "sine", f0: 420, f1: 260, glide: 0.1, d: 0.12, vol: 0.12 }); },
  // Befreit: derselbe Plopp, dazu ein heller Zweiklang für den, der zuerst da war
  "fabrik-frei": K => { K.tone(0, { type: "sine", f0: 260, f1: 900, glide: 0.06, d: 0.1, vol: 0.4 }); K.hiss(0, { type: "highpass", f0: 1800, f1: 3200, vol: 0.14, d: 0.05 }); K.tone(0.06, { type: "triangle", f0: 784, d: 0.14, vol: 0.16 }); K.tone(0.14, { type: "triangle", f0: 1175, d: 0.22, vol: 0.16 }); },
  // Ansage: die Maschine holt Luft und pustet, der Ton steigt mit der Blase
  "fabrik-puste": K => { K.hiss(0, { type: "bandpass", f0: 420, f1: 900, vol: 0.1, d: 0.9 }); K.tone(0.1, { type: "triangle", f0: 180, f1: 470, glide: 1.15, d: 1.25, vol: 0.1 }); },
  // Ansage: spuckt neues Gummi auf den Block
  "fabrik-spuck": K => { K.hiss(0, { type: "bandpass", f0: 900, f1: 300, vol: 0.16, d: 0.12 }); K.tone(0, { type: "sine", f0: 330, f1: 120, glide: 0.2, d: 0.24, vol: 0.2 }); K.tone(0.55, { type: "sine", f0: 150, f1: 90, glide: 0.1, d: 0.16, vol: 0.22 }); },
  // Ansage: zwei Glocken, dann dreht das Band
  "fabrik-band": K => { for (const t of [0, 0.22]) K.tone(t, { type: "triangle", f0: 1047, d: 0.18, vol: 0.05 }); K.tone(1.2, { type: "square", f0: 70, f1: 110, glide: 0.4, d: 0.5, vol: 0.025 }); },
};
