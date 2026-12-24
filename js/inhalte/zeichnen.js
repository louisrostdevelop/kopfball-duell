// Werkzeug für bild.js: Formen, Ebenen, Farben und Maße aus einer Hand (Beschreibung bei den Funktionen selbst und in
// docs/inhalte.md). bild.js lädt nur diese Datei. W ist die Feldbreite im laufenden Spiel und kann sich ändern: Orte erst
// beim Zeichnen ausrechnen, nicht beim Laden.
export { BR, COL, FOOT, G, GOAL_H, GOAL_W, H, HR, SR, W, W0, rand } from "../content/config.js";
export { WHEEL, geyserState, pendAt, pendSwing, rampY, rideOut, wheelAng, windAt, windWarn } from "../content/layouts.js";
export { displayFont, t, t as trn } from "../content/i18n.js";
// Farben und Grundformen
export { INK, TAU, circ, shade, stroke } from "../ui/render/paint.js";
// Formen mit Kontur, Verläufe, Lichtflecke, Zwischenbilder (layer, blit, tile), fester Zufall (rng)
export { back, blit, box, clamp, ell, eo, glow, inside, layer, lin, linX, poly, rng, roehre, shape, smooth, star, sterne, streu, tile } from "../ui/render/layers.js";
export { drawBall, drawHead } from "../ui/render/figuren.js";
// Torexplosionen, Schrift und Zeichen: Schriftzug mit Kontur und sein Platz unter dem Band, Emoji, Stern-Pfad, Ausblenden, Maße für screen, Zufall aus einer Zahl
export { bigText, drawEmoji, emoji, fade, schriftOrt, screenSize, starPath, zufallAus } from "../ui/render/tor-werkzeug.js";
// Torexplosionen, gezeichnete Szenen: Feld-Koordinaten (feld, welt, abstand, torlinie, frei, bei), Ablauf (ENDE, aus, einmal, mix, bogen, feder), Staub,
// Schatten, Linien mit Kontur, Pfade aus Punkten (linie, form), gefüllte Form mit Innenzeichnung, Auge, Feuer
export { ENDE, abstand, aus, auge, bei, bogen, einmal, feder, feld, form, frei, gefuellt, glut, linie, mix, rohr, schatten, staub, strich, torlinie, welt, zungen } from "../ui/render/tor-werkzeug.js";
// Köpfe nach dem neuen Bauplan (kopf mit form, Beschreibung bei drawKopf in gesicht.js), Maße in Kopf-Einheiten: runde Grundform, Lage der Augen,
// Flächen mit hartem Schatten, Linien, Glanz, Augen, Brauen, Mund
export { AUGEN, KOPFRUND, auge as kopfAuge, augenpaar, brauen, drin, flaeche, glanz, linie as kopfLinie, misch, mund, oval, svgPfad, teil } from "../ui/render/gesicht.js";
// Köpfe: Formen mit weißem Sticker-Rand, Haut, Kinn, Münder, Haare, Bänder, Kette, Lockenwickler; lokal/pfad: gespiegeltes System in Kopfradien
export { blob, blobOut, capPath, chain, glint, hair, headClip, headband, jawBack, jawCover, kopfStern, lokal, mouthStd, pfad, roller, shine, smirk, whiteOutside } from "../ui/render/kopf-werkzeug.js";
// Spezialschüsse: Spur aus der Bahn (zunge, flamme, spurBand, stuecke, drillinge), heller Kern, Rauch, Herz, fester Zufall (hash), Warnung am Ziel, Doppelgänger, Scheibe statt Ball, Regenwolke
export { ballScheibe, drillinge, flamme, gedreht, hash, herz, kern, nebenbaelle, regenwolke, spurBand, stuecke, warnkreis, warnstrich, wolke, zunge } from "../ui/render/spur-werkzeug.js";
// Bälle: Deckkraft des Aufrufers (bei jedem globalAlpha malnehmen), Tinte, Textur, Zwischenebene, Glanz, Funke, flaches Fünfeck-Muster, Farben mischen
export { BALL_FUENFECKE, BALL_TINTE, ballDeckkraft, ballEbene, ballEbeneAuf, ballFunke, ballGlanz, ballTextur, farbRampe, fuenfeckPfad, kegelVerlauf, mischeRgb } from "../ui/render/ball-werkzeug.js";
// Bälle mit Figur: Form mit Kontur dahinter, Oval als Pfadteil, Kugel-Schattierung, Pupille, Blick, Blinzeln, Reaktion auf den Treffer (Stoß, Feder, Flug), Deckkraft auf Zeit
export { ballBlick, ballForm, ballPupille, ballSchattierung, blinzeln, mitDeckkraft, ovalPfad, trefferFeder, trefferFlug, trefferStoss } from "../ui/render/ball-werkzeug.js";
// Bälle: Flugspuren aus Punkten, Band und Linien
export { SPUR_DAUER, ballBand, ballLinien, ballPunkte } from "../ui/render/ball-werkzeug.js";
// Bälle: räumlich rollende Kugel (Fußball-Flächen, Drehung, Pro-Pixel-Kugel, Licht) und Rechnen mit [x, y, z]
export { FUSSBALL, KUGEL_LICHT, cross3, dot3, flaechenPfad, kugelBild, kugelDrehung, kugelPunkt, kugelUmkehr, lerp3, nrm3 } from "../ui/render/ball-werkzeug.js";
// Schuhe: Teil mit Kontur, Striche, Maske, Verläufe
export { schuhLinien, schuhMaske, schuhTeil, schuhVerlauf, schuhVerlaufQuer } from "../ui/render/schuh-werkzeug.js";
// Schuhe: Form aus Punkten, Kreise als eine Form, Teil mit Innenbemalung, weißer Rand für Bewegtes, Strich, Bogen, Verlauf aus Farben, Unbewegtes vorgezeichnet (schuhEbene); Laufspur (schuhJeder)
export { schuhBallen, schuhBogen, schuhEbene, schuhFarben, schuhForm, schuhJeder, schuhMoment, schuhRand, schuhStrich, schuhTeilInnen } from "../ui/render/schuh-werkzeug.js";
// Rahmen: Metallring, Glanz, Strahlen, Leuchten, Stern, Funkeln, Edelstein, Flügel, Flammen, Metallfarben
export { RAHMEN_METALL, rahmenEdelstein, rahmenFlammen, rahmenFluegel, rahmenFunkeln, rahmenGlanzlauf, rahmenLeuchten, rahmenMetallring, rahmenPfad, rahmenStern, rahmenStrahlen } from "../ui/render/rahmen-werkzeug.js";
// Rahmen, gezeichnete Szenen in Avatar-Radien (r = 1): Zeichenraum, Füllen und Linie (auch Path2D), Sticker-Rand für Gruppen, Teile, Schattenkante, nur außen, Verlauf, Punkt am Ring, Path2D bei Bedarf
export { rahmenAussen, rahmenForm, rahmenFuell, rahmenLinie, rahmenPunkt, rahmenRand, rahmenRaum, rahmenSchattiert, rahmenTeile, rahmenVerlauf } from "../ui/render/rahmen-werkzeug.js";
// Emotes: Sonnenbrille und Rechteck mit runden Ecken als Pfad
export { rundKasten, sonnenbrille } from "../ui/render/emote-werkzeug.js";
// Emotes, gezeichnete Szenen in Kopf-Radien: Zeichenraum am Boden, Aufkleber mit weißem Rand, Füllen, Linien in Lagen, Kopf der Figur; Ablauf aus Stützpunkten, Buckel
export { amBoden, aufkleber, emoteForm, figurKopf, fuellen, huegel, linienLagen, zeitkurve } from "../ui/render/emote-werkzeug.js";
// Emojis, gezeichnete Gesichter in Gesichts-Radien (r = 1), Pfad als Path2D oder c => …: Pfad bauen, Fläche, Linie, Form mit Kontur, beschnitten zeichnen, Sticker-Rand, Teil und Körper mit Licht und Schatten, Auge
export { gesichtAuge, gesichtFlaeche, gesichtForm, gesichtInnen, gesichtKoerper, gesichtLinie, gesichtPfad, gesichtRand, gesichtTeil } from "../ui/render/gesicht-werkzeug.js";
// Arenen: hintere Feldkante, Fluchtpunkt, Dauer des Jubels; Orte zur Feldbreite (feldX) und in der Perspektive (hintenX, bodenX, tiefe)
export { FLUCHT_Y, FT, JUBEL, bodenX, feldX, hintenX, jubelRest, tiefe } from "../ui/render/arena-werkzeug.js";
// Arenen: Farben der Teams und Zuschauer, Lichtfleck, Bergkette, Haufenwolke
export { HAARE, HAUT, TEAMFARBE, TEAM_RGB, bauschwolke, bergkette, lichtfleck } from "../ui/render/arena-werkzeug.js";
// Wetter der Arenen (wetter.js): Orte ab Feldmitte, Himmel, Licht, Niederschlag, Bodenglanz, Requisiten und kleine Figuren
export { WETTER_HORIZONT, wetterAugen, wetterDunst, wetterEnte, wetterFlocken, wetterGlanz, wetterHell, wetterHopser, wetterImBild, wetterJubel, wetterLauf, wetterMilchstrasse, wetterMitte, wetterMond, wetterOrt, wetterPfuetze, wetterQuer, wetterRegen, wetterRegenbogen, wetterRinge, wetterSchatten, wetterSchein, wetterSchirm, wetterSchneeflecken, wetterSchneemann, wetterSchneewehe, wetterSchnuppe, wetterSpiegelung, wetterSterne, wetterVerlauf, wetterWehen, wetterWolke, wetterWolkenbank, wetterleuchten } from "../ui/render/wetter-werkzeug.js";
// Arenen, Hindernisse: Standardblock mit anderer Oberkante, Aufleuchten nach einem Treffer und Ring darum
export { bauBlock, treffer, trefferRing } from "../ui/render/arena-werkzeug.js";
