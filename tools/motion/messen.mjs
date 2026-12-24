// Bewegung messen: spielt Szenen im echten Spiel mit angehaltener Uhr Bild für Bild ab und zählt die Blitze (blitz.mjs).
//   node tools/motion/messen.mjs                 alles, normal und mit weniger Bewegung
//   node tools/motion/messen.mjs tor super:ice   nur Szenen, deren Name so beginnt
//   node tools/motion/messen.mjs --json datei    Werte zusätzlich als Datei
// Spalten: Blitze je Sekunde (Grenze 3), flimmernde Fläche, größter Sprung von Bild zu Bild (Anteil der Fläche), Bewegung
// (mittlere Änderung der Helligkeit je Sekunde). Was genau gezählt wird, steht in blitz.mjs.
import { writeFileSync } from "node:fs";
import { start } from "../../tests/e2e/lib.mjs";
import { HZ } from "./blitz.mjs";
import { alleSzenen, messe, oeffne } from "./szenen.mjs";

const args = process.argv.slice(2), j = args.indexOf("--json"), datei = j >= 0 ? args.splice(j, 2)[1] : null;
const env = await start(), out = {};
const liste = (await alleSzenen(env)).filter(n => !args.length || args.some(a => n.startsWith(a)));
const auftrag = liste.flatMap(n => [[n, false], [n, true]]);
await Promise.all(Array.from({ length: 4 }, async () => {
  const seiten = [await oeffne(env, false), await oeffne(env, true)];
  for (let a; (a = auftrag.shift());) (out[a[0]] ||= {})[a[1] ? "weniger" : "normal"] = await messe(seiten[+a[1]], a[0]);
}));
await env.close();
const z = r => `${String(r.blitze).padStart(2)}/s ${(r.flimmern * 100).toFixed(1).padStart(5)} % ${(r.sprung * 100).toFixed(0).padStart(4)} % ${r.bewegung.toFixed(2).padStart(6)}`;
console.log("Szene".padEnd(24) + "normal".padEnd(30) + "weniger Bewegung");
for (const n of liste) console.log(n.padEnd(24) + z(out[n].normal).padEnd(30) + z(out[n].weniger) + (Object.values(out[n]).some(r => r.blitze > HZ) ? "   ÜBER DER GRENZE" : ""));
if (datei) writeFileSync(datei, JSON.stringify(out, null, 1));
