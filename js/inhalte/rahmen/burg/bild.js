// Drachenburg: links der Spitzturm mit Fahne, rechts hockt der kleine Drache auf seinem Turm und spuckt Feuer nach außen
import {
  bei, clamp, ell, INK, poly, rahmenForm, rahmenFuell, rahmenLinie, rahmenPunkt, rahmenRand, rahmenRaum, rahmenTeile, rahmenVerlauf, shape,
} from "../../zeichnen.js";

const { sin, PI, max } = Math, GRUEN = "#3fd35f", GELB = "#ffc93c", LILA = "#a45cff", FUGE = "rgba(70,52,120,.42)";

// ---------- Burg ----------
const krone = x => 0.99 - 0.16 * x * x; // Mauerkrone, leicht geschwungen
const ZINNEN = [-0.66, -0.33, 0, 0.33, 0.66].map(q => { const y = krone(q); return `L${q - 0.1} ${y}V${y - 0.15}H${q + 0.1}V${y}`; }).join("");
const MAUER = rahmenForm(`M-1.38.56L-.84.56L-.84${krone(0.84)}${ZINNEN}L.84${krone(0.84)}L.84 1.0H1.105A1.49 1.49 0 0 1-1.38.56Z`);
const FUGEN = rahmenForm("M-1.4.8H-.84M-1.3 1.03H1.3M-1.1 1.26H1.1M-.78 1.03V1.26M-.36 1.03V1.26M.36 1.03V1.26M-.55 1.26V1.5M.55 1.26V1.5");
const TOR = rahmenForm("M-.17 1.5V1.26A.17.17 0 0 1 .17 1.26V1.5Z");
const FENSTER = rahmenForm("M-.085.2V.05A.085.085 0 0 1 .085.05V.2Z");
const SPITZTURM = rahmenForm("M-.21-.2H.21L.235.8H-.235Z"), DACH = rahmenForm("M0-.7Q.1-.36.36-.14Q0-.04-.36-.14Q-.1-.36 0-.7Z");
const DRACHENTURM = rahmenForm("M-.21 1.06V.7L-.33.6V.32H-.19V.46H-.07V.32H.07V.46H.19V.32H.33V.6L.21.7V1.06Z");
/** Steinbogen hinter dem Kopf mit sieben breiten Zinnen, gibt dem Ring oben Gewicht */
const zacken = Array.from({ length: 15 }, (_, i) => [i, i + 1].map(j => rahmenPunkt(PI + (j - 0.5) / 14 * PI, i % 2 ? 1.5 : 1.27)));
const bogen = poly([...zacken.flat(), [1.2, 0.6], [-1.2, 0.6]]);
const mauerfarbe = c => rahmenVerlauf(c, -1, 0.6, 1, 1.4, "#f3eaf6", "#d9cdf0", "#978ac8");
const turmfarbe = c => rahmenVerlauf(c, -0.22, 0, 0.22, 0, "#f6eefa", "#d8cdee", "#9c90cc");

