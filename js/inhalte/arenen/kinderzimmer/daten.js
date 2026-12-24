// Rinne: w Länge, hoch Höhe der Mitte (y), amp Neigung (Bogenmaß), per Takt. Zug: lauf halbe Strecke vorn, v Tempo (beide in
// Normalgröße des Felds), per Takt der Fahrten, erst Sekunden bis zur ersten Ausfahrt, ladung von vorn nach hinten.
// Der Zug steht vor der Rinne, damit die Rinne über ihm gezeichnet wird
export default {
  id: "kinderzimmer", status: "aktiv", platz: 16,
  price: 2500, rarity: "episch",
  g: 1, bounce: 0.68, grip: 1, roll: 0.96, spd: 1, maxB: 1, ballDrag: 0.12,
  farben: { plat: "#e8a33d", edge: "#ffe9b8", block: "#d9574a", bump: "#4a8fd9" },
  himmel: "innen", ton: "kinderzimmer",
  labor: [{ name: "zug", nach: 5.5, layout: 0 }, { name: "gueterzug", nach: 5.5, layout: 2 }, { name: "kippt", nach: 7.8, layout: 1 }],
  layouts: [
    { items: [{ t: "kinderzimmer-zug", dx: 0, lauf: 400, v: 235, per: 13, erst: 1, ladung: ["lok", "wuerfel"] }, { t: "kinderzimmer-rinne", dx: 0, w: 224, hoch: 300, amp: 0.43, per: 7 }] },
    { items: [{ t: "kinderzimmer-rinne", dx: 0, w: 224, hoch: 300, amp: 0.43, per: 7 }, { t: "plat", dx: 190, y: 575, w: 96 }] },
    { items: [{ t: "kinderzimmer-zug", dx: 0, lauf: 400, v: 235, per: 13, erst: 1, ladung: ["lok", "wuerfel", "dreieck", "bogen"] }] },
  ],
};
