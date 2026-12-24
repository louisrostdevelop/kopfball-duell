// Browser-Tests starten: Online-Tests nacheinander, alle übrigen gleichzeitig daneben (spart gut die Hälfte der Zeit).
//   node tools/e2e.mjs                  alle
//   node tools/e2e.mjs --changed [ref]  nur die zu geänderten Dateien (gegen ref, Standard origin/main, dazu Ungespeichertes)
//   node tools/e2e.mjs --list ...       nur anzeigen, was liefe
//   node tools/e2e.mjs --serial         alles nacheinander (Fehlersuche)
//   node tools/e2e.mjs online modes     bestimmte Testdateien
//   node tools/e2e.mjs --teil 2/7 ...   nur Teil 2 von 7 der Auswahl, nach Dauer ausgewogen (GitHub: jeder Teil ein Job)
// Jede Datei zeigt ihr Ergebnis, sobald sie fertig ist; ein Abbruch zeigt auch, was gerade lief.
// Gleichzeitige Oberflächen-Tests: KD_E2E_WORKERS (Standard: Kerne - 2, mindestens 1).
import { spawn } from "node:child_process";
import { readdirSync } from "node:fs";
import { cpus } from "node:os";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { NET, dauer, teile, testsFor, changedFiles } from "./test-map.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const ALL = readdirSync(join(ROOT, "tests/e2e")).filter(f => f.endsWith(".test.mjs")).map(f => f.replace(".test.mjs", "")).sort();
const args = process.argv.slice(2);
const flag = f => { const i = args.indexOf(f); if (i < 0) return false; args.splice(i, 1); return true; };
const wert = f => { const i = args.indexOf(f); return i < 0 ? null : args.splice(i, 2)[1] || ""; };
const teil = wert("--teil"), list = flag("--list"), serial = flag("--serial"), changed = flag("--changed");

let tests;
if (changed) {
  const files = changedFiles(ROOT, args[0] && !ALL.includes(args[0]) ? args.shift() : undefined);
  const r = testsFor(files, ALL);
  console.log(`Geändert: ${files.length} Dateien`); r.why.forEach(w => console.log("  " + w));
  tests = r.tests;
} else tests = args.length ? args.filter(a => ALL.includes(a)) : ALL;
const bad = args.filter(a => !ALL.includes(a) && !changed);
if (bad.length) { console.error("Unbekannte Tests: " + bad.join(", ")); process.exit(2); }
if (teil !== null) {
  const [, k, n] = (/^(\d+)\/(\d+)$/.exec(teil) || []).map(Number);
  if (!(k >= 1 && k <= n)) { console.error("--teil braucht z. B. 2/7, nicht: " + teil); process.exit(2); }
  tests = teile(tests, n)[k - 1];
}
console.log(`Browser-Tests: ${tests.length ? tests.join(", ") : "keine"}`);
if (list || !tests.length) process.exit(0);

const file = t => `tests/e2e/${t}.test.mjs`;
const workers = Math.max(1, Number(process.env.KD_E2E_WORKERS) || cpus().length - 2);
const lang = l => [...l].sort((a, b) => dauer(b) - dauer(a));   // Lange zuerst, sonst wartet am Ende alles auf eine
const groups = serial
  ? [{ files: tests, n: 1 }]
  : [{ files: tests.filter(t => NET.includes(t)), n: 1 }, { files: lang(tests.filter(t => !NET.includes(t))), n: workers }];

const t0 = Date.now(), s = t => Math.round((Date.now() - t) / 1000), offen = new Map(), fertig = [];
const zeige = (t, l, wie) => console.log(`\n===== ${t}: ${wie} nach ${s(l.t)} s =====\n${l.out.trimEnd()}`);
// Jede Datei in einem eigenen Prozess (wie node --test selbst); Ausgabe je Datei gesammelt, sonst durcheinander
const run = t => new Promise(res => {
  const p = spawn(process.execPath, ["--import", "./tests/e2e/frist.mjs", "--test", "--test-reporter=spec", file(t)], { cwd: ROOT, env: process.env }), l = { p, t: Date.now(), out: "" };
  offen.set(t, l); p.stdout.on("data", d => { l.out += d; }); p.stderr.on("data", d => { l.out += d; });
  p.on("close", code => {
    offen.delete(t); const zahl = k => +(new RegExp(`^ℹ ${k} (\\d+)`, "m").exec(l.out)?.[1] ?? 0);
    fertig.push({ t, code, s: s(l.t), pass: zahl("pass"), fail: zahl("fail"), tests: zahl("tests") }); zeige(t, l, code ? "FEHLER" : "grün"); res();
  });
});
for (const sig of ["SIGINT", "SIGTERM"]) process.on(sig, () => { for (const [t, l] of offen) { zeige(t, l, "ABGEBROCHEN"); l.p.kill(); } console.log(`\nFEHLER: abgebrochen nach ${s(t0)} s, nicht fertig: ${tests.filter(t => !fertig.some(f => f.t === t)).join(", ")}`); process.exit(1); });

await Promise.all(groups.flatMap(g => { const rest = [...g.files]; return Array.from({ length: g.n }, async () => { while (rest.length) await run(rest.shift()); }); }));
const rot = fertig.filter(f => f.code), summe = k => fertig.reduce((n, f) => n + f[k], 0);
console.log("\n===== Übersicht =====");
for (const f of fertig.sort((a, b) => b.s - a.s)) console.log(`${f.code ? "✖" : "✔"} ${f.t}: ${f.pass} von ${f.tests} grün, ${f.s} s`);
console.log(`\n${rot.length ? `FEHLER in ${rot.map(f => f.t).join(", ")}` : "Alles grün"} nach ${s(t0)} s, ${summe("pass")} von ${summe("tests")} Tests grün`);
process.exit(rot.length ? 1 : 0);
