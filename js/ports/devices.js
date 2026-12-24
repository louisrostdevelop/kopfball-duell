// Schnittstellen: Ton und Eingabegeräte. Umgesetzt von adapters/audio/webaudio.js und adapters/input/dom-input.js.

/**
 * @typedef {Object} AudioOut
 * @property {() => void} unlock
 * @property {(name: string, v?: number) => void} sfx
 * @property {(name: string) => void} [alert]   wie sfx, aber auch zu hören, wenn die Seite verdeckt ist
 * @property {(on: boolean, kind?: string) => void} music
 * @property {(level: number) => void} crowd
 * @property {() => void} crowdOff
 * @property {(id: string) => void} umgebung   Geräuschkulisse der Arena (js/inhalte/toene), gilt ab dem nächsten crowd()
 * @property {() => void} prepareMatch   seltene Dateien (Musik zur Wiederholung) vor dem ersten Spiel nachladen
 * @property {(key: object|null) => void} replayMusic   jedes Bild: laufende Wiederholung oder null
 * @property {(gains: Record<"all"|"music"|"game"|"crowd"|"menu", number>) => void} setVolumes   Pegelfaktor je Bereich, 0..1
 * @property {(area: "all"|"music"|"game"|"crowd"|"menu") => void} preview   Beispielton nach dem Verstellen
 */
/**
 * @typedef {{ l?: boolean, r?: boolean, j?: boolean, d?: boolean, k?: boolean, s?: boolean }} Controls
 * @typedef {Object} InputSource
 * @property {(hooks: object) => void} initInput
 * @property {(player: number, mode: "single"|"local") => Controls} getInput
 * @property {() => void} dropActions   beim Weiterspielen: Sprung, Grätsche, Schuss und Super aus der Pause verwerfen
 * @property {() => void} pollPads
 * @property {(kind: "none"|"single"|"split") => void} setLayout
 * @property {(st: object, ohneSuper?: boolean) => void} touchHud
 * @property {(ms: number|number[]) => void} vibrate
 * @property {(on: boolean) => void} setVibration
 * @property {boolean} isTouch
 * @property {boolean} usedPad
 * @property {"touch"|"keys"|"pad"} lastInput   zuletzt benutzte Eingabe
 */
export {};
