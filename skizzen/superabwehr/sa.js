import * as L from "./lib.js"; import { drawSuperTrail, BALL_KLEID } from "/js/ui/render/super-trails.js"; import { SUPERS } from "/js/content/config.js";
const {shape,box,ell,poly,glow,INK,TAU,drawBall,drawHead}=L;
export const S=.9, OY=14, VX=1280/S;
// weiche Bahn durch Punkte [x,y,z]
export function spl(P,n=16){const o=[];for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],d=P[i+1],e=P[Math.min(P.length-1,i+2)];for(let k=0;k<n;k++){const t=k/n,f=j=>.5*((2*b[j])+(d[j]-a[j])*t+(2*a[j]-5*b[j]+4*d[j]-e[j])*t*t+(3*b[j]-a[j]-3*d[j]+e[j])*t*t*t);o.push([f(0),f(1),(b[2]||0)*(1-t)+(d[2]||0)*t]);}}o.push([...P.at(-1).slice(0,2),P.at(-1)[2]||0]);return o;}
export function arm(c,P,w0,w1,col,sub,side=1,o={}){const Q=spl(P,o.n||44),N=Q.length,w=i=>w0+(w1-w0)*(i/N)**(o.pow||.8);
 const step=Q.slice(1).map((q,i)=>({i:i+1,z:q[2]})).sort((a,b)=>a.z-b.z||a.i-b.i);
 const seg=(i,wd,f,cap)=>{let a=Q[i-1],b=Q[i];if(cap==="butt"){const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,e=w(i)*.08/l,dx=(b[0]-a[0])*e,dy=(b[1]-a[1])*e;a=[a[0]-dx,a[1]-dy];b=[b[0]+dx,b[1]+dy];}c.lineCap=cap;c.strokeStyle=f;c.lineWidth=wd;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke();};
 // Spitze
 const e=Q[N-1];
 for(const {i} of step){ if(i===N-1)seg(i,w(i)+11,INK,"round");seg(i,w(i)+11,INK,"butt");seg(i,w(i),col,"round");
  const a=Q[i-1],b=Q[i],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l*side,ny=(b[0]-a[0])/l*side;
  c.lineCap="round";c.strokeStyle=sub;c.lineWidth=w(i)*.3;c.beginPath();c.moveTo(a[0]+nx*w(i)*.33,a[1]+ny*w(i)*.33);c.lineTo(b[0]+nx*w(i)*.33,b[1]+ny*w(i)*.33);c.stroke();
  c.strokeStyle="rgba(255,255,255,.28)";c.lineWidth=w(i)*.12;c.beginPath();c.moveTo(a[0]-nx*w(i)*.3,a[1]-ny*w(i)*.3);c.lineTo(b[0]-nx*w(i)*.3,b[1]-ny*w(i)*.3);c.stroke();
 }
 c.fillStyle=o.dot||"#fff";let d=0;for(let i=1;i<N-1;i++){const a=Q[i-1],b=Q[i],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;d+=l;if(d>w(i)*.72&&(b[2]||0)>=(o.dz??-9)){d=0;const nx=-(b[1]-a[1])/l*side,ny=(b[0]-a[0])/l*side;c.beginPath();c.arc(b[0]+nx*w(i)*.34,b[1]+ny*w(i)*.34,w(i)*.12,0,TAU);c.fill();}}
}
/** Arm mit Knoten: Ansatz a, Mitte m, Knotenort k, Drehung */
export function knoten(c,base,k,rot,s,w0,w1,col,sub,side,o){const R=([x,y,z])=>[k[0]+(x*Math.cos(rot)-y*Math.sin(rot))*s,k[1]+(x*Math.sin(rot)+y*Math.cos(rot))*s,z];
 arm(c,[...base,...[[0,80,0],[4,36,2],[-34,-14,2],[-14,-62,1],[36,-52,3],[46,4,3],[4,34,3],[-46,26,1],[-50,-12,0],[-8,-16,0],[34,-34,0],[66,-84,0],[92,-104,0]].map(R)],w0,w1,col,sub,side,{n:26,...o});}
export function flug(c,fx,f,r,o={}){const pts=[];const n=o.n||34;for(let i=0;i<=n;i++){const [x,y]=f(1-i/n*(o.len||1));pts.push({x,y,r,fx,id:200-i,age:i*.5/n*(o.kurz||1),a:1});}
 const b={x:pts[0].x,y:pts[0].y,r,fx,fxO:1,fxT:.4,fxP:o.p||0,alpha:1,vx:(pts[0].x-pts[2].x)*40,vy:(pts[0].y-pts[2].y)*40};
 glow(c,b.x,b.y,r*4,o.rgb||"255,240,200",.55);drawSuperTrail(c,b,pts,1.1,true);drawBall(c,o.skin||"klassik",b.x,b.y,r,.6,1,null,{t:1});if(BALL_KLEID[fx]){c.save();c.translate(b.x,b.y);BALL_KLEID[fx](c,r*1.12);c.restore();}}
export const bz=(a,b,d)=>t=>{const u=1-t;return[u*u*a[0]+2*u*t*b[0]+t*t*d[0],u*u*a[1]+2*u*t*b[1]+t*t*d[1]];};
export function anzeige(c,zeit,k,n,lab,rek,ch){c.save();c.setTransform(1,0,0,1,0,0);
 const p=(x,y,w,h,f)=>{c.beginPath();c.roundRect(x,y+4,w,h,h/2);c.fillStyle="rgba(8,14,40,.35)";c.fill();c.beginPath();c.roundRect(x,y,w,h,h/2);c.fillStyle="rgba(8,14,40,.93)";c.fill();};
 p(24,18,150,54);c.lineWidth=7;c.strokeStyle="rgba(255,255,255,.18)";c.beginPath();c.arc(54,45,14,0,TAU);c.stroke();c.strokeStyle="#ff5a4d";c.beginPath();c.arc(54,45,14,-Math.PI/2,-Math.PI/2+TAU*k);c.stroke();L.txt(c,zeit,114,47,32,"#fff",{line:0});
 p(186,18,212,54);L.txt(c,n,238,47,36,"#ffe14d",{line:0});L.txt(c,lab,276,47,22,"#fff",{line:0,al:"left"});
 p(410,18,166,54);L.txt(c,rek,493,47,20,rek[0]==="N"?"#5effc8":"#c9d6ff",{line:0});c.restore();}
export function knall(c,x,y,r,f="#fff"){shape(c,L.star(x,y,r,r*.62,11,.2),f,INK,5);}
