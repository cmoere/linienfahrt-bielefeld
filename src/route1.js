// Linie 1: Strecke aus der Streckendatenbank (linie1.js). Jedes Richtungsgleis hat eigene Geometrie, Höhe, Tempo und Haltepositionen.
import {ZONE,platzStrecke} from './platz.js';
import {DS,clamp,lerp,smooth,natur} from './route.js';
import {anwenden} from './korrektur.js';import {setzeLinie} from './linie.js';import {WEIT} from './linie4.js';import {WIKI,lage,UEBERWEGE,HINWEISE,TLAMPE,KREUZLSA,FUSSLSA,WARNLICHT} from './signaldaten.js';
const {PI,sin,cos,atan2,hypot,min,max,abs,sqrt,round,floor,ceil}=Math;
const wrap=a=>atan2(sin(a),cos(a));
const glatt=(A,r,it=2)=>{const n=A.length;for(let k=0;k<it;k++){const S=new Float64Array(n+1);for(let i=0;i<n;i++)S[i+1]=S[i]+A[i];for(let i=0;i<n;i++){const q=min(r,i,n-1-i);A[i]=(S[i+q+1]-S[i-q])/(2*q+1)}}return A};
// Feines Höhenraster (Landesdaten): {q,x0,z0,w,h,b64} mit Dezimetern, -32768 = keine Daten
const RS=new WeakMap();export function raster(g){let A=RS.get(g);if(!A){const s=atob(g.b64),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);A=new Int16Array(u.buffer);RS.set(g,A)}const{q,x0,z0,w,h}=g;return(x,z)=>{const a=(x-x0)/q,b=(z-z0)/q,i=floor(a),j=floor(b);if(i<0||j<0||i>=w-1||j>=h-1)return null;const k=j*w+i,p=A[k],r=A[k+1],s=A[k+w],t=A[k+w+1];if(p===-32768||r===-32768||s===-32768||t===-32768)return null;return lerp(lerp(p,r,a-i),lerp(s,t,a-i),b-j)/10}}
// ---------- Gelände aus dem Höhenmodell EU-DEM (Raster 60 m), Gebäude und Kronen werden herausgefiltert
export function gelaende(D){const Q=60;let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(const[v,us]of D.hoehe){v0=min(v0,v);v1=max(v1,v);u0=min(u0,us[0]);u1=max(u1,us[us.length-1])}u0-=14;u1+=14;v0-=14;v1+=14;const w=u1-u0+1,h=v1-v0+1,A=new Float32Array(w*h).fill(NaN),E=new Float32Array(w*h);for(const[v,us,hs]of D.hoehe){let p=0;us.forEach((u,i)=>{p+=hs[i];A[(v-v0)*w+u-u0]=p/10})}
  const f=(B,fn)=>{const o=B.slice();for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=j*w+i;if(isNaN(B[k]))continue;let m=B[k];for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=j+b;if(x<0||y<0||x>=w||y>=h)continue;const q=B[y*w+x];if(!isNaN(q))m=fn(m,q)}o[k]=m}return o};
  if(D.gel){const g=raster(D.gel),e0=()=>null;const alt=gelaende({...D,gel:null});return(x,z)=>{const v=g(x,z);return v===null?alt(x,z):v}}
  const op=f(f(A,min),max);for(let k=0;k<A.length;k++)if(!isNaN(A[k]))A[k]=min(A[k],op[k]+1);
  // Rand auffüllen
  let front=[];for(let k=0;k<A.length;k++)if(!isNaN(A[k]))front.push(k);for(let d=1;front.length;d++){const neu=new Map();for(const k of front){const i=k%w,j=(k-i)/w;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=j+b;if(x<0||y<0||x>=w||y>=h)continue;const q=y*w+x;if(isNaN(A[q])){const e=neu.get(q)||[0,0];e[0]+=A[k];e[1]++;neu.set(q,e)}}}front=[];for(const[q,e]of neu){A[q]=e[0]/e[1];E[q]=d;front.push(q)}}
  const g=(B,x,z)=>{const a=clamp(x/Q-u0,0,w-1.001),b=clamp(z/Q-v0,0,h-1.001),i=floor(a),j=floor(b),s=smooth(a-i),t=smooth(b-j),k=j*w+i;return lerp(lerp(B[k],B[k+1],s),lerp(B[k+w],B[k+w+1],s),t)};
  return(x,z)=>{const e=g(E,x,z),a=g(A,x,z);if(e<.02)return a;return lerp(a,natur(x,z)+20,smooth(e/13))}}
