// Backrooms: leere gelbe Flure unter brummenden Leuchtstoffröhren.
// Ein Fluchtpunkt für alles: derselbe wie Boden und Tore (weit über dem Bild, man schaut leicht von oben in den Raum).
// Deshalb keine Decke von unten, sondern eine hohe Wand mit Leuchtstoffröhren an Drähten; Durchgänge zeigen den Flur
// dahinter in derselben Perspektive. Feldlinien als abgewetztes Klebeband auf dem Teppich.
// Noclip-Türen zeichnet das Bauteil „portal“, Bumper die Standardzeichnung.
import { box, FT, G, INK, lichtfleck, lin, TAU, W } from "../../zeichnen.js";

export default ({ srand, front, pitch }) => ({
  bg(b, R) {
    const VY = G - (G - FT) / 0.18, vx = W / 2, base = FT - 20;
    const toV = (x, y, q) => [vx + (x - vx) * q, VY + (y - VY) * q];   // Punkt um q weiter nach hinten
    // Wand: warmes Gelb, oben dunkler (das Licht hängt tiefer), feine Tapetenstreifen
    b.fillStyle = lin(b, R.y0, base, [[0, "#6f6223"], [0.35, "#b9a44c"], [0.7, "#d6c46c"], [1, "#cdb960"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, base - R.y0);
    for (let x = Math.floor(R.x0 / 24) * 24; x < R.x1; x += 24) { b.fillStyle = "rgba(120,100,30,.10)"; b.fillRect(x, R.y0, 2, base - R.y0); b.fillStyle = "rgba(255,248,200,.06)"; b.fillRect(x + 12, R.y0, 1, base - R.y0); }
    // Leuchtstoffröhren: eine Reihe in gleichem Abstand, Licht fällt als Kegel auf die Wand
    const lampY = 26, gap = 300, lamps = [];
    for (let x = vx - gap * 6; x <= vx + gap * 6; x += gap) if (x > R.x0 - 200 && x < R.x1 + 200) lamps.push(x);
    b.save(); b.globalCompositeOperation = "lighter";
    for (const x of lamps) {
      // Licht nach unten auf die Wand (Kegel), nach oben nur ein schwacher Schein
      const g = b.createRadialGradient(x, lampY + 10, 10, x, lampY + 150, 260); g.addColorStop(0, "rgba(255,248,205,.30)"); g.addColorStop(1, "rgba(255,248,205,0)");
      b.fillStyle = g; b.fillRect(x - 280, R.y0, 560, base - R.y0);
    }
    b.restore();
    // Durchgänge: Zarge, Flurboden, Seitenwand des Flurs (auf der vom Fluchtpunkt abgewandten Seite), hinten Licht
    const dw = 116, dh = 176, dy = base - dh;
    for (const dx of [-555, -185, 185, 555]) {
      const x0 = vx + dx - dw / 2, x1 = x0 + dw;
      b.save(); b.beginPath(); b.rect(x0, dy, dw, dh); b.clip();
      b.fillStyle = lin(b, dy, base, [[0, "#3f3714"], [1, "#6b5d27"]]); b.fillRect(x0, dy, dw, dh);   // Flurwand hinten (im Schatten)
      const q = 0.955, [ix0, iy] = toV(x0, base, q), [ix1] = toV(x1, base, q);
      // Flurboden
      b.fillStyle = lin(b, iy, base, [[0, "#7c6c2e"], [1, "#a8954a"]]);
      b.beginPath(); b.moveTo(x0, base); b.lineTo(x1, base); b.lineTo(ix1, iy); b.lineTo(ix0, iy); b.closePath(); b.fill();
      // seitliche Flurwand
      const side = dx < 0 ? [x0, ix0] : [x1, ix1];
      b.fillStyle = "rgba(40,34,10,.45)"; b.beginPath(); b.moveTo(side[0], dy - 40); b.lineTo(side[0], base); b.lineTo(side[1], iy); b.lineTo(side[1], dy - 40); b.closePath(); b.fill();
      // Licht am Ende des Flurs
      const g = b.createRadialGradient((ix0 + ix1) / 2, iy - 50, 4, (ix0 + ix1) / 2, iy - 50, 70); g.addColorStop(0, "rgba(255,245,190,.45)"); g.addColorStop(1, "rgba(255,245,190,0)");
      b.fillStyle = g; b.fillRect(x0, dy, dw, dh);
      // Schatten unter dem Sturz
      b.fillStyle = lin(b, dy, dy + 34, [[0, "rgba(20,16,4,.55)"], [1, "rgba(20,16,4,0)"]]); b.fillRect(x0, dy, dw, 34);
      b.restore();
      // Zarge
      b.strokeStyle = "#e4d488"; b.lineWidth = 7; b.beginPath(); b.moveTo(x0 - 3.5, base); b.lineTo(x0 - 3.5, dy - 3.5); b.lineTo(x1 + 3.5, dy - 3.5); b.lineTo(x1 + 3.5, base); b.stroke();
      b.strokeStyle = "rgba(90,76,25,.6)"; b.lineWidth = 2; b.beginPath(); b.moveTo(x0 - 7, base); b.lineTo(x0 - 7, dy - 7); b.lineTo(x1 + 7, dy - 7); b.lineTo(x1 + 7, base); b.stroke();
    }
    // Röhren selbst (vor der Wand, an zwei Drähten nach oben aus dem Bild)
    for (const x of lamps) {
      b.strokeStyle = "rgba(60,50,15,.55)"; b.lineWidth = 2; b.beginPath(); b.moveTo(x - 60, lampY); b.lineTo(x - 60, R.y0); b.moveTo(x + 60, lampY); b.lineTo(x + 60, R.y0); b.stroke();
      b.fillStyle = "#9c8e55"; b.beginPath(); box(x - 82, lampY - 4, 164, 14, 4)(b); b.fill();
      b.fillStyle = "#fffdf0"; b.beginPath(); box(x - 76, lampY + 6, 152, 7, 3.5)(b); b.fill();
      b.save(); b.globalCompositeOperation = "lighter"; lichtfleck(b, x, lampY + 10, 90, "rgba(255,250,215,.35)"); b.restore();
    }
    // Fußleiste
    b.fillStyle = "#8a7a34"; b.fillRect(R.x0, base, R.x1 - R.x0, FT - base); b.fillStyle = "rgba(255,250,200,.35)"; b.fillRect(R.x0, base, R.x1 - R.x0, 3);
    b.fillStyle = "rgba(30,24,6,.35)"; b.fillRect(R.x0, FT - 3, R.x1 - R.x0, 3);
    // Teppich: Bahnen in Perspektive, Linien als abgewetztes Klebeband
    pitch(b, R, "#b5a24c", "#ae9b48", "rgba(255,248,210,.38)");
    for (let i = 0; i < 900; i++) { b.fillStyle = srand() > 0.5 ? "rgba(90,75,20,.10)" : "rgba(255,245,190,.06)"; b.fillRect(R.x0 + srand() * (R.x1 - R.x0), FT + srand() * (R.y1 - FT), 2, 2); }
    // feuchte Stellen, weich auslaufend, flach in der Bodenebene
    for (const [dx, y, w] of [[-470, 455, 90], [400, 560, 120], [690, 410, 70]]) {
      b.save(); b.translate(vx + dx, y); b.scale(1, 0.22);
      const g = b.createRadialGradient(0, 0, 0, 0, 0, w); g.addColorStop(0, "rgba(80,66,18,.22)"); g.addColorStop(0.7, "rgba(80,66,18,.12)"); g.addColorStop(1, "rgba(80,66,18,0)");
      b.fillStyle = g; b.beginPath(); b.arc(0, 0, w, 0, TAU); b.fill(); b.restore();
    }
    // Vignette
    const vg = b.createRadialGradient(vx, 360, 320, vx, 360, 1150); vg.addColorStop(0, "rgba(40,32,5,0)"); vg.addColorStop(1, "rgba(40,32,5,.32)");
    b.fillStyle = vg; b.fillRect(R.x0, R.y0, R.x1 - R.x0, R.y1 - R.y0);
    front(b, R, "#a8964a", "#2f2a12", "rgba(255,250,200,.45)", true);
  },
  obs(c, o, q, t, el, { hi }) {
    if (o.t !== "plat") return false;
    const x = q.x, y = q.y, x0 = x - o.w / 2, w = o.w, h = o.block ? G - y : o.h;
    if (o.block) { // Stück Wand mit Fußleiste
      c.fillStyle = lin(c, y, G, [[0, "#dcc96f"], [1, "#bfa94f"]]); c.fillRect(x0, y, w, h + 4); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x0, y, w, h + 4);
      for (let k = 1; k < w / 14; k++) { c.fillStyle = k % 2 ? "rgba(150,130,50,.14)" : "rgba(255,245,190,.08)"; c.fillRect(x0 + k * 14, y + 2, 7, h - 12); }
      c.fillStyle = "#8f7f38"; c.fillRect(x0, G - 12, w, 12);
    } else { // Leuchtstoffröhre an Drähten
      c.strokeStyle = "rgba(90,80,40,.6)"; c.lineWidth = 2; c.beginPath(); c.moveTo(x0 + 16, y); c.lineTo(x0 + 16, -300); c.moveTo(x0 + w - 16, y); c.lineTo(x0 + w - 16, -300); c.stroke();
      if (hi) { c.save(); c.globalCompositeOperation = "lighter"; const g = c.createRadialGradient(x, y + h, 4, x, y + h, w * 0.7); g.addColorStop(0, "rgba(255,250,210,.35)"); g.addColorStop(1, "rgba(255,250,210,0)"); c.fillStyle = g; c.fillRect(x - w, y - 20, w * 2, w); c.restore(); }
      c.fillStyle = "#e9e2bf"; c.beginPath(); box(x0, y, w, h, 4)(c); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
      c.fillStyle = "#fffef2"; c.beginPath(); box(x0 + 6, y + 5, w - 12, h - 10, 3)(c); c.fill();
    }
    return true;
  },
  air(c, { t, calm }) {
    if (calm) return;
    // Brummendes Licht: selten ein kurzes Flackern, nie richtig dunkel
    const f = Math.sin(t * 1.7) * Math.sin(t * 5.3 + 1) * Math.sin(t * 0.37);
    if (f > 0.55) { c.fillStyle = `rgba(30,25,5,${Math.min(0.08, (f - 0.55) * 0.3)})`; c.fillRect(-900, -200, W + 1800, 1100); }
  },
});
