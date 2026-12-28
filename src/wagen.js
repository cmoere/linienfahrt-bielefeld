// Fahrzeugmodelle M8D und MB4: Wagenkästen, Türen, Faltenbälge, Drehgestelle, Kupplungen, Stromabnehmer, Anzeigen
// Längsachse z: 0 am Kopf, nach hinten zunehmend; x nach rechts in Fahrtrichtung; y über Schienenoberkante
import * as THREE from 'three';
import {GB,C,W,rundrecht} from './geo.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {cv,tex} from './textures.js';import {Matrix,breite,ledTextur,ledMaterial} from './led.js';
import {M,WL} from './masse.js';
import {FARBEN} from './fahrzeugdaten.js';
import {fahrzeugMaterial} from './fzmat.js';
import {baueStand,WISCH} from './fuehrerstand.js';
const {sin,cos,PI,min,max,abs,hypot,atan2,acos,sqrt,sign,floor,round}=Math;
const F=Object.fromEntries(Object.entries(FARBEN).map(([k,v])=>[k,C(v)]));
const GUM=C('#1a1c1f'),IN=C('#cfd3d2'),IN2=C('#bfc5c5'),BOD=C('#45494c'),STAHL=[.62,.64,.66],ROST=[.36,.30,.27],DK=C('#26292d'),SW=C('#121416');
const lerp=(a,b,t)=>a+(b-a)*t;
const gc=new Map(); // Geometrien je Bauteil und Maßstand, von allen Zügen gemeinsam genutzt
const netz=(b,m,sh=true)=>{const o=new THREE.Mesh(b.geo?b.geo():b,m);o.castShadow=sh;o.receiveShadow=true;return o};
export const geoLeeren=()=>gc.clear();
// kleine Zeichen: Warndreieck, Kinderwagen, Rollstuhl, Türtaster, Nichtraucher
let ZT=null;function zeichen(){if(ZT)return ZT;const[c,g]=cv(640,128);const K=(i,f)=>{g.save();g.translate(i*128+64,64);f();g.restore()};
  K(0,()=>{g.fillStyle='#fff';g.strokeStyle='#d5202a';g.lineWidth=9;g.lineJoin='round';g.beginPath();g.moveTo(0,-46);g.lineTo(48,38);g.lineTo(-48,38);g.closePath();g.fill();g.stroke();g.fillStyle='#161616';g.fillRect(-4,-18,8,30);g.fillRect(-4,19,8,8)});
  K(1,()=>{g.fillStyle='#1c5fb0';g.beginPath();g.arc(0,0,58,0,7);g.fill();g.strokeStyle=g.fillStyle='#fff';g.lineWidth=7;g.beginPath();g.arc(-2,-4,28,0,PI);g.closePath();g.fill();g.beginPath();g.moveTo(26,-4);g.lineTo(40,-26);g.stroke();for(const x of[-18,14]){g.beginPath();g.arc(x,36,8,0,7);g.fill()}});
  K(2,()=>{g.fillStyle='#1c5fb0';g.beginPath();g.arc(0,0,58,0,7);g.fill();g.strokeStyle=g.fillStyle='#fff';g.lineWidth=7;g.beginPath();g.arc(-6,-36,8,0,7);g.fill();g.beginPath();g.moveTo(-6,-24);g.lineTo(-4,4);g.lineTo(20,4);g.lineTo(30,28);g.stroke();g.beginPath();g.arc(-4,16,24,.2,4.6);g.stroke()});
  K(3,()=>{g.fillStyle='#e8c21a';g.beginPath();g.arc(0,0,52,0,7);g.fill();g.fillStyle='#1b1b1b';g.beginPath();g.moveTo(-30,0);g.lineTo(-10,-16);g.lineTo(-10,16);g.moveTo(30,0);g.lineTo(10,-16);g.lineTo(10,16);g.fill();g.fillRect(-3,-22,6,44)});
  K(4,()=>{g.fillStyle='#fff';g.fillRect(-52,-52,104,104);g.fillStyle='#1b1b1b';g.fillRect(-34,-2,56,10);g.strokeStyle='#d5202a';g.lineWidth=8;g.beginPath();g.moveTo(-42,42);g.lineTo(42,-42);g.stroke()});
  return ZT=new THREE.MeshStandardMaterial({map:tex(c,{rep:false}),transparent:true,roughness:.6,alphaTest:.3,polygonOffset:true,polygonOffsetFactor:-2,side:2})}
const zeichenGeo=new Map();function zGeo(i,s){const k=i+'_'+s;if(!zeichenGeo.has(k)){const g=new THREE.PlaneGeometry(s,s),u=g.attributes.uv;for(let j=0;j<4;j++)u.setX(j,(i+u.getX(j))/5);zeichenGeo.set(k,g)}return zeichenGeo.get(k)}
// Querschnitt des Wagenkastens: [Höhe, Einzug] von unten nach oben
const profil=h=>[[h.unten,.05],[h.blau,0],[h.fu,0],[h.fo,.02],[h.s0,.03],[h.s1,.05],[h.kante,.11],[h.dach,.25],[h.first,9]];
const PF=[F.blau,F.weiss,F.band,F.weiss,F.orange,F.weiss,F.weiss,F.dach],PM=['lack','lack','dunkel','lack','lack','lack','lack','dach'];
// Bugform: z der Stirn in Höhe y
const RK=[[0,-.05],[.735,-.05],[.74,.015],[.86,.015],[.861,0],[1.38,0],[1.40,.02],[2.90,.37],[2.93,.375],[3.28,.455],[3.34,.50],[3.42,.62],[3.47,.85]];
const bug=(m,y)=>{let i=0;while(i<RK.length-2&&y>RK[i+1][0])i++;const[a,b]=[RK[i],RK[i+1]],t=(y-a[0])/(b[0]-a[0]);const z=a[1]+(b[1]-a[1])*min(1,max(0,t));return z<=.02?z:.02+(z-.02)*m.rake};
export const HEBEN={ein:.13};
// Sitzschale aus einem Profil: Polster vorn, Kunststoffschale hinten und als Rand
const PROF=[[.225,.425],[.205,.462],[.10,.458],[-.04,.446],[-.115,.462],[-.160,.525],[-.186,.64],[-.212,.78],[-.240,.92],[-.262,1.02],[-.272,1.055]].map(([t,y])=>[-t,y]);
function schale3(pol,sch,P,u,c,s){const n=PROF.length,N=PROF.map((p,i)=>{const a=PROF[max(0,i-1)],b=PROF[min(n-1,i+1)],dt=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dt,dy);return[-dy/l,dt/l]});const G=C('#dcdfdd');
  const band=(M,q,off,um,col,uv)=>{const k=M.i.length,i0=M.p.length/3;let L=0;for(let i=0;i<n;i++){if(i)L+=Math.hypot(PROF[i][0]-PROF[i-1][0],PROF[i][1]-PROF[i-1][1]);for(const e of q){const o=off(e),w=N[i],p=P(e[0],PROF[i][1]+w[1]*o,PROF[i][0]+w[0]*o);const nq=um*(e[2]||0),ny=w[1]*um*(1-abs(e[2]||0)),nt=w[0]*um*(1-abs(e[2]||0));M.v(...p,nq*c+nt*s,ny,-nq*s+nt*c,uv?e[1]:0,uv?L*2.4:0,col)}}const m=q.length;for(let i=0;i<n-1;i++)for(let j=0;j<m-1;j++){const a=i0+i*m+j;M.i.push(a,a+1,a+m+1,a,a+m+1,a+m)}M.richte(k)};
  // Polster mit leicht gewölbter Mitte
  band(pol,[[-u,0,-.35],[-u*.72,.13,-.12],[0,.45,0],[u*.72,.77,.12],[u,.9,.35]],e=>abs(e[0])<u*.8?(e[0]===0?.024:.028):.012,1,W,1);
  band(sch,[[-u-.024,0],[u+.024,0]],()=>-.026,-1,G);
  for(const z of[-1,1]){band(sch,[[z*(u+.024),0,z],[z*(u+.0241),0,z]],e=>abs(e[0])>u+.02405?.020:-.026,1,G);band(sch,[[z*u,0],[z*(u+.024),0]],()=>.020,1,G)}
  for(const i of[0,n-1]){const w=N[i],q=(x,o)=>P(x,PROF[i][1]+w[1]*o,PROF[i][0]+w[0]*o);const k=sch.i.length;sch.q(q(-u-.024,-.026),q(u+.024,-.026),q(u+.024,.022),q(-u-.024,.022),G)}}
