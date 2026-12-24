// Piratenschiff: Regeln der Mechanik, Spiegelgleichheit, kein klemmender Ball, Rollback mit später Eingabe, Supers
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { rolle } from "../../../../tests/lib/inhalte.mjs";

const P = await import("../../../core/physics.js"), C = await import("../../../content/config.js"), RB = await import("../../../core/rollback.js");
const { fireSuper } = await import("../../../core/sim/supers.js"), { eigenBot } = await import("../../../core/sim/eigen.js"), { ballEnv, ballPath } = await import("../../../core/bot/world.js");
const NIX = [{}, {}], J = o => JSON.parse(JSON.stringify(o)), S = 1 / 60;
/** Spiel ab Anpfiff; dir: Seite der ersten Neigung (sonst Los) */
function spiel(obs, dir = 0, mehr = {}) {
  const st = P.newMatch({ chars: ["kalle", "kalle"], arena: "schiff", dur: 90, pus: false, seed: 5, rules: { obs }, ...mehr });
  Object.assign(st, { ph: "play", pt: 0 }); if (dir && st.obs.length) st.obs[0].z.dir = dir; return st;
}
const weg = st => { st.p[0].x = 60; st.p[1].x = C.W - 60; }, lauf = (st, s, je) => { for (let k = 0; k < s / S; k++) { P.tick(st, NIX); if (je && je(st, k * S) === false) return; } };

test("Deck: erst eben, dann abwechselnd geneigt; der Arm geht mindestens 1,1 s vorher hoch; das Los trifft beide Seiten", () => {
  for (const obs of [0, 1, 2]) {
    const st = spiel(obs, 1), z = st.obs[0].z, seiten = []; let warn = 0, alt = 0;
    lauf(st, 26, () => { Object.assign(st.b, { x: C.W / 2, y: 200, vx: 0, vy: 0 }); if (z.warn > 0 && z.q < 0) warn += S; if (z.a && !alt) { assert.ok(warn > 1.1, `Vorwarnung nur ${warn.toFixed(2)} s`); seiten.push(Math.sign(z.a)); warn = 0; } alt = z.a; });
    assert.ok(seiten.length >= 4 && seiten.every((s, i) => s === (i % 2 ? -1 : 1)), seiten.join());
  }
  const los = new Set(Array.from({ length: 12 }, (_, k) => { const st = spiel(0, 0, { seed: 100 + k * 7919 }); P.tick(st, NIX); return st.obs[0].z.dir; })); assert.deepEqual([...los].sort(), [-1, 1]);
});

test("Deck: zieht den liegenden Ball zur tiefen Seite, macht keinen Schuss schneller, lässt hohe Bälle in Ruhe", () => {
  for (const dir of [-1, 1]) {
    const a = spiel(0, dir); weg(a); lauf(a, 5.4, st => { if (st.el < 2.4) Object.assign(st.b, { x: C.W / 2, y: C.G - st.b.r, vx: 0, vy: 0 }); }); assert.ok((a.b.x - C.W / 2) * dir > 120, "rollt bergab: " + (a.b.x - C.W / 2).toFixed(0));
    for (const y of [C.G - 24, 300]) { const [q, frei] = [0, "off"].map(obs => { const st = spiel(obs, dir); weg(st); lauf(st, 3.6, s => { Object.assign(s.b, { x: C.W / 2, y: 250, vx: 0, vy: 0 }); }); Object.assign(st.b, { x: C.W / 2, y, vx: dir * 700, vy: 0 }); lauf(st, 0.3); return st; }); assert.ok(Math.abs(q.b.vx - frei.b.vx) < 0.01, `Tempo ${q.b.vx} statt ${frei.b.vx}`); }
  }
});

test("Deck: kein Tor ohne Berührung, egal wo der Ball liegt", () => {
  for (const obs of [0, 1, 2]) for (const dir of [-1, 1]) for (let x = 170; x < C.W - 160; x += 95) {
    const st = spiel(obs, dir); weg(st); st.p.forEach(p => { p.y = -400; }); Object.assign(st.b, { x, y: C.G - st.b.r, vx: 0, vy: 0 });
    lauf(st, 14, q => { weg(q); q.p.forEach(p => { p.y = -400; p.vy = 0; }); if (q.ev.splice(0).some(e => e.t === "pop")) return false; assert.equal(q.ph, "play", `Tor ohne Berührung aus x ${x}, Layout ${obs + 1}`); return true; });   // (nach 8 s wirft das Spiel jeden liegenden Ball hoch)
  }
});

