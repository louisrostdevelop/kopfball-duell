export default {
  id: "vulkan", status: "aktiv", platz: 11,
  price: 2500, rarity: "episch", season: 1,
  g: 1.05, bounce: 0.84, grip: 1, roll: 0.97, spd: 1, maxB: 1.06, ballDrag: 0.12,
  farben: { plat: "#3a2420", edge: "#ff8a3d", block: "#3b2420", bump: "#ff6a1a" },
  ton: "stadion",
  layouts: [
    { items: [{ t: "geyser", dx: 200, w: 70, top: 260, per: 6, on: 0.8, ph: 3 }] },
    { items: [{ t: "plat", dx: 180, y: 575, w: 100 }, { t: "geyser", dx: 430, w: 60, top: 280, per: 7, on: 0.8, ph: 1.5 }] },
    { items: [{ t: "bump", dx: 320, y: 360, r: 28, k: 0.95 }, { t: "geyser", dx: 0, w: 80, top: 240, per: 8, on: 0.9, ph: 4 }] },
  ],
};
