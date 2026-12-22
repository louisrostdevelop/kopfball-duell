// Emote-Leiste im echten Browser: Tab, Ziffern, Maus, Finger, rechter Stick und alle Fälle, in denen sie zugeht
import { test, before, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import { start, openPage, quickMatch, logEvents, takeEvents, center, VIEW, closeAll } from "./lib.mjs";

let env;
before(async () => { env = await start(); });
afterEach(t => closeAll(env, t));
after(async () => { await env.close(); });

const PAD = `window.__pad = null; navigator.getGamepads = () => [window.__pad];`;
const stick = (page, x, y) => page.evaluate(([a, b]) => { window.__pad = { connected: true, mapping: "standard", axes: [0, 0, a, b], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; }, [x, y]);
const isOpen = page => page.evaluate(() => document.querySelector("#emoteBar").classList.contains("open"));
const screen = page => page.evaluate(() => window.__kd.screen);
const sent = (page, wait = 120) => takeEvents(page, /^emote0$/, wait).then(l => l.length);
const emo = page => page.evaluate(() => window.__kd.st.p[0].emo);
const unlock = page => page.evaluate(() => { window.__kd.emoT = 0; });
const me = page => page.evaluate(() => { const p = window.__kd.st.p[0]; return { x: p.x, vx: p.vx }; });
/** Spiel gegen den Computer; hold: Ball und Gegner weit weg, damit kein Tor fällt */
async function play(view = VIEW.desktop, opts = {}, hold = true) {
  const o = await openPage(env, view, opts);
  await quickMatch(o.page); await o.page.waitForFunction(() => window.__kd.st.ph === "play"); await logEvents(o.page);
  if (hold) await o.page.evaluate(() => { window.__hold = setInterval(() => { const s = window.__kd.st; Object.assign(s.b, { x: 1300, y: 150, vx: 0, vy: 0 }); s.p[1].x = 1400; }, 8); });
  return o;
}

test("Tab, Ziffer, Tab-Tab, Frist und Sperre", async () => {
  const { page, errors } = await play(), K = page.keyboard;
  await K.press("Tab"); assert.equal(await isOpen(page), true);
  await K.press("Tab"); assert.equal(await isOpen(page), true, "noch kein letztes Emote: nichts"); assert.equal(await sent(page), 0);
  await K.press("Digit2"); assert.equal(await isOpen(page), false); assert.equal(await sent(page), 1); assert.equal(await emo(page), "🔥");
  // Sperre: sichtbar, läuft weich ab, nichts wird vorgemerkt
  await K.press("Tab"); await K.press("Digit1");
  assert.equal(await isOpen(page), true, "gesperrt: bleibt offen");
  const bar = () => page.evaluate(() => { const b = document.querySelector("#emoteBar"), w = b.querySelector(".lockbar i").getBoundingClientRect().width; return { w, locked: b.classList.contains("locked"), last: [...b.querySelectorAll(".last")].map(x => x.getAttribute("aria-label")), dis: b.querySelector("button").getAttribute("aria-disabled") }; });
  const a = await bar(); await page.waitForTimeout(150); const b = await bar();
  assert.ok(a.locked && a.w > b.w && b.w > 0, `Restzeit ${a.w} → ${b.w}`); assert.equal(a.dis, "true"); assert.deepEqual(a.last, ["🔥, Taste 2"]);
  await K.press("Tab"); assert.equal(await sent(page), 0, "Tab-Tab in der Sperre");
  await page.waitForTimeout(2500); assert.equal(await isOpen(page), false, "nach 2,5 s zu"); await page.waitForTimeout(700); assert.equal(await sent(page), 0, "nichts vorgemerkt");
  await K.press("Tab"); await K.press("Tab"); assert.equal(await sent(page), 1, "Tab-Tab = letztes"); assert.equal(await emo(page), "🔥"); assert.equal(await isOpen(page), false);
  await unlock(page); await K.press("Digit4"); assert.equal(await sent(page), 1, "Ziffer ohne Tab"); assert.equal(await emo(page), "😎");
  await unlock(page); await K.press("Tab"); await page.waitForTimeout(200); await page.click("#emoteBar button:nth-child(3)");
  assert.equal(await sent(page), 1, "Maus sendet genau einmal"); assert.equal(await emo(page), "😤"); assert.equal(await isOpen(page), false);
  // ohne Pause dazwischen: beides im selben Bild
  await unlock(page);
  await page.evaluate(() => { for (const code of ["Tab", "Digit2"]) window.dispatchEvent(new KeyboardEvent("keydown", { code, bubbles: true })); });
  assert.equal(await sent(page), 1, "Tab und 2 im selben Bild");
  assert.deepEqual(errors, []);
});

test("Laufen, Schuss und Super laufen beim Öffnen und Schließen weiter; Umschalt+Tab ja, Strg/Alt/Meta+Tab nein", async () => {
  const { page, errors } = await play(), K = page.keyboard;
  await page.evaluate(() => { window.__kd.st.p[0].x = 200; });
  await K.down("KeyD"); await K.down("Space"); await page.waitForTimeout(150);
  const down = () => page.evaluate(async () => { const i = await import("/js/adapters/input/dom-input.js"); return i.keyDown("KeyD") && i.keyDown("Space"); });
  const x0 = (await me(page)).x;
  await K.press("Tab"); await page.waitForTimeout(100); assert.ok((await me(page)).vx > 100, "läuft bei offener Leiste"); assert.equal(await down(), true);
  await K.press("Digit1"); await page.waitForTimeout(100); assert.ok((await me(page)).vx > 100, "läuft nach dem Schließen"); assert.equal(await down(), true);
  assert.ok((await me(page)).x > x0 + 30);
  await K.up("Space"); await K.up("KeyD"); assert.equal((await takeEvents(page, /^swing0$/, 300)).length, 1, "genau ein Schuss");
  await K.down("ShiftLeft"); await K.press("Tab"); assert.equal(await isOpen(page), true, "Umschalt+Tab"); await K.up("ShiftLeft"); await K.press("Escape");
  for (const [k, flag] of [["Control", "ctrlKey"], ["Alt", "altKey"], ["Meta", "metaKey"]]) {
    const free = await page.evaluate(f => { const e = new KeyboardEvent("keydown", { code: "Tab", key: "Tab", [f]: true, bubbles: true, cancelable: true }); document.body.dispatchEvent(e); return !e.defaultPrevented; }, flag);
    assert.ok(free, k + "+Tab bleibt beim System"); assert.equal(await isOpen(page), false, k + "+Tab");
  }
  await K.down("Alt"); await K.press("Tab"); await K.up("Alt"); assert.equal(await isOpen(page), false);
  assert.deepEqual(errors, []);
});

test("Fokus: im Spiel wählt Tab keinen Knopf, in Pause und Menü schon; Escape schließt erst die Leiste", async () => {
  const { page, errors } = await play(), K = page.keyboard;
  const focus = () => page.evaluate(() => document.activeElement.id || document.activeElement.tagName);
  for (let i = 0; i < 5; i++) await K.press("Tab");
  assert.equal(await focus(), "BODY"); await K.press("Escape"); assert.equal(await isOpen(page), false); assert.equal(await screen(page), null, "erstes Escape: nur die Leiste");
  await K.press("Enter", { delay: 60 }); assert.equal(await screen(page), null); assert.deepEqual(await takeEvents(page, /^(swing|emote)0$/, 300), ["swing0"], "Enter schießt nur");
  await K.press("Tab"); await K.press("KeyP"); assert.equal(await screen(page), "pause"); assert.equal(await isOpen(page), false, "Pause schließt");
  await K.press("Tab"); assert.equal(await focus(), "btnResume"); await K.press("Tab"); assert.equal(await focus(), "btnPauseSound"); assert.equal(await isOpen(page), false);
  await K.press("Digit1"); await K.press("Escape"); assert.equal(await sent(page), 0, "Ziffer in der Pause");
  // Dialog über dem Spiel: Tab bleibt Fokuswechsel
  await K.press("Tab"); await page.evaluate(async () => (await import("/js/ui/dom.js")).modal({ title: "x", body: "" })); await page.waitForTimeout(80);
  assert.equal(await isOpen(page), false, "Dialog schließt"); await K.press("Tab"); assert.equal(await focus(), "modalOk");
  assert.deepEqual(errors, []);
});

test("Tor: Leiste bleibt; Leertaste überspringt nur den Jubel; Hinweis nur beim ersten eigenen Tor", async () => {
  const { page, errors } = await play(VIEW.desktop, {}, false), K = page.keyboard;
  const goal = async () => { await page.evaluate(() => { const s = window.__kd.st; Object.assign(s.p[1], { x: 900 }); Object.assign(s.p[0], { x: 300 }); Object.assign(s.b, { x: 1650, y: 560, vx: 900, vy: 0 }); s.b.last = 0; }); await page.waitForFunction(() => window.__kd.st.ph === "goal"); };
  const tips = () => page.locator("#toasts .toast", { hasText: "Tab: Emote" }).count();
  await K.press("Tab"); await goal(); await page.waitForTimeout(80);
  assert.equal(await isOpen(page), true, "Tor schließt nicht"); assert.equal(await tips(), 1, "Hinweis");
  await page.waitForFunction(() => window.__kd.st.pt < 2.7);
  await K.press("Space"); await page.waitForFunction(() => window.__kd.st.ph !== "goal", null, { timeout: 2000 }); assert.equal(await isOpen(page), true, "nur der Jubel ist weg");
  await K.press("Digit3"); assert.equal(await emo(page), "😤");
  await page.waitForFunction(() => window.__kd.st.ph === "play"); await page.waitForTimeout(3300); await goal(); await page.waitForTimeout(100);
  assert.equal(await tips(), 0, "kein zweites Mal");
  assert.deepEqual(errors, []);
});

test("Spielende, Verbindungswarten und Fokusverlust schließen ohne Senden", async () => {
  const { page, errors } = await play(), K = page.keyboard;
  const closes = async (name, on, off) => {
    await K.press("Tab"); assert.equal(await isOpen(page), true, name);
    await page.evaluate(on); await page.waitForTimeout(60); assert.equal(await isOpen(page), false, name);
    await K.press("Digit1"); assert.equal(await sent(page, 60), 0, name); if (off) await page.evaluate(off);
  };
  await closes("Verbindungswarten", () => { window.__kd.netWait = { seen: performance.now(), until: performance.now() + 9e5 }; }, () => { window.__kd.netWait = null; });
  await page.waitForTimeout(80);
  await K.press("Tab"); await page.evaluate(() => { document.hasFocus = () => true; window.dispatchEvent(new Event("blur")); }); assert.equal(await isOpen(page), false, "Fokusverlust");
  await closes("Spielende", () => { window.__kd.st.ph = "end"; });
  assert.deepEqual(errors, []);
});

test("Handy: nur der erste Finger auf der Leiste zählt, der Lauf-Daumen läuft weiter", async () => {
  const { page, errors } = await play(VIEW.phone, { init: [() => { Element.prototype.requestFullscreen = Element.prototype.webkitRequestFullscreen = undefined; }] });
  const cdp = await page.context().newCDPSession(page), F = (type, pts) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: pts.map(([x, y, id]) => ({ x, y, id })) });
  const z = await page.locator(".stickzone").boundingBox(), sx = z.x + z.width * 0.3, sy = z.y + z.height * 0.6, thumb = [sx + 40, sy, 1];
  await F("touchStart", [[sx, sy, 1]]); await F("touchMove", [thumb]); await page.waitForTimeout(80);
  const [ex, ey] = await center(page, "#btnEmote");
  await F("touchStart", [thumb, [ex, ey, 2]]); await F("touchEnd", [[ex, ey, 2]]); await page.waitForTimeout(200); assert.equal(await isOpen(page), true);
  assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector(".stickhint")).opacity), "0", "Lauf-Hinweis weg, solange sie offen ist");
  const mute = await center(page, "#emoteBar .mute"), one = await center(page, "#emoteBar button:nth-child(1)");
  await F("touchStart", [thumb, [...mute, 2]]); await F("touchStart", [thumb, [...mute, 2], [...one, 3]]); await page.waitForTimeout(60);
  assert.equal(await sent(page), 0, "zweiter Finger zählt nicht"); assert.equal(await isOpen(page), true);
  await F("touchEnd", [[...mute, 2], [...one, 3]]); await page.waitForTimeout(60);
  await F("touchStart", [thumb, [...one, 4]]); await F("touchEnd", [[...one, 4]]);
  assert.equal(await sent(page), 1); assert.equal(await emo(page), "😂"); assert.equal(await isOpen(page), false);
  assert.ok((await me(page)).vx > 100, "läuft weiter");
  assert.equal(await page.evaluate(async () => (await import("/js/app/profile.js")).S.muteOpp), true, "stumm genau einmal umgeschaltet");
  await F("touchEnd", [thumb]);
  // Leiste liegt frei zwischen Daumen und Knöpfen und unter dem Feld
  for (const [width, height] of [[844, 390], [667, 375], [568, 320]]) {
    await page.setViewportSize({ width, height }); await page.waitForTimeout(150);
    const hit = await page.evaluate(async () => {
      const r = s => document.querySelector(s).getBoundingClientRect(), b = document.querySelector("#emoteBar"), v = (await import("/js/ui/render/render.js")).viewInfo();
      const top = innerHeight - b.offsetHeight - 3, left = b.offsetLeft, right = left + b.offsetWidth;
      return { field: top - (v.oy + 640 * v.s), sup: r(".tbtn.sup").left - right, left };
    });
    assert.ok(hit.field >= 0 && hit.sup >= 4 && hit.left > 90, `${width}x${height} ${JSON.stringify(hit)}`);
  }
  assert.deepEqual(errors, []);
});

