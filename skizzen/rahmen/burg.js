// Rahmen „Drachenburg“: Spitzturm links, Zinnenmauer, auf dem rechten Turm hockt der kleine Drache und spuckt ein Flämmchen. Einheit r (Avatar = 1).
import { INK, TAU, circ } from "/js/ui/render/paint.js";

const { sin, PI, min, max } = Math, GRUEN = "#3fd35f", GELB = "#ffc93c", FUGE = "rgba(70,52,120,.42)";
/** Pfad aus SVG-Text, erst beim ersten Zeichnen gebaut */
const form = d => { let p; return () => (p ??= new Path2D(d)); };
const linie = (c, w, farbe = INK, p) => { c.lineWidth = w; c.strokeStyle = farbe; p ? c.stroke(p) : c.stroke(); };
const fuell = (c, farbe, p) => { c.fillStyle = farbe; p ? c.fill(p) : c.fill(); };
/** Gruppe mit gemeinsamem weißen Rand, jedes Teil mit Kontur: [[Path2D, Farbe], …] */
const rand = (c, w, teile) => { for (const [p] of teile) linie(c, w * 3.6, "#fff", p); };
const malen = (c, w, teile) => { for (const [p, f] of teile) { linie(c, w * 1.9, INK, p); fuell(c, f, p); } };
const sticker = (c, w, teile) => { rand(c, w, teile); malen(c, w, teile); };
const verlauf = (c, x0, y0, x1, y1, ...f) => { const g = c.createLinearGradient(x0, y0, x1, y1); f.forEach((q, i) => g.addColorStop(i / (f.length - 1), q)); return g; };
const bei = (c, x, y, rot, sx, sy, fn) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(sx, sy); fn(); c.restore(); };
const beide = fn => { fn(-1); fn(1); };

