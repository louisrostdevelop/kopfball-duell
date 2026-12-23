// Kopf und Ball zeichnen, ohne art.js zu laden: art.js kennt alle Inhalte, und deren Zeichnungen (js/inhalte/*/*/bild.js)
// dürfen art.js deshalb nicht selbst laden. art.js trägt sich hier ein.
let art = null;
export const setFiguren = o => { art = o; };
/** Kopf id bei (x, y) mit Radius r; o: { dir, look, mood, blink, effort, frozen, t } */
export const drawHead = (c, id, x, y, r, o) => art.drawHead(c, id, x, y, r, o);
/** Ball-Skin id bei (x, y) mit Radius r und Drehung a */
export const drawBall = (c, id, x, y, r, a, ...rest) => art.drawBall(c, id, x, y, r, a, ...rest);
/** Standardschuh in Farbe col bei (x, y), Schuhradius r (im Spiel SR * 1,25), dir ±1, rot Drehung */
export const drawShoe = (c, x, y, r, dir, col, rot = 0) => art.drawShoe(c, x, y, r, dir, col, rot);