test("Controller: rechter Stick sendet einmal je Ausschlag; Zuordnung nur beim ersten Mal", async () => {
  const { page, errors } = await play(VIEW.desktop, { init: [PAD] });
  const push = async (x, y) => { await stick(page, 0, 0); await page.waitForTimeout(60); await stick(page, x, y); await page.waitForTimeout(80); };
  await push(0.4, 0); assert.equal(await sent(page), 0, "Totzone");
  await push(1, 0); assert.equal(await sent(page), 1); assert.equal(await emo(page), "🔥");
  assert.equal(await page.evaluate(() => document.querySelector("#emoteBar").className.includes("pad")) && await isOpen(page), true, "Zuordnung");
  await unlock(page); await page.waitForTimeout(150); assert.equal(await sent(page), 0, "gehalten sendet nicht nach");
  await page.keyboard.press("Escape");
  await push(-1, 0); assert.equal(await emo(page), "😎"); assert.equal(await isOpen(page), false, "kein zweites Mal");
  await unlock(page); await push(0, -1); assert.equal(await emo(page), "😂"); await unlock(page); await push(0, 1); assert.equal(await emo(page), "😤");
  assert.deepEqual(errors, []);
});

test("Stumm im Pausenmenü: Gegner stumm, eigene Emotes gehen weiter", async () => {
  const { page, errors } = await play();
  await page.keyboard.press("Escape"); assert.match(await page.textContent("#btnPauseMute"), /Gegner-Emotes: an/);
  await page.click("#btnPauseMute"); assert.match(await page.textContent("#btnPauseMute"), /Gegner-Emotes: aus/);
  assert.equal(await page.getAttribute("#emoteBar .mute", "aria-pressed"), "true", "beide Knöpfe zeigen dasselbe");
  await page.keyboard.press("Escape"); await page.keyboard.press("Digit1"); assert.equal(await sent(page), 1);
  assert.deepEqual(errors, []);
});