const RASEN=[[4690,5122]];
export function baueL1(L0){setzeLinie(L0.l1.id,L0.l1.off2||0);const D=anwenden(L0.l1,L0.korr),L={...L0,l1:D},EXT=D.ext,A=D.achse,n0=A.length;
  const v0=[A[0][0]-A[5][0],A[0][1]-A[5][1]],l0=hypot(...v0),v1=[A[n0-1][0]-A[n0-6][0],A[n0-1][1]-A[n0-6][1]],l1=hypot(...v1);
  const raw=[[A[0][0]+v0[0]/l0*EXT,A[0][1]+v0[1]/l0*EXT],...A,[A[n0-1][0]+v1[0]/l1*EXT,A[n0-1][1]+v1[1]/l1*EXT]];const cum=[0];for(let i=1;i<raw.length;i++)cum.push(cum[i-1]+hypot(raw[i][0]-raw[i-1][0],raw[i][1]-raw[i-1][1]));
  const N=floor(cum[cum.length-1]/DS)+1,X=new Float64Array(N),Z=new Float64Array(N);for(let i=0,j=0;i<N;i++){const s=i*DS;while(j<raw.length-2&&cum[j+1]<s)j++;const t=(s-cum[j])/max(1e-6,cum[j+1]-cum[j]);X[i]=lerp(raw[j][0],raw[j+1][0],t);Z[i]=lerp(raw[j][1],raw[j+1][1],t)}glatt(X,1);glatt(Z,1);
  const R={L,bahn:true,l1:true,N,X,Z,len:(N-1)*DS,V0:D.V0};const F=(n,i=0)=>R[n]=new Float64Array(N).fill(i);
  F('H');let ph=0;for(let i=0;i<N;i++){const a=max(0,i-1),b=min(N-1,i+1);let h=atan2(X[b]-X[a],-(Z[b]-Z[a]));if(i)h=ph+wrap(h-ph);R.H[i]=ph=h}F('K');for(let i=1;i<N-1;i++)R.K[i]=(R.H[i+1]-R.H[i-1])/(2*DS);glatt(R.K,2,1);
  R.ix=s=>clamp(round(s/DS),0,N-1);R.v=(a,s)=>{const f=clamp(s/DS,0,N-1.001),i=floor(f);return lerp(a[i],a[i+1],f-i)};
  R.at=(s,off=0,o={})=>{const f=clamp(s/DS,0,N-1.001),i=floor(f),t=f-i,h=lerp(R.H[i],R.H[i+1],t);o.h=h;o.dx=sin(h);o.dz=-cos(h);o.x=lerp(X[i],X[i+1],t)+cos(h)*off;o.z=lerp(Z[i],Z[i+1],t)+sin(h)*off;o.y=lerp(R.Y[i],R.Y[i+1],t);o.sl=(R.Y[i+1]-R.Y[i])/DS;o.i=i;return o};
  const CS=32,GR=new Map();for(let i=0;i<N;i+=2){const k=floor(X[i]/CS)*8192+floor(Z[i]/CS),a=GR.get(k);a?a.push(i):GR.set(k,[i])}
  R.nah=(x,z,r=400)=>{const cx=floor(x/CS),cz=floor(z/CS),mr=ceil(r/CS);let bd=1e18,bi=-1;for(let q=0;q<=mr;q++){if(bi>=0&&(q-1)*CS>sqrt(bd))break;for(let a=-q;a<=q;a++)for(let b=-q;b<=q;b+=(abs(a)===q?1:2*q||1)){const l=GR.get((cx+a)*8192+cz+b);if(l)for(const i of l){const d=(X[i]-x)**2+(Z[i]-z)**2;if(d<bd){bd=d;bi=i}}}}return bi<0?null:{i:bi,d:sqrt(bd)}};
  R.lokal=(x,z,i0,w=30)=>{let bd=1e18,bi=i0;for(let i=max(0,i0-w);i<=min(N-1,i0+w);i++){const d=(X[i]-x)**2+(Z[i]-z)**2;if(d<bd){bd=d;bi=i}}const h=R.H[bi],dx=x-X[bi],dz=z-Z[bi];return{i:bi,s:bi*DS+dx*sin(h)-dz*cos(h),o:dx*cos(h)+dz*sin(h)}};
  // ---------- Richtungsgleise, 1 m Raster
  R.gl={};for(const d of[1,-1]){const P=D.gl[d];const c=[0];for(let i=1;i<P.length;i++)c.push(c[i-1]+hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const n=floor(c[c.length-1])+1,G={d,n,x:new Float64Array(n),z:new Float64Array(n),y:new Float64Array(n),s:new Float64Array(n),h:new Float64Array(n),k:new Float64Array(n),t:new Uint8Array(n),tief:new Float32Array(n),lim:new Float32Array(n)};
    for(let i=0,j=0;i<n;i++){while(j<P.length-2&&c[j+1]<i)j++;const t=(i-c[j])/(c[j+1]-c[j]);G.x[i]=lerp(P[j][0],P[j+1][0],t);G.z[i]=lerp(P[j][1],P[j+1][1],t);G.s[i]=lerp(P[j][2],P[j+1][2],t)}glatt(G.x,2,2);glatt(G.z,2,2);
    G.w=c[c.length-1]/((P.length-1)*2); // Datenbank-Weg in echten Weg
    let q=0;for(let i=0;i<n;i++){const a=max(0,i-1),b=min(n-1,i+1);let h=atan2(G.x[b]-G.x[a],-(G.z[b]-G.z[a]));if(i)h=q+wrap(h-q);G.h[i]=q=h}for(let i=1;i<n-1;i++)G.k[i]=(G.h[i+1]-G.h[i-1])/2;glatt(G.k,6,2);
    G.at=(u,o={})=>{u=clamp(u,0,n-1.001);const i=floor(u),t=u-i;o.x=lerp(G.x[i],G.x[i+1],t);o.z=lerp(G.z[i],G.z[i+1],t);o.y=lerp(G.y[i],G.y[i+1],t);o.h=lerp(G.h[i],G.h[i+1],t);o.i=i;return o};
    G.neben=(u,q,y=0,o={})=>{G.at(u,o);o.x+=cos(o.h)*q;o.z+=sin(o.h)*q;o.y+=y;return o};
    G.S=u=>{u=clamp(u,0,n-1.001);const i=floor(u);return lerp(G.s[i],G.s[i+1],u-i)};
    G.q=s=>{let a=0,b=n-1;while(b-a>1){const m=(a+b)>>1;if((G.s[m]-s)*d>0)b=m;else a=m}return a+clamp((s-G.s[a])/((G.s[b]-G.s[a])||1),0,1)};
    G.steig=u=>{const i=clamp(round(u),4,n-5);return(G.y[i+4]-G.y[i-4])/8};
    const T=D.tunnel[d].map(u=>u*G.w);for(let i=0;i<n;i++)G.t[i]=(i>=T[0]&&i<=T[1])||(i>=T[2]&&i<=T[3])?1:0;G.T=T;R.gl[d]=G}
  const G1=R.gl[1],G2=R.gl[-1];
  // Mindestabstand der Gleise: Lagefehler der Karte ausgleichen, damit sich 2,30 m breite Wagen begegnen können
  {const MA=2.72,alt={};for(const d of[1,-1]){const G=R.gl[d];alt[d]=[G.x.slice(),G.z.slice(),G.h.slice()]}for(const d of[1,-1]){const G=R.gl[d],O=R.gl[-d],[ox,oz]=alt[-d],[gx,gz,gh]=alt[d],e=new Float64Array(G.n);for(let i=0;i<G.n;i++){const s=G.s[i];if(s<EXT+20||s>EXT+(n0-1)*4-20||D.stumpf&&s>EXT+(n0-1)*4-130)continue;const j0=round(O.q(s));let m=1e9,b=j0;for(let j=max(0,j0-12);j<=min(O.n-1,j0+12);j++){const q=hypot(ox[j]-gx[i],oz[j]-gz[i]);if(q<m){m=q;b=j}}if(m<MA)e[i]=(MA-m)/2}
      const f=e.slice();for(let i=0;i<G.n;i++)if(e[i])for(let j=max(0,i-22);j<=min(G.n-1,i+22);j++)f[j]=max(f[j],e[i]);glatt(f,11,3);for(let i=0;i<G.n;i++)if(f[i]>1e-4){G.x[i]+=cos(gh[i])*f[i];G.z[i]+=sin(gh[i])*f[i]}
      let q=0;for(let i=0;i<G.n;i++){const a=max(0,i-1),b=min(G.n-1,i+1);let h=atan2(G.x[b]-G.x[a],-(G.z[b]-G.z[a]));if(i)h=q+wrap(h-q);G.h[i]=q=h}for(let i=1;i<G.n-1;i++)G.k[i]=(G.h[i+1]-G.h[i-1])/2;glatt(G.k,6,2)}}
  // Abschnitt, in dem beide Gleise parallel liegen
  R.J0=EXT;R.JE=EXT+2*floor((n0-1)*4/2)-2;R.s0=EXT-190;R.s1=R.JE+190;
  // seitliche Lage der Gleise zur Achse
  R.of={};for(const d of[1,-1]){const G=R.gl[d],o=R.of[d]=new Float64Array(N);let j=d>0?0:G.n-1;for(let i=0;i<N;i++){const s=clamp(i*DS,R.J0,R.JE),u=round(G.q(s)),k=R.ix(s);let bd=1e9,b=u;for(let e=max(0,u-9);e<=min(G.n-1,u+9);e++){const dx=G.x[e]-X[k],dz=G.z[e]-Z[k],l=abs(dx*sin(R.H[k])-dz*cos(R.H[k]));if(l<bd){bd=l;b=e}}o[i]=(G.x[b]-X[k])*cos(R.H[k])+(G.z[b]-Z[k])*sin(R.H[k])}}
  F('cc');for(let i=0;i<N;i++)R.cc[i]=max(1.2,(R.of[1][i]-R.of[-1][i])/2);
  // nächstes Gleis (auch in den Schleifen)
  const GG=new Map();for(const G of[G1,G2])for(let i=0;i<G.n;i+=2){const k=floor(G.x[i]/16)*8192+floor(G.z[i]/16);(GG.get(k)||GG.set(k,[]).get(k)).push(G,i)}
  R.nahG=(x,z,offen=false,r=2)=>{let m=1e9,g=null,u=0;const a=floor(x/16),b=floor(z/16);for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){const l=GG.get((a+i)*8192+b+j);if(l)for(let q=0;q<l.length;q+=2){const G=l[q],e=l[q+1];if(offen&&G.t[e])continue;const d=(G.x[e]-x)**2+(G.z[e]-z)**2;if(d<m){m=d;g=G;u=e}}}return g?{d:sqrt(m),G:g,u}:null};
  // ---------- Abschnitte
  const g=D.grenze,TS=[G1.S(G1.T[0]),G1.S(G1.T[1])],TM=[G1.S(G1.T[2]),G1.S(G1.T[3])],RN=94,RS=80;R.typ=new Array(N);R.env=new Array(N);F('stopD',1e9);F('plat');F('tief');F('lim',50);F('tz');F('rw');F('lane');F('swR');F('swL');F('br',70);
  for(let i=0;i<N;i++){const s=i*DS;let t=s<g[1700]?'R':s<g[2246]?'S':s<g[2600]?'R':s<g[4700]?'S':s<g[7955]?'E':s<g[10285]?'S':'R';if((s>=TS[0]&&s<=TS[1])||(s>=TM[0]&&s<=TM[1]))t='T';else if((s>TM[0]-RN&&s<TM[0])||(s>TM[1]&&s<TM[1]+RS))t='Q';if(D.ob&&t!=='T'&&t!=='Q')for(const o of D.ob)if(s>=o.a&&s<=o.e&&'SER'.includes(o.t))t=o.t;
    const e=s<g[1600]?'w':s<g[2246]?'g':s<g[3000]?'m':s<g[5150]?'c':s<g[6350]?'m':s<g[7100]?'g':s<g[8380]?'m':s<g[9560]?'c':s<g[9950]?'m':s<g[10285]?'w':'l';R.typ[i]=t;R.env[i]=e}
  R.tunnel=[{a:TS[0],a2:TS[0],b2:TS[1],b:TS[1]},{a:TM[0]-RN,a2:TM[0],b2:TM[1],b:TM[1]+RS}];R.TS=TS;R.TM=TM;
  // ---------- Haltestellen: Bahnsteig je Gleis [Anfang, Ende, Seite, Breite] in Fahrtrichtung
  R.stops=D.halte.map((h,i)=>{const p={};for(const d of[1,-1]){const q=h[d],w=R.gl[d].w;let a=q[0]*w,e=q[1]*w;const kurz=/^(Heideg|Rosenh|Sennefr)/.test(h.name),mi=kurz?60.4:69.2;if(e-a<mi){const m=(a+e)/2;a=m-mi/2;e=m+mi/2}let roh=(q[1]-q[0])*w;/* Bethel: rund 57 m Bahnsteig, dahinter die Rampe nach Süden (Stadtbahn-Wiki) */if(h.name==='Bethel'){if(d>0)e=a+60.4;else a=e-60.4;roh=57}p[d]={a,e,seite:q[2],breite:clamp(q[3]-1.2,2.4,6.2),L:e-a,kurz:kurz||h.name==='Bethel',roh}}const S={1:G1.S((p[1].a+p[1].e)/2),'-1':G2.S((p[-1].a+p[-1].e)/2)};const u=h.name==='Hauptbahnhof'||h.name==='Jahnplatz';const weit=()=>{const a=G1.at((p[1].a+p[1].e)/2),b=G2.at((p[-1].a+p[-1].e)/2);return hypot(a.x-b.x,a.z-b.z)>16};const mitte=p[1].seite<0&&p[-1].seite<0&&(i>0||D.stumpf)&&!(D.id&&weit());/* Halt auf der Fahrbahn: gewartet wird auf dem Gehweg, eingestiegen über die Autospur und die Klapptritte */const hoch=/^(August-Bebel|Teutoburger)/.test(h.name)?{hoch:.13,fb:1}:{};return{...L.stops[i],...hoch,...(h.st?{stumpf:1}:{}),name:h.name,i,p,u,sd:S,s:(S[1]+S[-1])/2,mitte}});
  for(const st of R.stops){const c=round(st.s/DS);for(let i=max(0,c-90);i<min(N,c+90);i++){const d=abs(i*DS-st.s);R.stopD[i]=min(R.stopD[i],d);R.plat[i]=max(R.plat[i],1-smooth((d-46)/42))}st.typ=R.typ[c];st.env=R.env[c]}
  // ---------- Höhen
  // Höhe des Fahrdrahts über Schiene. An Engstellen abgesenkt, davor und dahinter mit 1:28 geneigt
  R.drahtH=s=>{let h=5.45;for(const k of D.draht||[]){const d=max(0,k.a-s,s-k.e);if(d<1)h=min(h,k.h)}for(const b of R.bruecken||[]){if(b.y-(b.b<2.5?.34:.72)-R.v(R.Y,s)>5.9)continue;const d=max(0,abs(s-b.s)-b.hw-2);h=min(h,4.82+d/28)}return h};
  let nt=gelaende(D);if(D.bruecken&&D.bruecken.length){/* Straßenbrücken über die Trasse: Gelände steigt zur Fahrbahnhöhe an. Lage aus Karte und Luftbild, Höhen angenommen */const pr=s=>{const P=D.profil;if(s<=P[0][0])return P[0][1];for(let i=1;i<P.length;i++)if(s<=P[i][0]){const t=(s-P[i-1][0])/(P[i][0]-P[i-1][0]);return lerp(P[i-1][1],P[i][1],t*t*(3-2*t))}return P[P.length-1][1]};R.profil=pr;const n0=nt;R.bruecken=D.bruecken.map(([x,z,h,b,name])=>{const q=R.nah(x,z,60),s=q.i*DS,y=max(R.profil(s)+5.85,n0(x,z));return{x,z,h,b,name,s,y,dy:y-n0(x,z),hw:b/max(.4,abs(sin(h-R.H[q.i])))}});nt=(x,z)=>{let y=n0(x,z);for(const k of R.bruecken){if(k.dy<=0)continue;const dx=x-k.x,dz=z-k.z;if(abs(dx)+abs(dz)>190)continue;const l=abs(dx*sin(k.h)-dz*cos(k.h)),q=abs(dx*cos(k.h)+dz*sin(k.h));y+=k.dy*(1-smooth((l-34)/60))*(1-smooth((q-k.b-1)/11))}return y}}
  R.natur=nt;F('Y');F('G');for(let i=0;i<N;i++)R.G[i]=nt(X[i],Z[i]);glatt(R.G,D.gel?7:38,2);const mg=D.gel?.054:.048;for(let k=0;k<2;k++){for(let i=1;i<N;i++)R.G[i]=clamp(R.G[i],R.G[i-1]-mg*DS,R.G[i-1]+mg*DS);for(let i=N-2;i>=0;i--)R.G[i]=clamp(R.G[i],R.G[i+1]-mg*DS,R.G[i+1]+mg*DS)}glatt(R.G,D.gel?4:10,2);
  if(R.profil){const a=D.profil[0][0],n=R.G.slice();for(let i=R.ix(a-120);i<N;i++){const s=i*DS,t=smooth((s-a+120)/120);R.G[i]=lerp(n[i],R.profil(s),t);const h=max(0,nt(X[i],Z[i])-R.G[i]);R.br[i]=lerp(R.br[i],clamp(5+1.75*h,7,22),t)}R.sEin=a-40;/* Böschung der eigenen Trasse: dort stehen weder Zäune noch Hecken oder Autos */R.boesch=(x,z)=>{const q=R.nah(x,z,60);return!!q&&q.i*DS>R.sEin&&q.d<R.rw[q.i]+.9+R.br[q.i]}}
  const iS=R.ix(TS[0]-8),Y0=R.Y0=R.G[iS],sK=D.sK||G1.S(R.stops[2].p[1].a-10),YK=R.v(R.G,sK),Y1=R.Y1=R.G[R.ix(R.JE)];
  const lin=(s,P)=>{if(s<=P[0][0])return P[0][1];for(let i=1;i<P.length;i++)if(s<=P[i][0])return lerp(P[i-1][1],P[i][1],(s-P[i-1][0])/(P[i][0]-P[i-1][0]));return P[P.length-1][1]};
  // Mit Landesdaten: Geländehöhe neben der Rampe und Tiefe der Rampe direkt aus dem Raster
  let tq=null;if(D.gel){tq=new Float64Array(N);for(let i=0;i<N;i++)if(R.typ[i]==='Q'){const o=(q)=>nt(X[i]+cos(R.H[i])*q,Z[i]+sin(R.H[i])*q);const m=nt(X[i],Z[i]),r=max(m,(o(8.5)+o(-8.5))/2);tq[i]=clamp(r-m,0,6.4);R.G[i]=r}
    for(const[p,a,b]of[[TM[0],TM[0]-RN,TM[0]],[TM[1],TM[1],TM[1]+RS]]){let m=0;for(let i=R.ix(a);i<=R.ix(b);i++)m=max(m,tq[i]);if(m<3.4)for(let i=R.ix(a)-1;i<=R.ix(b)+1;i++)tq[i]=NaN}}
  const tz=(s,l)=>{if(!tq||R.typ[R.ix(s)]!=='Q')return l;const v=R.v(tq,s);return isFinite(v)?v:l};let PN=4.75,PS=4.75;if(tq){const a=tq[R.ix(TM[0]-6)],b=tq[R.ix(TM[1]+6)];if(a>3)PN=a;if(b>3)PS=b}
  const PT=4.75,sH=(R.stops.find(q=>q.name==='Hauptbahnhof')||{s:G1.S(3551.7*G1.w)}).s,sJ=R.stops.find(q=>q.name==='Jahnplatz').s;const prof={1:[[TM[0]-RN,0],[TM[0],PN],[TM[0]+290,15.4],[sH-150,16.6],[sH+110,16.6],[sJ-60,9.6],[sJ+60,9.6],[TM[1],PS],[TM[1]+RS,0]],'-1':[[TM[0]-RN,0],[TM[0],PN],[TM[0]+210,9.6],[sH-150,10.2],[sH+110,10.2],[sJ-60,9.6],[sJ+60,9.6],[TM[1],PS],[TM[1]+RS,0]]};
  for(let i=0;i<N;i++){const s=i*DS;let y;if(s<=TS[0]){y=Y0;R.G[i]=Y0}else if(s<sK){y=lerp(Y0,YK,(s-TS[0])/(sK-TS[0]));y=min(y,R.G[i]);if(R.typ[i]==='T')R.G[i]=max(R.G[i],y+5.4);else{R.br[i]=6+1.5*(R.G[i]-y);R.G[i]=y}}else{y=R.G[i]-tz(s,lin(s,prof[1]))}if(s>=R.JE){y=R.G[i]=Y1;}R.Y[i]=y;R.tief[i]=max(0,R.G[i]-y)}
  for(const k of D.dh||[])for(let i=0;i<N;i++){const e=abs(i*DS-k.s)/max(10,k.r);if(e<1){const w=(.5+.5*cos(PI*e))*k.dh;R.Y[i]+=w;if(R.typ[i]!=='T')R.G[i]+=w}}
  for(const d of[1,-1]){const G=R.gl[d],yy=G.y;for(let i=0;i<G.n;i++){const s=G.s[i];if(s<=TS[0])yy[i]=Y0;else if(s>=R.JE)yy[i]=Y1;else if(s>=TM[0]-RN&&s<=TM[1]+RS)yy[i]=R.v(R.G,s)-tz(s,lin(s,prof[d]));else yy[i]=R.v(R.Y,s)}
    glatt(yy,7,2);for(let i=0;i<G.n;i++)G.tief[i]=G.t[i]?max(0,nt(G.x[i],G.z[i])-yy[i]):0}
  R.wende={};R.stumpf=D.stumpf?1:0;R.hof=D.hof||0;for(const d of[1,-1]){if(d>0&&D.stumpf){R.wende[1]=1e7;continue}const A=R.gl[d],B=R.gl[-d];let m=1e9,b=0;for(let u=A.n-500;u<A.n;u++){const e=hypot(A.x[u]-B.x[90],A.z[u]-B.z[90]);if(e<m){m=e;b=u}}R.wende[d]=b-90}
  // Neue Lage der Zugspitze nach der Wende am Ende von Gleis d: durch die Schleife oder, an stumpfer Endstelle, nach dem Führerstandswechsel
  if(R.stumpf){const A=R.gl[1],B=R.gl[-1];let c=0,n=0;for(let u=4;u<60;u+=2){let m=1e9,b=0;for(let q=A.n-130;q<A.n;q++){const e=hypot(A.x[q]-B.x[u],A.z[q]-B.z[u]);if(e<m){m=e;b=q}}if(m<.8){c+=b+u;n++}}R.sc=n?c/n:A.n-1;let e=0;for(let u=0;u<260;u++){let m=1e9;for(let q=max(0,A.n-300);q<A.n;q++)m=min(m,hypot(A.x[q]-B.x[u],A.z[q]-B.z[u]));if(m>2.4){e=u;break}}R.sB=e;R.sA=R.sc-e}
  R.um=(d,u,L)=>d>0&&R.stumpf?R.sc-u+L:u-R.wende[d];
  // Gegenlage eines Bereichs auf dem gemeinsamen Stumpfgleis
  R.gegen=(d,a,e)=>{if(!R.stumpf)return null;const x=max(d>0?R.sc-e:R.sc-min(e,R.sB),0),y=d>0?R.sc-max(a,R.sA):R.sc-a;return y>x&&(d>0?e>R.sA:a<R.sB)?{d:-d,a:x,e:y}:null};
  // Anfang eines Richtungsgleises liegt auf dem Ende des anderen: gleiche Höhe, gleicher Tunnel
  for(const d of[1,-1])R.gl[d].m=new Int32Array(R.gl[d].n).fill(-1e6);for(const d of[1,-1]){const A=R.gl[d],B=R.gl[-d];for(let u=0;u<B.n;u++){const q=u+R.wende[d];if(q>=A.n)break;B.m[u]=q;A.m[q]=u;if(hypot(A.x[q]-B.x[u],A.z[q]-B.z[u])>.6)continue;const vorn=u<R.stops[d>0?R.stops.length-1:0].p[-d].a-20;const[Q,i,Z,j]=vorn?[A,q,B,u]:[B,u,A,q];Z.y[j]=Q.y[i];Z.t[j]=Q.t[i];Z.tief[j]=Q.tief[i]}}
  for(let i=0;i<N;i++){const s=i*DS;if(s>R.J0&&s<R.JE&&R.typ[i]!=='T')R.Y[i]=(R.gl[1].y[round(G1.q(s))]+R.gl[-1].y[round(G2.q(s))])/2}
  // Tunnelmünder
  R.portale=[];for(const d of[1,-1]){const G=R.gl[d];G.T.forEach((u,k)=>{const o=G.at(u);R.portale.push({x:o.x,z:o.z,y:o.y,h:k%2?o.h:o.h+PI,d,u,aus:k%2,klein:k<2})})}
  // Adenauerplatz: eigener Nachbau, das Gleis liegt dort im Grün und die Fahrbahnen weiter außen
  if(!D.ohnePlatz)for(let i=round(ZONE[0]/DS);i<=round(ZONE[1]/DS);i++)R.typ[i]='R';
  // ---------- Querschnitt
  const cl=(a,s)=>a[clamp(round((s-EXT)/D.ds),0,a.length-1)];const sp={1:new Float64Array(N),'-1':new Float64Array(N)};
  for(const st of R.stops)for(const d of[1,-1]){const p=st.p[d];if(p.seite<0||st.u||st.fb)continue;const a=G1.d&&R.gl[d].S(p.a),e=R.gl[d].S(p.e),lo=min(a,e),hi=max(a,e);for(let i=R.ix(lo-46);i<=R.ix(hi+46);i++){const s=i*DS,q=s<lo?lo-s:s>hi?s-hi:0;sp[d][i]=max(sp[d][i],(1-smooth((q-7)/30))*(p.breite+1.35))}}
  for(let i=0;i<N;i++){const t=R.typ[i],s=i*DS;const o=max(R.of[1][i],-R.of[-1][i]);R.tz[i]=max(o+(t==='S'?1.45:t==='Q'?2.3:1.95),o+max(sp[1][i],sp[-1][i]))}glatt(R.tz,5,2);
  for(let i=0;i<N;i++){const t=R.typ[i],s=i*DS,k=min(cl(D.clr,s),cl(D.cll,s));const w=t==='S'?3.5:t==='E'?6.9:t==='Q'?3.7:0;R.rw[i]=w?max(R.tz[i]+2.8,min(R.tz[i]+w,k-1.3)):R.tz[i]}glatt(R.rw,8,2);
  for(let i=0;i<N;i++){const s=i*DS,t=R.typ[i];R.lane[i]=t==='E'?R.tz[i]+1.9:R.tz[i]+min(1.8,(R.rw[i]-R.tz[i])/2);R.swR[i]=clamp(cl(D.clr,s)-R.rw[i]-.2,.7,2.6);R.swL[i]=clamp(cl(D.cll,s)-R.rw[i]-.2,.7,2.6)}
  // Wartefläche am Halt auf der Fahrbahn: Gehweg ab Bordstein. q0: Abstand des Bordsteins von der Gleismitte
  // Ampel hinter jedem Halt auf der Fahrbahn: hält die Autos zurück, solange dort ein- und ausgestiegen wird. Dass es sie gibt, sagt der Auftraggeber, Standort und Bauform sind angenommen
  R.zi=[];for(const st of R.stops)if(st.fb)for(const d of[1,-1])R.zi.push({st,d,u0:st.p[d].a-4.5,ph:'gruen',t:9});
  for(const st of R.stops)if(st.fb)for(const d of[1,-1]){const p=st.p[d],G=R.gl[d],sw=d>0?R.swR:R.swL;let b=9;const lo=min(G.S(p.a),G.S(p.e)),hi=max(G.S(p.a),G.S(p.e));for(let i=R.ix(lo-6);i<=R.ix(hi+6);i++)sw[i]=max(2.4,min(3.4,cl(d>0?D.clr:D.cll,i*DS)-R.rw[i]-.2));for(let u=p.a;u<=p.e;u+=2)b=min(b,sw[R.ix(G.S(u))]);p.breite=b;p.q0=u=>{const i=R.ix(G.S(clamp(u,0,G.n-1)));return R.rw[i]-d*R.of[d][i]}}
  // ---------- Boden
  R.boden=(x,z)=>{const y=nt(x,z),q=R.nah(x,z,340);if(!q)return y;const s=q.i*DS;if(s<TS[0]+2||s>R.JE){const e=R.nahG(x,z,true,4),d=e?e.d:99;return lerp((s<TS[0]+2?Y0:Y1)-.14,y,smooth((d-14)/42))}if(R.typ[q.i]==='T'&&s<TS[1]+1)return max(y,R.Y[q.i]+5.4);const w=R.rw[q.i]+(R.sEin&&s>R.sEin?.7:R.br[q.i]<40?1.2:7);return lerp(R.G[q.i],y,smooth((q.d-w)/R.br[q.i]))};
  // ---------- Tempolimit je Gleis: Angaben aus OpenStreetMap, fehlende Abschnitte ergänzt, enge Bögen begrenzt
  R.limQ={};for(const d of[1,-1]){const G=R.gl[d],Q=D.lim[d];for(let i=0,j=0;i<G.n;i++){while(j<Q.length-1&&Q[j+1][0]*G.w<=i)j++;let v=Q[j][1]||(G.t[i]?60:50);G.lim[i]=v}
    const kr=new Float32Array(G.n);for(let i=0;i<G.n;i++){const r=1/max(1e-5,abs(G.k[i]));kr[i]=max(10,sqrt(1.25*r)*3.6)}for(let i=0;i<G.n;i++)if(kr[i]<G.lim[i]-9)G.lim[i]=max(10,floor(kr[i]/10+.5)*10);
    for(let k=0;k<3;k++)for(let i=0;i<G.n;){let j=i;while(j<G.n&&G.lim[j]===G.lim[i])j++;if(j-i<34&&i>0&&j<G.n){const m=min(G.lim[i-1],G.lim[j]);if(m<G.lim[i]||j-i<14&&false)for(let q=i;q<j;q++)G.lim[q]=m}i=j}}
  // ---------- Überhöhung (errechnet, nicht aus einer Quelle): nur auf eigenem Gleiskörper und im Tunnel, nie an Bahnsteigen, Weichen und in Straßen
  R.ca={};for(const d of[1,-1]){const G=R.gl[d],c=G.c=new Float32Array(G.n);for(let i=0;i<G.n;i++){const j=R.ix(G.s[i]),t=R.typ[j];if(t==='S'||t==='Q')continue;const v=G.lim[i]/3.6;c[i]=clamp(.55*v*v*G.k[i]/9.81,-.075,.075);if(abs(c[i])<.004)c[i]=0}
    const null0=(u,r)=>{for(let i=max(0,round(u-r));i<=min(G.n-1,u+r);i++)c[i]=0};for(const s of R.stops){const p=s.p[d];null0((p.a+p.e)/2,(p.e-p.a)/2+14)}for(const w of D.weichen)if(w[3]===d)null0(w[4]*G.w,22);for(const k of D.kreuz)null0(G.q(k[0]),k[1]+8);glatt(c,9,3);
    R.ca[d]=new Float32Array(N);for(let i=0;i<N;i++)R.ca[d][i]=d*c[clamp(round(G.q(clamp(i*DS,R.J0,R.JE))),0,G.n-1)]}
  // ---------- Übergänge
  R.kreuz=D.kreuz.map(([s,w,t,a,b,hr,lr,hl,ll,name])=>{const o=R.at(s);return{s,x:o.x,z:o.z,h:o.h,w,sig:!!t,bue:t==='b',nur:a&&b?0:a?1:b?-1:0,hr,lr:a?lr:0,hl,ll:b?ll:0,l1:1,name}}).filter(k=>!'TQ'.includes(R.typ[R.ix(k.s)]));
  const imP=s=>!D.ohnePlatz&&s>ZONE[0]&&s<ZONE[1];for(const k of R.kreuz)if(imP(k.s)){k.platz=1;k.weg=1;k.lr=k.ll=0}
  const NS=D.signeu||{lsa:KREUZLSA,fuss:FUSSLSA,warn:WARNLICHT,t:TLAMPE};for(const[v,name]of NS.lsa){const k=R.kreuz.find(k=>abs(k.s-v)<14&&!k.weg);if(k){k.sig=true;k.name=name}}
  R.fuss=D.fuss.filter(([s])=>!imP(s)).filter(([s])=>!'TQ'.includes(R.typ[R.ix(s)])).map(([s,l])=>({s,licht:l}));
  // ---------- Rasengleis: Bereiche entlang der Achse, an Straßenkreuzungen unterbrochen. Lage nach Angabe von Corbin, Länge an Kreuzungen und Weichen angepasst
  R.rasen=new Uint8Array(N);for(const[a,e]of D.rasen||RASEN)for(let i=R.ix(a);i<=R.ix(e);i++)if('SE'.includes(R.typ[i])&&!R.kreuz.some(k=>!k.weg&&abs(k.s-i*DS-1)<k.w+1.2))R.rasen[i]=1;
  // ---------- Weichen
  R.weichen=D.weichen.map(([nr,x,z,d,u,spitz,seite,gerade,ziel],i)=>({i,nr:nr||'o. Nr.',x,z,d,u:u*R.gl[d].w,spitz:!!spitz,seite,gerade:!!gerade,ziel}));
  R.netz=D.netz.map(([art,t,l,v,ref,p])=>({art,t,l,v,ref,p}));/* lange gerade Stücke in Schritte von rund 2 m teilen, sonst verzerrt der Schotter */if(D.stumpf)for(const n of R.netz){if(!n.p.some((q,i)=>i&&hypot(q[0]-n.p[i-1][0],q[1]-n.p[i-1][1])>5))continue;const o=[n.p[0]];for(let i=1;i<n.p.length;i++){const a=n.p[i-1],e=n.p[i],k=max(1,round(hypot(e[0]-a[0],e[1]-a[1])/2));for(let j=1;j<=k;j++)o.push([lerp(a[0],e[0],j/k),lerp(a[1],e[1],j/k)])}n.p=o}
  // Linien 3 und 4 hinter dem Rathaus: die OpenStreetMap-Auszüge enden 110 m hinter dem Abzweig, danach folgen die Gleise aus dem Stadtplan
  for(const n of R.netz){if(n.ref!=='41'&&n.ref!=='42'||n.t)continue;const e=n.p[0][0]>n.p[n.p.length-1][0]?0:1,z=e?n.p[n.p.length-1]:n.p[0];if(z[0]<195||z[0]>210)continue;const w=WEIT[n.ref].map(q=>q.slice());n.p=e?[...n.p,...w]:[...w.reverse(),...n.p];n.erg=1}
  // Spitz oder stumpf folgt aus der Lage des Nebengleises: zweigt es nach vorn ab, wird die Weiche spitz befahren
  for(const w of R.weichen){const G=R.gl[w.d],o=G.at(w.u),f=[sin(o.h),-cos(o.h)];let b=null;R.netz.forEach((n,i)=>{for(const p of[n.p,[...n.p].reverse()]){const e=hypot(p[0][0]-o.x,p[0][1]-o.z);if(e>1.8||b&&b.e<=e)continue;const q=p[min(4,p.length-1)],l=hypot(q[0]-p[0][0],q[1]-p[0][1])||1;b={e,i,c:((q[0]-p[0][0])*f[0]+(q[1]-p[0][1])*f[1])/l,n}}});w.datenSpitz=w.spitz;if(b&&abs(b.c)>.7){w.spitz=b.c>0;w.netz=b.i;if(w.spitz!==w.datenSpitz)w.seite=-w.seite}
    // Zuordnung der Zweige nach Gleisbelegung am Hauptbahnhof (Gleis 3 alle Linien nach Norden, Gleis 4 Linien 1 und 2)
    if(b&&/^Linie/.test(w.ziel)){const r=String(b.n.ref||'')[0];w.ziel={2:'Linien 3 und 4',3:'Linie 2',4:'Linien 3 und 4',5:'Linie 2'}[r]||w.ziel}w.id=(w.nr==='o. Nr.'?'W-':'W')+(w.nr==='o. Nr.'?(w.d>0?'S':'N')+round(w.u):w.nr)}
  // ---------- Signale je Gleis
  R.linie=D.id||'1';R.enden={1:R.stops[R.stops.length-1].name,'-1':R.stops[0].name};R.sig=[];R.sigG=[];R.sigZ=[];const osm=D.sig.map(([d,u,art,ref,st,pos])=>({d,u:u*R.gl[d].w,art,ref,st,pos}));const weg=new Set();
  const fb=st=>st?[...st].map(c=>'F'+c):['F0','F1','F4'];const nahe=(x,z,d)=>{const G=R.gl[d];let m=1e9,b=0;for(let u=0;u<G.n;u++){const e=(G.x[u]-x)**2+(G.z[u]-z)**2;if(e<m){m=e;b=u}}return b};
  // Standorte aus dem Stadtbahn-Wiki auf das Gleis setzen
  const wiki=D.wiki===0?[]:WIKI.map(w=>{const[x,z]=lage(w),d=w[7];const o={ref:w[0],b:w[6].split(' '),d,gegen:w[8],x,z};if(d)o.u=nahe(x,z,d);return o}).filter(o=>{if(!D.wiki2)return true;const G=R.gl[o.d||1],u=o.d?o.u:nahe(o.x,o.z,1);return hypot(G.x[u]-o.x,G.z[u]-o.z)<(o.d?15:60)});const wk=(d,a,b,f)=>wiki.find(q=>q.d===d&&!q.gegen&&!q.da&&q.u>=a&&q.u<=b&&f(q));
  R.kreuz.forEach((k,i)=>{if(!k.sig)return;for(const d of[1,-1]){const G=R.gl[d],uk=G.q(k.s);let u=uk-k.w-3.5,ref='',b=k.bue?['Bü0','Bü1']:['F0','F1','F4'],qu='r';const w=k.bue&&wk(d,uk-45,uk+4,q=>/^(DEC|HAM|MEI)/.test(q.ref));const o=!w&&osm.find(q=>q.d===d&&q.art==='f'&&q.u<uk-k.w&&q.u>uk-70);if(w){u=w.u;ref=w.ref;b=w.b;w.da=1;qu='w'}else if(o){u=o.u;ref=o.ref;b=fb(o.st);weg.add(o);qu='o'}const st=R.stops.find(q=>u>q.p[d].a+4&&u<q.p[d].e+1);if(st&&!o)u=max(u,st.p[d].e+1.5);u=min(u,uk-k.w-.8);R.sig.push({art:'ampel',dir:d,k:i,u,uk,s:G.S(u),bue:k.bue,ref,b,osm:qu==='o',qu})}});
  // Überwege, an denen das Wiki ein Fahrersignal führt
  const nf=R.kreuz.length;for(const[ku,name]of Object.entries(UEBERWEGE)){const p=[1,-1].map(d=>wiki.find(q=>q.d===d&&q.ref.startsWith(ku)));if(!p[0]||!p[1])continue;const s1=G1.S(p[0].u),f=R.fuss.map(q=>q.s).filter(q=>q>s1-4&&q<s1+45).sort((a,b)=>a-b)[0]??(s1+G2.S(p[1].u))/2,o=R.at(f);const F1=p[0].b[0]==='F0';R.kreuz.push({s:f,x:o.x,z:o.z,h:o.h,w:1.6,sig:true,bue:!F1,weg:1,nur:0,hr:0,lr:0,hl:0,ll:0,l1:1,name});for(const q of p){const G=R.gl[q.d],uk=G.q(f);q.da=1;R.sig.push({art:'ampel',dir:q.d,k:R.kreuz.length-1,u:min(q.u,uk-2.4),uk,s:G.S(q.u),bue:!F1,ref:q.ref,b:q.b,qu:'w'})}}
  // Fußgängerampeln über die Straße, in der die Bahn fährt
  for(const[s0,name]of NS.fuss){if(R.kreuz.some(k=>k.sig&&abs(k.s-s0)<k.w+9))continue;const o=R.at(s0);R.kreuz.push({s:s0,x:o.x,z:o.z,h:o.h,w:1.7,sig:true,bue:false,weg:1,fg:1,nur:0,hr:0,lr:0,hl:0,ll:0,l1:1,name});for(const d of[1,-1]){const G=R.gl[d],uk=G.q(s0),q=osm.find(q=>q.d===d&&q.art==='f'&&abs(q.u-uk)<8),u=q?min(q.u,uk-2.6):uk-4.6;if(q)weg.add(q);R.sig.push({art:'ampel',dir:d,k:R.kreuz.length-1,u,uk,s:G.S(u),bue:false,ref:q?.ref||'',b:['F0','F1','F4'],qu:q?'o':'a'})}}
  R.warn=NS.warn.map(([s,name])=>{const o=R.at(s);return{s,name,x:o.x,z:o.z,u:{1:G1.q(s),'-1':G2.q(s)}}});
  for(const o of osm){if(weg.has(o))continue;const w=wiki.find(q=>q.ref&&q.ref===o.ref&&q.d===o.d&&!q.gegen);const nimmW=w&&o.ref!=='HBF A5';if(w)w.da=1;const wo=!o.ref&&o.art==='h'&&wk(o.d,o.u-15,o.u+15,q=>q.b[0]==='H0');if(wo)wo.da=1;const W=w||wo,H=W?W.b[0][0]==='H':o.art==='h';let u=nimmW?W.u:o.u;
    R.sig.push({art:H?'block':'fs',dir:o.d,u,uk:u,s:R.gl[o.d].S(u),ref:o.ref||wo&&wo.ref||'',b:W?W.b:H?['H0','H1','H2']:fb(o.st),st:o.st,pos:o.pos,osm:true,qu:W?'w+o':'o',U:-1})}
  for(const w of wiki){if(w.da)continue;const t={ref:w.ref,b:w.b,qu:'w',x:w.x,z:w.z};if(!w.d){R.sigZ.push({...t,art:w.b[0][0]==='H'?'block':'fs',gegen:w.gegen});continue}const G=R.gl[w.d],q={...t,art:w.b[0][0]==='W'?'wsig':w.b[0][0]==='H'?'block':'fs',dir:w.d,u:w.u,uk:w.u,s:G.S(w.u),U:-1};if(w.gegen)R.sigG.push(q);else R.sig.push(q)}
  // Signal am Bahnsteigende steht vor der Spitze des längsten Zuges, aber nicht hinter der folgenden Weiche
  for(const q of R.sig){if(q.hin=HINWEISE[q.ref]){}if(q.art==='ampel')continue;for(const st of R.stops){const p=st.p[q.dir],h=(p.a+p.e)/2+34.01;if(q.u>h-9&&q.u<h+1.4)q.u=h+1.4}const w=R.weichen.find(w=>w.spitz&&w.d===q.dir&&abs(w.u-q.u)<4);if(w)q.u=min(q.u,w.u-.4);q.uk=q.u;q.s=R.gl[q.dir].S(q.u)}
  for(const[d,x,z]of NS.t){const u=nahe(x,z,d),q=R.sig.filter(q=>q.dir===d&&q.art!=='block'&&abs(q.u-u)<(D.id?45:14)).sort((a,b)=>abs(a.u-u)-abs(b.u-u))[0];if(q)q.tl=1}
  R.sig.sort((a,b)=>a.u-b.u);const name=()=>{const z={};for(const q of R.sig){const v=q.ref||(q.art==='ampel'?'LSA '+(R.kreuz[q.k].name||'km '+(q.s/1000).toFixed(2)):'Signal km '+(q.s/1000).toFixed(2)),k=v+(q.ref?'':q.dir>0?' S':' N');z[k]=(z[k]||0)+1;q.id=k+(z[k]>1?' '+z[k]:'')}};name();
  for(const k of D.sk||[]){const q=R.sig.find(q=>q.id===k.id);if(!q)continue;if(k.o==='signalweg')R.sig.splice(R.sig.indexOf(q),1);else if(k.o==='signalver'){q.u=clamp(q.u+k.du,2,R.gl[q.dir].n-3);if(q.art!=='ampel')q.uk=q.u;q.s=R.gl[q.dir].S(q.u);q.qu='e'}else if(k.o==='signalbild'){q.b=k.b.split(' ');q.art=q.art==='ampel'?'ampel':q.b[0][0]==='H'?'block':'fs'}}if(D.sk&&D.sk.length)R.sig.sort((a,b)=>a.u-b.u);R.la=(D.la||[]).map(k=>({d:k.d,a:k.a*R.gl[k.d].w,e:k.e*R.gl[k.d].w,v:k.v,grund:'Streckeneditor',fest:1}));
  // Hauptgleise der Schleifen ohne Doppelung
  R.spur=(i,c)=>{if(R.platz&&R.platz.ix(i))return R.platzSpur(i,c)??null;const t=R.typ[i];if(i*DS<R.J0+20||i*DS>R.JE-20)return null;if(t==='S'||t==='E')return c*R.lane[i];if(t!=='R')return null;const s=i*DS;if(s<sK)return null;const k=clamp(round((s-EXT)/D.ds),0,D.pl.length-1),p=D.pl[k]??D.pr[k];return p==null||abs(p)<R.tz[i]+3.4?null:p+c*1.7};
  // Höhe von Nebengleisen: neben dem Hauptgleis gleich hoch, sonst auf Gelände
  R.nebenY=(x,z)=>{const q=R.nahG(x,z,true),b=R.boden(x,z)+.12;if(!q)return b;return lerp(q.G.y[q.u],b,smooth((q.d-9)/16))};
  if(!D.ohnePlatz)platzStrecke(R);
  // Halteposition der Zugspitze: passt der Zug nicht an den Bahnsteig, bleibt die erste Tür davor gesperrt
  R.haltU=(st,d,Lz)=>{const p=st.p[d];let v=0;for(const k of D.hp||[])if(k.i===st.i&&k.d===d)v+=k.du;return v+(Lz>p.L-1?p.a+Lz+.3:(p.a+p.e)/2+Lz/2)};
  // Seitenbahnsteig- und Weichenzustand für Karte und Anzeigen
  R.weichen.forEach(w=>{w.auto=true});
  R.Rmin=1/G1.k.reduce((m,k)=>max(m,abs(k)),0);return R}
