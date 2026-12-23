// Labor: jeden Inhalt ansehen und spielen, in allen Kombinationen. Start: npm run labor
import { jeder } from "/js/content/bestand.js";

const $ = id => document.getElementById(id), el = (tag, text, o = {}) => Object.assign(document.createElement(tag), { textContent: text ?? "" }, o);
const ARTEN = { arenen: "Arenen", modi: "Spielmodi", koepfe: "Köpfe", tore: "Tore", schuhe: "Schuhe", baelle: "Bälle", rahmen: "Rahmen", emotes: "Emotes", emojis: "Emojis" };
const GROESSEN = { "1280x720": [1280, 720], "844x390 Handy": [844, 390], "568x320 klein": [568, 320], "1024x768 Tablet": [1024, 768], "390x844 hochkant": [390, 844] };
const W = JSON.parse(sessionStorage.getItem("labor") || "null") || { art: "arenen", id: "stadion", groesse: "1280x720", links: "kalle", rechts: "nala", arena: "stadion", layout: "off", ball: "klassik", schuhe: "", tor: "", emote: "67", hoch: true, ruhig: false, seite: 0, tempo: 1, szene: 0 };
let laeuft = true, spielt = false, szene = null, ms = 0;
const rahmen = $("buehne"), L = () => rahmen.contentWindow?.labor;
const merke = () => sessionStorage.setItem("labor", JSON.stringify(W));

