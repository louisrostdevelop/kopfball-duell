// Vorschaubilder für die Infoseiten (landing/head-<id>-256, arena-<id>-480 und -800, je AVIF und WebP) aus dem echten
// Zeichencode. Nur für aktive Köpfe und Arenen, die noch keins haben; genannte (koepfe/oma) werden neu gemacht.
// Dieselben Bilder wie tools/gen-landing-media.mjs, aber ohne dessen Aufnahme von Hand. Braucht Chromium und ffmpeg.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buehne } from "../labor.mjs";
import { inhalte } from "./lesen.mjs";

const LANDING = fileURLToPath(new URL("../../landing/", import.meta.url));
const ZIEL = { koepfe: ["head", [256]], arenen: ["arena", [480, 800]] };
const dateien = x => ZIEL[x.art][1].flatMap(w => ["avif", "webp"].map(e => `${ZIEL[x.art][0]}-${x.id}-${w}.${e}`));

/** Was fehlt? (Prüfung im Lint) */
export const fehlend = () => inhalte().filter(x => ZIEL[x.art] && x.status === "aktiv" && !dateien(x).every(f => existsSync(join(LANDING, f))));

export async function vorschau(genannt = []) {
  const liste = genannt.length ? inhalte().filter(x => ZIEL[x.art] && genannt.includes(`${x.art}/${x.id}`)) : fehlend();
  if (!liste.length) { console.log("Vorschaubilder waren vollständig"); return; }
  const b = await buehne({ fest: false }), roh = mkdtempSync(join(tmpdir(), "hs-vorschau-")), ff = (...a) => execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...a]);
  try {
    for (const x of liste) {
      const png = await b.page.evaluate(async ([art, id]) => (art === "koepfe" ? (await import("/js/ui/render/art.js")).avatarCanvas(id, 512) : (await import("/js/ui/render/render.js")).arenaThumb(id, 800, 450)).toDataURL("image/png"), [x.art, x.id]);
      const quelle = join(roh, "bild.png"); writeFileSync(quelle, Buffer.from(png.split(",")[1], "base64"));
      for (const w of ZIEL[x.art][1]) {
        const ziel = e => join(LANDING, `${ZIEL[x.art][0]}-${x.id}-${w}.${e}`), klein = `scale=${w}:-2:flags=lanczos`;
        ff("-i", quelle, "-vf", klein, "-c:v", "libwebp", "-quality", "78", ziel("webp"));
        const farbe = `[0:v]${klein},format=rgba,split[f][b];[f]scale=out_color_matrix=smpte170m:out_range=pc,format=yuv420p[a];[b]alphaextract,setparams=colorspace=smpte170m[m]`;   // Köpfe sind freigestellt: Deckkraft als zweite Spur
        if (x.art === "koepfe") ff("-i", quelle, "-filter_complex", farbe, "-map", "[a]", "-map", "[m]", "-c:v", "libaom-av1", "-crf", "28", "-pix_fmt:v:0", "yuv420p", "-pix_fmt:v:1", "gray", "-still-picture", "1", ziel("avif"));
        else ff("-i", quelle, "-vf", klein, "-c:v", "libaom-av1", "-crf", "30", "-pix_fmt", "yuv420p", "-still-picture", "1", ziel("avif"));
      }
      console.log(`landing/: ${dateien(x).join(", ")}`);
    }
  } finally { await b.close(); rmSync(roh, { recursive: true, force: true }); }
}
