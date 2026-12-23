import {readFileSync as r} from "node:fs";
for (const i of ["klo","pinguine","kuh"]) { const b=`/home/user/tb-${i}/js/inhalte/`; 
 const ex=new Set([...r(b+"zeichnen.js","utf8").matchAll(/export \{([^}]*)\}/g)].flatMap(m=>m[1].split(",").map(x=>x.trim().split(" as ").pop())));
 const s=r(b+`tore/${i}/bild.js`,"utf8"), rest=s.slice(s.indexOf("zeichnen.js"));
 const n=new Set([...rest.matchAll(/(?:const|let|function|,)\s*\[?\s*([A-Za-z_]\w*)\s*(?==[^=>]|=\s|\()/g)].map(m=>m[1]));
 console.log(i,s.length,[...n].filter(x=>ex.has(x)), [...rest.matchAll(/(\w+) =>/g)].map(m=>m[1]).filter(x=>ex.has(x)));
 s.split("\n").forEach((l,k)=>l.length>180&&console.log(" lang",k+1,l.length)); }
