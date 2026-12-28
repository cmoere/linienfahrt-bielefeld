// U-Bahnhöfe Hauptbahnhof und Jahnplatz sowie Haltestelle Rathaus. Raum, Verkleidung und Ausstattung nach Fotos der Stationen nachgebaut,
// Maße geschätzt. Licht der Hallen ist in die Eckfarben gerechnet (Leuchtenreihen als Linien längs des Bahnsteigs).
import * as THREE from 'three';
import {clamp,rng,noise} from './route.js';
import {W} from './geo.js';
import * as TX from './textures.js';import {plan} from './zugang.js';
const {sin,cos,abs,max,min,floor,round,PI,hypot,sqrt}=Math;
const {cv,tex}=TX;
// ---------- Oberflächen
const T={};
const kachel=(n,ges,fuge,o={})=>{const[c,g]=cv(ges,ges),r=rng(o.seed||3),a=ges/n;g.fillStyle=fuge;g.fillRect(0,0,ges,ges);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=o.farbe(x,y,r),v=1+(r()-.5)*(o.str||.05);g.fillStyle=`rgb(${k.map(q=>min(255,q*v|0)).join()})`;const f=o.f||1.5;g.fillRect(x*a+f/2,y*a+f/2,a-f,a-f);if(o.glanz){const G=g.createLinearGradient(x*a,y*a,x*a+a,y*a+a);G.addColorStop(0,`rgba(255,255,255,${o.glanz})`);G.addColorStop(.5,'rgba(255,255,255,0)');G.addColorStop(1,`rgba(0,0,0,${o.glanz*.8})`);g.fillStyle=G;g.fillRect(x*a+f/2,y*a+f/2,a-f,a-f)}if(o.punkte)for(let i=0;i<o.punkte;i++){const p=r();g.fillStyle=p<.5?'rgba(60,52,44,.30)':p<.8?'rgba(255,250,238,.35)':'rgba(120,80,60,.30)';g.fillRect(x*a+r()*a,y*a+r()*a,1+r()*2,1+r()*2)}}
  // Laufspuren und Flecken
  for(let i=0;i<(o.fleck||0);i++){const x=r()*ges,y=r()*ges,q=20+r()*70,G=g.createRadialGradient(x,y,0,x,y,q);G.addColorStop(0,'rgba(50,42,32,.10)');G.addColorStop(1,'rgba(50,42,32,0)');g.fillStyle=G;g.fillRect(x-q,y-q,q*2,q*2)}return tex(c)};
const CREME=[236,230,212],DUNKEL=[62,58,57];
export function bahnhofMaterial(mat,U){
  mat.hschach=U({map:kachel(16,1024,'#4a4642',{farbe:(x,y)=>(x+y)%2?DUNKEL:CREME,glanz:.10,fleck:26,f:3})});// 4,8 m
  mat.hcreme=U({map:kachel(16,1024,'#6d675d',{farbe:()=>CREME,glanz:.07,fleck:30,f:2.6,seed:5})});
  mat.hdunkel=U({map:kachel(16,512,'#2c2a29',{farbe:()=>[88,83,81],glanz:.10,f:1.6,seed:6})});
  mat.htast=U({map:(()=>{const t=kachel(4,256,'#6d675d',{farbe:()=>[224,217,198],f:2,seed:7}),g=t.image.getContext('2d');for(let y=0;y<16;y++)for(let x=0;x<16;x++){g.fillStyle='rgba(60,54,46,.42)';g.beginPath();g.arc(x*16+8,y*16+9,4.6,0,7);g.fill();g.fillStyle='rgba(255,250,235,.95)';g.beginPath();g.arc(x*16+8,y*16+7.6,3.8,0,7);g.fill()}return t})()});
  mat.hterra=U({map:(()=>{const[c,g]=cv(512,512),r=rng(11);g.fillStyle='#3a2219';g.fillRect(0,0,512,512);for(let x=0;x<16;x++){const v=.90+r()*.18;g.fillStyle=`rgb(${190*v|0},${104*v|0},${72*v|0})`;g.fillRect(x*32+1.2,2,29.6,508);const G=g.createLinearGradient(x*32,0,x*32+32,0);G.addColorStop(0,'rgba(255,220,190,.16)');G.addColorStop(1,'rgba(40,10,0,.18)');g.fillStyle=G;g.fillRect(x*32+1.2,2,29.6,508);for(let i=0;i<60;i++){g.fillStyle=r()<.5?'rgba(70,24,10,.22)':'rgba(255,190,150,.16)';g.fillRect(x*32+2+r()*27,r()*508,1+r()*3,2+r()*9)}}return tex(c)})()});
  mat.hterrazzo=U({map:kachel(4,1024,'#58524a',{farbe:(x,y,r)=>{const v=1+(r()-.5)*.05;return[176*v,165*v,148*v]},punkte:2600,f:3,fleck:34,seed:13,str:.02})});// 2,4 m
  mat.hputz=U({map:(()=>{const[c,g]=cv(512,512),r=rng(17);g.fillStyle='#d9d5cb';g.fillRect(0,0,512,512);const I=g.getImageData(0,0,512,512),d=I.data;const h=new Float32Array(512*512);for(let i=0;i<h.length;i++)h[i]=r();for(let y=0;y<512;y++)for(let x=0;x<512;x++){const at=(a,b)=>h[((y+b)&511)*512+((x+a)&511)];const v=(at(0,0)+at(1,0)+at(0,1)-at(-1,-1)-at(-2,-1)-at(-1,-2))*13;const k=(y*512+x)*4;for(let q=0;q<3;q++)d[k+q]+=v}g.putImageData(I,0,0);return tex(c)})()});
  mat.hblech=U({map:(()=>{const[c,g]=cv(256,256),r=rng(19);for(let x=0;x<8;x++){const G=g.createLinearGradient(x*32,0,x*32+32,0);G.addColorStop(0,'#5a5d60');G.addColorStop(.12,'#a9adb0');G.addColorStop(.5,'#94989b');G.addColorStop(.88,'#83878a');G.addColorStop(1,'#4a4c4f');g.fillStyle=G;g.fillRect(x*32,0,32,256)}g.fillStyle='rgba(20,20,20,.5)';g.fillRect(0,0,256,2);for(let i=0;i<260;i++){g.fillStyle=`rgba(255,255,255,${r()*.05})`;g.fillRect(r()*256,r()*256,1,20+r()*60)}return tex(c)})()});
  mat.hdecke=U({map:(()=>{const[c,g]=cv(512,512),r=rng(23);g.fillStyle='#4c4d4e';g.fillRect(0,0,512,512);for(let y=0;y<4;y++)for(let x=0;x<8;x++){const v=186+r()*10|0;g.fillStyle=`rgb(${v},${v},${v-2})`;g.fillRect(x*64+1,y*128+1,62,126)}return tex(c)})()});
  mat.hflies=U({map:kachel(16,512,'#8a8d8e',{farbe:()=>[240,242,242],glanz:.10,f:1.3,seed:41,str:.07})});// kleine glasierte Fliesen, Farbe über die Eckfarben
  mat.hgranit=U({map:kachel(2,512,'#6f7274',{farbe:()=>[205,207,210],punkte:5200,f:1.2,seed:43,str:.03})});// Granit
  mat.hglatt=U({dunkel:1})}
