// Zauberbuch: Der Mond schläft als Ring. Mit jeder Seite, die umblättert, steigt ein Stern aus dem Buch und zieht um den Kopf
import {
  bei, box, clamp, ell, glow, INK, inside, mix, rahmenAussen, rahmenForm, rahmenFuell, rahmenLinie, rahmenRaum, rahmenTeile, rahmenVerlauf, shape,
  smooth, star, TAU,
} from "../../zeichnen.js";

const { sin, cos, PI } = Math, GOLD = "#ffcb2b", LILA = "#7b3ff2", SEITE = "#fff6dc";
const SEITENTAKT = 1.8, BLAETTERN = 1.05; // Sekunden von Seite zu Seite, davon in Bewegung

// ---------- Mond: dickste Stelle bei -x, Spitzen bei etwa ±75° davon ----------
const sichel = c => { c.arc(-0.28, 0, 1.22, 1.669, TAU - 1.669); c.arc(0.824, 0, 1.724, TAU - 2.36, 2.36, true); c.closePath(); };
const WIMPERN = rahmenForm("M-.14 0Q0 .17 .14 0M-.12.03L-.18.12M0 .085V.19M.12.03L.18.12");
function mond(c, l, z, gesicht) {
  const atem = 0.5 + 0.5 * sin(z * 2.2), dick = Math.max(0.055, l);
  const wach = z % (SEITENTAKT * 3) > SEITENTAKT * 3 - 0.9; // blinzelt bei jeder dritten Seite mit einem Auge hervor
  rahmenTeile(c, l, [[sichel, rahmenVerlauf(c, -1.1, -0.9, -0.5, 1.1, "#fff6b0", GOLD, "#ffb21f")]]);
  inside(c, sichel, () => {
    c.beginPath(); c.arc(-0.28, 0, 1.11, PI * 1.12, PI * 1.4); rahmenLinie(c, 0.075, "rgba(255,255,255,.8)");
    for (const [x, y, r] of [[-0.75, 0.85, 0.08], [-0.86, -0.78, 0.09], [-0.56, -1, 0.05]]) shape(c, ell(x, y, r), "rgba(224,120,10,.4)", null);
  });
  if (gesicht) bei(c, -1.15, 0, PI / 2 - 0.12, 1.12, () => { // Gesicht mit dem Kinn nach außen
    for (const s of [-1, 1]) {
      shape(c, ell(s * 0.4, 0.09, 0.075), "#ff8a5c", null);
      if (wach && s < 0) {
        shape(c, ell(-0.24, -0.09, 0.13), "#fff", INK, l); shape(c, ell(-0.21, -0.11, 0.08), INK, null); shape(c, ell(-0.24, -0.14, 0.03), "#fff", null);
      } else bei(c, s * 0.25, -0.13, 0, 1, () => rahmenLinie(c, dick, INK, WIMPERN()));
    }
    shape(c, ell(0, 0.13, 0.055 + atem * 0.015, 0.05 + atem * 0.035), "#b3262f", INK, dick * 0.75); // schnarcht
  });
}

// ---------- Buch, Buchrücken bei 0/0 ----------
const DECKEL = rahmenForm("M-.65-.02L-.65.4Q-.3.32-.08.47L.08.47Q.3.32.65.4L.65-.02Z");
const ECKEN = rahmenForm("M-.65.27L-.65.4L-.52.375ZM.65.27L.65.4L.52.375Z"), SCHNITT = rahmenForm("M0 .06L-.57.0L-.57.33Q-.24.24 0 .4Q.24.24.57.33L.57 0Z");
const LINKS = rahmenForm("M0 .03C-.12-.2-.42-.2-.57-.07L-.57.26C-.42.14-.14.14 0 .34Z");
const RECHTS = rahmenForm("M0 .03C.12-.2.42-.2.57-.07L.57.26C.42.14.14.14 0 .34Z");
const MOENDCHEN = rahmenForm("M-.27-.115A.125.125 0 1 0-.19.1A.14.14 0 0 1-.27-.115Z");
function buch(c, l, z) {
  const flaeche = (form, farbe, breite) => { rahmenFuell(c, farbe, form()); rahmenLinie(c, l * breite, INK, form()); };
  rahmenTeile(c, l, [[DECKEL(), LILA]]); flaeche(ECKEN, GOLD, 0.5); flaeche(SCHNITT, "#e3c795", 0.7);
  flaeche(LINKS, rahmenVerlauf(c, -0.57, 0, 0, 0, "#fff", SEITE, "#ffdf5e"), 0.9);
  flaeche(RECHTS, rahmenVerlauf(c, 0, 0, 0.57, 0, "#ffdf5e", SEITE, "#fff"), 0.9);
  rahmenFuell(c, LILA, MOENDCHEN()); shape(c, star(0.33, 0.02, 0.06, 0.125), "#ff5fc8", null);
  const u = z % SEITENTAKT / BLAETTERN;
  if (u < 1) { // die Seite wölbt sich beim Umblättern und bleibt unter dem Kinn
    const a = PI * smooth(u), hoch = sin(a), x = 0.56 * cos(a), y = -0.07 - 0.03 * hoch, bauch = x * 0.45 + 0.42 * hoch;
    const seite = k => {
      k.moveTo(0, 0.03); k.quadraticCurveTo(bauch, y - 0.1, x, y);
      k.lineTo(x, y + 0.33); k.quadraticCurveTo(bauch, y + 0.22, 0, 0.34); k.closePath();
    };
    shape(c, seite, rahmenVerlauf(c, 0, 0, bauch || 0.01, 0, "#ffdf5e", "#fffdf2"), INK, l * 0.9);
  }
}

