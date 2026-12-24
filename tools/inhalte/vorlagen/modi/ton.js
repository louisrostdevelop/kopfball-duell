// Klang je Ereignis (Name wie k im Ereignis „modus“)
export default {
  "ID-hopp": (K, v) => { K.tone(0, { type: "sine", f0: 180, f1: 520, glide: 0.14, d: 0.18, vol: 0.3 * Math.min(1.2, v) }); },
};
