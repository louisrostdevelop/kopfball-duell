export default {
  id: "skate", status: "aktiv", platz: 12,
  price: 2500, rarity: "episch", season: 2,
  g: 1, bounce: 0.72, grip: 1.08, roll: 0.99, spd: 1.05, maxB: 1.05, ballDrag: 0.07,
  farben: { plat: "#5b6370", edge: "#e8ecf2", block: "#8d939d", bump: "#ffc72b" },
  ton: "stadion",
  layouts: [
    { items: [{ t: "ramp", dx: 0, h: 60, top: 140, inR: 80, outR: 80 }] },
    { items: [{ t: "ramp", dx: 200, h: 60, top: 0, inR: 120, outR: 60 }] },
    { items: [{ t: "ramp", dx: 150, h: 40, top: 40, inR: 50, outR: 50 }, { t: "ramp", dx: 450, h: 50, top: 0, inR: 60, outR: 60 }] },
  ],
};