// ---------- Burg ----------
const oben = x => 0.99 - 0.16 * x * x; // Mauerkrone, leicht geschwungen
const MAUER = form(`M-1.38.56L-.84.56L-.84${oben(0.84)}${[-0.66, -0.33, 0, 0.33, 0.66].map(q => { const y = oben(q); return `L${q - 0.1} ${y}L${q - 0.1} ${y - 0.15}L${q + 0.1} ${y - 0.15}L${q + 0.1} ${y}`; }).join("")}L.84${oben(0.84)}L.84.74L1.29.74A1.49 1.49 0 0 1-1.38.56Z`);
const STEINE = form("M-1.4.76H-.84M.84.76H1.4M-1.3.95H1.3M-1.2 1.13H1.2M-1 1.31H1M-.72.95V1.13M-.36.95V1.13M.36.95V1.13M.72.95V1.13M-.9 1.13V1.31M-.52 1.13V1.31M.52 1.13V1.31M.9 1.13V1.31M-.34 1.31V1.5M.34 1.31V1.5");
const BUNT = [["#ffc48a", "M-.72.95H-.36V1.13H-.72ZM.52 1.13H.9V1.31H.52ZM.84.76H1.12V.95H.84Z"], ["#b79bff", "M.72.95H1.2V1.13H.72ZM-1 1.31H-.34V1.5H-1ZM-.36.95H0V1.13H-.36Z"]].map(([f, d]) => [f, form(d)]);
const TOR = form("M-.17 1.5V1.26A.17.17 0 0 1 .17 1.26V1.5Z"), TURM = form("M-.21-.2H.21L.235.8H-.235Z"), DACH = form("M0-.7Q.1-.36.36-.14Q0-.04-.36-.14Q-.1-.36 0-.7Z");
const PLATTE = form("M-.25.8L-.25.72L-.36.62V.33H-.21V.49H-.08V.33H.08V.49H.21V.33H.36V.62L.25.72V.8Z"); // flacher Turm mit Zinnen
const FENSTER = form("M-.085.2V.05A.085.085 0 0 1 .085.05V.2Z"), TURMSTEINE = form("M-.2.02H-.12M.12.14H.2M-.21.36H-.05M.04.48H.22");
const BLATT = form("M0 0C-.13-.04-.13-.17-.05-.17Q-.02-.17 0-.22Q.02-.17.05-.17C.13-.17.13-.04 0 0Z"), RANKE = form("M-.8 1.27C-1.1 1.2-.86.93-1.08.88C-1.3.8-1.22.6-1.08.5C-.92.38-1.04.28-1.2.3");
const LAUB = [[-0.86, 1.23, 2.6], [-0.95, 1.1, -1.3], [-0.98, 0.94, 1], [-1.16, 0.84, -2.2], [-1.21, 0.68, -1], [-1.08, 0.5, 1.2], [-1, 0.38, 0.4], [-1.2, 0.3, -0.9]];
const LX = -1.1, RX = 1.09, stein = c => verlauf(c, -0.22, 0, 0.22, 0, "#fff6e6", "#d8cdee", "#9c90cc");
const linkerTurm = c => [[TURM(), stein(c)], [DACH(), verlauf(c, -0.3, 0, 0.3, 0, "#b89bff", "#7a55f0", "#5333c4")]];
function fenster(c, w, z, x, y, s = 1) { const an = 0.5 + 0.5 * sin(z * 2.4 + x * 3); bei(c, x, y, 0, s, s, () => { linie(c, 0.12, "rgba(255,190,70,.45)", FENSTER()); fuell(c, `rgb(255,${200 + an * 40 | 0},${60 + an * 70 | 0})`, FENSTER()); linie(c, w, INK, FENSTER()); }); }
/** Gelbes Fähnchen auf der Dachspitze, weht nach außen */
function fahne(c, w, z) {
  const v = u => sin(z * 5 - u * 3) * 0.045 * u, stab = new Path2D("M0 .02V-.33"), tuch = new Path2D(`M0-.36Q.13${-0.4 + v(0.6)} .25${-0.24 + v(1)}Q.13${-0.08 + v(0.7)} 0-.08Z`);
  linie(c, w * 3.8, "#fff", stab); sticker(c, w, [[tuch, GELB]]); linie(c, 0.03 + w, INK, stab);
}
/** Steinbogen hinter dem Kopf mit Zinnen, gibt dem Ring oben Gewicht */
const BOGEN = form(`M${Array.from({ length: 21 }, (_, i) => { const R = i % 2 ? 1.36 : 1.2; return [i, i + 1].map(j => { const a = PI + (j - 0.5) / 21 * PI; return `${Math.cos(a) * R} ${sin(a) * R}`; }).join("L"); }).join("L")}L1.2.6L-1.2.6Z`);
function mauer(c, w, z, klein) {
  malen(c, w, [[MAUER(), verlauf(c, -1, 0.6, 1, 1.4, "#fff4df", "#d9cdf0", "#978ac8")]]);
  c.save(); c.clip(MAUER()); if (!klein) { for (const [f, p] of BUNT) fuell(c, f, p()); linie(c, 0.034, FUGE, STEINE()); } fuell(c, "#b0622e", TOR()); linie(c, w * 1.2, INK, TOR()); c.restore(); linie(c, w, INK, MAUER());
  if (klein) return;
  c.beginPath(); c.moveTo(0, 1.12); c.lineTo(0, 1.46); linie(c, 0.036); circ(c, 0.07, 1.3, 0.03); fuell(c, GELB); beide(s => fenster(c, w * 0.8, z, s * 0.42, 1.1, 0.85));
  linie(c, 0.045 + w, INK, RANKE()); linie(c, 0.045, "#2fa858", RANKE()); LAUB.forEach(([x, y, rot], i) => bei(c, x, y, rot, 0.85, 0.85, () => malen(c, w * 0.6, [[BLATT(), i % 2 ? "#37bd62" : "#7ddc6a"]])));
}

