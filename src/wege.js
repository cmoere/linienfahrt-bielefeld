// Fahrwege abseits des Regelgleises: Zufahrten und Abzweige anderer Linien, Wendeanlagen, Gleiswechsel. Alle Wege folgen den Gleisen aus dem Datensatz.
import {bhPunkte,BHWEG} from './linie4.js';import {LN} from './linie.js';import {clamp,lerp} from './route.js';
const {sin,cos,atan2,hypot,min,max,abs,round,floor,PI}=Math;
const wrap=a=>atan2(sin(a),cos(a));
const glatt=(A,r,a=0,b=A.length)=>{const B=Float64Array.from(A);for(let i=a;i<b;i++){let s=0,n=0;const q=min(r,i,A.length-1-i);for(let k=-q;k<=q;k++){s+=B[i+k];n++}A[i]=s/n}return A};
const len=P=>{let l=0;for(let i=1;i<P.length;i++)l+=hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);return l};
// Gleise aus dem Netz aneinanderhängen: Start p, Richtung dir, bis zur Länge L
export function kette(R,p,dir,L,nur){let P=[p],l=0;const da=new Set();for(let k=0;k<12&&l<L;k++){const e=P[P.length-1];let b=null;R.netz.forEach((n,i)=>{if(da.has(i)||nur&&!nur.includes(i))return;for(const q of[n.p,[...n.p].reverse()]){const D=hypot(q[0][0]-e[0],q[0][1]-e[1]);if(D>1.8)continue;const j=min(3,q.length-1),m=hypot(q[j][0]-q[0][0],q[j][1]-q[0][1])||1,c=((q[j][0]-q[0][0])*dir[0]+(q[j][1]-q[0][1])*dir[1])/m;if(c>.7&&(!b||D-c*.5<b.w))b={w:D-c*.5,q,i}}});if(!b)break;da.add(b.i);for(const q of b.q.slice(1)){const z=P[P.length-1],m=hypot(q[0]-z[0],q[1]-z[1]);if(m<.05)continue;l+=m;P.push(q);if(l>L)break}const a=P[P.length-2],z=P[P.length-1],m=hypot(z[0]-a[0],z[1]-a[1])||1;dir=[(z[0]-a[0])/m,(z[1]-a[1])/m]}return{P,l,da:[...da]}}
const fein=P=>{const c=[0];for(let i=1;i<P.length;i++)c.push(c[i-1]+hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const L=c[c.length-1],o=[];for(let q=0,j=0;q<=L;q++){while(j<P.length-2&&c[j+1]<q)j++;const t=(q-c[j])/((c[j+1]-c[j])||1);o.push([lerp(P[j][0],P[j+1][0],t),lerp(P[j][1],P[j+1][1],t)])}return o};
// Punkte eines Hauptgleises von a nach b (auch rückwärts)
export const stueck=(R,d,a,b)=>{const G=R.gl[d],o=[];a=clamp(round(a),0,G.n-1);b=clamp(round(b),0,G.n-1);for(let u=a;a<=b?u<=b:u>=b;u+=a<=b?1:-1)o.push([G.x[u],G.z[u]]);return o};
// Neuer Weg in den Koordinaten des Gleises d. vorn: Punkte vor u (Zufahrt), hinten: Punkte ab u (Abzweig)
export function umweg(R,d,{u,vorn,hinten,tempo=20,y,mehr=0}){const G=R.gl[d];u=round(u);const HP=hinten&&fein(hinten);const n=hinten?u+HP.length+mehr:G.n;const W={d,n,umweg:true,uj:vorn?u:null,ub:hinten?u:null};for(const k of['x','z','y','s','lim','h','k'])W[k]=new Float64Array(n);W.t=new Uint8Array(n);
  for(let i=0;i<min(n,G.n);i++){W.x[i]=G.x[i];W.z[i]=G.z[i];W.y[i]=G.y[i];W.s[i]=G.s[i];W.lim[i]=G.lim[i];W.t[i]=G.t[i]}
  const hoch=(x,z,i)=>{if(y)return y(x,z,i);return G.t[clamp(u,0,G.n-1)]?G.y[clamp(u,0,G.n-1)]:R.nebenY(x,z)};let a0=0,b0=n;
  if(vorn){const P=fein(vorn),m=P.length;a0=max(0,u-m);for(let k=0;k<m;k++){const i=u-1-k;if(i<0)break;const p=P[m-1-k];W.x[i]=p[0];W.z[i]=p[1];W.y[i]=hoch(p[0],p[1],i);W.s[i]=G.s[u]-(k+1)*d;W.lim[i]=tempo;W.t[i]=G.t[u]}for(let i=a0-1;i>=0;i--){W.x[i]=2*W.x[i+1]-W.x[i+2];W.z[i]=2*W.z[i+1]-W.z[i+2];W.y[i]=W.y[a0];W.s[i]=W.s[a0];W.lim[i]=tempo;W.t[i]=W.t[a0]}W.ua=a0}
  if(hinten){const P=HP;P.forEach((p,k)=>{const i=u+k;if(i>=n)return;W.x[i]=p[0];W.z[i]=p[1];W.y[i]=hoch(p[0],p[1],i);W.s[i]=G.s[min(u,G.n-1)]+k*d;W.lim[i]=tempo;W.t[i]=G.t[min(u,G.n-1)]});W.ue=u+P.length-1}
  const lo=vorn?max(0,a0-3):max(0,u-8),hi=vorn?min(n,u+8):n;glatt(W.x,2,lo+3,hi);glatt(W.z,2,lo+3,hi);glatt(W.y,7,lo+3,hi);let ph=0;for(let i=0;i<n;i++){const a=max(0,i-1),b=min(n-1,i+1);let h=atan2(W.x[b]-W.x[a],-(W.z[b]-W.z[a]));if(i)h=ph+wrap(h-ph);W.h[i]=ph=h}for(let i=1;i<n-1;i++)W.k[i]=(W.h[i+1]-W.h[i-1])/2;glatt(W.k,6);
  W.at=(v,o={})=>{v=clamp(v,0,n-1.001);const i=floor(v),t=v-i;o.x=lerp(W.x[i],W.x[i+1],t);o.z=lerp(W.z[i],W.z[i+1],t);o.y=lerp(W.y[i],W.y[i+1],t);o.h=lerp(W.h[i],W.h[i+1],t);o.i=i;return o};
  W.neben=(v,q,yy=0,o={})=>{W.at(v,o);o.x+=cos(o.h)*q;o.z+=sin(o.h)*q;o.y+=yy;return o};W.S=v=>{v=clamp(v,0,n-1.001);const i=floor(v);return lerp(W.s[i],W.s[i+1],v-i)};W.q=s=>G.q(s);W.steig=v=>{const i=clamp(round(v),4,n-5);return(W.y[i+4]-W.y[i-4])/8};
  // Stellen, an denen der Nebenweg ein Hauptgleis berührt oder kreuzt: [Weg u, Gleis, u dort]
  W.kon=[];const pr=(i)=>{for(const e of[1,-1]){const q=R.nahG(W.x[i],W.z[i],false,1);if(!q)return;const H=R.gl[e];let m=1e9,b=0;const s0=q.G===H?q.u:round(H.q(q.G.s[q.u]));for(let v=max(0,s0-14);v<=min(H.n-1,s0+14);v++){const D=hypot(H.x[v]-W.x[i],H.z[v]-W.z[i]);if(D<m){m=D;b=v}}if(m<2.35&&abs(H.y[b]-W.y[i])<3)W.kon.push([i,e,b])}};
  if(vorn)for(let i=a0;i<u;i+=3)pr(i);if(hinten)for(let i=u;i<=W.ue;i+=3)pr(i);return W}
// ---------- Wege der übrigen Linien durch den gemeinsamen Tunnel. Die Zuordnung der Linien zu den Gleisen folgt der Gleisbelegung am Hauptbahnhof.
export function linienwege(R){if(R._lw)return R._lw;const w=(d,a,b)=>R.weichen.find(q=>q.d===d&&q.u>a&&q.u<b);const r=u=>{const G=u[0],o=G.at(u[1]);return[[o.x,o.z],[sin(o.h),-cos(o.h)]]};
  const zu=(d,q,L)=>{const[p,f]=r([R.gl[d],q.u]);return kette(R,p,[-f[0],-f[1]],L).P.reverse()},ab=(d,q,L)=>{const[p,f]=r([R.gl[d],q.u]);return kette(R,p,f,L).P};
  const o={};const bau=(k,d,e,a,halte,ziel,l0=230,l1=230)=>{if(!e||!a)return;const A=umweg(R,d,{u:e.u,vorn:e.haupt?stueck(R,d,e.u-l0,e.u-1):zu(d,e,l0),tempo:30}),B=umweg(R,d,{u:a.u,hinten:a.haupt?stueck(R,d,a.u+1,a.u+l1):ab(d,a,l1),tempo:a.haupt?50:15});if(l1>230)for(let i=round(a.u)+80;i<B.n;i++)B.lim[i]=30;
    // Zufahrt und Abzweig zu einem Weg verbinden
    const n=B.n;for(const q of['x','z','y','s','lim','t','h','k'])for(let i=0;i<min(e.u+10,n);i++)B[q][i]=A[q][i];B.ua=A.ua;B.uj=round(e.u);B.kon=[...A.kon,...B.kon];o[k]={d,G:B,halte,ziel,ein:e,aus:a,linie:k[0]}};
  const Q=LN.off;
  const ein=(k,d,e,L=560)=>{if(e){const G=umweg(R,d,{u:e.u,vorn:zu(d,e,L),tempo:30});for(let i=max(0,round(e.u)-70);i<round(e.u);i++)G.lim[i]=15;o[k]={d,G,ein:e,sk:1,linie:LN.id}}},aus=(k,d,a,L=560)=>{if(a){const G=umweg(R,d,{u:a.u,hinten:ab(d,a,L),tempo:15});for(let i=round(a.u)+80;i<G.n;i++)G.lim[i]=30;o[k]={d,G,aus:a,sk:1,linie:LN.id==='1'?'2':LN.id}}};
  // Fahrwelten der Linien 2 bis 4 mit Nordast: die eigene Linie bleibt durchgehend auf den Hauptgleisen, fährt vor dem ersten Halt ein und hinter dem letzten aus
  const ND=R.L.l1.nord;if(ND){const L=R.linie,S0=R.stops[0],n=R.netz.length,u1=max(260,round(S0.p[1].a)-90),u2=min(R.gl[-1].n-260,round(S0.p[-1].e)+60),G1=umweg(R,1,{u:u1,vorn:stueck(R,1,u1-230,u1-1),tempo:30}),G2=umweg(R,-1,{u:u2,hinten:stueck(R,-1,u2+1,u2+230),tempo:30});o[L+'S']={d:1,G:G1,ein:{u:u1,haupt:1},sk:1,linie:L};o[L+'N']={d:-1,G:G2,aus:{u:u2,haupt:1},sk:1,linie:L};
    const j1=2*ND.j1*R.gl[1].w,j2=2*ND.j2*R.gl[-1].w,e1=w(1,j1-9,j1+9),e2=w(-1,j2-9,j2+9);
    if(L==='2'){bau('1S',1,e1,w(1,4980,5030),['Hauptbahnhof','Jahnplatz','Rathaus','Landgericht'],'Senne',230,560);bau('1N',-1,w(-1,6700+Q,6750+Q),e2,['Landgericht','Rathaus','Jahnplatz','Hauptbahnhof'],'Schildesche',560);bau('3S',1,w(1,3930,3990),w(1,4500,4530),['Jahnplatz','Rathaus'],'Dürkopp Tor 6',230,400);bau('3N',-1,w(-1,7200+Q,7240+Q),w(-1,8210+Q,8260+Q),['Rathaus','Jahnplatz','Hauptbahnhof'],'Babenhausen Süd',400);if(o['3S'])o['4S']={...o['3S'],linie:'4',ziel:'Stieghorst'};if(o['3N'])o['4N']={...o['3N'],linie:'4',ziel:'Lohmannshof'};return R._lw=o}
    const X=L==='3'?'4':'3',V=ND.weichen.map(q=>w(q[3],q[4]*R.gl[q[3]].w-9,q[4]*R.gl[q[3]].w+9)),a2=w(-1,7200+Q,7240+Q),z1=w(1,4500,4530),nah=(d,p)=>{const G=R.gl[d];let m=1e9,b=0;for(let u=0;u<G.n;u++){const e=(G.x[u]-p[0])**2+(G.z[u]-p[1])**2;if(e<m){m=e;b=u}}return{u:b}};const nE=n-ND.netz.length,zg=nah(1,R.netz[nE-2].p[0]),zr=nah(-1,R.netz[nE-1].p[0]);
    bau(X+'S',1,V[0],zg,['Hauptbahnhof','Jahnplatz','Rathaus'],X==='3'?'Dürkopp Tor 6':'Stieghorst',230,235);bau(X+'N',-1,zr,V[1],['Rathaus','Jahnplatz','Hauptbahnhof'],X==='3'?'Babenhausen Süd':'Lohmannshof',235,400);
    for(const[l,z,r]of[['1','Senne','Schildesche'],['2','Sieker','Altenhagen']]){bau(l+'S',1,e1,z1,['Jahnplatz','Rathaus'],z,230,560);bau(l+'N',-1,a2,e2,['Rathaus','Jahnplatz','Hauptbahnhof'],r,560,230)}
    if(o[X+'N'])o[X+'N'].m0=0;for(const k of['2S','2N'])if(o[k])o[k].m0=1;return R._lw=o}
  if(R.linie==='3'||R.linie==='4'){// Fahrwelt der Linien 3 und 4: die eigene Linie kommt vor dem Jahnplatz dazu, Linien 1 und 2 zweigen hinter dem Rathaus ab, die jeweils andere Linie an der August-Bebel-Straße
    const L=R.linie,X=L==='3'?'4':'3',a1=w(1,3930,3990),z1=w(1,4500,4530),a2=w(-1,7200+Q,7240+Q),z2=w(-1,8210+Q,8260+Q),n=R.netz.length,nah=(d,p)=>{const G=R.gl[d];let m=1e9,b=0;for(let u=0;u<G.n;u++){const e=(G.x[u]-p[0])**2+(G.z[u]-p[1])**2;if(e<m){m=e;b=u}}return{u:b}};
    ein(L+'S',1,a1);aus(L+'N',-1,z2);const zg=nah(1,R.netz[n-2].p[0]),zr=nah(-1,R.netz[n-1].p[0]);bau(X+'S',1,a1,zg,['Jahnplatz','Rathaus'],X==='3'?'Dürkopp Tor 6':'Stieghorst',230,235);bau(X+'N',-1,zr,z2,['Rathaus','Jahnplatz'],X==='3'?'Babenhausen Süd':'Lohmannshof',235,400);
    for(const[l,z,r,m]of[['1','Senne','Schildesche'],['2','Sieker','Altenhagen',1]]){bau(l+'S',1,{u:3640,haupt:1},z1,['Jahnplatz','Rathaus'],z,230,560);bau(l+'N',-1,a2,{u:8130+Q,haupt:1},['Rathaus','Jahnplatz'],r,560,230)}
    for(const k of[X+'N'])if(o[k])o[k].m0=0;for(const k of['2S','2N'])if(o[k])o[k].m0=1;return R._lw=o}
  bau('3S',1,w(1,3930,3990),w(1,4500,4530),['Jahnplatz','Rathaus'],'Dürkopp Tor 6',230,400);bau('3N',-1,w(-1,7200+Q,7240+Q),w(-1,8210+Q,8260+Q),['Rathaus','Jahnplatz','Hauptbahnhof'],'Babenhausen Süd',400);
  if(R.linie==='2'){// Fahrwelt der Linie 2: Linie 2 kommt vor dem Hauptbahnhof dazu, Linie 1 läuft bis zum Gleisdreieck mit
    ein('2S',1,w(1,3150,3210),230);aus('2N',-1,w(-1,8500+Q,8560+Q),230);
    bau('1S',1,{u:3010,haupt:1},w(1,4980,5030),['Hauptbahnhof','Jahnplatz','Rathaus','Landgericht'],'Senne',230,560);bau('1N',-1,w(-1,6700+Q,6750+Q),{u:8640+Q,haupt:1},['Landgericht','Rathaus','Jahnplatz','Hauptbahnhof'],'Schildesche',560,230)}
  else{
  bau('2S',1,w(1,3150,3210),w(1,4980,5030),['Hauptbahnhof','Jahnplatz','Rathaus','Landgericht'],'Sieker',230,560);bau('2N',-1,w(-1,6700,6750),w(-1,8500,8560),['Landgericht','Rathaus','Jahnplatz','Hauptbahnhof'],'Altenhagen',560);
  // Gleisdreieck am Landgericht: Züge der Linie 1 vom und zum Betriebshof Sieker
  ein('1A',1,w(1,5050,5080));ein('1C',-1,w(-1,6700,6750));aus('2B',1,w(1,4980,5030));aus('2E',-1,w(-1,6640,6690));/* letzte Fahrt bis Hauptbahnhof: Weiterfahrt ohne Fahrgäste angenommen */aus('HB',-1,w(-1,8500,8560),230);if(o.HB)o.HB.linie='1';
  }
  if(o['3S']){o['4S']={...o['3S'],linie:'4',ziel:'Stieghorst'};o['4N']={...o['3N'],linie:'4',ziel:'Lohmannshof'}}return R._lw=o}
// ---------- Wendestellen: nur dort, wo Weichen und Gleise vorhanden sind. an: Ankunftsrichtung, halt: letzter Halt, ab: erster Halt danach
export const WENDEN=[
  {id:'JEN',name:'Jenaer Straße',halt:'Brackwede Kirche',ab:'Brackwede Kirche',an:1,art:'neben',q:'Wendemöglichkeit der Linie 1 laut Wikipedia, Gleise aus OpenStreetMap'},
  {id:'BBF',name:'Brackwede Bahnhof',halt:'Brackwede Bahnhof',ab:'Brackwede Bahnhof',an:-1,art:'wechsel',q:'Wendemöglichkeit der Linie 1 laut Wikipedia, Gleise aus OpenStreetMap'},
  {id:'ADE',name:'Adenauerplatz',halt:'Adenauerplatz',ab:'Adenauerplatz',an:1,art:'stumpf',q:'Gleisanlage aus OpenStreetMap, Nutzung angenommen'},
  {id:'NWS',name:'Niederwall von Norden',halt:'Rathaus',ab:'Rathaus',an:1,art:'mitte',q:'Wendeanlage Niederwall, aus beiden Richtungen befahrbar laut Wikipedia'},
  {id:'NWN',name:'Niederwall von Süden',halt:'Landgericht',ab:'Landgericht',an:-1,art:'mitte',q:'Wendeanlage Niederwall, aus beiden Richtungen befahrbar laut Wikipedia'},
  {id:'RTF',name:'Rathaus über das Gegengleis',halt:'Landgericht',ab:'Rathaus',an:-1,art:'gegen',q:'Falschfahrt vom Niederwall in den Halt Rathaus laut Wikipedia, Signal RTH F1 im Stadtbahn-Wiki'},
  {id:'SUB',name:'Sudbrackstraße',halt:'Sudbrackstraße',ab:'Sudbrackstraße',an:-1,art:'wechsel',q:'Gleiswechsel aus OpenStreetMap, Nutzung angenommen'},
  {id:'KAT',name:'Schleife Kattenkamp',halt:'Deciusstraße',ab:'Deciusstraße',an:-1,art:'schleife',q:'Zusätzliche Wendeschleife der Linie 1 laut Wikipedia, Gleise aus OpenStreetMap'}];
const W_=(R,nr)=>R.weichen.find(w=>w.nr===nr);
// Fertige Wege einer Wendestelle für die Zuglänge L: hin (Ankunftsrichtung) bis uHalt, rueck (Gegenrichtung) ab uStart
export function wende(R,id,L){const D=WENDEN.find(w=>w.id===id);if(!D)return null;R._we=R._we||{};const key=id+L;if(R._we[key]!==undefined)return R._we[key];R._we[key]=null;const an=D.an,ab=-an,A=R.gl[an],B=R.gl[ab];const pt=(G,u)=>{const o=G.at(u);return[o.x,o.z]},f=(G,u)=>{const o=G.at(u);return[sin(o.h),-cos(o.h)]};let hin=null,uHalt,rueck,uStart,wei=[];
  if(D.art==='wechsel'){// stumpf überfahren, Führerstand wechseln, über den Gleiswechsel auf das Regelgleis der Gegenrichtung
    const[wa,wb]={BBF:['119','120'],SUB:['152','151']}[id].map(n=>W_(R,n));if(!wa||!wb)return null;uHalt=wa.u+L+9;const o=f(A,wa.u);const k=kette(R,pt(A,wa.u),[-o[0],-o[1]],60).P;const vorn=[...stueck(R,an,uHalt+40,wa.u+1),...k];rueck=umweg(R,ab,{u:wb.u,vorn,tempo:15});uStart=null;wei=[wa,wb]}
  if(D.art==='neben'){const wa=W_(R,'123'),w2=W_(R,'122'),wb=W_(R,'121');if(!wa||!w2||!wb)return null;const P=kette(R,pt(A,wa.u),f(A,wa.u),200).P,l=len(P);hin=umweg(R,an,{u:wa.u,hinten:P,tempo:15});uHalt=wa.u+min(l-5,L+34);const o=f(A,w2.u),k=kette(R,pt(A,w2.u),[-o[0],-o[1]],60).P;rueck=umweg(R,ab,{u:wb.u,vorn:[...[...P].reverse(),...stueck(R,an,wa.u-1,w2.u+1),...k],tempo:15});wei=[wa,wb,w2]}
  if(D.art==='gegen'){const wa=W_(R,'108'),wb=W_(R,'104');if(!wa||!wb)return null;const st=R.stops.find(s=>s.name==='Rathaus').p[1],P=kette(R,pt(A,wa.u),f(A,wa.u),300).P.slice();const Q=kette(R,pt(B,wb.u),f(B,wb.u),40,[wb.netz]).P.reverse();const z=Q[0];let i=P.findIndex(q=>hypot(q[0]-z[0],q[1]-z[1])<2);if(i<0)return null;const l1=len(P.slice(0,i+1)),h=[...P.slice(0,i),...Q,...stueck(R,ab,wb.u-1,st.a-6)];hin=umweg(R,an,{u:wa.u,hinten:h,tempo:15});uHalt=wa.u+len(h)-6-(st.e-st.a>L?(st.e-st.a-L)/2:0);rueck=null;uStart=R.haltU(R.stops.find(s=>s.name==='Rathaus'),ab,L);wei=[wa,wb]}
  if(D.art==='schleife'){const wa=W_(R,'154'),wb=W_(R,'153');if(!wa||!wb)return null;const k=kette(R,pt(A,wa.u),f(A,wa.u),420).P;const l=len(k);hin=umweg(R,an,{u:wa.u,hinten:[...k,...stueck(R,ab,wb.u+1,wb.u+90)],tempo:10});uHalt=wa.u+l*.5;rueck=umweg(R,ab,{u:wb.u,vorn:[...stueck(R,an,wa.u-130,wa.u-1),...k],tempo:10});wei=[wa,wb];rueck.gleich=true}
  if(D.art==='mitte'){const[na,nb]=id==='NWS'?['104','105']:['108','109'];const wa=W_(R,na),wb=W_(R,nb);if(!wa||!wb)return null;const k=kette(R,pt(A,wa.u),f(A,wa.u),300);const P=k.P,l=len(P);hin=umweg(R,an,{u:wa.u,hinten:P,tempo:15});const o=f(B,wb.u);const z=kette(R,pt(B,wb.u),[-o[0],-o[1]],300).P.reverse();/* Mittelgleis 83 m, der Zug steht zwischen beiden Einfahrten */uHalt=wa.u+22+81.5;rueck=umweg(R,ab,{u:wb.u,vorn:z,tempo:15});wei=[wa,wb]}
  if(D.art==='stumpf'){const wa=W_(R,'114'),wb=W_(R,'115');if(!wa||!wb)return null;const P=kette(R,pt(A,wa.u),f(A,wa.u),400).P,l=len(P);hin=umweg(R,an,{u:wa.u,hinten:P,tempo:15});uHalt=wa.u+l-6;const o=f(B,wb.u);const z=kette(R,pt(B,wb.u),[-o[0],-o[1]],400).P.reverse();rueck=umweg(R,ab,{u:wb.u,vorn:z,tempo:15});wei=[wa,wb]}
  if(!rueck){const q=hin.at(uHalt-L),g=B.at(uStart);return R._we[key]={...D,hin,uHalt,rueck,uStart,wei,versatz:hypot(q.x-g.x,q.z-g.z),anRichtung:an,abRichtung:ab}}
  // Startpunkt der Gegenfahrt: dort, wo jetzt der Zugschluss steht, bei der Schleife die Zugspitze
  const H=hin||A,q=H.at(D.art==='schleife'?uHalt:uHalt-L);let m=1e9;for(let i=rueck.ua;i<rueck.uj+40;i++){const e=hypot(rueck.x[i]-q.x,rueck.z[i]-q.z);if(e<m){m=e;uStart=i}}
  return R._we[key]={...D,hin,uHalt,rueck,uStart,wei,versatz:m,anRichtung:an,abRichtung:ab}}

// Betriebslagen mit gesperrter Strecke: nur an vorhandenen Wendestellen. Ohne Wendegleis fahren dort Ersatzbusse.
// Ausrücken aus dem Betriebshof Sieker auf das Gleis Richtung Innenstadt. Die Fahrt beginnt in Halle 5, der Weg liegt vor dem Anfang des Streckengleises,
// deshalb sind die Gleismeter dort negativ. Gleislage aus Stadtplan und Luftbild, Fahrweg aus den Gleisen abgeleitet
export function ausrueck(R,L){if(!R.hof)return null;if(R._aus)return{...R._aus,uStart:R._aus.a+min(70,L+3)};const P=bhPunkte(BHWEG.aus),G=R.gl[-1],z=P[P.length-1];let u=0,m=1e9;for(let v=0;v<min(700,G.n);v++){const e=hypot(G.x[v]-z[0],G.z[v]-z[1]);if(e<m){m=e;u=v}}const l=Math.ceil(len(P)),off=max(0,l-u+8);
  const X={n:G.n+off,q:s=>G.q(s)+off};for(const k of['x','z','y','s','lim','h','k','t']){const A=X[k]=new(G[k].constructor)(G.n+off);A.set(Array.from(G[k]).slice(0,G.n),off);A.fill(G[k][0],0,off)}const R2=Object.create(R);R2.gl={1:R.gl[1],[-1]:X};const W=umweg(R2,-1,{u:u+off,vorn:P,tempo:15}),smax=R.len-2;
  const V={...W,n:W.n-off,off,hof:1,uj:u,ua:W.ua-off,ub:null,at:(v,o={})=>{W.at(v+off,o);return o},neben:(v,q,y,o)=>W.neben(v+off,q,y,o),S:v=>min(smax,W.S(v+off)),q:s=>G.q(s),steig:v=>W.steig(v+off),kon:W.kon.map(([i,e,b])=>[i-off,e,e<0?b-off:b])};
  R._aus={id:'HOF',name:'Betriebshof Sieker',art:'hof',an:1,anRichtung:1,abRichtung:-1,rueck:V,a:V.ua,wei:[null,null],hin:null};return ausrueck(R,L)}
export const SZENEN2=[
  {id:'regel',name:'Regelbetrieb',text:'Alle Züge fahren nach Fahrplan.'},
  {id:'hof',name:'Ausrücken aus dem Betriebshof Sieker',hof:1,text:'Du startest in der Halle, das Tor öffnet von selbst. Hinter dem Tor geht es über das Westgleis auf die Strecke, der erste Halt mit Fahrgästen ist Prießallee.'}];
export const SZENEN=[
  {id:'regel',name:'Regelbetrieb',text:'Alle Züge fahren zwischen Schildesche und Senne.'},
  {id:'tunnel',name:'Tunnel gesperrt',w:'NWN',text:'Züge pendeln zwischen Senne und Landgericht und wenden am Niederwall. Nördlich fahren Ersatzbusse, weil es zwischen Schildesche und Tunnel kein Wendegleis für Züge aus dem Norden gibt.',sev:['Landgericht','Schildesche']},
  {id:'rathaus',name:'Tunnel gesperrt, Rathaus über das Gegengleis',w:'RTF',text:'Züge aus Senne fahren ab Landgericht über das Mittelgleis auf das Gegengleis und wenden im Halt Rathaus.',sev:['Rathaus','Schildesche']},
  {id:'sued',name:'Sperrung ab Adenauerplatz',w:'ADE',text:'Züge aus Schildesche enden am Adenauerplatz und wenden im Abstellgleis.',sev:['Adenauerplatz','Senne']},
  {id:'niederwall',name:'Sperrung ab Landgericht',w:'NWS',text:'Züge aus Schildesche enden am Rathaus und wenden im Mittelgleis Niederwall.',sev:['Rathaus','Senne']},
  {id:'brackwede',name:'Sperrung ab Brackwede Friedhof',w:'JEN',text:'Züge aus Schildesche enden an der Brackweder Kirche und wenden an der Jenaer Straße.',sev:['Brackwede Kirche','Senne']},
  {id:'pendelsued',name:'Pendelverkehr Senne bis Brackwede Bahnhof',w:'BBF',text:'Züge pendeln im Süden. Gewendet wird über den Gleiswechsel nördlich von Brackwede Bahnhof.',sev:['Brackwede Bahnhof','Schildesche']},
  {id:'nord',name:'Sperrung nördlich Sudbrackstraße',w:'SUB',text:'Züge aus Senne enden an der Sudbrackstraße und wenden über den Gleiswechsel.',sev:['Sudbrackstraße','Schildesche']},
  {id:'kattenkamp',name:'Endhalt Deciusstraße',w:'KAT',text:'Züge aus Senne wenden in der Schleife Kattenkamp.',sev:['Deciusstraße','Schildesche']}];
