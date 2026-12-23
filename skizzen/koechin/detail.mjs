// node skizzen/koechin/detail.mjs : Prüfbild detail.png (Kopf bis an die Grenzen, Preis auf fremden Köpfen, Super groß, links) und Zahlenprobe der Bahn
import { serve } from "../../tools/serve.mjs"; import { playwright } from "../../tests/e2e/lib.mjs";
const { chromium } = await playwright(), { server, url } = await serve(0), b = await chromium.launch();
try {
  const p = await b.newPage({ viewport: { width: 1800, height: 2700 } }); p.on("pageerror", e => console.error(e.message)); await p.goto(url + "/skizzen/blatt.html?m=skizzen/koechin/final.js");
  const f = await p.evaluate(async () => {
    const M = await import("/skizzen/koechin/final.js"), S = M.default, { drawHead } = await import("/js/ui/render/art.js"), bg = new Image(); bg.src = "/skizzen/ref/feld.png"; await bg.decode();
    document.body.innerHTML = ""; const cv = document.createElement("canvas"); cv.width = 1800; cv.height = 2700; document.body.append(cv); const c = cv.getContext("2d"); c.fillStyle = "#2f62c9"; c.fillRect(0, 0, 1800, 2700);
    // 1: Stimmungen mit erlaubtem Rahmen, dazu klein in dreifacher Vergrößerung
    const MO = ["", "happy", "sad", "angry"]; MO.forEach((m, i) => { const x = 170 + i * 310, y = 180; c.strokeStyle = "#ffffff55"; c.lineWidth = 1; c.strokeRect(x - 150, y - 170, 300, 285); S.kopf(c, x, y, 100, { dir: i % 2 ? -1 : 1, look: i % 2 ? Math.PI : 0, mood: m, t: 1 + i * .3 }); });
    const o = new OffscreenCanvas(180, 120), x = o.getContext("2d"); x.fillStyle = "#1fa84f"; x.fillRect(0, 0, 180, 120); MO.forEach((m, i) => { S.kopf(x, 22 + i * 44, 30, 12, { mood: m, t: 1 }); S.kopf(x, 26 + i * 44, 85, 16, { mood: m, t: 1 }); }); c.imageSmoothingEnabled = false; c.drawImage(o, 1255, 10, 540, 360); c.imageSmoothingEnabled = true;
    // 2: Preis auf fremden Köpfen
    const ids = ["kalle", "magnus", "max", "tank", "oma", "crypto", "phantom", "kaktus", "npc", "rapper", "moai", "kalle"].slice(0, 11), K = [.12, .3, .5, .58, .72, .9];
    ids.forEach((id, i) => { const X = 90 + i * 160, D = 0; [.45, .66].forEach((k, j) => { const d = j ? -1 : 1, Y = 480 + j * 170; drawHead(c, id, X, Y, 48, { dir: d, look: d > 0 ? 0 : Math.PI, t: 1 }); M.preis(c, X, Y, 48, 1 + k, k, d); }); });
    K.forEach((k, i) => { S.kopf(c, 130 + i * 290, 850, 70, { t: 1 }); M.preis(c, 130 + i * 290, 850, 70, k, k, 1); });
    // 3: Super groß, dazu gespiegelt
    const W = 1763, F = { W, H: 720, G: 640, GOAL_W: 112, latte: 414, dir: 1 }, s = 896 / W;
    [[.05, 1], [.12, 1], [.18, 1], [.34, 1], [.59, 1], [.7, 1], [.8, 1], [.96, 1], [.59, -1], [.96, -1]].forEach(([k, d], i) => { const X = 2 + (i % 2) * 900, Y = 980 + (i / 2 | 0) * 274; c.save(); c.beginPath(); c.rect(X, Y, 896, 270); c.clip(); c.translate(X, Y); c.scale(s, s); if (i > 1 && i < 8) { const z = 1.9, m = [420, 420, 380, 730, 1000, 1200, 860, 880][i]; c.scale(z, z); c.translate(-Math.max(0, m - 420), -355); } else c.translate(0, -160); c.drawImage(bg, 0, 0, W, 720); S.super(c, k, { ...F, dir: d }); c.restore(); });
    // 4: Jubel und Meister groß
    [.14, .24, .36, .66, .92].forEach((k, i) => { c.save(); c.translate(100 + i * 175, 2560); S.torreaktion(c, 58, k, 1); c.restore(); }); [.13, .27, .33, .45, .92].forEach((k, i) => { c.save(); c.translate(990 + i * 175, 2560); S.meister(c, 46, k, 1); c.restore(); });
    // Zahlenprobe
    const L = []; for (const [n, x0, y0] of [["Mitte", 500, 520], ["eigenes Tor", 150, 600], ["nah", 1300, 560], ["nah und hoch", 1500, 250], ["hoch", 600, 200], ["399", 1252, 540]]) {
      let tt = 0, max = 0, sym = 0, tief = 0, an = null; for (let t = 0; t < 3; t += 1 / 240) { const A = M.bahn(t, x0, y0, F), B = M.bahn(t, W - x0, y0, { ...F, dir: -1 }); sym = Math.max(sym, Math.abs(A.x + B.x - W), Math.abs(A.y - B.y)); if (!tt && A.x >= W - 112) { tt = t; tief = A.y; } if (an && A.phase !== "tor") max = Math.max(max, Math.hypot(A.x - an.x, A.y - an.y) * 240); an = A; }
      L.push(`${n}: Torlinie ${tt.toFixed(2)} s bei y ${tief.toFixed(0)}, Spitze ${max.toFixed(0)} px/s, Spiegelfehler ${sym.toFixed(6)}, Wolken ${M.wolken(x0, y0, F).map(w => w.x + "@" + w.t0.toFixed(2)).join(" ")}`); }
    // Aufwand: Zahl der Pfadbefehle, Verläufe, und tatsächliche Ausdehnung
    const zaehl = fn => { const z = { pfad: 0, mal: 0, verlauf: 0, clip: 0 }, P = new Proxy(new OffscreenCanvas(400, 400).getContext("2d"), { get(T, n) { const v = T[n]; if (typeof v !== "function") return v; return (...a) => { if (/To$|^arc$|^ellipse$|^rect$|roundRect/.test(n)) z.pfad++; if (/^(fill|stroke)$/.test(n)) z.mal++; if (/Gradient/.test(n)) z.verlauf++; if (n === "clip") z.clip++; return v.apply(T, a); }; }, set(T, n, v) { T[n] = v; return true; } }); fn(P); return JSON.stringify(z); };
    for (const m of MO) L.push(`Kopf ${m || "neutral"}: ` + zaehl(q => S.kopf(q, 200, 200, 54, { mood: m, t: 1 })));
    L.push("Preis: " + zaehl(q => M.preis(q, 200, 200, 54, 1, .4)) + zaehl(q => M.preis(q, 200, 200, 54, 1, .7)), "Ball mit Spur: " + zaehl(q => M.ballBild(q, M.bahn(.2, 500, 520, F), 1, 1)) + zaehl(q => M.ballBild(q, M.bahn(.4, 500, 520, F), 1, 1)), "Wolke: " + zaehl(q => M.pfefferwolke(q, { x: 200, y: 200, t0: 0 }, 1, 400)));
    for (const m of MO) { let l = 0, r = 0, u = 0, d = 0; for (let t = 0; t < 4; t += .13) { const q = new OffscreenCanvas(600, 600), g = q.getContext("2d", { willReadFrequently: true }); S.kopf(g, 300, 300, 100, { mood: m, t }); const D = g.getImageData(0, 0, 600, 600).data; for (let i = 3; i < D.length; i += 4) if (D[i] > 40) { const px = (i >> 2) % 600 - 300, py = ((i >> 2) / 600 | 0) - 300; l = Math.min(l, px); r = Math.max(r, px); u = Math.min(u, py); d = Math.max(d, py); } } L.push(`Ausdehnung ${m || "neutral"}: links ${l / 100} rechts ${r / 100} oben ${u / 100} unten ${d / 100}`); }
    return L.join("\n");
  });
  console.log(f); await p.screenshot({ path: "skizzen/koechin/detail.png" });
} finally { await b.close(); server.close(); }
