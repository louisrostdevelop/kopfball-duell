export default {
  id: "ID", status: "vorrat",
  price: 2500, rarity: "episch",
  g: 1, bounce: 0.7, grip: 1, roll: 0.97, spd: 1, maxB: 1, ballDrag: 0.12,
  farben: { plat: "#3f6fb5", edge: "#ffe14d", block: "#3a5a94", bump: "#ff7a4a" },
  himmel: "aussen", ton: "stadion",
  labor: [{ name: "boe", nach: 7.2 }],   // Szene im Labor: so viele Sekunden nach dem Anpfiff
  layouts: [
    { items: [{ t: "ID-kissen", dx: 220, w: 120 }] },
    { items: [{ t: "plat", dx: 300, y: 330, w: 160 }] },
    { items: [{ t: "bump", dx: 280, y: 340, r: 30, k: 1 }] },
  ],
};