// ---------- Sterne: ein Schwung aus dem Buch um den Kopf, unten groß, oben klein ----------
const ANZAHL = 5, FARBEN = ["#ffe066", "#ff8fe0", "#7fe9ff"];
const bahn = u => { const a = 1.0 - u * 2.75, R = 1.2 + 0.04 * sin(u * 9); return [cos(a) * R, sin(a) * R]; };
function sterne(c, l, z) {
  const seiten = z / SEITENTAKT + 0.72, neu = Math.floor(seiten); // der neue Stern startet mitten im Umblättern
  for (let k = ANZAHL - 1; k >= 0; k--) {
    const u = (k + seiten - neu) / ANZAHL, [x, y] = bahn(u), s = mix(0.3, 0.1, u ** 0.8) * clamp(u * 9, 0, 1) * clamp((1 - u) * 7, 0, 1);
    if (s < 0.02) continue;
    const nr = neu - k + ANZAHL * 3;
    bei(c, x, y, sin(z * 1.6 + nr * 2) * 0.3, 1, () => {
      rahmenTeile(c, Math.min(l * 0.65, s * 0.4), [[star(0, 0, s * 0.54, s), FARBEN[nr % 3]]]);
      c.beginPath(); c.moveTo(-0.32 * s, -0.12 * s); c.lineTo(-0.08 * s, -0.42 * s); rahmenLinie(c, 0.15 * s, "rgba(255,255,255,.85)");
    });
  }
}
/** Funkenschweif hinter den Sternen: unten breit, läuft nach oben spitz aus; dick = halbe Breite am Buch */
function schweif(c, z, dick, farbe) {
  const aussen = [], innen = [], n = 30;
  for (let i = 0; i <= n; i++) {
    const u = i / n * 0.95, [x, y] = bahn(u), [m, k] = bahn(u + 0.01), d = Math.hypot(m - x, k - y);
    const b = dick * (1 - i / n) ** 0.6 * (1 + 0.14 * sin(u * 16 - z * 4)), nx = (k - y) / d * b, ny = (x - m) / d * b;
    aussen.push([x + nx, y + ny]); innen.unshift([x - nx, y - ny]);
  }
  c.beginPath(); for (const q of [...aussen, ...innen]) c.lineTo(...q); c.closePath(); rahmenFuell(c, farbe);
}

export default (ctx, f, x, y, r, t, lw, ebene) => rahmenRaum(ctx, x, y, r, lw, l => {
  const z = t ?? 1.3, wieg = sin(z * 1.1), nacht = ell(0.08, -0.02, 1.36);
  const mondschein = gesicht => bei(ctx, 0, 0, -0.86 + wieg * 0.035, 1, () => mond(ctx, l, z, gesicht));
  if (ebene === "back") {
    rahmenTeile(ctx, l, [[nacht, rahmenVerlauf(ctx, 0.4, -1.2, 0.8, 1, "#4a1cb8", "#6a2be0")]]);
    inside(ctx, nacht, () => {
      schweif(ctx, z, 0.3, rahmenVerlauf(ctx, 0.5, 1, 0.5, -1, "#ffb02e", "#ff7fdc", "#a77bff"));
      schweif(ctx, z + 0.5, 0.15, rahmenVerlauf(ctx, 0.5, 1, 0.5, -1, "#fff6b0", "#ffc4f0", "#c9a8ff"));
    });
    mondschein(false); // hinter Haaren und Bändern, vorn kommt nur die untere Hälfte mit Gesicht noch einmal
    return;
  }
  inside(ctx, box(-2, 0, 4, 2, 0), () => mondschein(true));
  rahmenAussen(ctx, ell(0, 0, 1), () => glow(ctx, 0.4, 0.97, 0.75, "255,236,130", 0.75 + 0.2 * sin(z * TAU / SEITENTAKT), 0.8)); // Zauberlicht über dem Buch
  sterne(ctx, l, z);
  bei(ctx, 0.42, 1.07 + wieg * 0.015, -0.2 + 0.03 * sin(z * 1.1 - 0.6), 1, () => buch(ctx, l, z));
}, 0.085);
