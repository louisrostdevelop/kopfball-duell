// Szenen-Tests (Klemme, Grätsche gegen Schuss, Torwand) prüfen Regeln, nicht die Balance: Sie sind auf Schritt und Pixel
// genau mit diesen Werten von Kalle und Yuki gebaut. Festgehalten, damit sie nicht bei jedem Feinschliff der Köpfe kippen.
import { charById } from "../../js/content/config.js";
export function pinHeads() {
  Object.assign(charById("kalle"), { spd: 1, jmp: 1, pow: 1.05 });
  Object.assign(charById("yuki"), { spd: 1.05, jmp: 1, pow: 0.95 });
}
