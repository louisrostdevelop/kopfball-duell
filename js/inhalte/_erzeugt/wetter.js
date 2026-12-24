// ERZEUGT von tools/inhalte.mjs. Nicht von Hand ändern: npm run inhalte
import arenen_stadion from "../arenen/stadion/wetter.js";
import arenen_strand from "../arenen/strand/wetter.js";
import arenen_zug from "../arenen/zug/wetter.js";
import arenen_tisch from "../arenen/tisch/wetter.js";
import arenen_tempel from "../arenen/tempel/wetter.js";
import arenen_neon from "../arenen/neon/wetter.js";
import arenen_vulkan from "../arenen/vulkan/wetter.js";
/** Wetter und Tageszeit je Arena, nur für js/ui */
export const WETTER = {
  arenen: {
    "stadion": arenen_stadion,
    "strand": arenen_strand,
    "zug": arenen_zug,
    "tisch": arenen_tisch,
    "tempel": arenen_tempel,
    "neon": arenen_neon,
    "vulkan": arenen_vulkan,
  },
  koepfe: {
  },
  tore: {
  },
  schuhe: {
  },
  baelle: {
  },
  rahmen: {
  },
  emotes: {
  },
  emojis: {
  },
  toene: {
  },
};
