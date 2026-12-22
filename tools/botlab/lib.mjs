// Messskripte für den Bot (kein Test): node tools/botlab/<skript>.mjs. HS_ROOT = gemessener Stand (sonst dieses Repo),
// HS_OLD = Vergleichsstand für duel.mjs (Kopie des alten js/). games.mjs schreibt out-<auftrag>.json ins aktuelle Verzeichnis
import { pathToFileURL } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
export const ROOT = process.env.HS_ROOT ? pathToFileURL(process.env.HS_ROOT).href : new URL("../..", import.meta.url).href.replace(/\/$/, "");
export const P = await import(ROOT + "/js/core/physics.js");
export const C = await import(ROOT + "/js/content/config.js");
export const L = await import(ROOT + "/js/content/layouts.js");
export const M = await import(ROOT + "/js/core/sim/match.js");
export const PUm = await import(ROOT + "/js/core/sim/powerups.js");
export const DT = C.STEP;
export const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export const pick = (R, a) => a[Math.floor(R() * a.length)];
// Steuerungen: (i, R) => st => Eingabe (je Physikschritt)
export const CTL = {
  idle: () => () => ({}),
  // hält zufällige Tasten zufällig lange
  rand: (i, R) => { const c = {}, t = {}; return () => { for (const k of ["l", "r", "j", "d", "k", "s"]) { t[k] = (t[k] || 0) - DT; if (t[k] <= 0) { c[k] = R() < (k === "d" || k === "s" ? 0.25 : 0.45); t[k] = 0.03 + R() * 0.6; } } return { ...c }; }; },
  // läuft zum Ball, springt und schießt, wenn er nah ist, mit Streuung (Mensch, mittel)
  chase: (i, R) => { let jt = 0, kt = 0, off = 60, ot = 0, dt = 0; return st => { const p = st.p[i], b = st.b, d = p.dir, c = {}; ot -= DT; if (ot <= 0) { ot = 0.4; off = 40 + R() * 50; } const tx = b.x - d * off; if (tx > p.x + 12) c.r = true; else if (tx < p.x - 12) c.l = true; jt -= DT; kt -= DT; dt -= DT; const dx = (b.x - p.x) * d, di = Math.hypot(b.x - p.x, b.y - p.y); if (jt < -0.3 && b.y < p.y - 60 && Math.abs(b.x - p.x) < 150 && R() < 0.06) jt = 0.2 + R() * 0.2; if (jt > 0) c.j = true; if (kt < -0.15 && dx > 0 && di < 150 && R() < 0.1) kt = 0.08; if (kt > 0) c.k = true; if (dt <= 0 && R() < 0.002) { dt = 0.5; c.d = true; } if (p.full && di < 160 && R() < 0.02) c.s = true; return c; }; },
  // drückt immer nach vorn und hält Sprung/Schuss
  push: (i) => { let n = 0; return st => { n++; const d = st.p[i].dir; return { l: d < 0, r: d > 0, k: n % 24 < 10, j: n % 200 < 20 }; }; },
};
export function pool(file, jobs, workers = 8, data = {}) {
  return new Promise((res, rej) => {
    const out = []; let next = 0, done = 0;
    for (let w = 0; w < Math.min(workers, jobs.length); w++) {
      const wk = new Worker(file, { workerData: data });
      const feed = () => { if (next < jobs.length) { const n = next++; wk.postMessage({ n, job: jobs[n] }); } else wk.terminate(); };
      wk.on("message", m => { out[m.n] = m.r; done++; if (done === jobs.length) res(out); feed(); });
      wk.on("error", rej); feed();
    }
  });
}
export function serve(fn) { parentPort.on("message", ({ n, job }) => parentPort.postMessage({ n, r: fn(job) })); }
export { isMainThread, workerData };
// Wilson-Intervall 95 %
export const wil = (k, n) => { if (!n) return [0, 1]; const z = 1.96, p = k / n, d = 1 + z * z / n, m = (p + z * z / 2 / n) / d, h = z * Math.sqrt(p * (1 - p) / n + z * z / 4 / n / n) / d; return [m - h, m + h]; };
export const pct = x => (100 * x).toFixed(1) + " %";
