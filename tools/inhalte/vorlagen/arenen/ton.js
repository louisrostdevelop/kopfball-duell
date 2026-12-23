// Klang je eigenem Bauteil (Name wie k im Ereignis „obs“)
export default {
  "ID-kissen": (K, v) => { K.tone(0, { type: "sine", f0: 140, f1: 420, glide: 0.16, d: 0.2, vol: 0.3 * Math.min(1.2, v) }); K.hiss(0, { type: "lowpass", f0: 1800, f1: 400, vol: 0.15, d: 0.14 }); },
};
