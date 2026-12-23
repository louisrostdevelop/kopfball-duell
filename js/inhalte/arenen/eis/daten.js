export default {
  id: "eis", status: "aktiv", platz: 4,
  price: 0, rarity: "selten", level: 10,
  g: 1, bounce: 0.72, grip: 0.18, roll: 0.995, spd: 1.05, maxB: 1.05, ballDrag: 0.06,
  farben: { plat: "#3aa6dc", edge: "#ffffff", block: "#9fdcf5", bump: "#e9f7ff" },
  ton: "stadion",
  layouts: [
    { items: [{ t: "plat", dx: 300, y: 300, w: 160, slick: true }] },
    { items: [{ t: "plat", dx: 250, y: 290, w: 120, icicle: true }] },
    { items: [{ t: "plat", dx: 0, y: 570, w: 220, slick: true }] },
  ],
};
