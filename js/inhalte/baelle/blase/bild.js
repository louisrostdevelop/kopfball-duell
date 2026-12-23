// Seifenblase: durchsichtig, schillernder Rand; Spur aus kleinen aufsteigenden Blasen
import { ballDeckkraft, ballEbene, ballEbeneAuf, ballGlanz, ballPunkte, circ, kegelVerlauf, hash } from "../../zeichnen.js";

export default {
  wobble: true, glass: true, shade: false,
  draw(c, r, s) {
    c.fillStyle = "rgba(225,242,255,.14)"; c.fillRect(-r, -r, 2 * r, 2 * r);
    const L = ballEbene(c, r);
    const cg = kegelVerlauf(L, s.a + s.t * 0.7, r, ["#ff6ad5", "#ffd36a", "#6affc1", "#6ad5ff", "#b06aff", "#ff6ad5"]);
    L.fillStyle = cg; L.fillRect(-r, -r, 2 * r, 2 * r);
    L.globalCompositeOperation = "destination-in";
    const m = L.createRadialGradient(0, 0, 0, 0, 0, r);
    m.addColorStop(0, "rgba(0,0,0,.06)"); m.addColorStop(0.6, "rgba(0,0,0,.2)"); m.addColorStop(0.88, "rgba(0,0,0,.7)"); m.addColorStop(1, "rgba(0,0,0,.95)");
    L.fillStyle = m; L.fillRect(-r, -r, 2 * r, 2 * r);
    ballEbeneAuf(c, L, r);
    ballGlanz(c, r, 0.9);
    c.beginPath(); c.arc(0, 0, r * 0.8, 0.25, 1.25); c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = r * 0.05; c.lineCap = "round"; c.stroke();
  },
  trail(c, pts, r, t) {
    ballPunkte(pts, 2, (p, u) => {
      const z = r * (0.14 + hash(p.id) * 0.2), x = p.x + Math.sin(u * 9 + p.id) * r * 0.25, y = p.y - u * r * 1.4 + (hash(p.id * 5) - 0.5) * r * 0.8;
      c.globalAlpha = ballDeckkraft * (p.k * (1 - u));
      circ(c, x, y, z); c.fillStyle = "rgba(225,242,255,.3)"; c.fill();
      c.strokeStyle = `hsl(${(p.id * 40 + t * 120) % 360},95%,75%)`; c.lineWidth = Math.max(1.5, r * 0.05); c.stroke();
      circ(c, x - z * 0.4, y - z * 0.4, z * 0.22); c.fillStyle = "rgba(255,255,255,.9)"; c.fill();
    });
    c.globalAlpha = ballDeckkraft;
  },
};
