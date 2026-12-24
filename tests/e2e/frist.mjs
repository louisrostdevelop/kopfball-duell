// Zeitgrenze je Test (tools/e2e.mjs lädt sie vor jeder Datei): Ein Hänger erscheint als roter Test mit seinem Namen, statt den ganzen
// Teil ins Zeitlimit laufen zu lassen. 6 min, der längste Test (alle Torexplosionen) braucht auf GitHub bis 200 s; gedrosselt entsprechend mehr.
// (--test-timeout von Node gälte für die ganze Datei.) Teil-Tests erben die Grenze; ein Test mit längerem eigenem timeout behält seines.
import { createRequire, syncBuiltinESMExports } from "node:module";

const FRIST = (Number(process.env.KD_E2E_FRIST) || 360000) * Math.max(1, Number(process.env.KD_E2E_DROSSEL) || 1);
const runner = createRequire(import.meta.url)("node:test"), echt = runner.test;
const mit = (name, o, fn) => (typeof o === "function" ? echt(name, { timeout: FRIST }, o) : echt(name, { ...o, timeout: Math.max(FRIST, (o && o.timeout) || 0) }, fn));
runner.test = Object.assign(mit, echt);
syncBuiltinESMExports();
