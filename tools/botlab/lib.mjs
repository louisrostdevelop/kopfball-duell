// Gemeinsames der Messskripte für den Bot (kein Test, Aufruf im Kopf jedes Skripts): Spielmodule laden, Prozesse, Statistik.
// HS_ROOT=/pfad/zum/checkout misst einen anderen Stand als dieses Repo.
//   duel.mjs      zwei Bot-Stufen oder Spielweisen gegeneinander, auch gegen einen alten Stand
//   games.mjs     Siegquote je Kopf; Karriere, Cup und Endlos
//   supers.mjs    wie oft jede Stufe jeden Super hält
//   reaktion.mjs  Antwort auf Nahschüsse
//   idle.mjs      Gegner tut nichts: Tore und wie lange der Ball liegen bleibt, je Arena und Layout
//   spieler.mjs   einfache Spielweisen als Gegner (Anfänger, Camper, Tricks)
import { pathToFileURL } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
export const ROOT = process.env.HS_ROOT ? pathToFileURL(process.env.HS_ROOT).href : new URL("../..", import.meta.url).href.replace(/\/$/, "");
export const P = await import(ROOT + "/js/core/physics.js");
export const C = await import(ROOT + "/js/content/config.js");
export const DT = C.STEP;
export const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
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
/** Aufruf zerlegen: { pos: [ohne --], opt: { name: wert } } */
export const options = () => { const a = process.argv.slice(2); return { pos: a.filter(x => !x.startsWith("--")), opt: Object.fromEntries(a.filter(x => x.startsWith("--")).map(x => { const i = x.indexOf("="); return i < 0 ? [x.slice(2), "1"] : [x.slice(2, i), x.slice(i + 1)]; })) }; };
