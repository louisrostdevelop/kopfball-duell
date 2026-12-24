export default {
  id: "stadion", status: "aktiv", platz: 1,
  price: 0,
  g: 1, bounce: 0.7, grip: 1, roll: 0.97, spd: 1, maxB: 1, ballDrag: 0.12,
  farben: { plat: "#22305f", edge: "#3ddc84", block: "#2a3d6e", bump: "#ff5a5a" },
  ton: "stadion",
  layouts: [
    { items: [{ t: "plat", dx: 300, y: 340, w: 170 }] },
    { items: [{ t: "plat", dx: 440, y: 300, w: 120 }] },
    { items: [{ t: "plat", dx: 0, y: 575, w: 170 }] },
  ],
};