function fenster(c, l, z, x, y, s = 1) {
  const an = 0.5 + 0.5 * sin(z * 2.4 + x * 3);
  bei(c, x, y, 0, s, () => {
    rahmenLinie(c, 0.12, "rgba(255,190,70,.45)", FENSTER());
    rahmenFuell(c, `rgb(255,${200 + an * 40 | 0},${60 + an * 70 | 0})`, FENSTER()); rahmenLinie(c, l, INK, FENSTER());
  });
}
/** Fähnchen auf der Dachspitze, weht kräftig nach außen */
function fahne(c, l, z) {
  const weht = u => sin(z * 5 - u * 3) * 0.075 * u, stab = k => { k.moveTo(0, 0.02); k.lineTo(0, -0.38); };
  const tuch = k => {
    k.moveTo(0, -0.42); k.quadraticCurveTo(0.18, -0.47 + weht(0.6), 0.38, -0.38 + weht(1)); k.lineTo(0.27, -0.25 + weht(0.8));
    k.lineTo(0.37, -0.1 + weht(1)); k.quadraticCurveTo(0.17, -0.06 + weht(0.6), 0, -0.1); k.closePath();
  };
  rahmenRand(c, l, [stab], 3.8, 0); rahmenTeile(c, l, [[tuch, GELB]]); shape(c, stab, null, INK, 0.03 + l);
}
function spitzturm(c, l, z) {
  bei(c, 0, -0.68, 0, -1, () => fahne(c, l, z), 1);
  rahmenTeile(c, l, [[SPITZTURM(), turmfarbe(c)], [DACH(), rahmenVerlauf(c, -0.3, 0, 0.3, 0, "#b89bff", "#7a55f0", "#5333c4")]], 0);
  c.beginPath(); c.moveTo(-0.14, -0.24); c.quadraticCurveTo(-0.06, -0.35, -0.03, -0.47); rahmenLinie(c, 0.045, "rgba(255,255,255,.75)");
  fenster(c, l, z, 0, 0.06, 1.2);
}
function mauer(c, l) {
  rahmenTeile(c, l, [[MAUER(), mauerfarbe(c)]], 0);
  c.save(); c.clip(MAUER()); rahmenLinie(c, 0.045, FUGE, FUGEN()); rahmenTeile(c, l * 1.2, [[TOR(), "#b0622e"]], 0); c.restore();
  rahmenLinie(c, l, INK, MAUER()); shape(c, ell(0.07, 1.32, 0.035), GELB, null);
}

// ---------- Drache: Füße bei 0/0, Kopf nach +x gedreht ----------
const FLUEGEL = rahmenForm("M0 .08C.04-.16.2-.42.56-.46Q.5-.3.6-.14Q.46-.16.44.02Q.32-.05.24.12Q.12.05 0 .14Z");
const RUMPF = rahmenForm("M0-.6C.2-.6.3-.35.29-.2C.28-.04.16 0 0 0S-.28-.04-.29-.2C-.3-.35-.2-.6 0-.6Z");
const KOPF = rahmenForm("M-.05-.36C.14-.38.25-.3.28-.18C.46-.19.54-.04.5.08C.46.22.2.26 0 .25C-.22.25-.34.12-.34-.06C-.34-.26-.22-.35-.05-.36Z");
const HORN = rahmenForm("M-.13-.3Q-.25-.38-.25-.56Q-.02-.5 .03-.32Z");
const HORN2 = rahmenForm("M.1-.32Q.08-.44.13-.54Q.26-.42.24-.26Z"), KAMM = rahmenForm("M-.24-.26L-.42-.27L-.33-.12L-.44-.02L-.31.06Z");
const SCHWANZ = rahmenForm("M0-.2C.2-.24.36-.12.35.08C.34.24.36.32.46.3Q.52.28.54.2L.66.26C.62.42.48.48.36.42C.22.36.2.22.21.1C.21-.02.12-.04 0-.02Z");
const PFEIL = rahmenForm("M.44.2L.72.0L.78.34Z");
const FLAMME = rahmenForm("M0 0C.04-.17.2-.25.38-.22Q.34-.15.42-.11Q.54-.15.68-.03Q.54 0 .5.07Q.52.15.42.21C.22.25.04.16 0 0Z");
function kopf(c, l, z, wild) {
  const zu = z % 3.4 > 3.1, blick = 0.025 * sin(z * 0.9) + 0.03;
  const haut = rahmenVerlauf(c, -0.2, -0.35, 0.2, 0.25, "#8ff59a", GRUEN, "#22a24c");
  rahmenTeile(c, l, [[KAMM(), LILA], [HORN2(), "#fff3cf"], [HORN(), "#fff3cf"], [KOPF(), haut]]);
  shape(c, ell(0.27, 0.11, 0.2, 0.1, -0.1), "#b9f7a0", null);
  shape(c, ell(-0.17, -0.24, 0.07, 0.03, -0.6), "rgba(255,255,255,.85)", null); shape(c, ell(0.42, -0.05, 0.028), INK, null);
  for (const [x, y, g] of [[0.2, -0.17, 0.1], [-0.02, -0.12, 0.125]]) {
    if (zu) { c.beginPath(); c.arc(x, y - 0.02, g * 0.8, 0.1 * PI, 0.9 * PI); rahmenLinie(c, max(0.04, l)); continue; }
    shape(c, ell(x, y, g), "#fff", INK, l * 0.85); shape(c, ell(x + blick, y + 0.005, g * 0.62), INK, null);
    shape(c, ell(x + blick - 0.025, y - 0.03, g * 0.24), "#fff", null);
  }
  if (wild > 0.1) shape(c, ell(0.42, 0.11, 0.05 + 0.03 * wild, 0.03 + 0.06 * wild), "#8c1530", INK, l);
  else { c.beginPath(); c.moveTo(0.44, 0.1); c.quadraticCurveTo(0.3, 0.2, 0.15, 0.1); rahmenLinie(c, max(0.034, l * 0.7)); }
}
function drache(c, l, z, wild) {
  bei(c, 0.14, -0.32, 0.12 - sin(z * 7) * (0.1 + 0.16 * wild), 1.25, () => rahmenTeile(c, l, [[FLUEGEL(), LILA]]), 1.17);
  bei(c, 0.04, 0.04, 0.08 * sin(z * 3.7), 1, () => rahmenTeile(c, l, [[PFEIL(), GELB], [SCHWANZ(), "#2fb653"]])); // hängt über die Zinne
  bei(c, 0, 0, 0, 1, () => {
    rahmenTeile(c, l, [[RUMPF(), rahmenVerlauf(c, -0.25, -0.5, 0.25, -0.05, "#7df08a", GRUEN, "#1f9a48")]]);
    shape(c, ell(0.05, -0.2, 0.17, 0.18), "#ffeaa0", null);
  }, 1 + 0.03 * sin(z * 3.7));
  for (const s of [-1, 1]) shape(c, ell(s * 0.17, -0.03, 0.115, 0.075), GRUEN, INK, l);
  bei(c, 0.02 - 0.03 * wild, -0.7 - 0.02 * wild, sin(z * 1.85) * 0.05 - 0.42 * wild, 1, () => {
    if (wild > 0.1) bei(c, 0.47, 0.12, 0.07 * sin(z * 11), wild * (0.66 + 0.05 * sin(z * 15)), () => {
      rahmenTeile(c, l / max(0.3, wild), [[FLAMME(), "#ff6a1f"]]); bei(c, 0.02, 0, 0, 0.62, () => rahmenFuell(c, "#ffe14d", FLAMME()));
    });
    kopf(c, l, z, wild);
  });
}

