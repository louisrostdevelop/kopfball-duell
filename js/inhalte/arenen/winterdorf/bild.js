// Vorläufig: einfache Formen zum Spielen (blauer Abend, Tannen, Häuser, Schneemann, Fäustling, Haufen, Schneefall).
// Alles Bewegte folgt aus o.z (ph, k, hand, seite; Beschreibung in mechanik.js) und der Spielzeit
import { COL, G, INK, TAU, W, blit, ell, glow, layer, lin, poly, shape } from "../../zeichnen.js";

const tanne = (c, x, y, h, col) => { for (let i = 0; i < 3; i++) shape(c, poly([[x - h * (0.34 - i * 0.08), y - h * i * 0.26], [x + h * (0.34 - i * 0.08), y - h * i * 0.26], [x, y - h * (0.48 + i * 0.26)]]), col, INK, 3); };
function haus(c, x, y, w, h, col) {
  shape(c, poly([[x - w / 2, y], [x + w / 2, y], [x + w / 2, y - h], [x - w / 2, y - h]]), col, INK, 4);
  shape(c, poly([[x - w * 0.62, y - h], [x + w * 0.62, y - h], [x, y - h * 1.75]]), "#f4f9ff", INK, 4);
  for (const d of [-0.24, 0.24]) shape(c, poly([[x + w * (d - 0.11), y - h * 0.25], [x + w * (d + 0.11), y - h * 0.25], [x + w * (d + 0.11), y - h * 0.65], [x + w * (d - 0.11), y - h * 0.65]]), "#ffd978", INK, 3);
}
function schneemann(c) {
  shape(c, ell(0, 0, 105, 100), "#f7fbff", INK, 5); shape(c, ell(0, -128, 68, 64), "#f7fbff", INK, 5);
  shape(c, poly([[-46, -178], [46, -178], [38, -240], [-38, -240]]), "#33415f", INK, 5);
  for (const d of [-22, 22]) shape(c, ell(d, -140, 7, 9), INK, null);
  shape(c, poly([[-4, -130], [-4, -114], [34, -118]]), "#ff8a3d", INK, 3);
}
// Fäustling: Mitte (0, 0), r = Fangkreis der Mechanik, Daumen zur Seite d, Stulpe nach oben
function faeustling(c, r, d) {
  shape(c, ell(d * r * 0.72, r * 0.02, r * 0.3, r * 0.42), "#e2483d", INK, 5);
  shape(c, ell(0, 0, r * 0.8, r * 0.94), "#e2483d", INK, 5);
  shape(c, poly([[-r * 0.62, -r * 0.68], [r * 0.62, -r * 0.68], [r * 0.56, -r * 1.12], [-r * 0.56, -r * 1.12]]), "#ffffff", INK, 5);
}

export default kit => ({
  bg(b, R) {
    b.fillStyle = lin(b, R.y0, kit.FT, [[0, "#20306b"], [0.6, "#5b74b8"], [1, "#ffc7a3"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, kit.FT - R.y0);
    glow(b, W * 0.5, 330, 420, "255,214,150", 0.6);
    for (let x = R.x0, i = 0; x < R.x1 + 80; x += 74, i++) tanne(b, x, kit.FT, 150 + (i * 37) % 70, i % 2 ? "#2d5a63" : "#356b6c");
    [[0.1, 120, 80, "#c9605a"], [0.24, 100, 96, "#d99a5b"], [0.76, 110, 90, "#7b8fc7"], [0.9, 124, 78, "#b9785a"]].forEach(([f, w, h, col]) => haus(b, W * f, kit.FT, w, h, col));
    kit.pitch(b, R, "#cfe9f7", "#bfdff2", null); kit.fieldLines(b, "rgba(214,72,96,.55)", R); kit.front(b, R, "", "#5d86a8", "", true);
  },
  mid(c, s) {
    const hoch = s.goalT < 3 && !s.calm ? Math.abs(Math.sin(s.goalT * 5)) * 16 : 0;
    blit(c, layer("winterdorf-mann", -115, -250, 115, 110, schneemann), W * 0.5, kit.FT - 40 - hoch);
  },
  obs(c, o, q, t, el, s) {
    if (o.t === "winterdorf-haufen") {
      c.beginPath(); c.moveTo(q.x - o.w / 2, G); c.quadraticCurveTo(q.x, G - o.hoch * 2, q.x + o.w / 2, G); c.closePath();
      c.fillStyle = "#ffffff"; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
      shape(c, ell(q.x + o.w * 0.1, G - o.hoch * 0.3, o.w * 0.24, o.hoch * 0.14), "#d5e8f5", null);
      return true;
    }
    if (o.t !== "winterdorf-hand") return false;
    const z = o.z || { ph: "da", k: 0, hand: 1, seite: 0 }, vorschau = el === 0 && s.calm;   // kleine Vorschau: im Feld zeigen
    const drin = z.ph === "da" || z.ph === "haelt" || vorschau ? 1 : z.ph === "weg" ? 1 - z.k : 0, wink = z.ph === "winkt" ? Math.min(1, z.k * 6) : 0;
    if (!drin && !wink) return true;
    const x = q.x + (wink && !s.calm ? Math.sin(z.k * TAU * 3) * 16 : 0);
    c.setLineDash([10, 9]); c.lineWidth = 4; c.strokeStyle = "rgba(226,72,61,.75)"; c.globalAlpha = drin || wink; c.beginPath(); c.arc(q.x, o.hoehe, o.r, 0, TAU); c.stroke(); c.setLineDash([]);
    c.globalAlpha = drin ? Math.min(1, drin * 2) : wink * 0.55;
    c.translate(x, o.hoehe - (1 - drin) * 46); const g = drin ? 1 : 0.7; c.scale(g, g); faeustling(c, o.r, z.hand);
    c.globalAlpha = 1;
    if (z.seite && z.ph === "haelt") shape(c, poly([[z.seite * (o.r + 14), -16], [z.seite * (o.r + 14), 16], [z.seite * (o.r + 42), 0]]), [COL.p1, COL.p2][z.seite < 0 ? 0 : 1], INK, 4);
    return true;
  },
  air(c, s) {
    const n = 46, H0 = s.y0 ?? 0; c.fillStyle = "rgba(255,255,255,.85)";
    for (let i = 0; i < n; i++) {
      const f = s.calm ? 0 : s.t * (38 + (i * 13) % 40), y = H0 + ((i * 137.5 + f) % (G - H0)), x = s.x0 + ((i * 271.3 + (s.calm ? 0 : Math.sin(s.t * 0.6 + i) * 18)) % (s.x1 - s.x0));
      c.globalAlpha = 0.45 + (i % 4) * 0.12; c.beginPath(); c.arc(x, y, 2 + (i % 3), 0, TAU); c.fill();
    }
    c.globalAlpha = 1;
  },
});
