export default {
  id: "tisch", status: "aktiv", platz: 11,
  price: 2500, rarity: "episch", season: 6,
  g: 1, bounce: 0.64, grip: 1, roll: 0.95, spd: 1, maxB: 1, ballDrag: 0.12,
  farben: { plat: "#d58d52", edge: "#fff3d6", block: "#ff8f7a", bump: "#86dd3c" },
  ton: "stadion",
  layouts: [
    { items: [{ t: "jelly", dx: 205, w: 132, h: 70 }] },
    { items: [{ t: "jelly", dx: 0, w: 190, h: 84 }] },
    { items: [{ t: "jelly", dx: 130, w: 112, h: 56 }, { t: "plat", dx: 440, y: 300, w: 120 }] },
  ],
};