// Sandstein für das Rathaus (Tageslicht)
export function sandstein(){const[c,g]=cv(512,512),r=rng(29);g.fillStyle='#6f654f';g.fillRect(0,0,512,512);for(let y=0;y<6;y++){let x=-(y%2)*60;while(x<512){const w=110+(r()*4|0)*8,v=.92+r()*.14;g.fillStyle=`rgb(${186*v|0},${168*v|0},${124*v|0})`;g.fillRect(x+1.5,y*85.3+1.5,w-3,82.3);for(let i=0;i<220;i++){g.fillStyle=r()<.5?'rgba(90,70,40,.13)':'rgba(255,245,215,.13)';g.fillRect(x+r()*w,y*85.3+r()*83,1+r()*4,1+r()*2)}x+=w}}return tex(c)}
// ---------- Halle: Zeichenhilfen in Gleiskoordinaten (u längs, q quer, y über Schiene)
const lam=(L,q,y,nq,ny)=>{let e=L.amb;for(const l of L.l){const a=l[0]-q,b=l[1]-y,d=hypot(a,b)||.01,k=max(0,(a*nq+b*ny)/d*.82+.18);e+=l[2]*k/(d*.62+.55)}return e};
export function halle(b,G,L){const P=(u,q,y)=>{const o=G.at(u,{});return[o.x+cos(o.h)*q,o.y+y,o.z+sin(o.h)*q]};
  const farb=(q,y,nq,ny,f,u)=>{const e=min(1.25,lam(L,q,y,nq,ny))*(L.mod?L.mod(u,q,y):1);return[f[0]*e*L.ton[0],f[1]*e*L.ton[1],f[2]*e*L.ton[2]]};
  const H={P,G,L,farb,
    // Fläche zwischen zwei Längslinien; a,e: u→[q,y]; Normale quer/hoch
    band(m,u0,u1,a,e,n,f=W,uv=[2.4,2.4],schritt=2,teil=1){const M=b(m),k=M.i.length,N=max(1,Math.ceil((u1-u0)/schritt)),i0=M.p.length/3;for(let i=0;i<=N;i++){const u=u0+(u1-u0)*i/N,A=a(u),E=e(u),h=G.at(u,{}).h,l=hypot(E[0]-A[0],E[1]-A[1]);for(let j=0;j<=teil;j++){const t=j/teil,q=A[0]+(E[0]-A[0])*t,y=A[1]+(E[1]-A[1])*t,p=P(u,q,y);const s=abs(n[1])>.7?q:l*t;M.v(...p,cos(h)*n[0],n[1],sin(h)*n[0],abs(n[1])>.7?q/uv[0]:u/uv[0],abs(n[1])>.7?u/uv[1]:(A[1]+(E[1]-A[1])*t)/uv[1],farb(q,y,n[0],n[1],f,u))}}const w=teil+1;for(let i=0;i<N;i++)for(let j=0;j<teil;j++){const c=i0+i*w+j;M.i.push(c,c+1,c+w+1,c,c+w+1,c+w)}M.richte(k)},
    boden(m,u0,u1,q0,q1,y,f=W,uv=[2.4,2.4]){const a=typeof q0==='function'?q0:()=>q0,e=typeof q1==='function'?q1:()=>q1;this.band(m,u0,u1,u=>[a(u),y],u=>[e(u),y],[0,1],f,uv,2,3)},
    decke(m,u0,u1,q0,q1,y,f=W,uv=[2.4,2.4],teil=4){const a=typeof q0==='function'?q0:()=>q0,e=typeof q1==='function'?q1:()=>q1;this.band(m,u0,u1,u=>[a(u),y],u=>[e(u),y],[0,-1],f,uv,2,teil)},
    // Wand: s=+1 zeigt nach rechts (Wand links), −1 nach links
    wand(m,u0,u1,q,y0,y1,s,f=W,uv=[2.4,2.4],teil=4){const a=typeof q==='function'?q:()=>q;this.band(m,u0,u1,u=>[a(u),y0],u=>[a(u),y1],[s,0],f,uv,2,teil)},
    // Querwand bei u: r=+1 zeigt in Fahrtrichtung des Gleises
    quer(m,u,q0,q1,y0,y1,r,f=W,uv=2.4){if(q1-q0<.02||y1-y0<.02)return;const M=b(m),k=M.i.length,h=G.at(u,{}).h,n=[sin(h)*r,0,-cos(h)*r],nx=max(1,Math.ceil((q1-q0)/1.2)),ny=max(1,Math.ceil((y1-y0)/1.2)),i0=M.p.length/3;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const q=q0+(q1-q0)*i/nx,y=y0+(y1-y0)*j/ny,e=min(1.1,L.amb*1.3+L.l.reduce((s,l)=>s+l[2]*.55/(hypot(l[0]-q,l[1]-y)*.62+.7),0));M.v(...P(u,q,y),...n,q/uv,y/uv,f.map((c,z)=>c*e*L.ton[z]))}const w=nx+1;for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const c=i0+j*w+i;M.i.push(c,c+1,c+w+1,c,c+w+1,c+w)}M.richte(k)},
    // Kasten, je Seite nach Licht getönt
    box(m,u,q,y,w,h,l,f,e){const o=G.at(u,{}),p=P(u,q,y),c=e===undefined?min(1.1,lam(L,q,y+h/2,0,.6)+.10):e;const M=b(m),i0=M.c.length;M.box(p[0],p[1],p[2],w,h,l,o.h,f.map((v,i)=>v*c*L.ton[i]),{boden:1});for(let i=i0;i<M.c.length;i+=3){const ny=M.n[i+1],k=ny>.5?1.12:ny<-.5?.55:.72+.22*abs(M.n[i]);M.c[i]*=k;M.c[i+1]*=k;M.c[i+2]*=k}},
    rohr(m,a,e,r,n,f,k=1){const c=min(1.1,lam(L,a[1],a[2],0,.5)+.12)*k,p=P(...a),q=P(...e);const M=b(m),i0=M.c.length;M.rohr(p,q,r,n,f.map((v,i)=>v*c*L.ton[i]),1);for(let i=i0;i<M.c.length;i+=3){const v=.72+.36*max(0,M.n[i+1])+.10*M.n[i];M.c[i]*=v;M.c[i+1]*=v;M.c[i+2]*=v}},
    saeule(m,u,q,y0,y1,r,n,f=W,hU=1.2){const M=b(m),o=G.at(u,{}),p=P(u,q,0),k=M.i.length,ny=max(2,Math.ceil((y1-y0)/.7)),i0=M.p.length/3;for(let j=0;j<=ny;j++)for(let i=0;i<=n;i++){const t=i/n*2*PI,c=cos(t),s=sin(t),y=y0+(y1-y0)*j/ny,nq=c*cos(o.h)+s*sin(o.h);let e=min(1.15,lam(L,q+nq*r,y,nq,0)*.80+.14);if(y-y0<.25)e*=.80;M.v(p[0]+c*r,p[1]+y,p[2]+s*r,c,0,s,i/n*2,y/hU,f.map((v,z)=>v*e*L.ton[z]))}const w=n+1;for(let j=0;j<ny;j++)for(let i=0;i<n;i++){const c=i0+j*w+i;M.i.push(c,c+1,c+w+1,c,c+w+1,c+w)}M.richte(k)}};return H}
