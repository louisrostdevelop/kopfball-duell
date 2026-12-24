export default {
  id: "jahrmarkt", status: "aktiv", platz: 7,
  price: 0,
  g: 1, bounce: 0.7, grip: 1, roll: 0.97, spd: 1.03, maxB: 1.05, ballDrag: 0.1,
  farben: { plat: "#ff5470", edge: "#ffc531", block: "#8f6bff", bump: "#ffe14d" },
  ton: "stadion",
  layouts: [
    { items: [{ t: "tramp", dx: 0, w: 180, h: 42 }, { t: "wheel", dx: 310, y: 330, r: 40, per: 2.8 }] },
    { items: [{ t: "tramp", dx: 180, w: 150, h: 42 }, { t: "wheel", dx: 370, y: 315, r: 38, per: 2.8 }] },
    { items: [{ t: "tramp", dx: 0, w: 150, h: 42 }, { t: "wheel", dx: 215, y: 400, r: 38, per: 2.8 }, { t: "plat", dx: 440, y: 300, w: 120 }] },
  ],
};
