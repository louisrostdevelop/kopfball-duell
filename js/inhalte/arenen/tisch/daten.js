export default {
  id: "tisch", status: "aktiv", platz: 4,
  price: 0,
  g: 1, bounce: 0.64, grip: 1, roll: 0.95, spd: 1, maxB: 1, ballDrag: 0.12,
  farben: { plat: "#d58d52", edge: "#fff3d6", block: "#ff8f7a", bump: "#86dd3c" },
  stoff: {   // Zuckerstange, Krümel
    tor: { farbe: "#fff6ee", dunkel: "#d9b9b4", hell: "#ffffff", muster: "ringel", ton: "#f0455e" },
    netz: ["karo", "#ffdf9a", 2.8], bruch: ["splitter", ["#f0455e", "#ffffff", "#ff9aa8"]],
    boden: { krone: "wolke", hoch: 0.85, dauer: 0.9, hell: "#fffaf0", dunkel: "#e3bd8a", tusche: "#5a2f4a", teil: "kruemel", farben: ["#f0c27a", "#c98a45", "#fff0cc"], n: 11, flug: 0.95, g: 1500 },
    schatten: "50,22,74", rand: "#ffffff",
  },
  ton: "stadion",
  layouts: [
    { items: [{ t: "jelly", dx: 205, w: 132, h: 70 }] },
    { items: [{ t: "jelly", dx: 0, w: 190, h: 84 }] },
    { items: [{ t: "jelly", dx: 130, w: 112, h: 56 }, { t: "plat", dx: 440, y: 300, w: 120 }] },
  ],
};
