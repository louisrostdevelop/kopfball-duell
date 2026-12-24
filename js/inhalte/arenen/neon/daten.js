export default {
  id: "neon", status: "aktiv", platz: 8,
  price: 0, rarity: "selten", level: 5,
  g: 1.05, bounce: 0.75, grip: 1.1, roll: 0.975, spd: 1.08, maxB: 1.12, ballDrag: 0.1,
  farben: { plat: "#1b0c3a", edge: "#ff4fd8", block: "#241047", bump: "#22d3ee" },
  stoff: {   // Leuchtrohr, Lichtkacheln
    tor: { farbe: "#ff6fe0", dunkel: "#a2229a", hell: "#ffe3fb", muster: "schelle", ton: "#3a1470", saum: "#ff9bee" },
    netz: ["wabe", "#7fe9ff", 1.5], bruch: ["wabe", ["#ff6fe0", "#22d3ee", "#ffe14d"]],
    boden: { krone: "scherben", hoch: 0.95, dauer: 0.9, hell: "#c9b0ff", dunkel: "#7a45e8", tusche: "#160733", teil: "wabe", farben: ["#ff4fd8", "#22d3ee", "#ffe14d"], n: 8, flug: 1, g: 700 },
    schatten: "2,0,14", rand: "#c9b4ff", licht: true,
  },
  ton: "stadion",
  layouts: [
    { items: [{ t: "bump", dx: 230, y: 330, r: 30, k: 1.18 }, { t: "bump", dx: 430, y: 290, r: 26, k: 1.1 }] },
    { items: [{ t: "plat", dx: 360, y: 298, w: 150 }] },
    { items: [{ t: "plat", dx: 320, y: 330, w: 140, mv: { ay: 40, per: 5, ph: 0 } }] },
  ],
};
