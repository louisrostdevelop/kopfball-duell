export default {
  id: "tiefsee", status: "aktiv", platz: 13,
  price: 2500, rarity: "episch", season: 3,
  g: 0.72, bounce: 0.45, grip: 0.82, roll: 0.95, spd: 0.9, maxB: 0.92, ballDrag: 0.4, vDrag: 0.35,
  farben: { plat: "#ff8fab", edge: "#ffd6e0", block: "#3f5b74", bump: "#ff7ad9" },
  stoff: {   // Koralle, Sandwolke und Blasen
    tor: { farbe: "#ff8d7a", dunkel: "#bf4f58", hell: "#ffd0b8", muster: "pocken", ton: "#ffe6cf", ton2: "#bf4f58" },
    netz: ["karo", "#bff0cf", 2.4], bruch: ["blase", ["#e6ffff", "#a6ecf5"]],
    boden: { krone: "wolke", hoch: 1, dauer: 2.2, hell: "#fff3cf", dunkel: "#bd8f4c", tusche: "#4a2f18", teil: "blase", farben: ["#f2ffff", "#bdf4fb", "#8fe4f2"], n: 3, gross: [9, 15], flug: 1.7, g: -120 },
    schatten: "0,30,66", rand: "#e2fff4",
  },
  himmel: "innen", ton: "stadion",
  layouts: [
    { items: [{ t: "bubbles", dx: 250, w: 90, top: 250, per: 4.5, on: 2.6, ph: 0 }] },
    { items: [{ t: "bump", dx: 280, y: 360, r: 28, k: 0.7, mv: { ay: 35, per: 6, ph: 0 } }] },
    { items: [{ t: "plat", dx: 160, y: 560, w: 110 }, { t: "bubbles", dx: 420, w: 80, top: 280, per: 5, on: 2.8, ph: 2 }] },
  ],
};