test("Nach einem Tor hält die Uhr an; die erste Neigung geht zum Tor dessen, der getroffen hat", () => {
  for (const i of [0, 1]) {
    const st = spiel(0, 1); weg(st); lauf(st, 4); Object.assign(st.b, { x: i ? 40 : C.W - 40, y: 560, vx: i ? -300 : 300, vy: 0 }); lauf(st, 0.5);
    assert.equal(st.ph, "goal"); assert.equal(st.obs[0].z.hold, 1); while (st.ph !== "play") P.tick(st, NIX); P.tick(st, NIX);
    const z = st.obs[0].z; assert.equal(z.a, 0); assert.equal(z.dir, i ? 1 : -1); lauf(st, 1.5); assert.equal(z.a, 0, "nach dem Anstoß erst eben");
  }
});

test("Kokosnuss: 3 s Vorwarnung, landet auf dem Ring und nie bei geneigtem Deck; beide Seiten gleichzeitig und spiegelgleich", () => {
  for (const obs of [0, 1]) {
    const st = spiel(obs, 1), nuesse = st.obs.filter(o => o.t === "schiff-nuss"), seit = new Map(); let n = 0;
    lauf(st, 40, () => {
      weg(st); Object.assign(st.b, { x: C.W / 2, y: 120, vx: 0, vy: 0 });
      for (const o of nuesse) { const z = o.z; if (z.n >= 0 && z.v < 0 && !seit.has(o)) seit.set(o, st.el); if (z.v >= o.flug && seit.has(o)) { assert.ok(st.el - seit.get(o) > 2.95); assert.equal(st.obs[0].z.a, 0, "landet bei ebenem Deck"); seit.delete(o); n++; } }
      for (let k = 0; k < nuesse.length; k += 2) { assert.equal(nuesse[k].z.v, nuesse[k + 1].z.v); assert.ok(Math.abs(nuesse[k].cx + nuesse[k + 1].cx - C.W) < 1e-6); }
    });
    assert.ok(n >= (obs ? 10 : 5), `Landungen ${n}`);
  }
});

/** Bis kurz vor dem Aufschlag der ersten Nuss */
const vorAufschlag = (mehr, vor = 0.25) => { const st = spiel(0, 1, mehr), o = st.obs.find(q => q.t === "schiff-nuss"); lauf(st, 7 - vor, () => { weg(st); Object.assign(st.b, { x: C.W / 2, y: 120, vx: 0, vy: 0 }); }); return { st, o }; };
test("Kokosnuss: Ball prallt höchstens mit 900 px/s ab, Kopf wird geschubst, nicht betäubt, danach ist die Nuss weg; die Schutzblase fängt sie ab", () => {
  { const { st, o } = vorAufschlag(); let getroffen = false; lauf(st, 0.3, () => { if (!getroffen) Object.assign(st.b, { x: o.cx + 6, y: 540, vx: 0, vy: 0 }); const vor = o.z.weg; P.tick(st, NIX); if (o.z.weg !== vor) getroffen = true; if (o.z.weg === o.z.n) return false; return true; }); assert.equal(o.z.weg, o.z.n, "Nuss am Ball zersprungen"); assert.ok(Math.hypot(st.b.vx, st.b.vy) < 960); }
  for (const blase of [0, 5]) {
    const { st, o } = vorAufschlag(), p = st.p[0]; Object.assign(p, { x: o.cx + 12, shieldT: blase }); let vx = 0, kn = 0; lauf(st, 0.3, () => { vx = Math.max(vx, Math.abs(p.vx)); kn = Math.max(kn, p.knock); });
    assert.equal(o.z.weg, o.z.n); assert.ok(!(p.stun > 0)); if (blase) { assert.equal(kn, 0); assert.ok(!(p.shieldT > 0)); } else { assert.ok(vx > 80 && vx < 200, "Schub " + vx); assert.ok(kn > 0 && kn <= 0.2); }
  }
});