test("Zu zweit tut Tab nichts; Training und Aufwärmen wie gegen den Computer", async () => {
  const { page, errors } = await openPage(env, VIEW.desktop);
  const begin = mode => page.evaluate(async m => {
    const g = await import("/js/app/game.js"); g.beginMatch({ mode: m, train: m !== "local", chars: ["kalle", "tank"], arena: "stadion", rules: {}, names: ["a", "b"], labels: [null, null] }); window.__kd.st.ph = "play";
  }, mode);
  await begin("local"); await page.waitForTimeout(80); await page.keyboard.press("Tab"); await page.keyboard.press("Digit1");
  assert.equal(await isOpen(page), false); assert.equal(await page.evaluate(() => document.activeElement.tagName), "BODY", "kein Fokuswechsel"); assert.ok(!(await emo(page)));
  for (const m of ["train", "warm"]) { await begin(m); await page.waitForTimeout(80); await page.keyboard.press("Tab"); await page.keyboard.press("Digit1"); assert.equal(await emo(page), "😂", m); }
  // Gegner gefunden: das Aufwärmen endet, die Leiste geht zu
  await page.keyboard.press("Tab"); assert.equal(await isOpen(page), true);
  await page.evaluate(async () => { (await import("/js/app/warmup.js")).endWarmup(); }); await page.waitForTimeout(80);
  assert.equal(await isOpen(page), false);
  assert.deepEqual(errors, []);
});

