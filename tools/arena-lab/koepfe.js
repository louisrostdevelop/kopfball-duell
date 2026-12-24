// Köpfe, die im Labor entstanden sind (js/inhalte/koepfe): Blatt und Vergleichsbilder zeigen sie neben den alten
import { CHARS } from "/js/content/config.js";

export const NEUE_KOEPFE = CHARS.filter(k => ["oma", "kaktus"].includes(k.id));
