// Miau, Schnapp, trippelnde Pfoten (Zeiten wie im Bild)
export default {
  laut: 2,
  spiel({ osc }) {
    osc("triangle", 480, 860, 0.16, 0.24, 0.12);
    osc("triangle", 860, 430, 0.3, 0.24, 0.26);
    osc("sine", 300, 900, 0.1, 0.25, 0.6);
    for (let i = 0; i < 7; i++) osc("sine", 190, 90, 0.05, 0.3, 0.74 + i * 0.09);
  },
};
