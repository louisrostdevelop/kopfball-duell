export default {
  id: "backrooms", status: "aktiv", platz: 14,
  price: 2500, rarity: "episch", season: 4,
  g: 1, bounce: 0.6, grip: 0.96, roll: 0.93, spd: 1, maxB: 1, ballDrag: 0.13,
  farben: { plat: "#fffbe8", edge: "#fffbe8", block: "#cdb85c", bump: "#e8d982" },
  himmel: "innen", ton: "stadion",
  layouts: [
    { items: [{ t: "portal", dx: 240, y: 520, h: 120, w: 46 }] },
    { items: [{ t: "plat", dx: 300, y: 300, w: 170 }] },
    { items: [{ t: "portal", dx: 420, y: 300, h: 110, w: 46 }, { t: "plat", dx: 220, y: 330, w: 130 }] },
  ],
};
