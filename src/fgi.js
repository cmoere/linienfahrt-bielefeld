// Fahrgastinformation: eine Datenbasis für Anzeiger, Zug, Fahrerterminal, Ansagen, Leitstelle und App.
// Die Dienste im Zug sind an IBIS-IP (VDV 301) angelehnt. Alles bleibt im Spiel, es gibt keine Verbindung nach außen.
import {LN} from './linie.js';import {Prognose} from './prognose.js';import {Meldungen,absT,vorschlag,trifft} from './meldungen.js';import {Anzeige,geraeteAus,vorlesen,MODELLE} from './dfi.js';
import {sprich,uhr} from './sim.js';import {rng} from './route.js';import {UMSTIEG} from './ansagen.js';
const {max,min,floor,round,abs}=Math;
export const ANZ_ART={ok:'In Betrieb',offline:'Ohne Datenverbindung',pixel:'Einzelne LED ausgefallen',zeile:'Anzeigezeile defekt',seite:'Anzeigeseite defekt',einfrieren:'Lauftext eingefroren',schwarz:'Bildschirm schwarz',daten:'Fehlerhafte Datenübertragung',neustart:'Startet neu',aus:'Abgeschaltet'};
export const ZGERAETE=[['rechner','Bordrechner'],['terminal','Fahrerterminal'],['front','Frontanzeige'],['seite','Seitenanzeigen'],['innen','Innenanzeige'],['mfd','Bildschirme im Fahrgastraum'],['ton','Ansagen und Lautsprecher'],['zaehl','Fahrgastzählung'],['funk','Betriebsfunk'],['diag','Fahrzeugdiagnose'],['netz','Netzwerk im Zug'],['entwerter','Entwerter']];
// Dienste im Zug: jeder Dienst hat Stand und Zähler, Geräte holen sich den Stand
export class IbisIp{constructor(){this.D={};this.log=[]}setze(n,x,z){const j=JSON.stringify(x),a=this.D[n];if(a&&a.j===j)return false;this.D[n]={x,j,v:(a?.v||0)+1,z};this.log.push([z,n]);if(this.log.length>60)this.log.shift();return true}hol(n){return this.D[n]?.x}}
export const ZIELTEXT={betrieb:'Betriebsfahrt',sonder:'Sonderfahrt',nicht:'Nicht einsteigen',aus:'Außer Betrieb',schule:'Fahrschule'};
export class Fgi{
  // o: {bt, ersatz, datum, konf, nur, dauer (Meldungen aus dem Menü), stoer, opt}
  constructor(R,o){this.R=R;this.o=o;this.K=0;this.P=new Prognose(R);this.M=new Meldungen(o.dauer||[]);this.log=[];this.zg={};this.bus=new IbisIp();this.post=[];this.konf(o.konf);this.c=new Map();this.r=rng(o.seed||4711);this.f=null;this.bt=o.bt}
  konf(k){this.k=k||{};const L=geraeteAus(this.R,k,this.o.nur),alt=this.A||new Map();this.A=new Map(L.map(g=>{const a=alt.get(g.id);if(a){a.set(g);return[g.id,a]}return[g.id,new Anzeige(g)]}));this.d3&&this.d3.neu()}
  get L(){return[...this.A.values()].map(a=>a.g)}
  // Fahrt anbinden: Prognose aus dem Betrieb, Ereignisse aus der Simulation
  fahrt(f){const alt=this.f;this.f=f;f.fgi=this;this.o.datum=f.o.datum||this.o.datum;if(f._fgi){this.laden(f._fgi);f._fgi=null}else if(!alt)this.planeStoer();this._fk=f.funk.length;this.fis=null}
  planeStoer(){const n=floor({aus:0,selten:.3,normal:1,oft:3}[this.o.stoer||'aus']+this.r()*(this.o.stoer&&this.o.stoer!=='aus'?1:0)),I=[...this.A.keys()];this.plan=[];for(let i=0;i<n;i++)this.plan.push({t:60+this.r()*1300,id:I[floor(this.r()*I.length)],art:['offline','pixel','zeile','schwarz','einfrieren','daten'][floor(this.r()*6)],d:120+this.r()*420})}
  get t(){return this.f?this.f.zeit:this.o.zeit}get T(){return absT(this.o.datum,this.t)}
  prog(ich=true){const f=this.f;this.P.setze({bt:this.bt,andere:this.bt?._an,ki:f?f.ki:null,ich:f&&ich?f:null,ersatz:this.o.ersatz,t:this.t})}
  // Sicht eines Anzeigers auf die Daten, je halbe Sekunde neu berechnet
  get C(){if(this._c&&this._cK===floor(this.K*2)&&this._ct===floor(this.t))return this._c;this._cK=floor(this.K*2);this._ct=floor(this.t);this.prog();const t=this.t,T=this.T,m=new Map(),P=this.P,M=this.M,H=new Map();const hol=(h,d)=>{const k=h+d;let v=m.get(k);if(!v)m.set(k,v=P.liste(h,d));return v};
    return this._c={t,T,uhr,sprich,kurz:n=>n,abf:hol,plan:(h,d)=>hol(h,d).filter(e=>e.linie!=='SEV').map(e=>({...e,ist:e.soll,echt:0,da:0,unb:0,ausfall:0,neu:0})).filter(e=>e.ist>t-30),meld:(g,d)=>{const k=g.id+d;let v=H.get(k);if(!v)H.set(k,v=M.fuer(g,T,d));return v},leer:(h,d)=>{const E=this.R.stops;if((d>0&&h===E[E.length-1].name)||(d<0&&h===E[0].name))return'Endstation';return'Zurzeit keine Abfahrten'}}}
  bild(id,s=0){const A=this.A.get(id);return A&&A.bild(s,this.C,this.K)}
  // ---------- Takt
  tick(dt,f){this.K+=dt;if(f&&f!==this.f)this.fahrt(f);if((this._a=(this._a||0)+dt)<.25)return;this._a=0;if(!f)return;this.auto(f);this.geraete(f);this.zug(f);this.eingang(f)}
  auto(f){const M=this.M,da=new Set();for(const s of f.st){if(!s.akt||!s.me&&!s.z0)continue;const k='st'+s.art+round(s.z0||0);const aus=s.ok&&!(s.art==='bahnsteig'&&f.idx<=s.halt);if(aus)continue;da.add(k);let m=M.L.find(m=>m.auto===k);if(!m&&!this.verworfen?.has(k)){const v=vorschlag(s,f);if(v){m=M.neu({...v,auto:k,wartet:this.o.frei?1:0},this.T);this.eintrag('Meldungsvorschlag: '+v.titel+(this.o.frei?', wartet auf Freigabe':', veröffentlicht'));if(!m.wartet)this.raus(m)}}}
    if(this.o.ersatz){const E=this.o.ersatz,S=this.R.stops.map(s=>s.name),a=S.indexOf(E.von),b=S.indexOf(E.bis),I=S.slice(min(a,b),max(a,b)+1);da.add('sev');if(!M.L.some(m=>m.auto==='sev')&&!this.verworfen?.has('sev')){M.neu({auto:'sev',titel:'Ersatzverkehr',art:'Ersatzverkehr',prio:4,darst:'lauf',halte:S.filter(n=>!I.includes(n)||n===E.von||n===E.bis),text:`Linie ${LN.id}: Zwischen ${E.von} und ${E.bis} ist ein Ersatzverkehr mit Bussen eingerichtet.`,kanal:{dfi:1,fzg:1,fahrer:1,app:1}},this.T);M.neu({auto:'sev',titel:'Betriebsunterbrechung',art:'Ersatzverkehr',prio:4,darst:'voll',halte:I.filter(n=>n!==E.von&&n!==E.bis),dauer:7,text:`Derzeit kein StadtBahn-Verkehr der Linie ${LN.id}. Bitte nutzen Sie den Ersatzverkehr mit Bussen.`,kanal:{dfi:1,app:1}},this.T)}}
    // Zieländerung des eigenen Zuges
    if(f.zielNeu){const k='ziel'+f.zielNeu;da.add(k);if(!M.L.some(m=>m.auto===k)&&!this.verworfen?.has(k)){const m=M.neu({auto:k,titel:'Vorzeitiges Fahrtende',art:'Vorzeitiges Fahrtende',prio:4,darst:'lauf',halte:[],d:f.dir,text:`Linie ${LN.id}: Die nächste Bahn endet bereits an der Haltestelle ${f.zielNeu}.`,texte:{fzg:`Aufgrund einer Betriebsänderung endet diese Fahrt an der Haltestelle ${f.zielNeu}.`,fahrer:`Fahrt endet an ${f.zielNeu}.`},kanal:{dfi:1,fzg:1,fahrer:1,app:1}},this.T);this.raus(m)}}
    for(const m of M.L.slice())if(m.auto&&!da.has(m.auto)&&!m.auto.startsWith('ausf')){M.loeschen(m.id);this.eintrag('Meldung beendet: '+m.titel)}
    for(const m of M.L)if(m.auto?.startsWith('ausf')&&m.bis&&this.T>m.bis)M.loeschen(m.id);
    // geplante Meldungen beim Beginn auch auf die übrigen Kanäle geben
    for(const m of M.L){const g=M.gilt(m,this.T);if(g&&!m.raus)this.raus(m);if(!g&&m.raus&&!m.taeglich&&m.bis!=null&&this.T>=m.bis&&!m.zu){m.zu=1;this.eintrag('Meldung abgelaufen: '+m.titel)}}}
  // Meldung auf Ansage und Fahrerterminal geben
  raus(m){m.raus=1;const f=this.f;if(!f)return;const zug=trifftZug(m,f);if(m.kanal.fahrer)this.neuePost({von:'Leitstelle',titel:m.titel,text:m.texte?.fahrer||m.text,prio:m.prio});if(m.kanal.zug&&zug&&!this.zg.ton&&f.ang_!==0)f.e('durchsage',{text:m.texte?.zug||m.text});if(m.kanal.halt)f.e('haltansage',{m})}
  neuePost(p){const f=this.f;this.post.push({id:(this.pn=(this.pn||0)+1),z:this.t,gel:0,quit:0,...p});if(this.post.length>60)this.post.shift();if(f&&!this.zg.terminal&&!this.zg.rechner)f.e('ton',{n:p.prio>=4?'post2':'post'})}
  eingang(f){while(this._fk<f.funk.length){const q=f.funk[this._fk++];if(q.von==='Leitstelle')this.neuePost({von:'Leitstelle',titel:'Funkspruch',text:q.text,prio:3,still:1})}if(this._fk>f.funk.length)this._fk=f.funk.length}
  geraete(f){for(const p of this.plan||[]){if(!p.an&&f.t>p.t){p.an=1;this.stoere(p.id,p.art)}else if(p.an&&!p.aus&&f.t>p.t+p.d){p.aus=1;const A=this.A.get(p.id);if(A&&A.st.art===p.art)this.stoere(p.id,'neustart')}}}
  stoere(id,art,x){const A=this.A.get(id);if(!A)return;A.setSt(art,this.K,x);this.eintrag(`${id}, ${A.g.halt}: ${art==='ok'?'Störung beendet':ANZ_ART[art]}`,art!=='ok'&&art!=='neustart')}
  zugStoer(k,an){this.zg[k]=an?1:0;this.fis=null;this.eintrag(`Zug: ${ZGERAETE.find(g=>g[0]===k)[1]} ${an?'gestört':'wieder in Betrieb'}`,an);if(this.f)this.f.e('ziel')}
  eintrag(t,w){this.log.push({z:this.t,t,w:w?1:0});if(this.log.length>120)this.log.shift()}
  // ---------- Zug: Bordrechner gibt Linie, Ziel, Halte, Meldungen an die Geräte
  zug(f){const B=this.bus,z=f.zeit,ge=this.zg.rechner||this.zg.netz;const H=f.halte.filter(h=>!h.betr),hk=f.hk||0,i=min(H.length-1,max(0,f.idx+hk)),d=max(0,f.delay);
    if(!ge){B.setze('CustomerInformation',{linie:LN.id,ziel:f.anzZiel||f.fgZiel,art:f.ang_===0?'aus':f.zielart,i,da:f.amHalt&&!hk?1:0,halte:H.map(h=>h.name),an:H.map((h,k)=>k>=i?floor((h.an+d)/20)*20:0),neu:f.zielNeu||null},z);B.setze('PassengerInformation',{L:this.M.aktiv(this.T,'fzg').filter(m=>trifftZug(m,f)).slice(0,4).map(m=>({id:m.id,t:m.texte?.fzg||m.text,ti:m.titel,p:m.prio,v:m.darst==='voll'&&m.prio>=5||m.prio>=5?1:0}))},z)}
    if(!this.zg.zaehl)B.setze('PassengerCounting',{n:f.anBord,cap:f.F.cap},z);B.setze('DoorState',{o:f.offen>.05?1:0,re:f.T===f.tR?1:0},z);B.setze('DeviceManagement',{st:{...this.zg}},z);
    const a=f.ang_===0?'aus':f.zielart,an=ge?null:JSON.stringify([a,f.anzZiel||f.fgZiel,this.zusatz(f)]);if(an&&an!==this._zi){this._zi=an;f.e('ziel')}}
  // Wechseltext auf den Außenanzeigen
  zusatz(f){const m=this.M.aktiv(this.T,'aussen').find(m=>trifftZug(m,f));return m?m.texte?.aussen||m.text:null}
  // Anschlüsse an einem Halt: Stadtbahn mit Prognose. Für Bus und Bahn liegt kein Fahrplan vor, dort bleibt es beim Hinweis
  anschluss(halt,ab,n=12){this.prog();const o=[...this.P.liste(halt,1,{n:20}),...this.P.liste(halt,-1,{n:20})].filter(e=>e.linie!==LN.id&&!e.ich&&e.ist>=ab-20).sort((a,b)=>a.ist-b.ist);return{L:o.slice(0,n),hinweis:/Hauptbahnhof/.test(halt)?'Regional- und Fernverkehr':/Brackwede Bahnhof/.test(halt)?'Regionalverkehr und Busse':/Jahnplatz/.test(halt)?'Busse':UMSTIEG[halt]&&!o.length?UMSTIEG[halt].replace(/^Umstieg z(u den|ur|um) /,''):''}}
  vorlesen(A,s=0){const C=this.C;if(['schwarz','aus','seite','neustart'].includes(A.st.art))return'';return vorlesen(A,C,s)}
  // Fahrt aus dem Fahrplan nehmen, die Rückfahrt desselben Zuges entfällt mit
  ausfall(f){if(f.faellt||this.P.m?.has(f)||f.H[0].t<this.t+60||this.f&&f===this.f.eigene)return false;f.faellt=1;if(f.nach&&!(this.f&&f.nach===this.f.eigene))f.nach.faellt=1;const u=uhr(f.H[0].t);this.M.neu({auto:'ausf'+f.d+round(f.H[0].t),titel:'Fahrtausfall',art:'Fahrtausfall',prio:3,darst:'lauf',d:f.d,bis:absT(this.o.datum,f.an+120),text:`Linie ${LN.id}: Die Fahrt um ${u} Uhr ab ${f.H[0].n} fällt aus.`,kanal:{dfi:1,app:1}},this.T);this.eintrag(`Fahrt ${u} Uhr ab ${f.H[0].n} fällt aus`,1);return true}
  // ---------- Spielstand
  sichern(){return{v:1,K:round(this.K),M:this.M.speichern(),A:[...this.A.values()].filter(a=>a.st.art!=='ok').map(a=>[a.g.id,a.st.art,a.st.x??null,round(this.K-(a.st.t0||0))]),zg:this.zg,post:this.post,pn:this.pn||0,log:this.log.slice(-60),plan:this.plan||[],ver:[...(this.verworfen||[])],aus:this.bt?this.bt.F.filter(f=>f.faellt).map(f=>f.d+':'+(f.sk||'')+(f.ab0??f.ab)):[]}}
  laden(q){if(!q||q.v!==1)return;this.K=q.K;this.M=Meldungen.aus(q.M);for(const[id,a,x,al]of q.A){const A=this.A.get(id);if(A)A.setSt(a,this.K-al,x==null?{}:{x})}this.zg=q.zg||{};this.post=q.post||[];this.pn=q.pn;this.log=q.log||[];this.plan=q.plan;this.verworfen=new Set(q.ver);if(this.bt)for(const k of q.aus||[]){const f=this.bt.F.find(f=>f.d+':'+(f.sk||'')+(f.ab0??f.ab)===k);if(f)f.faellt=1}}
}
export const trifftZug=(m,f)=>{if(m.linien?.length&&!m.linien.includes(LN.id))return false;if(m.d&&m.d!==f.dir)return false;if(m.geraete?.length)return false;if(!m.halte?.length)return true;const H=f.halte.filter(h=>!h.betr).slice(f.idx).map(h=>h.name);return m.halte.some(n=>H.includes(n))};
