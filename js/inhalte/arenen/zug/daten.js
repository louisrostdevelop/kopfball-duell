export default {
  id: "zug", status: "aktiv", platz: 3,
  price: 0,
  g: 1, bounce: 0.7, grip: 1, roll: 0.97, spd: 1.02, maxB: 1.03, ballDrag: 0.12,
  farben: { plat: "#c8472f", edge: "#f2b21c", block: "#338791", bump: "#f2b21c" },
  stoff: {   // Stahlträger mit Nieten, Holzboden
    tor: { farbe: "#d2553a", dunkel: "#86301f", hell: "#ff9a78", muster: "nieten", ton: "#ffd27a" },
    netz: ["raute", "#ffe8c4", 2], bruch: ["niete", ["#ffd27a", "#d2553a"]],
    boden: { krone: "scherben", hoch: 0.8, dauer: 0.9, hell: "#ffdca0", dunkel: "#c07a3e", tusche: "#42200f", teil: "splitter", farben: ["#f0b468", "#9a6238", "#ffdf9c"], n: 8, flug: 0.95, g: 1600 },
    schatten: "6,26,40", rand: "#ffeccb",
  },
  ton: "stadion",
  layouts: [
    { items: [{ t: "wind", dx: 0, top: 400, acc: 620, per: 12 }] },
    { items: [{ t: "wind", dx: 0, top: 400, acc: 620, per: 12 }, { t: "plat", dx: 180, y: 575, w: 100 }] },
    { items: [{ t: "wind", dx: 0, top: 400, acc: 700, per: 7 }, { t: "plat", dx: 440, y: 300, w: 120 }] },
  ],
};
