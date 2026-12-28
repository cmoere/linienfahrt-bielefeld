import {LN} from './linie.js';import {brTaste} from './bordrechner.js';import {tipp,direkt,termUp,iptNeu,kurs,dienstNr} from './terminal.js';
import {packen,auspacken} from './zustand.js';import {meldung,durchsage,eintrag,spaetAnsage,lageFunk} from './ansagen.js';// Fahrsimulation Linie 1: Zug auf dem echten Richtungsgleis, Weichen, Fahrstraßen, Zugsicherung, Zugfolge, Störungen, Leitstelle
import {Einsaetze,EINSATZ} from './einsatz.js';import {Fahrt,FZG} from './sim.js';
import {TUEREN,WL} from './masse.js';
import {zweigweg} from './route1.js';
import {Stellwerk,inZS,zustand,lageText,bild} from './stellwerk.js';
import {wende,ausrueck} from './wege.js';
import {AKTIONEN,BEHALTEN,anlagenAn,anlagenTaste,anlagenUp} from './anlagen.js';
import {clamp,lerp} from './route.js';
const {abs,max,min,sqrt,sign,round,floor}=Math;
// Türmitten je Wagen, gemessen von der Zugspitze; gedrehte Wagen gespiegelt
const TM=TUEREN;
export function tuerlagen(zug){const o=[];let a=0;zug.forEach((w,k)=>{const L=WL[w],T=TM[w==='M8Dr'?'M8D':w];(w==='M8Dr'?T.map(t=>L-t).reverse():T).forEach(t=>o.push({z:a+t,w:k}));a+=L});return o}
export const STOER={weiche:'Weichenstörung',signal:'Signalstörung',tuer:'Türstörung',langsam:'Langsamfahrstelle',strom:'Ausfall der Fahrspannung',vorzug:'Zug voraus bleibt stehen',fahrgast:'Fahrgast blockiert die Tür',ampel:'Ampelausfall',freimeldung:'Gleisfreimeldung gestört',gleis:'Gleisschaden',bahnsteig:'Bahnsteig gesperrt',...EINSATZ};
export class Fahrt1 extends Fahrt{
  schliessen(){const l=this.eins&&this.eins.arbeitet;if(l)return this.msg(l.art==='notfall'?'Rettungsdienst arbeitet noch im Zug, Türen bleiben offen':'Polizei ist noch im Zug, Türen bleiben offen','warn');super.schliessen()}
  vorab(o){const hf=o.hof&&!o.wegId?ausrueck(this.R,FZG[o.fzg].L):null;if(hf&&o.anfahrt===undefined){o.anfahrt=hf.uStart;o.jetzt=o.zeit-270}this.G0=this.R.gl[o.dir];this.G=this.G0;this.uE=this.G.n;this.bt=o.betrieb;this.stw=o.stw||new Stellwerk(this.R,{betrieb:o.betrieb,seed:o.seed});this.lang=[];this.st=[];this.TL=null;this.wei=this.stw.wv[o.dir];this.strom=1;this.funk=[];this.meld=[];this.hand=new Map();this.we=o.wendeId?wende(this.R,o.wendeId,FZG[o.fzg].L):null;this.weg2=hf||(o.wegId?wende(this.R,o.wegId,FZG[o.fzg].L):null)}
  haltU(q){return this.R.haltU(q,this.dir,FZG[this.o.fzg].L)}
  sigListe(){return this.R.sig.filter(q=>q.dir===this.dir)}
  S(u){return this.G.S(u)} U(s){return this.G0.q(s)}
  ix1(u){const G=this.GL,o=G.off||0;return clamp(round(u)+o,0,G.n+o-1)}
  // Weg vor dem Zug: führt die Fahrt in eine Wendeanlage, gelten ab der Weiche deren Tempo und Bögen
  get aufWende(){const w=this.we;return!!(w&&w.hin&&(this.G===w.hin||this.G===this.G0&&this.uF<w.hin.ub&&this.hand.get(this._ww)!==0))}
  get GL(){return this.G===this.G0&&this.aufWende?this.we.hin:this.G}
  sigNeu(){const p=this.aufWende;if(this._pl===p)return;this._pl=p;this._ww=this.we&&this.wei.find(w=>w.ref===this.we.wei[0]);if(this.weg2)return;const A=this.stw.alle[this.dir];this.sig=p?A.filter(q=>q.u<=this.we.hin.ub+.2):A}
  Li(u){let v=this.GL.lim[this.ix1(u)]||30;for(const l of this.lang)if(u>=l.a&&u<=l.e)v=min(v,l.v);return v}
  Kr(u){return this.GL.k[this.ix1(u)]} Tu(u){return this.GL.t[this.ix1(u)]===1}
  Hang(){const L=this.F.L,G=this.G;return(G.steig(this.uF-4)+G.steig(this.uF-L*.35)+G.steig(this.uF-L*.65)+G.steig(this.uF-L+4))/4}
  // Linien 2 bis 4 fahren stadteinwärts hinter dem letzten gebauten Halt weiter, im Spiel endet die Fahrt dort
  get endet(){const h=this.halte;return!(this.R.linie!=='1'&&this.dir<0&&h[h.length-1].name===this.R.stops[0].name&&!this.zielNeu)}
  get fgZiel(){const h=this.halte,n=h.length;if(!this.endet)return LN.ri[-1];return h[n-1].betr?h[n-2].name:h[n-1].name}
  get masse(){return this.F.leer+this.anBord*.07}
  // Bremsvermögen: voller Zug bremst schwächer, der Langzug mit antriebslosem Beiwagen ebenfalls (Annahme)
  get bmax(){const n=this.F.leer+this.F.cap*.035;return clamp((this.F.zug.length===3?1.3:1.36)*n/this.masse,1.12,1.44)}
  get bNutz(){return max(.3,min(.72*this.bmax,1.5*this.mu*.62))}
  // Weg bis zur Geschwindigkeit v2 mit normaler Betriebsbremsung: Reaktion, Bremsaufbau, Gewicht, Haftung, Neigung
  bremsweg(v2=0,v=abs(this.v)){if(v<=v2)return 0;const a=max(.25,this.bNutz+9.81*this.Hang()),t=this.F.zug.length===3?1.45:1.2;return v*t+(v*v-v2*v2)/(2*a)}
  zugkraft(V){if(!this.strom||this.pantoH<1)return 0;const m=this.masse*1.1;return min(this.F.a*(this.F.leer+8)/this.masse,.88*this.F.kw/m/max(1.5,V),1.25)}
  widerstand(V){ // Grundwiderstand je Oberbau, Luft, Bogen (400/R Promille), Weichen
    const L=this.F.L;let k=0;for(const q of[3,L*.33,L*.66,L-3])k+=abs(this.Kr(this.uF-q))/4;const t=this.R.typ[this.R.ix(this.S(this.uF-L/2))];const w0=t==='S'?.045:t==='E'?.036:.03;let w=w0+.00016*V*V*(this.Tu(this.uF)?1.7:1)+3.9*max(0,k-.0008);for(const q of this.wei)if(this.uF>q.u&&this.uF-L<q.u)w+=.004;return w+(this.o.wetter==='schnee'?.012:0)}
  initLinie(){const o=this.o;this.nr=o.nr||(this.F.zug.length===3?[571,513,584]:[571,584]);this.TL=tuerlagen(this.F.zug);if(o.anlagen)for(const k of BEHALTEN)if(o.anlagen[k]!==undefined)this[k]=o.anlagen[k];anlagenAn(this);this.ipt={...iptNeu(),...this.ipt};this.hk=0;if(this.ang_===undefined){this.ang_=o.anmelden&&!o.autopilot&&!o.mit&&!o.anfahrt&&!o.stand&&!o.leer?0:1;if(this.ang_)Object.assign(this.ipt,{pn:'10234',dn:dienstNr(this),ku:kurs(this)});else this.ipt.s='login'}else if(this.ang_){this.ipt.ku=kurs(this)}for(const h of this.halte){const p=h.st.p[this.dir];h.p=p;h.tol=this.F.L>p.L-1?2.2:clamp((p.L-this.F.L)/2-.6,1.8,7);h.sperr=this.sperre(h,h.u)}
    // Gemeinsames Stellwerk: Signale und Weichen sind dieselben Objekte wie für alle anderen Züge
    const S=this.stw;this.z={ich:1,id:'Du',linie:LN.id,d:this.dir,u:this.uF,L:this.F.L,v:0,G:null,wunsch:w=>this.hand.has(w)?this.hand.get(w):this.we&&this.we.hin&&w.ref===this.we.wei[0]||this.weg2&&this.weg2.rueck&&w.ref===this.weg2.wei[1]?1:0,haelt:q=>this.amHalt&&!this.halte[this.idx]?.betr&&q.u-this.uF<130&&(this.T.ziel>0||this.zeit<this.halte[this.idx].ab-14),bereit:()=>this.amHalt&&!!this.T.ziel&&this.zeit>=this.halte[this.idx].ab-10&&!this.halte[this.idx].betr,nh:()=>this.amHalt?null:this.halte[this.idx]?.u,durch:q=>q.vorbei&&this.uF>q.u-1};S.gast=[this.z];this.sig=S.alle[this.dir];for(const q of this.sig){q.vorbei=this.uF>q.u;q.okd=0}for(const w of this.wei)w.durch=this.uF>=w.u;
    if(this.we)this.halte.push({name:'Wendeanlage '+this.we.name,betr:1,i:this.halte.length,u:this.we.uHalt,env:'',mitte:false,p:null,st:this.halte[this.halte.length-1].st,tol:5,sperr:[],warten:0,aus:0,an:this.halte[this.halte.length-1].ab+90,ab:this.halte[this.halte.length-1].ab+150,m:300,ang:0,gesagt:true});
    if(this.weg2&&this.weg2.rueck){this.G=this.weg2.rueck;this.uE=this.G.n;const q=S.wendeSignal(this.weg2,this.F.L);this.z.sl=[q,...S.zug[this.dir].filter(x=>x.u>this.G.uj+3)];this.sig=[q,...S.alle[this.dir].filter(x=>x.u>this.G.uj+3)]}
    if(o.anfahrt){const h=this.halte[0];this.uF=o.anfahrt;this.amHalt=false;this.bedient=false;this.tR.ziel=this.tL.ziel=0;h.ang=0;h.zw=0;h.gesagt=true;this.feder=true;this.zeit=o.jetzt;this.anBord=0;this.sig.forEach(q=>{q.vorbei=this.uF>q.u});if(o.pkt)this.pkt=o.pkt}
    if(this.bt)this.eigene=o.fahrt||null;if(o.stw)this.uebernimm();else this.kiUp(0,true);this.lang=S.la.filter(l=>l.d===this.dir);this.planStoer()}
  // Fahrt im laufenden Betrieb: der eigene Umlauf verschwindet aus den übrigen Zügen
  uebernimm(){const S=this.stw;S.eigene=this.eigene;this.zug1();if(this.eigene)S.da?.add(this.eigene);S.ki=S.ki.filter(z=>!(this.eigene&&z.f===this.eigene));S.fs.slice().forEach(f=>{if(f.z.ich&&f.z!==this.z)S.loese(f)});S.sammle();this.kiUp(0)}
  zug1(){const z=this.z;z.u=this.uF;z.v=max(0,this.v);z.d=this.dir;const G=this.G;if(G===this.G0)z.G=this.aufWende?this.we.hin:null;else{if(G.umweg)z.G=G;else{G.ub=G.uw;G.ue=G.n-2;G.kon=G.kon||[];z.G=G}}}
  sperre(h,u){return this.TL.map(t=>{const x=u-t.z;return x<h.p.a+.45||x>h.p.e-.45})}
  // ---- Bedienung
  taste(k){if(k.startsWith('br:')){this.wach=0;return brTaste(this,k.slice(3))}if(k.startsWith('ipt:')){this.wach=0;const[x,y]=k.slice(4).split(',').map(Number);return tipp(this,x,y)}if(k.startsWith('iptd:')){this.wach=0;return direkt(this,+k.slice(5))}if(AKTIONEN.includes(k))return anlagenTaste(this,k);if(k==='klingel')this._kl=.5;if(k==='ansage')this._an=2;if(k==='weiche')return this.stelle();if(k==='isol')return this.isolieren();if(k==='vor')return this.pauseVor();if(k==='funk')return this.e('funk');if((k==='tuerR'||k==='tuerL')&&this.G!==this.G0)return this.msg('Kein Bahnsteig an diesem Gleis','warn');super.taste(k)}
  tueroffen(){const h=this.halte[this.idx];if(h&&h.betr)return this.msg('Hier steigt niemand ein oder aus','warn');if(h&&h.p){h.sperr=this.sperre(h,this.uF);const n=h.sperr.filter(Boolean).length;if(this.t1Auto){this.t1=h.sperr[0]?1:0;if(n&&!h._sp){h._sp=1;this.msg(n===1?'Bahnsteig kürzer als der Zug: die erste Tür bleibt gesperrt':`Bahnsteig kürzer als der Zug: ${n} Türen bleiben gesperrt`)}}
      else if(h.sperr[0]&&!this.t1&&this.idx>=0){h.sperr[0]=false;if(!h._sp){h._sp=1;this.abzug(15,'sicher',`Erste Tür neben dem Bahnsteig geöffnet. Vorher mit ${this.tn('isol')} sperren`)}}
      else if(this.t1&&!h.sperr[0]){h.sperr[0]=true;if(!h._sp){h._sp=1;this.msg(`Die erste Tür ist gesperrt, obwohl der Bahnsteig reicht. ${this.tn('isol')} hebt die Sperre auf`,'warn')}}
      else if(n&&!h._sp){h._sp=1;this.msg('Die erste Tür bleibt gesperrt')}}super.tueroffen();
    const s=this.st.find(q=>q.art==='tuer'&&!q.akt&&this.idx===q.halt);if(s){s.akt=1;this.stMeld(s,`Türstörung: Tür ${s.tuer+1} schließt nicht. Tür sperren (${this.tn('isol')}) oder Leitstelle rufen.`)}}
  sn(q){return q.ref||(q.w?'vor Weiche '+q.w.nr:'voraus')}
  tn(k){return this.o.tasten?.(k)||{isol:'X',funk:'F',weiche:'V'}[k]}
  // Fahrtziel unterwegs ändern: die Fahrt endet an einem früheren Halt
  endeBei(i,still){const H=this.halte;if(this.we||this.weg2)return'In einem verkürzten Betrieb lässt sich das Ziel nicht ändern';if(!(i>this.idx&&i<H.length-1)&&!still)return'Dieser Halt kommt als Ziel nicht in Frage';if(!H[i]||H[i].betr)return'Kein Halt';H.length=i+1;const h=H[i];h.warten=0;h.aus=null;if(h.ohne)h.ohne=false;this.zielNeu=h.name;this.ziel=h.name;this.st=this.st.filter(s=>!(s.halt!==undefined&&s.halt>=i&&!s.akt));if(!still){this.funk.push({z:this.zeit,von:'Bordrechner',text:`Fahrtziel geändert: ${h.name}`});this.e('ziel');this.e('zielNeu',{name:h.name})}return''}
  // Pause am Abfahrtsbahnsteig: Uhr bis 40 Sekunden vor der Abfahrt vorstellen
  pauseVor(){const h=this.halte[0];if(this.idx!==0||!this.amHalt||h.ab-this.zeit<60)return this.msg('Überspringen geht nur in der Pause am Abfahrtsbahnsteig');this.zeit=h.ab-40;this.kiUp(0,true);this.lang=this.stw.la.filter(l=>l.d===this.dir);this.msg('Pause beendet, gleich geht es weiter')}
  // Erste Tür an kurzen Bahnsteigen: selbst sperren (Vorgabe) oder von selbst sperren lassen
  get t1Auto(){return this.autopilot||this.o.mit||this.o.tuer1==='auto'}
  // Braucht der nächste Halt die Sperre der ersten Tür?
  t1Noetig(h=this.halte[this.idx]){return!!(h&&h.p&&!h.betr&&this.sperre(h,this.amHalt?this.uF:h.u)[0])}
  tuer1(an){const h=this.halte[this.idx],T=this.TA?.[0]||0;if(T>.02)return this.msg('Die erste Tür ist offen. Erst die Türen schließen','warn');this.t1=an??(this.t1?0:1);if(h&&this.amHalt&&h.sperr)h.sperr[0]=!!this.t1;this.e('ton',{n:'taste'});this.msg(this.t1?'Erste Tür gesperrt':'Sperre der ersten Tür aufgehoben')}
  isolieren(){const s=this.st.find(q=>q.art==='tuer'&&q.akt&&!q.ok);if(!s)return this.tuer1();if(abs(this.v)>.1)return this.msg('Tür nur im Stand sperren','warn');s.ok=1;this.TL[s.tuer].aus=1;this.stEnde(s,`Tür ${s.tuer+1} gesperrt, der Zug darf weiterfahren.`)}
  // Weiche für die eigene Fahrt anfordern: läuft über das Stellwerk und wird bei besetztem Gleis abgelehnt
  stelle(){const S=this.stw,w=this.wei.find(q=>q.spitz&&q.u>this.uF+2&&q.u<this.uF+420);if(!w)return this.msg('Keine spitz befahrene Weiche in Reichweite','warn');const Z=zweigweg(this.R,w.ref);if(!Z)return this.msg(`Weiche ${w.nr}: Fahrstraße stellt das Stellwerk, keine Anforderung vom Zug`,'warn');if(w.st==='gestoert')return this.msg(`Weiche ${w.nr} gestört. Leitstelle rufen (${this.tn('funk')}).`,'warn');if(w.st==='aus')return this.msg(`Weiche ${w.nr} ist außer Betrieb`,'warn');if(w.st==='laeuft')return this.msg(`Weiche ${w.nr} läuft noch`);if(w.u-this.uF<14)return this.msg(`Weiche ${w.nr} ist verriegelt`,'warn');
    if(w.fs&&w.fs.z!==this.z||w.bel&&w.bel!==this.z)return this.msg(`Weiche ${w.nr} ist durch einen anderen Zug belegt`,'warn');const l=w.lage?0:1;this.hand.set(w,l);const q=S.zug[this.dir].find(q=>q.weis.includes(w));if(q)S.nimmZurueck(q,this.z);w.soll=l;w.st='laeuft';w.t=2.6;this.e('ton',{n:'weiche'});this.msg(`Weiche ${w.nr} läuft: ${l?w.ziel:'Linie 1'}`)}
  // ---- Schritt
  step(dt){if(this.fertig)return;{const h=this.halte[this.idx];if(h&&h.betr&&this.amHalt&&!h.ang&&(h._w=(h._w||0)+dt)>2.5){h.ang=1;h.aus=0}}super.step(dt);if(this.fertig)return;anlagenUp(this,dt);termUp(this,dt);if(this.lever>.05&&this.pantoH<1&&!this._ps){this._ps=1;this.msg(`Kein Fahrstrom: Stromabnehmer heben (${this.tn('panto')})`,'warn')}if(this.lever<=0)this._ps=0;this.kiUp(dt);this.stoerUp(dt);this.wegPruefen();this.zsUp(dt)}
  wegPruefen(){for(const w of this.wei){if(!w.spitz)continue;if(this.uF<w.u-1){w.durch=0;continue}if(w.durch)continue;if(this.uF>=w.u){w.durch=1;if(this.G===this.G0&&w.lage===1&&this.uF<w.u+3){const plan=this.we&&this.we.hin&&w.ref===this.we.wei[0];const Z=plan?this.we.hin:zweigweg(this.R,w.ref);if(plan){this.G=Z;this.uE=Z.n;this.zw=w;this.msg('Einfahrt in die Wendeanlage '+this.we.name)}else if(Z&&w.st!=='laeuft'){this.G=Z;this.uE=Z.n;this.zw=w;this.abzug(8,'weg',`Weiche ${w.nr} stand auf ${w.ziel}: falscher Fahrweg. Anhalten und mit R zurücksetzen.`)}}}else if(this.uF<w.u-1)w.durch=0}
    if(this.torD!=null&&this.torD<.4&&this.torD>-1&&this.v>.1&&!this._torS){this._torS=1;this.v=0;this.not=1;this.abzug(15,'tor','Gegen das noch geschlossene Hallentor gefahren')}
    if(this.weg2&&this.G===this.weg2.rueck){if(this.uF-this.F.L>this.G.uj+2){this.G=this.G0;this.uE=this.G0.n;this.z.sl=null;this.sig=this.stw.alle[this.dir];for(const q of this.sig)q.vorbei=this.uF>q.u;const hof=this.weg2.art==='hof';this.weg2=null;this.msg(hof?'Auf der Strecke, nächster Halt mit Fahrgästen: '+this.halte[this.idx].name:'Wieder auf dem Regelgleis')}return}
    if(this.G!==this.G0){const Z=this.G,w=this.zw;if(this.uF<w.u-.5){this.G=this.G0;this.uE=this.G0.n;this.zw=null;this.hand.set(w,0);w.soll=0;w.st='laeuft';w.t=2.6;w.durch=0;this.msg(`Weiche ${w.nr} läuft zurück auf Linie 1`)}
      else if(Z.ziel&&Z.ziel.gleich&&Z.ziel.d===this.dir&&this.uF-this.F.L>Z.nZ+1){this.uF=Z.ziel.u+(this.uF-Z.nZ+1);this.G=this.G0;this.uE=this.G0.n;this.zw=null;this.msg('Wieder auf dem Gleis der Linie 1')}
      else if(this.uF>=this.uE-1.5&&this.v!==0){if(abs(this.v)>1){this.v=0;this.abzug(15,'weg','Ende des befahrbaren Gleises erreicht')}this.v=min(0,this.v)}}}
  // ---- Signale: Zustand kommt aus dem Stellwerk, hier wird nur die eigene Vorbeifahrt bewertet
  signale(dt){this.sigNeu();for(const q of this.sig)if(!q.vorbei&&this.uF>q.u+.05)this.vorbeifahrt(q);this.zug1();const S=this.stw;S.gast=[this.z];S.ich=this;S.step(dt,this.zeit);
    for(const e of S.ereig){if(e.a==='signal'&&e.q.fz===this.z)this.e('ton',{n:'relais'});if(e.w&&e.w.d===this.dir&&abs(e.w.u-this.uF)<210)this.e('ton',{n:e.a==='weiche'?'weiche':'weiche2'})}S.ereig.length=0;
    if(abs(this.v)<.1)this._st0=this.uF;
    if(S.la!==this._la){this._la=S.la;this.lang=S.la.filter(l=>l.d===this.dir)}}
  vorbeifahrt(q){q.vorbei=true;if(q.ph!=='rot'||this.v<=.2){if(q.ph==='gelb'&&this.bremsweg()<0)return;return}
    if(q.dunkel){if(this._st0!==undefined&&q.u-this._st0<25){this.msg('Ampel dunkel: vorsichtig weiterfahren');return}return this.abzug(10,'signal','Ausgefallene Ampel ohne Halt überfahren')}
    if(q.art==='weiche')return this.abzug(8,'signal',`Weiche ${q.w.nr} ohne Endlage befahren`);
    if(q.sperr||q.art==='block'){this.zwang={t:5};this.abzug(20,'signal',`Signal ${q.id} zeigte Halt: Zwangsbremsung`)}else this.abzug(15,'signal',q.bue?`Bahnübergang ${q.anl?.name||''} nicht gesichert`:`Signal ${q.id} zeigte Halt`)}
  // ---- Zugsicherung im Tunnel und am Niederwall: überwacht Tempo und Bremskurve (vereinfachte Nachbildung)
  zsUp(dt){const z=this.zs||(this.zs={an:0,soll:0,ziel:0,d:0,warn:0,t:0});const an=inZS(this.dir,this.uF)&&(this.G===this.G0||this.G.umweg);if(an!==!!z.an){z.an=an?1:0;this.e('zs',{an})}if(!an){z.warn=0;return}
    const B=1.12,v=abs(this.v);let l=this.limit()/3.6,s=l+2.3,d0=999,v0=l;const n=this.naechstesLimit();if(n&&n.l/3.6<l){const w=sqrt((n.l/3.6)**2+2*B*max(0,n.d-4))+2.3;if(w<s){s=w;d0=n.d;v0=n.l/3.6}}
    for(const q of this.sig){if(q.vorbei||!q.sperr)continue;const d=q.u-this.uF;if(d>420)break;if(q.ph!=='gruen'){const w=sqrt(2*B*max(0,d))+2.8;if(w<s){s=w;d0=d;v0=0}break}}
    z.soll=l*3.6;z.ziel=v0*3.6;z.d=d0;z.grenze=s*3.6;if(this.zwang)return;if(v>s){z.warn=1;z.t+=dt;if(z.t>1.1){z.t=0;this.zwang={t:4};this.abzug(10,'tempo',v0===0?'Zugsicherung: zu schnell auf ein Halt zeigendes Signal, Zwangsbremsung':'Zugsicherung: Tempo überschritten, Zwangsbremsung')}}else{z.t=0;z.warn=v>s-1.3?1:0}}
  // ---- Angaben für die Fahrhilfen: nächstes Signal, Tempo, Bremspunkt, Weiche, Halt
  hilfe(){const o={},u=this.uF,v=abs(this.v);const q=this.sig.find(q=>!q.vorbei&&q.u>u-1&&q.art!=='weiche');if(q&&q.u-u<700)o.sig={q,d:max(0,q.u-u),bild:bild(q),id:q.id,rot:q.ph!=='gruen'};o.lim=this.limit();const n=this.naechstesLimit();if(n)o.nlim=n;const w=this.wei.find(w=>w.spitz&&w.u>u&&w.u-u<420);if(w)o.wei={w,d:w.u-u,lage:lageText(w),st:zustand(w)};const h=this.halte[this.idx];if(h&&!this.amHalt)o.halt={n:h.name,d:h.u-u};
    let b=null;const Z=(d,v2,t)=>{const p=d-this.bremsweg(v2);if(!b||p<b.d)b={d:p,t,ziel:d,v:v2*3.6}};if(o.halt&&o.halt.d>-1&&!h.ohne)Z(h.u-u,0,h.name);const r=this.sig.find(q=>!q.vorbei&&q.u>u&&q.ph!=='gruen'&&!q.okd);if(r)Z(r.u-u-2,0,'Signal '+r.id);if(n&&n.l<o.lim)Z(n.d,n.l/3.6,n.l+' km/h');if(b&&b.ziel<900)o.brems=b;return o}
  // ---- Züge voraus und hinten: gleiche Objekte wie im Stellwerk
  kiUp(dt,neu){const S=this.stw;if(neu){this.zug1();S.gast=[this.z];S.setze(this.zeit,this.eigene)}this.ki=S.ki;const v=S.vor(this.z);this.vorzug=v&&v.heck-this.uF<6000?{heck:v.heck,v:v.v,k:v.z}:null;
    if(v&&v.gleich!==undefined){const g=v.heck-this.uF;if(g<.6&&g>-30&&this.v>0&&!v.z.weg_){this.v=0;this.kraft=0;this.strafe('ki',8,()=>{this.e('ton',{n:'unfall'});this.abzug(40,'unfall','Auffahrunfall mit dem Zug voraus')})}}}
  // ---- Störungen
  planStoer(){const p={aus:0,selten:.35,normal:.8,oft:2.6}[this.o.stoer||'normal']??.8,n=floor(p+this.r());const A=Object.keys(STOER).filter(k=>!EINSATZ[k]);this.eins=this.eins||new Einsaetze(this);this.eins.plan();const L=this.halte.length;const da=new Set();for(let k=0;k<n;k++){let art=A[floor(this.r()*A.length)];if(da.has(art))continue;da.add(art);this.setStoer(art)}if(this.o.nurStoer)this.setStoer(this.o.nurStoer)}
  setStoer(art,jetzt){const L=this.halte.length,s={art,name:STOER[art],akt:0,ok:0};const v=this.idx+1,h=min(L-2,max(v,v+floor(this.r()*(L-v-1))));
    if(EINSATZ[art]){this.eins=this.eins||new Einsaetze(this);if(!this.eins.setze(art,jetzt,s))return null;this.st.push(s);return s}
    if(art==='tuer'||art==='fahrgast'){s.halt=jetzt?v:h;s.tuer=floor(this.r()*this.TL.length);if(s.halt>=L-1)return null}
    if(art==='weiche'){const w=this.wei.filter(q=>q.spitz&&q.u>this.uF+260&&this.sig.some(z=>z.w===q));if(!w.length)return null;s.w=jetzt?w[0]:w[floor(this.r()*w.length)]}
    if(art==='signal'){const q=this.sig.filter(q=>q.sperr&&q.u>this.uF+260);if(!q.length)return null;s.sig=jetzt?q[0]:q[floor(this.r()*q.length)]}
    if(art==='langsam'){const a=jetzt?this.uF+320:this.uF+400+this.r()*(this.uE-this.uF-1500);if(a>this.uE-900)return null;s.l=this.stw.langsam(this.dir,a,a+140+this.r()*120,20,'Bauarbeiten');s.halt=this.halte.findIndex(q=>q.u>a);s.u=a}
    if(art==='gleis'){const a=jetzt?this.uF+320:this.uF+400+this.r()*(this.uE-this.uF-1500);if(a>this.uE-900)return null;s.l=this.stw.langsam(this.dir,a,a+60,10,'Gleisschaden');s.u=a}
    if(art==='ampel'){const q=this.sig.filter(q=>q.anl&&q.anl.typ==='lsa'&&q.u>this.uF+260);if(!q.length)return null;s.q=jetzt?q[0]:q[floor(this.r()*q.length)]}
    if(art==='freimeldung'){const q=this.sig.filter(q=>q.sperr&&q.art==='block'&&q.u>this.uF+260);if(!q.length)return null;s.sig=jetzt?q[0]:q[floor(this.r()*q.length)]}
    if(art==='bahnsteig'){const k=max(v,1)+floor(this.r()*max(1,L-v-3));if(k>=L-1||this.halte[k].betr||!this.halte[k].p||this.halte[k+1]?.betr)return null;s.halt=k}
    if(art==='strom')s.u=jetzt?this.uF+60:this.uF+500+this.r()*(this.uE-this.uF-1800);
    if(art==='vorzug')s.t=jetzt?0:120+this.r()*900;this.st.push(s);return s}
  stMeld(s,text){s.t0=this.t;s.z0=this.zeit;s.spu=max(0,this.delay);{const m=meldung(s,this);if(m){this.meld.push(s.me={...m,z:this.zeit,art:s.art});this.e('meld',{m:s.me})}const d=durchsage(s,this);if(d)this.e('durchsage',{text:d})}this.funk.push({z:this.zeit,von:'Bordrechner',text});this.msg(text,'warn');this.e('stoer',{s,text});this.e('funkS',{text})}
  stEnde(s,text){s.ok=1;this.funk.push({z:this.zeit,von:'Leitstelle',text});this.msg('Leitstelle: '+text);this.e('ansageL',{text});this.e('funkS',{text});const d=durchsage(s,this,1);if(d)this.e('durchsage',{text:d})}
  stoerUp(dt){this.stoerUp1(dt);
    // beendete Störungen melden und ablegen, Fahrplanlage im Führerraum durchsagen
    for(const s of this.st)if(s.akt&&s.ok&&!s.ab){s.ab=1;if(s.me){s.me.bis=this.zeit;const m=meldung(s,this,1);if(s.art!=='fahrgast'){this.meld.push({...m,z:this.zeit,ende:1});this.e('meld',{m})}}this.e('archiv',{e:eintrag(s,this)})}
    if((this._lg=(this._lg||0)+dt)>5){this._lg=0;if(!this.o.uebung&&!this.halte[this.idx]?.betr){const l=lageFunk(this);if(l){this.funk.push({z:this.zeit,von:'Leitstelle',text:l.t});this.msg('Leitstelle: '+l.t);this.e('ansageL',{});this.e('funkS',{text:l.t});if(l.d>150)this.e('durchsage',{text:spaetAnsage(l.d)})}}}}
  stoerUp1(dt){if(this.eins)this.eins.step(dt);for(const s of this.st){if(s.ok)continue;if(EINSATZ[s.art]){this.eins.pruefe(s);continue}
      if(s.art==='weiche'){if(!s.akt&&s.w.u-this.uF<240&&s.w.u>this.uF){s.akt=1;{const f=s.w.fs;if(f&&f.z!==this.z){s.akt=0;continue}if(f)this.stw.loese(f)}s.w.st='gestoert';this.stMeld(s,`Weiche ${s.w.nr} meldet keine Endlage. Vor dem Signal halten und Leitstelle rufen (${this.tn('funk')}).`)}}
      if(s.art==='signal'){if(!s.akt&&s.sig.u-this.uF<240&&!s.sig.vorbei){s.akt=1;s.sig.st1=1;this.stw.nimmZurueck(s.sig,this.z);this.stMeld(s,`Signal ${this.sn(s.sig)} bleibt auf Halt. Anhalten und Leitstelle rufen (${this.tn('funk')}).`)}}
      if(s.art==='langsam'){if(!s.akt&&s.l.a-this.uF<450){s.akt=1;this.stMeld(s,'Langsamfahrstelle voraus: 20 km/h auf dem beschilderten Abschnitt.')}if(this.uF-this.F.L>s.l.e)s.ok=1}
      if(s.art==='strom'){if(!s.akt&&this.uF>s.u){s.akt=1;this.strom=0;this.stw.dunkel={d:this.dir,u:this.uF};s.d=35+this.r()*35;this.e('ton',{n:'relais'});this.stMeld(s,'Fahrspannung ausgefallen. Ausrollen lassen, möglichst bis zum nächsten Bahnsteig.')}else if(s.akt&&(s.d-=dt)<0){this.strom=1;this.stw.dunkel=null;this.stEnde(s,'Fahrspannung ist wieder da, bitte normal weiterfahren.')}}
      if(s.art==='vorzug'&&this.bt){if(!s.akt){s.t-=dt;if(s.t<0&&this.vorzug){s.akt=1;s.f=this.vorzug.k.f;s.z=this.vorzug.k;s.z.steht=1;s.d=25+this.r()*30;this.stMeld(s,`Zug ${s.f.nr[0]} voraus steht mit einer Fahrzeugstörung. Auf Sicht fahren.`)}}else if((!this.vorzug||this.vorzug.k!==s.z)||(this.vorzug.heck-this.uF<320&&(s.d-=dt)<0)||(s.lz=(s.lz||0)+dt)>400){s.z.steht=0;this.stEnde(s,`Zug ${s.f.nr[0]} fährt weiter.`)}}
      if(s.art==='gleis'&&!s.akt&&s.l.a-this.uF<450){s.akt=1;this.stMeld(s,'Gleisschaden voraus: höchstens 10 km/h über die Schadstelle.')}if(s.art==='gleis'&&this.uF-this.F.L>s.l.e)s.ok=1;
      if(s.art==='ampel'){if(!s.akt&&s.q.u-this.uF<260&&!s.q.vorbei){s.akt=1;s.q.anl.aus=1;this.stMeld(s,'Ampel voraus ausgefallen. Vor der Kreuzung anhalten, dann auf Sicht weiterfahren.')}if(s.akt&&this.uF-this.F.L>s.q.uk+12){s.q.anl.aus=0;s.ok=1}}
      if(s.art==='freimeldung'&&!s.akt&&s.sig.u-this.uF<260&&!s.sig.vorbei){s.akt=1;this.stw.nimmZurueck(s.sig,this.z);s.fr={d:this.dir,a:s.sig.u+5,e:s.sig.bis-5};(this.stw.falsch=this.stw.falsch||[]).push(s.fr);this.stMeld(s,`Signal ${this.sn(s.sig)} bleibt auf Halt, die Gleisfreimeldung zeigt besetzt. Anhalten und Leitstelle rufen (${this.tn('funk')}).`)}
      if(s.art==='bahnsteig'){const h=this.halte[s.halt];if(!s.akt&&this.idx===s.halt&&!this.amHalt){s.akt=1;s.ok=1;h.ohne=true;h.zu=1;h.warten=0;h.aus=0;this.stMeld(s,`Bahnsteig ${h.name} ist gesperrt. Ohne Halt mit höchstens 20 km/h durchfahren.`);this.stw.langsam(this.dir,h.p.a-5,h.p.e+5,20,'Bahnsteig gesperrt');this.lang=this.stw.la.filter(l=>l.d===this.dir)}}
      if(s.art==='fahrgast'&&!s.akt&&this.idx===s.halt&&this.amHalt&&this.T.warnt>0&&!this.T.ziel){s.akt=1;this._nurTuer=s.tuer;this.T.ziel=1;this.e('ton',{n:'tuerauf'});this.stMeld(s,`Lichtgitter an Tür ${s.tuer+1} belegt, die Türen öffnen wieder. Kurz warten und erneut schließen.`);s.ok=1}
      if(s.art==='tuer'&&s.akt&&this.T.auf>0&&!this.T.ziel)this.T.auf=max(.03,this.T.auf)}}
  // Auswahl im Funkgespräch: [Schlüssel, Text]
  funkWahl(){const o=[];const w=this.st.find(s=>s.art==='weiche'&&s.akt&&!s.ok),q=this.st.find(s=>(s.art==='signal'||s.art==='freimeldung')&&s.akt&&!s.ok),t=this.st.find(s=>s.art==='tuer'&&s.akt&&!s.ok);if(w)o.push(['weiche',`Weiche ${w.w.nr} gestört melden`]);if(q)o.push(['signal',`Halt zeigendes Signal ${this.sn(q.sig)} melden`]);if(t)o.push(['tuer',`Türstörung an Tür ${t.tuer+1} melden`]);if(this.G!==this.G0)o.push(['weg','Falschen Fahrweg melden']);const s=this.vorSignal();if(!q&&s&&s.art!=='ampel'&&s.ph==='rot'&&s.u-this.uF<60)o.push(['frage',`Signal ${this.sn(s)} zeigt Halt, warum?`]);if(this.delay>120)o.push(['spaet','Verspätung melden']);o.push(['lage','Betriebslage erfragen']);return o}
  funkAn(k){const L=(t)=>{this.funk.push({z:this.zeit,von:'Leitstelle',text:t});this.msg('Leitstelle: '+t);this.e('ansageL',{text:t});this.e('funkS',{text:t})};const steht=abs(this.v)<.2;
    if(k==='weiche'){const s=this.st.find(s=>s.art==='weiche'&&s.akt&&!s.ok);if(!steht)return L('Bitte zuerst vor dem Signal anhalten.');const w=s.w;w.soll=0;w.st='laeuft';w.t=9;this.stEnde(s,`Weiche ${w.nr} wird von Hand umgestellt und verschlossen. Weiterfahrt, sobald das Signal frei zeigt.`)}
    else if(k==='signal'){const s=this.st.find(s=>(s.art==='signal'||s.art==='freimeldung')&&s.akt&&!s.ok);if(!steht)return L('Bitte zuerst vor dem Signal anhalten.');const S=this.stw,q=s.sig;if(q.weis.some(w=>w.st!=='frei')||S.belegt(this.dir,q.u+1,q.bis,this.z)||S.fs.some(f=>f.z!==this.z&&f.raum.some(b=>b.d===this.dir&&b.e>q.u&&b.a<q.bis)))return L('Der Abschnitt ist noch besetzt, bitte warten.');q.st1=0;q.ersatz=1;q.ph='gruen';for(const w of q.weis)if(w.lage){w.soll=0;w.st='laeuft';w.t=2.6}if(s.fr)S.falsch=S.falsch.filter(x=>x!==s.fr);const e=q.u;S.langsam(this.dir,e-5,e+180,30,'Fahrt auf Ersatzsignal');this.stEnde(s,`Vorbeifahrt am Signal ${this.sn(s.sig)} erlaubt, auf Sicht mit höchstens 30 km/h bis zum nächsten Signal.`)}
    else if(k==='tuer')this.isolieren();
    else if(k==='weg')L('Verstanden. Anhalten, Fahrtrichtung wechseln und hinter die Weiche zurücksetzen. Die Weiche läuft dann zurück.');
    else if(k==='frage'){const s=this.vorSignal();L(s.grund?s.grund+', bitte warten.':'Fahrstraße wird eingestellt.')}
    else if(k==='spaet'){const m=round(this.delay/60);L(`Plus ${m} notiert. Nächste Ankunft wird angepasst, bitte zügig abfertigen.`)}
    else{const v=this.vorzug,h=this.ki.filter(z=>z.linie===LN.id).length+1;L(`${h} Züge auf der Linie ${LN.id} unterwegs.`+(v?` Der Zug vor dir ist ${round((v.heck-this.uF)/10)*10} Meter entfernt.`:' Vor dir ist die Strecke frei.')+(this.st.some(s=>s.akt&&!s.ok)?' Deine Störung ist bekannt.':''))}}
  auto(dt){const kb=this.halte[this.idx];if(kb&&kb.betr&&this.amHalt){kb.ang=1;kb._zu=1;kb.aus=0;this.lever=-.6;this.wach=0;return}super.auto(dt);const hg=this.Hang();if(hg<-.015&&this.lever>.6)this.lever=max(.6,1+hg*9);const f=this.st.find(s=>s.akt&&!s.ok&&(s.art==='weiche'||s.art==='signal'||s.art==='freimeldung'));if(f&&abs(this.v)<.05&&(!this.amHalt||this.halte[this.idx]?._zu&&this.T.auf===0&&(f.sig||f.w)&&(f.sig||f.w).u-this.uF<110)){this._fa=(this._fa||0)+dt;if(this._fa>4){this._fa=0;this.funkAn(f.art==='freimeldung'?'signal':f.art)}}
    for(const q of this.sig)if(q.dunkel&&!q.vorbei&&!q.okd&&q.u-this.uF<7&&q.u>this.uF&&abs(this.v)<.05){q._w=(q._w||0)+dt;if(q._w>4){q.okd=1;q._w=0}}const t=this.st.find(s=>s.art==='tuer'&&s.akt&&!s.ok);if(t&&!this.T.ziel)this.isolieren();
    const v=this.vorzug;if(v&&!this.amHalt){const d=v.heck-this.uF-18,B=.75;const vz=sqrt(max(0,v.v*v.v*.7+2*B*max(0,d)));if(this.v>vz-.4)this.lever=min(this.lever,clamp((vz-this.v)*.9,-1,1));if(d<0)this.lever=-1}}
  // eigener Zustand der Bordanlagen für die nächste Fahrt
  get anlagen(){return Object.fromEntries(BEHALTEN.map(k=>[k,this[k]]))}
  // ---- Speichern und fortsetzen
  stName(a){return STOER[a]}
  sichern(){return{zn:this.zielNeu?this.halte.length-1:null,fgi:this.fgi?this.fgi.sichern():this._fgi,voll:packen(this),an:this.anlagen,u:this.uF,idx:this.idx,amHalt:this.amHalt,zeit:this.zeit,anBord:this.anBord,bef:this.bef,km:this.km,t:this.t,pkt:this.pkt,log:this.log,h:this.halte.map(h=>({w:h.warten,a:h.aus,g:h.ang,i:h.ist,f:h.fehler,b:h.abIst,o:h.ohne?1:0,z:h.zu?1:0,s:h.gesagt?1:0}))}}
  laden(q){this._fgi=q.fgi||null;if(q.zn!=null)this.endeBei(q.zn,1);if(q.an)for(const k of BEHALTEN)if(q.an[k]!==undefined)this[k]=q.an[k];this.uF=q.u;this.idx=q.idx;this.amHalt=q.amHalt;this.zeit=q.zeit;this.anBord=q.anBord;this.bef=q.bef;this.km=q.km;this.t=q.t;this.pkt=q.pkt;this.log=q.log;this.v=0;this.kraft=0;this.lever=0;this.feder=true;this.tR.ziel=this.tL.ziel=0;this.tR.auf=this.tL.auf=0;this.tR.tf=this.tL.tf=0;q.h.forEach((x,i)=>{const h=this.halte[i];if(h){h.warten=x.w;h.aus=x.a;h.ang=x.g;h.ist=x.i;h.fehler=x.f;h.abIst=x.b;if(x.o)h.ohne=true;if(x.z)h.zu=1;if(x.s)h.gesagt=true}});this.sig.forEach(s=>{s.vorbei=this.uF>s.u});this.wei.forEach(w=>{w.durch=this.uF>=w.u});this.kiUp(0,true);auspacken(this,q.voll);this.ev.length=0}
}