// ---------- Drache ----------
const FLUEGEL = form("M0 .1C.04-.1.16-.3.42-.34Q.36-.2.42-.05Q.33-.07.31.08Q.22.02.17.15Q.1.08 0 .14Z"), RIPPEN = form("M.08.0Q.2-.18.37-.28M.1.05Q.2-.05.34-.06");
const RUMPF = form("M0-.3C.2-.3.3-.05.29.1C.28.26.16.3 0 .3S-.28.26-.29.1C-.3-.05-.2-.3 0-.3Z");
const KOPF = form("M0-.36C.22-.36.32-.24.32-.08C.42-.02.42.24.14.25H-.14C-.42.24-.42-.02-.32-.08C-.32-.24-.22-.36 0-.36Z"), HORN = form("M.13-.3Q.24-.36.24-.54Q.42-.36.27-.18Z"), KAMM = form("M-.08-.33L0-.5L.08-.33Z");
const SCHWANZ = form("M-.06-.12C.2-.12.29.04.25.24C.22.42.12.52-.04.46L-.02.36C.06.38.09.32.09.22C.09.1.04.08-.08.1Z"), PFEIL = form("M.02.28L-.22.4L.02.56Q-.04.42.02.28Z");
const FLAMME = form("M0 .13C-.15.13-.16-.02-.08-.1Q-.07-.03-.03-.04Q-.05-.17.05-.25Q.04-.14.1-.09C.17 0 .13.13 0 .13Z");
const DX = 1.1, DY = 0.02; // Rumpfmitte über den Zinnen
const fluegel = (c, w, z, wild) => beide(s => bei(c, DX + s * 0.16, DY - 0.06, s * (0.12 + sin(z * 7) * (0.12 + 0.3 * wild)), s * (s > 0 ? 0.64 : 0.6), 1.25, () => { sticker(c, w, [[FLUEGEL(), "#ff9d2e"]]); linie(c, 0.035, "#c9560a", RIPPEN()); }));
function drache(c, w, z, k, wild) {
  const zu = z % 3.4 > 3.1, blick = 0.03 * sin(z * 0.9) - 0.02, paar = p => [1, -1].map(s => { const q = new Path2D(); q.addPath(p, { a: s, d: 1 }); return q; });
    bei(c, DX + 0.17, DY + 0.2, -0.1 + 0.3 * sin(z * 3.7), 1, 1, () => sticker(c, w, [[PFEIL(), GELB], [SCHWANZ(), "#2fb653"]])); // Schwanz pendelt vor dem Turm
  bei(c, DX, DY, 0, 1, 1 + 0.03 * sin(z * 3.7), () => { sticker(c, w, [[RUMPF(), verlauf(c, -0.25, -0.2, 0.25, 0.25, "#7df08a", GRUEN, "#1f9a48")]]); c.beginPath(); c.ellipse(0, 0.09, 0.165, 0.19, 0, 0, TAU); fuell(c, "#ffeaa0"); for (const y of [0.05, 0.15]) { c.beginPath(); c.moveTo(-0.1, y); c.quadraticCurveTo(0, y + 0.03, 0.1, y); linie(c, 0.03, "#e8b84a"); } });
  beide(s => { c.beginPath(); c.ellipse(DX + s * 0.17, DY + 0.25, 0.115, 0.075, 0, 0, TAU); linie(c, w * 1.9); fuell(c, GRUEN); }); // Füße auf den Zinnen
  bei(c, DX - 0.04, DY - 0.42 - 0.03 * wild, sin(z * 1.85) * 0.06 + 0.1 * wild, 1, 1, () => {
    sticker(c, w, [[KAMM(), "#ff9d2e"], ...paar(HORN()).map(p => [p, "#fff3cf"]), [KOPF(), verlauf(c, -0.2, -0.35, 0.2, 0.25, "#8ff59a", GRUEN, "#22a24c")]]);
    c.beginPath(); c.ellipse(0, 0.1, 0.27, 0.115, 0, 0, TAU); fuell(c, "#b9f7a0"); c.beginPath(); c.ellipse(-0.17, -0.27, 0.075, 0.03, -0.6, 0, TAU); fuell(c, "rgba(255,255,255,.85)");
    beide(s => { circ(c, s * 0.09, 0.04, 0.026); fuell(c, INK); });
    beide(s => { if (zu) { c.beginPath(); c.arc(s * 0.15, -0.15, 0.09, 0.1 * PI, 0.9 * PI); return linie(c, max(0.04, w)); }
      circ(c, s * 0.15, -0.13, 0.115); linie(c, w * 1.5); fuell(c, "#fff"); circ(c, s * 0.14 + blick, -0.12, 0.072); fuell(c, INK); circ(c, s * 0.14 + blick - 0.025, -0.15, 0.027); fuell(c, "#fff"); });
    if (wild > 0.15) { c.beginPath(); c.ellipse(0.04, 0.14, 0.09, 0.03 + 0.045 * wild, 0, 0, TAU); linie(c, w); fuell(c, "#8c1530"); }
    else { c.beginPath(); c.arc(0, 0.06, 0.12, 0.15 * PI, 0.85 * PI); linie(c, max(0.034, w * 0.7)); }
  });
  if (k < 1) { const g = min(1, k * 5, (1 - k) * 4) * 1.15; bei(c, DX + 0.02, -0.24, 1.75 + 0.12 * sin(z * 11), g, g, () => { c.translate(0, -0.13); sticker(c, w, [[FLAMME(), "#ff6a1f"]]); bei(c, 0, 0.05, 0, 0.55, 0.55, () => fuell(c, "#ffe14d", FLAMME())); }); } // Flämmchen aus dem Maul
}
export const varianten = [
  { idee: "Burg mit Spitzturm, auf dem anderen Turm hockt der kleine Drache, schlägt mit den Flügeln und spuckt ein Flämmchen",
    draw(ctx, f, x, y, r, t, lw, layer) {
      const c = ctx, z = t ?? 0.4, w = min(0.085, lw / r), klein = r < 26, k = ((z + 0.2) % 3.4) / 1.5, wild = k < 1 ? sin(k * PI) : 0;
      c.save(); c.translate(x, y); c.scale(r, r); c.lineJoin = c.lineCap = "round";
      if (layer === "back") { // weißer Rand für alles zusammen, dahinter der Steinbogen
        rand(c, w, [[BOGEN()], [MAUER()]]); bei(c, LX, 0, 0, 1, 1, () => rand(c, w, linkerTurm(c))); bei(c, RX, 0, 0, 1, 1, () => rand(c, w, [[PLATTE()]]));
        malen(c, w, [[BOGEN(), verlauf(c, -1, -1, 1, 0.4, "#cbbcf5", "#8f7fd0", "#6a5bb0")]]); circ(c, 0, 0, 1.03); fuell(c, "#3b3478");
      } else {
        bei(c, LX, -0.7, 0, -1, 1, () => fahne(c, w, z));
        bei(c, LX, 0, 0, 1, 1, () => { malen(c, w, linkerTurm(c)); c.beginPath(); c.moveTo(-0.14, -0.24); c.quadraticCurveTo(-0.06, -0.35, -0.03, -0.47); linie(c, 0.045, "rgba(255,255,255,.75)"); if (!klein) linie(c, 0.034, FUGE, TURMSTEINE()); fenster(c, w, z, 0, 0); });
        bei(c, RX, 0, 0, 1, 1, () => malen(c, w, [[PLATTE(), stein(c)]])); mauer(c, w, z, klein);
        bei(c, 0.045, -0.02, 0, 0.93, 0.93, () => { fluegel(c, w, z, wild); drache(c, w, z, k, wild); });
      }
      c.restore();
    } },
];
