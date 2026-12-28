// Plastische Teile an Hauswänden: Sockel, Dachkante, Fallrohr, Haustür, Balkon. Lage und Zahl sind geschätzt
import {hash2} from './route.js';import {C} from './geo.js';
const {hypot,atan2,max,min,floor,round,abs}=Math;
// Putz- und Steinfarben, wie sie im Stadtbild vorkommen: gedeckt, nie reinweiß
const PUTZ=['#d6cbb2','#c9c2b4','#d3c6a4','#c2c0b8','#bdb5a3','#d0b994','#b3b9ae','#c7b09a','#a9aaa6','#d9d0bd','#bfa583','#cabfa9','#b7a894','#d2c9bd'].map(C);
const KLASSE=[.94,.92,.80,.94,.88,.86,.86,.90];
const HELL=['#d9d8d2','#e3ddcc','#dcd3b8','#cfd0cc','#e0cf9c','#d6c08c','#e6e3da','#c4c8c9','#d9c7ae','#c9cfc4'].map(C);
export function wandfarbe(st,a,b,hell){if(hell&&st!==2&&st!==4){const p=HELL[floor(a*9.99)],k=(.94+b*.12)*(KLASSE[st]||.9)*1.12;return p.map(v=>min(1,v*k))}const k=1.18*(.90+b*.16)*(KLASSE[st]||.9);if(st===2){const v=.70+a*.26;return[v,v*.97,v*.95]}if(st===4){const v=.76+a*.20;return[v,v,v*.98]}const p=PUTZ[floor(a*13.99)];return p.map(v=>min(1,v*k*1.12))}
const TUER=['#4a3324','#2f3d36','#5c6166','#6b2f28','#e2dfd6','#31404f'].map(C),BR=['#c9ccca','#8b9aa3','#a3957f','#7f8a78','#b9b2a4','#94685a'].map(C),GRAU=[.40,.41,.42],ROHR=[.46,.47,.48];
// h: p Grundriss im Umlaufsinn, y Boden, yt Traufe, sock Höhe Laden, st Stil, fl Geschosse, col, dn Abstand zum Gleis, dach, rx/rz Gleispunkt
export function zier(b,h){if(h.dn>150||h.st<0||h.st===6&&h.dn>60)return;const p=h.p,n=p.length,w0=hash2(p[0][0]*3|0,p[0][1]*7|0);const nah=h.dn<95,B=b('beton'),M=b('metall'),Q=b('matt');const so=h.col.map(v=>v*.46);let tuer=false;
  for(let i=0;i<n;i++){const a=p[i],e=p[(i+1)%n],dx=e[0]-a[0],dz=e[1]-a[1],l=hypot(dx,dz);if(l<.9)continue;const ux=dx/l,uz=dz/l,nx=-uz,nz=ux,hd=atan2(ux,-uz),mx=(a[0]+e[0])/2,mz=(a[1]+e[1])/2;
    const an=(t,o)=>[a[0]+ux*t+nx*o,a[1]+uz*t+nz*o],kasten=(G,t,o,y,d,H,L,c,op)=>{const q=an(t,o);G.box(q[0],y,q[1],d,H,L,hd,c,op||{boden:1})};
    if(!h.laden)kasten(B,l/2,.02,h.y-.9,.10,1.42,l+.09,so,{uv:.3});
    if(h.dach==='f'){kasten(M,l/2,.03,h.yt-.16,.24,.24,l+.28,GRAU)}else if(h.dach==='w'){kasten(B,l/2,.10,h.yt-.22,.30,.24,l+.42,h.col.map(v=>v*.92));if(nah)kasten(M,l/2,.32,h.yt-.02,.13,.11,l+.5,ROHR)}
    if(!nah)continue;const w=hash2(mx*5|0,mz*3|0);
    if(l>4.5&&w<.62)kasten(M,.28,.09,h.y,.085,h.yt-h.y-.05,.085,ROHR);
    const zx=h.rx-mx,zz=h.rz-mz,zd=hypot(zx,zz)||1,zu=(zx*nx+zz*nz)/zd;
    let tt=-9;if(!tuer&&!h.laden&&zu>.5&&l>5){tuer=true;const ach=max(1,round(l/2.6)),k=floor(ach*(.3+.4*w));tt=(k+.0)*l/ach+(k?0:.95);tt=min(l-1,max(1,tt));const c=TUER[floor(w0*5.99)];kasten(B,tt,.03,h.y-.05,.10,2.62,1.62,h.col.map(v=>min(1,v*1.12)));kasten(Q,tt,.07,h.y+.10,.08,2.22,1.12,c);kasten(b('fensterd'),tt+.0,.115,h.y+1.18,.02,.85,.62,[.10,.12,.14]);kasten(M,tt,.55,h.y+2.62,1.15,.09,2.0,GRAU);kasten(B,tt,.45,h.y-.35,.95,.42,1.7,[.50,.49,.47])}
    // Balkone am Fensterraster, Achse 2,6 m
    if(h.fl>=3&&(h.st===1||h.st===0||h.st===3&&false)&&w0<.42&&l>9&&w>.35){const ach=max(1,round(l/2.6)),br=l/ach,c=BR[floor(w0*31)%6],sch=2+floor(w*2);for(let k=1;k<ach-1;k+=sch){const t=(k+.5)*br;if(abs(t-tt)<2)continue;for(let f=1;f<h.fl;f++){const y=h.y+h.sock+f*3.2+.10;if(y>h.yt-2)break;kasten(B,t,.62,y-.14,1.25,.15,2.3,[.62,.61,.59]);kasten(Q,t,1.22,y+.10,.045,.88,2.3,c);for(const s of[-1,1])kasten(Q,t+s*1.13,.62,y+.10,1.2,.88,.045,c);kasten(M,t,1.22,y+.98,.06,.05,2.36,ROHR)}}}}}
// Dachrinne und Fallrohr am Satteldach: Trauflinie von A nach B
export function rinne(b,A,B,h){const l=hypot(B[0]-A[0],B[2]-A[2]);b('metall').box((A[0]+B[0])/2,A[1]-.10,(A[2]+B[2])/2,.14,.12,l,atan2((B[0]-A[0])/l,-(B[2]-A[2])/l),ROHR,{boden:1})}
// Hohe Fenster mit Strebepfeilern an langen Backsteinwänden
export function kirchfenster(b,p,y,yt){for(let i=0;i<p.length;i++){const a=p[i],e=p[(i+1)%p.length],dx=e[0]-a[0],dz=e[1]-a[1],l=hypot(dx,dz);if(l<6)continue;const ux=dx/l,uz=dz/l,nx=-uz,nz=ux,hd=atan2(ux,-uz),n=floor(l/4.6),br=l/n,H=min(5.6,(yt-y)*.56);const K=(m,t,o,v,d,h,L,c)=>b(m).box(a[0]+ux*t+nx*o,y+v,a[1]+uz*t+nz*o,d,h,L,hd,c,{boden:1,uv:.4});for(let k=0;k<n;k++){const t=(k+.5)*br;K('fensterd2',t,.03,2.3,.08,H,1.35,[.08,.09,.11]);for(const s of[-1,1]){K('sandst',t+s*.76,.06,2.2,.16,H+.2,.18,[.8,.78,.74])}K('sandst',t,.06,2.12,.2,.16,1.9,[.8,.78,.74]);K('sandst',t,.06,2.3+H,.16,.2,1.7,[.8,.78,.74]);K('fensterd',t,.085,2.3,.03,H,.06,[.3,.3,.3]);if(k)K('ziegel',k*br,.22,-.6,.5,(yt-y)*.82,.62,[1,1,1])}}}
