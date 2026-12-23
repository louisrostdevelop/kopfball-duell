// node skizzen/blatt.mjs <schuhe|baelle|rahmen|emotes|gesichter> <id,id,…> <ziel.png> [zeiten=0.1,0.4,…] [variante=0|1|2]
import { chromium } from "playwright"; import { serve } from "../tools/serve.mjs";
const [art, ids, ziel, ...rest] = process.argv.slice(2), o = Object.fromEntries(rest.map(x => x.split("=")));
const { server, url } = await serve(0), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 800 } }), err = [];
p.on("pageerror", e => err.push(e.message)); await p.goto(url + "/skizzen/blatt.html"); await p.waitForFunction(() => window.bereit);
const r = await p.evaluate(([a, i, z, v]) => (a === "familie" ? window.familie(i, z?.[0] || 40) : window.blatt(a, i, z, v)), [art, art === "familie" ? JSON.parse(ids) : ids.split(","), o.zeiten?.split(",").map(Number), o.variante === undefined ? undefined : +o.variante]).catch(e => ({ fehler: [e.message] }));
if (r.w) { await p.setViewportSize({ width: Math.min(r.w, 4000), height: Math.min(r.h, 4000) }); await p.locator("canvas").screenshot({ path: ziel, animations: "disabled" }); }
await b.close(); server.close(); console.log(ziel, r.w + "x" + r.h); for (const f of [...err, ...r.fehler]) console.log("FEHLER", f); process.exit(err.length || r.fehler.length ? 1 : 0);
