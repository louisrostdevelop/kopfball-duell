export default {
  id: "winterdorf", status: "aktiv", platz: 15,
  price: 2500, rarity: "episch",
  g: 1, bounce: 0.66, grip: 0.8, roll: 0.98, spd: 1.02, maxB: 1.02, ballDrag: 0.1,
  farben: { plat: "#8fc7e8", edge: "#ffffff", block: "#b9d9ea", bump: "#e2483d" },
  himmel: "aussen", ton: "winterdorf",
  labor: [{ name: "winkt", nach: 3.4 }, { name: "faengt", nach: 4.25 }, { name: "schneeberg", nach: 4.25, layout: 1 }, { name: "beide-haende", nach: 5.5, layout: 2 }],
  layouts: [
    { items: [{ t: "winterdorf-hand", dx: 0, hoehe: 292, r: 58 }, { t: "winterdorf-haufen", dx: 200, w: 170, hoch: 66 }] },
    { items: [{ t: "winterdorf-hand", dx: 0, hoehe: 292, r: 58 }, { t: "winterdorf-haufen", dx: 0, w: 230, hoch: 84 }] },
    { items: [{ t: "winterdorf-hand", dx: 190, hoehe: 296, r: 56 }, { t: "winterdorf-haufen", dx: 440, w: 140, hoch: 60 }] },
  ],
};
