export default {
  id: "schloss", status: "aktiv", platz: 18,
  price: 2500, rarity: "episch",
  g: 1, bounce: 0.69, grip: 1, roll: 0.965, spd: 1, maxB: 1, ballDrag: 0.12,
  farben: { plat: "#7a4a86", edge: "#f5b83d", block: "#8a4f3e", bump: "#c9f9e2" },
  himmel: "innen", ton: "schloss",
  labor: [
    { name: "ansage-graf", nach: 3.2, layout: 0 }, { name: "graf-traegt", nach: 4.55, layout: 0 },
    { name: "ansage-zwillinge", nach: 3.2, layout: 1 }, { name: "zwillinge-warten", nach: 4.5, layout: 1 },
    { name: "ansage-lift", nach: 3.2, layout: 2 }, { name: "lift-wartet", nach: 4.5, layout: 2 },
  ],
  // Geister (mechanik.js): y, r Fangkreis; hub Höhe der Tragebahn, dur ihre Dauer in s; wurfX, wurfY Tempo beim Loslassen
  layouts: [
    { items: [{ t: "schloss-graf", dx: 0, y: 372, r: 72, weit: 285, hub: 28, dur: 1.15, wurfX: 140, wurfY: 60 }] },
    { items: [{ t: "schloss-post", dx: 268, y: 372, r: 62, hub: 26, dur: 1.45, wurfX: 110, wurfY: 40 }] },
    { items: [{ t: "schloss-lift", dx: 185, y: 560, r: 58, hub: 235, dur: 0.95, wurfX: 90, wurfY: -150 }, { t: "plat", dx: 0, y: 572, w: 170 }] },
  ],
};
