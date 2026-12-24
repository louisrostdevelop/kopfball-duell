export default {
  id: "wolkenreich", status: "aktiv", platz: 21,
  price: 2500, rarity: "episch",
  g: 1, bounce: 0.68, grip: 1, roll: 0.97, spd: 1, maxB: 1, ballDrag: 0.12,
  farben: { plat: "#ffffff", edge: "#ffd23f", block: "#bfe3ff", bump: "#ff8fb8" },
  himmel: "aussen", ton: "wolkenreich",
  labor: [{ name: "ballon-kommt", nach: 3, layout: 0 }, { name: "ballon", nach: 7, layout: 0 }, { name: "mama", nach: 8, layout: 1 }, { name: "treppe", nach: 4, layout: 2 }],
  layouts: [
    { items: [{ t: "wolkenreich-wolke", dx: 300, y: 470, w: 230, mv: { ay: 20, per: 7, ph: 0 } }, { t: "wolkenreich-ballon", dx: 0, hoehe: 325, r: 62, per: 12, pause: 2, weit: 430 }] },
    { items: [{ t: "wolkenreich-wolke", dx: 0, y: 490, w: 320, mv: { ay: 14, per: 6, ph: 0 } }, { t: "wolkenreich-ballon", dx: 0, hoehe: 310, r: 56, per: 12, pause: 2, weit: 430 }] },
    { items: [{ t: "wolkenreich-wolke", dx: 200, y: 490, w: 160, mv: { ay: 10, per: 6, ph: 0 } }, { t: "wolkenreich-wolke", dx: 0, y: 415, w: 150, mv: { ay: 10, per: 6, ph: 3.14 } }] },
  ],
};