function groesse() {
  const [w, h] = GROESSEN[W.groesse], k = Math.min(1, ($("platz").parentElement.clientWidth - 24) / w);
  Object.assign(rahmen.style, { width: w + "px", height: h + "px", transform: `scale(${k})` }); $("platz").style.height = h * k + "px";
}
async function lade() {   // „Weniger Bewegung“ gilt beim Laden: Bühne neu
  rahmen.src = "buehne.html" + (W.ruhig ? "?ruhig=1" : "");
  await new Promise(ok => { rahmen.onload = ok; }); while (!L()) await new Promise(ok => { setTimeout(ok, 30); });
  rahmen.contentWindow.addEventListener("keydown", taste); rahmen.contentWindow.addEventListener("keyup", taste); oeffne();
}
const wahl = () => ({ arena: W.arena, layout: W.layout === "off" ? "off" : +W.layout, koepfe: [W.links, W.rechts], ball: W.ball, schuhe: W.schuhe || null, tor: W.tor || null, emote: W.emote, hoch: W.hoch });
/** Gewählten Inhalt in seiner Szene zeigen, der Rest kommt aus den Feldern oben */
function oeffne() {
  const l = L(); if (!l) return; merke(); spielt = false; $("bogen").hidden = true;
  const s = l.szenen(W.art, W.id); szene = s[W.szene % s.length] || null;
  if (szene) { l.beginne(szene, { ...wahl(), ...szene.w, hoch: W.hoch }); l.B.an = false; }
  knoepfe(); liste();
}
function spiele(bot) { spielt = true; szene = null; const l = L(); l.offen({ ...wahl(), ...(["arenen", "modi"].includes(W.art) ? { arena: W.id, layout: W.art === "modi" ? "off" : wahl().layout } : W.art === "koepfe" ? { koepfe: [W.id, W.rechts] } : {}), bots: bot ? [2, 2] : [null, 1] }); l.B.an = !bot; rahmen.contentWindow.focus(); }
const TASTEN = { a: "l", d: "r", w: "j", s: "d", " ": "k", e: "s", ArrowLeft: "l", ArrowRight: "r", ArrowUp: "j", ArrowDown: "d", Enter: "k", Shift: "s" };
function taste(e) { const k = TASTEN[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (k && spielt) { L().B.tasten[k] = e.type === "keydown"; e.preventDefault(); } }
addEventListener("keydown", taste); addEventListener("keyup", taste);

let rest = 0, zuletzt = 0;
function bild(t) {
  requestAnimationFrame(bild); const l = L(), dt = Math.min(0.1, (t - zuletzt) / 1000); zuletzt = t; if (!l || !laeuft) return;
  rest += dt * 60 * W.tempo; const n = Math.floor(rest); rest -= n; if (!n) return;
  const a = performance.now(); if (szene) l.weiter(szene, n, n); else l.lauf(n, n); ms += (performance.now() - a - ms) * 0.05;
  if (szene && l.B.t * 60 > szene.takte + 40) l.beginne(szene, { ...wahl(), ...szene.w, hoch: W.hoch });
  if (spielt && l.B.st.ph === "end") spiele(!l.B.an);
  $("info").textContent = `${ARTEN[W.art]} · ${W.id} · ${szene ? "Szene " + szene.name : spielt ? "Spiel: A/D laufen, W springen, S runter, Leertaste Schuss, E Super" : ""}\nRechenzeit je Bild ${ms.toFixed(1)} ms · zuletzt: ${l.B.letzte.slice(-8).join(" ")}`;
}
function knoepfe() {
  const l = L(), k = $("knoepfe"); k.replaceChildren();
  const b = (t, f, an) => k.append(el("button", t, { type: "button", onclick: f, className: an ? "an" : "" }));
  l.szenen(W.art, W.id).forEach((s, i) => b(s.name, () => { W.szene = i; oeffne(); }, szene === s || i === W.szene));
  b("Spielen", () => spiele(false)); b("Bot gegen Bot", () => spiele(true));
  b("Super", () => l.super(W.seite)); b("Super abwehren", () => l.super(W.seite, true)); b("Tor", () => l.tor(W.seite)); b("Meister-Tor", () => l.tor(W.seite, null, true)); b("Emote", () => l.emote(W.seite));
  b(laeuft ? "Pause" : "Weiter", () => { laeuft = !laeuft; knoepfe(); }); b("Kontaktbogen", bogen);
  b("Ganzes Spiel", () => window.open("/index.html?inhalte=alle", "_blank"));
}
function liste() {
  $("arten").replaceChildren(...Object.entries(ARTEN).map(([a, n]) => el("button", n, { className: a === W.art ? "an" : "", onclick: () => { W.art = a; W.id = jeder(a)[0].id; W.szene = 0; oeffne(); } })));
  $("liste").replaceChildren(...jeder(W.art).map(d => { const li = el("li"); li.append(el("button", d.name || d.label || d.glyph ? `${d.id} ${d.glyph || ""}` : d.id, { className: (d.id === W.id ? "an " : "") + (d.status === "vorrat" ? "vorrat" : ""), onclick: () => { W.id = d.id; W.szene = 0; oeffne(); } })); return li; }));
}
function felder() {
  const f = $("wahl"), ids = a => jeder(a).map(d => d.id), ohne = l => ["", ...l];
  const feld = (name, k, werte, neu = oeffne) => { const lab = el("label", name), s = el("select"); werte.forEach(v => s.append(el("option", v === "" ? "ohne" : String(v), { value: v }))); s.value = String(W[k]); s.onchange = () => { W[k] = typeof W[k] === "number" ? +s.value : s.value; neu(); }; lab.append(s); f.append(lab); };
  const haken = (name, k, neu) => { const lab = el("label", name), c = el("input", "", { type: "checkbox", checked: W[k] }); c.onchange = () => { W[k] = c.checked; neu(); }; lab.prepend(c); f.append(lab); };
  feld("Größe", "groesse", Object.keys(GROESSEN), () => { groesse(); oeffne(); }); feld("Links", "links", ids("koepfe")); feld("Rechts", "rechts", ids("koepfe")); feld("Arena", "arena", ids("arenen")); feld("Hindernisse", "layout", ["off", 0, 1, 2]);
  feld("Ball", "ball", ids("baelle")); feld("Schuhe", "schuhe", ohne(ids("schuhe"))); feld("Tor", "tor", ohne(ids("tore"))); feld("Emote", "emote", [...ids("emotes"), ...ids("emojis")]); feld("Seite", "seite", [0, 1]); feld("Tempo", "tempo", [1, 0.5, 0.25, 0.1]);
  haken("Grafik hoch", "hoch", oeffne); haken("Weniger Bewegung", "ruhig", lade);
}
/** Alle Inhalte der Art als kleine Bilder (Szene 1), anklickbar */
async function bogen() {
  const l = L(), b = $("bogen"); laeuft = false; b.replaceChildren(); b.hidden = false;
  for (const d of jeder(W.art)) {
    const s = l.szenen(W.art, d.id)[W.art === "koepfe" ? 1 : 0]; l.foto(s, { hoch: W.hoch });
    const f = el("figure", "", { onclick: () => { W.id = d.id; laeuft = true; oeffne(); } }); f.append(el("img", "", { src: l.cv.toDataURL("image/jpeg", 0.8) }), el("figcaption", d.id)); b.append(f); await new Promise(ok => { setTimeout(ok, 0); });
  }
  laeuft = true; l.beginne(l.szenen(W.art, W.id)[0], { hoch: W.hoch });
}
felder(); groesse(); addEventListener("resize", groesse); await lade(); requestAnimationFrame(bild);