// Entwerter am Rohr: gerundetes Gehäuse, Beschriftung zum Gang
function entwerter(I,x,y,z,rot){const c=rot?C('#ab240c'):C('#d9480f'),m=x>0?-1:1;I('innen').box(x,y,z,.125,.40,.17,0,c,{boden:1});I('innen').box(x,y+.40,z,.10,.018,.145,0,c);I('innen').box(x,y-.018,z,.10,.018,.145,0,c,{boden:1});I('stange').scheibe([x+m*.064,y+.37,z],[m,0,0],.011,10,[.75,.76,.77]);const U=rot?.25:0,a=z-m*.080,e=z+m*.080,X=x+m*.0636;I('zettel').quad([X,y+.02,e],[X,y+.02,a],[X,y+.34,a],[X,y+.34,e],[U,0],[U+.25,0],[U+.25,.5],[U,.5],W);for(const q of[y+.45,y-.06])I('stange').box(x,q,z,.05,.05,.05,0,[.80,.81,.82],{boden:1})}
// Helligkeit aller Anzeigen am Zug: tagl 1 am Tag, 0 in der Nacht
/* roter Lichtschein um die Türleuchte */let _sch=null;const schein=()=>{if(_sch)return _sch;const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,1,32,32,31);r.addColorStop(0,'rgba(255,50,20,.75)');r.addColorStop(.35,'rgba(255,30,10,.22)');r.addColorStop(1,'rgba(255,20,0,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return _sch=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false})};
export const LEDTAG={value:1},LEDHELL={value:1};const AMBER=[255,150,40];
const WEISS=[255,255,255],ledFarbe=l=>({1:[24,84,235],2:[70,190,30],3:[255,205,0],4:[235,20,24]})[l]||[90,90,90];
/* Die Zielanzeigen schreiben durchgehend groß */const gross=t=>String(t).toUpperCase();const umbrich=(t,W)=>{const q=t.split(/(?<=[ /-])/);for(let i=q.length-1;i>0;i--){const a=q.slice(0,i).join('').trim(),b=q.slice(i).join('').trim();if(breite(a,'normal')<=W&&breite(b,'normal')<=W)return[a,b]}return null};
// Ablauf nach Aufnahmen: Klappe schwenkt weg, die untere Stufe dreht heraus, zugleich senkt sich die Bodenplatte vor der Tür zur oberen Stufe
const weich=x=>{x=max(0,min(1,x));return x*x*(3-2*x)};
function trittLage(tr,f){const{N,b,y0}=tr.userData,a=weich(f/.35),c=weich((f-.2)/.65),d=weich((f-.1)/.9),z=.17*weich((d-.25)/.75);N.kl.position.set(.342-.36*a,0,0);N.zu.visible=f<=0;N.se.visible=f>0;N.kl.visible=f>0&&a<.98;N.ob.position.set(-z,b-.002-(b-.62)*d,0);N.se.position.set(.342-z-.03*d,b-.255-(b-.62)*d,0);N.mi.position.set(.12,.40,0);N.mi.visible=f>.12;N.un.position.set(.33-.02*c,y0+.02+(.21-y0)*c,0);N.un.rotation.z=(1-c)*PI*.48;N.un.visible=f>.2}
export class Fzg{
  // opt: zug ['M8D','MB4','M8Dr'], stufe 2 eigener Zug mit Innenraum, 1 übrige Züge; lack; nr
  constructor(art,opt={}){this.o=opt;this.d=opt.detail!==false;this.g=new THREE.Group();this.teile=[];this.tueren=[];this.dreh=[];this.pante=[];this.kupp=[];this.balg=[];this.fein=[];this.innenG=[];this.M=fahrzeugMaterial();this.lack=opt.lack||'led';
    this.mkLed('vorn',120,24,'#241a10');this.mkLed('seite',96,16,'#241a10');this.mkLed('innen',128,14,'#1c1e14');this.mk('haelt',160,56);this.zeigHaelt(false);
    const L=c=>new THREE.MeshBasicMaterial({color:c});this.LA=[0,1].map(()=>({sw:L('#999'),fern:L('#999'),rl:L('#400'),bw:L('#300'),bl:L('#420'),br:L('#420'),nb:L('#999')}));this.tm={aus:L('#23262a'),frei:L('#22c55e'),warn:L('#ff3b1f'),zu:L('#4a1410'),rot:new THREE.MeshBasicMaterial({color:'#ff1808',toneMapped:false})};this.nrT={};
    let o=.35;opt.zug.forEach((w,u)=>{const t=w==='MB4'?'MB4':'M8D',m=M[t],r=w==='M8Dr',ganz=WL[t]-.7;const K=[];let z=0;m.kasten.forEach((l,k)=>{K.push([z,l,k]);z+=l+m.fuge});if(r)K.reverse();
      for(const[z,l,k]of K){const kopf=t==='MB4'?'mb':k===0?'cab':k===2?'heck':'mitte';this.kasten({w:t,wagen:u,kopf,k,z0:r?o+ganz-z-l:o+z,len:l,rev:r?1:0,von:z})}
      m.dreh.forEach((d,k)=>this.gestell(t,u,r?o+ganz-d:o+d,t==='M8D'&&(k===0||k===3),r));o+=WL[t]});this.L=o-.35;this.kupplungen();if(this.d)this.klein()}
  mk(n,w,h){const[c,g]=cv(w,h),t=tex(c,{rep:false});this[n+'C']=g;this[n+'T']=t;this[n+'M']=new THREE.MeshBasicMaterial({map:t})}
  // Leuchtpunkte einer Anzeige: w mal h Punkte, Farbe je Punkt
  mkLed(n,w,h,aus){const m=this[n+'L']=new Matrix(w,h),t=this[n+'T']=ledTextur(m),M=this[n+'M']=ledMaterial(t,w,h,{aus,winkel:.12});M.uniforms.tagl=LEDTAG;M.uniforms.hell=LEDHELL}
  // ---------- Anzeigen
  // Liefert Kennung, Ziel, Farbe des Kennungsfelds (null ohne Feld). E-Fahrten: Farbe nach den Vorlagen (Sieker Mitte gelb, R.-Oetker-Halle rot)
  zielText(art,line,ziel){const T={betrieb:['','Betriebsfahrt'],sonder:['S','Sonderfahrt',0],nicht:['','Nicht einsteigen'],aus:['','Außer Betrieb'],schule:['','Fahrschule'],e3:['E','Sieker Mitte',3],e4:['E','R.-Oetker-Halle',4]}[art];return T||[line,ziel,line]}
  // Größte Schrift, die passt: hohe fette Schrift, dann normale, danach bekannte Abkürzung oder zwei Zeilen
  setzZiel(m,t,x0,x1,mitte){t=gross(t);const W=x1-x0,H=m.h,f=AMBER;const pass=(q,g,b)=>breite(q,g,b)<=W;const zeig=(q,g,b,y)=>{const w=breite(q,g,b);m.text(q,mitte?x0+(W-w)/2:x0,y,{gr:g,fett:b,f,x0,x1})};
    if(H>=20){if(!mitte&&pass(t,'riesig',true))return zeig(t,'riesig',true,floor((H-20)/2));for(const[g,b]of[['hoch',true],['hoch',false]])if(pass(t,g,b))return zeig(t,g,b,floor((H-14)/2));const Z=umbrich(t,W);if(Z)return Z.forEach((q,i)=>zeig(q,'normal',pass(q,'normal',true),1+i*floor(H/2)));return zeig(t,'normal',false,floor((H-10)/2))}
    for(const[g,b]of[['normal',true],['normal',false],['klein',false]])if(pass(t,g,b))return zeig(t,g,b,floor((H-(g==='klein'?7:10))/2));zeig(t.replace('STRASSE','STR.'),'klein',false,floor((H-7)/2))}
  // „Nicht einsteigen“: gelbe Schrägstreifen links, Text in zwei Zeilen
  nichtEin(m){const H=m.h,b=round(H*1.05);for(let y=0;y<H;y++)for(let x=0;x<b;x++)if((x+y)%8<4)m.set(x,y,[255,190,0]);const g=H>=20?'normal':'klein';['NICHT','EINSTEIGEN'].forEach((q,i)=>{const fett=H>=20,w=breite(q,g,fett);m.text(q,b+(m.w-b-w)/2,(H>=20?1:0)+i*floor(H/2),{gr:g,fett,f:AMBER})})}
  text(line,ziel,naechst,art='linie',aus={}){let lf;[line,ziel,lf]=this.zielText(art,line,ziel);line=String(line||'');this._t=[line,ziel];
    const mal=(n,dunkel)=>{const m=this[n+'L'],H=m.h;m.leer();if(!dunkel&&art==='nicht')this.nichtEin(m);else if(!dunkel){let x0=1;if(line){const gr=H>=20?'riesig':'normal',b=breite(line,gr,true),w=max(H,b+4),h=H>=20?20:10,X=floor((w-b)/2+.5),Y=floor((H-h)/2);if(lf){m.feld(0,0,w,H,ledFarbe(lf));m.textRand(line,X,Y,{gr,fett:true,f:WEISS})}else m.text(line,X,Y,{gr,fett:true,f:AMBER});x0=w+3}this.setzZiel(m,ziel||'',x0,m.w-1,!line)}this[n+'T'].needsUpdate=true};
    mal('vorn',aus.front);mal('seite',aus.seite);if(naechst!==undefined)this.innen(naechst)}
  innen(t){if(this._i===t)return;this._i=t;const m=this.innenL;m.leer();const q=t||'';const g=breite(q,'normal')<=m.w-2?'normal':'klein';m.text(q,max(1,floor((m.w-breite(q,g))/2)),floor((m.h-(g==='klein'?7:10))/2),{gr:g,f:[225,235,70]});this.innenT.needsUpdate=true}
  zeigHaelt(an){if(this._ha===an)return;this._ha=an;const g=this.haeltC;g.fillStyle='#140707';g.fillRect(0,0,160,56);g.fillStyle=an?'#ff4632':'#3a1512';g.font='600 32px "Barlow Condensed",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('Wagen hält',80,30);this.haeltT.needsUpdate=true}
  // ---------- Wagenkasten
  kasten(q){const m=M[q.w],g=new THREE.Group(),d=this.d,mat=this.M,h=m.h;this.g.add(g);const key=`${q.w}${q.kopf}${d?1:0}`;let G=gc.get(key);if(!G){G=this.bauKasten(q,m,d);gc.set(key,G)}
    const kein=['glas','scheibe','innen','sitz','sitzmb','zettel','stange','schale','decke','pult'];const inn=new THREE.Group();g.add(inn);
    for(const k in G.b){const name=k.replace('_i','');const o=netz(G.b[k],mat[name],!kein.includes(name));if(name==='glas'||name==='scheibe'){o.renderOrder=8;o.receiveShadow=false}o.name=name;(k.endsWith('_i')?inn:g).add(o)}if(d)this.innenG.push(inn);
    const sek=this.teile.length;const von=q.von,t={g,z0:q.z0,len:q.len,drehs:null,rev:!!q.rev,wagen:q.wagen,kopf:q.kopf,wag:q.w,plaetze:G.pl,Y:{f:h.boden,h:h.fo,r:3.14},T:G.T};
    const D=m.dreh;t.drehs=q.w==='MB4'?[D[0],D[1]]:q.k===0?[D[0],D[1]]:q.k===1?[D[1]-von,D[2]-von]:[D[2]-von,D[3]-von];this.teile.push(t);
    if(d)for(const T of G.T)for(const s of[1,-1])this.tuer(g,sek,q,m,s,T);
    else{ // übrige Züge: geschlossene Türen je Kasten zu wenigen Teilen zusammengefasst
      const k='tm'+key;let Z=gc.get(k);if(!Z){const t0=new THREE.Group();for(const T of G.T)for(const s of[1,-1])this.tuer(t0,sek,q,m,s,T);this.tueren.length=0;t0.updateMatrixWorld(true);const L=new Map();t0.traverse(o=>{if(o.isMesh){const x=o.geometry.clone().applyMatrix4(o.matrixWorld);L.has(o.material)?L.get(o.material).push(x):L.set(o.material,[x])}});Z=[...L].map(([mt,l])=>[mergeGeometries(l),mt]);gc.set(k,Z)}for(const[x,mt]of Z)g.add(netz(x,mt,mt===mat.lack))}
    this.beschriftung(g,q,m,G);if(q.kopf==='cab')this.lampen(g,m,q);if(q.kopf==='heck')this.heckLampen(g,m,q);
    if((q.w==='M8D'&&q.k===0)||q.w==='MB4')this.stromabnehmer(g,m,sek);
    if(d&&q.kopf==='cab')baueStand(this,g,m,!!q.rev);
    // Faltenbalg zwischen diesem und dem vorigen Kasten desselben Wagens
    const vor=this.teile[sek-1];if(vor&&vor.wagen===t.wagen)this.balgBau(vor,t,m)}
  bauKasten(q,m,d){const B={},b=k=>B[k]||(B[k]=new GB()),h=m.h,L=q.len,hw=m.breite/2,P=profil(h),n=P.length-1,pl=[];const cab=q.kopf==='cab',heck=q.kopf==='heck',mb=q.kopf==='mb';const kA=cab||mb,kE=heck||mb; // verjüngt am Anfang, am Ende
    const bw=e=>e>=m.verj?hw:m.bug+(hw-m.bug)*max(0,e)/m.verj; // halbe Breite im Abstand e vom Kopf
    const halbB=z=>min(kA?bw(z):hw,kE?bw(L-z):hw);const X=(k,z)=>k===n?0:halbB(z)-P[k][1];
    const Ti=q.w==='MB4'?[0,1,2]:[q.k];const T=Ti.map(i=>({t:m.tuer[i]-q.von,w:m.tuerw[i],i}));const TR=T.map(t=>{const r=t.w>1?.16:.12;return[t.t-t.w/2-r/2,t.t+t.w/2+r/2]}); // Türöffnung mit Rahmen
    const Fe=m.fenster[q.w==='MB4'?0:q.k];
    // Seitenwände in Abschnitten
    const a0=kA?m.verj:0,e0=kE?L-m.verj:L;const cuts=new Set([a0,e0]);for(const[a,e]of TR){cuts.add(a);cuts.add(e)}for(const[a,e]of Fe){cuts.add(a);cuts.add(e)}const Z=[...cuts].filter(z=>z>=a0-1e-6&&z<=e0+1e-6).sort((x,y)=>x-y);
    const seite=(s,z0,z1,y0,y1,mk,col,ein=0,x0,x1)=>{const Xx=(y,z)=>{let k=0;while(k<n-1&&y>P[k+1][0]+1e-6)k++;const t=(y-P[k][0])/(P[k+1][0]-P[k][0]);const a=X(k,z),e=k+1===n?0:X(k+1,z);return(a+(e-a)*t-ein)*s};b(mk).q([Xx(y0,z1),y0,z1],[Xx(y0,z0),y0,z0],[Xx(y1,z0),y1,z0],[Xx(y1,z1),y1,z1],col,z1-z0,y1-y0)};
    for(let i=0;i<Z.length-1;i++){const z0=Z[i],z1=Z[i+1],mz=(z0+z1)/2;if(z1-z0<1e-4)continue;const tu=TR.some(t=>mz>t[0]&&mz<t[1]),fe=Fe.some(f=>mz>f[0]&&mz<f[1]);
      for(const s of[1,-1]){for(let k=tu?5:0;k<7;k++){if(k===2&&fe){this.fenster(b,s,z0,z1,h,(y,z)=>seite,hw,d,seite);continue}seite(s,z0,z1,P[k][0],P[k+1][0],PM[k],PF[k])}
        if(tu){ // Türrahmen, Schwelle, Trittstufenschacht
          for(const z of[z0,z1])b('dunkel').box(s*(hw-.05),h.boden,z+(z===z0?.03:-.03),.1,h.s1-h.boden,.06,0,GUM);b('dunkel').box(s*(hw-.06),h.s1-.05,mz,.12,.05,z1-z0,0,GUM,{boden:1});if(!d){b('metall').box(s*(hw-.10),h.boden-.03,mz,.2,.035,z1-z0-.1,0,STAHL,{boden:1});b('dunkel').box(s*(hw-.19),h.unten,mz,.3,h.boden-h.unten-.04,z1-z0-.04,0,SW)}else{/* offener Schacht für die Trittstufen */const u=h.unten-.05,H=h.boden-u-.004;b('dunkel').box(s*(hw-.435),u,mz,.02,H,z1-z0,0,SW);for(const z of[z0+.012,z1-.012])b('dunkel').box(s*(hw-.23),u,z,.40,H,.022,0,C('#2b2e31'))}}
        if(d)this.innenwand(b,s,z0,z1,h,hw,tu,fe)}}
    // Blechstöße, Klappenfugen in der Schürze und schmale Regenrinne
    {const xy=(y,z)=>{let k=0;while(k<n-1&&y>P[k+1][0]+1e-6)k++;const t=(y-P[k][0])/(P[k+1][0]-P[k][0]),a=X(k,z);return a+((k+1===n?0:X(k+1,z))-a)*t};const FU=C('#8f969a'),FB=C('#0d2c5e'),frei=z=>!TR.some(t=>z>t[0]-.08&&z<t[1]+.08);
      const fuge=(s,z,y0,y1,w,c)=>b('dunkel').q([s*(xy(y0,z)+.0025),y0,z+w],[s*(xy(y0,z)+.0025),y0,z-w],[s*(xy(y1,z)+.0025),y1,z-w],[s*(xy(y1,z)+.0025),y1,z+w],c);
      const laengs=(s,z0,z1,y,w,c)=>b('dunkel').q([s*(xy(y-w,z1)+.0025),y-w,z1],[s*(xy(y-w,z0)+.0025),y-w,z0],[s*(xy(y+w,z0)+.0025),y+w,z0],[s*(xy(y+w,z1)+.0025),y+w,z1],c);
      for(const s of[1,-1]){for(let z=a0+.42;z<e0-.2;z+=1.18)if(frei(z))fuge(s,z,h.unten+.03,h.blau-.012,.004,FB);for(let z=a0+.95;z<e0-.4;z+=2.36)if(frei(z)&&!Fe.some(f=>abs(f[0]-z)<.05||abs(f[1]-z)<.05))fuge(s,z,h.blau+.01,h.fu-.03,.0035,FU);
        for(let i=0;i<Z.length-1;i++){const m2=(Z[i]+Z[i+1])/2;if(TR.some(t=>m2>t[0]&&m2<t[1]))continue;laengs(s,Z[i],Z[i+1],h.blau,.006,FB);laengs(s,Z[i],Z[i+1],h.unten+.028,.005,FB)}}}
    // Dachmitte
    for(let i=0;i<Z.length-1;i++)for(const s of[1,-1])b('dach').q([s*X(7,Z[i]),h.dach,Z[i]],[s*X(7,Z[i+1]),h.dach,Z[i+1]],[0,h.first,Z[i+1]],[0,h.first,Z[i]],F.dach);
    if(d)for(let z=a0+.05;z<e0;z+=.085)for(const s of[1,-1])b('dach_f'in B?'dach':'dach').q([s*.88,h.dach+.004,z],[s*.88,h.dach+.004,z+.03],[0,h.first+.012,z+.03],[0,h.first+.012,z],C('#3f4448'));
    if(cab)this.bugBau(b,m,X,P,bw,d);if(heck)this.endBau(b,m,X,P,bw,L,-1,d,1);if(mb){this.endBau(b,m,X,P,bw,0,1,d,0);this.endBau(b,m,X,P,bw,L,-1,d,0)}
    // Stirnwände am Gelenk
    for(const[z,dir]of[...(kA?[]:[[0,1]]),...(kE?[]:[[L,-1]])]){const R=balgRing(m,0),A=[];for(let k=0;k<n;k++)A.push([hw-P[k][1],P[k][0]]);A.push([0,h.first]);for(const s of[1,-1]){for(let k=0;k<A.length-1;k++){const t0=k/(A.length-1),t1=(k+1)/(A.length-1),r=t=>{const i=t*(R.length-1),j=min(R.length-2,floor(i)),f=i-j;return[lerp(R[j][0],R[j+1][0],f),lerp(R[j][1],R[j+1][1],f)]};const p=r(t0),u=r(t1);b('dunkel').q([s*A[k][0],A[k][1],z],[s*p[0],p[1],z],[s*u[0],u[1],z],[s*A[k+1][0],A[k+1][1],z],GUM)}}}
    this.unterbau(b,q,m,d,T);this.dachAuf(b,q,m,d);if(d)this.raum(b,q,m,T,pl);
    return{b:Object.fromEntries(Object.entries(B).filter(([,g])=>g.i.length).map(([k,g])=>[k,g.geo()])),T,pl}}
  // Fenster mit Gummirahmen und Klappflügel oben
  fenster(b,s,z0,z1,h,_,hw,d,seite){const r=.035;seite(s,z0,z1,h.fu,h.fu+r,'dunkel',GUM);seite(s,z0,z1,h.fo-r,h.fo,'dunkel',GUM);seite(s,z0,z0+r,h.fu+r,h.fo-r,'dunkel',GUM);seite(s,z1-r,z1,h.fu+r,h.fo-r,'dunkel',GUM);seite(s,z0+r,z1-r,h.fu+r,h.fo-r,d?'glas':'dglas',W,.012);if(z1-z0>.8)seite(s,z0+r,z1-r,h.fo-.42,h.fo-.385,'dunkel',GUM,-.004)
    if(d){const u=.07;const Q=(a,e,y)=>b('innen').q([s*hw,y,a],[s*hw,y,e],[s*(hw-u),y,e],[s*(hw-u),y,a],IN);Q(z0,z1,h.fu+.01);Q(z0,z1,h.fo-.01);for(const z of[z0+.01,z1-.01])b('innen').q([s*hw,h.fu,z],[s*(hw-u),h.fu,z],[s*(hw-u),h.fo,z],[s*hw,h.fo,z],IN)}}
  innenwand(b,s,z0,z1,h,hw,tu,fe){const x=s*(hw-.07),q=(y0,y1,c,x0=x,x1=x)=>b('innen').q([x0,y0,z0],[x0,y0,z1],[x1,y1,z1],[x1,y1,z0],c);if(!tu){q(h.boden,h.boden+.36,C('#7d8386'));q(h.boden+.36,h.fu,IN);if(!fe)q(h.fu,h.fo,IN)}
    q(h.fo+(tu?.12:0),3.14,IN2,s*(hw-.07),s*(hw-.40)); // Voute
    q(3.14,3.145,C('#dfe2e0'),s*(hw-.40),0)}
  // Bug des M8D
  bugBau(b,m,X,P,bw,d){const h=m.h,Vz=m.verj,Hw=(y,z)=>{let k=0;while(k<P.length-2&&y>P[k+1][0]+1e-6)k++;const t=(y-P[k][0])/(P[k+1][0]-P[k][0]),i=k+1>=P.length-1?P[k][1]:lerp(P[k][1],P[k+1][1],t);return bw(z)-i};const r=.055;
    // Seiten von der Stirn bis zum Ende der Verjüngung; f(y) Stirnlinie
    const S=(s,mk,col,y0,y1,za0,za1,ze0=Vz,ze1=Vz,ein=0)=>{const N=3;for(let i=0;i<N;i++){const t0=i/N,t1=(i+1)/N,p=(y,z)=>[s*(Hw(y,z)-ein),y,z];const a=lerp(za0,ze0,t0),a2=lerp(za0,ze0,t1),c=lerp(za1,ze1,t0),c2=lerp(za1,ze1,t1);b(mk).q(p(y0,a2),p(y0,a),p(y1,c),p(y1,c2),col)}};
    const V=y=>bug(m,y)+r;const kipp=1.38; // Unterkante Frontscheibe
    const Lv=[.30,.55,.735],Q=y=>Hw(max(h.unten,y),0);
    for(const s of[1,-1]){
      S(s,'lack',F.blau,h.unten,h.blau,V(.4),V(.7));S(s,'lack',F.weiss,h.blau,kipp,V(.75),V(1.3));
      // Weiß bis zur schrägen Fensterkante, dann Kabinenfenster
      const zf0=V(1.45),y0=kipp+.04,y1=h.fu;const p=(y,z,ein=0)=>[s*(Hw(y,z)-ein),y,z];
      b('lack').q(p(kipp,Vz),p(kipp,V(kipp)),p(y0,zf0),p(y1,Vz),F.weiss);
      const zo=V(h.fo),ra=.03;const E=[[y0,zf0],[y1,Vz],[h.fo,Vz],[h.fo,zo]],I=[[y0+ra+.01,zf0+ra+.02],[y1+ra,Vz-ra],[h.fo-ra,Vz-ra],[h.fo-ra,zo+ra+.01]];for(let i=0;i<4;i++){const j=(i+1)%4;b('dunkel').q(p(...E[i]),p(...E[j]),p(...I[j]),p(...I[i]),GUM)}b(d?'glas':'dglas').q(p(...I[1],.01),p(...I[0],.01),p(...I[3],.01),p(...I[2],.01),W);if(d){b('dunkel').q(p(I[2][0]-.24,I[2][1],-.003),p(I[3][0]-.24,I[3][1]-.05,-.003),p(I[3][0]-.215,I[3][1]-.04,-.003),p(I[2][0]-.215,I[2][1],-.003),GUM)}
      S(s,'lack',F.weiss,h.fo,h.s0,V(h.fo),V(h.s0));S(s,'lack',F.weiss,h.s0,h.s1,V(h.s0),V(h.s1));S(s,'lack',F.weiss,h.s1,h.kante,V(h.s1),V(h.kante));S(s,'lack',F.weiss,h.kante,h.dach,V(h.kante),V(h.dach));
      // Orange läuft nach vorn spitz aus
      {const z0=.78,N=8;for(let i=0;i<N;i++){const t0=i/N,t1=(i+1)/N,g=t=>min(1,t*1.25)**.8;const y=(t,o)=>o?h.s1:lerp(h.s1-.012,h.s0,g(t));const z=t=>lerp(z0,Vz,t);const v=(yy,zz)=>[s*(Hw(yy,zz)+.004),yy,zz];b('lack').q(v(y(t1,0),z(t1)),v(y(t0,0),z(t0)),v(y(t0,1),z(t0)),v(y(t1,1),z(t1)),F.orange)}}
      b('dach').q([s*Hw(h.dach,Vz),h.dach,Vz],[s*Hw(h.dach,V(h.dach)),h.dach,V(h.dach)],[0,h.first,V(h.first)+.02],[0,h.first,Vz],F.dach);
      // gerundete Ecke zwischen Seite und Stirn
      const Y=[.30,.55,.735,.74,.86,.861,1.10,1.38,1.40,1.9,2.4,2.90,2.93,3.28,3.34,3.42];for(let i=0;i<Y.length-1;i++){const ya=Y[i],yb=Y[i+1],K=5,ym=(ya+yb)/2;const col=ym<.737?F.blau:ym<.861?GUM:ym>1.39&&ym<3.29?GUM:F.weiss,mk=ym>.737&&ym<.861||ym>1.39&&ym<3.29?'dunkel':'lack';const pt=(y,t)=>{const a=t*PI/2,hx=Hw(max(h.unten,y),bug(m,y)+r)+(ym<.737?.012:0);return[s*(hx-r+r*cos(a)*1),y,bug(m,y)+r-r*sin(a)]};for(let k=0;k<K;k++)b(mk).q(pt(ya,k/K),pt(ya,(k+1)/K),pt(yb,(k+1)/K),pt(yb,k/K),col)}}
    // Stirnflächen
    const st=(ya,yb,mk,col,x0=null,x1=null,vor=0)=>{const w=y=>Hw(max(h.unten,y),bug(m,y)+r)-r;const a=x0??-w(ya),e=x1??w(ya),a2=x0??-w(yb),e2=x1??w(yb);b(mk).q([e,ya,bug(m,ya)-vor],[a,ya,bug(m,ya)-vor],[a2,yb,bug(m,yb)-vor],[e2,yb,bug(m,yb)-vor],col,e-a,yb-ya)};
    st(.30,.55,'lack',F.blau);st(.55,.735,'lack',F.blau);{const w=Hw(h.unten,0);b('dunkel').q([w,.735,-.05],[-w,.735,-.05],[-w,.74,.02],[w,.74,.02],GUM)}st(.74,.86,'dunkel',GUM);st(.861,1.38,'lack',F.weiss);st(3.28,3.34,'lack',F.weiss);st(3.34,3.42,'lack',F.weiss);
    b('dunkel').box(0,.555,-.056,1.25,.012,.012,0,C('#17486f'));
    // Lüftungsgitter zwischen den Reflektoren, Griff und Klappen
    for(let i=0;i<4;i++)b('metall').box(0,.76+i*.022,.004,.62,.010,.02,0,[.22,.23,.25]);b('dunkel').box(0,1.135,-.004,1.36,.008,.01,0,C('#b9bcba'));for(const x of[-.34,.34])b('dunkel').box(x,.875,-.004,.008,.49,.01,0,C('#b9bcba'));b('metall').rohr([-.13,1.30,-.03],[.13,1.30,-.03],.014,8,[.8,.8,.8],1);for(const x of[-.12,.12])b('metall').rohr([x,1.30,-.03],[x,1.30,.0],.01,6,[.8,.8,.8]);for(const x of[-.27,.27])b('metall').scheibe([x,1.24,-.003],[0,0,-1],.010,8,[.3,.3,.3]);
    // Scheibenrahmen und Scheibe
    const wS=y=>Hw(y,bug(m,y)+r)-r,rf=.032;const fr=(ya,yb,x0,x1)=>st(ya,yb,'dunkel',GUM,x0,x1);st(1.38,1.40+rf,'dunkel',GUM);st(2.90-.02,2.95,'dunkel',GUM);st(3.265,3.28,'dunkel',GUM);
    for(const s of[1,-1]){const z=y=>bug(m,y);b('dunkel').q([s*wS(1.4),1.4,z(1.4)],[s*(wS(1.4)-rf),1.4,z(1.4)],[s*(wS(3.28)-rf),3.28,z(3.28)],[s*wS(3.28),3.28,z(3.28)],GUM)}
    {const z=y=>bug(m,y)+.012,y0=1.44,y1=2.885,x0=wS(y0)-rf,x1=wS(y1)-rf;b(d?'scheibe':'dglas').q([x0,y0,z(y0)],[-x0,y0,z(y0)],[-x1,y1,z(y1)],[x1,y1,z(y1)],W)}
    if(d)for(const s of[1,-1]){const K=[[1.36,1.44],[2.14,2.14],[2.90,2.90]];for(let i=0;i<2;i++){const A=y=>[s*(wS(y)-.040),y,bug(m,y)+.03],E=y=>[s*(Hw(y,bug(m,y)+r)-.012),y,bug(m,y)+r+.045];b('pult').q(A(K[i][0]),E(K[i][0]),E(K[i+1][0]),A(K[i+1][0]),C('#2b2f32'))}}
    b('dunkel').q([.70,2.95,bug(m,2.95)+.05],[-.70,2.95,bug(m,2.95)+.05],[-.68,3.27,bug(m,3.27)+.05],[.68,3.27,bug(m,3.27)+.05],SW);
    // Leuchtengehäuse
    const l=m.licht;for(const s of[1,-1]){b('dunkel').scheibe([s*l.innen,l.y,-.004],[0,0,-1],l.r+.018,20,C('#8b8f90'));b('dunkel').scheibe([s*l.aussen,l.y,-.004],[0,0,-1],l.r+.016,20,C('#3a1a16'))}
    // Regenrinne, Rundumleuchte, Antenne, Kleinleuchte auf dem Dach
    if(d||1){b('metall').zyl(.42,3.40,.78,.075,.075,.20,14,[.55,.57,.58]);b('metall').scheibe([.42,3.60,.78],[0,1,0],.075,14,[.6,.62,.62]);b('metall').box(-.25,3.44,.72,.16,.10,.12,0,[.62,.63,.60]);b('dunkel').tri([-.62,3.40,.70],[-.62,3.40,.92],[-.62,3.54,.90],[0,0],[1,0],[1,1],SW)}
    // Hilfskupplung hinter der Schürze, Bahnräumer
    b('unter').box(0,.42,.36,.24,.22,.55,0,DK,{boden:1});b('unter').box(0,.14,.75,1.5,.20,.05,0,ROST,{boden:1})}
  // Heck des M8D und beide Enden des MB4
  endBau(b,m,X,P,bw,z0,dir,d,m8){const h=m.h,V=m.verj,Hw=(y,e)=>{let k=0;while(k<P.length-2&&y>P[k+1][0]+1e-6)k++;const t=(y-P[k][0])/(P[k+1][0]-P[k][0]),i=k+1>=P.length-1?P[k][1]:lerp(P[k][1],P[k+1][1],t);return bw(e)-i},Z=e=>z0+dir*e;const rk=y=>m8?max(0,(y-h.fu)*.13):0;const c=.05;
    const Lv=[[h.unten,h.blau,'lack',F.blau],[h.blau,h.fu,'lack',F.weiss],[h.fu,h.fo,'f'],[h.fo,h.s0,'lack',F.weiss],[h.s0,h.s1,'lack',F.orange],[h.s1,h.kante,'lack',F.weiss],[h.kante,h.dach,'lack',F.weiss]];
    for(const[ya,yb,mk,col]of Lv)for(const s of[1,-1]){const p=(y,e,ein=0)=>[s*(Hw(y,e)-ein),y,Z(e)];if(mk==='f'){const a=rk(ya)+c,a2=rk(yb)+c,r=.05,e1=V;const E=[[ya,a],[ya,e1],[yb,e1],[yb,a2]],I=[[ya+r,a+r],[ya+r,e1-.12],[yb-r,e1-.12],[yb-r,a2+r]];for(let i=0;i<4;i++){const j=(i+1)%4;b('dunkel').q(p(...E[i]),p(...E[j]),p(...I[j]),p(...I[i]),i===1?F.band:GUM)}b(d?'glas':'dglas').q(p(...I[0],.01),p(...I[1],.01),p(...I[2],.01),p(...I[3],.01),W)}
      else b(mk).q(p(ya,rk(ya)+c),p(ya,V),p(yb,V),p(yb,rk(yb)+c),col);
      for(let k=0;k<4;k++){const q=(y,t)=>{const a=t*PI/2;return[s*(Hw(y,rk(y)+c)-c+c*cos(a)),y,Z(rk(y)+c-c*sin(a))]};b(mk==='f'?'dunkel':'lack').q(q(ya,k/4),q(ya,(k+1)/4),q(yb,(k+1)/4),q(yb,k/4),mk==='f'?GUM:col)}}
    const st=(ya,yb,mk,col,x=null,ein=0)=>{const w=y=>x??Hw(y,rk(y)+c)-c;b(mk).q([w(ya),ya,Z(rk(ya)+ein)],[-w(ya),ya,Z(rk(ya)+ein)],[-w(yb),yb,Z(rk(yb)+ein)],[w(yb),yb,Z(rk(yb)+ein)],col,2*w(ya),yb-ya)};
    st(h.unten,h.blau,'lack',F.blau);st(h.blau,h.fu,'lack',F.weiss);st(h.fu,h.fu+.05,'dunkel',GUM);st(h.fo-.05,h.fo,'dunkel',GUM);{const w=y=>Hw(y,rk(y)+c)-c;for(const s of[1,-1])b('dunkel').q([s*w(h.fu),h.fu,Z(rk(h.fu))],[s*(w(h.fu)-.06),h.fu,Z(rk(h.fu))],[s*(w(h.fo)-.06),h.fo,Z(rk(h.fo))],[s*w(h.fo),h.fo,Z(rk(h.fo))],GUM);const x=w(h.fu)-.06;b(d?'glas':'dglas').q([x,h.fu+.05,Z(.01+rk(h.fu))],[-x,h.fu+.05,Z(.01+rk(h.fu))],[-x,h.fo-.05,Z(.01+rk(h.fo))],[x,h.fo-.05,Z(.01+rk(h.fo))],W)}
    st(h.fo,h.s0,'lack',F.weiss);st(h.s0,h.s1,'lack',F.weiss);st(h.s1,h.kante,'lack',F.weiss);st(h.kante,h.dach,'lack',F.weiss);
    for(const s of[1,-1])b('dach').q([s*(Hw(h.dach,rk(h.dach)+c)),h.dach,Z(rk(h.dach))],[s*Hw(h.dach,V),h.dach,Z(V)],[0,h.first,Z(V)],[0,h.first,Z(.3)],F.dach);
    if(m8){b('dunkel').box(-dir*.30,2.98,Z(rk(3.05)-.004),.30,.26,.03,0,GUM);b('dunkel').box(0,.76,Z(.01),1.5,.10,.05,0,GUM);for(const s of[1,-1])b('dunkel').box(s*.55,.90,Z(-.004),.44,.19,.02,0,C('#caccca'))}
    b('unter').box(0,h.unten+.02,Z(.5),1.3,.25,.5,0,DK,{boden:1})}
  // Untergestell, Geräte unter dem Boden
  unterbau(b,q,m,d,T){const h=m.h,L=q.len,hw=m.breite/2,D=q.w==='MB4'?m.dreh:m.dreh.map(x=>x-q.von);const frei=(z,l)=>!D.some(x=>abs(x-z)<l/2+1.45);b('unter').box(0,h.boden-.13,L/2,m.bug*2-.2,.10,L-.3,0,DK,{boden:1});const V=m.verj,za=q.kopf==='cab'||q.kopf==='mb'?V:0,ze=q.kopf==='heck'||q.kopf==='mb'?L-V:L,bg=m.bug-.08,hb=hw-.08,y=h.boden;if(!d)b('innen').q([-hb,y,ze],[hb,y,ze],[hb,y,za],[-hb,y,za],BOD);else{/* Aussparungen vor den Türen, dort liegt die absenkbare Bodenplatte */const hi=hw-.425;b('innen').q([-hi,y,ze],[hi,y,ze],[hi,y,za],[-hi,y,za],BOD);const K=[za,...T.flatMap(t=>[t.t-t.w/2-.02,t.t+t.w/2+.02]),ze];for(let i=0;i<K.length;i+=2)if(K[i+1]>K[i])for(const v of[1,-1]){const x0=v>0?hi:-hb,x1=v>0?hb:-hi;b('innen').q([x0,y,K[i+1]],[x1,y,K[i+1]],[x1,y,K[i]],[x0,y,K[i]],BOD)}}if(za)b('innen').q([-hb,y,za],[hb,y,za],[bg,y,.10],[-bg,y,.10],BOD);if(ze<L)b('innen').q([-bg,y,L-.08],[bg,y,L-.08],[hb,y,ze],[-hb,y,ze],BOD);
    const G=q.w==='MB4'?[[6.77,1.6,1.5],[5.65,.45,1.2],[7.95,.45,1.2]]:q.k===0?[[4.75,1.1,1.6],[5.95,1.0,1.4],[7.3,1.3,1.6]]:q.k===1?[[2.7,1.9,1.5]]:[[2.0,1.0,1.5],[3.3,1.2,1.6],[4.7,1.2,1.4]];for(const[z,l,w]of G)if(frei(z,l)){b('unter').box(0,.42,z,w,.34,l,0,DK,{boden:1});if(d)for(const s of[1,-1]){for(let k=0;k<5;k++)b('unter').box(s*(w/2+.006),.47+k*.05,z,.012,.018,l*.7,0,[.05,.05,.06]);b('unter').box(s*(w/2+.01),.44,z-l*.42,.02,.28,.03,0,[.3,.3,.3])}}
    // Schürze innen dunkel, damit keine Durchsicht entsteht
    {const K=d?[za,...T.flatMap(t=>[t.t-t.w/2-.02,t.t+t.w/2+.02]),ze]:[za,ze];for(let i=0;i<K.length;i+=2)if(K[i+1]>K[i])for(const s of[1,-1])b('unter').q([s*(hw-.07),h.unten,K[i]],[s*(hw-.07),h.unten,K[i+1]],[s*(hw-.07),h.boden-.03,K[i+1]],[s*(hw-.07),h.boden-.03,K[i]],SW)}
    if(d)for(const x of[-.35,-.28,.33])b('unter').rohr([x,.80,.4],[x,.80,L-.4],.018,6,[.12,.12,.13])}
  // Geräte auf dem Dach
  dachAuf(b,q,m,d){const y=m.h.dach+.03,K=(z,l,w=1.5,hh=.20,gitter=1)=>{b('dach').box(0,y,z,w,hh,l,0,F.aggregat);b('dach').box(0,y+hh,z,w-.08,.012,l-.08,0,C('#454b50'));for(const s of[1,-1]){for(let k=0;k<max(1,round(l/.9));k++)if(gitter)b('dach').box(s*(w/2+.004),y+.045,z-l/2+(k+.5)*l/max(1,round(l/.9)),.012,hh-.08,.55,0,[.03,.03,.035]);b('dach').rohr([s*.86,y+.05,z-l/2],[s*.86,y+.05,z+l/2],.014,5,[.16,.17,.18])}if(d&&gitter)for(const e of[-.28,.28]){b('dach').scheibe([0,y+hh+.014,z+e*l],[0,1,0],.24,20,[.05,.05,.055]);for(let k=0;k<5;k++)b('dach').box(0,y+hh+.014,z+e*l-.16+k*.08,.44,.008,.012,0,[.2,.21,.22])}};
    if(q.w==='MB4'){K(6.75,1.7);b('dach').box(.55,y,9.6,.34,.13,.9,0,F.aggregat);b('dach').box(-.45,y,11.2,.4,.10,.6,0,F.aggregat)}
    else if(q.k===0){K(2.0,1.9);K(4.0,1.85,1.5,.17);b('dach').box(0,y,8.95,1.1,.10,.7,0,F.aggregat)}
    else if(q.k===1){K(1.35,1.9,1.4,.18);for(let k=0;k<5;k++)b('dach').box(0,y,3.1+k*.3,1.3,.10,.20,0,C('#33383c'))}
    else{K(2.3,2.7);K(4.75,1.6,1.45,.17);b('dach').box(.5,y,6.3,.35,.12,.8,0,F.aggregat)}}
  // ---------- Innenraum
  raum(b,q,m,T,pl){const h=m.h,f=h.boden,hw=m.breite/2,L=q.len;const I=k=>b(k+'_i');const cab=q.kopf==='cab',heck=q.kopf==='heck',mb=q.kopf==='mb';const zA=cab?1.95:mb?.25:.05,zE=heck?L-.35:mb?L-.25:L-.05;const D=t=>T.some(x=>abs(x.t-t)<x.w/2+.38);
    // Decke, Leuchtenband in der Mitte, Lüftungsgitter
    const lb=b('decke_i');{const z0=zA+.25,z1=zE-.25;lb.q([-.11,3.035,z0],[.11,3.035,z0],[.11,3.035,z1],[-.11,3.035,z1],W);for(const s of[1,-1])lb.q([s*.11,3.035,z0],[s*.18,3.12,z0],[s*.18,3.12,z1],[s*.11,3.035,z1],[.86,.86,.84]);
      // Rippen der Leuchtenabdeckung, Fugen der Deckenfelder
      for(let z=z0;z<z1;z+=1.31){I('innen').box(0,3.028,z,.37,.03,.012,0,C('#b9b7ab'),{boden:1})}for(let z=z0+.8;z<z1;z+=1.6)I('pult').box(0,3.132,z,(hw-.42)*2,.004,.006,0,DK,{boden:1});for(const s of[1,-1])I('pult').box(s*(hw-.412),3.122,(z0+z1)/2,.010,.012,z1-z0,0,DK,{boden:1});
      // Kamerakuppel
      {const z=(z0+z1)/2+.4;I('innen').box(.30,3.09,z,.13,.04,.13,0,C('#d8dad7'),{boden:1});for(let k=0;k<4;k++){const a=k*.36,e=(k+1)*.36;I('pult').zyl(.30,3.09-Math.sin(e)*.05,z,Math.cos(e)*.052,Math.cos(a)*.052,(Math.sin(e)-Math.sin(a))*.05,12,SW)}I('pult').scheibe([.30,3.0405,z],[0,-1,0],.012,10,SW)}}for(let z=zA+.9;z<zE-.6;z+=2.1){I('innen').box(-.42,3.12,z,.2,.012,.12,0,C('#a6a392'),{boden:1});I('innen').box(.42,3.12,z+.9,.2,.012,.12,0,C('#a6a392'),{boden:1})}
    // Aushänge in der Voute
    for(const s of[1,-1])for(let z=(mb?m.verj:zA)+.3;z<(heck||mb?L-m.verj:zE)-.7;z+=1.35){const o=(y)=>hw-.075-(y-h.fo)/(3.14-h.fo)*.33;const y0=h.fo+.05,y1=3.08;const nr=floor((z*7.3+s*2+20)*1.7);if(nr%3===2)continue;const ka=[0,1,2,3][nr%4],U=(ka%4)/4,V=.5,ym=(y0+y1)/2+.01,hy=.115,x=y=>s*(o(y)-.005),za=s>0?z:z+.24,zb=s>0?z+.24:z;const q=(a,e)=>I('zettel').quad([x(ym-hy),ym-hy,a],[x(ym-hy),ym-hy,e],[x(ym+hy),ym+hy,e],[x(ym+hy),ym+hy,a],[U,V],[U+.25,V],[U+.25,1],[U,1],W);q(za,zb);if(nr%4===1){const w=.24*1.12;const U2=.25*3;I('zettel').quad([x(ym-hy),ym-hy,za+w],[x(ym-hy),ym-hy,zb+w],[x(ym+hy),ym+hy,zb+w],[x(ym+hy),ym+hy,za+w],[U2,V],[U2+.25,V],[U2+.25,1],[U2,1],W)}}
    // Sitz: Schale hellgrau, Polster gemustert; w Blickrichtung (0 nach vorn)
    const sitz=(x,z,w,klapp)=>{const c=cos(w),s=sin(w),P=(a,y,t)=>[x+a*c+t*s,f+y,z-a*s+t*c];const pol=I(q.w==='MB4'?'sitzmb':'sitz'),sch=I('schale'),u=.205;
      if(klapp){sch.platte(P(-u,.95,.14),P(u,.95,.14),P(u,.47,.14),P(-u,.47,.14),.03,C('#d8dcdb'));pol.platte(P(u,.52,.10),P(-u,.52,.10),P(-u,.90,.10),P(u,.90,.10),-.03,W,W,2);return pl.push([x,f+.5,z,w,1])}
      if(true){schale3(pol,sch,P,u,c,s);I('stange').box(x,f,z,.045,.40,.045,w,STAHL);I('stange').box(x,f,z,.30,.012,.10,w,STAHL);return pl.push([x,f+.5,z,w])}
      pol.platte(P(-u,.45,.20),P(u,.45,.20),P(u,.47,-.20),P(-u,.47,-.20),.05,W,W,2);sch.platte(P(-u-.02,.40,.22),P(u+.02,.40,.22),P(u+.02,.42,-.21),P(-u-.02,.42,-.21),.03,C('#d8dcdb'));
      pol.platte(P(-u,.47,.17),P(u,.47,.17),P(u,1.02,.285),P(-u,1.02,.285),.03,W,W,2);sch.platte(P(u+.022,.42,.225),P(-u-.022,.42,.225),P(-u-.022,1.06,.335),P(u+.022,1.06,.335),.025,C('#d8dcdb'));sch.platte(P(-u-.022,1.02,.29),P(u+.022,1.02,.29),P(u+.022,1.06,.335),P(-u-.022,1.06,.335),.02,C('#d8dcdb'));
      I('stange').box(x,f,z,.05,.40,.05,0,STAHL);pl.push([x,f+.5,z,w])};
    const reihe=(z,w,n=2)=>{for(const s of[1,-1])for(let k=0;k<n;k++)sitz(s*(hw-.31-k*.46),z,w)};
    if(q.w==='M8D'){const p=m.reihe;if(cab){[[zA+.45,PI],[zA+.45+p*1.55,0],[zA+.45+p*2.45,PI]].forEach(([z,w])=>{if(!D(z))reihe(z,w)});reihe(4.74,0);[[7.05,PI],[7.05+p*1.55,0],[7.05+p*2.45,PI]].forEach(([z,w])=>reihe(z,w))}
      else if(heck){const e=L-.80;for(const s of[1,-1])sitz(s*.60,e,0);[[e-p*1.6,PI],[e-p*2.5,0],[e-p*4.05,PI]].forEach(([z,w])=>{if(!D(z)&&z>4.9)reihe(z,w)});for(const s of[1,-1])sitz(s*(hw-.31),5.22,0);[[.62,PI],[.62+p*1.55,0],[.62+p*2.45,PI]].forEach(([z,w])=>{if(!D(z))reihe(z,w)});}
      else{for(const z of[.42,.90,1.38])sitz(hw-.42,z,PI/2);for(const z of[3.95,4.43,4.91])sitz(-hw+.42,z,-PI/2);sitz(-hw+.42,.42,-PI/2)}}
    else{ // MB4: 22 feste Sitze längs, 4 Klappsitze an der Mitteltür
      const r=(s,z,n)=>{for(let k=0;k<n;k++)sitz(s*(hw-.42),z+k*m.reihe,s*PI/2)};r(1,2.55,6);r(-1,2.55,5);r(1,8.55,5);r(-1,8.55,6);for(const s of[1,-1])for(const z of[5.72,7.82])if(!T.some(x=>abs(x.t-z)<x.w/2+.2))sitz(s*(hw-.25),z,s*PI/2,1)}
    // Haltestangen an den Türen und im Gang, Trennscheiben, Entwerter
    const S=I('stange'),st=(x,z)=>{S.rohr([x,f,z],[x,3.12,z],.017,10,W);S.scheibe([x,f+.004,z],[0,1,0],.04,12,W);S.scheibe([x,3.115,z],[0,-1,0],.04,12,W)};
    for(const t of T)for(const s of[1,-1])for(const e of[-1,1]){const z=t.t+e*(t.w/2+.16);if(z<zA+.1||z>zE-.1)continue;st(s*(hw-.62),z);const g=b('glas');g.box(s*(hw-.36),f+.35,z,.46,1.35,.012,0,W);S.rohr([s*(hw-.62),f+.95,z],[s*(hw-.10),f+.95,z],.013,8,W)}
    for(let z=zA+1.4;z<zE-.8;z+=2.3)if(!T.some(t=>abs(t.t-z)<t.w/2+.5))for(const s of[1,-1])st(s*.30,z);
    for(const s of[1,-1]){S.rohr([s*.42,2.86,zA+.5],[s*.42,2.86,zE-.5],.014,8,W);for(let z=zA+.6;z<zE-.5;z+=1.6)S.rohr([s*.42,2.86,z],[s*.42,3.12,z],.010,6,W)}
    T.forEach((t,i)=>{if(t.w>1){entwerter(I,hw-.62,f+.90,t.t+t.w/2+.16,q.w==='MB4')}else entwerter(I,-(hw-.62),f+.90,t.t+(t.t<L/2?1:-1)*(t.w/2+.16),q.w==='MB4');for(const s of[1,-1]){I('pult').box(s*(hw-.085),f+1.05,t.t-t.w/2-.15,.03,.12,.09,0,C('#e2b11b'));I('pult').box(s*(hw-.085),f+1.45,t.t+t.w/2+.15,.03,.26,.08,0,C('#c9252b'))}});
    // Rohrschellen, Haltegriffe unter den Fenstern, im MB4 Halteschlaufen
    for(let z=zA+1.4;z<zE-.8;z+=2.3)if(!T.some(t=>abs(t.t-z)<t.w/2+.5))for(const s of[1,-1])for(const y of[f+.62,f+1.05])I('stange').box(s*.33,y,z,.09,.05,.055,0,[.78,.79,.80]);
    for(const s of[1,-1])for(let z=zA+.9;z<zE-1;z+=1.85){if(D(z)||D(z+.3))continue;const x=s*(hw-.125),y=h.fu-.13;S.zug([[s*(hw-.075),y,z-.13],[x,y,z-.11],[x,y,z+.11],[s*(hw-.075),y,z+.13]],.010,6,W)}
    if(mb)for(const s of[1,-1])for(let z=zA+1.0;z<zE-1;z+=.62){I('pult').box(s*.42,2.60,z,.012,.26,.028,0,[.32,.33,.34]);const P=[];for(let k=0;k<=10;k++){const a=k/10*2*PI;P.push([s*.42,2.545+cos(a)*.055,z+sin(a)*.050])}I('pult').zug(P,.008,5,[.30,.31,.32])}
    // Portale an den Gelenken mit Drehscheibe im Boden
    const portal=(z,dir)=>{const o=I('innen'),w=.60,oh=2.95;for(const s of[1,-1]){o.q([s*(hw-.07),f,z],[s*w,f,z],[s*w,2.62,z],[s*(hw-.07),2.62,z],IN);o.q([s*(hw-.07),2.62,z],[s*w,2.62,z],[s*.42,oh,z],[s*(hw-.40),3.14,z],IN);o.q([s*w,f,z],[s*w,f,z-dir*.13],[s*w,2.62,z-dir*.13],[s*w,2.62,z],IN2);o.q([s*w,2.62,z],[s*w,2.62,z-dir*.13],[s*.42,oh,z-dir*.13],[s*.42,oh,z],IN2);S.rohr([s*(w+.06),f+.75,z+dir*.05],[s*(w+.06),f+1.75,z+dir*.05],.014,8,W);for(let k=0;k<3;k++)o.box(s*(w+.24),1.05+k*.05,z+dir*.004,.26,.02,.01,0,DK)}o.q([.42,oh,z],[-.42,oh,z],[-.60,3.14,z],[.60,3.14,z],IN);o.q([.42,oh,z],[-.42,oh,z],[-.42,oh,z-dir*.13],[.42,oh,z-dir*.13],IN2);o.scheibe([0,f+.006,z-dir*.18],[0,1,0],.62,36,C('#4b4f52'));I('stange').scheibe([0,f+.008,z-dir*.18],[0,1,0],.64,36,STAHL,.61)};
    if(!cab&&!mb)portal(.12,1);if(!heck&&!mb)portal(L-.12,-1);
    if(heck||mb)for(const[z0,dir]of heck?[[L,-1]]:[[0,1],[L,-1]]){const V=m.verj,bw=e=>m.bug+(hw-m.bug)*e/V-.06,Z=e=>z0+dir*e,o=I('innen');for(const s of[1,-1]){const p=(y,e,k=0)=>[s*(bw(e)-k),y,Z(e)];o.q(p(f,.06),p(f,V),p(f+.36,V),p(f+.36,.06),C('#7d8386'));o.q(p(f+.36,.06),p(f+.36,V),p(h.fu,V),p(h.fu,.06),IN);o.q(p(h.fo,.18),p(h.fo,V),p(3.14,V,.33),p(3.14,.30,.33),IN2);o.q(p(h.fu,V-.13),p(h.fu,V),p(h.fo,V),p(h.fo,V-.13),IN)}o.q([-(bw(.3)-.33),3.14,Z(.30)],[bw(.3)-.33,3.14,Z(.30)],[bw(V)-.33,3.14,Z(V)],[-(bw(V)-.33),3.14,Z(V)],C('#dfe2e0'));o.q([-bw(.18),h.fo,Z(.18)],[bw(.18),h.fo,Z(.18)],[bw(.3)-.33,3.14,Z(.30)],[-(bw(.3)-.33),3.14,Z(.30)],IN2)}
    // Kopfwände: Heck mit verschlossenem Hilfsführerstand, MB4 mit Fensterwand
    if(heck||mb)for(const[z,dir]of heck?[[L-.12,-1]]:[[.12,1],[L-.12,-1]]){const w=m.bug-.05;I('innen').box(0,f,z+dir*.02,w*2,h.fu-f+.02,.03,0,IN);if(heck){I('innen').box(0,f,z+dir*.18,w*2-.05,h.fu-f-.04,.32,0,C('#dfe3e2'));for(const x of[-.35,.35]){I('innen').box(x,f+.25,z+dir*.345,.5,.42,.012,0,C('#cfd4d3'));I('stange').scheibe([x+.18,f+.46,z+dir*.354],[0,0,dir],.014,10,STAHL)}}}
    if(cab){}}
  // ---------- Türblätter, Tritte, Taster
  tuer(g,sek,q,m,side,T){const h=m.h,hw=m.breite/2,eins=T.w<1,lb=eins?T.w+.10:T.w/2+.065,hh=h.s1-.055-h.boden;const kd=this.d?1:0,key=`tuer${m===M.MB4?'b':'d'}${eins?1:2}${kd}`;let G=gc.get(key);
    if(!G){const b={lack:new GB(),dunkel:new GB(),glas:new GB()};const gw=min(.46,lb-.2),s=new THREE.Shape();s.moveTo(-lb/2,0);s.lineTo(lb/2,0);s.lineTo(lb/2,hh);s.lineTo(-lb/2,hh);s.closePath();s.holes.push(rundrecht(0,.40,gw,hh-.62,gw/2-.001,THREE.Path));
      for(const[x,n,c]of[[0,1,F.tuer],[-.045,-1,F.tuer]])b.lack.form(s,(u,y)=>[x,y,u],[n,0,0],c,10);const E=(z,y0,y1)=>b.dunkel.box(-.022,y0,z,.052,y1-y0,.022,0,GUM);E(-lb/2,0,hh);E(lb/2,0,hh);b.dunkel.box(-.022,0,0,.05,.02,lb,0,GUM,{boden:1});
      const r=rundrecht(0,.375,gw+.05,hh-.57,gw/2+.02);r.holes.push(rundrecht(0,.41,gw-.02,hh-.64,gw/2-.012,THREE.Path));for(const[x,n]of[[.006,1],[-.051,-1]])b.dunkel.form(r,(u,y)=>[x,y,u],[n,0,0],GUM,10);b.glas.form(rundrecht(0,.40,gw,hh-.62,gw/2-.001),(u,y)=>[-.022,y,u],[1,0,0],W,10);
      G={lack:b.lack.geo(),dunkel:b.dunkel.geo(),glas:b.glas.geo(),lb};gc.set(key,G)}
    const mat=this.M,grp=[];for(const k of eins?[1]:[-1,1]){const o=new THREE.Group();o.add(netz(G.lack,mat.lack),netz(G.dunkel,mat.dunkel,false));const gl=netz(G.glas,this.d?mat.glas:mat.dglas,false);if(this.d)gl.renderOrder=8;o.add(gl);const z=eins?T.t:T.t+k*(lb/2+.004);o.position.set(side*(hw-.012),h.boden,z);o.rotation.y=side>0?0:PI;g.add(o);
      if(this.d){const zi=!eins&&T.i===1?(k<0?1:2):0;const P=(i,y,s)=>{const p=new THREE.Mesh(zGeo(i,s),zeichen());p.position.set(.012,y,0);p.rotation.y=PI/2;o.add(p)};P(0,1.62,.15);if(zi)P(zi,1.28,.26)}
      grp.push([o,eins?(T.t<q.len/2?1:-1):k,z,side*(hw-.012)])}
    // Klappstufe unter der Tür
    const kb=T.w+.18,sk='tritt'+(eins?1:2)+kd;let S=gc.get(sk);if(!S){const b=new GB(),b2=new GB(),y0=h.unten-.05;b.box(0,y0,0,.05,h.boden-.03-y0,.05,0,F.tuer);const box=(y,hh,l,c,x=0,w=.05)=>b.box(x,y,0,w,hh,l,0,c,{boden:1});b.p.length=b.n.length=b.u.length=b.c.length=b.i.length=b.al.length=0;if(!kd){box(.62,.25,kb,F.tuer);box(.46,.035,kb,F.tuer)}box(y0,.05,kb,F.tuer);for(const z of[-kb/2+.04,kb/2-.04])b.box(0,y0,z,.05,h.boden-.03-y0,.08,0,F.tuer);const SI=[.78,.79,.80],RI=[.36,.37,.38],k2=kb-.14,stufe=(x0,x1,y,riffel)=>{const o=new GB();o.box((x0+x1)/2,y-.03,0,x1-x0,.03,k2,0,riffel,{boden:1});o.box(x1-.012,y-.034,0,.026,.038,k2+.004,0,SI,{boden:1});for(let q=x0+.03;q<x1-.04;q+=.035)o.box(q,y,0,.010,.004,k2-.06,0,riffel.map(v=>v*.62));return o};
      const ob=stufe(-.075,.33,0,RI),un=stufe(0,.30,0,[.17,.18,.19]);for(const z of[-1,1]){un.box(.14,-.10,z*(k2/2-.03),.30,.014,.016,0,SI);un.box(.02,-.11,z*(k2/2-.03),.03,.11,.016,0,SI)}const mi=stufe(0,.24,0,[.62,.63,.64]);const kl=new GB();kl.box(0,y0+.05,0,.04,.62-y0-.055,k2,0,F.tuer);kl.box(.022,.53,0,.004,.012,k2-.1,0,SI);const se=new GB();se.box(0,0,0,.03,.225,k2,0,F.tuer);const zu=new GB();zu.box(.342,y0+.05,0,.04,.62-y0-.055,k2,0,F.tuer);zu.box(.364,.53,0,.004,.012,k2-.1,0,SI);zu.box(.342,h.boden-.255,0,.03,.225,k2,0,F.tuer);
      S={fest:b.geo(),ob:ob.geo(),mi:mi.geo(),un:un.geo(),kl:kl.geo(),se:se.geo(),zu:zu.geo(),y0};gc.set(sk,S)}
    const fe=netz(S.fest,mat.lack);fe.position.set(side*(hw-.028),0,T.t);fe.rotation.y=side>0?0:PI;g.add(fe);let tr=null;if(this.d){tr=new THREE.Group();const N={};for(const k of['ob','mi','un','kl','se','zu']){N[k]=netz(S[k],k==='kl'||k==='se'||k==='zu'?mat.lack:mat.metall);tr.add(N[k])}tr.userData={N,b:h.boden,y0:S.y0};tr.position.set(side*(hw-.36),0,T.t);tr.rotation.y=side>0?0:PI;g.add(tr);trittLage(tr,0)}
    // Taster außen und innen mit Leuchtring
    let ta=null;if(this.d){ta=[];for(const e of eins?[1]:[1]){const z=T.t+(T.w/2+.17);for(const[x,n]of[[hw+.004,1],[hw-.10,-1]]){const r=new THREE.Mesh(gc.get('ring')||(gc.set('ring',new THREE.RingGeometry(.026,.040,18)),gc.get('ring')),this.tm.aus);r.position.set(side*x,h.boden+.72,z);r.rotation.y=side*n*PI/2;g.add(r);ta.push(r)}const b=new THREE.Mesh(gc.get('tst')||(gc.set('tst',new THREE.CircleGeometry(.024,14)),gc.get('tst')),zTast());b.position.set(side*(hw+.005),h.boden+.72,z);b.rotation.y=side*PI/2;g.add(b);const p=new THREE.Mesh(zGeo(3,.10),zeichen());p.position.set(side*(hw+.004),h.boden+.92,z);p.rotation.y=side*PI/2;g.add(p)}
      {if(!gc.get('warn')){const i=new THREE.BoxGeometry(.03,.045,.24),o=new THREE.BoxGeometry(.05,.055,.26);i.translate(-.10,0,0);o.translate(.004,.035,0);gc.set('warn',mergeGeometries([i,o]))}const w=new THREE.Mesh(gc.get('warn'),this.tm.zu);w.position.set(side*hw,h.s1,T.t);w.rotation.y=side>0?0:PI;g.add(w);ta.push(w)}if(!gc.get('schein'))gc.set('schein',new THREE.PlaneGeometry(1.1,.8));const s=new THREE.Mesh(gc.get('schein'),schein());s.position.set(side*(hw+.035),h.s1+.03,T.t);s.rotation.y=side*PI/2;s.visible=false;s.renderOrder=9;g.add(s);ta.push(s)}
    this.tueren.push({side,seite:q.rev?-side:side,wagen:q.wagen,grp,t:T.t,w:T.w,sek,y:h.boden,x:hw,auf:0,tr,trN:tr&&tr.userData.N,ta,lb})}
  // Türen von vorn nach hinten durchnummeriert, je Zugseite
  ordnen(){for(const s of[1,-1])this.tueren.filter(t=>t.seite===s).sort((a,b)=>this.zugZ(a)-this.zugZ(b)).forEach((t,i)=>{t.i=i})}
  zugZ(t){const q=this.teile[t.sek];return q.rev?q.z0+q.len-t.t:q.z0+t.t}
  // Öffnungsgrad 0…1 je Tür: erst nach außen schwenken, dann seitlich schieben
  stellTuer(T,f){if(T.auf===f)return;T.auf=f;const a=min(1,f/HEBEN.ein),s=max(0,(f-HEBEN.ein)/(1-HEBEN.ein)),e=s*s*(3-2*s);for(const[o,k,z,x]of T.grp){o.position.x=x+sign(x)*.062*sin(a*PI/2);o.position.z=z+k*(T.lb+(T.w<1?.02:.03))*e;o.rotation.y=(sign(x)>0?0:PI)+k*sign(x)*.05*sin(a*PI)}}
  setTuer(side,A,lampe){for(const T of this.tueren){if(T.seite!==side)continue;this.stellTuer(T,typeof A==='number'?A:A[T.i]||0);if(T.ta&&lampe){const l=typeof lampe==='string'?lampe:lampe[T.i]||'aus';if(T.l!==l){T.l=l;T.ta[0].material=T.ta[1].material=l==='frei'?this.tm.frei:l==='warn'?this.tm.warn:this.tm.aus;T.ta[2].material=l==='warn'?this.tm.rot:this.tm.zu;T.ta[3].visible=l==='warn'}}}}
  // Trittstufen je Zugseite, 0 eingefahren bis 1 ausgefahren
  setTritt(an,side){const f=+an||0;for(const T of this.tueren)if(T.tr&&(!side||T.seite===side)&&T.tf!==f){T.tf=f;trittLage(T.tr,f)}}
  // ---------- Leuchten
  lampen(g,m,q){const l=m.licht,L=this.LA[q.rev?1:0],D=(mt,x,y,r,z=-.012,a=0,e=6.2832)=>{const o=new THREE.Mesh(new THREE.CircleGeometry(r,20,a,e),mt);o.position.set(x,y,z);o.rotation.y=PI;g.add(o);return o};
    // innen Scheinwerfer, außen geteilte Leuchte: Rot außen, Blinker in der Mitte. Seite im Zug: bei gedrehtem Wagen vertauscht
    for(const s of[1,-1]){D(L.sw,s*l.innen,l.y,l.r);D(L.fern,s*l.innen,l.y,l.r*.45,-.016);const re=(s>0)!==!!q.rev;D(L.rl,s*l.aussen,l.y,l.r);D(re?L.br:L.bl,s*l.aussen,l.y,l.r*.62,-.015);
      const B=(mt,x,y,w,h,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,.02),mt);o.position.set(x,y,z);g.add(o)};B(L.bw,s*.58,.80,.13,.065,.008);D(L.nb,s*.56,.63,.032,-.054);
      // Seitenblinker hinter der Kabine
      const o=new THREE.Mesh(new THREE.BoxGeometry(.03,.14,.055),re?L.br:L.bl);o.position.set(s*(m.breite/2+.008),2.36,1.74);g.add(o)}
    const dz=new THREE.Mesh(new THREE.PlaneGeometry(1.30,.26),this.vornM);const y=3.105;dz.position.set(0,y,bug(m,y)+.018);dz.rotation.order='YXZ';dz.rotation.y=PI;dz.rotation.x=-atan2(.2286*m.rake,1);g.add(dz);/* Ziel steht vorn und hinten */const gl=new THREE.Mesh(new THREE.PlaneGeometry(1.36,.315),this.M.glas);gl.position.set(0,y+.002,bug(m,y)+.004);gl.rotation.order='YXZ';gl.rotation.y=PI;gl.rotation.x=-atan2(.2286*m.rake,1);gl.renderOrder=8;g.add(gl);(this.vornP=this.vornP||[]).push(dz)}
  heckLampen(g,m,q){const mt=[new THREE.MeshStandardMaterial({color:'#8a4a10',roughness:.3}),new THREE.MeshStandardMaterial({color:'#c8cac6',roughness:.2}),new THREE.MeshStandardMaterial({color:'#5e1210',roughness:.3})];for(const s of[1,-1])mt.forEach((k,i)=>{const o=new THREE.Mesh(gc.get('hl')||(gc.set('hl',new THREE.CircleGeometry(.058,16)),gc.get('hl')),k);o.position.set(s*(.68-i*.135),.995,q.len+.018);g.add(o)})}
  // o: licht, fern, bl, br, brems, stand (0 vorn besetzt, 1 hinten), nebel
  licht(o){const a=(m,on,x,y)=>m.color.set(on?x:y);const v=o.stand?1:0;this.LA.forEach((L,i)=>{const f=i===v;a(L.sw,o.licht&&f,'#fffbe8','#a9aca9');a(L.fern,o.licht&&o.fern&&f,'#ffffff','#b9bcb8');a(L.nb,o.licht&&f,'#fff6da','#8d908d');a(L.rl,o.licht&&!f,o.brems?'#ff3a2c':'#e8150e','#3c0d0b');a(L.bw,!f&&o.brems,'#ff2a1e','#4a0f0d');
      a(L.bl,o.bl,'#ffa21a','#7a4206');a(L.br,o.br,'#ffa21a','#7a4206')});}
  // ---------- Beschriftung: Wagennummern, Anzeigen, Logoplätze
  beschriftung(g,q,m){const w=q.wagen,N=this.nrT[w]||(this.nrT[w]=nrTafel());const h=m.h,hw=m.breite/2,re=q.rev;const P=(mt,x,y,z,ry,b,hh,rx=0)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(b,hh),mt);o.position.set(x,y,z);o.rotation.set(rx,ry,0,'YXZ');g.add(o);if(!this.d)this.fein.push(o);return o};
    const schurz=z=>{for(const s of[1,-1])P(N.hell,s*(hw-.018),(h.unten+h.blau)/2+.02,z,s*PI/2,.42,.158)};
    if(q.kopf==='cab'){P(N.dunkel,.52,1.26,-.008,PI,.36,.135);schurz(2.35);P(N.dach,0,m.h.dach+.03+.216,2.0,0,.62,.235,-PI/2)}
    if(q.kopf==='heck'){schurz(q.len-2.1);P(N.dach,0,m.h.dach+.03+.216,2.3,PI,.62,.235,-PI/2);P(N.dunkel,-.55,1.30,q.len+.008,0,.36,.135)}
    if(q.kopf==='mitte')for(const s of[1,-1])P(N.klein,s*(hw-.03),3.03,s>0?.35:q.len-.35,s*PI/2,.22,.082);
    if(q.kopf==='mb'){for(const s of[1,-1]){P(N.hellA,s*(hw-.018),.57,2.30,s*PI/2,.46,.158);P(N.hellB,s*(hw-.018),.57,q.len-2.30,s*PI/2,.46,.158)}P(N.dach,0,m.h.dach+.03+.216,6.75,0,.62,.235,-PI/2)}
    // Zielanzeigen an den Seiten: rechts hinter der ersten Tür, links vor der letzten, wie auf den Fotos
    const S=(s,z,b=1.05)=>{P(this.seiteM,s*(hw-.012),h.fo-.20,z,s*PI/2,b,b/6);if(this.d){const G=new GB(),x=s*(hw-.072),y=h.fo-.20,hg=b/6+.045,lg=b+.05,hell=C('#c3c6c5');G.box(x,y-hg/2,z,.062,hg,lg,0,hell,{boden:1});G.box(x-s*.033,y-hg/2+.014,z,.006,.006,lg-.04,0,C('#7f8483'),{boden:1});for(let k=0;k<9;k++)G.box(x-s*.032,y+hg/2-.030,z-.16+k*.04,.004,.010,.026,0,C('#5d6261'),{boden:1});for(const e of[-1,1]){G.scheibe([x-s*.0325,y,z+e*(lg/2-.035)],[-s,0,0],.010,8,C('#8d9291'));G.box(x+s*.012,y-hg/2-.03,z+e*lg*.36,.03,.03,.05,0,C('#9b9f9e'),{boden:1})}g.add(netz(G,this.M.innen,false))}};if(q.w==='M8D'){const F=m.fenster[q.k];if(q.kopf==='cab')S(1,(F[2][0]+F[2][1])/2);if(q.kopf==='heck')S(-1,(F[0][0]+F[0][1])/2)}
    // Logoplätze; Bild kommt aus der Datei des Spielers
    const lg=logoMat();const Lg=(x,y,z,ry,b)=>{const o=P(lg,x,y,z,ry,b,b*.3);o.userData.logo=b;LOGOS.add(o);logoForm(o)};
    if(q.kopf==='cab'){Lg(0,1.0,-.012,PI,.58);Lg(1.115,3.215,2.55,PI/2,.52);Lg(-1.115,3.215,2.95,-PI/2,.52)}if(q.kopf==='mitte'){Lg(1.115,3.215,4.3,PI/2,.42);Lg(-1.115,3.215,1.1,-PI/2,.42)}if(q.kopf==='heck'){Lg(1.115,3.215,6.6,PI/2,.52);Lg(-1.115,3.215,7.2,-PI/2,.52)}if(q.kopf==='mb')for(const s of[1,-1])for(const z of[4.0,9.45])Lg(s*1.115,3.215,z,s*PI/2,.60);
    if(this.d){const kl=(s,z,y=1.22)=>{const b=new GB();b.box(s*(hw+.001),y,z,.004,.16,.13,0,F.weiss);for(const[a,c,e,f]of[[0,.16,.13,.004],[0,0,.13,.004]])b.box(s*(hw+.002),y+c,z,.005,.006,.13,0,C('#8f9392'));for(const e of[-.065,.065])b.box(s*(hw+.002),y,z+e,.005,.16,.006,0,C('#8f9392'));b.box(s*(hw+.004),y+.03,z+.03,.006,.03,.02,0,C('#6d7170'));g.add(netz(b,this.M.lack,false))};
      // Klappen liegen links und rechts verschieden
      if(q.kopf==='cab'){kl(1,2.25);kl(1,5.0);kl(-1,2.2);kl(-1,4.7);kl(-1,8.75)}if(q.kopf==='mitte'){kl(1,4.6);kl(-1,.9)}if(q.kopf==='heck'){kl(1,2.4);kl(-1,6.1);kl(-1,1.4)}if(q.kopf==='mb'){kl(1,9.3);kl(-1,4.4)}
      const b=new GB();const gi=(s,z)=>{for(let k=0;k<13;k++)b.box(s*(hw-.004),1.80+k*.06,z,.012,.022,.20,0,[.09,.10,.12]);};if(q.kopf==='cab')for(const s of[1,-1])gi(s,9.62);if(q.kopf==='mitte')for(const s of[1,-1])gi(s,5.2);if(q.kopf==='heck')for(const s of[1,-1])gi(s,.4);if(b.i.length)g.add(netz(b,this.M.dunkel,false));
      const nr=(x,y,z,ry)=>P(N.dunkel,x,y,z,ry,.26,.098);if(q.kopf==='mb'){nr(.5,2.72,q.len-.17,PI);nr(-.5,2.72,.17,0)}if(q.kopf==='heck')nr(.45,1.55,q.len-.32,PI);
      // 19-Zoll-Doppelbildschirm an der Trennwand neben dem Durchgang. Einbauort angenommen
      if(q.w==='M8D'||q.w==='MB4'){const mm=this.mfdM||(this.mfdM=[0,1].map(()=>new THREE.MeshBasicMaterial({color:'#0a0c0d'})));const D=(z,ry)=>{const G=new THREE.Group();G.userData.w=q.w;const c=cos(ry);for(const k of[0,1]){const x=(k?1:-1)*c*.80,b=new GB();b.box(0,-.165,0,.455,.33,.055,0,C('#1b1e20'),{boden:1});b.box(0,.165,0,.10,.10,.04,0,C('#7d8386'),{boden:1});const h=netz(b,this.M.pult,false),p=new THREE.Mesh(new THREE.PlaneGeometry(.408,.255),mm[k]);p.position.set(0,.005,.029);const e=new THREE.Group();e.add(h,p);e.position.set(x,2.70,z+c*.05);e.rotation.order='YXZ';e.rotation.y=ry;e.rotation.x=.12;G.add(e)}g.add(G);(this.mfdG=this.mfdG||[]).push(G)};if(q.kopf==='mitte'){D(.14,0);D(q.len-.14,PI)}if(q.kopf==='heck')D(.14,0);if(q.kopf==='cab')D(9.86,PI);if(q.kopf==='mb')D(.30,0)}
      if(q.w==='M8D'||q.w==='MB4'){const A=(z,ry)=>{P(this.innenM,.09,3.02,z,ry,.70,.0766);P(this.haeltM,(cos(ry))*-.42+.0,3.02,z,ry,.22,.077);const k=new GB();k.box(0,2.97,z-cos(ry)*.012,1.16,.12,.02,0,DK,{boden:1});g.add(netz(k,this.M.pult,false))};if(q.kopf==='cab'){A(9.86,PI);A(2.0,0)}if(q.kopf==='mitte'){A(.14,0);A(q.len-.14,PI)}if(q.kopf==='heck'){A(.14,0)}if(q.kopf==='mb'){A(q.len/2+1.6,PI);A(q.len/2-1.6,0)}}
      const nk=(x,z,ry)=>{const p=new THREE.Mesh(zGeo(4,.12),zeichen());p.position.set(x,2.72,z);p.rotation.y=ry;g.add(p)};if(q.kopf==='cab')nk(.75,9.87,PI);if(q.kopf==='heck')nk(-.75,.13,0)}}
  // Kleinteile fremder Züge nur in der Nähe zeigen
  nah(an){if(this._nah===an)return;this._nah=an;for(const o of this.fein)o.visible=an}
  nummern(n){this.nr=n;n.forEach((z,w)=>{const T=this.nrT[w];if(T)T.mal(z)})}
  // ---------- Stromabnehmer (Halbscherenbauart)
  stromabnehmer(g,m,sek){const p=m.pan,y=m.h.dach+.13,k='pan'+p.l1+'_'+p.l2;let G=gc.get(k);if(!G){const f=new GB(),u=new GB(),o=new GB(),w=new GB(),t=C('#3d4347'),s=C('#2c3033'),iso=C('#6d2f22');
      for(const x of[-.42,.42]){f.box(x,-.02,0,.06,.05,1.25,0,t,{boden:1});for(const z of[-.5,.5]){f.zyl(x,-.12,z,.05,.05,.10,10,iso);f.zyl(x,-.09,z,.065,.065,.02,10,iso)}}for(const z of[-.55,0,.55])f.box(0,-.01,z,.86,.04,.06,0,t,{boden:1});f.rohr([-.40,.03,0],[.40,.03,0],.045,10,t,1);f.box(.2,.0,.32,.16,.12,.36,0,s);
      u.rohr([0,0,0],[0,p.l1,0],.048,10,t,1);u.rohr([.13,.02,-.10],[.05,p.l1-.03,-.06],.014,6,s);u.box(0,-.05,0,.34,.1,.12,0,t);
      for(const x of[-1,1])o.rohr([x*.05,0,0],[x*.30,p.l2,0],.026,8,t);o.rohr([-.18,p.l2*.55,0],[.18,p.l2*.55,0],.015,6,t);o.rohr([-.34,p.l2,0],[.34,p.l2,0],.02,8,t);o.scheibe([0,0,.05],[0,0,1],.07,12,t);o.rohr([0,0,-.05],[0,0,.05],.07,12,t,1);
      const bg=[[-.80,-.13],[-.72,-.03],[-.58,0],[.58,0],[.72,-.03],[.80,-.13]];for(const z of[-.16,.16]){for(let i=0;i<5;i++)w.rohr([bg[i][0],bg[i][1],z],[bg[i+1][0],bg[i+1][1],z],.014,6,s);w.box(0,.006,z,1.10,.018,.05,0,[.10,.10,.10],{boden:1})}for(const x of[-.32,.32])w.rohr([x,-.05,-.16],[x,-.05,.16],.014,6,t);
      G={f:f.geo(),u:u.geo(),o:o.geo(),w:w.geo()};gc.set(k,G)}
    const mt=this.M.metall,P={fz:p.fuss,y,p,sek,h:5.4,ph:Math.random()*6,an:1};const R=new THREE.Group();R.position.set(0,y,p.fuss);for(const n of['f','u','o','w']){P[n]=netz(G[n],mt);R.add(P[n])}g.add(R);this.pante.push(P);this.panStell(P,5.4)}
  panStell(P,hoehe){const p=P.p,C=[p.v,max(.12,min(3.6,hoehe-P.y-.03))];const d=hypot(C[0],C[1]),a=(p.l1*p.l1-p.l2*p.l2+d*d)/(2*d),h=sqrt(max(0,p.l1*p.l1-a*a)),ux=C[0]/d,uy=C[1]/d;const K=[a*ux-h*uy,a*uy+h*ux];P.u.position.y=.03;P.u.rotation.x=atan2(K[0],K[1]);P.o.position.set(0,K[1]+.03,K[0]);P.o.rotation.x=atan2(C[0]-K[0],C[1]-K[1]);P.w.position.set(0,C[1]+.03,C[0]);P.wh=hoehe}
  // hoehe(Entfernung ab Zugspitze) liefert den Fahrdraht; an: 0 gesenkt, 1 gehoben
  // Bildschirme im Fahrgastraum: links Linienverlauf, rechts Anschlüsse und Meldungen
  mfdSetz(c,neu){if(!this.mfdM)return;if(!this.mfdT){this.mfdT=c.map(c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.generateMipmaps=true;return t});this.mfdM.forEach((m,i)=>{m.map=this.mfdT[i];m.color.set('#e8e8e8');m.needsUpdate=true})}this.mfdT.forEach((t,i)=>{if(neu>>i&1)t.needsUpdate=true})}
  mfdZeig(art){for(const g of this.mfdG||[])g.visible=art==='alle'||art!=='aus'&&g.userData.w==='M8D'}
  setPan(hoehe,v,dt,t,an=1){for(const P of this.pante){const T=this.teile[P.sek],zl=P.fz+P.p.v,u=T.rev?T.z0+T.len-zl:T.z0+zl;const ziel=an?hoehe(u)+sin(t*7+P.ph)*min(.012,v*.0009):P.y+.14;const r=an&&abs(P.h-ziel)<.5?6:.0;if(r)P.h+=(ziel-P.h)*min(1,dt*r);else P.h+=sign(ziel-P.h)*min(abs(ziel-P.h),dt*.62);P.kontakt=an&&abs(P.h-ziel)<.03;this.panStell(P,P.h)}}
  // ---------- Drehgestelle
  gestell(w,u,z,trieb,rev){const m=M[w],k=`dg${trieb?1:0}${this.d?1:0}${m.achs}_${m.rad}`,r=m.rad/2,a=m.achs/2;let G=gc.get(k);if(!G){const b=new GB(),s=new GB(),t=C('#33373b');
      for(const x of[-.66,.66]){b.box(x,.30,0,.10,.16,m.achs+.55,0,t,{boden:1});for(const z of[-a,a]){b.box(x+sign(x)*.07,.22,z,.10,.22,.26,0,[.27,.28,.30],{boden:1});b.zyl(x,.44,z,.075,.075,.12,10,[.08,.08,.09])}for(const z of[-.30,.30]){b.zyl(x,.44,z,.09,.09,.20,12,[.30,.31,.33]);for(let i=0;i<4;i++)b.zyl(x,.46+i*.045,z,.105,.105,.018,12,[.10,.10,.11])}}
      b.box(0,.34,0,1.3,.18,.42,0,t,{boden:1});b.zyl(0,.52,0,.28,.28,.14,16,[.28,.29,.31]);for(const z of[-a-.24,a+.24])b.box(0,.30,z,1.3,.08,.07,0,t,{boden:1});
      if(this.d){for(const x of[-.5,.5]){b.box(x,.055,0,.075,.11,.80,0,ROST,{boden:1});for(const z of[-.32,.32])b.rohr([x,.16,z],[x*1.28,.34,z],.014,5,[.35,.35,.35]);b.box(x,.05,-a-r-.12,.06,.20,.03,0,[.15,.15,.16]);b.box(x,.05,a+r+.12,.06,.20,.03,0,[.15,.15,.16]);if(trieb)for(const z of[-a-.42,a+.42])b.rohr([x,.07,z*.98],[x*1.1,.50,z],.016,6,[.30,.27,.24])}
        if(trieb)for(const e of[-1,1]){b.rohr([-.30,.36,e*(a-.42)],[.24,.36,e*(a-.42)],.17,14,[.22,.24,.26],1);b.box(.33,.20,e*(a-.24),.16,.34,.62,0,[.25,.27,.29],{boden:1});for(let i=0;i<6;i++)b.rohr([-.26+i*.08,.36,e*(a-.42)-.001],[-.24+i*.08,.36,e*(a-.42)-.001],.178,14,[.17,.18,.20])}else for(const e of[-1,1])b.box(.22,.26,e*(a-.32),.24,.16,.22,0,[.27,.28,.30],{boden:1})}
      for(const x of[-.5,.5]){const n=this.d?28:14;s.rohr([x-.05,0,0],[x+.05,0,0],r,n,[.55,.55,.56],0);const i=sign(x);s.rohr([x-i*.06-.012,0,0],[x-i*.06+.012,0,0],r+.028,n,[.48,.48,.49],1);for(const q of[-1,1]){s.scheibe([x+q*.05,0,0],[q,0,0],r,n,[.40,.37,.35],r*.80);s.scheibe([x+q*.035,0,0],[q,0,0],r*.81,n,ROST);s.scheibe([x+q*.055,0,0],[q,0,0],.10,12,[.45,.45,.46]);if(this.d)for(let j=0;j<6;j++){const w=j/6*6.283;s.scheibe([x+q*.037,cos(w)*r*.55,sin(w)*r*.55],[q,0,0],.022,8,[.07,.07,.07])}}}s.rohr([-.72,0,0],[.72,0,0],.055,10,[.42,.42,.43],1);if(this.d&&!trieb)for(const q of[-1,1])s.scheibe([q*.012+.10,0,0],[q,0,0],.24,22,[.52,.50,.48],.09);
      G={b:b.geo(),s:s.geo()};gc.set(k,G)}
    const g=new THREE.Group();g.add(netz(G.b,this.M.unter));const ax=[];for(const e of[-a,a]){const o=new THREE.Mesh(G.s,this.M.rad);o.position.set(0,r,e);o.castShadow=false;g.add(o);ax.push(o)}this.g.add(g);this.dreh.push({g,z,a,r,ax,trieb,wagen:u,rev})}
  rollen(ds){for(const D of this.dreh)for(const a of D.ax)a.rotation.x-=ds/D.r}
  // ---------- Kupplungen zwischen den Wagen
  kupplungen(){for(let i=0;i<this.teile.length-1;i++){const a=this.teile[i],e=this.teile[i+1];if(a.wagen===e.wagen)continue;let G=gc.get('kup');if(!G){const b=new GB(),s=C('#44484c'),l=.95;for(const k of[1,-1]){b.rohr([0,0,k*l],[0,0,k*.17],.055,10,s,1);b.box(0,-.15,k*.10,.30,.30,.17,0,[.30,.31,.33],{boden:1});b.box(0,-.17,k*.17,.38,.04,.05,0,[.36,.37,.39],{boden:1});b.rohr([.07,.02,k*.03],[.07,.02,-k*.02],.05,10,[.45,.46,.47],1);b.box(0,-.33,k*.10,.34,.13,.20,0,[.17,.18,.20],{boden:1});b.rohr([-.10,.02,k*.30],[-.10,.02,k*.62],.03,8,[.5,.5,.5]);
          if(this.d)for(const x of[-.16,.16])b.zug([[x,-.27,k*.20],[x*1.3,-.36,k*.34],[x*1.6,-.34,k*.52],[x*1.9,-.16,k*.68],[x*2,.06,k*.80]],.018,6,[.05,.05,.055])}G=b.geo();gc.set('kup',G)}
      const o=netz(G,this.M.unter);this.g.add(o);this.kupp.push({m:o,a,e})}}
  // ---------- Faltenbälge: Eckpunkte folgen beiden Wagenenden
  balgBau(a,e,m){const F=this.d?11:4,R=balgRing(m,1),n=R.length*2-1,mm=F*2,V=new Float32Array((mm+1)*n*3),I=[];for(let i=0;i<mm;i++)for(let j=0;j<n-1;j++){const p=i*n+j;I.push(p,p+n,p+1,p+1,p+n,p+n+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(V,3));const c=new Float32Array(V.length);for(let i=0;i<=mm;i++)for(let j=0;j<n;j++){const v=i%2?.55:.9;c.set([v,v,v],(i*n+j)*3)}g.setAttribute('color',new THREE.BufferAttribute(c,3));g.setIndex(I);const ring=[];for(const r of R)ring.push([r[0],r[1]]);for(let k=R.length-2;k>=0;k--)ring.push([-R[k][0],R[k][1]]);
    const mt=balgMat(),o=new THREE.Mesh(g,mt);o.frustumCulled=false;o.castShadow=true;o.receiveShadow=true;this.g.add(o);const B={o,a,e,ring,mm,n,m};
    if(this.d){const ri=[[.60,m.h.boden],[.60,2.62],[.42,2.95],[-.42,2.95],[-.60,2.62],[-.60,m.h.boden]],V2=new Float32Array(3*6*3),I2=[];for(let i=0;i<2;i++)for(let j=0;j<5;j++){const p=i*6+j;I2.push(p,p+6,p+1,p+1,p+6,p+7)}const g2=new THREE.BufferGeometry();g2.setAttribute('position',new THREE.BufferAttribute(V2,3));g2.setAttribute('color',new THREE.BufferAttribute(new Float32Array(54).fill(.72),3));g2.setIndex(I2);const o2=new THREE.Mesh(g2,this.M.innen);o2.frustumCulled=false;this.g.add(o2);B.i=o2;B.ri=ri}this.balg.push(B)}
  // nach dem Setzen der Kästen aufrufen
  formen(fern){const p=this._p||(this._p=[new THREE.Vector3(),new THREE.Vector3()]);for(const B of this.balg){if(fern&&B.fertig&&(B.takt=(B.takt||0)+1)%6)continue;B.fertig=1;const{a,e}=B,za=a.rev?0:a.len,ze=e.rev?e.len:0;a.g.updateMatrix();e.g.updateMatrix();const P=B.o.geometry.attributes.position,A=P.array;for(let j=0;j<B.n;j++){const[x,y]=B.ring[j],xa=a.rev?-x:x,xe=e.rev?-x:x;p[0].set(xa,y,za).applyMatrix4(a.g.matrix);p[1].set(xe,y,ze).applyMatrix4(e.g.matrix);const cy=1.8;for(let i=0;i<=B.mm;i++){const t=i/B.mm,k=(i*B.n+j)*3;A[k]=p[0].x+(p[1].x-p[0].x)*t;A[k+1]=p[0].y+(p[1].y-p[0].y)*t;A[k+2]=p[0].z+(p[1].z-p[0].z)*t}}
      // Falten: jeder zweite Ring nach innen
      for(let i=1;i<B.mm;i+=2){let sx=0,sy=0,sz=0;for(let j=0;j<B.n;j++){const k=(i*B.n+j)*3;sx+=A[k];sy+=A[k+1];sz+=A[k+2]}sx/=B.n;sy/=B.n;sz/=B.n;for(let j=0;j<B.n;j++){const k=(i*B.n+j)*3,q=.055/max(.3,hypot(A[k]-sx,A[k+1]-sy,A[k+2]-sz));A[k]+=(sx-A[k])*q;A[k+1]+=(sy-A[k+1])*q;A[k+2]+=(sz-A[k+2])*q}}
      P.needsUpdate=true;if(!fern||!B.nv){B.o.geometry.computeVertexNormals();B.nv=1}
      if(B.i){const Q=B.i.geometry.attributes.position;for(let j=0;j<6;j++){const[x,y]=B.ri[j];p[0].set(a.rev?-x:x,y,za+(a.rev?.02:-.02)).applyMatrix4(a.g.matrix);p[1].set(e.rev?-x:x,y,ze+(e.rev?-.02:.02)).applyMatrix4(e.g.matrix);for(let i=0;i<3;i++)Q.setXYZ(i*6+j,lerp(p[0].x,p[1].x,i/2),lerp(p[0].y,p[1].y,i/2),lerp(p[0].z,p[1].z,i/2))}Q.needsUpdate=true;B.i.geometry.computeVertexNormals()}}
    const V=this._k||(this._k=[new THREE.Vector3(),new THREE.Vector3()]);for(const k of this.kupp){const y=M.M8D.kupplung;const a=V[0].set(0,y,k.a.rev?.60:k.a.len-.60),e=V[1].set(0,y,k.e.rev?k.e.len-.60:.60);k.a.g.updateMatrix();k.e.g.updateMatrix();a.applyMatrix4(k.a.g.matrix);e.applyMatrix4(k.e.g.matrix);k.l=a.distanceTo(e);k.m.position.copy(a).lerp(e,.5);k.m.rotation.order='YXZ';k.m.rotation.y=atan2(a.x-e.x,a.z-e.z);k.m.rotation.x=-atan2(a.y-e.y,hypot(a.x-e.x,a.z-e.z));k.m.scale.z=k.l/1.9}}
  // bewegliche Teile des Führerstands und Kleinteile außen: Spiegel, Wischer (nur eigener Zug)
  klein(){}
  // Wischer: Phase 0 bis 2π, Ruhelage rechts
  wische(ph){if(!this.wi)return;const a=WISCH.a0+(1-cos(ph))/2*WISCH.b,[A,B]=this.wi;A.rotation.z=-a;B.position.set(sin(a)*WISCH.L,cos(a)*WISCH.L,-.012)}
}
// Umriss des Faltenbalgs (halbe Seite, von unten nach oben)
function balgRing(m,voll){const h=m.h,b=m.breite/2-.10;return[[b-.10,.50],[b,.62],[b,1.2],[b,1.9],[b-.01,2.6],[b-.04,3.0],[b-.14,3.22],[b-.34,3.32],[0,3.36]]}
let BM=null;const balgMat=()=>BM||(BM=new THREE.MeshStandardMaterial({color:'#3a3d42',vertexColors:true,roughness:.93,side:2}));
let TS=null;const zTast=()=>TS||(TS=new THREE.MeshStandardMaterial({color:'#d9dcdc',roughness:.35,metalness:.5}));
function nrTafel(){const T={};const mk=(n,col,b=128)=>{const[c,x]=cv(b,48),t=tex(c,{rep:false});T[n]=new THREE.MeshStandardMaterial({map:t,transparent:true,roughness:.6,alphaTest:.05,polygonOffset:true,polygonOffsetFactor:-2});T['_'+n]={x,t,col,b}};mk('dunkel','#23282c');mk('hell','#e9eceb');mk('dach','#d9dcda');mk('klein','#e9eceb');mk('hellA','#e9eceb',140);mk('hellB','#e9eceb',140);T.mal=z=>{if(T.z===z)return;T.z=z;for(const k of['dunkel','hell','dach','klein','hellA','hellB']){const{x,t,col,b}=T['_'+k];x.clearRect(0,0,b,48);x.fillStyle=col;x.font='600 44px "Barlow",sans-serif';x.textBaseline='middle';if(k.length===5){x.textAlign='left';x.fillText(z,8,26);x.font='600 26px "Barlow",sans-serif';x.fillText(k[4],98,33)}else{x.textAlign='center';x.fillText(z,64,26)}t.needsUpdate=true}};return T}
// Logo aus einer Datei des Spielers, sonst bleiben die Plätze leer
const LOGOS=new Set();let LM=null,LB=null;function logoMat(){return LM||(LM=new THREE.MeshStandardMaterial({transparent:true,opacity:0,roughness:.5,alphaTest:.02,polygonOffset:true,polygonOffsetFactor:-2,visible:false}))}
const logoForm=o=>{if(LB){const b=o.userData.logo;o.scale.set(1,1,1);const v=LB.w/LB.h,h=b*.3;const w=min(b,h*v),k=w/v;o.scale.set(w/b,k/h,1)}};
export function setzeLogo(url){const m=logoMat();if(!url){m.visible=false;LB=null;return Promise.resolve(false)}return new Promise(ok=>{const im=new Image();im.onload=()=>{const[c,g]=cv(512,max(16,round(512*im.height/im.width)));g.drawImage(im,0,0,c.width,c.height);const t=tex(c,{rep:false});if(m.map)m.map.dispose();m.map=t;m.opacity=1;m.visible=true;m.needsUpdate=true;LB={w:im.width,h:im.height};for(const o of[...LOGOS]){if(!o.parent)LOGOS.delete(o);else logoForm(o)}ok(true)};im.onerror=()=>ok(false);im.src=url})}
