export default {
  id: "eis", status: "aktiv", platz: 9,
  price: 0, rarity: "selten", level: 10,
  g: 1, bounce: 0.72, grip: 0.18, roll: 0.995, spd: 1.05, maxB: 1.05, ballDrag: 0.06,
  farben: { plat: "#3aa6dc", edge: "#ffffff", block: "#9fdcf5", bump: "#e9f7ff" },
  stoff: {   // Eis mit Zapfen
    tor: { farbe: "#aee6fb", dunkel: "#5fb0dc", hell: "#ffffff", muster: "zapfen", ton: "#ffffff" },
    netz: ["raute", "#ffffff", 1.8], bruch: ["zapfen", ["#ffffff", "#c9f0ff", "#8ed4f4"]],
    boden: { krone: "scherben", hoch: 1.1, dauer: 0.95, hell: "#d6f3ff", dunkel: "#2a86dc", tusche: "#0f2f60", teil: "splitter", farben: ["#ffffff", "#4fb2f2", "#2a86dc"], n: 7, gross: [8, 13], flug: 1.05, g: 1400 },
    schatten: "20,62,120", rand: "#ffffff",
  },
  ton: "stadion",
  layouts: [
    { items: [{ t: "plat", dx: 300, y: 300, w: 160, slick: true }] },
    { items: [{ t: "plat", dx: 250, y: 290, w: 120, icicle: true }] },
    { items: [{ t: "plat", dx: 0, y: 570, w: 220, slick: true }] },
  ],
};