// ---------- Fahrweg über eine abzweigende Weiche: Hauptgleis bis zur Weiche, dann das Nebengleis aus der Datenbank
export function zweigweg(R,w){if(w._z!==undefined)return w._z;w._z=null;const G=R.gl[w.d];if(!w.spitz||G.t[clamp(round(w.u),0,G.n-1)])return null;const o=G.at(w.u),f=[sin(o.h),-cos(o.h)];let P=[[o.x,o.z]],dir=f,ende='gleis',ziel=null,L=0;const used=new Set();
  for(let k=0;k<6;k++){const e=P[P.length-1];let b=null;R.netz.forEach((n,i)=>{if(used.has(i)||n.t)return;for(const p of[n.p,[...n.p].reverse()]){const D=hypot(p[0][0]-e[0],p[0][1]-e[1]);if(D>1.6)continue;const l=hypot(p[1][0]-p[0][0],p[1][1]-p[0][1])||1,c=((p[1][0]-p[0][0])*dir[0]+(p[1][1]-p[0][1])*dir[1])/l;if(c>.75&&(!b||D<b.D))b={D,p,i}}});if(!b)break;used.add(b.i);for(const q of b.p.slice(1)){L+=hypot(q[0]-P[P.length-1][0],q[1]-P[P.length-1][1]);P.push(q);if(L>420)break}const a=P[P.length-2],z=P[P.length-1],l=hypot(z[0]-a[0],z[1]-a[1])||1;dir=[(z[0]-a[0])/l,(z[1]-a[1])/l];if(L>420)break;
    const q=R.nahG(z[0],z[1],true);if(q&&q.d<1.6){const h=q.G.h[q.u];ziel={d:q.G.d,u:q.u,gleich:cos(h)*-dir[1]+sin(h)*dir[0]>0};break}}
  if(P.length<3)return null;const uw=round(w.u);const pts=[];for(let u=0;u<=uw;u++)pts.push([G.x[u],G.z[u],G.y[u],G.s[u],G.lim[u],G.t[u]]);
  const c=[0];for(let i=1;i<P.length;i++)c.push(c[i-1]+hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const LL=c[c.length-1];for(let q=1,j=0;q<LL;q++){while(j<P.length-2&&c[j+1]<q)j++;const t=(q-c[j])/(c[j+1]-c[j]),x=lerp(P[j][0],P[j+1][0],t),z=lerp(P[j][1],P[j+1][1],t);pts.push([x,z,R.nebenY(x,z),G.s[uw]+q*w.d,20,0])}
  const nZ=pts.length;if(ziel){const Z=R.gl[ziel.d];const m=ziel.gleich?(ziel.d===w.d?400:120):120;for(let q=1;q<m;q++){const u=ziel.gleich?ziel.u+q:ziel.u-q;if(u<0||u>=Z.n)break;pts.push([Z.x[u],Z.z[u],Z.y[u],Z.s[u],ziel.gleich&&ziel.d===w.d?Z.lim[u]:20,Z.t[u]])}}
  const n=pts.length,N=k=>Float64Array.from(pts,p=>p[k]);const W={d:w.d,n,x:N(0),z:N(1),y:N(2),s:N(3),lim:N(4),t:N(5),h:new Float64Array(n),k:new Float64Array(n),uw,nZ,ziel,zweig:w};glatt(W.x,2,2);glatt(W.z,2,2);glatt(W.y,5,2);let ph=0;for(let i=0;i<n;i++){const a=max(0,i-1),b=min(n-1,i+1);let h=atan2(W.x[b]-W.x[a],-(W.z[b]-W.z[a]));if(i)h=ph+wrap(h-ph);W.h[i]=ph=h}for(let i=1;i<n-1;i++)W.k[i]=(W.h[i+1]-W.h[i-1])/2;glatt(W.k,6,2);
  W.at=(u,o={})=>{u=clamp(u,0,n-1.001);const i=floor(u),t=u-i;o.x=lerp(W.x[i],W.x[i+1],t);o.z=lerp(W.z[i],W.z[i+1],t);o.y=lerp(W.y[i],W.y[i+1],t);o.h=lerp(W.h[i],W.h[i+1],t);o.i=i;return o};W.neben=G.neben&&((u,q,y=0,o={})=>{W.at(u,o);o.x+=cos(o.h)*q;o.z+=sin(o.h)*q;o.y+=y;return o});W.S=u=>{u=clamp(u,0,n-1.001);const i=floor(u);return lerp(W.s[i],W.s[i+1],u-i)};W.q=s=>G.q(s);W.steig=u=>{const i=clamp(round(u),4,n-5);return(W.y[i+4]-W.y[i-4])/8};return w._z=W}
