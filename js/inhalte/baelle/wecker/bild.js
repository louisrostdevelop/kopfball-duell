// Wecker: schläft mit Zipfelmütze und Schnarchblase, beim Rollen rasen die Zeiger; Treffer: er schreckt auf und klingelt; Spur aus Glöckchen
import { INK, ballForm, ballPunkte, ballPupille, bei, ell, gedreht, hash, lin, mitDeckkraft, ovalPfad, smooth, strich, stroke } from "../../zeichnen.js";

const { PI } = Math, MASS = 0.87, GOLD = "#ffc42e", GLANZ = "#fff3b8", EISBLAU = "#e3f2ff", ZEIGER = "#c9d2f0", KLINGELN = 0.5;
/** Klingeln rüttelt 0,5 s lang und klingt aus */
const klang = s => (s.hit >= 0 && s.hit < KLINGELN ? 1 - s.hit / KLINGELN : 0);
const ruettel = (s, i = 0) => Math.sin(s.hit * 50 + i * PI) * klang(s);
const neigung = s => 0.18 * Math.sin(s.a) + 0.07 * ruettel(s);

// Anbauten: je ein Pfad für Umriss und Füllung
const kuppel = c => { c.moveTo(-0.4, 0.08); c.bezierCurveTo(-0.41, -0.4, 0.41, -0.4, 0.4, 0.08); c.closePath(); };
const anGlocke = (c, s, d, fn) =>
  gedreht(c, 0, 0, d * 0.86 + 0.08 * ruettel(s, d > 0 ? 1 : 0), () => { c.translate(0, -1.03 - 0.03 * Math.abs(ruettel(s))); fn(); });
const fuesse = c => { for (const d of [-1, 1]) ovalPfad(c, d * 0.5, 0.92, 0.15, 0.22, -d * 0.5); };
/** Aufziehschlüssel: zwei runde Flügel, klappen beim Drehen */
const fluegel = (c, s, z = 1) => {
  const h = 0.13 + 0.06 * Math.abs(Math.cos(s.a * 1.5 + 0.4));
  for (const d of [-1, 1]) ovalPfad(c, 1.3, 0.2 + d * (h + 0.02), 0.145 * z, h * z);
};
/** Mütze schräg zwischen den Glocken, der Zipfel schwingt nach; beim Treffer hüpft sie hoch */
const anMuetze = (c, s, fn) => {
  const u = klang(s) ? Math.sin(PI * smooth(s.hit / KLINGELN)) : 0; bei(c, -0.03, -0.84 - 0.14 * u, -0.14 - 0.3 * u, 1.45, fn);
};
const bommelOrt = s => { const z = 0.17 * Math.sin(s.t * 2.6) + 0.12 * ruettel(s); return [0.3 + z, -0.4 + 0.5 * Math.max(0, z) - 0.1 * Math.min(0, z)]; };
const zipfel = (c, s) => {
  const [x, y] = bommelOrt(s); c.moveTo(-0.33, 0.04); c.bezierCurveTo(-0.32, -0.3, -0.12, -0.52, x, y - 0.07);
  c.lineTo(x, y + 0.07); c.quadraticCurveTo(0.24, -0.2, 0.33, 0.04); c.closePath();
};
function muetze(c, s) {
  ballForm(c, () => zipfel(c, s), "#4a63e6"); c.save(); c.clip();
  c.beginPath(); for (const x of [-0.18, 0.12]) { c.moveTo(x, 0.1); c.quadraticCurveTo(x, -0.2, x + 0.26, -0.6); } strich(c, 0.13, "#8fd0ff"); c.restore();
  c.beginPath(); c.moveTo(-0.32, 0.05); c.quadraticCurveTo(0, -0.05, 0.32, 0.05); stroke(c, 0.26); strich(c, 0.15, EISBLAU);
  ballForm(c, ell(...bommelOrt(s), 0.13), EISBLAU);
}

