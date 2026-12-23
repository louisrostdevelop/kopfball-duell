// Bild vom Spielfeld für „Schreib uns“ (ui/feedback.js): so, wie es gerade steht, aber ohne die Namen der Spieler
import { $ } from "../ui/dom.js";
import { render } from "../ui/render/render.js";
import { App } from "./state.js";

const WIDTH = 640;

/** Nur mit laufendem Spiel; beim Tor-Moment nicht, dort steht der Name des Schützen groß im Bild */
export const canPicture = () => App.mode !== "demo" && App.st.ph !== "goal";

/** JPEG als Base64 mit höchstens max Zeichen, "" wenn es gerade nicht geht */
export function fieldPicture(max) {
  if (!canPicture()) return "";
  render(App.st, performance.now() / 1000, { frozen: true, ballSkin: App.ball });
  const cv = $("cv"), c = document.createElement("canvas");
  c.width = WIDTH; c.height = Math.round(WIDTH * cv.height / cv.width);
  c.getContext("2d").drawImage(cv, 0, 0, c.width, c.height);
  for (const q of [0.7, 0.4, 0.2]) { const s = c.toDataURL("image/jpeg", q).split(",")[1]; if (s.length <= max) return s; }
  return "";
}
