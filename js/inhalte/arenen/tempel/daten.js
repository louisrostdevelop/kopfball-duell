export default {
  id: "tempel", status: "aktiv", platz: 5,
  price: 0,
  g: 1, bounce: 0.66, grip: 1, roll: 0.96, spd: 1, maxB: 1.02, ballDrag: 0.11,
  farben: { plat: "#8b8a6c", edge: "#5fa562", block: "#9aa07a", bump: "#d9cfa6" },
  stoff: {   // bemooster Stein mit Ranken, Laub
    tor: { farbe: "#c9c49a", dunkel: "#7d8260", hell: "#f0ecc4", muster: "ranke", ton: "#3f9a55", ton2: "#6cc26a" },
    netz: ["raute", "#d2f0a4", 2.2], bruch: ["blatt", ["#6cc26a", "#3e8a50", "#c9c49a"]],
    boden: { krone: "wolke", hoch: 0.85, dauer: 1.1, hell: "#f3f2cf", dunkel: "#a8ad7c", tusche: "#22382a", teil: "blatt", farben: ["#7ed67a", "#3e9a55", "#d8d49c"], n: 9, flug: 1.05, g: 520 },
    schatten: "8,34,26", rand: "#f2ffd6",
  },
  ton: "stadion",
  layouts: [
    { items: [{ t: "pend", dx: 0, y: 388, r: 52, len: 800, amp: 0.5, per: 5 }] },
    { items: [{ t: "pend", dx: 0, y: 380, r: 52, len: 800, amp: 0.5, per: 5.6 }, { t: "plat", dx: 180, y: 580, w: 100 }] },
    { items: [{ t: "pend", dx: 270, y: 380, r: 38, len: 600, amp: 0.24, per: 4 }] },
  ],
};
