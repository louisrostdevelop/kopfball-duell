export default {
  id: "tempel", status: "aktiv", platz: 12,
  price: 2500, rarity: "episch", season: 7,
  g: 1, bounce: 0.66, grip: 1, roll: 0.96, spd: 1, maxB: 1.02, ballDrag: 0.11,
  farben: { plat: "#8b8a6c", edge: "#5fa562", block: "#9aa07a", bump: "#d9cfa6" },
  ton: "stadion",
  layouts: [
    { items: [{ t: "pend", dx: 0, y: 388, r: 52, len: 800, amp: 0.5, per: 5 }] },
    { items: [{ t: "pend", dx: 0, y: 380, r: 52, len: 800, amp: 0.5, per: 5.6 }, { t: "plat", dx: 180, y: 580, w: 100 }] },
    { items: [{ t: "pend", dx: 270, y: 380, r: 38, len: 600, amp: 0.24, per: 4 }] },
  ],
};
