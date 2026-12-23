export default {
  id: "dach", status: "aktiv", platz: 6,
  price: 0,
  g: 1, bounce: 0.7, grip: 1, roll: 0.965, spd: 1, maxB: 1.02, ballDrag: 0.11,
  farben: { plat: "#e0a94f", edge: "#ffe9a8", block: "#c3cbe8", bump: "#5fe3ff" },
  ton: "stadion",
  layouts: [
    { items: [{ t: "vent", dx: 215, w: 120, top: 285, per: 6, on: 1.2, ph: 2.5 }] },
    { items: [{ t: "vent", dx: 0, w: 170, top: 270, per: 7, on: 1.3, ph: 2 }, { t: "plat", dx: 190, y: 580, w: 100 }] },
    { items: [{ t: "vent", dx: 150, w: 110, top: 300, per: 5, on: 1.1, ph: 1.5 }, { t: "plat", dx: 440, y: 300, w: 120 }] },
  ],
};
