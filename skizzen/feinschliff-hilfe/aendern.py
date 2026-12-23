def ed(i,rs,f="bild"):
    p=f"/home/user/tb-{i}/js/inhalte/tore/{i}/{f}.js"; s=open(p).read()
    for a,b in rs:
        assert s.count(a)==1,(i,s.count(a),a); s=s.replace(a,b)
    open(p,"w").write(s)
ed("klo",[
('"#fff", () => { shape(q, ell(16, 16, 40, 24, 0.7), SCHATT, null); tupfen([[64, 52], [46, 34]]); });','"#fff", () => {\n      shape(q, ell(16, 16, 40, 24, 0.7), SCHATT, null); tupfen([[64, 52], [46, 34]]);\n    });'),
("[130, 60], [0, 60]), \"#cbd8f7\", null); tupfen(","[130, 60], [0, 60]), \"#cbd8f7\", null);\n      tupfen("),
("    return [MAUL[0] - 60 + (weite + 60) * u, mix(MAUL[1], gy, Math.max(0, u) ** 1.4) + 26 * Math.max(0, 1 - u * 9) ** 2 - 34 * bogen(u) + sin(u * wellen + t * 42) * 24 * spiel * locker * (1 + los)];",
 "    const y = mix(MAUL[1], gy, Math.max(0, u) ** 1.4) + 26 * Math.max(0, 1 - u * 9) ** 2 - 34 * bogen(u);\n    return [MAUL[0] - 60 + (weite + 60) * u, y + sin(u * wellen + t * 42) * 24 * spiel * locker * (1 + los)];"),
('() => { c.fillStyle = "rgba(0,0,40,.22)"; c.fillRect(-20, -9, 240, 14); c.fillStyle = "rgba(255,255,255,.45)"; c.fillRect(110, -24, 74, 6); });',
 '() => {\n      c.fillStyle = "rgba(0,0,40,.22)"; c.fillRect(-20, -9, 240, 14); c.fillStyle = "rgba(255,255,255,.45)"; c.fillRect(110, -24, 74, 6);\n    });'),
("Deckel hervor, vorn hängt noch ein Zipfel Papier heraus","Deckel hervor"),
('    if (t > ALLE) bei(c, x + 62 * b, y + 8, 0.2 * sin(t * 60), 1, () => shape(c, form([0, -12], [40, -20], [32, -4], [44, 10], [0, 14]), "#fff", INK, 5));\n',''),
(' INK, 6); shape(c, ell(x + 8, y + 10 * b, 34 * b, 23 * b), "#ff9dbd", null); shape',' INK, 6); shape(c, ell(x + 8, y + 10 * b, 34 * b, 23 * b), "#ff9dbd", null);\n    shape'),
("    if (h.lacht) { shape(c, ell(x, ay, r, r * 1.1), \"#fff\", INK, 5); shape(c, q => q.arc(x, ay + 11, 17, Math.PI * 1.08, Math.PI * 1.92), null, INK, 9); } else auge(c, x, ay, r, druck ? -f * 0.45 : 0.4);",
 "    if (!h.lacht) { auge(c, x, ay, r, druck ? -f * 0.45 : 0.4); continue; }\n    shape(c, ell(x, ay, r, r * 1.1), \"#fff\", INK, 5); shape(c, q => q.arc(x, ay + 11, 17, Math.PI * 1.08, Math.PI * 1.92), null, INK, 9);"),
("""  for (let i = 0; i < 5; i++) {
    const k = (t * 2 + i * 0.4) % 1;
    if (hinten < 0.5) bei(c, x0 + 30 + (90 + i * 60) * k, y0 - (60 + i % 3 * 70) * k + 270 * k * k, 0.8 + k * 1.6, 0.95 * bogen(0.15 + k * 0.85) * eo(vorn), () => shape(c, form([0, -34], [30, 8, 0, 22], [-30, 8, 0, -34]), WASSER, INK, 6));
""","""  if (hinten < 0.5) for (let i = 0; i < 5; i++) {
    const k = (t * 2 + i * 0.4) % 1, x = x0 + 30 + (90 + i * 60) * k, y = y0 - (60 + i % 3 * 70) * k + 270 * k * k;
    bei(c, x, y, 0.8 + k * 1.6, 0.95 * bogen(0.15 + k * 0.85) * eo(vorn), () => shape(c, form([0, -34], [30, 8, 0, 22], [-30, 8, 0, -34]), WASSER, INK, 6));
"""),
("zu = (von, nach, k) =>","punktMix = (von, nach, k) =>"),
("zu([-20, -70], [-150, -80], h.greift), zu([22,","punktMix([-20, -70], [-150, -80], h.greift), punktMix([22,"),
("zu(zu([88,","punktMix(punktMix([88,"),
("  const t = s.t, dreh = kreisel(t), dreht = t > SCHLURF && t < ALLE + 0.08, sitzt = t >= SITZT, stoss = feder(t - SITZT, 9, 26), torkel",
 "  const t = s.t, dreh = kreisel(t), dreht = t > SCHLURF && t < ALLE + 0.08, sitzt = t >= SITZT, stoss = feder(t - SITZT, 9, 26);\n  const torkel"),
("  return {\n    dir: dreht","  s.gx = abstand(s, p.x) / s.gr; s.gy = (p.y - G) / s.gr;   // die Papierbahn folgt ihm, falls er noch rutscht oder fällt\n  return {\n    dir: dreht"),
('mood: sitzt || t > SPUCK ? "happy" : "staunt"','mood: t > SPUCK ? "happy" : ""'),
("COL, ENDE, INK,","COL, ENDE, G, INK,"),
("      for (let i = 0; i < a.n(26); i++) a.P({ type: \"conf\", ...p, vx: vor * rand(-150, 900), vy: rand(-520, -80), life: rand(0.5, 0.75), size: rand(7, 12), col: [ROSA, COL.gold, \"#fff\", s.col][i % 4], g: 1500, rot: rand(0, TAU), vr: rand(-12, 12), drag: 1.4 });",
 "      for (let i = 0; i < a.n(26); i++) a.P({\n        type: \"conf\", ...p, vx: vor * rand(-150, 900), vy: rand(-520, -80), life: rand(0.5, 0.75), size: rand(7, 12),\n        col: [ROSA, COL.gold, \"#fff\", s.col][i % 4], g: 1500, rot: rand(0, TAU), vr: rand(-12, 12), drag: 1.4,\n      });"),
])
ed("pinguine",[
('const fuss = (c, x, y, rot, g) => bei(c, x, y, rot, g, () => shape(c, form([9, -7], [-22, -19], [-37, -17, -29, -8], [-44, 0, -29, 8], [-37, 17, -22, 19], [9, 7]), GELB, INK, 4));',
 'const fuss = (c, x, y, rot, g) => bei(c, x, y, rot, g, () => blit(c, layer("pinguine-fuss", -42, -24, 14, 24, q =>\n  shape(q, form([9, -7], [-22, -19], [-37, -17, -29, -8], [-44, 0, -29, 8], [-37, 17, -22, 19], [9, 7]), GELB, INK, 4), 1.6)));'),
("const tupfen = (q, col, ...orte) => { for (const [x, y] of orte) shape(q, ","const tupfen = (c, col, ...orte) => { for (const [x, y] of orte) shape(c, "),
("""0.8, () => shape(c, form([-10, 4], [-22, -18, -26, -34],
    [-16, -44, -9, -35], [0, -50, 9, -35], [16, -44, 26, -34], [22, -18, 10, 4], [0, 12, -10, 4]), HELL, INK, 5));""",
"""0.8, () => blit(c, layer("pinguine-buerzel", -32, -50, 32, 14, q => shape(q, form([-10, 4], [-22, -18, -26, -34],
    [-16, -44, -9, -35], [0, -50, 9, -35], [16, -44, 26, -34], [22, -18, 10, 4], [0, 12, -10, 4]), HELL, INK, 5), 1.4)));"""),
("g = r(0.8, 1.5) * (1 - k * k);","mass = r(0.8, 1.5) * (1 - k * k);"),
("u * 6 + k * 4, g, () => blit(c, brocken())","u * 6 + k * 4, mass, () => blit(c, brocken())"),
("  const t = s.t, h = haltung(s), hoch = SCHEITEL * KIND * (1 - h.druck * 0.16) + RADIUS - 11;\n",
 "  const t = s.t, h = haltung(s), da = t >= BALL;   // im Flug zielt er auf den ruhenden Turm, sonst ruckt er, wenn das Küken landet\n  const hoch = SCHEITEL * KIND * (1 - (da ? h.druck : 0) * 0.16) + RADIUS - 11;\n"),
("y: h.sitz - Math.cos(h.kipp) * hoch - (t > BALL ? ","y: (da ? h.sitz : SITZ) - Math.cos(h.kipp) * hoch - (da ? "),
("    // möglichst nah an 700\n","    // Der freieste Platz zwischen 360 und 1040 vor dem Tor (Weltmaß), bei Gleichstand der nächste an 700\n"),
])
ed("kuh",[
("const AB = 0.6;   // Beginn der Reaktion des Gegners\n",""),
("function zunge(c,","function kuhzunge(c,"),("  zunge(c, m);","  kuhzunge(c, m);"),
("n = 20, li","n = 14, li"),
("tauch(t - 0.05)) * 460","tauch(t - 0.025)) * 460"),
("""function nachmachen(p, r, k, e, s) {
  const d = Math.sign(s.kuhX - p.x) || 1, z = clamp(back((k - 0.1) / 0.12), 0, 1.2) * (1 - smooth((k - KNALL + AB) / 0.07));
  if (k > KNALL - AB + 0.05) return { dir: d, mood: "happy", rot: Math.sin(k * 30) * 0.11 * e, dy: -Math.abs(Math.sin((k - KNALL + AB) * 15)) * 26 * e };
""","""function nachmachen(p, r, _, e, s) {
  const t = s.t, k = t - 0.6, lacht = t - KNALL - 0.05, d = Math.sign(s.kuhX - p.x) || 1; if (k < 0) return null;
  if (lacht > 0) return { dir: d, mood: "happy", rot: Math.sin(lacht * 30) * 0.11, dy: -Math.abs(Math.sin(lacht * 15)) * 26 };
  const z = e * clamp(back((k - 0.1) / 0.12), 0, 1.2) * (1 - smooth((t - KNALL) / 0.07));
"""),
("beim Knall hüpft er und lacht sich schlapp */","beim Knall hüpft er und lacht sich schlapp.\n *  Beide Reaktionen laufen nach s.t, damit sie bei „Weniger Bewegung“ mit der Kuh stillstehen */"),
("const g = 29 * Math.max(0, back(k / 0.12)),","const g = 29 * e * Math.max(0, back(k / 0.12)),"),
("const kichern = (p, r, k, e, s) => ({ dir: Math.sign(s.kuhX - p.x) || 1, mood: \"happy\", rot: Math.sin(k * 28) * 0.07 * e, dy: -Math.abs(Math.sin(k * 14)) * 9 * e });",
 "function kichern(p, r, _, e, s) {\n  const k = s.t - 0.8; if (k < 0) return null;\n  return { dir: Math.sign(s.kuhX - p.x) || 1, mood: \"happy\", rot: Math.sin(k * 28) * 0.07 * e, dy: -Math.abs(Math.sin(k * 14)) * 9 * e };\n}"),
("opp: [nachmachen, AB], me: [kichern, 0.8]","opp: nachmachen, me: kichern"),
])
