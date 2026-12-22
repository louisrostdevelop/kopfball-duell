// Lautstärke je Bereich: gespeicherte Form, Übernahme der alten Schalter und die Kurve vom Regler zum Pegel.

export const AREAS = ["all", "music", "game", "crowd", "menu"];

/** Regler (0 bis 100) → Pegelfaktor. Halber Regler klingt halb so laut (-10 dB), 100 ist der ausbalancierte Standard. */
export const volumeGain = v => (v > 0 ? Math.pow(Math.min(100, v) / 100, Math.log2(Math.sqrt(10))) : 0);

/** Gespeicherte Werte prüfen. v: 1 bis 100, off: stumm (v bleibt der Wert, auf den es zurückgeht).
 *  Ohne gespeicherte Regler gelten die alten Schalter: sfx = Spiel, Publikum und Menü, music = Musik. */
export function cleanVolume(vol, { sfx = true, music = true } = {}) {
  const old = { all: true, music, game: sfx, crowd: sfx, menu: sfx };
  return Object.fromEntries(AREAS.map(a => {
    const x = vol && vol[a];
    if (!x || typeof x !== "object") return [a, { v: 100, off: !vol && old[a] === false }];
    const v = Math.round(Number(x.v));
    return [a, { v: v >= 1 && v <= 100 ? v : 100, off: x.off === true }];
  }));
}

/** Die alten Schalter passend zu den Reglern, für den Rückweg auf eine ältere Fassung. Sie kennt nur an und aus: Effekte sind
 *  aus, wenn Spiel, Publikum und Menü alle stumm sind; „Gesamt“ stumm schaltet beide aus. */
export const oldSwitches = vol => {
  const on = a => !vol.all.off && !vol[a].off;
  return { sfx: on("game") || on("crowd") || on("menu"), music: on("music") };
};

/** Was der Regler zeigt: stumm = 0 */
export const shownVolume = x => (x.off ? 0 : x.v);
/** Pegelfaktoren aller Bereiche für das Mischpult */
export const volumeGains = vol => Object.fromEntries(AREAS.map(a => [a, volumeGain(shownVolume(vol[a]))]));
/** Regler gezogen. 0 = stumm, zurück geht es dann auf den Wert vor dem Ziehen (from) */
export const dragVolume = (v, from) => (v > 0 ? { v, off: false } : { v: from, off: true });
