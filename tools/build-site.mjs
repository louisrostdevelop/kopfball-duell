// Baut die Webseite nach _site/ (GitHub Pages, .github/workflows/pages.yml): npm run build:site
// Welche Dateien dazugehören, steht in tools/files.mjs. --test: Testfassung mit allen Inhalten, auch denen auf Vorrat
// (js/content/bestand.js), ohne Server; nicht für headstars.app.
import { cpSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, ausgeliefert, siteFiles } from "./files.mjs";

const OUT = join(ROOT, "_site");
rmSync(OUT, { recursive: true, force: true });
const test = process.argv.includes("--test"), files = siteFiles(test);
for (const f of files) cpSync(join(ROOT, f), join(OUT, f));
for (const [f, text] of Object.entries(await ausgeliefert(test))) writeFileSync(join(OUT, f), text);
writeFileSync(join(OUT, ".nojekyll"), "");   // GitHub Pages: Dateien ohne Jekyll ausliefern
console.log(`_site${test ? " (Testfassung)" : ""}: ${files.length} Dateien`);