const leucht=[1.9,1.86,1.72];
// Gegenstände, die in beiden U-Bahnhöfen stehen
export function notruf(H,u,q,A,welt,b){H.box('hglatt',u,q,.9,.46,2.15,.36,[.72,.045,.04]);H.box('hglatt',u,q,3.05,.50,.05,.40,[.40,.03,.03]);const t=A.get('sos',64,256,(g,w,h)=>{g.fillStyle='#b5120f';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='700 30px Barlow,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('SOS',w/2,40);g.lineWidth=4;g.strokeStyle='#fff';g.beginPath();g.arc(w/2,98,20,0,7);g.stroke();g.font='700 26px Barlow,sans-serif';g.fillText('i',w/2,100);g.fillStyle='#1c1c1e';g.fillRect(14,140,36,50);g.fillStyle='#cfd2d4';for(let i=0;i<5;i++)g.fillRect(18,146+i*5,28,2);g.fillStyle='#e8d23a';g.beginPath();g.arc(32,180,6,0,7);g.fill()});
  for(const f of[0,PI]){const o=H.G.at(u,{}),h=o.h+f,p=H.P(u,q,.98);welt.schildQ(b,p[0]-sin(h)*.185,p[1],p[2]+cos(h)*.185,h,.44,1.98,t,'uschild')}}
export function eimer(H,u,q){H.saeule('hblech',u,q,1.12,1.86,.20,12,[1.05,1.05,1.05]);H.saeule('hglatt',u,q,.9,1.12,.05,6,[.3,.3,.3]);H.saeule('hglatt',u,q,1.86,1.93,.215,14,[.13,.13,.13])}
export function bank(H,u,q,l,f=[.42,.44,.46]){H.box('hglatt',u,q,1.33,.44,.035,l,f);for(let k=-1;k<=1;k+=.5)H.box('hglatt',u+k*(l/2-.15),q,1.37,.42,.012,.02,[.2,.2,.2]);for(const e of[-1,1])H.box('hglatt',u+e*(l/2-.35),q,.9,.07,.43,.34,[.16,.16,.17])}
export function plakat(H,u,q,s,w,hp,A,welt,b,nr){const t=A.get('pl'+nr,192,128,(g,W,HH)=>{const F=[['#0b4f8a','#e9f2f8','Westfalen im Takt'],['#7a1530','#f6e7d8','Theater erleben'],['#1f5f3a','#eef5e6','Teutoburger Wald'],['#e9b21c','#23211a','Leinenmarkt'],['#2b2f6b','#dfe3ff','Abends in die Stadt'],['#c4481d','#fff3e8','Radfahren in OWL']][nr%6],r=rng(77+nr);const G=g.createLinearGradient(0,0,W,HH);G.addColorStop(0,F[0]);G.addColorStop(1,'#101418');g.fillStyle=G;g.fillRect(0,0,W,HH);g.globalAlpha=.5;for(let i=0;i<7;i++){g.fillStyle=F[1];g.beginPath();g.moveTo(r()*W,HH);g.lineTo(r()*W,HH*(.3+r()*.4));g.lineTo(r()*W,HH);g.fill();g.globalAlpha=.12+r()*.2}g.globalAlpha=1;g.fillStyle=F[1];g.font='700 21px Barlow,sans-serif';g.textAlign='left';g.fillText(F[2],12,30);g.fillRect(12,40,44,3)});
  const o=H.G.at(u,{}),h=o.h+(s>0?-PI/2:PI/2),p=H.P(u,q+s*.10,0);H.box('hglatt',u,q+s*.05,1.55,.09,hp+.15,w+.16,[.30,.31,.32]);welt.schildQ(b,p[0],p[1]+1.63,p[2],h,w,hp,t,'uschild')}
export function schildWand(H,u,q,s,name,A,welt,b,o={}){const t=A.get('uw'+name+(o.art||''),512,80,(g,w,h)=>{g.fillStyle=o.bg||'#a7a9a8';g.fillRect(0,0,w,h);if(!o.bg){g.fillStyle='rgba(255,255,255,.18)';g.fillRect(0,0,w,h/2)}g.fillStyle=o.fg||'#1d1f20';g.font='600 50px Barlow,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(name,w/2,h/2+3)});const c=H.G.at(u,{}),h=c.h+(s>0?-PI/2:PI/2),p=H.P(u,q+s*.07,2.35);H.box('hglatt',u,q+s*.03,2.30,.05,.72,3.9,[.5,.5,.5]);welt.schildQ(b,p[0],p[1],p[2],h,3.8,.60,t,'uschild')}
// Uhr: runde Scheibe, Zeiger stehen auf der Startzeit
export function uhr(H,u,q,y,A,welt,b,zeit){const h0=floor(zeit/3600)%12,m0=floor(zeit/60)%60;const t=A.get('uhr'+h0+'_'+m0,128,128,g=>{g.fillStyle='#fdfcf6';g.fillRect(0,0,128,128);g.strokeStyle='#16181a';for(let i=0;i<60;i++){const a=i/60*2*PI;g.lineWidth=i%5?1.6:5;g.beginPath();g.moveTo(64+sin(a)*(i%5?53:44),64-cos(a)*(i%5?53:44));g.lineTo(64+sin(a)*58,64-cos(a)*58);g.stroke()}const z=(a,l,w)=>{g.lineWidth=w;g.beginPath();g.moveTo(64-sin(a)*10,64+cos(a)*10);g.lineTo(64+sin(a)*l,64-cos(a)*l);g.stroke()};z((h0+m0/60)/12*2*PI,32,7);z(m0/60*2*PI,50,5)});
  const M=b('uschild');for(const f of[1,-1]){const o=H.G.at(u,{}),n=[sin(o.h)*-f,0,cos(o.h)*f],p=H.P(u-f*.09,q,y);const k0=M.i.length,i0=M.p.length/3;const r=.40,ax=[cos(o.h)*f,sin(o.h)*f];M.v(...p,...n,(t.u0+t.u1)/2,(t.v0+t.v1)/2,W);for(let i=0;i<=28;i++){const a=i/28*2*PI,c=cos(a),s=sin(a);M.v(p[0]+ax[0]*c*r,p[1]+s*r,p[2]+ax[1]*c*r,...n,t.u0+(t.u1-t.u0)*(.5+c*.49),t.v0+(t.v1-t.v0)*(.5+s*.49),W)}for(let i=1;i<=28;i++)M.i.push(i0,i0+i,i0+i+1);M.richte(k0)}
  H.rohr('hglatt',[u-.08,q,y],[u+.08,q,y],.44,24,[.10,.10,.11])}
// Treppe in +richtung aufwärts ab u, mit Wangen und Geländer
export function treppe(H,u,r,q0,q1,ho,m,o={}){const n=round(ho/.165),l=n*.29;const M='hcreme';for(let k=0;k<n;k++){const a=u+r*k*.29,e=u+r*(k+1)*.29,y0=.9+k*ho/n,y1=.9+(k+1)*ho/n;H.quer(m||M,a,q0,q1,y0,y1,-r,[.50,.49,.47]);H.boden(m||M,min(a,e),max(a,e),q0,q1,y1);H.band('hdunkel',min(a,a+r*.05),max(a,a+r*.05),()=>[q0,y1+.004],()=>[q1,y1+.004],[0,1],k===0||k===n-1?[2.2,1.8,.35]:[.55,.54,.52],[1.2,1.2],1)}
  for(const[q,s]of[[q0,-1],[q1,1]]){if(o.ohne===s)continue;const f=[.34,.35,.36];// Wange
    const M2=b_(H,o.b,'hblech');const A=H.P(u,q,.9),B=H.P(u+r*l,q,.9+ho),C=H.P(u+r*l,q,.9);for(const v of[0,1]){const c=[.55,.56,.57];v?M2.tri(A,B,C,[0,0],[4,2],[4,0],c):M2.tri(A,C,B,[0,0],[4,0],[4,2],c)}
    for(const y of[1.0,.70,.40])H.rohr('hblech',[u,q,.9+y],[u+r*l,q,.9+ho+y],y>.9?.028:.016,7,[1.0,1.0,1.0]);for(let k=0;k<=n;k+=4)H.rohr('hblech',[u+r*k*.29,q,.9+k*ho/n],[u+r*k*.29,q,1.9+k*ho/n],.022,6,[.9,.9,.9])}return l}
const b_=(H,b,m)=>b(m);
// Rolltreppe: Balustraden und Stufenband
export function rolltreppe(H,b,u,r,q,ho){const l=ho/.577,w=.62;for(const s of[-1,1]){const M=b('hblech'),P=H.P,qa=q+s*w,qi=q+s*(w-.10);const y=(t)=>.9+ho*t;for(const[qq,n]of[[qa,s],[qi,-s]]){const p=[P(u-r*1,qq,.9),P(u,qq,.9),P(u+r*l,qq,.9+ho),P(u+r*l,qq,.9+ho+.95),P(u,qq,1.85),P(u-r*1,qq,1.80)];const e=min(1,lam(H.L,qq,1.6,n,0)*.8+.1),c=[.62*e,.63*e,.64*e];const k=M.i.length;const h=H.G.at(u,{}).h,N=[cos(h)*n,0,sin(h)*n],i=p.map((v,j)=>M.v(...v,...N,j*.4,v[1]/2.4,c));M.i.push(i[0],i[1],i[4],i[0],i[4],i[5],i[1],i[2],i[3],i[1],i[3],i[4]);M.richte(k)}
    H.rohr('hglatt',[u-r*1.05,q+s*(w-.05),1.86],[u,q+s*(w-.05),1.89],.045,8,[.05,.05,.055]);H.rohr('hglatt',[u,q+s*(w-.05),1.89],[u+r*l,q+s*(w-.05),1.89+ho],.045,8,[.05,.05,.055])}
  const n=round(ho/.2);H.boden('hblech',min(u-r*1,u),max(u-r*1,u),q-w+.1,q+w-.1,.905,[.7,.7,.7],[.6,.6]);for(let k=0;k<n;k++){const a=u+r*k*l/n,e=u+r*(k+1)*l/n;H.quer('hblech',a,q-w+.1,q+w-.1,.9+k*ho/n,.9+(k+1)*ho/n,-r,[.42,.42,.43],.5);H.boden('hblech',min(a,e),max(a,e),q-w+.1,q+w-.1,.9+(k+1)*ho/n,[.62,.62,.63],[.5,.5]);H.band('hglatt',min(a,a+r*.03),max(a,a+r*.03),()=>[q-w+.1,.905+(k+1)*ho/n],()=>[q+w-.1,.905+(k+1)*ho/n],[0,1],[.9,.72,.05],[1,1],1)}return l}
// Bahnsteigkante und Belag. m: +1 Kante links (Bahnsteig rechts davon), −1 umgekehrt
export function kante(H,u0,u1,K,s,art){const k=typeof K==='function'?K:()=>K;const st=(m,a,e,y,f,uv)=>H.boden(m,u0,u1,u=>s>0?k(u)+a:k(u)-e,u=>s>0?k(u)+e:k(u)-a,y,f,uv);
  H.wand('ub',u0,u1,u=>k(u),-.2,.80,-s,[.62,.60,.57],[4,4],2);H.wand('hglatt',u0,u1,u=>k(u)-s*.03,.78,.9,-s,[.80,.78,.72],[1,1],1);
  if(art==='hbf'){st('hcreme',-.03,.90,.9,[1.08,1.08,1.06],[4.8,4.8]);st('hdunkel',.90,1.20,.9,W,[4.8,4.8]);st('htast',1.20,1.80,.902,W,[.6,.6]);return 1.80}
  st('hputz',-.03,.34,.9,[1.02,.99,.90],[1.2,1.2]);st('htast',.34,.46,.902,[.72,.70,.66],[.6,.6]);st('hterrazzo',.46,.80,.9,[1.18,1.16,1.12],[2.4,2.4]);return .80}
const stummel=(H,b,u,r,q0,q1)=>{ // zweiter Tunnelmund: kurzer dunkler Schacht
  const a=r>0?u:u-16,e=r>0?u+16:u;const f=[.16,.155,.15];const D={...H.L,l:[],amb:.10};const K=halle(b,H.G,D);K.boden('us',a,e,q0,q1,-.16,W,[2.6,2.6]);K.wand('ub',a,e,q0,-.2,5,1,W,[4,4],1);K.wand('ub',a,e,q1,-.2,5,-1,W,[4,4],1);K.decke('ub',a,e,q0,q1,5,W,[5,5],1);const L2={amb:.004,l:[],ton:[1,1,1]};halle(b,H.G,L2).quer('hglatt',r>0?e:a,q0,q1,-.3,5,-r)};
// ---------- Hauptbahnhof
// Lage des zweiten Gleises der Ebene −2 (nach OpenStreetMap) und der Wand gegenüber, quer zum Gleis G
export function hbfMass(R,G,s,u0,u1){const nq=new Map();const NZ=R.hbf34?[{t:1,l:-2,p:R.hbf34}]:R.netz;for(let u=u0;u<=u1;u+=4){const o=G.at(u,{});let m=99,q=-4.2;for(const n of NZ){if(!n.t||n.l!==-2)continue;for(let i=1;i<n.p.length;i++){const[a,e]=[n.p[i-1],n.p[i]],l=hypot(e[0]-a[0],e[1]-a[1])||1,t=clamp(((o.x-a[0])*(e[0]-a[0])+(o.z-a[1])*(e[1]-a[1]))/l/l,0,1),x=a[0]+(e[0]-a[0])*t-o.x,z=a[1]+(e[1]-a[1])*t-o.z,D=hypot(x,z),qq=(x*cos(o.h)+z*sin(o.h))*s;if(D<m&&qq<-3&&qq>-7){m=D;q=qq}}}nq.set(u,min(-3.75,q))}
  const nb=u=>{const a=u0+floor((clamp(u,u0,u1-.01)-u0)/4)*4,x=nq.get(a)??-4.2,y=nq.get(a+4)??x;return x+(y-x)*(u-a)/4};return{nb,GW:u=>nb(u)-6.5}}
export function hauptbahnhof(welt,b,Bs,h0){const{R,atlas:A}=welt,{st,d}=Bs,G=R.gl[d],p=st.p[d],{u0,u1}=h0,oben=d<0,s=p.seite,um=(p.a+p.e)/2;
  const wl=welt.wl[d],wr=welt.wr[d];const ein=q=>s*q;// q>0 Richtung Bahnsteig
  const B0=1.30,B1=6.70;// Kante, Wand
  const MS=oben?hbfMass(R,G,s,u0,u1):null,nb=oben?MS.nb:()=>0;
  const Hh=oben?7.7:5.5,GW=oben?MS.GW:()=>-2.45,T3=plan(welt).orte.Hauptbahnhof.t3;// Wand gegenüber
  const L={amb:oben?.06:.07,ton:[1,.965,.885],l:oben?[[s*3.2,3.3,.80],[s*5.6,3.3,.48],[s*(-7.4),3.3,.80],[s*(-9.8),3.3,.42]]:[[s*3.2,3.3,.82],[s*5.7,3.3,.48],[-s*2.0,4.4,.14]],mod:u=>.90+.13*cos((u-um)*2*PI/4.5)};
  const H=halle(b,G,L);const X=f=>typeof f==='function'?(u=>s*f(u)):s*f;
  // Ausschnitt der Treppe zwischen Ebene −3 und −2: [von, bis, q0, q1] im eigenen Gleissystem
  const LU=!T3?[1e6,1e6,1e6,1e6]:(()=>{const F=T3.F;let a=1e9,e=-1e9,q0=1e9,q1=-1e9;const uu=[];for(const t of[0,.25,.5,.75,1])for(const x of[-1.1,1.1]){const p=F.ort(F.l*t,x);let m=1e9,U=0,Q=0;for(let u=u0;u<=u1;u+=.25){const o=G.at(u,{}),d=abs((p[0]-o.x)*sin(o.h)-(p[1]-o.z)*cos(o.h));if(d<m&&hypot(p[0]-o.x,p[1]-o.z)<16){m=d;U=u;Q=((p[0]-o.x)*cos(o.h)+(p[1]-o.z)*sin(o.h))*s}}a=min(a,U);e=max(e,U);q0=min(q0,Q);q1=max(q1,Q);uu.push(U)}T3.auf=uu[9]-uu[0];return[a,e,q0,q1]})(),imT=(u,q)=>u>LU[0]-1.4&&u<LU[1]+1.4&&q>LU[2]-.7&&q<LU[3]+.7;
  // Bahnsteigbelag: Kante, Schachbrettfelder im hellen Rahmen, dunkle Querstreifen
  const steig=(K,W0,m)=>{const r=kante(H,u0,u1,X(K),m*s,'hbf');const k=typeof K==='function'?K:()=>K,w=typeof W0==='function'?W0:()=>W0;const q=(u,t)=>s*(k(u)+m*t);const br=abs(w(um)-k(um));
    const C=m<0?LU:null,teile=(a,e)=>C?[[a,min(e,C[0])],[max(a,C[1]),e]].filter(t=>t[1]-t[0]>.05):[[a,e]],bei=(a,e)=>C&&min(e,C[1])-max(a,C[0])>.05?[max(a,C[0]),min(e,C[1])]:null;
    for(const[a,e]of teile(u0,u1))H.boden('hcreme',a,e,u=>q(u,r),u=>s*w(u),.898,W,[4.8,4.8]);if(C){H.boden('hcreme',C[0],C[1],u=>q(u,r),()=>s*C[3],.898,W,[4.8,4.8]);H.boden('hcreme',C[0],C[1],()=>s*C[2],u=>s*w(u),.898,W,[4.8,4.8])}
    for(let a=u0+1;a<u1-3;a+=7.2){const e=min(u1-.6,a+6);if(!bei(a,e))H.boden('hschach',a,e,u=>q(u,r+.35),u=>q(u,br-.55),.901,W,[4.8,4.8]);if(!bei(e+.45,min(u1,e+.75)))H.boden('hdunkel',e+.45,min(u1,e+.75),u=>q(u,r),u=>s*w(u),.901,W,[4.8,4.8])}};
  H.boden('us',u0-.3,u1+.3,oben?u=>min(s*(nb(u)-1.5),s*1.5):()=>min(-s*2.5,s*1.5),oben?u=>max(s*(nb(u)-1.5),s*1.5):()=>max(-s*2.5,s*1.5),-.19,[.42,.42,.42],[2.6,2.6]);
  steig(B0,B1,1);H.wand('hcreme',u0,u1,s*B1,.9,oben?Hh:Hh,-s,W,[3.2,3.2],6);H.wand('hdunkel',u0,u1,s*(B1-.01),.9,1.08,-s,W,[4.8,4.8],1);
  if(oben){steig(u=>nb(u)-1.30,GW,-1);if(R.hbf34)H.boden('us',u0,u1,u=>s*(nb(u)-1.3),u=>s*(nb(u)-1.29),-.165,[.42,.42,.42],[2.6,2.6]);{const w=u=>s*GW(u),t0=um-3.6,t1=um+3.6;H.wand('hcreme',u0,t0,w,.9,Hh,s,W,[3.2,3.2],6);H.wand('hcreme',t1,u1,w,.9,Hh,s,W,[3.2,3.2],6);H.wand('hcreme',t0,t1,w,.9,5.42,s,W,[3.2,3.2],4)}H.wand('hdunkel',u0,u1,u=>s*(GW(u)+.01),.9,1.08,s,W,[4.8,4.8],1);
    // zweites Gleis: Schotter, Schwellen, Schienen. Bei den Linien 3 und 4 ist es das Gleis stadteinwärts und wird mit der Strecke gebaut
    if(!R.hbf34)H.boden('us',u0,u1,u=>s*(nb(u)-1.3),u=>s*(nb(u)+1.3),-.12,[.55,.55,.55],[2.6,2.6]);if(!R.hbf34)for(const e of[-.5,.5]){H.boden('hglatt',u0,u1,u=>s*(nb(u)+e-.035),u=>s*(nb(u)+e+.035),.012,[1.1,1.08,1.05],[1,1]);for(const z of[-1,1])H.wand('hglatt',u0,u1,u=>s*(nb(u)+e+z*.035),-.11,.012,z*s,[.30,.20,.15],[1,1],1)}
    H.boden('us',u0,u1,u=>s*(nb(u)+1.3),()=>s*(-1.3),-.15,[.42,.42,.42],[2.6,2.6])}
  else{ // Ebene −3: Blechwand mit Lichtband
    H.boden('us',u0,u1,min(-s*2.5,-s*1.9),max(-s*2.5,-s*1.9),-.165,[.42,.42,.42],[2.6,2.6]);H.wand('hblech',u0,u1,-s*2.45,-.2,Hh,s,[.95,.96,.98],[1.6,2.8],5);H.band('hglatt',u0,u1,()=>[-s*2.43,2.62],()=>[-s*2.43,2.74],[s,0],[3.2,.62,.16],[1,1],2);H.wand('hdunkel',u0,u1,-s*2.44,-.2,.9,s,W,[4.8,4.8],2)}
  // Decke
  const LW=oben?GW:()=>-2.45;if(oben)H.decke('hdecke',u0,u1,u=>s*LW(u),()=>s*B1,Hh,[.62,.62,.63],[4,4],7);else{const f=[.58,.58,.59];for(const[a,e]of[[u0,LU[0]],[LU[1],u1]])H.decke('hdecke',a,e,u=>s*LW(u),()=>s*B1,Hh,f,[4,4],7);H.decke('hdecke',LU[0],LU[1],()=>s*LW(um),()=>s*LU[2],Hh,f,[4,4],4);H.decke('hdecke',LU[0],LU[1],()=>s*LU[3],()=>s*B1,Hh,f,[4,4],3);
    // Treppe zur Ebene −2 mit Schacht
    {const F=T3.F,GT={at:(u,o={})=>{o.x=F.x+sin(F.h)*u;o.z=F.z-cos(F.h)*u;o.y=T3.y0-.9;o.h=F.h;return o}};treppe(halle(b,GT,{amb:.40,ton:L.ton,l:[[0,4.4,.5]],mod:null}),0,1,-1.05,1.05,T3.ho,null,{b})}const yo=T3.ho+.9;for(const[q,n]of[[LU[2],1],[LU[3],-1]])H.wand('hcreme',LU[0],LU[1],s*q,Hh,yo,n*s,W,[3.2,3.2],2);for(const[u,n]of[[LU[0],1],[LU[1],-1]])H.quer('hcreme',u,min(s*LU[2],s*LU[3]),max(s*LU[2],s*LU[3]),Hh,yo,n,W,3.2)}
  // Deckel zwischen Hallenwand und Treppenschacht
  if(oben&&T3)for(const n of[1,-1])for(let u=LU[0];u<LU[1]-.01;u+=(LU[1]-LU[0])/6){const w=u+(LU[1]-LU[0])/6;const M=b('hcreme'),A=H.P(u,s*(LU[2]-.05),.9),B=H.P(w,s*(LU[2]-.05),.9),C=H.P(w,s*(GW(w)+.02),.9),D=H.P(u,s*(GW(u)+.02),.9),t=[[0,0],[.6,0],[.6,.3],[0,.3]],c=[.62,.6,.55];n>0?(M.tri(A,B,C,t[0],t[1],t[2],c),M.tri(A,C,D,t[0],t[2],t[3],c)):(M.tri(A,C,B,t[0],t[2],t[1],c),M.tri(A,D,C,t[0],t[3],t[2],c))}
  if(oben&&T3){for(const[q,n]of[[LU[2],-1],[LU[3],1]]){for(const y of[.32,.62,.92,1.06])H.rohr('hblech',[LU[0],s*q,.9+y],[LU[1],s*q,.9+y],y>1?.03:.016,7,[1,1,1]);for(let u=LU[0];u<=LU[1]+.01;u+=(LU[1]-LU[0])/8)H.rohr('hblech',[u,s*q,.9],[u,s*q,1.96],.022,6,[.9,.9,.9])}const u=T3.auf>0?LU[0]:LU[1];for(const y of[.32,.62,.92,1.06])H.rohr('hblech',[u,s*LU[2],.9+y],[u,s*LU[3],.9+y],y>1?.03:.016,7,[1,1,1])}
  // Querwände mit Tunnelmund
  for(const[u,r]of[[u0,1],[u1,-1]]){const i=clamp(round(u),0,G.n-1),ii=clamp(i-r*3,0,G.n-1);const a=s>0?wl[ii]:wr[ii],e=s>0?wr[ii]:wl[ii];const oL=-(a+.12),oR=e+.12;const Q=(q0,q1,y0,y1,m='hcreme')=>{const x=s*q0,y=s*q1;H.quer(m,u,min(x,y),max(x,y),y0,y1,r,W,3.2)};Q(min(B1,oR),B1,-.2,Hh);Q(max(LW(u),oL),min(oR,B1),4.98,Hh);
    if(oben){const z=nb(u),z0=z-2.05,z1=min(z+2.05,oL);Q(LW(u),z0,-.2,Hh);Q(z0,z1,4.98,Hh);Q(z1,oL,-.2,Hh);if(!R.hbf34)stummel(H,b,u,-r,min(s*z0,s*z1),max(s*z0,s*z1))}else Q(LW(u),oL,-.2,Hh)}
  // Zwischengeschoss mit Brüstung, Treppe und Rolltreppe
  const mz=oben?9:0;if(oben){const y0=5.02,y1=5.42;const D=halle(b,G,{...L,amb:.20});H.decke('hblech',um-mz,um+mz,u=>s*LW(u),()=>s*B1,y0,[.62,.62,.63],[1.2,2.4],6);D.boden('hcreme',um-mz,um+mz,u=>s*LW(u),()=>s*B1,y1,[1,1,1],[4.8,4.8]);
    for(const r of[-1,1]){const u=um+r*mz,x0=min(s*LW(u),s*B1),x1=max(s*LW(u),s*B1);H.quer('hblech',u,x0,x1,y0-.25,y1+.05,r,[.75,.76,.77],2.4);for(const y of[.32,.60,.88,1.06])H.rohr('hblech',[u,x0,y1+y],[u,x1,y1+y],y>1?.032:.016,7,[.95,.95,.95]);for(let q=x0+.4;q<x1;q+=1.5)H.rohr('hblech',[u,q,y1],[u,q,y1+1.06],.024,6,[.85,.85,.85])}
    for(const q of[3.4,-7.6])for(let u=um-mz+2;u<um+mz;u+=4.5)H.box('hglatt',u,s*q,y0-.07,.34,.06,1.3,leucht,1);
    const ho=y1-.9,lt=round(ho/.165)*.29;treppe(H,um+mz+lt-.05,-1,min(s*4.3,s*6.55),max(s*4.3,s*6.55),ho,null,{b,ohne:s});const lr=ho/.577;rolltreppe(H,b,um-mz-lr+.05,1,s*5.95,ho);rolltreppe(H,b,um-mz-lr+.05,1,s*4.70,ho);
    // gegenüberliegender Bahnsteig
    const qg=u=>GW(u)+1.25;{const uu=um-mz-lt+.05,q=qg(uu);treppe(H,uu,1,min(s*(q-1.05),s*(q+1.05)),max(s*(q-1.05),s*(q+1.05)),ho,null,{b,ohne:-s})}
    // geschwungene Lamellen unter der Hallendecke, längs zum Gleis
    const M=b('hglatt');for(const[a0,a1,r]of[[um+mz+3,u1-.4,1],[um-mz-3,u0+.4,-1]]){const n=round(abs(a1-a0)/1.1);const Q0=LW(um)+.5,Q1=B1-.35;for(let q=Q0,k=0;q<Q1;q+=.62,k++){const gl=q>nb(um)-1.5&&q<1.5,gr=gl?5.62:4.35;const yu=t=>{const w=sin(q*.85+t*4.2)*.62+sin(q*2.1-t*7)*.22;const an=min(1,t*3.2+.10),ab=1;return max(gl?5.5:3.9,Hh-(Hh-gr-w-.35)*an*ab)};let vor=null;const i0=M.p.length/3,ki=M.i.length;for(let i=0;i<=n;i++){const t=i/n,u=a0+(a1-a0)*t,y=yu(t),o=G.at(u,{}),h=o.h;for(const z of[1,-1]){const N=[cos(h)*z,0,sin(h)*z];for(const[yy,hell]of[[y+.02,1],[(y+Hh)/2,.55],[Hh,.25]]){const e=(.022+.17*hell*min(1.2,lam(L,s*q,yy,0,-1)))*1.05;M.v(...H.P(u,s*q+z*.012,yy),...N,0,0,[e*1.0,e*.97,e*.93])}}}
        for(let i=0;i<n;i++)for(const z of[0,3])for(let j=0;j<2;j++){const c=i0+i*6+z+j,e=c+6;M.i.push(c,c+1,e+1,c,e+1,e)}M.richte(ki);
        const kk=M.i.length,j0=M.p.length/3;for(let i=0;i<=n;i++){const t=i/n,u=a0+(a1-a0)*t,y=yu(t);for(const z of[1,-1])M.v(...H.P(u,s*q+z*.022,y),0,-1,0,0,0,[.70,.655,.57])}for(let i=0;i<n;i++){const c=j0+i*2;M.i.push(c,c+1,c+3,c,c+3,c+2)}M.richte(kk);
        // schmale helle Kante auch von der Seite
        for(const z of[1,-1]){const k2=M.i.length,l0=M.p.length/3;for(let i=0;i<=n;i++){const t=i/n,u=a0+(a1-a0)*t,y=yu(t),h=G.at(u,{}).h;for(const yy of[y,y+.032])M.v(...H.P(u,s*q+z*.03,yy),cos(h)*z,0,sin(h)*z,0,0,[.52,.485,.42])}for(let i=0;i<n;i++){const c=l0+i*2;M.i.push(c,c+1,c+3,c,c+3,c+2)}M.richte(k2)}}}}
  // Stahlgerüste mit Walzenleuchten auf den Bahnsteigen
  const gst=(q,mm)=>{for(let u=u0+5;u<u1-3;u+=9){if(oben&&abs(u-um)<mz+11&&mm>0)continue;if(oben&&abs(u-um)<mz)continue;const f=[.075,.076,.08],qq=typeof q==='function'?q(u):q;if(imT(u,qq-1.2)||imT(u,qq)||imT(u,qq+1.2))continue;for(const e of[-.75,.75])for(const v of[-.55,.55]){H.box('hglatt',u+v,s*(qq+e),.9,.11,2.75,.11,f)}for(const v of[-.55,.55]){H.box('hglatt',u+v,s*qq,3.22,2.9,.09,.07,f);}
      for(const e of[-1.25,1.25]){H.rohr('hglatt',[u-.75,s*(qq+e),3.42],[u+.75,s*(qq+e),3.42],.17,14,[.13,.13,.135]);H.box('hglatt',u,s*(qq+e),3.235,.20,.03,1.42,leucht,1)}}};
  gst(3.75,1);if(oben)gst(u=>nb(u)-1.30-2.5,-1);
  // Pendelleuchten
  for(let u=u0+3;u<u1-1;u+=4.5)for(const q of oben?[5.9,u=>GW(u)+.8]:[5.9]){const qq=typeof q==='function'?q(u):q;if(oben&&abs(u-um)<mz+.5||imT(u,qq))continue;const y=3.35;H.saeule('hglatt',u,s*qq,y,y+.22,.17,12,[.25,.25,.26]);H.rohr('hglatt',[u,s*qq,y+.2],[u,s*qq,Hh],.012,5,[.2,.2,.2]);H.box('hglatt',u,s*qq,y-.012,.24,.015,.24,leucht,1)}
  // Ausstattung
  for(const t of[-30,-13.5,24]){const u=um+t;if(!oben&&imT(u,5.7))continue;if(u>u0+2&&u<u1-2)notruf(H,u,s*(oben&&abs(t)<22?3.3:5.7),A,welt,b)}for(const t of[-25,-3,3,27]){if(!oben&&imT(um+t,6.2))continue;bank(H,um+t,s*(oben&&abs(t)<20?3.4:6.2),2.4)}for(const t of[-28,0,20,31])if(oben||!imT(um+t,4.9))eimer(H,um+t,s*(oben&&abs(t)<22?3.2:4.9));
  if(oben)for(const t of[-31,-4,14,30]){const u=um+t;if(imT(u,GW(u)+.5)||imT(u+3,GW(u)+.9)||imT(u-3,GW(u)+1.4))continue;bank(H,u,s*(GW(u)+.5),2.4);if(t===14)notruf(H,u+3,s*(GW(u)+.9),A,welt,b);eimer(H,u-3,s*(GW(u)+1.4))}
  // Werbetafeln: zwischen den Gleisen (Ebene −2) oder an der Wand
  if(oben)for(const t of[-26,-15,15,26]){const u=um+t,q=nb(u)/2;H.box('hglatt',u,s*q,.45,.16,1.95,2.3,[.12,.12,.125]);for(const e of[-.7,.7])H.box('hglatt',u+e,s*q,-.15,.10,.62,.10,[.25,.25,.26]);}
  for(const[t,n]of[[-30,0],[-22,1],[24,2],[31,3]]){const u=um+t;plakat(H,u,s*B1,-s,2.3,1.6,A,welt,b,n);if(oben)plakat(H,u,s*GW(u),s,2.3,1.6,A,welt,b,n+2)}
  for(const t of[-26,-12,12,28]){schildWand(H,um+t,oben?s*B1:-s*2.45,oben?-s:s,'Hauptbahnhof',A,welt,b);if(oben)schildWand(H,um+t,s*GW(um+t),s,'Hauptbahnhof',A,welt,b)}
  return{H,hh:Hh}}
// ---------- Jahnplatz: Mittelbahnsteig unter flachem Tonnengewölbe, Rundstützen mit Keramik
export function jahnplatz(welt,b,Bs,h0,zeit){const{R,atlas:A}=welt,{st}=Bs,G=R.gl[1],O=R.gl[-1],{u0,u1}=h0,um=(u0+u1)/2;const NB=u=>{const v=welt.nb[1][clamp(round(u),0,G.n-1)];return v===undefined?-13:v};const nb=u=>(NB(u-6)+NB(u-3)+NB(u)+NB(u+3)+NB(u+6))/5;
  const e1=()=>-1.30,e0=u=>nb(u)+1.30,mi=u=>(e0(u)-1.30)/2,hb=u=>(-1.30-e0(u))/2;const SR=.44,SA=2.15;const qs=(u,m)=>mi(u)+m*(hb(u)-SA);const wR=2.30,wL=u=>nb(u)-2.30;
  const L={amb:.10,ton:[1,.945,.845],l:[],mod:null};const m0=mi(um),hh=hb(um);L.l=[[m0,5.75,1.35],[-1.75,3.42,.50],[nb(um)+1.75,3.42,.50]];const H=halle(b,G,L);
  // Boden
  H.boden('us',u0-.3,u1+.3,u=>nb(u)-1.5,()=>1.5,-.19,[.42,.42,.42],[2.6,2.6]);const r=kante(H,u0,u1,e1,-1,'jp');kante(H,u0,u1,e0,1,'jp');H.boden('hterrazzo',u0,u1,u=>e0(u)+r,()=>-1.30-r,.9);
  // Gewölbe zwischen den Unterzügen
  const yk=3.72,sti=2.0,N=28;const bog=(u,t)=>{const h=hb(u)-SA-SR;return[mi(u)-h*cos(t*PI),yk+.16+sti*sin(t*PI)**.86]};for(let i=0;i<N;i++){const a=i/N,e=(i+1)/N,tm=(a+e)/2;const p=bog(um,a),q=bog(um,e),l=hypot(q[0]-p[0],q[1]-p[1]),n=[(q[1]-p[1])/l,-(q[0]-p[0])/l];if(i>=12&&i<=15)continue;H.band('hputz',u0,u1,u=>bog(u,a),u=>bog(u,e),n[1]<0?n:n.map(v=>-v),W,[2.6,2.6],2,1)}
  // Lichtkanal im Scheitel
  {const p=u=>bog(u,12/N),q=u=>bog(u,16/N),yt=6.35;H.band('hputz',u0,u1,p,u=>[p(u)[0]+.18,yt],[1,-.25],[1.15,1.13,1.08],[2.6,2.6],2,1);H.band('hputz',u0,u1,u=>[q(u)[0]-.18,yt],q,[-1,-.25],[1.15,1.13,1.08],[2.6,2.6],2,1);H.decke('hblech',u0,u1,u=>p(u)[0]+.18,u=>q(u)[0]-.18,yt,[.8,.8,.8],[1,1],1);for(let u=u0+1;u<u1-1;u+=1.6)for(const e of[-.13,.13])H.box('hglatt',u,mi(u)+e,yt-.22,.10,.10,1.25,[2.6,2.5,2.25],1);for(let u=u0+.6;u<u1;u+=3.2)H.box('hglatt',u,mi(u),yt-.30,.9,.02,.02,[.5,.5,.5])}
  for(const m of[1,-1]){const Q=u=>qs(u,m),ka=m>0?u=>-1.30:e0,aus=u=>ka(u)+m*.12;// Unterzug
    H.band('hputz',u0,u1,u=>[Q(u)-m*SR,yk],u=>[Q(u)-m*SR,yk+.16],[-m,0],W,[2.6,2.6],2,1);H.decke('hputz',u0,u1,u=>min(Q(u)-m*SR,ka(u)-m*.42),u=>max(Q(u)-m*SR,ka(u)-m*.42),yk,[1,1,1],[2.6,2.6],3);
    // Leuchtenband an der Kante
    H.band('hglatt',u0,u1,u=>[ka(u)-m*.42,yk],u=>[ka(u)-m*.42,yk-.20],[-m,0],[.78,.56,.13],[1,1],2);H.decke('hglatt',u0,u1,u=>min(ka(u)-m*.42,ka(u)-m*.08),u=>max(ka(u)-m*.42,ka(u)-m*.08),yk-.20,[.80,.58,.14],[1,1],1);H.band('hglatt',u0,u1,u=>[ka(u)-m*.08,yk-.20],u=>[ka(u)-m*.08,yk+.05],[m,0],[.72,.52,.12],[1,1],2);H.band('hputz',u0,u1,u=>[ka(u)-m*.08,yk+.05],u=>[ka(u)-m*.08,5.05],[m,0],[.42,.40,.37],[2.6,2.6],2,2);
    for(let u=u0+1;u<u1-1;u+=1.9)H.box('hglatt',u,ka(u)-m*.25,yk-.245,.11,.04,1.55,[2.3,2.22,1.95],1);
    // Decke über dem Gleis, Tunnelwand hell verputzt
    const wa=m>0?()=>wR:wL;H.decke('hputz',u0,u1,u=>min(ka(u)-m*.08,wa(u)),u=>max(ka(u)-m*.08,wa(u)),5.05,[.40,.37,.34],[2.6,2.6],3);H.wand('hputz',u0,u1,wa,.55,3.95,-m,[1.12,1.10,1.04],[2.6,2.6],4);H.wand('hputz',u0,u1,wa,3.95,5.05,-m,[.50,.47,.43],[2.6,2.6],2);H.boden('us',u0,u1,u=>min(wa(u),wa(u)-m*.5),u=>max(wa(u),wa(u)-m*.5),-.165,[.42,.42,.42],[2.6,2.6]);H.wand('ub',u0,u1,wa,-.2,.55,-m,[.42,.40,.38],[4,4],1);H.band('hglatt',u0,u1,u=>[wa(u)-m*.02,.53],u=>[wa(u)-m*.02,.60],[-m,0],[.35,.33,.30],[1,1],2);
    let k=0;for(let u=u0+6;u<u1-4;u+=8.4,k++){if(k%3===1)schildWand(H,u,wa(u),-m,'Jahnplatz',A,welt,b);else plakat(H,u,wa(u),-m,2.5,1.6,A,welt,b,k+(m>0?0:3))}
    // Stützen
    for(let u=um-39;u<=um+39.1;u+=6){const q=Q(u);H.saeule('hterra',u,q,.98,yk,SR,28);H.saeule('hglatt',u,q,.9,.98,SR-.03,20,[.16,.15,.14])}
    // Querwände über den Gleisen
    for(const[u,rr]of[[u0,1],[u1,-1]]){const GG=m>0?G:O,i=m>0?clamp(round(u-rr*3),0,G.n-1):clamp(round(O.q(G.S(u-rr*3))),0,O.n-1),c=m>0?0:nb(u);const iL=m>0?welt.wl[1][i]:welt.wr[-1][i],iR=m>0?welt.wr[1][i]:welt.wl[-1][i];const a=c-iL+.03,e=c+iR-.03;const x0=m>0?-1.40:wL(u),x1=m>0?wR:e0(u)+.10;H.quer('hputz',u,max(x0,a),min(x1,e),4.98,5.06,rr,[.4,.38,.35],2.6);H.quer('hputz',u,x0,max(x0,a),-.2,5.06,rr,[.8,.78,.72],2.6);H.quer('hputz',u,min(x1,e),x1,-.2,5.06,rr,[.8,.78,.72],2.6)}}
  // Stirnseiten: breite Treppe nach oben, seitlich geschlossene Wand
  for(const[u,rr]of[[u0,1],[u1,-1]]){const c=mi(u),w=hb(u),b0=2.35;const a=c-b0,e=c+b0,ho=4.0;const F=[.98,.96,.88];H.quer('hcreme',u,e0(u),a,.9,yk+.0,rr,F,3.2);H.quer('hcreme',u,e,-1.30,.9,yk,rr,F,3.2);
    // Bogenfeld über der Öffnung
    {const M=b('hputz'),k=M.i.length,h=G.at(u,{}).h,n=[sin(h)*rr,0,-cos(h)*rr];const C=[];for(let i=0;i<=16;i++){const p=bog(u,i/16),v=C[C.length-1];if(v)for(const x of[a-.02,a+.02,e-.02,e+.02].sort((r,s)=>(r-s)*(p[0]>v[0]?1:-1)))if((x-v[0])*(x-p[0])<0){const t=(x-v[0])/(p[0]-v[0]);C.push([x,v[1]+(p[1]-v[1])*t])}C.push(p)}for(let i=0;i<C.length-1;i++){const p=C[i],q=C[i+1],in0=p[0]>a&&p[0]<e,y0=5.45;const yb=x=>x>a-.01&&x<e+.01?5.3:yk;const v=[[p[0],yb(p[0])],[q[0],yb(q[0])],[q[0],max(q[1],yb(q[0]))],[p[0],max(p[1],yb(p[0]))]].map(z=>M.v(...H.P(u,z[0],z[1]),...n,z[0]/2.6,z[1]/2.6,[.72,.69,.62]));M.i.push(v[0],v[1],v[2],v[0],v[2],v[3])}M.richte(k)}
    H.quer('hputz',u,bog(u,12/N)[0]-.05,bog(u,16/N)[0]+.05,bog(u,.44)[1]-.05,6.37,rr,[.72,.69,.62],2.6);
    const l=round(ho/.165)*.29,us=u+rr*4.5;treppe(H,us,-rr,a+.02,c+.55,ho,'hterrazzo',{b});rolltreppe(H,b,us+rr*.2,-rr,c+1.28,ho);
    // Treppenhaus hinter der Stirnwand
    const T={amb:.55,ton:L.ton,l:[[c,7.6,.9]]},K=halle(b,G,T),ue=us-rr*(l+5),lo=min(u,ue),hi=max(u,ue);const yd=x=>{const t=clamp((rr*(us-x))/l,0,1);return 5.3+min(2.4,max(0,t*ho-1.7))};
    for(const[q,s]of[[a,1],[e,-1]])K.band('hcreme',lo,hi,x=>[q,.9],x=>[q,yd(x)],[s,0],W,[3.2,3.2],1,5);K.band('hputz',lo,hi,x=>[a,yd(x)],x=>[e,yd(x)],[0,-1],[.95,.93,.88],[2.6,2.6],1,3);K.boden('hterrazzo',min(us-rr*l,ue),max(us-rr*l,ue),a,e,.9+ho);K.quer('hcreme',ue,a,e,.9+ho+2.75,max(.9+ho+2.76,yd(ue)),rr,W,3.2);K.quer('hcreme',us-rr*l,a,e,.9,.9+ho,rr,[.5,.48,.44],3.2);for(let x=us-rr*3;rr>0?x>ue+1:x<ue-1;x-=rr*2.2)K.box('hglatt',x,c,yd(x)-.05,.7,.04,.7,leucht,1)
    H.boden('hterrazzo',min(us-rr*l,us+rr*1.2),max(us-rr*l,us+rr*1.2),a,e,.8995)}
  // Uhren, Notruf, Bänke, Abfallbehälter
  for(const t of[-24,0,24]){const u=um+t;uhr(H,u,mi(u),3.55,A,welt,b,zeit);H.rohr('hglatt',[u,mi(u),3.98],[u,mi(u),6.1],.02,6,[.2,.2,.2])}
  for(const t of[-21,3,27])notruf(H,um+t,qs(um+t,1)+.0,A,welt,b);for(const t of[-9,21])notruf(H,um+t,qs(um+t,-1),A,welt,b);
  for(const t of[-27,-15,-3,9,15])for(const m of[1,-1]){const u=um+t;bank(H,u,qs(u,m)-m*.05,2.3,[.36,.25,.16]);}
  for(const t of[-33,-6,6,33])for(const m of[1,-1])eimer(H,um+t+(m>0?.75:-.75),qs(um+t,m)-m*.65);
  return{H,hh:5.05}}
// ---------- Rathaus: Glasdächer auf Stahlträgern, Rückwand aus Sandstein mit Fenstern
export function rathaus(welt,b,Bs,E0,E1,F,pt){const{st,d,hl}=Bs,s=st.p[d].seite,R=welt.R,A=welt.atlas;const hin=o=>s>0?E1(o)-.10:E0(o)+.10,vorn=o=>s>0?E0(o)+.35:E1(o)-.35;const box=(m,t,q,y,w,h,l,c,o={boden:1})=>{const f=F(t),p=pt(f,typeof q==='function'?q(f):q,y);b(m).box(p[0],p[1],p[2],w,h,l,f.h,c,o)};
  const D=24;for(let t=-hl+1;t<hl-1;t+=2){const a=F(t),e=F(t+2);const Q=(m,qa,qe,ya,ye,c=W,uv=[[0,0],[0,1],[1,1],[1,0]])=>b(m).quad(pt(a,qa(a),ya),pt(a,qe(a),ye),pt(e,qe(e),ye),pt(e,qa(e),ya),...uv,c);
    // Rückwand: Brüstung und Pfeiler aus Sandstein, dazwischen Glas
    const f=F(t+1),tt=t/3;const wand=(y0,y1)=>{const v=[[t/2.4,y0/2.4],[t/2.4,y1/2.4],[(t+2)/2.4,y1/2.4],[(t+2)/2.4,y0/2.4]];for(const z of[-.09,.09]){const q=o=>hin(o)+z,A0=[pt(a,q(a),y0),pt(a,q(a),y1),pt(e,q(e),y1),pt(e,q(e),y0)];z<0?b('sandst').quad(A0[0],A0[1],A0[2],A0[3],...v,W):b('sandst').quad(A0[3],A0[2],A0[1],A0[0],v[3],v[2],v[1],v[0],W)}const p=pt(f,hin(f),y1-.02);b('beton').box(p[0],p[1],p[2],.24,.05,2.02,f.h,[1.0,.97,.88],{boden:1})};wand(.88,abs(t+1)<D?1.75:1.95);
    if(abs(t+1)<D){wand(3.0,3.32);const pf=(round((t+hl-1)/2)%3)===0;if(pf)box('sandst',t+1,hin,1.75,.20,1.27,1.0,W);const g=[pt(a,hin(a),1.75),pt(e,hin(e),1.75),pt(e,hin(e),3.0),pt(a,hin(a),3.0)];b('glas').quad(...g,[0,0],[1,0],[1,1],[0,1],W);
      // Glasdach, zur Kante leicht ansteigend
      const y0=3.42,y1=3.86;const o0=o=>hin(o)+s*.25,o1=o=>vorn(o);b('glas').quad(...(s>0?[pt(a,o1(a),y1),pt(a,o0(a),y0),pt(e,o0(e),y0),pt(e,o1(e),y1)]:[pt(a,o0(a),y0),pt(a,o1(a),y1),pt(e,o1(e),y1),pt(e,o0(e),y0)]),[0,0],[0,1],[1,1],[1,0],[.72,.92,.90]);
      for(const z of[.0,1]){const o=F(t+z),P=pt(o,o0(o),y0-.07),Z=pt(o,o1(o),y1-.07);b('metall').rohr(P,Z,.035,6,[.20,.25,.26])}
      const p=pt(f,(o0(f)+o1(f))/2,3.56);b('metall').box(p[0],p[1],p[2],.05,.05,2.02,f.h,[.24,.29,.30],{boden:1});const l=pt(f,o1(f)+s*1.05,3.60);b('lampe').box(l[0],l[1],l[2],.10,.05,1.6,f.h,W,{boden:1})}}
  // Hauptträger mit Stützen
  for(let t=-D+3;t<D;t+=6){box('metall',t,hin,.9,.16,2.7,.16,[.20,.25,.26]);const o=F(t),q=hin(o),v=vorn(o);b('metall').rohr(pt(o,q,3.40),pt(o,v,3.72),.075,8,[.20,.25,.26]);b('metall').rohr(pt(o,q,2.6),pt(o,q-s*1.1,3.45),.045,7,[.20,.25,.26])}
  // Sitzbänke mit Lochblech
  for(const t of[-20,-12.5,-5,4,12,20]){box('metall',t,o=>hin(o)-s*.42,1.32,.44,.04,2.6,[.45,.48,.50]);box('metall',t,o=>hin(o)-s*.17,1.42,.04,.45,2.6,[.45,.48,.50]);for(const e of[-1,1])box('metall',t+e,o=>hin(o)-s*.42,.9,.06,.42,.3,[.22,.25,.26])}
  for(const t of[-28,16,30])box('metall',t,o=>hin(o)-s*.35,.9,.36,.95,.36,[.40,.43,.44]);
  // Stationsschild auf der Rückwand
  const nm=A.get('rathw',512,80,(g,w,h)=>{g.fillStyle='#f3f3ee';g.fillRect(0,0,w,h);g.fillStyle='#1b2b3a';g.font='600 52px Barlow,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('Rathaus',w/2,h/2+3)});for(const t of[-29.5,-1,29.5]){const o=F(t),p=pt(o,hin(o)-s*.13,abs(t)<D?1.12:1.2);welt.schildQ(b,p[0],p[1],p[2],o.h+(s>0?PI/2:-PI/2),3.2,.5,nm)}}