test("Rollfass: folgt der Neigung, zwischen Fass und Kopf klemmt der Ball nie", () => {
  const st0 = spiel(2, 1), f = st0.obs[1]; lauf(st0, 5.2, () => { weg(st0); Object.assign(st0.b, { x: C.W / 2, y: 120, vx: 0, vy: 0 }); }); assert.ok(Math.abs(f.z.x - f.cx - f.weg) < 1, "liegt auf der tiefen Seite");
  for (const dir of [-1, 1]) for (let k = 0; k < 14; k++) {
    const st = spiel(2, dir), o = st.obs[1], ort = [0, 0]; let still = 0, laengst = 0; Object.assign(st.b, { x: o.cx + (k - 7) * 14, y: 470, vx: 0, vy: 0 }); st.p[0].x = o.cx - 150; st.p[1].x = o.cx + 150;
    for (let n = 0; n < 60 * 14 && st.ph === "play"; n++) { P.tick(st, [{ r: k % 2 === 0 }, { l: k % 3 !== 0 }]); if (Math.hypot(st.b.x - ort[0], st.b.y - ort[1]) > 40) { ort[0] = st.b.x; ort[1] = st.b.y; still = 0; } else if (Math.hypot(st.b.x - o.z.x, st.b.y - o.y) < o.r + st.b.r + 8 && st.p.some(p => Math.hypot(st.b.x - p.x, st.b.y - p.y) < 100)) laengst = Math.max(laengst, still += S); }
    assert.ok(laengst < 1.2, `Ball lag ${laengst.toFixed(1)} s (Start ${k}, Seite ${dir})`);
  }
});

test("Rollfass: wer dagegen läuft, kommt hinüber", () => {
  for (const i of [0, 1]) { const st = spiel(2, 1), o = st.obs[1], c = [{}, {}]; c[i] = i ? { l: true } : { r: true }; st.p[1 - i].x = i ? 60 : C.W - 60; let da = false; for (let n = 0; n < 60 * 4 && !da; n++) { Object.assign(st.b, { x: C.W / 2, y: 60, vx: 0, vy: 0 }); P.tick(st, c); da = i ? st.p[1].x < o.z.x - 90 : st.p[0].x > o.z.x + 90; } assert.ok(da, "Spieler " + i + " hängt am Fass"); }
});

test("Der Ball bleibt nie liegen: auf Balken, Fass, Latten und in den Ecken rollt er von selbst herunter", () => {
  for (const obs of [0, 1, 2]) for (const field of [1, 0.82, 1.18]) for (let k = 0; k <= 16; k++) for (const vx of [0, 300]) {
    const st = P.newMatch({ chars: ["kalle", "kalle"], arena: "schiff", dur: 300, seed: 5, pus: false, golden: false, rules: { obs, field } }), b = st.b; Object.assign(st, { ph: "play", pt: 0 });
    Object.assign(b, { x: 40 + (C.W - 80) * k / 16, y: 245, vx: k % 2 ? vx : -vx, vy: 0 }); let x = 0, y = 0, still = 0;
    for (let n = 0; n < 60 * 9 && st.ph === "play"; n++) {
      st.p.forEach((p, i) => Object.assign(p, { x: i ? C.W - 60 : 60, y: -600, vy: 0 })); P.tick(st, NIX); st.ev.length = 0;   // niemand hilft nach
      if (Math.hypot(b.x - x, b.y - y) > 40 || b.y + b.r > C.G - 6) { x = b.x; y = b.y; still = 0; } else still += 1 / 60;   // (am Boden kommt jeder an ihn heran)
      assert.ok(still < 1.8, `Layout ${obs + 1}, Feld ${field}: liegt bei ${b.x.toFixed(0)}, ${b.y.toFixed(0)}`);
    }
  }
  C.setFieldW(C.W0);
});

test("Spiegelgleich: dieselbe Lage von rechts ergibt dasselbe Spiel von links (Ball, Köpfe, Nüsse, Fass)", () => {
  const taste = (n, k) => { const x = (n * 7 + k * 13) % 97; return { r: x < 40, l: x >= 55 && x < 80, j: x % 11 === 0, k: x % 17 < 3 }; }, spiegel = c => ({ ...c, l: c.r, r: c.l });
  for (const obs of [0, 1, 2]) for (const k of [0, 1, 2, 3, 4]) {
    const a = spiel(obs, 1), b = spiel(obs, -1), los = [a.rng, b.rng], W = C.W; Object.assign(a.b, { x: W * 0.4 + k * 60, y: 300, vx: 120 * (k - 2), vy: 0 }); Object.assign(b.b, { x: W - a.b.x, y: 300, vx: -a.b.vx, vy: 0 });
    for (let n = 0; n < 60 * 16 && a.ph === "play" && b.ph === "play"; n++) {
      const c = [taste(n >> 3, k), taste((n >> 3) + 31, k)]; P.tick(a, c); P.tick(b, [spiegel(c[1]), spiegel(c[0])]);
      if (a.rng !== los[0] || b.rng !== los[1]) break;
      const ab = Math.max(Math.abs(a.b.x - (W - b.b.x)), Math.abs(a.b.y - b.b.y), Math.abs(a.p[0].x - (W - b.p[1].x)), Math.abs(a.p[1].x - (W - b.p[0].x))); assert.ok(ab < 1, `Layout ${obs + 1}, Lage ${k}: ${ab.toFixed(2)} px nach ${(n / 60).toFixed(1)} s`);
    }
  }
});

