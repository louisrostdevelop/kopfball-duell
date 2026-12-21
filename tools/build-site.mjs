// Baut die Webseite nach _site/ (GitHub Pages, .github/workflows/pages.yml): npm run build:site
// Welche Dateien dazugehören, steht in tools/files.mjs.
import { cpSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, siteFiles } from "./files.mjs";

const OUT = join(ROOT, "_site");
rmSync(OUT, { recursive: true, force: true });
const files = siteFiles();
for (const f of files) cpSync(join(ROOT, f), join(OUT, f));
writeFileSync(join(OUT, ".nojekyll"), "");   // GitHub Pages: Dateien ohne Jekyll ausliefern
console.log(`_site: ${files.length} Dateien`);
