// Stellwerk der Linie 1: Gleisfreimeldung, Weichen, Fahrstraßen, Signalbilder, Ampelanlagen und alle Züge in einem gemeinsamen Zustand.
// Lage der Signale und Weichen stammt aus den Daten, der innere Ablauf ist eine vereinfachte Spielsimulation.
import {LN} from './linie.js';import {rng,clamp} from './route.js';
import {FZG} from './fahrzeugdaten.js';
import {linienwege,wende} from './wege.js';
import {weg} from './ki.js';
const {abs,min,max,sqrt,round,floor,hypot}=Math;
export const ZS={1:[2600,5075],'-1':[6640,9080]}; // Bereich mit Zugsicherung: Tunnel und Niederwall
export const inZS=(d,u)=>{if(d<0)u-=LN.off;return u>=ZS[d][0]&&u<=ZS[d][1]};
export const ZUST={geradeaus:'Geradeaus',abzweig:'Abzweigend',laeuft:'In Bewegung',verriegelt:'Verriegelt',belegt:'Belegt',gestoert:'Gestört',aus:'Außer Betrieb'};
export const lageText=w=>w.lage?(w.seite>0?'nach rechts':'nach links'):'geradeaus';
export const zustand=w=>w.st==='aus'?'aus':w.st==='gestoert'?'gestoert':w.st==='laeuft'?'laeuft':w.bel?'belegt':w.fs?'verriegelt':w.lage?'abzweig':'geradeaus';
// Bild eines Signals in seinem aktuellen Zustand
export function bild(q){const F=q.b&&q.b[0]?.[0]==='F';if(q.dunkel)return'';if(q.art==='block')return q.ersatz?'H4':q.ph!=='gruen'?'H0':q.h2?'H2':'H1';if(q.bue&&!F)return q.ph==='gruen'?(q.b[0]==='So10'?'So10':'Bü1'):'Bü0';
  if(q.art==='weiche'||q.art==='wsig'){const w=q.w;if(!w)return'';if(w.st==='gestoert'||w.st==='laeuft'||w.st==='aus')return'W14';const fest=w.fs||w.bel;return(fest?'W1':'W')+(w.lage?(w.seite>0?'2':'3'):'1')}
  if(q.ph==='gelb')return'F4';if(q.ph!=='gruen')return'F0';if(q.lage)return q.lage>0?'F2':'F3';return q.b.includes('F1')?'F1':q.b.includes('F3')?'F3':q.b.includes('F2')?'F2':'F1'}