test("Rollback: zufällige Spiele mit später Eingabe über mehrere Neigungen und Salven bleiben gleich", () => {
  for (const obs of [0, 1, 2]) for (const seed of [11, 512, 90210]) { const r = rolle({ chars: ["nala", "tank"], arena: "schiff", rules: { obs } }, 1500, seed); assert.ok(r.rollbacks > 30); assert.equal(r.a, r.soll); assert.equal(r.b, r.soll); }
});

test("Supers fliegen unbehelligt durch Nüsse und Fass und über das geneigte Deck", () => {
  for (const kind of C.CHARS.map(c => c.super || c.id)) for (const obs of [0, 2]) {
    const [a, frei] = [obs, "off"].map(o => { const st = spiel(o, 1); st.p[0].x = 60; st.p[1].x = C.W - 60; st.p[0].meter = 0; lauf(st, obs ? 3.5 : 6.6, q => { Object.assign(q.b, { x: C.W / 2, y: 120, vx: 0, vy: 0 }); }); Object.assign(st.b, { x: C.W * 0.4, y: 560, vx: 0, vy: 0 }); st.p[0].x = C.W * 0.4 - 80; st.rng = 77; st.obs.forEach(q => { if (q.t === "schiff-nuss") q.z.weg = -1; }); fireSuper(st, st.p[0], kind); return st; });
    for (let n = 0; n < 200 && a.b.fx && frei.b.fx && a.ph === "play" && frei.ph === "play"; n++) { P.tick(a, NIX); P.tick(frei, NIX); if (!a.b.fx || !frei.b.fx) break; assert.ok(Math.abs(a.b.x - frei.b.x) < 0.01 && Math.abs(a.b.y - frei.b.y) < 0.01, `${kind}, Layout ${obs + 1}, Takt ${n}`); }
  }
});

test("Computer: sieht die Neigung voraus und weicht einer fallenden Nuss aus", () => {
  const st = spiel(0, 1); weg(st); lauf(st, 2.3); Object.assign(st.b, { x: C.W / 2, y: C.G - st.b.r, vx: 0, vy: 0 }); const vor = RB.hashState(st), bahn = ballPath(ballEnv(st), { ...st.b }, 3); assert.equal(RB.hashState(st), vor);
  const ende = bahn.at ? bahn.at(-1) : null; if (ende && ende.x !== undefined) assert.ok(ende.x > C.W / 2 + 60, "Ball rollt in der Vorausschau bergab");
  for (const s of [-1, 1]) { const { st: q, o } = vorAufschlag({}, 0.4), p = q.p[0]; p.x = o.cx + s * 20; const r = eigenBot(q, p, o.cx + s * 20); assert.ok((r.x - o.cx) * s > 60, "geht zur Seite"); }
  assert.ok(J(st));
});

test("bild.js zeichnet die Flugbahn der Nuss wie die Mechanik, auf jeder Feldbreite", async () => {
  const lies = f => readFileSync(new URL(f, import.meta.url), "utf8"), a = lies("mechanik.js"), b = lies("bild.js"), fn = (s, r) => { const q = r.exec(s); assert.ok(q, String(r)); return q[0]; };
  const aus = async (js, name) => (await import("data:text/javascript," + encodeURIComponent(`import { G, W, W0, fw } from "${new URL("../../../content/config.js", import.meta.url).href}";\n${js}\nexport default ${name};`))).default;
  const ort = await aus(fn(a, /function nussOrt\([\s\S]*?\n}\n/), "nussOrt"), gezeichnet = f => aus(`/* Feld ${f} */ const M = W / 2;` + fn(b, /const X = .*/) + fn(b, /const MUEND = [^;]*;/) + fn(b, /function bahn\(.*/), "bahn");
  for (const field of [1, 0.82, 1.18]) for (const obs of [0, 1, 2]) for (const o of spiel(obs, 0, { rules: { obs, field } }).obs.filter(q => q.t === "schiff-nuss")) {
    const bahn = await gezeichnet(field); for (let v = 0; v <= o.flug; v += 0.25) { const [p, q] = [ort(o, v), bahn(o, v)]; assert.ok(Math.abs(p.x - q.x) < 1 && Math.abs(p.y - q.y) < 1, `Feld ${field}, Layout ${obs + 1}, nach ${v} s: ${p.x} ${p.y}, gezeichnet ${q.x} ${q.y}`); }
  }
  spiel(0);   // Feldbreite zurück
});
