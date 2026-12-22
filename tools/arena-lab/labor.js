// Bedienung: Arena wählen, Tor und Super auslösen, Bots spielen lassen. window.labor dient tools/arena-lab/aufnahme.mjs.
import { ARENAS } from "/js/content/config.js";
import * as B from "./buehne.js";
import { drawHead } from "/js/ui/render/art.js";
import { NEUE_KOEPFE } from "./koepfe.js";

await Promise.all(["20px 'Lilita One'", "800 20px Nunito", "900 20px Nunito"].map(f => document.fonts.load(f)));
B.E.initRender(document.getElementById("cv"));
window.addEventListener("resize", B.clearLayers);
const nackt = new URLSearchParams(location.search).has("nackt");
document.body.classList.toggle("nackt", nackt);
window.labor = { ...B, drawHead, NEUE_KOEPFE };
B.open(nackt ? "stadion" : "tisch", ["kalle", "nala"], !nackt);

if (!nackt) {
  const el = document.getElementById("leiste"), out = document.createElement("output"), knoepfe = [];
  const knopf = (text, fn) => { const b = document.createElement("button"); b.textContent = text; b.onclick = fn; el.append(b); return b; };
  const oeffne = id => { B.open(id, B.stage.st.p.map(p => p.ch), true); knoepfe.forEach(([k, b]) => b.setAttribute("aria-pressed", String(k === id))); };
  for (const id of [...Object.keys(B.LOOKS), ...ARENAS.map(a => a.id)]) knoepfe.push([id, knopf(id, () => oeffne(id))]);
  knopf("Tor", () => B.tor(0)); knopf("Super", () => B.superStart(0));
  knopf("Momente neu/heute", () => { B.stage.neu = !B.stage.neu; });
  knopf("Köpfe neu/heute", () => { const p = B.stage.st.p, neu = p[0].ch === "oma"; p[0].ch = neu ? "kalle" : "oma"; p[1].ch = neu ? "nala" : "kaktus"; });
  el.append(out);
  let ms = 0;
  const loop = () => { const a = performance.now(); const { st } = B.stage; if (st.ph === "end") B.open(st.arena, st.p.map(p => p.ch), true); B.frame(); ms += (performance.now() - a - ms) * 0.05; out.value = `${ms.toFixed(1)} ms je Bild`; requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
}
