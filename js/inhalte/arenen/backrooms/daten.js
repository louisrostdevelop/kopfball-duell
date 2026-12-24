export default {
  id: "backrooms", status: "aktiv", platz: 14,
  price: 2500, rarity: "episch", season: 4,
  g: 1, bounce: 0.6, grip: 0.96, roll: 0.93, spd: 1, maxB: 1, ballDrag: 0.13,
  farben: { plat: "#fffbe8", edge: "#fffbe8", block: "#cdb85c", bump: "#e8d982" },
  stoff: {   // Leuchtstoffröhren, Teppich
    tor: { farbe: "#f4fbff", dunkel: "#9fb4c4", hell: "#ffffff", muster: "schelle", ton: "#5c6672", saum: "#fffdd8" },
    netz: ["karo", "#fffbe6", 1.6], bruch: ["splitter", ["#ffffff", "#d3e4ee"]],
    boden: { krone: "saum", hoch: 0.6, dauer: 1.3, hell: "#fffbe2", dunkel: "#b5822a", tusche: "#3c2808", teil: "fluse", farben: ["#fff6cf", "#e8c65c", "#8a6a24"], n: 4, gross: [10, 14], flug: 1.3, g: 420 },
    schatten: "50,36,2", rand: "#fff8cc",
  },
  himmel: "innen", ton: "stadion",
  layouts: [
    { items: [{ t: "portal", dx: 240, y: 520, h: 120, w: 46 }] },
    { items: [{ t: "plat", dx: 300, y: 300, w: 170 }] },
    { items: [{ t: "portal", dx: 420, y: 300, h: 110, w: 46 }, { t: "plat", dx: 220, y: 330, w: 130 }] },
  ],
};
