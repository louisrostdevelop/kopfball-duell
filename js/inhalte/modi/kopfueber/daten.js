export default {
  id: "kopfueber", status: "vorrat", typ: "regeln",
  c1: "#ffc56b", c2: "#6a3fa0",
  g: 1, bounce: 0.68, grip: 1, roll: 0.97, spd: 1, maxB: 1, ballDrag: 0.12,
  decke: 160, jubel: 2,
  farben: { plat: "#6a3fa0", edge: "#ffc56b", block: "#8a4b2e", bump: "#ff7a7a" },
  himmel: "aussen", ton: "stadion",
  // Unter der niedrigen Decke fiele doppelt so oft ein Tor wie sonst: Tore kleiner, Ball größer, Schüsse sanfter
  regeln: { len: 90, goal: 0.84, ball: 1.12, kick: 0.9 },
};
