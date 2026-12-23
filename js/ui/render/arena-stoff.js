// Woraus eine Arena gebaut ist: Tor, Netz, Boden und Schatten. Reine Daten; gezeichnet wird in tor.js, boden.js und
// kontakt.js. Neue Arena: ein Eintrag hier, sonst gilt das Stadion.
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
export const STOFF = {
  stadion: {   // Aluminium, Rasen
    tor: { farbe: "#eef2fb", dunkel: "#a9b5d2", hell: "#ffffff", muster: "band", ton: "team" },
    netz: ["raute", "#ffffff", 1.8], bruch: ["splitter", ["#ffffff", "#c3cde4"]],
    boden: { krone: "zacken", hoch: 1, dauer: 1, hell: "#8fe06a", dunkel: "#2f9a45", tusche: "#0b3a24", teil: "halm", farben: ["#d8ff9a", "#a4f07a", "#6fdc62"], n: 9, gross: [7, 11], flug: 1, g: 1500 },
    schatten: "3,34,24", rand: "#eaffd8",
  },
  strand: {   // Bambus, Sand
    tor: { farbe: "#e0b04e", dunkel: "#a86e2a", hell: "#ffe49a", muster: "knoten", ton: "#8a5420" },
    netz: ["karo", "#fff0cc", 2.4], bruch: ["blatt", ["#7cc45a", "#4f9a48", "#e0b04e"]],
    boden: { krone: "welle", hoch: 1.05, dauer: 1.15, hell: "#fff6da", dunkel: "#d98a42", tusche: "#5a2413", teil: "korn", farben: ["#fff0c0", "#f0b468", "#c98645"], n: 10, gross: [7, 14], flug: 1.1, g: 1600 },
    schatten: "92,36,40", rand: "#fff6da",
  },
  neon: {   // Leuchtrohr, Lichtkacheln
    tor: { farbe: "#ff6fe0", dunkel: "#a2229a", hell: "#ffe3fb", muster: "schelle", ton: "#3a1470", saum: "#ff9bee" },
    netz: ["wabe", "#7fe9ff", 1.5], bruch: ["wabe", ["#ff6fe0", "#22d3ee", "#ffe14d"]],
    boden: { krone: "scherben", hoch: 0.95, dauer: 0.9, hell: "#c9b0ff", dunkel: "#7a45e8", tusche: "#160733", teil: "wabe", farben: ["#ff4fd8", "#22d3ee", "#ffe14d"], n: 8, flug: 1, g: 700 },
    schatten: "2,0,14", rand: "#c9b4ff", licht: true,
  },
  eis: {   // Eis mit Zapfen
    tor: { farbe: "#aee6fb", dunkel: "#5fb0dc", hell: "#ffffff", muster: "zapfen", ton: "#ffffff" },
    netz: ["raute", "#ffffff", 1.8], bruch: ["zapfen", ["#ffffff", "#c9f0ff", "#8ed4f4"]],
    boden: { krone: "scherben", hoch: 1.1, dauer: 0.95, hell: "#d6f3ff", dunkel: "#2a86dc", tusche: "#0f2f60", teil: "splitter", farben: ["#ffffff", "#4fb2f2", "#2a86dc"], n: 7, gross: [8, 13], flug: 1.05, g: 1400 },
    schatten: "20,62,120", rand: "#ffffff",
  },
  mond: {   // Goldfolie über Streben, Mondstaub
    tor: { farbe: "#e6bf57", dunkel: "#94702c", hell: "#fff3c0", muster: "kreuz", ton: "#7a571d" },
    netz: ["wabe", "#eef0fb", 1.6], bruch: ["folie", ["#ffd977", "#c99a3c", "#fff3c0"]],
    boden: { krone: "wolke", hoch: 1.15, dauer: 2.6, hell: "#f4f4fa", dunkel: "#aeb0c4", tusche: "#34364a", teil: "kiesel", farben: ["#e4e5ef", "#b4b6c8", "#83859a"], n: 9, flug: 1.45, g: 230 },
    schatten: "8,8,30", rand: "#bfeaff",
  },
  vulkan: {   // Basalt mit Glutrissen, Kruste über Glut
    tor: { farbe: "#c08a86", dunkel: "#7a4a50", hell: "#ffdcc8", muster: "riss", ton: "#ff4a12", ton2: "#ffe27a", saum: "#ffa04a" },
    netz: ["karo", "#ffb35a", 2], bruch: ["kiesel", ["#ff9a3a", "#6d5560", "#ffd04a"]],
    boden: { krone: "tropfen", hoch: 1.05, dauer: 1.05, hell: "#ffc640", dunkel: "#e0481a", tusche: "#1d0a0e", teil: "kiesel", farben: ["#ffd04a", "#7c5560", "#ff8a2e"], n: 10, flug: 1.1, g: 1300 },
    schatten: "14,0,4", rand: "#ffab6b", licht: true,
  },
  skate: {   // gelbes Warnrohr, Beton
    tor: { farbe: "#ffcf3d", dunkel: "#c2861a", hell: "#fff2ae", muster: "warn", ton: "#2b2b3a" },
    netz: ["raute", "#e4e9f3", 2.2], bruch: ["splitter", ["#ffcf3d", "#fff2ae", "#2b2b3a"]],
    boden: { krone: "wolke", hoch: 0.85, dauer: 0.9, hell: "#f7f5ee", dunkel: "#b9b5ac", tusche: "#3a3947", teil: "kiesel", farben: ["#e6e3da", "#a19d97", "#6f6d72"], n: 8, flug: 0.75, g: 1800 },
    schatten: "24,20,44", rand: "#ffffff",
  },
  tiefsee: {   // Koralle, Sandwolke und Blasen
    tor: { farbe: "#ff8d7a", dunkel: "#bf4f58", hell: "#ffd0b8", muster: "pocken", ton: "#ffe6cf", ton2: "#bf4f58" },
    netz: ["karo", "#bff0cf", 2.4], bruch: ["blase", ["#e6ffff", "#a6ecf5"]],
    boden: { krone: "wolke", hoch: 1, dauer: 2.2, hell: "#fff3cf", dunkel: "#bd8f4c", tusche: "#4a2f18", teil: "blase", farben: ["#f2ffff", "#bdf4fb", "#8fe4f2"], n: 3, gross: [9, 15], flug: 1.7, g: -120 },
    schatten: "0,30,66", rand: "#e2fff4",
  },
  backrooms: {   // Leuchtstoffröhren, Teppich
    tor: { farbe: "#f4fbff", dunkel: "#9fb4c4", hell: "#ffffff", muster: "schelle", ton: "#5c6672", saum: "#fffdd8" },
    netz: ["karo", "#fffbe6", 1.6], bruch: ["splitter", ["#ffffff", "#d3e4ee"]],
    boden: { krone: "saum", hoch: 0.6, dauer: 1.3, hell: "#fffbe2", dunkel: "#b5822a", tusche: "#3c2808", teil: "fluse", farben: ["#fff6cf", "#e8c65c", "#8a6a24"], n: 4, gross: [10, 14], flug: 1.3, g: 420 },
    schatten: "50,36,2", rand: "#fff8cc",
  },
  zug: {   // Stahlträger mit Nieten, Holzboden
    tor: { farbe: "#d2553a", dunkel: "#86301f", hell: "#ff9a78", muster: "nieten", ton: "#ffd27a" },
    netz: ["raute", "#ffe8c4", 2], bruch: ["niete", ["#ffd27a", "#d2553a"]],
    boden: { krone: "scherben", hoch: 0.8, dauer: 0.9, hell: "#ffdca0", dunkel: "#c07a3e", tusche: "#42200f", teil: "splitter", farben: ["#f0b468", "#9a6238", "#ffdf9c"], n: 8, flug: 0.95, g: 1600 },
    schatten: "6,26,40", rand: "#ffeccb",
  },
  tisch: {   // Zuckerstange, Krümel
    tor: { farbe: "#fff6ee", dunkel: "#d9b9b4", hell: "#ffffff", muster: "ringel", ton: "#f0455e" },
    netz: ["karo", "#ffdf9a", 2.8], bruch: ["splitter", ["#f0455e", "#ffffff", "#ff9aa8"]],
    boden: { krone: "wolke", hoch: 0.85, dauer: 0.9, hell: "#fffaf0", dunkel: "#e3bd8a", tusche: "#5a2f4a", teil: "kruemel", farben: ["#f0c27a", "#c98a45", "#fff0cc"], n: 11, flug: 0.95, g: 1500 },
    schatten: "50,22,74", rand: "#ffffff",
  },
  tempel: {   // bemooster Stein mit Ranken, Laub
    tor: { farbe: "#c9c49a", dunkel: "#7d8260", hell: "#f0ecc4", muster: "ranke", ton: "#3f9a55", ton2: "#6cc26a" },
    netz: ["raute", "#d2f0a4", 2.2], bruch: ["blatt", ["#6cc26a", "#3e8a50", "#c9c49a"]],
    boden: { krone: "wolke", hoch: 0.85, dauer: 1.1, hell: "#f3f2cf", dunkel: "#a8ad7c", tusche: "#22382a", teil: "blatt", farben: ["#7ed67a", "#3e9a55", "#d8d49c"], n: 9, flug: 1.05, g: 520 },
    schatten: "8,34,26", rand: "#f2ffd6",
  },
};
export const stoff = arena => STOFF[arena] || STOFF.stadion;
