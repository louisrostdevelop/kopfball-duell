// Misst jeden Ton am Ausgang des echten Mischpults (webaudio.js), offline gerendert: Aufnahmen je Variante, erzeugte Töne
// und typische Überlagerungen. Nach jeder Pegeländerung laufen lassen, die Leiter steht in LADDER.
//   node tools/sound-lab/measure.mjs [--json datei] [--wav ordner] [Name ...]
// Laut = lautestes 200-ms-Fenster (Trägheit des Gehörs) nach K-Bewertung, M = lautestes 400-ms-Fenster (LUFS momentan),
// Spitze = höchster Abtastwert. Alles in dB unter Vollausschlag.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { serve } from "../serve.mjs";

const manifest = JSON.parse(readFileSync(new URL("../../audio/sfx/sounds.json", import.meta.url), "utf8"));
/** Lautstärke-Leiter: Zielwert für "Laut" je Stufe; ein Ton darf TOL abweichen */
export const LADDER = { tap: -31, step: -30, reward: -26, ball: -25, power: -25, game: -22, strong: -19.5, goal: -17.5 }, TOL = 1.5;
// [Name, Stufe, Stärke wie im Spiel, Abweichung vom Zielwert der Stufe]
const SOUNDS = [
  ["click", "tap"], ["tick", "tap"], ["chest-shake", "tap"], ["chest-item", "tap"], ["emote", "tap", undefined, 2], ["coin", "tap", undefined, 3], ["shards", "tap", undefined, 3],
  ["levelup", "reward"], ["found", "reward"], ["chest-open", "reward"], ["chest-selten", "reward"], ["chest-episch", "reward", undefined, 1], ["chest-legend", "reward", undefined, 2.5], ["chest-head", "reward", undefined, 3],
  ["jump", "step", undefined, -1], ["land", "step", undefined, -1], ["swing", "step", undefined, -1], ["pop", "step"], ["slide", "step", undefined, 1], ["bomb", "step", undefined, 1],
  ["bounce", "step", 400], ["bounce", "step", 1000, 4], ["chip", "ball", 1, -1], ["kick", "ball", 1], ["kick", "ball", 1.5, 1.5], ["hammer", "ball", 1.7, 4], ["head", "ball", 1], ["wallhit", "ball", undefined, -1],
  ["bumper", "ball", 0.8], ["grind", "ball", 1, -3], ["bump", "ball", 1], ["bump", "ball", 1.6, 1], ["stomp", "ball"], ["squash", "ball", 0.8, 1], ["pound", "ball", 0.6, 1],
  ["puSpawn", "power", undefined, -4], ["pu", "power"], ["pu-atk", "power"], ["pu-def", "power"], ["pu-mov", "power"], ["pu-chaos", "power"], ["pu-gold", "power"], ["puPop", "power", undefined, -2], ["puBoing", "power"], ["puPuff", "power"], ["piep", "power", undefined, -3], ["puWing", "power", undefined, -2], ["crack", "power"], ["shatter", "power", undefined, 1], ["portal", "power"], ["magnet", "power", undefined, -1], ["puFloat", "power", undefined, -2], ["puWind", "power", undefined, -2], ["puTime", "power", undefined, -2],
  ["full", "power"], ["arm", "power"], ["launch", "power"], ["zap", "power"], ["freeze", "power"], ["burn", "power"], ["geyser", "power", undefined, 1], ["noclip", "power", undefined, -1],
  ["count", "game", undefined, -3], ["go", "game"], ["whistle1", "game"], ["whistle", "game", undefined, 1], ["win", "game", undefined, 1], ["lose", "game"], ["ohh", "game", undefined, -1],
  ["post", "strong"], ["super", "strong"], ["quake", "strong"], ["goal", "goal", 0.6], ["goal", "goal", 1, 1],
  ...["67", "crash", "peak", "brainrot", "dank", "ko", "aura", "glitch", "drache", "achterbahn", "tresor", "ente", "katze", "netz", "choreo", "welle", "denkmal", "ufo", "m-kalle"].map(x => ["gfx-" + x, "strong", undefined, -0.5]),
];
const at = 1.5, off = v => (v === undefined ? [] : [v]);
const jobs = [];
for (const [name, tier, v, plus = 0] of SOUNDS) {
  const goal = LADDER[tier] + plus, id = name + (v === undefined ? "" : "@" + v), base = name === "goal" ? "roar" : name === "whistle" ? null : name;
  for (const file of (base && manifest[base]) || [null]) jobs.push({ id: file && (manifest[base].length > 1 || name === "goal") ? `${id} ${file}` : id, name, file, tier, goal, pick: file ? { [base]: [file] } : {}, script: [[at, "sfx", [name, ...off(v)]]] });
  if (manifest[name]) jobs.push({ id: id + " erzeugt", name, tier, goal, pick: {}, script: [[0, "useFiles", [false]], [at, "sfx", [name, ...off(v)]]] });   // Ersatz, falls die Aufnahme nicht lädt
}
const M = (id, goal, script, o = {}) => jobs.push({ id, name: id, tier: "Mischung", goal, pick: {}, script, ...o });
M("Menü-Musik", -29, [[0.05, "music", [true, "menu"]]], { secs: 14 });
M("Publikum im Spiel", -36, [[0, "crowd", [0.3]]], { secs: 6, from: 3 });
for (const f of manifest.replay) M(`Wiederholung ${f}`, -21.5, [[at, "replayMusic", ["key"]]], { pick: { replay: [f] }, file: f, secs: 8 });
const field = [0, "crowd", [0.3]];
M("Szene Lattenschuss", -19.5, [field, [1.9, "sfx", ["kick", 1.5]], [2.3, "sfx", ["post"]], [2.3, "sfx", ["ohh"]]], { secs: 6 });
M("Szene Latte nur Folge", -19.5, [field, [2.3, "sfx", ["post"]], [2.3, "sfx", ["ohh"]]], { secs: 6 });
for (const [n, v, gfx] of [["Szene Tor", 0.6], ["Szene großes Tor", 1], ["Szene Tor mit Torexplosion", 0.6, "gfx-crash"]]) {
  M(n, v === 1 ? -16 : gfx ? -16 : -17.5, [field, [1.6, "sfx", ["kick", 1.5]], ...(gfx ? [[2, "sfx", [gfx]]] : []), [2, "sfx", ["goal", v]], [2.4, "sfx", ["emote"]], [2.8, "replayMusic", ["key"]], [5.2, "replayMusic", [null]]], { secs: 9 });
}
M("Szene Ballwechsel", -24, [field, ...[[1, "kick", 1], [1.4, "bounce", 700], [1.8, "head", 1], [2.1, "jump"], [2.4, "kick", 1.2], [2.5, "land"], [2.8, "wallhit"], [3.1, "bounce", 500], [3.4, "swing"], [3.6, "head", 1]].map(([s, k, v]) => [s, "sfx", [k, ...off(v)]])], { secs: 5 });
M("Szene Super", -18.5, [field, [1.5, "sfx", ["arm"]], [2, "sfx", ["super"]], [2.05, "sfx", ["kick", 1.6]], [2.6, "sfx", ["quake"]]], { secs: 5 });

