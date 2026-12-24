// Neuer Inhalt aus der Vorlage (npm run inhalte -- neu <art> <id>): ein lauffähiges, kleines Beispiel zum Umbauen.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { ARTEN, ORDNER, SPRACHEN } from "./lesen.mjs";

const ROOT = fileURLToPath(new URL("../..", import.meta.url)), VORLAGEN = fileURLToPath(new URL("./vorlagen", import.meta.url));
/** Wort, an dem pruefen.mjs einen nicht ausgefüllten Text erkennt */
export const OFFEN = "VORLAGE";
const KURZ = { arenen: ["name", "desc", ...[0, 1, 2].flatMap(i => [`layout.${i}.name`, `layout.${i}.desc`])], koepfe: ["super.name", "super.desc", "super.treffer"], modi: ["name", "desc"] };

export function neu(art, id) {
  const no = t => { console.error(t); process.exit(1); };
  if (!ARTEN[art]) no(`Art fehlt oder ist unbekannt. Es gibt: ${Object.keys(ARTEN).join(", ")}`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id || "")) no("id fehlt oder hat andere Zeichen als a-z, 0-9 und Bindestrich");
  const ziel = join(ROOT, ORDNER, art, id); if (existsSync(ziel)) no(`Gibt es schon: ${ORDNER}/${art}/${id}`);
  mkdirSync(ziel, { recursive: true });
  for (const f of readdirSync(join(VORLAGEN, art))) writeFileSync(join(ziel, f), readFileSync(join(VORLAGEN, art, f), "utf8").replace(/\bID\b/g, id));
  if ([...ARTEN[art].pflicht, ...ARTEN[art].darf].includes("texte.js")) {
    const feld = k => (/^\w+$/.test(k) ? k : JSON.stringify(k));
    writeFileSync(join(ziel, "texte.js"), "export default {\n" + SPRACHEN.map(l => `  ${l}: {\n` + (KURZ[art] || ["name"]).map(k => `    ${feld(k)}: "${OFFEN} ${k}",\n`).join("") + "  },\n").join("") + "};\n");
  }
  console.log(`${ORDNER}/${art}/${id} angelegt: ${readdirSync(ziel).join(", ")}`);
}
