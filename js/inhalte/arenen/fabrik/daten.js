export default {
  id: "fabrik", status: "aktiv", platz: 19,
  price: 2500, rarity: "episch",
  g: 1, bounce: 0.7, grip: 1, roll: 0.97, spd: 1, maxB: 1, ballDrag: 0.12,
  farben: { plat: "#ffc63f", edge: "#fffaf0", block: "#27b9b7", bump: "#ff4fa3" },
  himmel: "innen", ton: "fabrik",
  // Szenen des Labors: Der Ball wartet dort auf y 300 in der Feldmitte, eine scharfe große Blase fängt ihn also sofort
  labor: [
    { name: "blase-waechst", nach: 3, layout: 0 },
    { name: "blase-faengt", nach: 3.8, layout: 0 },
    { name: "blase-ploppt", nach: 4.55, layout: 0 },
    { name: "band-dreht", nach: 6.4, layout: 0 },
    { name: "troeten-ansage", nach: 2.4, layout: 1 },
    { name: "troeten-scharf", nach: 3.6, layout: 1 },
    { name: "maschine-spuckt", nach: 1.9, layout: 2 },
    { name: "block-klebt", nach: 3.4, layout: 2 },
  ],
  // Eigene Bauteile (mechanik.js). Tempo > 0 läuft zur Mitte; Zeiten in Sekunden
  //   fabrik-band:  Förderband im Boden; tempo px/s, per = dreht alle per Sekunden (0 = nie), ansage = so lange vorher
  //   fabrik-hoch:  Förderband auf einer Plattform (plat an derselben Stelle)
  //   fabrik-gum:   Kaugummiblase; per = Takt: ph Ruhe, wachs wächst sie (harmlos), auf klebt sie, ein schrumpft sie.
  //                 halt = klebt höchstens, zug = [Grundlänge, je px/s Balltempo, höchstens]: so weit zieht der Ball das Gummi
  //   fabrik-kleb:  Kaugummi auf einem Block (plat an derselben Stelle), nach dem Plopp pause Sekunden leer
  layouts: [
    { items: [
      { t: "fabrik-band", dx: 270, w: 300, tempo: 120, per: 8, ansage: 1.4 },
      { t: "fabrik-gum", dx: 0, y: 376, r: 76, per: 9, ph: 2.6, wachs: 1.4, auf: 4.4, ein: 0.6, halt: 0.9, zug: [170, 0.12, 280], aus: "mund" },
    ] },
    { items: [
      { t: "fabrik-band", dx: 140, w: 270, tempo: 90, per: 0, ansage: 1.4 },
      { t: "fabrik-gum", dx: 285, y: 330, r: 58, per: 7, ph: 2, wachs: 1.4, auf: 3, ein: 0.6, halt: 0.9, zug: [120, 0.1, 210], aus: "horn" },
    ] },
    { items: [
      { t: "plat", dx: 345, y: 300, w: 230, h: 26 }, { t: "fabrik-hoch", dx: 345, y: 300, w: 230, h: 26, tempo: 260, per: 0, ansage: 1.4 },
      { t: "plat", dx: 0, y: 572, w: 170 }, { t: "fabrik-kleb", dx: 0, y: 572, w: 170, pause: 3, halt: 0.6 },
    ] },
  ],
};