// Tempohülle: Höchsttempo über die Zuglänge und Bremsen vor kleineren Werten
const HC=new WeakMap();
export function huelle(G,L,b=.8){let c=HC.get(G);if(!c)HC.set(G,c={});const k=round(L);if(c[k])return c[k];const n=G.n,A=new Float32Array(n),q=[];for(let i=0;i<n;i++){const v=G.lim[i]||20;while(q.length&&(G.lim[q[q.length-1]]||20)>=v)q.pop();q.push(i);while(q[0]<i-k)q.shift();A[i]=min(70,G.lim[q[0]]||20)/3.6}for(let i=n-2;i>=0;i--)A[i]=min(A[i],sqrt(A[i+1]**2+2*b));return c[k]=A}
export class Stellwerk{
  constructor(R,o={}){this.R=R;this.o=o;this.r=rng(o.seed||7);this.t=0;this.zeit=0;this.bt=o.betrieb||null;this.log=[];this.la=(R.la||[]).slice();this.sperr=[];this.fs=[];this.nr=0;this.ki=[];this.gast=[];this.tb=0;this.ereig=[];
    this.wei=R.weichen.map(w=>({...w,ref:w,lage:0,soll:0,st:'frei',t:0,hand:null,fs:null,bel:0}));
    this.sig=R.sig.map((q,i)=>({...q,i,ph:'rot',grund:'',vorbei:false}));this.wv={1:this.wei.filter(w=>w.d>0),'-1':this.wei.filter(w=>w.d<0)};
    for(const q of this.sig)if(q.art==='wsig')q.w=this.wv[q.dir].find(w=>w.spitz&&w.u>q.u-2&&w.u<q.u+90);
    // Fahrstraßen je Signal: Ziel und Weichen
    this.zug={1:[],'-1':[]};for(const d of[1,-1]){const S=this.sig.filter(q=>q.dir===d&&(q.art==='block'||q.art==='fs')).sort((a,b)=>a.u-b.u);S.forEach((q,k)=>{const n=S[k+1];if(q.art==='block'||inZS(d,q.u)&&q.ref){q.sperr=1;q.bis=n&&n.u-q.u<900?n.u:q.u+(q.ref==='WAT 11'?150:q.ref==='WAT 12'?170:210);q.nach=n&&n.u-q.u<900?n:null}else{q.sicht=1;q.bis=q.u+95;q.nach=null}
          q.weis=this.wv[d].filter(w=>w.u>q.u-2&&w.u<min(q.bis,q.sperr?1e9:q.bis));if(q.sicht&&q.weis.length)q.bis=max(...q.weis.map(w=>w.u))+28;q.w=q.weis.find(w=>w.spitz)||null});
      // Spitz befahrene Weichen ohne Signal: Anforderung unmittelbar vom Zug
      for(const w of this.wv[d]){if(!w.spitz||S.some(q=>q.weis.includes(w)))continue;let u0=w.u-13;for(const st of R.stops){const p=st.p[d],h=(p.a+p.e)/2+34.01;if(u0>h-9&&u0<h+1.4)u0=min(h+1.4,w.u-.4)}S.push({art:'weiche',dir:d,u:u0,uk:w.u,s:R.gl[d].S(w.u),ref:'',id:'Weiche '+w.nr,b:['W11','W12','W13'],w,weis:[w],bis:w.u+28,sicht:1,ph:'rot',grund:'',i:this.sig.length+w.i,frei:1,vorbei:false})}
      this.zug[d]=S.sort((a,b)=>a.u-b.u)}
    this.alle={1:[...this.zug[1],...this.sig.filter(q=>q.dir>0&&q.art==='ampel')].sort((a,b)=>a.u-b.u),'-1':[...this.zug[-1],...this.sig.filter(q=>q.dir<0&&q.art==='ampel')].sort((a,b)=>a.u-b.u)};
    // Ampelanlagen und Bahnübergänge: beide Richtungen hängen an einer Steuerung
    this.anl=[];const h=i=>{const x=Math.sin(i*127.1+31.7)*43758.5;return x-floor(x)};R.kreuz.forEach((K,k)=>{if(!K.sig)return;const S=this.sig.filter(q=>q.art==='ampel'&&q.k===k);if(!S.length)return;const A={k,K,sig:S,typ:K.bue?'bue':K.weg&&!K.fg?'weg':'lsa',fg:K.fg||0,name:K.name||'Kreuzung km '+(K.s/1000).toFixed(2).replace('.',','),ph:'quer',quer:'gruen',t:h(k)*12,stau:0,rot:0,vor:.35+.65*h(k+50),aus:0,block:0,raum:3+K.w*.55};S.forEach(q=>{q.anl=A;q.ph='rot'});this.anl.push(A)});
    this.abschnitte();this.wege=o.andere===false||['NWN','RTF'].includes(this.bt?.we?.id)?{}:linienwege(R);
    for(const[k,w]of Object.entries(this.wege)){const G=w.G;w.sig=[];const S=this.zug[w.d];if(!w.ein){w.sig=this.alle[w.d].filter(q=>q.u<G.ub-.2);continue}const hier=this.R.linie==='3'||this.R.linie==='4',kr=hier?Math.min(1e9,...(G.kon||[]).filter(q=>q[0]<G.uj&&q[1]!==w.d).map(q=>q[0]-9)):1e9;/* vor einer Gleiskreuzung warten, nicht darauf */const vs={art:'block',pfad:k,dir:w.d,u:min(G.uj-32,kr),uk:G.uj,id:hier&&w.linie?'Einfahrt Linie '+w.linie:{'1A':'Einfahrt aus Sieker','1C':'Einfahrt Linie 2','2S':'Einfahrt Linie 2','1S':'Einfahrt Linie 1','1N':'Einfahrt Linie 1','3S':'HBF S3','4S':'HBF S3','2N':'Einfahrt Linie 2','3N':'RTH E2','4N':'RTH E2','4Z':'Einfahrt Linie 4','3Z':'Einfahrt Linie 3'}[k],ref:'',b:['H0','H1'],ph:'rot',grund:'',sperr:1,vorbei:false};const n=S.find(q=>q.u>G.uj+3);vs.bis=n?n.u:G.uj+200;vs.nach=n||null;vs.weis=this.wv[w.d].filter(x=>x.u>G.uj-4&&x.u<vs.bis);vs.w=null;w.sig=[vs,...this.alle[w.d].filter(q=>q.u>G.uj+3&&(G.ub==null||q.u<G.ub-.2))]}}
  // ---------- Gleisabschnitte zwischen Signalen, Weichen und Bahnsteigen
  abschnitte(){this.ab={1:[],'-1':[]};for(const d of[1,-1]){const G=this.R.gl[d],T=new Set([0,G.n-1]);for(const q of this.zug[d])if(q.art!=='weiche')T.add(round(q.u));for(const w of this.wv[d]){T.add(round(w.u-6));T.add(round(w.u+26))}for(const s of this.R.stops){T.add(round(s.p[d].a-4));T.add(round(s.p[d].e+4))}const P=[...T].filter(u=>u>=0&&u<G.n).sort((a,b)=>a-b),o=[P[0]];for(const p of P.slice(1)){if(p-o[o.length-1]<9)continue;const l=p-o[o.length-1],k=Math.ceil(l/320);for(let i=1;i<=k;i++)o.push(round(o[o.length-1]+(p-o[o.length-1])/(k-i+1)))}
      for(let i=0;i<o.length-1;i++){const a=o[i],e=o[i+1],m=(a+e)/2;const w=this.wv[d].find(w=>w.u>=a-1&&w.u<=e),st=this.R.stops.find(s=>m>s.p[d].a-4&&m<s.p[d].e+4);this.ab[d].push({id:(d>0?'S':'N')+String(i+1).padStart(3,'0'),d,a,e,art:st?'Bahnsteig '+st.name:w?'Weiche '+w.nr:G.t[round(m)]?'Tunnel':'Strecke',w,st,bel:null,res:null,gesperrt:0,falsch:0})}}}
  abschnitt(d,u){const A=this.ab[d];let a=0,b=A.length-1;while(a<b){const m=(a+b)>>1;if(A[m].e<=u)a=m+1;else b=m}return A[a]}
  // Belegte Bereiche eines Zuges auf den Hauptgleisen, auch in den gemeinsamen Schleifen und auf Nebenwegen
  bereiche(z){const o=[],a=z.u-z.L,e=z.u,R=this.R,d=z.d;let x=a,y=e;if(z.G){if(z.G.uj!=null&&z.G.uj!==undefined)x=max(a,z.G.uj);if(z.G.ub!=null)y=min(e,z.G.ub);for(const[i,k,u]of z.G.kon||[])if(i>=a-1&&i<=e+1&&(z.G.uj!=null&&i<z.G.uj||z.G.ub!=null&&i>z.G.ub))o.push({d:k,a:u-3,e:u+3,neben:1})}
    if(y>x){o.push({d,a:x,e:y});const W=R.wende[d];if(y>W+2)o.push({d:-d,a:max(0,x-W),e:y-W,m:1});const V=R.wende[-d];if(x+V<R.gl[-d].n-2)o.push({d:-d,a:x+V,e:min(R.gl[-d].n-1,y+V),m:1});const g=R.gegen(d,x,y);if(g)o.push(g)}return o}
  belegt(d,a,e,ohne){for(const z of this.zuege){if(z===ohne)continue;for(const b of z.iv)if(b.d===d&&b.e>a&&b.a<e)return z}return null}
  // nächster Zug voraus auf demselben Gleis: {heck, v, z}
  // Zug, der mit gestellter Fahrstraße vor z in dessen Gleis einfädelt
  faedelt(o,z,bis){const G=o.G;return o!==z&&o.d===z.d&&G&&G.uj!=null&&o.u<G.uj&&G.uj>z.u+4&&G.uj<=bis&&!(z.G&&z.G.uj!=null&&z.u<z.G.uj)&&this.fs.some(f=>f.z===o&&f.q.pfad)}
  vor(z){let m=null;const u=z.u;if(z.G&&z.G.uj!=null&&u<z.G.uj-2)return null;for(const o of this.zuege){if(o===z)continue;if(this.faedelt(o,z,u+400)&&(!m||o.G.uj-6<m.heck))m={heck:o.G.uj-6,v:0,z:o,k:o,gleich:true};for(const b of o.iv){if(b.d!==z.d||b.e<u-.5)continue;if(b.neben&&b.a>u+90)continue;const gl=o.d===z.d||b.m;if(!m||b.a<m.heck)m={heck:b.a,v:o.d===z.d?o.v:0,z:o,k:o,gleich:gl}}}return m}
  // ---------- Fahrstraßen
  wunsch(z,w){if(z.wunsch){const v=z.wunsch(w);if(v!==undefined&&v!==null)return v}if(z.weg){if(w===z.weg.ein)return 1;if(w.ref===z.weg.ein)return 1;if(w.ref===z.weg.aus)return 1}return 0}
  pruefe(q,z){ // Warum sich die Fahrstraße nicht stellen lässt, oder '' wenn alles frei ist
    if(q.st1)return'Signal gestört';if(this.wz&&this.wz!==z&&this._z.includes(this.wz)&&q.weis.some(w=>w.spitz&&w.ref&&this.wunsch(z,w)&&!z.weg))return'Wendeanlage besetzt';if(this.falsch)for(const s of this.falsch)if(s.d===q.dir&&s.e>q.u&&s.a<q.bis&&q.sperr)return'Gleisfreimeldung zeigt besetzt';const d=q.dir;for(const w of q.weis){if(w.st==='gestoert')return`Weiche ${w.nr} gestört`;if(w.st==='aus')return`Weiche ${w.nr} außer Betrieb`;if(w.st==='laeuft')return`Weiche ${w.nr} läuft`}
    if(q.pfad)for(const o of this._z)if(o!==z&&o.d===q.dir&&!o.halt&&!(o.G&&o.G.uj!=null&&o.u<o.G.uj)&&o.u<z.G.uj&&o.u>z.G.uj-25-o.v*o.v/1.4&&(o.v>.3||!this.ki.includes(o)))return'Zug auf dem Stammgleis hat Vorfahrt';
    const I=this.wegRaum(q,z);for(const b of I){const o=this.belegt(b.d,b.a,b.e,z);if(o)return q.sicht?'Weichenbereich besetzt':'Abschnitt voraus besetzt';for(const f of this.fs)if(f.z!==z&&f.raum.some(c=>c.d===b.d&&c.e>b.a&&c.a<b.e))return'Andere Fahrstraße kreuzt den Weg';for(const s of this.sperr)if(s.d===b.d&&s.e>b.a&&s.a<b.e)return'Gleis voraus gesperrt'}
    for(const w of q.weis)if(w.fs&&w.fs.z!==z)return`Weiche ${w.nr} durch andere Fahrt verriegelt`;return''}
  wegRaum(q,z){const d=q.dir,G=z.G;let a=q.u+.5,e=q.bis;const o=[];if(q.pfad){a=G.uj-3;for(const[i,k,u]of G.kon||[])if(i<G.uj&&i>=(z.u-2)&&k!==d)o.push({d:k,a:u-4,e:u+4})}
    if(G&&G.ub!=null&&G.ub<e&&G.ub>=q.u-3){e=max(a+1,G.ub);let l=0;for(const[i,k,u]of G.kon||[])if(i>G.ub&&k!==d)o.push({d:k,a:u-4,e:u+4})}
    if(q.sicht){for(const w of q.weis)if(!(G&&G.ub!=null&&w.u>G.ub+1))o.push({d,a:w.u-5,e:min(w.u+27,G&&G.ub!=null?max(G.ub+14,w.u+14):1e9)})}else if(e>a){o.push({d,a,e});const g=this.R.gegen(d,a,e);if(g)o.push(g)}return o}
  fordere(q,z){if(this.fs.some(f=>f.q===q&&f.z===z))return true;const g=this.pruefe(q,z);q.grund=g;if(g)return false;if(q.sperr&&inZS(q.dir,q.uk)&&this.tb>0){q.grund='Stellwerk bearbeitet einen anderen Befehl';return false}
    if(q.sperr)this.tb=1.1;const f={id:'F'+(++this.nr),q,z,raum:this.wegRaum(q,z),wei:[],st:'laeuft',t:.8,a:q.u,e:q.bis};for(const w of q.weis){if(z.G&&z.G.ub!=null&&w.u>z.G.ub+1)continue;const l=this.wunsch(z,w);f.wei.push([w,l]);w.fs=f;if(w.lage!==l){w.soll=l;w.st='laeuft';w.t=2.6+this.r()*.8;this.ereig.push({a:'weiche',w})}}this.fs.push(f);q.grund='Fahrstraße wird eingestellt';return true}
  loese(f){for(const[w]of f.wei)if(w.fs===f)w.fs=null;if(f.st!=='befahren'){if(f.q.fz===f.z)f.q.fz=null;if(f.q.ph==='gruen'&&!f.q.ersatz)f.q.ph='rot'}const i=this.fs.indexOf(f);if(i>=0)this.fs.splice(i,1)}
  // Fahrstraße zurücknehmen, etwa weil der Fahrer eine andere Weichenlage anfordert
  nimmZurueck(q,z){const f=this.fs.find(f=>f.q===q&&f.z===z);if(f)this.loese(f);q.ph='rot'}
  // ---------- Zeitschritt
  get zuege(){return this._z||[]}
  sammle(){const Z=[...this.ki,...this.gast];for(const z of Z)z.iv=this.bereiche(z);this._z=Z}
  step(dt,zeit){this.t+=dt;this.zeit=zeit;this.tb=max(0,this.tb-dt);this.sammle();
    for(const w of this.wei){if(w.st==='laeuft'){w.t-=dt;if(w.t<=0){w.lage=w.soll??0;w.st='frei';this.ereig.push({a:'endlage',w})}}}
    this._k=(this._k||0)-dt;if(this._k<=0){this._k=.2;this.takt(.2)}
    for(const f of[...this.fs]){if(f.st==='laeuft'){f.t-=dt;if(f.t<=0&&f.wei.every(([w,l])=>w.st==='frei'&&w.lage===l)&&!f.q.st1){f.st='gestellt';const q=f.q;q.ph='gruen';q.fz=f.z;const s=f.wei.find(([w,l])=>w.spitz&&l);q.lage=s?s[0].seite:0;q.grund='';this.ereig.push({a:'signal',q})}}
      const z=f.z,vorn=z.u,hint=z.u-z.L;if(f.st==='gestellt'&&vorn>f.q.u+.4){f.st='befahren';f.q.ph='rot';f.q.ersatz=0;f.q.fz=null}
      if(!this._z.includes(z)){this.loese(f);continue}
      if(f.st==='befahren'){for(const b of f.raum)if(b.d===f.q.dir&&hint>b.a)b.a=min(b.e,hint);const we=f.wei.length?max(...f.wei.map(([w])=>w.u))+8:f.q.u;if(hint>we||z.G&&z.G.ub!=null&&hint>z.G.ub+20||(f.q.sperr&&vorn>f.e-1&&hint>we))this.loese(f);else if(f.q.sperr&&hint>f.e)this.loese(f)}}
    for(const z of this.ki)this.bewege(z,dt);if(this._kw)this.ki=this.ki.filter(z=>!z.weg_)}
  takt(dt){// Belegung und Reservierung der Abschnitte
    for(const d of[1,-1])for(const a of this.ab[d]){a.bel=null;a.res=null}for(const w of this.wei)w.bel=0;
    for(const z of this._z)for(const b of z.iv){const A=this.ab[b.d];let i=A.indexOf(this.abschnitt(b.d,max(0,b.a)));for(;i<A.length&&A[i].a<b.e;i++)A[i].bel=z;for(const w of this.wv[b.d])if(b.a<w.u+20&&b.e>w.u-2)w.bel=z}
    for(const f of this.fs)for(const b of f.raum){const A=this.ab[b.d];let i=A.indexOf(this.abschnitt(b.d,max(0,b.a+.1)));for(;i<A.length&&A[i].a<b.e-.1;i++)if(!A[i].res)A[i].res=f}
    // Anforderungen der Züge: Selbststellbetrieb
    for(const z of this._z){const q=this.naechstes(z);if(!q)continue;const d=q.u-z.u;const weit=q.sperr?max(300,z.v*z.v/1.2+180):max(170,z.v*z.v/1.2+90);if(d<weit&&!q.fz&&!(z.haelt&&z.haelt(q))&&!this.dazwischen(z,q.u))this.fordere(q,z);
      // im Tunnel auch das übernächste Signal, damit H 1 möglich wird
      if(q.sperr&&q.ph==='gruen'&&q.nach&&q.nach.u-z.u<560&&!(z.G&&z.G.ub!=null&&q.nach.u>z.G.ub)&&!(z.haelt&&z.haelt(q.nach))&&!this.halteVor(z,q.nach.u)&&!q.nach.fz&&!this.dazwischen(z,q.nach.u))this.fordere(q.nach,z)}
    for(const q of this.sig)if(q.art==='block')q.h2=q.ph==='gruen'&&(!!q.lage||q.nach&&q.nach.ph!=='gruen')?1:0;
    for(const A of this.anl)this.ampel(A,dt);
    for(const q of this.tl||(this.tl=this.sig.filter(q=>q.tl)))q.tAn=this._z.some(z=>z.d===q.dir&&q.u-z.u<130&&q.u>z.u-.5&&z.bereit&&z.bereit())?1:0;
    // Wechselblinklicht an Fußwegen: brennt, solange eine Bahn näher kommt oder noch auf dem Weg ist
    for(const w of this.R.warn||[])w.an=this._z.some(z=>{const d=w.u[z.d]-z.u;return d>-(z.L+4)&&d<max(45,z.v*11+18)&&!(z.halt&&d>12)})?1:0;
    for(const z of this.ki)this.denke(z,dt);this.neue()}
  // steht noch ein anderer Zug zwischen z und der Stelle u?
  dazwischen(z,u){for(const o of this._z){if(o===z)continue;for(const b of o.iv)if(b.d===z.d&&!b.neben&&b.e>z.u&&b.e<=u+.5)return true;if(this.faedelt(o,z,u))return true}return false}
  halteVor(z,u){const h=z.nh?z.nh():null;return h!=null&&h<u&&h>z.u-1}
  naechstes(z){const S=z.sl||this.zug[z.d];for(const q of S){if(q.art==='ampel')continue;if(z.G&&z.G.ub!=null&&!q.pfad&&q.u>z.G.ub)return null;if(z.G&&z.G.uj!=null&&!q.pfad&&q.u<z.G.uj)continue;if(q.u>z.u-.4&&!(z.durch&&z.durch(q)))return q}return null}
  // ---------- Ampelanlagen
  ampel(A,dt){A.t+=dt;const h=(this.zeit/3600)%24,tf=h<5?.12:h<6.5?.5:h<9?1:h<15?.8:h<18.5?1.1:h<21?.6:.3;const K=A.K;if(A.quer!=='gruen'){A.rot+=dt;A.stau+=tf*(A.fg?.035:.16)*dt}else{A.rot=0;A.stau=max(0,A.stau-.55*dt+tf*.05*dt)}
    if(A.aus){A.quer='aus';for(const q of A.sig){q.ph='rot';q.dunkel=1;q.grund='Ampel ausgefallen'}return}for(const q of A.sig)q.dunkel=0;if(A.quer==='aus')A.quer='rot';
    // Züge im Anforderungsbereich
    let nah=null,drin=false;for(const q of A.sig){q.an=null;for(const z of this._z){if(z.d!==q.dir)continue;if(z.G&&(z.G.ub!=null&&q.u>z.G.ub||z.G.uj!=null&&q.u<z.G.uj))continue;const d=q.u-z.u,h=z.u-z.L-q.uk-K.w-1;if(d<0){if(h<0)drin=true;if(d>-3&&!q.an)q.an={d:0,z};continue}const weit=A.typ==='lsa'?max(150,z.v*13+40):K.schranke?max(330,z.v*27+70):max(170,z.v*17+40);if(d<weit&&!(z.haelt&&z.haelt(q))&&!this.halteVor(z,q.u-3)){if(!q.an||d<q.an.d)q.an={d,z};nah=min(nah??1e9,d-z.v*z.v/1.1-20)}}}
    const will=A.sig.some(q=>q.an);const minQ=A.fg?7:A.typ==='lsa'?4+(1-A.vor)*10:4;
    if(A.ph==='quer'){A.quer='gruen';for(const q of A.sig){q.ph='rot';q.grund=q.an?(A.t<minQ?'Querverkehr hat noch Grün':'Ampel schaltet um'):''}const lang=A.fg?9:A.typ==='lsa'?22+A.vor*6:1e9;if(will&&A.t>minQ||!will&&A.typ==='lsa'&&A.t>lang&&!drin){A.ph='raeum';A.t=0;A.block=A.typ==='lsa'&&A.stau>5&&this.r()<.05?5+this.r()*9:0}}
    else if(A.ph==='raeum'){A.quer=A.t<3?'gelb':'rot';for(const q of A.sig){q.ph='rot';q.grund=A.block&&A.t>A.raum+3?'Fahrzeug steht noch auf der Kreuzung':A.typ==='bue'?'Überweg wird gesichert':'Kreuzung wird geräumt'}if(A.t>(K.schranke?15:A.typ==='bue'?6.5:A.raum+3)+A.block){A.ph='haupt';A.t=0;A.block=0}}
    else if(A.ph==='haupt'){A.quer='rot';
      for(const q of A.sig){const z=q.an;if(z){if(q.ph!=='gruen')q.ph='gruen';q.grund='';q.gz=0}else if(q.ph==='gruen'){q.ph=A.typ==='bue'?'rot':'gelb';q.gz=3}else if(q.ph==='gelb'&&(q.gz-=dt)<=0)q.ph='rot'}
      const warten=A.typ==='lsa'&&A.rot>70&&A.stau>6&&(nah===null||nah>40);if(!drin&&(!will||warten)&&A.t>(A.typ==='lsa'?9:2)&&(A.typ!=='lsa'||A.stau>1.2||A.t>(A.fg?70:26))){A.ph='schluss';A.t=0;for(const q of A.sig)if(q.ph==='gruen')q.ph=A.typ==='bue'?'rot':'gelb'}}
    else if(A.ph==='schluss'){A.quer=A.t>4&&!K.schranke?'rotgelb':'rot';for(const q of A.sig){q.grund=q.an?'Querverkehr ist an der Reihe':'';if(A.t>3)q.ph='rot'}if(drin)A.t=min(A.t,2);else if(A.t>5){A.ph='quer';A.t=0}}}
  // ---------- Übrige Züge
  setze(zeit,eigene,halte){this.zeit=zeit;this.eigene=eigene;this.ki=[];this.fs.slice().forEach(f=>this.loese(f));this.da=new Set();for(const w of this.wei)if(w.spitz&&w.st==='frei'&&!w.fs&&this.r()<.3){w.lage=w.soll=1}if(!this.bt)return this.sammle();for(const k of this.bt.aktiv(zeit,eigene)){this.neuZug(k.f,k.u,k.v,k.halt,k.i)}
    for(const f of this.andere()){const l=this.bt.lageAndere(f,zeit);if(l)this.neuZug(f,l.u,l.v,l.halt,l.i)}
    this.sammle();for(const z of[...this.ki])for(const o of this._z)if(o!==z&&!z.weg_&&!o.weg_&&(o.ich||this.ki.indexOf(o)<this.ki.indexOf(z))&&z.iv.some(b=>o.iv.some(c=>c.d===b.d&&c.e>b.a-6&&c.a<b.e+6))){z.weg_=1;this.da.delete(z.f)}this.ki=this.ki.filter(z=>!z.weg_);this.sammle()}
  andere(){if(!this.bt||!Object.keys(this.wege).length)return[];return this.bt.andereFahrten(this.wege,this.R)}
  neuZug(f,u,v,halt,i){const F=FZG[f.zug],w=f.pfad?this.wege[f.pfad]:null;const z={f,id:f.id||(f.linie||LN.id)+'/'+f.uml+(f.d>0?'S':'N'),linie:f.linie||LN.id,d:f.d,u,v:v||0,a:0,L:F.L,G:w?w.G:null,weg:w,sl:w?w.sig:null,i,halt:!!halt,tH:halt?this.zeit-12:0,tuer:halt?1:0,tz:halt?1:0,dw:16+this.r()*9,ein:.96+this.r()*.04,nh:()=>(z.H||z.f.H)[z.i]?.u,bereit:()=>z.halt&&z.tuer>.2&&this.zeit-z.tH>max(6,z.dw-7)};if(!halt&&f.H[i])z.v=min(z.v,sqrt(max(0,1.1*(f.H[i].u-u))));for(const q of z.sl||this.alle[z.d])if(q.u>u&&q.u<u+260){z.v=min(z.v,sqrt(1.1*(q.u-u)));break}this.sieker(z);z.haelt=q=>z.halt&&z.tuer>.4&&q.u-z.u<130||z.f.wEnd&&!z.we&&z.i===z.f.H.length-1&&q.u>z.f.H[z.i].u-1;this.ki.push(z);this.da.add(f);return z}
  // Weg vom oder zum Betriebshof Sieker anlegen
  sieker(z){const w=z.f.sk&&this.wege[z.f.sk];if(!w)return;if(w.aus){z.G=w.G;z.weg=w;z.sl=w.sig;z.linie=w.linie;z.id=w.linie+'/'+z.f.uml+(z.d>0?'S':'N')}else if(z.u-z.L<w.G.uj+2){z.G=w.G;z.sl=w.sig;z.wunsch=q=>q.ref===w.ein?1:0}}
  // Notfahrplan: der nächste bereite Zug übernimmt die nächste offene Abfahrt
  folge(d,t){let m=null;for(const f of this.bt.F)if(f.d===d&&!this.da.has(f)&&f.H[0].t>=t&&(!m||f.H[0].t<m.H[0].t)&&!(this.eigene&&f===this.eigene))m=f;return m&&m.H[0].t-t<840?m:null}
  neue(){if(!this.bt)return;this._n=(this._n||0)-1;if(this._n>0)return;this._n=10;const t=this.zeit;const frei=(z)=>{const iv=this.bereiche(z);return!this._z.some(o=>o!==z&&o.iv.some(b=>iv.some(c=>c.d===b.d&&c.e>b.a-12&&c.a<b.e+12)))};
    for(const f of this.bt.F){if(this.da.has(f)||f.vor&&!this.bt.we||this.eigene&&f.uml===this.eigene.uml)continue;if(f.ein){const w=(this.wege['1A']||LN.id!=='1')&&this.wege[f.sk];if(!w)continue;const L=FZG[f.zug].L,u=w.G.ua+L+4,t0=f.H[0].t-(f.H[0].u-u)/7.6-45;if(t<t0||t>t0+240||this._z.some(z=>z.G&&z.G.uj!=null&&z.d===w.d&&z.u<w.G.uj+40&&z.weg!==w))continue;this.neuZug(f,u,7,false,0);continue}if(t>f.H[0].t-(this.bt.we?6:100)&&t<f.H[0].t+240){const p={d:f.d,u:f.H[0].u,L:FZG[f.zug].L};if(frei(p)&&!(f.wAnf&&this.wz&&this._z.includes(this.wz)))this.neuZug(f,p.u,0,true,0)}}
    for(const f of this.andere()){if(this.da.has(f)||t<f.t0||t>f.t0+200)continue;const w=this.wege[f.pfad],u=w.G.ua+FZG[f.zug].L+4;if(this.ki.some(z=>z.G&&z.G.uj===w.G.uj&&z.d===w.d&&z.u<w.G.uj+40)||this.gast.some(g=>g.G===w.G))continue;this.neuZug(f,u,7,false,0)}}
  denke(z){if(z.wzu&&z.u>z.wzu){z.wzu=0;if(this.wz===z)this.wz=null}const f=z.f,t=this.zeit;const H=z.H||f.H,G=z.G||this.R.gl[z.d];
    if(z.halt&&H[z.i]?.betr){// Wendestelle: Führerstandswechsel, danach Gegenrichtung
      const g=z.naechst||(z.naechst=this.folge(-z.d,t+100));z.tz=0;z.vz=0;if(t<z.tH+34)return;if(!g){z.weg_=1;this._kw=1;return}this.da.add(g);if(t<g.H[0].t-110&&!(this.wzw>t-2&&!this.belegt(g.d,g.H[0].u-z.L-6,g.H[0].u+6,z)))return;const W=z.we,zi=W.abRichtung;const iv=[{d:zi,a:W.uStart-z.L-2,e:W.uStart+2}];for(const x of[...this.fs])if(x.z===z)this.loese(x);z.naechst=null;z.d=zi;z.u=W.uStart;z.G=W.rueck;if(!z.G)z.wzu=W.uStart+40;z.H=null;z.we=null;z.f=g;z.i=0;z.halt=!W.rueck;if(z.halt){z.tH=t;z.tz=1}z.id=LN.id+'/'+g.uml+(zi>0?'S':'N');z.vs=W.rueck?this.wendeSignal(W,z.L):null;z.sl=z.vs?[z.vs,...this.alle[zi].filter(q=>q.u>W.rueck.uj+3)]:null;z.wunsch=w=>W.rueck&&w.ref===W.wei[1]?1:0;this.da.add(g);return}
    if(z.halt){const h=H[z.i],letzt=z.i===H.length-1&&!z.weg;
      if(z.tuer<.05&&z.tz===0&&!letzt){z.halt=false;f.v=max(0,t-(h?h.t:t));z.i++;z.war=h;}
      else if(!letzt){const fertig=t>=max(h.t-3,z.tH+z.dw)&&!z.steht;if(fertig){z.tz=0;const q=this.voraus(z);if(q&&q.u-z.u<14&&q.ph!=='gruen'&&!z._w){z._w=t}}else z.tz=1}
      else{// Endstation: aussteigen, dann durch die Schleife zum Abfahrtsbahnsteig
        z.tz=t<z.tH+32?1:0;const g=this.bt.we&&!z.weg?(f.wEnd?null:z.naechst||(z.naechst=t>z.tH+32?this.folge(-z.d,t+45):null)):f.nach;if(g&&z.naechst)this.da.add(g);if(z.tz===0&&z.tuer<.05&&f.wEnd&&!z.we){if(this.wz&&this.wz!==z&&this._z.includes(this.wz)){z.vz=0;this.wzw=t;return}z.we=wende(this.R,f.wEnd,z.L);if(!z.we){z.weg_=1;this._kw=1;return}this.wz=z;z.G=z.we.hin;z.H=[{u:z.we.uHalt,t:0,n:z.we.name,betr:1}];z.i=0;z.halt=false;z.wunsch=w=>z.we.hin&&w.ref===z.we.wei[0]?1:0}else if(z.tz===0&&z.tuer<.05){if(!g){if(t>z.tH+45){z.weg_=1;this._kw=1}}else if(t>=min(g.H[0].t-140,z.tH+420)&&!z.steht){for(const x of[...this.fs])if(x.z===z)this.loese(x);const nd=-z.d,nu=this.R.um(z.d,z.u,z.L);z.naechst=null;z.f=g;z.d=nd;z.u=nu;z.id=LN.id+'/'+g.uml+(nd>0?'S':'N');z.i=0;z.halt=false;g.v=max(0,f.v-120);z.linie=LN.id;this.sieker(z);this.da.add(g);z.ein=.94+this.r()*.06}}}
      z.vz=0;return}
    // Zielgeschwindigkeit aus Strecke, Langsamfahrstellen, Signalen, Halt und Vorzug
    const iu=clamp(round(z.u),0,G.n-1),B=.8;let vz=huelle(G,z.L)[iu]*z.ein;for(const l of this.la)if(l.d===z.d){if(z.u>l.a&&z.u-z.L<l.e)vz=min(vz,l.v/3.6);else if(z.u<=l.a)vz=min(vz,sqrt((l.v/3.6)**2+2*B*max(0,l.a-z.u-4)))}
    const halt=d=>{vz=min(vz,d<=.12?0:sqrt(2*B*.85*max(0,d-.1)))};z.grund='';
    if(H[z.i]&&!z.weg_&&H[z.i].u-z.u<-3&&z.i<H.length-1)z.i++;const h=H[z.i];if(h)halt(h.u-z.u);
    for(const q of(z.sl||this.alle[z.d])){const d=q.u-z.u;if(d<-.3||d>330)continue;if(z.G&&z.G.ub!=null&&!q.pfad&&q.u>z.G.ub)break;if(z.G&&z.G.uj!=null&&!q.pfad&&q.u<z.G.uj)continue;const mein=q.art==='ampel'||q.fz===z;if(q.dunkel){if(d<3&&z.v<.4)z.dk=(z.dk||0)+.2;if((z.dk||0)>5&&z._dq===q||z._dq===q&&z.dk<0){vz=min(vz,3);z.dk=-1;continue}if(z._dq!==q){z._dq=q;z.dk=0}halt(d-1.5);break}if(q.ph==='gruen'&&mein||q.ph==='gelb'&&d<z.v*z.v/1.7)continue;halt(d-1.6);z.grund=q.id;break}
    for(const s of this.sperr)if(s.d===z.d&&s.a>z.u)halt(s.a-z.u-6);
    const v=this.vor(z);if(v){const d=v.heck-z.u-9;vz=min(vz,sqrt(max(0,(v.gleich?v.v*v.v*.6:0)+2*B*max(0,d))));if(d<0)vz=0}if(z.steht)vz=0;if(this.dunkel&&z.d===this.dunkel.d&&abs(z.u-this.dunkel.u)<1400)vz=min(vz,max(0,z.v-.25));z.vz=vz;z.vorne=v;
    if(h&&z.v<.06&&h.u-z.u<.9&&h.u-z.u>-7&&vz<.3){z.halt=true;z.tH=t;z.tz=1;z.v=0;z.dw=(/Hauptbahnhof|Jahnplatz/.test(h.n||'')?20:13)+this.r()*9;if(!h.betr)f.v=max(0,t-h.t)}
    if(z.G&&!z.weg&&z.G.uj!=null&&z.u-z.L>z.G.uj+2){z.G=null;z.sl=null;z.wunsch=null;if(this.wz===z)this.wz=null}
    if(z.weg&&z.G.ub!=null&&z.u-z.L>z.G.ue-z.L-2){z.weg_=1;this._kw=1}}
  // Fahrt aus der Wendeanlage: Zustimmung wie an einem Signal, auch wo das Vorbild keines hat
  wendeSignal(W,L){const G=W.rueck,d=W.abRichtung,uj=G.uj,ref={NWS:'LAG K13',NWN:'LAG K23'}[W.id]||'';const n=this.zug[d].find(q=>q.u>uj+3),q={art:ref==='LAG K13'?'block':'fs',pfad:W.id,dir:d,u:max(W.uStart+1.5,uj-(ref?26:16)),uk:uj,id:ref||(W.art==='hof'?'Ausfahrt '+W.name:'Wendeanlage '+W.name),ref,b:ref==='LAG K13'?['H0','H1','H2','H3','H4']:ref?['F0','F2','F5']:['F0','F1'],ph:'rot',grund:'',sperr:1,vorbei:false,ohne:!ref};q.bis=inZS(d,uj)&&n?n.u:uj+40;q.nach=null;q.weis=this.wv[d].filter(w=>w.u>uj-4&&w.u<q.bis);q.w=null;return q}
  voraus(z){for(const q of(z.sl||this.alle[z.d]))if(q.u>z.u-.4)return q;return null}
  bewege(z,dt){z.tuer=clamp(z.tuer+(z.tz?dt/1.7:-dt/2),0,1);if(z.halt){z.v=0;z.a=0;return}const w=clamp(((z.vz||0)-z.v)/.7,-1.2,1);z.a+=clamp(w-z.a,-1.6*dt,1.2*dt);if((z.vz||0)===0&&z.v<.25){z.v=0;z.a=0;return}z.v=max(0,z.v+z.a*dt);z.u+=z.v*dt;const n=(z.G||this.R.gl[z.d]).n;if(z.u>n-1.5){z.u=n-1.5;z.v=0}}
  // ---------- Störungen und Langsamfahrstellen
  langsam(d,a,e,v,grund){const l={d,a,e,v,grund};this.la=[...this.la,l];return l}
  langsamWeg(l){this.la=this.la.filter(x=>x!==l)}
  sperre(d,a,e,grund){const s={d,a,e,grund};this.sperr.push(s);return s}
  // Prüfung des laufenden Betriebs: Fehlerliste
  kontrolle(){const o=[];const Z=this._z;for(let i=0;i<Z.length;i++)for(let k=i+1;k<Z.length;k++)if(Z[i].iv.some(b=>!b.neben&&Z[k].iv.some(c=>!c.neben&&c.d===b.d&&c.e>b.a+.4&&c.a<b.e-.4)))o.push(`Zug ${Z[i].id} und ${Z[k].id} am selben Ort`);
    for(let i=0;i<this.fs.length;i++)for(let k=i+1;k<this.fs.length;k++){const a=this.fs[i],b=this.fs[k];if(a.z!==b.z&&a.raum.some(x=>x.e-x.a>.5&&b.raum.some(y=>y.e-y.a>.5&&x.d===y.d&&x.e>y.a+.2&&x.a<y.e-.2)))o.push(`Fahrstraßen ${a.q.id} und ${b.q.id} überschneiden sich`)}
    for(const f of this.fs)for(const[w,l]of f.wei)if(f.st!=='laeuft'&&(w.lage!==l||w.st!=='frei'))o.push(`Weiche ${w.nr} passt nicht zur Fahrstraße ${f.q.id}`);
    for(const q of this.sig)if((q.art==='block'||q.art==='fs')&&q.ph==='gruen'&&!q.ersatz&&!this.fs.some(f=>f.q===q&&f.st==='gestellt'))o.push(`Signal ${q.id} zeigt Fahrt ohne Fahrstraße`);
    for(const A of this.anl)if(A.quer==='gruen'&&A.sig.some(q=>q.ph==='gruen'))o.push(`${A.name}: Bahn und Querverkehr gleichzeitig frei`);return o}
}
