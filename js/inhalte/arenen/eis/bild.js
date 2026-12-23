// Eishalle: Tribüne mit Publikum (Feld publikum), Eisfläche mit Linien, Laufbande, Schneeflocken. Hindernisse: Eisplatten mit
// Zapfen, Eisblöcke.
import { bauBlock, box, displayFont, FT, G, H, hintenX, INK, streu, TAU, W } from "../../zeichnen.js";

function standsBlock(b, R, top, c1, c2) {
  const h = FT - 40 - top;
  const g = b.createLinearGradient(0, top, 0, FT - 40); g.addColorStop(0, c1); g.addColorStop(1, c2);
  b.fillStyle = g; b.fillRect(R.x0, top, R.x1 - R.x0, h);
  // Stufen
  for (let i = 1; i < 7; i++) { b.fillStyle = "rgba(0,0,0,.12)"; b.fillRect(R.x0, top + h * i / 7, R.x1 - R.x0, 2); }
  // Bande hinter dem Feld
  b.fillStyle = "#08102a"; b.fillRect(R.x0, FT - 40, R.x1 - R.x0, 40);
}
/** Laufbande hinter dem Feld */
function bande(c, t) {
  const y = FT - 38, h = 28;
  c.save(); c.beginPath(); c.rect(-900, y, W + 1800, h); c.clip();
  c.fillStyle = "#0b2533"; c.fillRect(-900, y, W + 1800, h);
  c.font = `17px ${displayFont()}`; c.textBaseline = "middle"; c.textAlign = "left";
  const msg = "HEADSTARS  •  ", /* i18n-ok: Marke */ sp = c.measureText(msg).width + 24, off = (t * 50) % sp;
  c.fillStyle = "rgba(140,220,255,.7)";
  for (let i = -9; i < 18; i++) c.fillText(msg, i * sp - off, y + h / 2 + 1);
  c.restore();
}

export default ({ srand, front }) => ({
  publikum: { top: 112, bot: FT - 52, rows: 6, gaps: 0.1, base: "#24485e", alt: "#e9f7ff" },
  bg(b, R) {
    const sky = b.createLinearGradient(0, R.y0, 0, FT);
    sky.addColorStop(0, "#03101b"); sky.addColorStop(1, "#0e2f42");
    b.fillStyle = sky; b.fillRect(R.x0, R.y0, R.x1 - R.x0, FT - R.y0);
    b.strokeStyle = "#0a2433"; b.lineWidth = 10;
    for (let x = R.x0; x < R.x1; x += 150) { b.beginPath(); b.moveTo(x, R.y0); b.lineTo(x + 75, 100); b.lineTo(x + 150, R.y0); b.stroke(); }
    standsBlock(b, R, 104, "#11293a", "#17394f");
    b.fillStyle = "#dff3fb"; b.fillRect(R.x0, FT - 40, R.x1 - R.x0, 34);
    b.fillStyle = "#22d3ee"; b.fillRect(R.x0, FT - 8, R.x1 - R.x0, 3);
    const ice = b.createLinearGradient(0, FT, 0, G); ice.addColorStop(0, "#8fcfe6"); ice.addColorStop(1, "#e3f8ff");
    b.fillStyle = ice; b.fillRect(R.x0, FT - 5, R.x1 - R.x0, G - FT + 5);
    b.strokeStyle = "rgba(255,255,255,.6)"; b.lineWidth = 2;
    for (let i = 0; i < 40; i++) { const x = R.x0 + srand() * (R.x1 - R.x0), y = FT + srand() * (G - FT); b.beginPath(); b.moveTo(x, y); b.lineTo(x + 40 + srand() * 60, y + srand() * 8); b.stroke(); }
    b.strokeStyle = "rgba(220,40,60,.65)"; b.lineWidth = 6; b.beginPath(); b.moveTo(W / 2, FT); b.lineTo(W / 2, G); b.stroke();
    b.strokeStyle = "rgba(34,120,220,.55)"; [W * 0.3, W * 0.7].forEach(x => { b.beginPath(); b.moveTo(hintenX(x), FT); b.lineTo(x, G); b.stroke(); });
    b.strokeStyle = "rgba(220,40,60,.65)"; b.lineWidth = 4; b.beginPath(); b.ellipse(W / 2, (FT + G) / 2, 120, 44, 0, 0, TAU); b.stroke();
    front(b, R, "#cdeefa", "#0d2b3c", "rgba(34,211,238,.5)");
  },
  mid(c, s) { if (!s.still) bande(c, s.t); },
  lite(c, s) { bande(c, s.t); },
  obs(c, o, q, t, el, s) {
    if (o.t !== "plat") return false;
    const x0 = q.x - o.w / 2, y = q.y, w = o.w, h = o.block ? G - y : o.h;
    if (o.block) { // Eisblock mit Rissen
      bauBlock(c, o, q, t, el, { ...s, oben: "#e6f8ff" });
      c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 2; c.beginPath(); c.moveTo(x0 + w * 0.2, y + 16); c.lineTo(x0 + w * 0.32, y + h * 0.6); c.moveTo(x0 + w * 0.7, y + 20); c.lineTo(x0 + w * 0.62, y + h * 0.5); c.stroke();
    } else { // Eisplatte mit Zapfen
      c.fillStyle = s.farben.plat; c.beginPath(); box(x0, y, w, h, 6)(c); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
      if (o.icicle) { c.fillStyle = "#e9f7ff"; for (let k = 0; k < Math.floor(w / 22); k++) { const ix = x0 + 10 + k * 22, il = 12 + ((k * 7) % 11); c.beginPath(); c.moveTo(ix - 6, y + h); c.lineTo(ix, y + h + il); c.lineTo(ix + 6, y + h); c.closePath(); c.fill(); c.stroke(); } }
      c.fillStyle = "rgba(255,255,255,.75)"; c.beginPath(); box(x0 + 6, y + 3, w * 0.4, 4, 2)(c); c.fill();
    }
    return true;
  },
  air(c, { t }) {
    c.fillStyle = "rgba(255,255,255,.75)";
    for (let i = 0; i < 70; i++) {
      const [sx, sy] = streu(i + 1), sp = 30 + (i % 7) * 9;
      const x = -200 + sx * (W + 400) + Math.sin(t * 0.8 + i) * 24, y = ((sy * (H + 80) + t * sp) % (H + 80)) - 40;
      c.beginPath(); c.arc(x, y, 1.5 + (i % 3), 0, TAU); c.fill();
    }
  },
});