const TURM_X = 1.2, DAUER = 3.6, FEUER = 1.7; // Sekunden: alle 3,6 s ein Feuerstoß von 1,7 s
export default (ctx, f, x, y, r, t, lw, ebene) => rahmenRaum(ctx, x, y, r, lw, l => {
  const z = t ?? 1.3, seit = (z + DAUER - 0.55) % DAUER, wild = clamp(seit * 5, 0, 1) * clamp((FEUER - seit) * 4, 0, 1);
  if (ebene === "back") { // weißer Rand für alles zusammen
    rahmenRand(ctx, l, [bogen, MAUER()], 3.6, 0); bei(ctx, -1.1, 0, 0, 1, () => rahmenRand(ctx, l, [SPITZTURM(), DACH()], 3.6, 0));
    bei(ctx, TURM_X, 0.04, 0, 1, () => rahmenRand(ctx, l, [DRACHENTURM()], 3.6, 0));
    rahmenTeile(ctx, l, [[bogen, rahmenVerlauf(ctx, -1, -1, 1, 0.4, "#cbbcf5", "#8f7fd0", "#6a5bb0")]], 0);
    shape(ctx, ell(0, 0, 1.03), "#3b3478", null);
    return;
  }
  bei(ctx, -1.1, 0, 0.02 * sin(z * 1.3), 1, () => spitzturm(ctx, l, z)); mauer(ctx, l);
  bei(ctx, TURM_X, 0.04, 0, 1, () => {
    rahmenTeile(ctx, l, [[DRACHENTURM(), turmfarbe(ctx)]], 0); fenster(ctx, l, z, 0, 0.79);
  });
  bei(ctx, TURM_X + 0.02, 0.35, 0, 0.95, () => drache(ctx, l, z, wild));
}, 0.085);
