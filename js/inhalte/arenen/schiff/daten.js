export default {
  id: "schiff", status: "aktiv", platz: 18,
  price: 2500, rarity: "episch",
  g: 1, bounce: 0.68, grip: 1, roll: 0.97, spd: 1, maxB: 1, ballDrag: 0.12,
  farben: { plat: "#fffaea", edge: "#ffc940", block: "#a35f3c", bump: "#39b8b4" },
  himmel: "aussen", ton: "schiff",
  labor: [   // Sekunden nach dem Anpfiff, Foto 0,4 s später
    { name: "ansage", nach: 1.6 }, { name: "schlag", nach: 2.33 }, { name: "neigung", nach: 3.7 }, { name: "lunte", nach: 4.7 },
    { name: "flug", nach: 5.7 }, { name: "aufprall", nach: 6.72 }, { name: "gegenneigung", nach: 9.6 },
    { name: "salve", nach: 11.9, layout: 1 }, { name: "fassansage", nach: 5.8, layout: 2 }, { name: "fassrollt", nach: 8.2, layout: 2 },
  ],
  // schiff-deck steht immer vorn: seine Uhr gilt für alles. ruhe s eben, dann kipp s geneigt, danach zur anderen Seite; acc zieht den rollenden Ball.
  // schiff-nuss: Schuss ph s nach dem Anpfiff und dann alle per s; vorher brennt lunte s, dann fliegt sie flug s (Mündung mx (bei Bezugsbreite), my; Fallbeschleunigung fall)
  // schiff-fass: rollt bei jeder Neigung zur tiefen Seite, weg = Strecke ab der Mitte
  layouts: [
    { items: [{ t: "schiff-deck", dx: 0, acc: 180, ruhe: 2.5, kipp: 3.5 }, { t: "schiff-nuss", dx: 114, r: 26, per: 12, ph: 5.5, lunte: 1.5, flug: 1.5, fall: 1000, mx: 470, my: 168 }] },
    { items: [{ t: "schiff-deck", dx: 0, acc: 110, ruhe: 2.5, kipp: 3.5 }, { t: "schiff-nuss", dx: 114, r: 26, per: 12, ph: 5.5, lunte: 1.5, flug: 1.5, fall: 1000, mx: 470, my: 168 }, { t: "schiff-nuss", dx: 220, r: 26, per: 12, ph: 11.5, lunte: 1.5, flug: 1.5, fall: 1000, mx: 470, my: 168 }, { t: "plat", dx: 385, y: 285, w: 120, h: 28 }] },
    { items: [{ t: "schiff-deck", dx: 0, acc: 200, ruhe: 2, kipp: 3 }, { t: "schiff-fass", dx: 0, r: 48, weg: 150, ruhe: 2, kipp: 3 }] },
  ],
};
