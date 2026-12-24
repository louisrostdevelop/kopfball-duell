export default {
  id: "stadion", status: "aktiv", platz: 1,
  price: 0,
  g: 1, bounce: 0.7, grip: 1, roll: 0.97, spd: 1, maxB: 1, ballDrag: 0.12,
  farben: { plat: "#22305f", edge: "#3ddc84", block: "#2a3d6e", bump: "#ff5a5a" },
  stoff: {   // Aluminium, Rasen
    tor: { farbe: "#eef2fb", dunkel: "#a9b5d2", hell: "#ffffff", muster: "band", ton: "team" },
    netz: ["raute", "#ffffff", 1.8], bruch: ["splitter", ["#ffffff", "#c3cde4"]],
    boden: { krone: "zacken", hoch: 1, dauer: 1, hell: "#8fe06a", dunkel: "#2f9a45", tusche: "#0b3a24", teil: "halm", farben: ["#d8ff9a", "#a4f07a", "#6fdc62"], n: 9, gross: [7, 11], flug: 1, g: 1500 },
    schatten: "3,34,24", rand: "#eaffd8",
  },
  ton: "stadion",
  layouts: [
    { items: [{ t: "plat", dx: 300, y: 340, w: 170 }] },
    { items: [{ t: "plat", dx: 440, y: 300, w: 120 }] },
    { items: [{ t: "plat", dx: 0, y: 575, w: 170 }] },
  ],
};
