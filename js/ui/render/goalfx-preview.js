// Vorschau einer Toranimation in den Menüs: kleine Bühne mit Tor, Schütze und Gegner, läuft in Schleife. Gezeichnet mit
// denselben Szenen wie im Spiel (goalfx.js), ohne die Ebene über dem ganzen Bild (screen). Bei „Weniger Bewegung“ steht das Bild der Pointe.
import { COL, FOOT, G, GOAL_W, H, HR, SR } from "../../content/config.js";
import { cosById } from "../../content/cosmetics.js";
import { reducedMotion } from "../motion.js";
import { drawHead, drawWornShoe } from "./art.js";
import { drawReact, makeScene, sceneReact, sceneScale, stillScene } from "./goalfx.js";
import { makeParts } from "./parts.js";
import { arenaThumb } from "./render.js";

const BREITE = 860, UNTEN = 10;      // sichtbarer Teil des Felds, Rand unter dem Rasen (wie arenaThumb)
const PAUSE = 0.7, ORT = [430, 730];   // s Ruhe zwischen zwei Durchläufen; Schütze und Gegner
const TAU = Math.PI * 2;

/** Zeichenfläche w x h; zeige(ids, head, shoes) spielt diese Animationen reihum für den Kopf ([] = normales Tor) */
export function goalPreview(w, h) {
  const cv = document.createElement("canvas"), r = Math.min(2, window.devicePixelRatio || 1), c = cv.getContext("2d"), parts = makeParts();
  cv.width = Math.round(w * r); cv.height = Math.round(h * r); cv.style.width = w + "px"; cv.style.height = h + "px"; cv.className = "goalprev";
  const k = cv.width / BREITE, oben = H - UNTEN - cv.height / k;
  let ids = [], nr = 0, wer = "kalle", schuh = null, s = null, t = 0, vor = 0, bg = null;
  let an = false, da = false, fertig = false;   // Schleife läuft; war schon zu sehen; Standbild ist gezeichnet

  const api = { P: o => { if (!reducedMotion()) parts.add(o, 300); }, n: n => Math.ceil(n / 2), shake() {}, flash() {}, hi: false, get calm() { return reducedMotion(); } };
  function start() {
    const it = cosById(ids[nr++ % Math.max(1, ids.length)]); parts.clear(); t = 0;
    s = it ? makeScene(it.fx, { head: it.head, x: GOAL_W / 2, y: 520, dir: 1, i: 0, col: COL.p1, skin: "klassik", ch: wer, gegner: gegner(), ox: ORT[1], pos: ORT, schrift: { x: 470, y: 400, k: 1 } }) : null;
    if (!s) return;
    s.gr = s.ende = sceneScale(s.def, G - oben - 24);
    s.def.start?.(s, api);
  }
  const gegner = () => (wer === "nala" ? "kalle" : "nala");
  function spieler(i, q) {
    const ch = i ? gegner() : wer, dir = i ? -1 : 1, p = { i, ch, x: ORT[i], y: G - FOOT - SR, dir };
    const rc = q && sceneReact(q.def, i ? "opp" : "me"), re = rc && drawReact({ kind: rc.kind, t: rc.t + q.t }, p, HR), hop = i || reducedMotion() ? 0 : Math.abs(Math.sin(t * 7)) * 16;
    c.fillStyle = "rgba(0,0,20,.3)"; c.beginPath(); c.ellipse(p.x, G + 3, HR * 0.95, 9, 0, 0, TAU); c.fill();
    p.y -= hop;
    c.save(); c.translate(p.x + (re?.dx || 0), p.y + HR); c.rotate(re?.rot || 0); c.translate(-p.x, -p.y - HR);
    drawHead(c, ch, p.x, p.y, HR, { dir, mood: re?.mood || (i ? "sad" : "happy"), look: dir > 0 ? Math.PI : 0, t });
    if (re?.face) { c.save(); re.face(c); c.restore(); }
    c.restore();
    drawWornShoe(c, i ? null : schuh, p.x + dir * 14, p.y + FOOT, SR * 1.6, dir, i ? COL.p2 : COL.p1, 0, t);
    if (re?.front) { c.save(); re.front(c); c.restore(); }
  }
  function male() {
    const still = reducedMotion(), q = s && (still ? stillScene(s) : s.t < s.dur ? s : null);
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0, cv.width, cv.height); c.setTransform(k, 0, 0, k, 0, -oben * k);
    const ebene = n => { if (q?.def[n]) { c.save(); q.def[n](c, q, api); c.restore(); } };
    ebene("back"); spieler(1, q); spieler(0, q);
    parts.draw(c, false); c.globalCompositeOperation = "lighter"; parts.draw(c, true); c.globalCompositeOperation = "source-over";
    ebene("front");
  }
  // läuft, solange die Bühne zu sehen ist; zeige() startet sie wieder. Ruhig: nur neu zeichnen, wenn sich etwas geändert hat
  function bild(ms) {
    if (cv.offsetParent) da = true; else if (da) { an = false; return; }
    const dt = Math.min(0.05, (ms - vor) / 1000 || 0), ruhig = reducedMotion(); vor = ms;
    if (da && !(ruhig && fertig)) {
      if (!ruhig) { t += dt; if (s) s.t += dt; parts.tick(dt); if (t > (s ? s.dur : 1.5) + PAUSE) start(); }
      male(); fertig = ruhig;
    }
    requestAnimationFrame(bild);
  }
  return {
    cv,
    zeige(neu, head, shoes) {
      if (String(neu) !== String(ids) || head !== wer || !bg) { ids = neu; wer = head; nr = 0; start(); }
      schuh = shoes; bg ||= arenaThumb("stadion", w, h, 0, BREITE); fertig = da = false;
      if (!an) { an = true; requestAnimationFrame(bild); }
    },
  };
}
