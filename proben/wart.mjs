const R = process.argv[2]; const P = await import(R + "/js/core/physics.js"), C = await import(R + "/js/content/config.js");
for (const ch of process.argv[3].split(",")) { let tor = 0, n = 0, wk = 0;
  for (let k = 0; k < 160; k++) { const i = k % 2, seed = 50 + k, st = P.newMatch({ chars: [ch, ch], arena: "stadion", dur: 60, pus: false, seed, bots: i ? [2, null] : [null, 2] }), p = st.p[i], q = st.p[1 - i], m = x => (i ? C.W - x : x);
    Object.assign(st, { ph: "play", pt: 0 }); p.x = m(520 + (seed % 5) * 90); q.x = m(C.W - 330); p.full = true; p.meter = 100; Object.assign(st.b, { x: p.x + p.dir * 85, y: 500, vx: 0, vy: 0 }); n++;
    for (let f = 0; f < 240; f++) { const c = [{}, {}]; if (f < 3) c[i] = { s: true }; P.tick(st, c); if (q.wk) wk++; if (st.ph === "goal") { if (st.s[i]) tor++; break; } } }
  console.log(ch, tor, "/", n); }