test("Desktop: große Kacheln, voll deckend; durchsichtig nur, solange Figur oder Ball darunter ist", async () => {
  const { page, errors } = await play({ viewport: { width: 1280, height: 720 }, locale: "de-DE" });
  const look = () => page.evaluate(() => { const b = document.querySelector("#emoteBar"); return { op: +getComputedStyle(b).opacity, tile: b.firstChild.offsetWidth }; });
  const put = async (who, x) => { await page.evaluate(([w, v]) => { clearInterval(window.__put); window.__put = setInterval(() => { const s = window.__kd.st; if (w === "b") Object.assign(s.b, { x: v, y: 616, vx: 0, vy: 0 }); else s.p[0].x = v; }, 4); }, [who, x]); await page.waitForTimeout(30); };
  await put("p", 300); await page.keyboard.press("Tab"); await page.waitForTimeout(250);
  assert.deepEqual(await look(), { op: 1, tile: 56 });
  await put("p", 880); await page.waitForTimeout(250); assert.equal((await look()).op, 0.35, "Figur darunter");
  await put("p", 300); await page.waitForTimeout(500); assert.equal((await look()).op, 1, "danach wieder voll");
  await page.evaluate(() => clearInterval(window.__hold)); await page.keyboard.press("Escape"); await page.keyboard.press("Tab");
  await put("b", 880); await page.waitForTimeout(250); assert.equal((await look()).op, 0.35, "Ball darunter");
  await page.setViewportSize({ width: 1920, height: 1080 }); await page.waitForTimeout(100); assert.equal((await look()).tile, 84, "wächst mit der Höhe");
  assert.deepEqual(errors, []);
});

