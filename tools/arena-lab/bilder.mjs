// Liste der Bilder: name -> { los: läuft im Browser mit window.labor, arg, gross: [Breite, Höhe] }
/** Szene: Spieler und Ball stellen, n Bilder vorlaufen lassen (nur Zeichnen, die Aufstellung bleibt) */
const szene = o => {
  const L = window.labor, st = L.open(o.arena, o.chars); L.stage.t = o.t ?? 4; L.stage.neu = !o.alt;
  if (o.leer) st.obs = [];
  const [a, b] = st.p, S = o.s || {}; Object.assign(a, { x: 560, y: 586, dir: 1 }, S.a); Object.assign(b, { x: 1230, y: 586, dir: -1 }, S.b); Object.assign(st.b, { x: 860, y: 400, vx: 200, vy: -60 }, S.ball);
  if (o.stand) st.s = o.stand;
  for (const ob of st.obs) if (ob.t === "pudding" && o.treffer !== undefined && (o.treffer < 0) === (ob.x < L.W / 2)) ob.hitT = L.stage.t + 14 / 60 - 0.09;
  for (let i = 0; i < 14; i++) { if (o.flug) { st.b.x += st.b.vx / 60; st.b.y += st.b.vy / 60; } L.frame(false); }
  if (o.tor !== undefined) { a.mood = "happy"; b.mood = "sad"; st.s = [1, 0]; st.ph = "goal"; st.pt = 2.9; Object.assign(st.b, { x: 1700, y: 540, vx: 60, vy: 0 }); a.x = 1290; b.x = 850; L.tor(0, 540); for (let i = 0; i < o.tor * 60; i++) { a.y = 586 - Math.abs(Math.sin(i / 9)) * 40; L.frame(false); } }
  if (o.super !== undefined) { a.x = 520; b.x = 1300; L.superStart(0, o.k || "fire"); for (let i = 0; i < o.super * 60; i++) L.frame(true); }
};
const kopfblatt = () => {
  const L = window.labor, cv = document.createElement("canvas"); cv.id = "blatt"; cv.width = 1280; cv.height = 720; cv.style.cssText = "position:fixed;inset:0;z-index:5"; document.body.append(cv); const c = cv.getContext("2d");
  const g = c.createLinearGradient(0, 0, 0, 720); g.addColorStop(0, "#20409a"); g.addColorStop(1, "#0d1b3e"); c.fillStyle = g; c.fillRect(0, 0, 1280, 720);
  L.NEUE_KOEPFE.forEach((k, i) => {
    const x = 330 + i * 620; c.fillStyle = "rgba(0,0,0,.25)"; c.beginPath(); c.ellipse(x, 372, 130, 18, 0, 0, 7); c.fill(); L.drawHead(c, k.id, x, 236, 118, { dir: i ? -1 : 1, look: i ? 3.1 : 0, t: 1 });
    c.font = "46px 'Lilita One'"; c.textAlign = "center"; c.lineJoin = "round"; c.lineWidth = 10; c.strokeStyle = "#0a1230"; c.strokeText(k.name, x, 440); c.fillStyle = "#fff"; c.fillText(k.name, x, 440);
    ["", "happy", "sad", "angry"].forEach((mood, m) => L.drawHead(c, k.id, x - 210 + m * 140, 535, 46, { dir: i ? -1 : 1, look: i ? 3.1 : 0, mood, t: 1 }));
    L.drawHead(c, k.id, x - 105, 655, 28, { dir: 1, t: 1 }); L.drawHead(c, k.id, x, 655, 20, { dir: -1, t: 1 }); L.drawHead(c, k.id, x + 90, 655, 28, { dir: 1, t: 1, frozen: true });
  });
};
const S = (name, arg, gross) => [name, { los: szene, arg, gross }];
const klein = [667, 375];
const TOR = [["1", 0.05], ["2", 0.2], ["3", 0.62], ["4", 2.05]], SUP = [["1", 0.05], ["2", 0.2], ["3", 0.4], ["4", 0.7]];
export const BILDER = Object.fromEntries([
  S("arena-zug", { arena: "zug", t: 3, s: { ball: { x: 1010, y: 210, vx: -620, vy: 60 }, a: { x: 600, dir: 1 }, b: { x: 1180, y: 520, vy: -300, onG: false } }, flug: true }),
  S("arena-tisch", { arena: "tisch", t: 3, treffer: -1, s: { ball: { x: 640, y: 420, vx: 560, vy: -620 }, a: { x: 430 }, b: { x: 1300 } }, flug: true }),
  S("arena-tempel", { arena: "tempel", t: 0.75, s: { ball: { x: 560, y: 380, vx: 560, vy: -200 }, a: { x: 420 }, b: { x: 1260 } }, flug: true }),
  S("arena-zug-tor", { arena: "zug", t: 3, tor: 2.15 }), S("arena-tisch-tor", { arena: "tisch", t: 3, tor: 2.15 }), S("arena-tempel-tor", { arena: "tempel", t: 2.2, tor: 2.15 }),
  S("klein-zug", { arena: "zug", t: 3, s: { ball: { x: 1010, y: 210, vx: -620, vy: 60 } }, flug: true }, klein), S("klein-tisch", { arena: "tisch", t: 3, treffer: -1, s: { ball: { x: 640, y: 420, vx: 560, vy: -620 }, a: { x: 430 }, b: { x: 1330 } }, flug: true }, klein), S("klein-tempel", { arena: "tempel", t: 0.75, s: { ball: { x: 560, y: 380, vx: 560, vy: -200 }, a: { x: 420 } }, flug: true }, klein),
  S("klein-stadion", { arena: "stadion+" }, klein), S("klein-strand", { arena: "strand+" }, klein), S("klein-koepfe", { arena: "stadion+", chars: ["oma", "kaktus"] }, klein),
  ...["stadion", "strand"].flatMap(a => [S(`vorher/${a}`, { arena: a, leer: true, alt: true }), S(`nachher/${a}`, { arena: a + "+" }), S(`vorher/${a}-tor`, { arena: a, leer: true, alt: true, tor: 2.15 }), S(`nachher/${a}-tor`, { arena: a + "+", tor: 2.15 })]),
  ...TOR.flatMap(([n, t]) => [S(`vorher/tor-${n}`, { arena: "stadion", leer: true, alt: true, tor: t }), S(`nachher/tor-${n}`, { arena: "stadion+", tor: t })]),
  ...SUP.flatMap(([n, t]) => [S(`vorher/super-${n}`, { arena: "stadion", leer: true, alt: true, super: t }), S(`nachher/super-${n}`, { arena: "stadion+", super: t })]),
  ["koepfe-blatt", { los: kopfblatt }], S("koepfe-im-spiel", { arena: "stadion+", chars: ["oma", "kaktus"], s: { a: { x: 640 }, b: { x: 1120 } } }),
]);
