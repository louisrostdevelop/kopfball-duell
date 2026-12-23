import { serve } from "../../tools/serve.mjs"; import { chromium } from "playwright";
const { server, url } = await serve(0), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } });
await p.goto(url + "/skizzen/"); await p.waitForFunction(() => window.S);
const l = process.argv.slice(2).map(x => x.length < 8 && !["drache","tresor","choreo","ohne"].includes(x) ? `/skizzen/krake/${x}.js` : x);
for (const x of l) if (x[0] === "/") await p.evaluate(n => S.laden(n), x);
const r = await p.evaluate(l => { const v = l.map(() => []); for (let k = 0; k < 16; k++) l.forEach((x, i) => { const m = S.messen(x, { seite: 0, chars: ["kalle", "nala"], pos: [460, 700], arena: "stadion" }); if (k) v[i].push(m); }); return l.map((x, i) => [x, Math.min(...v[i]).toFixed(2), v[i].sort((a, b) => a - b)[4].toFixed(2)]); }, l);
console.log(r.map(x => x.join(" ")).join("\n")); await b.close(); server.close();
