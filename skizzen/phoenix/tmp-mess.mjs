import { serve } from "../../tools/serve.mjs"; import { chromium } from "playwright";
const l=process.argv.slice(2), {server,url}=await serve(0), b=await chromium.launch();
const p=await b.newPage({viewport:{width:1280,height:720}}); await p.goto(url+"/skizzen/"); await p.waitForFunction(()=>window.S);
for(const n of l) if(n.endsWith(".js")) await p.evaluate(n=>S.laden(n),n);
const r=await p.evaluate(l=>{const o={seite:0,chars:["kalle","nala"],pos:[460,700],arena:"stadion"},v=l.map(()=>[]);for(let k=0;k<12;k++)l.forEach((x,i)=>{const m=S.messen(x,o);if(k)v[i].push(m)});return l.map((x,i)=>{const s=v[i].sort((a,b)=>a-b);return x.split("/").pop()+" min "+s[0].toFixed(2)+" q25 "+s[3].toFixed(2)})},l);
console.log(r.join("\n")); await b.close(); server.close();
