export default {
  id: "strand", status: "aktiv", platz: 2,
  price: 0,
  g: 1, bounce: 0.5, grip: 0.9, roll: 0.93, spd: 0.96, maxB: 1, ballDrag: 0.14,
  farben: { plat: "#ff8a3d", edge: "#fff3c4", block: "#e2b36b", bump: "#ff5ca8" },
  stoff: {   // Bambus, Sand
    tor: { farbe: "#e0b04e", dunkel: "#a86e2a", hell: "#ffe49a", muster: "knoten", ton: "#8a5420" },
    netz: ["karo", "#fff0cc", 2.4], bruch: ["blatt", ["#7cc45a", "#4f9a48", "#e0b04e"]],
    boden: { krone: "welle", hoch: 1.05, dauer: 1.15, hell: "#fff6da", dunkel: "#d98a42", tusche: "#5a2413", teil: "korn", farben: ["#fff0c0", "#f0b468", "#c98645"], n: 10, gross: [7, 14], flug: 1.1, g: 1600 },
    schatten: "92,36,40", rand: "#fff6da",
  },
  ton: "stadion",
  layouts: [
    { items: [{ t: "plat", dx: 300, y: 340, w: 200, mv: { ay: 30, per: 6, ph: 0 } }] },
    { items: [{ t: "plat", dx: 260, y: 310, w: 160, mv: { ax: 90, per: 6, ph: 0 } }] },
    { items: [{ t: "bump", dx: 280, y: 340, r: 34, k: 1 }, { t: "bump", dx: 120, y: 290, r: 26, k: 0.9 }] },
  ],
};
