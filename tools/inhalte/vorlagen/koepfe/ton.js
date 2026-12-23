// super: beim Zünden, treffer: wenn einer abwehrt, meister: eigene Torexplosion des Kopfs (alle freiwillig)
export default {
  super: K => K.tone(0, { type: "triangle", f0: 320, f1: 900, glide: 0.4, d: 0.4, vol: 0.2 }),
  treffer: K => K.tone(0, { type: "sine", f0: 700, f1: 220, glide: 0.25, d: 0.3, vol: 0.2 }),
};
