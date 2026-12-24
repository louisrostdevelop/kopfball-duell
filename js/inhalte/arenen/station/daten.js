export default {
  id: "station", status: "aktiv", platz: 21,
  price: 2500, rarity: "episch",
  g: 1, bounce: 0.7, grip: 1, roll: 0.97, spd: 1, maxB: 1, ballDrag: 0.12,
  farben: { plat: "#ffc95c", edge: "#fff1d6", block: "#e58a26", bump: "#4fd0c8" },
  himmel: "weltraum", ton: "station",
  // Szenen im Labor: Staub entdeckt, Vorwarnung mit Griff, Schweben, Zurückstecken mit Landung; Kisten und Drohnen dazu
  labor: [
    { name: "staub", nach: 4.3, layout: 0 }, { name: "vorwarnung", nach: 6.1, layout: 0 }, { name: "stecker-raus", nach: 7.75, layout: 0 }, { name: "schweben", nach: 9.4, layout: 0 }, { name: "landung", nach: 11.15, layout: 0 },
    { name: "kisten-oben", nach: 9.6, layout: 1 }, { name: "kisten-landung", nach: 11.75, layout: 1 }, { name: "wackel-vorwarnung", nach: 6.8, layout: 2 }, { name: "wackel-schweben", nach: 8.6, layout: 2 },
  ],
  layouts: [
    { items: [{ t: "station-null", dx: 0, per: 14, first: 8, on: 3.4, warn: 2 }] },
    { items: [{ t: "station-null", dx: 0, per: 14, first: 8, on: 4, warn: 2 }, { t: "plat", dx: 180, y: 575, w: 104 }, { t: "station-kiste", dx: 180, y: 300, w: 104, r: 30, up: 268 }] },
    { items: [{ t: "station-null", dx: 0, per: 8, first: 8, on: 1.8, warn: 2 }, { t: "bump", dx: 290, y: 300, r: 38, k: 0.95 }] },
  ],
};
