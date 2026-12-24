export default {
  id: "mond", status: "aktiv", platz: 10,
  price: 0, rarity: "episch", level: 15,
  g: 0.6, bounce: 0.8, grip: 0.8, roll: 0.985, spd: 1, maxB: 1, ballDrag: 0.03,
  farben: { plat: "#6c6e7e", edge: "#b8bac6", block: "#ffd95e", bump: "#ffcf4d" },
  stoff: {   // Goldfolie über Streben, Mondstaub
    tor: { farbe: "#e6bf57", dunkel: "#94702c", hell: "#fff3c0", muster: "kreuz", ton: "#7a571d" },
    netz: ["wabe", "#eef0fb", 1.6], bruch: ["folie", ["#ffd977", "#c99a3c", "#fff3c0"]],
    boden: { krone: "wolke", hoch: 1.15, dauer: 2.6, hell: "#f4f4fa", dunkel: "#aeb0c4", tusche: "#34364a", teil: "kiesel", farben: ["#e4e5ef", "#b4b6c8", "#83859a"], n: 9, flug: 1.45, g: 230 },
    schatten: "8,8,30", rand: "#bfeaff",
  },
  himmel: "weltraum", ton: "stadion",
  layouts: [
    { items: [{ t: "bump", dx: 300, y: 380, r: 32, k: 0.8 }] },
    { items: [{ t: "plat", dx: 170, y: 560, w: 120 }] },
    { items: [{ t: "bump", dx: 300, y: 340, r: 26, k: 0.9, mv: { orbit: 80, per: 8, ph: 0 } }] },
  ],
};