test("Bewegung: nur transform und opacity, umkehrbar ohne Sprung; „weniger Bewegung“ blendet nur ein", async () => {
  const { page } = await play({ ...VIEW.desktop, reducedMotion: "no-preference" });
  const run = await page.evaluate(async () => {
    const E = await import("/js/ui/emotes.js"), b = document.querySelector("#emoteBar"), frame = () => new Promise(r => { requestAnimationFrame(r); });
    const n = document.querySelectorAll("#emoteBar *").length, node = b.firstChild, pos = [], props = new Set();
    b.addEventListener("transitionrun", e => { if (e.target === b) props.add(e.propertyName); });
    for (let i = 0; i < 20; i++) {
      if (i % 2) E.hideEmotes(); else E.tabEmotes();
      for (let k = 0; k < 2; k++) { await frame(); const m = new DOMMatrix(getComputedStyle(b).transform); pos.push(m.f); }
    }
    return { same: n === document.querySelectorAll("#emoteBar *").length && node === b.firstChild, props: [...props].sort(), pos };
  });
  assert.ok(run.same, "Elemente bleiben dieselben"); assert.deepEqual(run.props, ["opacity", "transform", "visibility"]);
  assert.ok(run.pos.every(y => y > -4 && y <= 14.01), "bleibt in der Bahn: " + run.pos.map(y => y.toFixed(1)));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.evaluate(async () => { (await import("/js/ui/emotes.js")).hideEmotes(); }); await page.keyboard.press("Tab");
  assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector("#emoteBar")).transform), "none");
});
