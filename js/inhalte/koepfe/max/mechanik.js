// Super Meteor: steigt ins All und schlägt dann schräg von oben im Tor ein. Der Einschlag wirft um, wer daneben steht
import { BAR_T, G, GOAL_W, W, aim, barY, einschlag, ev } from "../../werkzeug.js";

export default {
  super: {
    start(st, p, b, ziel) { b.vx = 0; b.vy = -2300; b.fxTX = ziel.x; b.fxTY = G; },
    flug(st, b) {
      if (b.fxP === 0 && b.y < -230) {
        // Bahn so legen, dass der Meteor knapp unter der Latte durch ins Tor fällt (nicht an die Lattenecke)
        b.fxP = 2; const side = b.fxO ? -1 : 1, gl = side > 0 ? W - GOAL_W : GOAL_W, yc = barY(st, b.fxO ? 0 : 1) + BAR_T / 2 + b.r + 16;
        b.x = gl - side * (yc + 240) / 2; b.y = -240; b.fxTX = gl + side * (G - yc) / 2; b.fxTY = G; aim(b, b.fxTX, b.fxTY, 720); ev(st, { t: "launch", x: b.x, y: 0 });
      }
      if (b.fxP === 2) aim(b, b.fxTX, b.fxTY, 720);   // gerade Bahn halten (Luftwiderstand würde sie sonst verbiegen)
      return (b.fxP === 0 && b.fxT > 1.2) || b.fxT > 2.5;
    },
    verdeckt: b => b.fxP === 0,
    boden(st, b) { if (b.fxP === 2) einschlag(st, b); return false; },
  },
};
