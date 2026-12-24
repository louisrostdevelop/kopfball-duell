export default {
  id: "jahrmarkt", status: "aktiv", platz: 7,
  price: 0,
  g: 1, bounce: 0.7, grip: 1, roll: 0.97, spd: 1.03, maxB: 1.05, ballDrag: 0.1,
  farben: { plat: "#ff5470", edge: "#ffc531", block: "#8f6bff", bump: "#ffe14d" },
  stoff: {   // Zuckerstange in Gold, Festwiese mit Konfetti
    tor: { farbe: "#ffc531", dunkel: "#c07a14", hell: "#fff0a8", muster: "ringel", ton: "#ff4f74" },
    netz: ["raute", "#fff0cc", 2], bruch: ["splitter", ["#ffc531", "#ff4f74", "#fff0a8"]],
    boden: { krone: "zacken", hoch: 1, dauer: 1, hell: "#b2e56e", dunkel: "#4f9a3c", tusche: "#1c3f22", teil: "splitter", farben: ["#d4f59a", "#ff5f7f", "#ffd23f", "#8fdc62", "#5fd8f0"], n: 9, gross: [5, 9], flug: 1.05, g: 1100 },
    schatten: "14,38,26", rand: "#f0ffd0",
  },
  ton: "stadion",
  layouts: [
    { items: [{ t: "tramp", dx: 0, w: 180, h: 42 }, { t: "wheel", dx: 310, y: 330, r: 40, per: 2.8 }] },
    { items: [{ t: "tramp", dx: 180, w: 150, h: 42 }, { t: "wheel", dx: 370, y: 315, r: 38, per: 2.8 }] },
    { items: [{ t: "tramp", dx: 0, w: 150, h: 42 }, { t: "wheel", dx: 215, y: 400, r: 38, per: 2.8 }, { t: "plat", dx: 440, y: 300, w: 120 }] },
  ],
};
