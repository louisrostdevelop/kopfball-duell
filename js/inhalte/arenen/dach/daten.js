export default {
  id: "dach", status: "aktiv", platz: 6,
  price: 0,
  g: 1, bounce: 0.7, grip: 1, roll: 0.965, spd: 1, maxB: 1.02, ballDrag: 0.11,
  farben: { plat: "#e0a94f", edge: "#ffe9a8", block: "#c3cbe8", bump: "#5fe3ff" },
  stoff: {   // Gerüst aus Stahl, Kies auf dem Dach
    tor: { farbe: "#c9d3f2", dunkel: "#6672a8", hell: "#ffffff", muster: "schelle", ton: "#3f4c8c", saum: "#8fa4ff" },
    netz: ["karo", "#dfe8ff", 1.8], bruch: ["niete", ["#ffffff", "#c9d3f2"]],
    boden: { krone: "wolke", hoch: 0.85, dauer: 0.95, hell: "#e6eaff", dunkel: "#97a0cf", tusche: "#1a1f48", teil: "kiesel", farben: ["#dfe4fb", "#a3abd6", "#6d76a8"], n: 8, flug: 0.85, g: 1700 },
    schatten: "6,8,34", rand: "#cfdcff", licht: true,
  },
  ton: "stadion",
  layouts: [
    { items: [{ t: "vent", dx: 215, w: 120, top: 285, per: 6, on: 1.2, ph: 2.5 }] },
    { items: [{ t: "vent", dx: 0, w: 170, top: 270, per: 7, on: 1.3, ph: 2 }, { t: "plat", dx: 190, y: 580, w: 100 }] },
    { items: [{ t: "vent", dx: 150, w: 110, top: 300, per: 5, on: 1.1, ph: 1.5 }, { t: "plat", dx: 440, y: 300, w: 120 }] },
  ],
};
