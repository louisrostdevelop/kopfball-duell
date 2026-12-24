// Woraus eine Arena gebaut ist: Tor, Netz, Boden und Schatten. Steht als stoff in daten.js der Arena (freiwillig), gezeichnet
// wird in tor.js, boden.js und kontakt.js. Ohne stoff: weißes Tor, heller Staub und schlichte Schatten.
//
// tor    farbe, dunkel, hell: Stange · muster: Zeichnung darauf (MUSTER in tor.js) in ton und ton2 ("team" = Teamfarbe)
//        (Muster in Teamfarbe ersetzt die Manschetten) · saum: heller Rand um die Kontur, wo der Boden dunkel ist
// netz   [Form, Farbe, Dicke], Form: raute | karo | wabe
// bruch  was beim Pfostentreffer abfällt: [Form (FORMEN in brocken.js), Farben]
// boden  krone: Form, die der Boden beim Aufreißen macht (KRONEN in boden.js) · hoch, dauer: Faktoren dazu
//        hell, dunkel, tusche: Flächen und Kontur der Krone
//        teil, farben, n: Brocken · gross: von bis (sonst GROSS in boden.js) · flug: wie hoch sie fliegen · g: wie schnell sie fallen (negativ: sie steigen)
// schatten  Farbe als "r,g,b" · rand: heller Rand am Schatten des Balls und an Abdrücken · licht: dunkler Boden, der Schatten
//           des Balls liegt in einem hellen Hof
import { jeder } from "../../content/bestand.js";

const STOFF = Object.fromEntries(jeder("arenen").filter(d => d.stoff).map(d => [d.id, d.stoff]));
/** Stoff der Arena oder null (steht nicht in daten.js, unbekannte Arena) */
export const stoff = arena => (Object.hasOwn(STOFF, arena) ? STOFF[arena] : null);
