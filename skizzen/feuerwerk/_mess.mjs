import { serve } from "../../tools/serve.mjs"; import { chromium } from "playwright";
const { server, url } = await serve(0), b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on("pageerror", e => console.log(e.message));
await p.goto(url + "/skizzen/"); await p.waitForFunction(() => window.S);
const n = process.argv.slice(2).map(x => "/skizzen/feuerwerk/" + x + ".js"); for (const x of n) await p.evaluate(x => S.laden(x), x);
const l = [...n, "drache", "tresor", "choreo", "ohne"];
const r = await p.evaluate(l => { S.ball = "klassik"; const o = { seite: 0, chars: ["kalle", "nala"], pos: [460, 700], arena: "stadion" }, v = l.map(() => []); for (let k = 0; k < 14; k++) l.forEach((x, i) => { const m = S.messen(x, o); if (k) v[i].push(m); }); return v.map(w => { w.sort((a, b) => a - b); return [w[0], w[4], w[6]]; }); }, l);
l.forEach((x, i) => console.log(x, r[i].map(z => z.toFixed(2)).join(" "))); await b.close(); server.close(); process.exit();
