export default {
  id: "zug", status: "aktiv", platz: 10,
  price: 2500, rarity: "episch", season: 5,
  g: 1, bounce: 0.7, grip: 1, roll: 0.97, spd: 1.02, maxB: 1.03, ballDrag: 0.12,
  farben: { plat: "#c8472f", edge: "#f2b21c", block: "#338791", bump: "#f2b21c" },
  ton: "stadion",
  layouts: [
    { items: [{ t: "wind", dx: 0, top: 400, acc: 620, per: 12 }] },
    { items: [{ t: "wind", dx: 0, top: 400, acc: 620, per: 12 }, { t: "plat", dx: 180, y: 575, w: 100 }] },
    { items: [{ t: "wind", dx: 0, top: 400, acc: 700, per: 7 }, { t: "plat", dx: 440, y: 300, w: 120 }] },
  ],
};
