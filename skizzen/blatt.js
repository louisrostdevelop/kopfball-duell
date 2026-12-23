// Zeichnet Skizzen-Blätter. window.blatt(art, ids, modus) -> canvas im Dokument
import { P, inShoeSpace } from "/js/ui/render/shoes.js";
import { DRAW, drawFrame } from "/js/ui/render/frames.js";
import { BALL_SKINS, TRAIL, drawBallSkin, drawBallTrail } from "/js/ui/render/balls.js";
import { drawHead, drawShoe } from "/js/ui/render/art.js";
import { CHARS } from "/js/content/config.js";
void P;
const TAU = Math.PI * 2, INK = "#0a1230";
const KOPF = ["kalle", "yuki", "nala", "tina", "kaiser", "raver", "oma", "tank"];
const bg = (c, x, y, w, h, hell) => { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, hell ? "#bfe6ff" : "#20409a"); g.addColorStop(1, hell ? "#7cc77a" : "#0d1b3e"); c.fillStyle = g; c.fillRect(x, y, w, h); };
const text = (c, s, x, y, px = 16, al = "left") => { c.font = `${px}px "Lilita One"`; c.textAlign = al; c.lineWidth = 4; c.lineJoin = "round"; c.strokeStyle = INK; c.strokeText(s, x, y); c.fillStyle = "#fff"; c.fillText(s, x, y); };
const kopf = (c, id, x, y, r, o = {}) => drawHead(c, id, x, y, r, { dir: 1, look: 0, t: 1, ...o });
const schuh = (c, v, x, y, r, dir, rot, t) => inShoeSpace(c, x, y, r, dir, rot, v, (s, lw) => v.draw(s, t, lw));
// Laufspur: Fußpunkte am Boden, neueste zuerst
const lauf = (x, y, dir, v = 420) => Array.from({ length: 34 }, (_, i) => ({ id: 1000 - i, x: x - dir * v * i / 60, y, age: i / 60, k: 1, dir }));
function figur(c, v, x, y, t, dir, id, sc = 1) {
  c.save(); c.translate(x, y); c.scale(sc, sc);
  if (v.spur) { c.save(); v.spur(c, lauf(0, 46, dir), 18, t); c.restore(); }
  kopf(c, id, 0, 0, 46, { dir, t });
  const w = Math.max(0, Math.sin(t * 7)) * 0.5; schuh(c, v, dir * (12 + w * 20), 34 - w * 14, 18, dir, -dir * w, t); c.restore();
}
const Z = {
  schuhe(c, v, x, y, t) {
    bg(c, x, y, 420, 300); schuh(c, v, x + 130, y + 120, 58, 1, 0, t); schuh(c, v, x + 320, y + 60, 22, -1, 0.3, t);
    schuh(c, v, x + 325, y + 125, 10.5, 1, 0, t); schuh(c, v, x + 385, y + 125, 10.5, -1, 0, t);
    bg(c, x, y + 180, 420, 120, true); c.fillStyle = "#2f9e4f"; c.fillRect(x, y + 276, 420, 24); figur(c, v, x + 300, y + 230, t, 1, "kalle"); figur(c, v, x + 60, y + 254, t, 1, "yuki", 0.47);
  },
  baelle(c, v, x, y, t) {
    BALL_SKINS.__s = v; bg(c, x, y, 420, 300);
    drawBallSkin(c, "__s", x + 110, y + 105, 78, { t, a: t * 1.5, vx: 0, vy: 0, hit: 9 }); drawBallSkin(c, "__s", x + 270, y + 70, 34, { t, a: 2 + t * 4, vx: 500, vy: 0, hit: 0.12 });
    drawBallSkin(c, "__s", x + 340, y + 70, 20, { t, a: t * 4, vx: 0, vy: 0, hit: 9 }); drawBallSkin(c, "__s", x + 390, y + 70, 12, { t, a: 1 + t * 4, vx: 0, vy: 0, hit: 9 });
    bg(c, x, y + 200, 420, 100, true);
    const bahn = u => [x + 380 - u * 620, y + 262 - Math.sin(Math.min(1, u * 1.7) * Math.PI) * 45], pts = Array.from({ length: 27 }, (_, i) => { const [px, py] = bahn(i / 60); return { id: 900 - i, x: px, y: py, age: i / 60, k: 1 }; });
    drawBallTrail(c, "__s", pts, 22, t); drawBallSkin(c, "__s", pts[0].x, pts[0].y, 22, { t, a: t * 9, vx: 620, vy: 200, hit: 0.05 }); void TRAIL;
  },
  rahmen(c, v, x, y, t) {
    DRAW.__s = (cc, f, ...a) => v.draw(cc, f, ...a); const f = { style: "__s", col: "#fff", ...(v.daten || {}) }, i = Math.floor(v.nr || 0);
    const ein = (px, py, r, id, tt) => { drawFrame(c, f, px, py, r * 1.13, tt, "back"); kopf(c, id, px, py, r, { t: tt ?? 1 }); drawFrame(c, f, px, py, r * 1.13, tt, "front"); };
    bg(c, x, y, 420, 300); ein(x + 140, y + 150, 66, KOPF[i % 8], t); bg(c, x + 280, y, 140, 300, true); ein(x + 350, y + 75, 30, KOPF[(i + 3) % 8], undefined); ein(x + 350, y + 175, 17, KOPF[(i + 5) % 8], t); ein(x + 350, y + 250, 11, KOPF[(i + 6) % 8], t);
  },
  emotes(c, v, x, y, t) {
    bg(c, x, y, 420, 300, v.nr % 2 === 0); c.fillStyle = "#2f9e4f"; c.fillRect(x, y + 262, 420, 38);
    const fig = (px, sc, dir, id, i) => { c.save(); c.translate(px, y + 262); c.scale(sc, sc); const r = 46, p = { x: 0, y: -r, dir, i, ch: id, r, G: 0 }, k = Math.min(2.2, t), e = Math.min(1, k * 5, (2.2 - k) * 4), a = v.fx(c, p, r, k, e, t) || {};
      if (a.back) { c.save(); a.back(c); c.restore(); } c.save(); c.translate(a.dx || 0, a.dy || 0); c.rotate(a.rot || 0); const s = a.sc || 1; c.scale(s * (a.sx || 1), s * (a.sy || 1)); if (!a.weg) kopf(c, id, 0, -r, r, { dir: a.dir || dir, mood: a.mood || "", blink: a.blink, t }); if (a.face) { c.save(); a.face(c); c.restore(); } c.restore();
      if (!a.weg) drawShoe(c, dir * 12, -12 + (a.feet ? a.dy || 0 : 0), 18, dir, i ? "#22d3ee" : "#ff6b1a", 0); if (a.front) { c.save(); c.translate(a.dx || 0, a.dy || 0); a.front(c); c.restore(); } c.restore(); };
    fig(x + 165, 1.35, 1, "kalle", 0); fig(x + 355, 0.47, -1, "oma", 1);
  },
  gesichter(c, v, x, y, t) {
    bg(c, x, y, 420, 300); const g = (px, py, r) => { c.save(); c.translate(px, py); c.lineJoin = "round"; c.lineCap = "round"; v.draw(c, r, t); c.restore(); };
    g(x + 120, y + 130, 80); c.fillStyle = "#fff"; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.roundRect(x + 260, y + 30, 100, 76, 22); c.fill(); c.stroke(); g(x + 310, y + 68, 27); g(x + 290, y + 160, 20); g(x + 350, y + 160, 14); g(x + 390, y + 160, 9);
    bg(c, x, y + 230, 420, 70, true); g(x + 60, y + 265, 20); g(x + 120, y + 265, 14);
  },
};
window.fehler = [];
/** eintraege: [{ art, id, v }] ; zeiten: [t...] je Spalte ; ohne zeiten: Varianten nebeneinander */
window.blatt = async (art, ids, zeiten, nurV) => {
  await document.fonts.load('16px "Lilita One"'); const zeilen = [];
  for (const id of ids) {
    const m = await import(`/skizzen/${art}/${id}.js`), alle = m.varianten.map((v, i) => { v.nr ??= i; return v; });
    if (zeiten) (nurV === undefined ? alle.map((_, i) => i) : [nurV]).forEach(i => zeilen.push([`${id} ${"ABC"[i]}`, zeiten.map(t => [alle[i], t, `t=${t}`])]));
    else zeilen.push([id, alle.map((v, i) => [v, art === "emotes" ? 1.1 : 1.3, `${"ABC"[i]}: ${v.idee || ""}`])]);
  }
  const sp = Math.max(...zeilen.map(z => z[1].length)), cv = document.createElement("canvas"); cv.width = sp * 426; cv.height = zeilen.length * 330; document.body.replaceChildren(cv);
  const c = cv.getContext("2d"); c.fillStyle = "#111"; c.fillRect(0, 0, cv.width, cv.height);
  zeilen.forEach(([n, zellen], j) => zellen.forEach(([v, t, titel], i) => { const x = i * 426, y = j * 330 + 26; c.save(); c.beginPath(); c.rect(x, y, 420, 300); c.clip(); try { Z[art](c, v, x, y, t); } catch (e) { window.fehler.push(`${n} ${titel}: ${e.stack}`); } c.restore(); text(c, `${n} ${titel}`.slice(0, 52), x + 6, y - 7, 15); }));
  return { w: cv.width, h: cv.height, fehler: window.fehler };
};
/** Familienblatt: beste Variante je Inhalt klein in einer Reihe. auswahl: [[art, id, variante]] */
window.familie = async (auswahl, px) => {
  await document.fonts.load('16px "Lilita One"'); const zelle = px * 2.6, sp = Math.floor(1700 / zelle), cv = document.createElement("canvas"); cv.width = sp * zelle; cv.height = Math.ceil(auswahl.length / sp) * (zelle + 22); document.body.replaceChildren(cv); const c = cv.getContext("2d"); bg(c, 0, 0, cv.width, cv.height);
  for (const [n, [art, id, i]] of auswahl.entries()) { const v = (await import(`/skizzen/${art}/${id}.js`)).varianten[i || 0], x = (n % sp + 0.5) * zelle, y = Math.floor(n / sp) * (zelle + 22) + zelle / 2 + 8; try {
    c.save(); if (art === "schuhe") schuh(c, v, x - px * 0.1, y, px * 0.3, 1, 0, 1.3); if (art === "baelle") { BALL_SKINS.__s = v; drawBallSkin(c, "__s", x, y, px / 2, { t: 1.3, a: 0.4, vx: 0, vy: 0, hit: 9 }); }
    if (art === "rahmen") { DRAW.__s = (cc, f, ...a) => v.draw(cc, f, ...a); const f = { style: "__s", col: "#fff" }; drawFrame(c, f, x, y, px * 0.42, 1.3, "back"); kopf(c, KOPF[n % 8], x, y, px * 0.37); drawFrame(c, f, x, y, px * 0.42, 1.3, "front"); }
    if (art === "gesichter") { c.translate(x, y); c.lineJoin = c.lineCap = "round"; v.draw(c, px / 2, 1.3); }
    if (art === "emotes") { c.beginPath(); c.rect(x - zelle / 2, y - zelle / 2, zelle, zelle); c.clip(); c.translate(x - 300 * px / 150, y - 170 * px / 110); c.scale(px / 80, px / 80); Z.emotes(c, v, 0, 0, 1.1); }
    c.restore(); text(c, id, x, y + zelle / 2 + 8, 13, "center"); } catch (e) { c.restore(); window.fehler.push(id + ": " + e.message); } }
  return { w: cv.width, h: cv.height, fehler: window.fehler };
};
window.bereit = CHARS.length;
