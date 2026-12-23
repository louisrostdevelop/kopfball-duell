// Werkzeug für bild.js: Formen, Ebenen, Farben und Maße aus einer Hand (Beschreibung bei den Funktionen selbst und in
// docs/inhalte.md). bild.js lädt nur diese Datei. W ist die Feldbreite im laufenden Spiel und kann sich ändern: Orte erst
// beim Zeichnen ausrechnen, nicht beim Laden.
export { BR, COL, FOOT, G, GOAL_H, GOAL_W, H, HR, SR, W, W0, rand } from "../content/config.js";
export { geyserState, pendAt, pendSwing, rampY, windAt, windWarn } from "../content/layouts.js";
export { displayFont, t, t as trn } from "../content/i18n.js";
// Farben und Grundformen
export { INK, TAU, circ, shade, stroke } from "../ui/render/paint.js";
// Formen mit Kontur, Verläufe, Lichtflecke, Zwischenbilder (layer, blit, tile), fester Zufall (rng)
export { back, blit, box, clamp, ell, eo, glow, inside, layer, lin, linX, poly, rng, shape, smooth, star, streu, tile } from "../ui/render/layers.js";
export { drawBall, drawHead } from "../ui/render/figuren.js";
// Torexplosionen, Schrift und Zeichen: Schriftzug mit Kontur und sein Platz unter dem Band, Emoji, Stern-Pfad, Ausblenden, Maße für screen, Zufall aus einer Zahl
export { bigText, drawEmoji, emoji, fade, schriftOrt, screenSize, starPath, zufallAus } from "../ui/render/tor-werkzeug.js";
// Torexplosionen, gezeichnete Szenen: Feld-Koordinaten (feld, welt, frei, bei), Ablauf (ENDE, aus, einmal, mix), Staub, Linien mit Kontur, Auge, Feuer
export { ENDE, aus, auge, bei, einmal, feld, frei, glut, mix, rohr, staub, strich, welt, zungen } from "../ui/render/tor-werkzeug.js";
// Köpfe nach dem neuen Bauplan (kopf mit form, Beschreibung bei drawKopf in gesicht.js), Maße in Kopf-Einheiten: runde Grundform, Lage der Augen,
// Flächen mit hartem Schatten, Linien, Glanz, Augen, Brauen, Mund
export { AUGEN, KOPFRUND, auge as kopfAuge, augenpaar, brauen, drin, flaeche, glanz, linie, misch, mund, oval, svgPfad, teil } from "../ui/render/gesicht.js";
// Köpfe: Formen mit weißem Sticker-Rand, Haut, Kinn, Münder, Haare, Bänder, Kette, Lockenwickler; lokal/pfad: gespiegeltes System in Kopfradien
export { blob, blobOut, capPath, chain, glint, hair, headClip, headband, jawBack, jawCover, kopfStern, lokal, mouthStd, pfad, roller, shine, skinGrad, smirk, whiteOutside } from "../ui/render/kopf-werkzeug.js";
// Spezialschüsse: Spur aus der Bahn (zunge, flamme, spurBand, stuecke, drillinge), heller Kern, Rauch, Herz, fester Zufall (hash), Warnung am Ziel, Doppelgänger, Scheibe statt Ball, Regenwolke
export { ballScheibe, drillinge, flamme, gedreht, hash, herz, kern, nebenbaelle, regenwolke, spurBand, stuecke, warnkreis, warnstrich, wolke, zunge } from "../ui/render/spur-werkzeug.js";
// Bälle: Deckkraft des Aufrufers (bei jedem globalAlpha malnehmen), Tinte, Textur, Zwischenebene, Glanz, Funke, flaches Fünfeck-Muster, Farben mischen
export { BALL_FUENFECKE, BALL_TINTE, ballDeckkraft, ballEbene, ballEbeneAuf, ballFunke, ballGlanz, ballTextur, farbRampe, fuenfeckPfad, kegelVerlauf, mischeRgb } from "../ui/render/ball-werkzeug.js";
// Bälle: Flugspuren aus Punkten, Band und Linien
export { SPUR_DAUER, ballBand, ballLinien, ballPunkte } from "../ui/render/ball-werkzeug.js";
// Bälle: räumlich rollende Kugel (Fußball-Flächen, Drehung, Pro-Pixel-Kugel, Licht) und Rechnen mit [x, y, z]
export { FUSSBALL, KUGEL_LICHT, cross3, dot3, flaechenPfad, kugelBild, kugelDrehung, kugelPunkt, kugelUmkehr, lerp3, nrm3 } from "../ui/render/ball-werkzeug.js";
// Schuhe: Teil mit Kontur, Striche, Maske, Verläufe
export { schuhLinien, schuhMaske, schuhTeil, schuhVerlauf, schuhVerlaufQuer } from "../ui/render/schuh-werkzeug.js";
// Rahmen: Metallring, Glanz, Strahlen, Leuchten, Stern, Funkeln, Edelstein, Flügel, Flammen, Metallfarben
export { RAHMEN_METALL, rahmenEdelstein, rahmenFlammen, rahmenFluegel, rahmenFunkeln, rahmenGlanzlauf, rahmenLeuchten, rahmenMetallring, rahmenPfad, rahmenStern, rahmenStrahlen } from "../ui/render/rahmen-werkzeug.js";
// Emotes: Sonnenbrille und Rechteck mit runden Ecken als Pfad
export { rundKasten, sonnenbrille } from "../ui/render/emote-werkzeug.js";
// Arenen: hintere Feldkante, Fluchtpunkt, Dauer des Jubels; Orte zur Feldbreite (feldX) und in der Perspektive (hintenX, bodenX, tiefe)
export { FLUCHT_Y, FT, JUBEL, bodenX, feldX, hintenX, jubelRest, tiefe } from "../ui/render/arena-werkzeug.js";
// Arenen: Farben der Teams und Zuschauer, Lichtfleck, Bergkette, Haufenwolke
export { HAARE, HAUT, TEAMFARBE, TEAM_RGB, bauschwolke, bergkette, lichtfleck } from "../ui/render/arena-werkzeug.js";
// Arenen, Hindernisse: Standardblock mit anderer Oberkante, Aufleuchten nach einem Treffer und Ring darum
export { bauBlock, treffer, trefferRing } from "../ui/render/arena-werkzeug.js";
