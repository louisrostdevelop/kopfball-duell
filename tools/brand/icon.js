/* global document */
// App-Icon „Kopf + Ball“ wie auf der Startseite: Kalle schaut hoch zum Spielball, dahinter Lichtkegel, Lichter und Podest-Ringe.
// Zeichnet mit den echten Spielgrafiken (drawHead, drawBall), der Kopf sieht also immer aus wie im Spiel.
import { drawHead, drawBall } from "../../js/ui/render/art.js";

const LOOKS = {
  // Kopf und Ball getrennt, mit Bühne
  full: { head: [274, 346, 133], ball: [294, 80, 60], look: -Math.PI / 2, stage: true },
  // bis 48 px: nur Kopf und Ball, so groß wie möglich
  small: { head: [252, 338, 148], ball: [384, 114, 98], look: -Math.PI / 3, stage: false, band: .15 },
  // 16 px: noch größer, das Stirnband kräftiger (sonst verschwimmt das Rot mit Kontur und Glanz)
  tiny: { head: [250, 336, 162], ball: [392, 118, 94], look: -Math.PI / 3, stage: false, band: .27 },
};

/** Verkleinern in Halbschritten: jeder Bildpunkt mittelt alle Punkte darunter (Chrome glättet sonst zu grob) */
function shrink(c, px) {
  while (c.width > px) {
    const n = document.createElement("canvas"); n.width = n.height = Math.max(px, c.width / 2);
    const x = n.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(c, 0, 0, n.width, n.width); c = n;
  }
  return c;
}

/**
 * @param {number} px Kantenlänge
 * @param {{ safe?: number, round?: boolean, small?: boolean, pad?: number }} [o] safe: Motiv kleiner auf vollem Grund (maskable
 *   Icons, Sicherheitszone); round: runde Ecken; small: vereinfacht für kleine Größen; pad: durchsichtiger Rand in Pixeln
 */
export function iconCanvas(px, { safe = 1, round = false, small = false, pad = 0 } = {}) {
  const size = px - 2 * pad, L = !small ? LOOKS.full : size < 24 ? LOOKS.tiny : LOOKS.small, up = Math.max(1, 2 ** Math.ceil(Math.log2(1024 / size)));
  const c = document.createElement("canvas"); c.width = c.height = size * up;
  const x = c.getContext("2d"), s = c.width / 512, TAU = Math.PI * 2;
  x.scale(s, s);
  if (round) { x.beginPath(); x.roundRect(0, 0, 512, 512, 512 * 0.22); x.clip(); }
  // Hintergrund: tiefes Blau mit Lichtkegel hinter dem Kopf
  let g = x.createRadialGradient(256, 250, 10, 256, 260, 360);
  for (const [o, col] of small ? [[0, "#5b90ff"], [.5, "#2f5bd0"], [1, "#182a78"]] : [[0, "#4f7ee8"], [.35, "#2c4fb0"], [.75, "#1b2b6b"], [1, "#100c33"]]) g.addColorStop(o, col);
  x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  if (L.stage) {
    // unscharfe Stadionlichter
    x.save(); x.filter = `blur(${6 * s}px)`;
    for (const [lx, ly, lr, a] of [[78, 120, 26, .22], [440, 96, 34, .2], [452, 214, 16, .25], [60, 226, 14, .2], [470, 330, 20, .14], [40, 350, 22, .12]]) {
      x.globalAlpha = a; x.fillStyle = "#cfe0ff"; x.beginPath(); x.arc(lx, ly, lr, 0, TAU); x.fill();
    }
    x.restore();
    // Lichtstrahl von oben
    x.save(); x.globalCompositeOperation = "lighter";
    g = x.createLinearGradient(256, 0, 256, 420); g.addColorStop(0, "rgba(160,200,255,.35)"); g.addColorStop(1, "rgba(160,200,255,0)");
    x.fillStyle = g; x.beginPath(); x.moveTo(206, 0); x.lineTo(346, 0); x.lineTo(446, 430); x.lineTo(106, 430); x.closePath(); x.fill();
    x.restore();
  }
  x.translate(256, 256); x.scale(safe, safe); x.translate(-256, -256);
  const [hx, hy, hr] = L.head, [bx, by, br] = L.ball;
  if (L.stage) {
    // Podest-Ringe
    x.save(); x.lineWidth = 6;
    for (const [ry, a] of [[30, .55], [46, .3]]) { x.strokeStyle = `rgba(110,200,255,${a})`; x.beginPath(); x.ellipse(hx, 456, ry * 4.6, ry, 0, 0, TAU); x.stroke(); }
    x.fillStyle = "rgba(10,8,32,.45)"; x.beginPath(); x.ellipse(hx, 456, 118, 22, 0, 0, TAU); x.fill();
    x.restore();
  }
  // Kopf erst einzeln zeichnen, dann einmal mit Leuchten einsetzen (sonst legt sich das Leuchten jeder Teilform über die anderen)
  const hc = document.createElement("canvas"); hc.width = hc.height = c.width;
  const h = hc.getContext("2d"); h.scale(s, s);
  drawHead(h, "kalle", hx, hy, hr, { dir: 1, look: L.look, mood: "", t: 1 });
  if (L.band) {
    h.beginPath(); h.arc(hx, hy, hr * 1.02, 0, TAU); h.clip();
    h.beginPath(); h.moveTo(hx - hr * 1.1, hy - hr * .58); h.quadraticCurveTo(hx + hr * .1, hy - hr * .78, hx + hr * 1.1, hy - hr * .56);
    h.strokeStyle = "#ff3b30"; h.lineWidth = hr * L.band; h.stroke();
  }
  x.save(); if (L.stage) { x.shadowColor = "rgba(120,180,255,.6)"; x.shadowBlur = 22 * s; }
  x.drawImage(hc, 0, 0, 512, 512);
  x.restore();
  // Ball über dem Kopf mit Aufprall-Strichen
  x.save(); x.shadowColor = "rgba(0,0,0,.45)"; x.shadowOffsetY = 4 * s; x.shadowBlur = 5 * s;
  drawBall(x, "klassik", bx, by, br, 0.5, 1, null, { t: 1 });
  x.restore();
  if (L.stage) {
    x.strokeStyle = "#fff8e8"; x.lineWidth = 12; x.lineCap = "round";
    for (const a of [-.42, .06]) for (const d of [-1, 1]) {
      const cos = Math.cos(a) * d, sin = Math.sin(a);
      x.beginPath(); x.moveTo(bx + cos * br * 1.45, by + sin * br * 1.45); x.lineTo(bx + cos * br * 1.95, by + sin * br * 1.95); x.stroke();
    }
  }
  const out = document.createElement("canvas"); out.width = out.height = px;
  out.getContext("2d").drawImage(shrink(c, size), pad, pad);
  return out;
}
