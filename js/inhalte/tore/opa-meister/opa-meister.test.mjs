// Der alte Trick: endet mit der Wiederholung und braucht den Kopf opa, dessen Modul ihn zeichnet (o.trick)
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const bild = (await import("./bild.js")).default;
test("Szene ist nach 1,6 s vorbei, das Standbild zeigt den tanzenden Ball", () => { assert.ok(bild.dur <= 1.6); assert.ok(bild.still > 0.52 && bild.still < 1); });
test("der Kopf opa ist da und kennt den Trick", () => { const f = new URL("../../koepfe/opa/bild.js", import.meta.url); assert.ok(existsSync(f)); assert.match(readFileSync(f, "utf8"), /o\.trick/); });
