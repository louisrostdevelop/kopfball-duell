export default {
  id: "zauberlabor", status: "aktiv", platz: 22,
  price: 2500, rarity: "episch",
  g: 1, bounce: 0.68, grip: 1, roll: 0.96, spd: 1, maxB: 1, ballDrag: 0.12,
  farben: { plat: "#7a5a3c", edge: "#d9b25a", block: "#3d3a55", bump: "#7be04b" },
  himmel: "innen", ton: "zauberlabor",
  labor: [{ name: "hicksen", nach: 7, layout: 0 }, { name: "zweiter-trank", nach: 9, layout: 1 }],
  layouts: [
    { items: [{ t: "zauberlabor-kessel", dx: 200, y: 585, w: 150, seit: 620, oben: 330 }, { t: "plat", dx: 200, y: 585, w: 150 }] },
    { items: [{ t: "zauberlabor-kessel", dx: 320, y: 420, w: 220, h: 80, r: 40, haengt: true, seit: 450, kipp: 160 }] },
    { items: [{ t: "zauberlabor-kessel", dx: 420, y: 370, w: 180, h: 70, r: 40, haengt: true, seit: 300, kipp: 160 }, { t: "plat", dx: 0, y: 575, w: 130 }] },
  ],
};
