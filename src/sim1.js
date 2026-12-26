// Fahrsimulation Linie 1: Zug auf dem echten Richtungsgleis, Weichen, Fahrstraßen, Zugsicherung, Zugfolge, Störungen, Leitstelle
import {Fahrt,FZG} from './sim.js';
import {TUEREN,WL} from './masse.js';
import {zweigweg} from './route1.js';
import {AKTIONEN,BEHALTEN,anlagenAn,anlagenTaste,anlagenUp} from './anlagen.js';
import {clamp,lerp} from './route.js';
const {abs,max,min,sqrt,sign,round,floor}=Math;
// Türmitten je Wagen, gemessen von der Zugspitze; gedrehte Wagen gespiegelt
const TM=TUEREN;
export function tuerlagen(zug){const o=[];let a=0;zug.forEach((w,k)=>{const L=WL[w],T=TM[w==='M8Dr'?'M8D':w];(w==='M8Dr'?T.map(t=>L-t).reverse():T).forEach(t=>o.push({z:a+t,w:k}));a+=L});return o}
export const STOER={weiche:'Weichenstörung',signal:'Signalstörung',tuer:'Türstörung',langsam:'Langsamfahrstelle',strom:'Ausfall der Fahrspannung',vorzug:'Zug voraus bleibt stehen',fahrgast:'Fahrgast blockiert die Tür'};
export class Fahrt1 extends Fahrt{
  vorab(o){this.G0=this.R.gl[o.dir];this.G=this.G0;this.uE=this.G.n;this.bt=o.betrieb;this.lang=[];this.st=[];this.TL=null;this.wei=this.R.weichen.filter(w=>w.d===o.dir).map(w=>({...w,ref:w,lage:0,st:'frei',t:0,hand:null}));this.strom=1;this.funk=[]}
  haltU(q){return this.R.haltU(q,this.dir,FZG[this.o.fzg].L)}
  sigListe(){return this.R.sig.filter(q=>q.dir===this.dir)}
  S(u){return this.G.S(u)} U(s){return this.G0.q(s)}
  ix1(u){return clamp(round(u),0,this.G.n-1)}
  Li(u){let v=this.G.lim[this.ix1(u)]||30;for(const l of this.lang)if(u>=l.a&&u<=l.e)v=min(v,l.v);return v}
  Kr(u){return this.G.k[this.ix1(u)]} Tu(u){return this.G.t[this.ix1(u)]===1}
  Hang(){const L=this.F.L,G=this.G;return(G.steig(this.uF-4)+G.steig(this.uF-L*.35)+G.steig(this.uF-L*.65)+G.steig(this.uF-L+4))/4}
  get masse(){return this.F.leer+this.anBord*.07}
  zugkraft(V){if(!this.strom||this.pantoH<1)return 0;const m=this.masse*1.1;return min(this.F.a*(this.F.leer+8)/this.masse,.88*this.F.kw/m/max(1.5,V),1.25)}
  widerstand(V){ // Grundwiderstand je Oberbau, Luft, Bogen (400/R Promille), Weichen
    const L=this.F.L;let k=0;for(const q of[3,L*.33,L*.66,L-3])k+=abs(this.Kr(this.uF-q))/4;const t=this.R.typ[this.R.ix(this.S(this.uF-L/2))];const w0=t==='S'?.045:t==='E'?.036:.03;let w=w0+.00016*V*V*(this.Tu(this.uF)?1.7:1)+3.9*max(0,k-.0008);for(const q of this.wei)if(this.uF>q.u&&this.uF-L<q.u)w+=.004;return w+(this.o.wetter==='schnee'?.012:0)}
  initLinie(){const o=this.o;this.nr=o.nr||(this.F.zug.length===3?[571,513,584]:[571,584]);this.TL=tuerlagen(this.F.zug);if(o.anlagen)for(const k of BEHALTEN)if(o.anlagen[k]!==undefined)this[k]=o.anlagen[k];anlagenAn(this);for(const h of this.halte){const p=h.st.p[this.dir];h.p=p;h.tol=this.F.L>p.L-1?2.2:clamp((p.L-this.F.L)/2-.6,1.8,7);h.sperr=this.sperre(h,h.u)}
    // Weichen: Ausgangslage zufällig, weil hier auch andere Fahrten und das Stellwerk stellen
    for(const w of this.wei)if(w.spitz&&zweigweg(this.R,w.ref)&&this.r()<.4)w.lage=1;
    for(const w of this.wei)if(w.spitz&&w.u<this.uF)w.lage=0;
    for(const q of this.sig){if(q.art==='fs')q.w=this.wei.find(w=>w.spitz&&w.u>q.u-2&&w.u<q.u+75);if(q.art!=='ampel'){q.ph='rot';q.t=0}}
    if(o.anfahrt){const h=this.halte[0];this.uF=o.anfahrt;this.amHalt=false;this.bedient=false;this.tR.ziel=this.tL.ziel=0;h.ang=0;h.zw=0;h.gesagt=true;this.feder=true;this.zeit=o.jetzt;this.anBord=0;this.sig.forEach(q=>{q.vorbei=this.uF>q.u});if(o.pkt)this.pkt=o.pkt}
    if(this.bt)this.eigene=o.fahrt||null;this.kiUp(0,true);this.planStoer()}
  sperre(h,u){return this.TL.map(t=>{const x=u-t.z;return x<h.p.a+.45||x>h.p.e-.45})}
  // ---- Bedienung
  taste(k){if(AKTIONEN.includes(k))return anlagenTaste(this,k);if(k==='klingel')this._kl=.5;if(k==='ansage')this._an=2;if(k==='weiche')return this.stelle();if(k==='isol')return this.isolieren();if(k==='vor')return this.pauseVor();if(k==='funk')return this.e('funk');if((k==='tuerR'||k==='tuerL')&&this.G!==this.G0)return this.msg('Kein Bahnsteig an diesem Gleis','warn');super.taste(k)}
  tueroffen(){const h=this.halte[this.idx];if(h&&h.p){h.sperr=this.sperre(h,this.uF);const n=h.sperr.filter(Boolean).length;if(n&&this.idx>=0&&!h._sp){h._sp=1;this.msg(n===1?'Bahnsteig kürzer als der Zug: eine Tür bleibt gesperrt':`Bahnsteig kürzer als der Zug: ${n} Türen bleiben gesperrt`)}}super.tueroffen();
    const s=this.st.find(q=>q.art==='tuer'&&!q.akt&&this.idx===q.halt);if(s){s.akt=1;this.stMeld(s,`Türstörung: Tür ${s.tuer+1} schließt nicht. Tür sperren (${this.tn('isol')}) oder Leitstelle rufen.`)}}
  sn(q){return q.ref||(q.w?'vor Weiche '+q.w.nr:'voraus')}
  tn(k){return this.o.tasten?.(k)||{isol:'X',funk:'F',weiche:'V'}[k]}
  // Pause am Abfahrtsbahnsteig: Uhr bis 40 Sekunden vor der Abfahrt vorstellen
  pauseVor(){const h=this.halte[0];if(this.idx!==0||!this.amHalt||h.ab-this.zeit<60)return this.msg('Überspringen geht nur in der Pause am Abfahrtsbahnsteig');this.zeit=h.ab-40;this.kiUp(0,true);this.msg('Pause beendet, gleich geht es weiter')}
  isolieren(){const s=this.st.find(q=>q.art==='tuer'&&q.akt&&!q.ok);if(!s)return this.msg('Keine gestörte Tür');if(abs(this.v)>.1)return this.msg('Tür nur im Stand sperren','warn');s.ok=1;this.TL[s.tuer].aus=1;this.stEnde(s,`Tür ${s.tuer+1} gesperrt, der Zug darf weiterfahren.`)}
  // Weiche für die eigene Fahrt umstellen
  stelle(){const w=this.wei.find(q=>q.spitz&&q.u>this.uF+2&&q.u<this.uF+420);if(!w)return this.msg('Keine spitz befahrene Weiche in Reichweite','warn');const Z=zweigweg(this.R,w.ref);if(!Z)return this.msg(`Weiche ${w.nr}: Fahrstraße stellt das Stellwerk, keine Anforderung vom Zug`,'warn');if(w.st==='gestoert')return this.msg(`Weiche ${w.nr} gestört. Leitstelle rufen (${this.tn('funk')}).`,'warn');if(w.st==='laeuft')return this.msg(`Weiche ${w.nr} läuft noch`);if(w.u-this.uF<14)return this.msg(`Weiche ${w.nr} ist verriegelt`,'warn');
    w.hand=w.hand===null?1-w.lage:w.hand===1?0:1;w.st='laeuft';w.t=2.6;this.e('ton',{n:'weiche'});const s=this.sig.find(q=>q.w===w);if(s){s.ph='rot'}this.msg(`Weiche ${w.nr} läuft: ${w.hand?w.ziel:'Linie 1'}`)}
  // ---- Schritt
  step(dt){if(this.fertig)return;super.step(dt);if(this.fertig)return;anlagenUp(this,dt);if(this.lever>.05&&this.pantoH<1&&!this._ps){this._ps=1;this.msg(`Kein Fahrstrom: Stromabnehmer heben (${this.tn('panto')})`,'warn')}if(this.lever<=0)this._ps=0;this.weichen(dt);this.kiUp(dt);this.stoerUp(dt);this.wegPruefen()}
  weichen(dt){for(const w of this.wei){if(!w.spitz)continue;const d=w.u-this.uF;if(d<-this.F.L-5){if(w.st==='verriegelt'){w.st='frei';w.hand=null}continue}if(d>320)continue;
      if(w.st==='laeuft'){w.t-=dt;if(w.t<=0){w.lage=w.hand??0;w.st='verriegelt';this.e('ton',{n:'weiche2'})}continue}
      if(w.st==='gestoert')continue;
      if(d<250&&d>0&&w.st==='frei'){if(w.hand===null&&w.lage!==0){w.hand=0;w.st='laeuft';w.t=2.6+this.r()*1.4;if(d<200)this.e('ton',{n:'weiche'})}else w.st='verriegelt'}}}
  wegPruefen(){for(const w of this.wei){if(!w.spitz||w.durch)continue;if(this.uF>=w.u){w.durch=1;if(this.G===this.G0&&w.lage===1&&this.uF<w.u+3){const Z=zweigweg(this.R,w.ref);if(Z&&w.st!=='laeuft'){this.G=Z;this.uE=Z.n;this.zw=w;this.abzug(8,'weg',`Weiche ${w.nr} stand auf ${w.ziel}: falscher Fahrweg. Anhalten und mit R zurücksetzen.`)}}}else if(this.uF<w.u-1)w.durch=0}
    if(this.G!==this.G0){const Z=this.G,w=this.zw;if(this.uF<w.u-.5){this.G=this.G0;this.uE=this.G0.n;this.zw=null;w.hand=0;w.st='laeuft';w.t=2.6;w.durch=0;this.msg(`Weiche ${w.nr} läuft zurück auf Linie 1`)}
      else if(Z.ziel&&Z.ziel.gleich&&Z.ziel.d===this.dir&&this.uF-this.F.L>Z.nZ+1){this.uF=Z.ziel.u+(this.uF-Z.nZ+1);this.G=this.G0;this.uE=this.G0.n;this.zw=null;this.msg('Wieder auf dem Gleis der Linie 1')}
      else if(this.uF>=this.uE-1.5&&this.v!==0){if(abs(this.v)>1){this.v=0;this.abzug(15,'weg','Ende des befahrbaren Gleises erreicht')}this.v=min(0,this.v)}}}
  // ---- Signale: Fahrstraßen und Blockabschnitte hängen an Weichen und Zügen
  signale(dt){super.signale(dt);
    for(const q of this.sig){if(q.art==='ampel')continue;const d=q.u-this.uF;if(q.vorbei||d>360)continue;let frei=true,grund='';if(q.art==='fs'){const w=q.w;if(w&&!(w.st==='verriegelt'&&(w.lage===(w.hand??0)))){frei=false;grund=w.st==='gestoert'?`Weiche ${w.nr} gestört`:'Weiche läuft'}}
      const vz=this.vorzug;if(q.art==='block'&&vz&&vz.heck<q.u+(q.block||380)&&vz.heck>q.u-10){frei=false;grund='Abschnitt voraus besetzt'}
      if(q.st1){frei=false;grund='Signalstörung'}
      if(q.ersatz){q.ph='gruen';continue}
      if(q.wt===undefined){q.wt=q.art==='block'?(this.r()<.25?5+this.r()*9:0):.8}
      if(frei){if(q.ph!=='gruen'&&d<300){q.wt-=dt;if(q.wt<=0){q.ph='gruen';this.e('ton',{n:'relais'})}}}else{if(q.ph==='gruen'&&d>max(12,this.v*this.v/1.9))q.ph='rot';q.wt=max(q.wt,1.2)}q.grund=q.ph==='rot'?grund||'Fahrstraße wird eingestellt':''}}
  // ---- Züge voraus und hinten
  kiUp(dt,neu){if(!this.bt)return;this._kt=(this._kt||0)-dt;const B=this.bt,t=this.zeit;const nah=B.aktiv(t,this.eigene);this.ki=nah;let vz=null;for(const k of nah){if(k.f.d!==this.dir)continue;const L=FZG[k.f.zug].L;const heck=k.u-L;if(k.u>this.uF&&(!vz||heck<vz.heck))vz={heck,v:k.v,k};}
    this.vorzug=vz&&vz.heck-this.uF<6000?vz:null;
    // nachfolgende Züge halten Abstand zum Spielerzug, danach untereinander
    const ich=this.uF-this.F.L;const R=nah.filter(k=>k.f.d===this.dir&&k.u<=this.uF).sort((a,b)=>b.u-a.u);let vor=ich;for(const k of R){const g=vor-k.u;const f=k.f;if(neu&&g<60){f.v=(f.v||0)+150;continue}const z=g<25?0:g<140?(g-25)/115:1;f.r=lerp(f.r??1,z,min(1,dt*1.2));if(f.r<.995)f.v=(f.v||0)+(1-f.r)*dt;else if(f.v>0&&k.halt)f.v=max(0,f.v-dt*.25);vor=k.u-FZG[f.zug].L}
    if(vz){const g=vz.heck-this.uF;if(g<-1&&this.v>0||g<1.2&&this.v>0){this.v=0;this.kraft=0;this.strafe('ki',8,()=>{this.e('ton',{n:'unfall'});this.abzug(40,'unfall','Auffahrunfall mit dem Zug voraus')})}}
    // Züge voraus, die nicht nach Plan wegkommen
    const q=this.st.find(s=>s.art==='vorzug'&&s.akt&&!s.ok);if(q&&q.f)q.f.v=(q.f.v||0)+dt}
  // ---- Störungen
  planStoer(){const p={aus:0,selten:.35,normal:.8,oft:2.6}[this.o.stoer||'normal']??.8,n=floor(p+this.r());const A=Object.keys(STOER);const L=this.halte.length;const da=new Set();for(let k=0;k<n;k++){let art=A[floor(this.r()*A.length)];if(da.has(art))continue;da.add(art);this.setStoer(art)}if(this.o.nurStoer)this.setStoer(this.o.nurStoer)}
  setStoer(art,jetzt){const L=this.halte.length,s={art,name:STOER[art],akt:0,ok:0};const v=this.idx+1,h=min(L-2,max(v,v+floor(this.r()*(L-v-1))));
    if(art==='tuer'||art==='fahrgast'){s.halt=jetzt?v:h;s.tuer=floor(this.r()*this.TL.length);if(s.halt>=L-1)return null}
    if(art==='weiche'){const w=this.wei.filter(q=>q.spitz&&q.u>this.uF+260&&this.sig.some(z=>z.w===q));if(!w.length)return null;s.w=jetzt?w[0]:w[floor(this.r()*w.length)]}
    if(art==='signal'){const q=this.sig.filter(q=>q.art!=='ampel'&&q.u>this.uF+260);if(!q.length)return null;s.sig=jetzt?q[0]:q[floor(this.r()*q.length)]}
    if(art==='langsam'){const a=jetzt?this.uF+320:this.uF+400+this.r()*(this.uE-this.uF-1500);if(a>this.uE-900)return null;s.l={a,e:a+140+this.r()*120,v:20};this.lang.push(s.l);s.halt=this.halte.findIndex(q=>q.u>a);s.u=a}
    if(art==='strom')s.u=jetzt?this.uF+60:this.uF+500+this.r()*(this.uE-this.uF-1800);
    if(art==='vorzug')s.t=jetzt?0:120+this.r()*900;this.st.push(s);return s}
  stMeld(s,text){s.t0=this.t;this.funk.push({z:this.zeit,von:'Bordrechner',text});this.msg(text,'warn');this.e('stoer',{s,text})}
  stEnde(s,text){s.ok=1;this.funk.push({z:this.zeit,von:'Leitstelle',text});this.msg('Leitstelle: '+text);this.e('ansageL',{text})}
  stoerUp(dt){for(const s of this.st){if(s.ok)continue;
      if(s.art==='weiche'){if(!s.akt&&s.w.u-this.uF<240&&s.w.u>this.uF){s.akt=1;s.w.st='gestoert';this.stMeld(s,`Weiche ${s.w.nr} meldet keine Endlage. Vor dem Signal halten und Leitstelle rufen (${this.tn('funk')}).`)}}
      if(s.art==='signal'){if(!s.akt&&s.sig.u-this.uF<240&&!s.sig.vorbei){s.akt=1;s.sig.st1=1;this.stMeld(s,`Signal ${this.sn(s.sig)} bleibt auf Halt. Anhalten und Leitstelle rufen (${this.tn('funk')}).`)}}
      if(s.art==='langsam'){if(!s.akt&&s.l.a-this.uF<450){s.akt=1;this.stMeld(s,'Langsamfahrstelle voraus: 20 km/h auf dem beschilderten Abschnitt.')}if(this.uF-this.F.L>s.l.e)s.ok=1}
      if(s.art==='strom'){if(!s.akt&&this.uF>s.u){s.akt=1;this.strom=0;s.d=35+this.r()*35;this.e('ton',{n:'relais'});this.stMeld(s,'Fahrspannung ausgefallen. Ausrollen lassen, möglichst bis zum nächsten Bahnsteig.')}else if(s.akt&&(s.d-=dt)<0){this.strom=1;this.stEnde(s,'Fahrspannung ist wieder da, bitte normal weiterfahren.')}}
      if(s.art==='vorzug'&&this.bt){if(!s.akt){s.t-=dt;if(s.t<0&&this.vorzug){s.akt=1;s.f=this.vorzug.k.f;s.d=25+this.r()*30;s.f.v=(s.f.v||0);this.stMeld(s,`Zug ${s.f.nr[0]} voraus steht mit einer Fahrzeugstörung. Auf Sicht fahren.`)}}else if((!this.vorzug||this.vorzug.k.f!==s.f)||(this.vorzug.heck-this.uF<320&&(s.d-=dt)<0))this.stEnde(s,`Zug ${s.f.nr[0]} fährt weiter.`)}
      if(s.art==='fahrgast'&&!s.akt&&this.idx===s.halt&&this.amHalt&&this.T.warnt>0&&!this.T.ziel){s.akt=1;this._nurTuer=s.tuer;this.T.ziel=1;this.e('ton',{n:'tuerauf'});this.stMeld(s,`Lichtgitter an Tür ${s.tuer+1} belegt, die Türen öffnen wieder. Kurz warten und erneut schließen.`);s.ok=1}
      if(s.art==='tuer'&&s.akt&&this.T.auf>0&&!this.T.ziel)this.T.auf=max(.03,this.T.auf)}}
  // Auswahl im Funkgespräch: [Schlüssel, Text]
  funkWahl(){const o=[];const w=this.st.find(s=>s.art==='weiche'&&s.akt&&!s.ok),q=this.st.find(s=>s.art==='signal'&&s.akt&&!s.ok),t=this.st.find(s=>s.art==='tuer'&&s.akt&&!s.ok);if(w)o.push(['weiche',`Weiche ${w.w.nr} gestört melden`]);if(q)o.push(['signal',`Halt zeigendes Signal ${this.sn(q.sig)} melden`]);if(t)o.push(['tuer',`Türstörung an Tür ${t.tuer+1} melden`]);if(this.G!==this.G0)o.push(['weg','Falschen Fahrweg melden']);const s=this.vorSignal();if(!q&&s&&s.art!=='ampel'&&s.ph==='rot'&&s.u-this.uF<60)o.push(['frage',`Signal ${this.sn(s)} zeigt Halt, warum?`]);if(this.delay>120)o.push(['spaet','Verspätung melden']);o.push(['lage','Betriebslage erfragen']);return o}
  funkAn(k){const L=(t)=>{this.funk.push({z:this.zeit,von:'Leitstelle',text:t});this.msg('Leitstelle: '+t);this.e('ansageL',{text:t})};const steht=abs(this.v)<.2;
    if(k==='weiche'){const s=this.st.find(s=>s.art==='weiche'&&s.akt&&!s.ok);if(!steht)return L('Bitte zuerst vor dem Signal anhalten.');const w=s.w;w.lage=0;w.hand=0;w.st='laeuft';w.t=9;this.stEnde(s,`Weiche ${w.nr} wird von Hand umgestellt und verschlossen. Weiterfahrt, sobald das Signal frei zeigt.`)}
    else if(k==='signal'){const s=this.st.find(s=>s.art==='signal'&&s.akt&&!s.ok);if(!steht)return L('Bitte zuerst vor dem Signal anhalten.');if(this.vorzug&&this.vorzug.heck<s.sig.u+380)return L('Der Abschnitt ist noch besetzt, bitte warten.');s.sig.ersatz=1;s.sig.ph='gruen';const e=s.sig.u;this.lang.push({a:e-5,e:e+180,v:30});this.stEnde(s,`Vorbeifahrt am Signal ${this.sn(s.sig)} erlaubt, auf Sicht mit höchstens 30 km/h bis zum nächsten Signal.`)}
    else if(k==='tuer')this.isolieren();
    else if(k==='weg')L('Verstanden. Anhalten, Fahrtrichtung wechseln und hinter die Weiche zurücksetzen. Die Weiche läuft dann zurück.');
    else if(k==='frage'){const s=this.vorSignal();L(s.grund?s.grund+', bitte warten.':'Fahrstraße wird eingestellt.')}
    else if(k==='spaet'){const m=round(this.delay/60);L(`Plus ${m} notiert. Nächste Ankunft wird angepasst, bitte zügig abfertigen.`)}
    else{const v=this.vorzug,h=this.bt?this.bt.aktiv(this.zeit).length:0;L(`${h} Züge auf der Linie 1 unterwegs.`+(v?` Der Zug vor dir ist ${round((v.heck-this.uF)/10)*10} Meter entfernt.`:' Vor dir ist die Strecke frei.')+(this.st.some(s=>s.akt&&!s.ok)?' Deine Störung ist bekannt.':''))}}
  auto(dt){super.auto(dt);const hg=this.Hang();if(hg<-.015&&this.lever>.6)this.lever=max(.6,1+hg*9);const f=this.st.find(s=>s.akt&&!s.ok&&(s.art==='weiche'||s.art==='signal'));if(f&&abs(this.v)<.05&&!this.amHalt){this._fa=(this._fa||0)+dt;if(this._fa>4){this._fa=0;this.funkAn(f.art)}}const t=this.st.find(s=>s.art==='tuer'&&s.akt&&!s.ok);if(t&&!this.T.ziel)this.isolieren();
    const v=this.vorzug;if(v&&!this.amHalt){const d=v.heck-this.uF-18,B=.75;const vz=sqrt(max(0,v.v*v.v*.7+2*B*max(0,d)));if(this.v>vz-.4)this.lever=min(this.lever,clamp((vz-this.v)*.9,-1,1));if(d<0)this.lever=-1}}
  // eigener Zustand der Bordanlagen für die nächste Fahrt
  get anlagen(){return Object.fromEntries(BEHALTEN.map(k=>[k,this[k]]))}
  // ---- Speichern und fortsetzen
  sichern(){return{an:this.anlagen,u:this.uF,idx:this.idx,amHalt:this.amHalt,zeit:this.zeit,anBord:this.anBord,bef:this.bef,km:this.km,t:this.t,pkt:this.pkt,log:this.log,h:this.halte.map(h=>({w:h.warten,a:h.aus,g:h.ang,i:h.ist,f:h.fehler,b:h.abIst}))}}
  laden(q){if(q.an)for(const k of BEHALTEN)if(q.an[k]!==undefined)this[k]=q.an[k];this.uF=q.u;this.idx=q.idx;this.amHalt=q.amHalt;this.zeit=q.zeit;this.anBord=q.anBord;this.bef=q.bef;this.km=q.km;this.t=q.t;this.pkt=q.pkt;this.log=q.log;this.v=0;this.kraft=0;this.lever=0;this.feder=true;this.tR.ziel=this.tL.ziel=0;this.tR.auf=this.tL.auf=0;q.h.forEach((x,i)=>{const h=this.halte[i];if(h){h.warten=x.w;h.aus=x.a;h.ang=x.g;h.ist=x.i;h.fehler=x.f;h.abIst=x.b}});this.sig.forEach(s=>{s.vorbei=this.uF>s.u});this.wei.forEach(w=>{w.durch=this.uF>=w.u;if(w.durch)w.lage=0});this.kiUp(0,true);this.ev.length=0}
}
