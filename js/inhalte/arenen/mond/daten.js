export default {
  id: "mond", status: "aktiv", platz: 10,
  price: 0, rarity: "episch", level: 15,
  g: 0.6, bounce: 0.8, grip: 0.8, roll: 0.985, spd: 1, maxB: 1, ballDrag: 0.03,
  farben: { plat: "#6c6e7e", edge: "#b8bac6", block: "#5d5f6e", bump: "#8d8f9e" },
  himmel: "weltraum", ton: "stadion",
  layouts: [
    { items: [{ t: "bump", dx: 300, y: 380, r: 32, k: 0.8 }] },
    { items: [{ t: "plat", dx: 170, y: 560, w: 120 }] },
    { items: [{ t: "bump", dx: 300, y: 340, r: 26, k: 0.9, mv: { orbit: 80, per: 8, ph: 0 } }] },
  ],
};