/** Läuft im Browser: ein frisches Mischpult an einem Offline-Kontext, script = [[Zeit, Funktion, Werte], ...] */
async function render({ pick, script, secs = 4.5, from = 0, wav, vol }) {
  let seed = 7; Math.random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const SR = 48000, ctx = new OfflineAudioContext(2, SR * secs, SR), resume = ctx.resume.bind(ctx);
  Object.defineProperty(ctx, "state", { get: () => "running" });
  window.AudioContext = function () { return ctx; };
  let busy = 0; const dec = ctx.decodeAudioData.bind(ctx);
  ctx.decodeAudioData = (b, ok, no) => { busy++; return dec(b, x => { ok(x); busy--; }, e => { no(e); busy--; }); };
  const fetch0 = window.__fetch ??= window.fetch.bind(window);
  window.fetch = async u => { const p = fetch0("/" + String(u).replace(/^\//, "")); return /sounds\.json$/.test(u) ? { json: async () => ({ ...(await (await p).json()), ...pick }) } : p; };
  let tick = null; const si = window.__si ??= window.setInterval; window.setInterval = f => { tick = f; return 1; };
  const A = await import(`/js/adapters/audio/webaudio.js?n=${window.__n = (window.__n || 0) + 1}`);
  if (vol) A.setVolumes(vol);
  A.unlock(); A.prepareMatch();
  for (let calm = 0; calm < 6;) { await new Promise(r => { setTimeout(r, 20); }); calm = busy || A.state().stingFiles < 1 ? 0 : calm + 1; }
  const key = {}, call = ([, f, a]) => A[f](...a.map(x => (x === "key" ? key : x)));
  script.filter(s => s[0] <= 0.05).forEach(call);
  const times = new Set(script.map(s => s[0]).filter(x => x > 0.05));
  if (tick) for (let x = 0.05; x < secs - 0.1; x += 0.05) times.add(+x.toFixed(2));
  for (const x of times) ctx.suspend(x).then(() => { script.filter(s => s[0] === x).forEach(call); if (tick) tick(); resume(); });
  const buf = await ctx.startRendering(); window.setInterval = si;
  // K-Bewertung (ITU-R BS.1770, Beiwerte für 48 kHz)
  const biquad = (d, [b0, b1, b2, a1, a2]) => { const o = new Float64Array(d.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < d.length; i++) { const x = d[i], y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; o[i] = y; } return o; };
  const ch = [0, 1].map(c => buf.getChannelData(c).slice(from * SR));
  const K = ch.map(d => biquad(biquad(d, [1.53512485958697, -2.69169618940638, 1.19839281085285, -1.69065929318241, 0.73248077421585]), [1, -2, 1, -1.99004745483398, 0.99007225036621]));
  const sum = new Float64Array(K[0].length + 1); for (let i = 0; i < K[0].length; i++) sum[i + 1] = sum[i] + K[0][i] ** 2 + K[1][i] ** 2;
  const loud = ms => { const w = SR * ms / 1000; let m = 0; for (let i = 0; i + w < sum.length; i += 240) m = Math.max(m, (sum[i + w] - sum[i]) / w); return -0.691 + 10 * Math.log10(m + 1e-12); };
  let peak = 0; for (const d of ch) for (const x of d) peak = Math.max(peak, Math.abs(x));
  const out = { loud: loud(200), m: loud(400), peak: 20 * Math.log10(peak + 1e-9) };
  if (wav) { // 16 bit, beide Kanäle
    const n = ch[0].length, v = new DataView(new ArrayBuffer(44 + n * 4)), s = (o, x) => [...x].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    s(0, "RIFF"); v.setUint32(4, 36 + n * 4, true); s(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true); v.setUint32(24, SR, true); v.setUint32(28, SR * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true); s(36, "data"); v.setUint32(40, n * 4, true);
    for (let i = 0; i < n; i++) for (const c of [0, 1]) v.setInt16(44 + i * 4 + c * 2, Math.max(-1, Math.min(1, ch[c][i])) * 32767, true);
    const u = new Uint8Array(v.buffer); let b = ""; for (let i = 0; i < u.length; i += 32768) b += String.fromCharCode(...u.subarray(i, i + 32768)); out.wav = btoa(b);
  }
  return out;
}

const args = process.argv.slice(2), opt = n => { const i = args.indexOf(n); return i < 0 ? null : args.splice(i, 2)[1]; };
const json = opt("--json"), wav = opt("--wav");
if (wav) mkdirSync(wav, { recursive: true });
const { chromium } = await import("playwright"), { server, url } = await serve(0), browser = await chromium.launch(), page = await browser.newPage();
await page.route("**/leer.html", r => r.fulfill({ contentType: "text/html", body: "<!doctype html>" }));
await page.goto(url + "/leer.html");
const rows = [];
for (const j of jobs.filter(x => !args.length || args.some(a => x.id.startsWith(a)))) {
  const r = await page.evaluate(render, { ...j, wav: !!wav });
  if (wav) writeFileSync(`${wav}/${j.id.replace(/[^\wäöüß.@-]+/gi, "_")}.wav`, Buffer.from(r.wav, "base64"));
  const d = r.loud - j.goal, n = x => x.toFixed(1).padStart(6);
  rows.push({ id: j.id, name: j.name, file: j.file || null, tier: j.tier, goal: j.goal, ...Object.fromEntries(["loud", "m", "peak"].map(k => [k, +r[k].toFixed(1)])) });
  console.log(`${j.id.padEnd(30)} ${j.tier.padEnd(8)} Ziel ${n(j.goal)}  Laut ${n(r.loud)}  M ${n(r.m)}  Spitze ${n(r.peak)}${Math.abs(d) > TOL ? `  ${d > 0 ? "zu laut +" : "zu leise "}${d.toFixed(1)}` : ""}`);
}
if (json) writeFileSync(json, JSON.stringify(rows, null, 1));
await browser.close(); server.close();