/** Zeiger liegen hell und schmal hinter dem Gesicht */
const zeiger = (c, w, lang, breit) => gedreht(c, 0, 0.08, w, () => { c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -lang); strich(c, breit, ZEIGER); });
function auge(c, d, wach, halb) {
  const x = d * (0.34 - 0.06 * wach), y = -0.2 - 0.1 * wach;
  if (Math.max(wach, halb) < 0.15) { c.beginPath(); c.arc(x, y - 0.03, 0.165, 0.15, PI - 0.15); stroke(c, 0.12); return; }
  const q = 0.19 * (1 + 0.2 * wach);
  c.save(); ballForm(c, ell(x, y, q), "#fff"); c.clip(); ballPupille(c, x, y + 0.02, q * (0.75 - 0.25 * wach));
  if (wach < 0.5) ballForm(c, () => c.rect(x - 0.3, y - 0.33, 0.6, 0.33), "#ffc78f", 0.035); c.restore();
}
/** Schnarchblase an der Nase: wächst, platzt in einen Kranz aus fünf Tropfen */
function blase(c, u, platz) {
  const q = 0.11 + 0.16 * smooth(u / 0.88), x = 0.09 + q * 0.92, y = 0.14 + q * 0.5;
  if (!platz) { ballForm(c, ell(x, y, q), "#8fd8ff", 0.045); ballForm(c, ell(x - q * 0.35, y - q * 0.38, q * 0.27), "#fff", 0); }
  else for (const w of [0, 1.75, -1.75, 2.65, -2.65]) gedreht(c, 0, 0.08, w, () => ballForm(c, ell(0, -0.24 - 0.09 * platz, 0.06, 0.085), "#8fd8ff", 0.035));
}
function gesicht(c, s) {
  const wach = Math.min(1, klang(s) * 4), roll = smooth((Math.hypot(s.vx, s.vy) - 60) / 220);
  const u = (s.t / 2.6 + 0.2) % 1, platz = Math.max(0, (u - 0.88) / 0.12), schnarcht = wach <= 0.3 && roll < 0.5;
  for (const d of [-1, 1]) ballForm(c, ell(d * 0.49, 0.25, 0.12, 0.085), "#ffb3a6", 0);
  const lauf = Math.atan2(Math.sin(s.a * 2), Math.cos(s.a * 2)) * roll * (1 - wach), zuck = 0.12 * ruettel(s);
  zeiger(c, -PI / 2 - 0.55 * wach + zuck, 0.36, 0.09); zeiger(c, wach * 2.12 + lauf + zuck, 0.56, 0.065);
  for (const d of [-1, 1]) auge(c, d, wach, Math.max(roll * 0.55, platz && schnarcht ? 0.5 : 0));
  if (wach > 0.3) ballForm(c, ell(0, 0.42, 0.17, 0.14), "#8c1230", 0.045);
  else if (!platz || !schnarcht) { c.beginPath(); c.arc(-0.08, 0.36, 0.1, 0.2, PI - 0.2); stroke(c, 0.08); }
  if (schnarcht) blase(c, u, platz);
  ballForm(c, ell(0, 0.08, 0.1, 0.095), GOLD, 0.045);
}
const gloeckchen = (c, x, y, z, rot) => bei(c, x, y, rot, z, () => {
  c.lineJoin = "round"; c.beginPath(); ovalPfad(c, 0, 0.62, 0.24);
  c.moveTo(-0.85, 0.55); c.quadraticCurveTo(-0.55, 0.3, -0.55, -0.2); c.bezierCurveTo(-0.5, -1.05, 0.5, -1.05, 0.55, -0.2);
  c.quadraticCurveTo(0.55, 0.3, 0.85, 0.55); c.closePath(); strich(c, 0.7, "#fff"); stroke(c, 0.36); c.fillStyle = GOLD; c.fill();
  c.beginPath(); c.arc(0, 0.6, 0.24, 0, PI); c.fillStyle = "#d98a10"; c.fill(); ballForm(c, ell(-0.2, -0.3, 0.1, 0.24, 0.2), GLANZ, 0);
});

export default {
  umfang: [-1.08, -1.43, 1.41, 1.18],
  shade: false,
  path(c, r, s) {
    c.save(); c.scale(r * MASS, r * MASS); c.rotate(neigung(s)); ovalPfad(c, 0, 0, 1); c.rect(0.95, 0.12, 0.3, 0.16); fluegel(c, s);
    fuesse(c); for (const d of [-1, 1]) anGlocke(c, s, d, () => kuppel(c));
    anMuetze(c, s, () => { zipfel(c, s); ovalPfad(c, ...bommelOrt(s), 0.13); ovalPfad(c, 0, 0.03, 0.43, 0.13); }); c.restore();
  },
  draw(c, r, s) {
    c.save(); c.scale(r * MASS, r * MASS); c.lineJoin = c.lineCap = "round"; c.save(); c.rotate(neigung(s));
    ballForm(c, () => c.rect(0.9, 0.13, 0.4, 0.14), "#e8a317", 0.045); ballForm(c, () => fluegel(c, s), GOLD); ballForm(c, () => fluegel(c, s, 0.4), INK, 0);
    ballForm(c, fuesse, GOLD);
    for (const d of [-1, 1]) anGlocke(c, s, d, () => { ballForm(c, kuppel, GOLD); ballForm(c, ell(-0.14, -0.08, 0.06, 0.1, 0.6), GLANZ, 0); });
    ballForm(c, ell(0, 0, 1), lin(c, -0.8, 0.9, [[0, "#ff6a5e"], [0.45, "#f0323f"], [1, "#b5122f"]])); ballForm(c, ell(0, 0, 0.79), "#fff6e0");
    gesicht(c, s); anMuetze(c, s, () => muetze(c, s)); c.restore();
    c.beginPath(); c.arc(0, 0, 0.895, PI, PI * 1.2); strich(c, 0.08, "rgba(255,255,255,.9)"); c.restore();
  },
  /** Klingelbögen neben den Glocken: gleich dick, am Ende werden sie kürzer */
  over(c, r, s) {
    const halb = 0.5 * smooth((klang(s) - 0.3) / 0.15), weit = 0.5 + 0.12 * Math.sin(s.hit * 25);
    if (halb) bei(c, 0, 0, neigung(s), r * MASS, () => {
      c.lineCap = "round";
      for (const d of [-1, 1]) anGlocke(c, s, d, () => {
        const w = -PI / 2 + d * 0.25; c.beginPath(); c.arc(0, 0.03, weit, w - halb, w + halb);
        strich(c, 0.27, "#fff"); stroke(c, 0.17); strich(c, 0.09, "#ffe14d");
      });
    });
  },
  trail(c, pts, r) {
    ballPunkte(pts, 4, (p, u) => {
      const n = p.id / 4, gross = n % 2, y = p.y + (hash(n * 3.3) - 0.5) * r * 1.2;
      mitDeckkraft(c, p.k * (1 - u) * 2.4, () => gloeckchen(c, p.x, y, r * (gross ? 0.42 : 0.32) * (1 - 0.3 * u), (gross ? 0.5 : -0.5) * Math.cos(u * 14)));
    });
  },
};
