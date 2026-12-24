// Skatepark: sonniger Tag in der Stadt, Maschendrahtzaun, Mauer mit Graffiti, Betonboden mit gelben Linien. Rampen zeichnet
// das Bauteil „ramp“, Platten und Bumper die Standardzeichnung.
import { box, FT, G, INK, lichtfleck, lin, TAU, W } from "../../zeichnen.js";

function cloud(b, x, y, s) {
  const puffs = [[-50, 6, 26], [-22, -10, 34], [14, -16, 40], [48, -2, 30], [72, 8, 20]];
  b.fillStyle = "#ffffff"; puffs.forEach(([dx, dy, r]) => { b.beginPath(); b.arc(x + dx * s, y + dy * s, r * s, 0, TAU); b.fill(); });
  b.fillRect(x - 60 * s, y + 4 * s, 140 * s, 24 * s);
  b.fillStyle = "rgba(160,200,235,.45)"; b.fillRect(x - 60 * s, y + 20 * s, 140 * s, 8 * s);
}

export default ({ srand, front, pitch }) => ({
  bg(b, R) {
    if (R.himmel) R.himmel(b, R); else {
      b.fillStyle = lin(b, R.y0, FT, [[0, "#3d9ff0"], [0.55, "#86ccff"], [1, "#dff3ff"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, FT - R.y0);
      lichtfleck(b, W * 0.14, 20, 160, "rgba(255,250,215,.8)"); b.fillStyle = "#fffbe6"; b.beginPath(); b.arc(W * 0.14, 20, 40, 0, TAU); b.fill();
      [[W * 0.36, 30, 0.9], [W * 0.7, 6, 1.1], [W * 0.93, 70, 0.7], [W * 0.02, 92, 0.75]].forEach(([x, y, s]) => cloud(b, x, y, s));
    }
    // Stadt: zwei Ebenen, hinten blasser
    const city = (base, col, win, seed) => {
      let x = R.x0 - 20, k = seed;
      while (x < R.x1 + 20) { k = (k * 16807) % 2147483647; const w = 70 + (k % 60), h = 80 + ((k >> 3) % 120);
        b.fillStyle = col; b.fillRect(x, base - h, w, h + 2);
        if (win) { b.fillStyle = win; for (let yy = base - h + 12; yy < base - 14; yy += 18) for (let xx = x + 10; xx < x + w - 12; xx += 16) b.fillRect(xx, yy, 7, 9); }
        x += w + 6; }
    };
    city(FT - 170, "#b4cde2", "rgba(255,255,255,.35)", 11);
    city(FT - 130, "#90b1cd", "rgba(255,255,255,.3)", 29);
    // Maschendrahtzaun über der Mauer
    const fy = FT - 190;
    b.strokeStyle = "rgba(90,100,115,.35)"; b.lineWidth = 1.5;
    for (let x = Math.floor(R.x0 / 18) * 18; x < R.x1 + 80; x += 18) { b.beginPath(); b.moveTo(x, fy); b.lineTo(x - 70, fy + 70); b.moveTo(x - 70, fy); b.lineTo(x, fy + 70); b.stroke(); }
    b.fillStyle = "#6c7684"; b.fillRect(R.x0, fy - 4, R.x1 - R.x0, 5);
    for (let x = Math.floor(R.x0 / 190) * 190; x < R.x1; x += 190) b.fillRect(x - 3, fy - 6, 6, 80);
    // Mauer mit Feldern, jedes zweite mit einem Graffiti-Stück
    const wy = FT - 120;
    b.fillStyle = lin(b, wy, FT, [[0, "#a9afb8"], [1, "#868c96"]]); b.fillRect(R.x0, wy, R.x1 - R.x0, 120);
    b.fillStyle = "#737a85"; b.fillRect(R.x0, wy - 8, R.x1 - R.x0, 10);
    const cols = [["#ff4fd8", "#ffd02b"], ["#22d3ee", "#ff6a3d"], ["#3ddc84", "#8b5cf6"], ["#ffd02b", "#22d3ee"], ["#ff6a3d", "#3ddc84"]];
    let n = 0;
    for (let px = Math.floor(R.x0 / 190) * 190; px < R.x1; px += 190, n++) {
      b.fillStyle = "rgba(0,0,0,.16)"; b.fillRect(px - 1, wy, 3, 120);
      if (n % 2) continue;
      const [c1, c2] = cols[(n / 2) % cols.length], mx = px + 95, my = wy + 60;
      // Bubble-Schriftzug ohne Buchstaben: vier runde Blöcke mit Schatten, Kontur, Glanz, Farbverlauf und Nasen
      const blobs = [[[-54, 4, 24], [-20, -4, 28], [16, 2, 26], [50, -2, 24]], [[-46, -6, 30], [-6, 6, 22], [30, -4, 30], [60, 8, 16]], [[-58, 8, 18], [-30, -2, 26], [4, -8, 30], [42, 4, 26]]][(n / 2) % 3];
      b.fillStyle = "rgba(0,0,0,.25)"; blobs.forEach(([dx, dy, r]) => { b.beginPath(); b.arc(mx + dx + 5, my + dy + 6, r + 5, 0, TAU); b.fill(); });
      b.fillStyle = INK; blobs.forEach(([dx, dy, r]) => { b.beginPath(); b.arc(mx + dx, my + dy, r + 5, 0, TAU); b.fill(); });
      const g = b.createLinearGradient(0, my - 30, 0, my + 30); g.addColorStop(0, c1); g.addColorStop(1, c2);
      b.fillStyle = g; blobs.forEach(([dx, dy, r]) => { b.beginPath(); b.arc(mx + dx, my + dy, r, 0, TAU); b.fill(); });
      b.fillStyle = "rgba(255,255,255,.6)"; blobs.forEach(([dx, dy, r]) => { b.beginPath(); b.ellipse(mx + dx - r * 0.3, my + dy - r * 0.45, r * 0.38, r * 0.15, -0.35, 0, TAU); b.fill(); });
      b.strokeStyle = c2; b.lineWidth = 4; b.lineCap = "round"; [[-20, 14], [16, 22], [50, 10]].forEach(([dx, l]) => { b.beginPath(); b.moveTo(mx + dx, my + 26); b.lineTo(mx + dx, my + 26 + l); b.stroke(); });
      b.fillStyle = "#fff"; b.beginPath(); const sx = mx + 72, sy = my - 26; b.moveTo(sx, sy - 9); b.lineTo(sx + 3, sy - 3); b.lineTo(sx + 9, sy); b.lineTo(sx + 3, sy + 3); b.lineTo(sx, sy + 9); b.lineTo(sx - 3, sy + 3); b.lineTo(sx - 9, sy); b.lineTo(sx - 3, sy - 3); b.closePath(); b.fill();
    }
    b.fillStyle = "#5f6670"; b.fillRect(R.x0, FT - 12, R.x1 - R.x0, 12);
    // Beton in Perspektive, gelbe Feldlinien
    pitch(b, R, "#bcc1c9", "#b4b9c2", "rgba(255,200,40,.9)");
    for (let i = 0; i < 260; i++) { b.fillStyle = srand() > 0.5 ? "rgba(60,64,72,.08)" : "rgba(255,255,255,.12)"; b.fillRect(R.x0 + srand() * (R.x1 - R.x0), FT + srand() * (R.y1 - FT), 2, 2); }
    front(b, R, "#a4aab3", "#2b2f36", "rgba(255,199,43,.55)", true);
  },
  obs(c, o, q, t, el, { farben }) {
    if (o.t !== "plat" || !o.block) return false;
    // Betonblock mit heller Stahlkante
    const x0 = q.x - o.w / 2, y = q.y, w = o.w, h = G - y;
    c.fillStyle = lin(c, y, G, [[0, "#b3b9c2"], [1, farben.block]]); c.beginPath(); box(x0, y, w, h + 6, 10)(c); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    c.strokeStyle = "#f2f5fa"; c.lineWidth = 5; c.beginPath(); c.moveTo(x0 + 4, y + 2); c.lineTo(x0 + w - 4, y + 2); c.stroke();
    return true;
  },
});
