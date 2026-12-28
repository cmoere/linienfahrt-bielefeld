import {korridor,bogen} from './korridor.js';import {halteText} from './ansagen.js';
// Fahrsimulation ohne Darstellung: Fahrdynamik, Signale, Verkehr, Fahrplan, Bewertung
import {DS,clamp,lerp,smooth,rng} from './route.js';
const {abs,max,min,sqrt,sign,floor,round,sin,cos,tan,atan2,PI,hypot}=Math;
import {FZG} from './fahrzeugdaten.js';export {FZG};
export const uhr=(t,s=0)=>{t=((t%86400)+86400)%86400;const h=floor(t/3600),m=floor(t%3600/60),q=floor(t%60);return String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')+(s?':'+String(q).padStart(2,'0'):'')};
const wahl=(r,a)=>a[floor(r()*a.length)];
export class Fahrt{
  constructor(R,o){this.R=R;this.vorab(o);this.L=R.L;this.o=o;this.F=FZG[o.fzg];this.dir=o.dir;this.bahn=R.bahn;this.r=rng(o.seed||(Date.now()&0xffffff));this.ev=[];this.t=0;this.zeit=o.zeit;
    const st=o.dir>0?R.stops:[...R.stops].reverse();const a=o.von??0,b=o.bis??st.length-1;
    const w=(o.nass?.78:1)*(o.wetter==='schnee'?.72:1)*(o.jz==='herbst'&&o.nass?.92:1);this.mu=w;
    this.halte=st.slice(a,b+1).map((q,i)=>({name:q.name,st:q,u:this.haltU(q),env:q.env,i,mitte:q.p?q.p[this.dir].seite<0:!!q.mitte}));
    this.ziel=this.halte[this.halte.length-1].name;this.plan();
    const H0=this.halte[0];this.uF=H0.u;this.v=0;this.a=0;this.lever=0;this.gas=0;this.brems=0;this.steer=0;this.gang=1;this.feder=true;this.not=0;this.zwang=null;this.sand=0;this.mag=0;this.tempo=null;
    this.wartezeit=0;this.tR={auf:0,ziel:0};this.tL={auf:0,ziel:0};this.licht=true;this.innen=true;this.wisch=o.nass?1:0;this.bl=0;this.km=0;this.wach=0;this.warn=0;this.hz=this.bahn?0:0;
    this.idx=0;this.amHalt=true;this.bedient=true;this.zeit=H0.ab-(o.vorlauf??35);this.anBord=0;this.wunsch=false;this.ausst=0;
    this.pkt={puenkt:[],halt:[],komfort:100,sicher:100};this.log=[];this.fertig=null;this.bef=0;this.autopilot=!!o.autopilot;this.blitz=0;this.schleu=0;this.rel=0;
    this.autos=[];this.quer=new Map();this.stoer=[];
    this.leute();if(!this.bahn)this.busStart();this.pos();
    this.sig=this.sigListe().map(q=>({...q,t:5+this.r()*25,ph:q.bue?'rot':this.r()<.5?'gruen':'rot',seen:false})).sort((x,y)=>x.u-y.u);
    this.ecken=R.kreuz.filter(k=>k.ecke).map(k=>this.U(k.s));this.sig.forEach(q=>{q.vorbei=this.uF>q.u});this.kraft=0;this.jerkC=0;if(this.initLinie)this.initLinie();if(!o.anfahrt)this.tueroffen();
  }
  vorab(){this.uE=this.R.len}
  haltU(q){return this.U(q.s)+(this.bahn?this.F.L/2:8.5)}
  sigListe(){return this.R.sig.filter(q=>q.art==='ampel'||q.dir===this.dir).map(q=>({...q,u:this.U(this.dir>0?q.sp:q.sm),uk:this.U(q.s)}))}
  U(s){return this.dir>0?s:this.R.len-s} S(u){return this.dir>0?u:this.R.len-u}
  Li(u){return this.R.lim[this.R.ix(this.S(u))]} Kr(u){return this.R.K[this.R.ix(this.S(u))]} Tu(u){return this.R.typ[this.R.ix(this.S(u))]==='T'}
  Hang(){const R=this.R,i=R.ix(this.S(this.uF-this.F.L/2));return (R.Y[min(R.N-1,i+3)]-R.Y[max(0,i-3)])/(6*DS)*this.dir}
  zugkraft(V){return min(this.F.a,this.F.P/max(1.5,V))}
  widerstand(V){return this.bahn?.02+.00006*V*V*3:.07+.00035*V*V}
  get bmax(){return 1.35}
  get T(){const h=this.halte[this.idx];return h&&h.mitte?this.tL:this.tR}
  get offen(){return max(this.tR.auf,this.tL.auf)}
  e(t,d={}){this.ev.push({t,...d})}
  msg(text,art='info'){this.e('msg',{text,art})}
  get delay(){const h=this.halte[this.idx];if(!h)return 0;return this.amHalt?max(0,this.zeit-h.ab):this.erwartet()-h.an}
  erwartet(){const h=this.halte[this.idx];if(!h)return this.zeit;const pr=this.halte[this.idx-1];if(!pr)return this.zeit;const f=clamp((h.u-this.uF)/max(1,h.u-pr.u),0,1);return this.zeit+f*(h.an-pr.ab)}
  // Fahrplan aus idealer Fahrweise
  plan(){if(this.o.minuten){const H=this.halte,a=this.o.von??0,M=this.o.minuten;H.forEach((h,k)=>{const t=this.o.zeit+(M[a+k]-M[a])*60;h.ab=t;h.an=k===0||k===H.length-1?t:t-20;h.m=k?h.u-H[k-1].u:0});return}
    let t=this.o.zeit;const f=this.bahn?1.13:1.24,H=this.halte;const dw=this.bahn?22:18;H[0].an=t;H[0].ab=t;
    for(let k=1;k<H.length;k++){const a=H[k-1].u,b=H[k].u,n=max(2,round((b-a)/4)),V=new Float64Array(n+1),d=(b-a)/n;for(let i=0;i<=n;i++)V[i]=min(this.F.vmax,this.grenze(a+i*d))/3.6;V[0]=0;V[n]=0;for(let i=1;i<=n;i++)V[i]=min(V[i],sqrt(V[i-1]**2+2*.85*d));for(let i=n-1;i>=0;i--)V[i]=min(V[i],sqrt(V[i+1]**2+2*.8*d));let q=0;for(let i=0;i<n;i++)q+=d/max(.6,(V[i]+V[i+1])/2);t+=q*f+4;H[k].an=t;H[k].ab=t+=k<H.length-1?dw:0;H[k].m=b-a}}
  grenze(u){let v=this.Li(u);if(!this.bahn){const r=1/max(1e-5,abs(this.Kr(u)));v=min(v,sqrt(1.5*r)*3.6)}return v}
  limit(){let v=this.Li(this.uF);if(this.bahn)for(let q=4;q<this.F.L;q+=4)v=min(v,this.Li(this.uF-q));return v}
  naechstesLimit(){const c=this.Li(this.uF);for(let d=4;d<420;d+=4){const l=this.Li(this.uF+d);if(l!==c)return{l,d}}return null}
  leute(){const h=(this.zeit/3600)%24;const tf=h<5?.35:h<6.5?.7:h<9?1.5:h<12?.9:h<15?1.1:h<18.5?1.5:h<21?.8:.5;const n=this.halte.length;this.halte.forEach((q,i)=>{const b={c:12,m:7,w:4,g:5,p:3,f:1.6,l:1.4}[q.env]||4;let w=round(b*tf*(this.bahn?2.3:.8)*(.4+1.2*this.r()));if(/Hauptbahnhof|Jahnplatz|Universität|ZOB/.test(q.name))w=round(w*1.7+3);w=min(round(w*(this.o.fahrg??1)),this.bahn?90:26);const rest=(n-1-i)/(n-1);q.warten=i===n-1||this.halte[i+1]?.betr||q.betr?0:round(w*min(1,rest*1.6+.2));q.aus=i===0?0:null})}
  // ---- Bus frei im Raum
  busStart(){const h=this.halte[0],s=this.S(h.u);const i=this.R.ix(s);const off=this.haltOff(i);const F=this.F;const p=this.R.at(this.S(h.u-F.ax-F.wb),this.dir*off);this.x=p.x;this.z=p.z;this.h=this.dir>0?p.h:p.h+PI;this.h2=this.h;this.i0=i;this.lat=off;this.kurs=0}
  haltOff(i){return this.R.rw[i]-.42-1.275}
  pos(){const R=this.R;if(this.bahn)return;const F=this.F;const fx=this.x+sin(this.h)*(F.wb+F.ax),fz=this.z-cos(this.h)*(F.wb+F.ax);const q=R.lokal(fx,fz,this.i0,this.i0===undefined?R.N:40);this.i0=q.i;this.uF=this.U(q.s);this.lat=q.o*this.dir;const rh=R.H[q.i]+(this.dir>0?0:PI);this.kurs=atan2(sin(this.h-rh),cos(this.h-rh));const m=R.lokal(this.x,this.z,clamp(q.i-this.dir*4,0,R.N-1),30);this.latH=m.o*this.dir;this.iH=m.i}
  // ---- Bedienung
  hebel(v){this.lever=clamp(v,-1,1);this.wach=0;if(v>0&&this.feder)this.feder=false}
  taste(k){this.wach=0;const st=abs(this.v)<.15;
    if(k==='tuerR'||k==='tuerL'){const T=k==='tuerR'?this.tR:this.tL,hm=this.halte[this.idx]?.mitte;if(T.ziel){this.schliessen();return}
      if(!st)return this.msg('Türfreigabe erst im Stand möglich','warn');
      if(this.amHalt&&(k==='tuerL')!==!!hm){this.abzug(4,'seite',hm?'Falsche Seite: der Bahnsteig liegt links (Q)':'Falsche Seite: der Bahnsteig liegt rechts (E)');return}
      if(!this.amHalt){const d=this.halte[this.idx].u-this.uF;return this.msg(d>0&&d<60?`Noch ${d.toFixed(0)} m bis zur Haltetafel`:'Keine Haltestelle, Türen bleiben gesperrt','warn')}
      this.tueroffen();}
    if(k==='zu')this.schliessen();
    if(k==='klingel'){this.e('ton',{n:this.bahn?'klingel':'hupe'});for(const q of this.stoer)if(abs(q.u-this.uF)<90)q.geklingelt=q.geklingelt||this.t}
    if(k==='not'){if(this.not){this.not=0}else{this.not=1;this.lever=min(0,this.lever)}}
    if(k==='feder'){if(st||this.feder){this.feder=!this.feder;this.e('ton',{n:'luft'})}}
    if(k==='mag'&&this.bahn){if(this.mag)this.mag=0;else if(st)this.msg('Schienenbremse wirkt nur während der Fahrt','warn');else{this.mag=1;this.tempo=null;this.e('ton',{n:'magnet'});this.msg('Schienenbremse angelegt','warn')}}
    if(k==='tempo'&&this.bahn){if(this.tempo!=null){this.tempo=null;this.msg('Geschwindigkeit halten: aus')}else if(this.v*3.6<8)this.msg('Geschwindigkeit halten geht ab 8 km/h','warn');else{this.tempo=round(this.v*3.6)/3.6;this._tl=this.lever=0;this.msg(`Geschwindigkeit halten: ${round(this.tempo*3.6)} km/h`)}}
    if(k==='sand'){this.sand=3;this.e('ton',{n:'sand'})}
    if(k==='licht')this.licht=!this.licht;if(k==='innen')this.innen=!this.innen;if(k==='wisch')this.wisch=(this.wisch+1)%3;
    if(k==='blL'||k==='blR'||k==='warnb'){const n={blL:-1,blR:1,warnb:2}[k];this.bl=this.bl===n?0:n;this.blitz=0;this._blu=null}
    if(k==='gang'){if(st){this.gang=this.gang===1?-1:1;this.msg(this.gang>0?'Fahrtrichtung vorwärts':'Rückwärtsfahrt, höchstens 10 km/h')}else this.msg('Richtungswechsel nur im Stand','warn')}
    if(k==='ansage')this.ansage(true)}
  // Blinker: nach dem Abbiegen oder 60 m Fahrt geht er von selbst aus, abschaltbar am Bordrechner. Im Automatikbetrieb blinkt der Zug vor engen Bögen auf der Straße
  blinkerUp(){if(this.autopilot&&this.bahn&&this.bl!==2){const k=this.engerBogen(),b=k&&!this.Tu(this.uF)?k:0;if(b!==this.bl){this.bl=b;this.blitz=0;this._blu=null}return}
    if(!this.bl||this.bl===2||this.blHand)return;if(this._blu==null)this._blu=this.uF;if(this.engerBogen()===this.bl)this._blu=this.uF;if(this.uF-this._blu>60)this.bl=0}
  engerBogen(){for(let d=-this.F.L*.5;d<=32;d+=4){const k=this.Kr(this.uF+d);if(abs(k)>1/75&&!this.Tu(this.uF+d))return k>0?1:-1}return 0}
  tueroffen(){this.T.ziel=1;this.e('ton',{n:'tuerauf'});const h=this.halte[this.idx];this.lever=min(this.lever,0);if(h&&h.aus===null){const n=this.halte.length,last=this.idx===n-1||!!this.halte[this.idx+1]?.betr;h.aus=last?this.anBord:min(this.anBord,round(this.anBord*(.10+.22*this.r())*(/Hauptbahnhof|Jahnplatz/.test(h.name)?1.7:1)))}if(h&&!h.ang){h.ang=1;this.bedient=true;const d=this.zeit-h.an;if(this.idx>0){h.ist=this.zeit;const e=abs(this.uF-h.u);h.fehler=e;const q=clamp(100-max(0,e-.4)*22,0,100);this.pkt.halt.push(q);const p=clamp(100-max(0,d-60)*.45-max(0,-d-90)*.3,0,100);this.pkt.puenkt.push(p);h.pp=p;this.e('halt',{h,e,d});if(this.idx===n1(this))this.ende1=1}}}
  schliessen(){for(const T of[this.tR,this.tL])if(T.ziel){T.ziel=0;T.warnt=1.3;this.e('ton',{n:'tuerzu'})}}
  ansage(manuell){const h0=this.halte[this.idx];if(!h0)return;h0.gesagt=true;if(this.ang_===0)return;const k=max(0,min(this.halte.length-1,this.idx+(this.hk||0))),h=this.halte[k],letzte=k===this.halte.length-1&&this.endet!==false;this.e('ansage',{text:halteText(h.name,letzte,letzte&&this.o.sev,this.t1Noetig?.(h)),name:h.name})}
  abzug(n,art,text){this.pkt.sicher=max(0,this.pkt.sicher-n);this.log.push({zeit:this.zeit,text,n});this.msg(text,'fehler')}
  // ---- Schritt
  step(dt){if(this.fertig)return;this.t+=dt;this.zeit+=dt;if(this.autopilot)this.auto(dt);
    const zu=this.tR.auf<.02&&this.tL.auf<.02&&!this.tR.ziel&&!this.tL.ziel&&!(this.tR.tf>0)&&!(this.tL.tf>0);const v0=this.v,F=this.F,R=this.R;const g=9.81*this.Hang();
    // Türen
    {const h=this.halte[this.idx];this.trittN=!!(this.amHalt&&h&&h.st&&h.st.fb)}
    for(const T of[this.tR,this.tL]){/* Halt auf der Fahrbahn: erst Trittstufe aus, dann Türen auf, beim Schließen umgekehrt */const tn=this.trittN&&(T.ziel||T.auf>0);if(tn&&!(T.tf>=1)){if(!T.tf)this.e('ton',{n:'tritt'});T.tf=min(1,(T.tf||0)+dt/1.3)}else if(!tn&&T.tf>0&&!T.ziel&&T.auf===0){if(T.tf===1)this.e('ton',{n:'tritt'});T.tf=max(0,T.tf-dt/1.3)}
      if(T.ziel){if(!tn||T.tf>=1)T.auf=min(1,T.auf+dt/1.6)}else if(T.warnt>0)T.warnt-=dt;else if(T.auf>0){T.auf=max(0,T.auf-dt/1.9);if(T.auf===0)this.e('ton',{n:'tuerdicht'})}}
    // Beschleunigung
    const V=abs(this.v);let soll;const lim=F.vmax/3.6;const fr=this.zugkraft(V);
    if(this.bahn){if(this.not||this.zwang)soll=-2.7;else if(this.lever>0&&zu&&!this.feder)soll=this.lever*fr*(V>lim?0:1);else if(this.lever<0){soll=this.lever*this.bmax;/* kurz vor dem Stand lässt die Bremse nach, sonst ruckt der Zug beim Anhalten */if(V<.8&&this.lever>-.95&&this.kraft<-.4&&g>-.25)soll*=.55+.45*V/.8}else soll=0;/* Geschwindigkeit halten: endet bei Hebelbewegung, Gefahrbremsung, Zwangsbremsung oder Schienenbremse */if(this.tempo!=null){if(abs(this.lever-this._tl)>.03||this.not||this.zwang||this.mag||this.feder||!zu||this.autopilot)this.tempo=null;else soll=clamp((this.tempo-V)*1.1+this.widerstand(V)+g*this.gang,-.8,fr)}
      if(this.mag){if(V<.15){this.mag=0;this.e('ton',{n:'magnetab'})}else soll=min(soll,0)-1.15}if(this.lever>0&&!zu&&V<.2&&!this._tz){this._tz=1;this.msg('Fahrsperre: erst Türen schließen (T)','warn')}if(this.lever<=0)this._tz=0;}
    else{if(this.not||this.zwang)soll=-5.5;else{soll=(zu&&!this.feder?this.gas*fr*(V>lim?0:1):0)-(this.brems>0?.4+3.8*this.brems**1.5:0)-(this.gas<.02&&V>.5?.22:0)}if(this.gas>.1&&!zu&&V<.2&&!this._tz){this._tz=1;this.msg('Haltestellenbremse aktiv: erst Türen schließen (T)','warn')}if(this.gas<.05)this._tz=0}
    // Haftwert
    const gr=(this.bahn?1.5:4.6)*this.mu*(this.sand>0?1.35:1)+(this.bahn&&this.not?1.4:0)+(this.mag?1.2:0);this.schleu=0;if(abs(soll)>gr&&V>.3){this.schleu=1;soll=sign(soll)*gr*(this.bahn?.8:.9)}if(this.sand>0)this.sand-=dt;
    const jr=(this.not||this.zwang)?12:this.bahn?1.3:3.2;this.kraft+=clamp(soll-this.kraft,-jr*dt,jr*dt);if(abs(soll)<.01&&V<.05)this.kraft=0;
    const wid=V>.02?this.widerstand(V):0;let brk=this.kraft<0,v;
    const dirg=this.gang;let acc;if(brk||V<.02&&this.kraft<=0){acc=this.kraft*sign(this.v||dirg)-wid*sign(this.v)-g;const nv=this.v+acc*dt;v=(sign(nv)!==sign(this.v)||V<.03)?0:nv;if(this.kraft>-.05&&!this.feder&&V<.02&&this.bahn)v=0}
    else{acc=this.kraft*dirg-wid*sign(this.v)-g;v=this.v+acc*dt;if(dirg>0&&this.v>=0&&v<0)v=0;if(dirg<0){v=max(v,-10/3.6);if(this.v<=0&&v>0)v=0}}
    if(this.feder){v=abs(v)<.5?0:v-sign(v)*2*dt}if(v===0&&this.zwang&&this.v===0){this.zwang.t-=dt;if(this.zwang.t<0){this.zwang=null;this.not=0;this.lever=0;this.msg('Zwangsbremsung quittiert, Weiterfahrt möglich')}}
    this.v=v;this.a=lerp(this.a,(v-v0)/dt,min(1,dt*6));this.km+=abs(v)*dt;
    if(this.bahn)this.uF+=v*dt;else this.busBewegung(dt);
    this.uF=clamp(this.uF,this.G&&this.G.hof?this.G.ua+F.L:F.L*.3,this.uE-1);
    this.komfort(dt);this.signale(dt);this.haltLogik(dt,zu);this.fahrgaeste(dt);this.verkehr(dt);this.ueberwachung(dt);this.blitz+=dt;this.blinkerUp();
  }
  busBewegung(dt){const F=this.F,R=this.R;const V=abs(this.v);const ma=min(.80,atan2(F.wb*4.2,max(4,this.v*this.v)));const z=clamp(this.steer,-1,1)*ma;const rate=(this.autopilot?1.6:.95)*(V>12?.7:1);this.lw=(this.lw||0);this.lw+=clamp(z-this.lw,-rate*dt,rate*dt);const l0=this.latH;const om=this.v/F.wb*tan(this.lw);this.h+=om*dt;this.x+=sin(this.h)*this.v*dt;this.z-=cos(this.h)*this.v*dt;this.ay=this.v*om;
    if(F.gelenk){// Nachläufer
      const hx=this.x-sin(this.h)*1.9,hz=this.z+cos(this.h)*1.9;const d=atan2(sin(this.h-this.h2),cos(this.h-this.h2));this.h2+=this.v/4.9*sin(d)*dt;this.h2=this.h-clamp(atan2(sin(this.h-this.h2),cos(this.h-this.h2)),-.85,.85)}else this.h2=this.h;
    this.pos();const rw=R.rw[this.i0];const inKr=this.imKreuz(R.X[this.i0],R.Z[this.i0]);const rand=rw-1.1;const o=this.lat;this.rand=0;if(!inKr){const g=abs(o)-rand;if(g>0){this.rand=1;if(V>1){this.v*=1-min(.9,dt*(g>.6?1.3:.3));if(!this._bord){this._bord=1;this.e('ton',{n:'bord'});this.pkt.sicher=max(0,this.pkt.sicher-2);this.msg('LX'.includes(R.typ[this.i0])?'Fahrbahnrand berührt':'Bordstein berührt','warn')}}
          if(g>2.3){const k=(g-2.3)*sign(o)*this.dir;const h=R.H[this.i0];this.x-=cos(h)*k;this.z-=sin(h)*k;if(V>2){this.v=0;this.abzug(10,'unfall','Von der Fahrbahn abgekommen')}this.pos()}}else if(g<-.3)this._bord=0}}
  imKreuz(x,z){for(const k of this.R.kreuz){if(abs(k.x-x)<26&&abs(k.z-z)<26&&hypot(k.x-x,k.z-z)<(k.ecke?22:k.w+1))return k}return null}
  strafe(k,cd,f){const n='_c'+k;if((this[n]||-99)+cd>this.t)return;this[n]=this.t;f()}
  komfort(dt){if(this.anBord<1&&this.idx>0)return;const al=abs(this.bahn?this.v*this.v*this.Kr(this.uF-8):this.ay||0),a=abs(this.a);if(this.not||this.zwang){if(a>1.8)this.strafe('n',8,()=>{this.pkt.komfort=max(0,this.pkt.komfort-8)});return}
    if(a>(this.bahn?1.5:2.3))this.strafe('l',4,()=>{this.pkt.komfort=max(0,this.pkt.komfort-3);this.msg(this.a<0?'Ruckartig gebremst':'Ruckartig angefahren','warn')});if(al>(this.bahn?1.6:2.6))this.strafe('q',5,()=>{this.pkt.komfort=max(0,this.pkt.komfort-4);this.msg('Zu schnell durch die Kurve','warn')})}
  ueberwachung(dt){const kmh=abs(this.v)*3.6,l=this.limit();if(kmh>l+4){this.rel+=dt;const tun=this.bahn&&this.Tu(this.uF);if(tun&&kmh>l+12&&!this.zwang){this.zwang={t:4};this.abzug(10,'tempo','Geschwindigkeitsüberwachung: Zwangsbremsung')}else if(this.rel>2.5){this.strafe('v',12,()=>this.abzug(kmh>l+15?6:3,'tempo',`Zu schnell: ${round(kmh)} statt ${l} km/h`))}}else this.rel=0;
    if(this.bahn&&this.o.totmann!==false&&!this.autopilot){if(abs(this.v)>1){this.wach+=dt;this.warn=this.wach>28?1:0;if(this.wach>28&&!this._w){this._w=1;this.e('ton',{n:'totmann'})}if(this.wach<28)this._w=0;if(this.wach>32.5&&!this.zwang){this.zwang={t:3};this.wach=0;this.warn=0;this.abzug(6,'totmann','Totmanneinrichtung: Zwangsbremsung')}}else{this.wach=0;this.warn=0}}
    this.wach2=0}
  signale(dt){const near=this.uF;for(const q of this.sig){if(q.u<near-120||q.u>near+520)continue;const d=q.u-near;
      if(q.art==='ampel'){q.t-=dt;if(q.bue){if(d<260&&d>-this.F.L-10){if(q.ph==='rot'&&!q.req){q.req=1;q.t=5}if(q.req&&q.t<0&&q.ph==='rot')q.ph='gruen'}else if(d<-this.F.L-10){q.ph='rot';q.req=0}continue}
        const pr=this.bahn?(d<230&&d>0):(d<110&&d>0);if(q.ph==='rot'&&pr&&q.t>(this.bahn?5:9)&&this.v>1)q.t=this.bahn?5+this.r()*3:9;if(q.ph==='gruen'&&d>0&&q.t<.6&&(d<this.v*this.v/(this.bahn?1.25:3)+this.v*1.8||this.bahn&&d<25&&this.v>.05)&&d>this.v*2.5*(this.bahn?0:1))q.t=.6;
        if(q.t<0){if(q.ph==='gruen'){q.ph='gelb';q.t=3}else if(q.ph==='gelb'){q.ph='rot';q.t=this.bahn?16+this.r()*8:18+this.r()*9}else{q.ph='gruen';q.t=20+this.r()*14}}}
      else if(!this.G0){ // Tunnelsignal
        if(!q.seen&&d<330&&d>0){q.seen=1;const p=q.U>=0?.32:.25;if(this.r()<p){q.ph='rot';q.t=q.U>=0?1e9:9+this.r()*14}else q.ph='gruen'}if(q.ph==='rot'&&!q.vorbei){if(q.t>1e8){if(this.amHalt&&this.zeit>this.halte[this.idx].ab-6)q.t=4+this.r()*13;else if(!this.amHalt&&d<60&&abs(this.v)<.2)q.t=6}q.t-=dt;if(q.t<0){q.ph='gruen';this.e('ton',{n:'relais'})}}}
      if(!q.vorbei&&this.uF>q.u+.6){q.vorbei=true;if(q.ph==='rot'&&this.v>.2){if(q.art==='block'){this.zwang={t:5};this.abzug(20,'signal','Haltsignal überfahren: Zwangsbremsung')}else this.abzug(15,'signal',q.bue?'Bahnübergang nicht gesichert':'Rotes Signal überfahren')}if(q.art==='block'){q.ph='rot';q.t=1e9}}}}
  vorSignal(){for(const q of this.sig)if(!q.vorbei&&q.u>this.uF-1)return q;return null}
  haltLogik(dt,zu){const H=this.halte,h=H[this.idx];if(!h)return;const d=h.u-this.uF,last=this.idx===H.length-1;const tol=this.bahn?h.tol||2:7;
    if(!this.amHalt){if(!h.gesagt&&d<(this.bahn?330:260)&&d<(h.m||999)*.8){if(this.ansAus)h.gesagt=true;else this.ansage();this.entscheid(h)}
      const seit=this.bahn||(this.haltOff(this.i0)-this.lat<1.25);if(abs(d)<tol&&abs(this.v)<.05){if(seit){this.amHalt=true;this.bedient=false;this.e('steht',{h,d})}else this.strafe('rand',7,()=>this.msg('Näher an den Bordstein heranfahren','warn'))}
      if(d<-tol&&!h.ohne&&!h.zw){h.zw=1;if(!this.autopilot)this.msg('Zu weit gefahren: mit R zurücksetzen oder weiterfahren','warn')}if(d<-(this.bahn?tol+14:20)){if(h.ohne){this.e('durch',{h})}else{this.pkt.halt.push(0);this.pkt.puenkt.push(40);this.abzug(8,'halt',`${h.name} nicht bedient`)}h.aus??=0;if(last)this.beenden();else{this.idx++;this.wunsch=false}}}
    else{if(this.uF>h.u+(this.bahn?1.5:3)+max(0,-d)*0&&zu&&this.v>.4&&(this.uF-this._ab0)>1.5){this.abfahrt(h)}if(abs(this.v)<.05)this._ab0=this.uF;
      if(last&&h.ang&&!this.wendeT&&h.aus<=0&&this.t>(this._le||(this._le=this.t))+3)this.beenden()}}
  abfahrt(h){this.amHalt=false;if(!h.ang&&this.idx>0){this.pkt.halt.push(0);this.abzug(8,'halt',`${h.name} ohne Türöffnung verlassen`)}const fr=h.ab-this.zeit;if(fr>30)this.abzug(5,'frueh',`${Math.ceil(fr/60)} min zu früh abgefahren`);if(h.warten>2&&this.anBord<this.F.cap-4&&h.ang)this.abzug(3,'steh','Fahrgäste stehen gelassen');h.abIst=this.zeit;if(this.idx<this.halte.length-1){this.idx++;this.wunsch=false}this.t1=0;this.e('ab',{h})}
  entscheid(h){const last=this.idx===this.halte.length-1;if(this.bahn||last){h.ohne=false;return}h.aus=min(this.anBord,round(this.anBord*(.05+.25*this.r())));if(h.warten===0&&h.aus===0){h.ohne=true}else if(h.aus>0){this.wunsch=true;this.e('ton',{n:'wunsch'})}}
  fahrgaeste(dt){const h=this.halte[this.idx];if(!this.amHalt||!h||this.T.auf<.75)return;if(h.aus===null)h.aus=0;const rate=(this.TA?this.offeneTueren*.95:this.F.tueren*.62)*dt;this._pq=(this._pq||0)+rate;while(this._pq>=1){this._pq--;if(h.aus>0){h.aus--;this.anBord--;this.bef++;this.e('aus')}else if(h.warten>0&&this.anBord<this.F.cap){h.warten--;this.anBord++;this.e('ein')}}}
  // ---- übriger Verkehr
  verkehr(dt){const R=this.R,A=this.autos,me=this.uF,KO=R.l1?korridor(R):null;if(this.o.ersatz)this.sev(dt,A,KO);const h=(this.zeit/3600)%24;const tf=h<5?.18:h<6.5?.5:h<9?1:h<15?.75:h<18.5?1:h<21?.6:.35;
    if(!this._vt||this.t-this._vt>.5){this._vt=this.t;const kopf=!this._vi;this._vi=1;for(const dir of[1,-1]){for(let k=0;k<(kopf?34:1);k++){const u=kopf?me-150+this.r()*640:(this.r()<(dir>0?.25:.0)&&dir>0&&this.v>4?me-170:me+470+this.r()*90);const i=R.ix(this.S(u)),t=R.typ[i];if(u<20||u>this.uE-20)continue;if(R.spur(i,this.dir*dir)==null||KO&&!KO.in(this.S(u),this.dir*dir))continue;const e=R.env[i];const dn=(e==='c'?46:e==='m'?52:e==='w'?95:t==='X'?48:e==='g'?70:120)/tf/max(.05,this.o.verkehr??1);if((this.o.verkehr??1)<.05)continue;const n=A.filter(q=>q.dir===dir&&abs(q.u-u)<dn*.5).length+(this.eins?this.eins.zuege.filter(z=>z.dir===dir&&abs(z.u-u)<40).length:0);if(n||(!kopf&&this.r()<.3))continue;if(!this.bahn&&dir>0&&abs(u-me)<40)continue;if(!this.bahn&&dir>0&&u<me&&u>me-60)continue;
            const T=this.r();A.push({u,dir,v:9*this.r()+3,f:.88+this.r()*.2,typ:T<.50?0:T<.80?1:T<.90?2:T<.94?8:T<.975?7:9,L:T<.50?4.2:T<.80?4.75:T<.90?5.4:T<.94?7.2:T<.975?12.1:18.1,col:floor(this.r()*9),id:this._id=(this._id||0)+1,lat:0,sp:this.r()<.45?1:0})}}}
    // Halt auf der Fahrbahn: Autos warten hinter der Bahn, solange ein- und ausgestiegen wird
    const FB=[];if(this.bahn&&R.stops.some(s=>s.fb)){const h=this.halte[this.idx];if(h&&h.st&&h.st.fb&&(this.amHalt||h.u-this.uF<26&&h.u>this.uF-3&&this.v<7))FB.push({dir:1,u:this.uF-this.F.L});for(const k of this.ki||[]){if(k.G||!(k.halt||k.v<5&&k.tuer>.02))continue;const st=R.stops.find(s=>s.fb&&k.u>s.p[k.d].a-9&&k.u<s.p[k.d].e+6);if(st&&(k.tuer>.02||k.halt))FB.push({dir:k.d===this.dir?1:-1,u:this.U(R.gl[k.d].S(max(1,k.u-(k.L||54))))})}}
    for(const z of R.zi||[]){let an=0;const p=z.st.p[z.d];if(z.d===this.dir&&this.bahn){const h=this.halte[this.idx];if(h&&h.st===z.st&&this.uF>z.u0-75&&this.G===this.G0)an=1}
      for(const k of this.ki||[])if(!an&&!k.G&&k.d===z.d&&k.u>z.u0-65&&k.u<p.e+8&&(k.halt||k.tuer>.02||k.u<p.e-9))an=1;z.t+=dt;if(z.ph==='gruen'){if(an&&z.t>4){z.ph='gelb';z.t=0}}else if(z.ph==='gelb'){if(z.t>3){z.ph='rot';z.t=0}}else if(z.ph==='rot'){if(an)z.t=0;else if(z.t>1.5){z.ph='rotgelb';z.t=0}}else if(z.t>1){z.ph='gruen';z.t=0}
      z.v=this.U(R.gl[z.d].S(max(1,z.u0)));z.dc=z.d===this.dir?1:-1}
    for(const q of A){const dirc=q.dir;if(KO&&this.biege(q,dt,KO))continue;let gap=200,vl=20;for(const o of A){if(o===q||o.dir!==dirc||o.bog&&o.bog.aus&&o.p>9)continue;const d=(o.u-q.u)*dirc-(o.L+q.L)/2;if(d>-1&&d<gap){gap=d;vl=o.v}}if(this.eins){const g=this.eins.hinter(q);if(g&&g[0]<gap)[gap,vl]=g}
      if(!this.bahn&&dirc>0){const im=R.lane[this.i0]-this.lat>-1.6||abs(this.kurs)>.12;const steht=this.lat>R.lane[this.i0]+1.6&&this.amHalt&&this.bl!==-1;const d=(this.uF-this.F.L)-(q.u+q.L/2);if(d>-1.6&&d<gap&&!steht){gap=max(0,d);vl=max(0,this.v)}}
      if(!this.bahn&&dirc<0)for(const c of this.ecken){const d=q.u-q.L/2-c-17;if(d>-3&&d<gap&&me>c-34&&me<c+24+this.F.L){gap=max(0,d);vl=0}}
      if(!this.bahn&&dirc<0&&this.lat<.2){const d=(q.u-q.L/2)-this.uF;if(d>-3&&d<gap){gap=max(0,d);vl=0}}
      for(const h of FB)if(h.dir===dirc){const d=(h.u-q.u)*dirc-q.L/2-1.6;if(d>-1.4&&d<gap){gap=max(0,d);vl=0}}
      for(const z of R.zi||[])if(z.dc===dirc&&(z.ph==='rot'||z.ph==='gelb')){const d=(z.v-q.u)*dirc-q.L/2-.6;if(d>-1.2&&d<gap&&(z.ph==='rot'&&d>q.v*q.v/12-.5||d>q.v*1.4)){gap=max(0,d);vl=0}}
      if(this.fuss){const i=R.ix(this.S(q.u)),sw=R.spur(i,this.dir*q.dir);if(sw!=null&&abs(this.fuss.q-sw)<1.9){const d=(this.fuss.u-q.u)*dirc-q.L/2-1.2;if(d>-1&&d<gap){gap=max(0,d);vl=0}}}
      for(const s of this.sig){if(s.art!=='ampel'||s.bue)continue;const line=dirc>0?s.u:2*s.uk-s.u;const d=(line-q.u)*dirc-q.L/2;const rot=s.anl?s.anl.quer==='gruen'||s.anl.quer==='rotgelb':this.bahn?s.ph==='rot':s.ph!=='gruen';if(d>-1.5&&d<gap&&rot&&(d>q.v*1.2||q.v<3)){gap=d;vl=0}}
      if(q.sev){const h=q.sev.H[q.i];if(q.hl){q.v=0;q.a=0;q.th+=dt;q.rl=min(1.3,(q.rl||0)+dt*.5);if(q.th>(q.i?13:16)&&this.zeit>=h.ab+(q.i?0:q.sev.v)&&q.i<q.sev.H.length-1||q.th>26&&q.i===q.sev.H.length-1){if(q.i<q.sev.H.length-1)q.sev.v=max(0,this.zeit-h.ab);q.hl=0;q.i++;q.gast=0}continue}if(h){const d=(this.U(h.s)-q.u)*dirc;if(d<.8&&q.v<.5){q.hl=1;q.th=0;q.v=0;continue}if(d>-3&&d<gap){gap=max(0,d)+1.6;vl=0}}}
      const i=R.ix(this.S(q.u));const lm=(this.bahn?50:R.lim[i])*q.f/3.6,rad=1/max(1e-5,abs(this.Kr(q.u)));let v0=max(3,min(lm,sqrt(2.6*rad)));const pl=this.eins?this.eins.platz(q):null;{const ii=R.ix(this.S(q.u)),sw=R.spur(ii,this.dir*q.dir),zr=q.sev&&q.sev.H[q.i]&&abs(this.U(q.sev.H[q.i].s)-q.u)<26?1.3:pl!==null&&sw!=null?clamp(R.rw[ii]-abs(sw)-1.0,.5,1.6):0,m=(.12+min(1,q.v/2)*.95)*dt;q.rl=(q.rl||0)+clamp(zr-(q.rl||0),-m,m)}if(pl!==null)v0=min(v0,pl);if(this.eins)for(const l of this.eins.lagen)if(l.art==='unfall'&&abs(q.u-l.u)<46)v0=min(v0,4.2);const ds=2.2+max(0,q.v*1.25+q.v*(q.v-vl)/(2*sqrt(1.6*2)));let a=1.6*(1-(q.v/v0)**4-(ds/max(.3,gap))**2);a=clamp(a,-6,1.6);q.a=a;q.v=max(0,q.v+a*dt);q.u+=q.v*dt*dirc}
    if(this.o.ersatz)for(const q of A)if(q.sev)q.s=this.S(q.u);
    this.autos=A.filter(q=>q.u>me-(q.sev?460:230)&&q.u<me+640&&q.u>5&&q.u<this.uE-5&&R.spur(R.ix(this.S(q.u)),this.dir*q.dir)!=null&&!q.weg);
    // Zusammenstoß
    if(!this.bahn)for(const q of this.autos){const off=q.dir>0?R.lane[R.ix(this.S(q.u))]:-R.lane[R.ix(this.S(q.u))];if(abs(off-this.lat)<(q.dir>0?2.1:1.25)){const d=q.u-q.L/2-this.uF;if(d<0&&d>-q.L-1.5&&(this.v-q.v*q.dir)>.4){this.v=0;this.kraft=0;q.v+=2;q.u+=1.2;this.strafe('x',6,()=>{this.e('ton',{n:'unfall'});this.abzug(20,'unfall','Zusammenstoß mit einem Auto')})}}}
    // Querverkehr
    for(const s of this.sig){if(s.art!=='ampel')continue;const d=s.uk-me;if(d<-90||d>330){this.quer.delete(s.k);continue}const K=R.kreuz[s.k];if(K.weg&&!K.pf||K.ecke||(K.l1&&(K.lr<26||K.ll<26)))continue;const Lm=m=>K.l1?(m>0?[K.ll,K.lr]:[K.lr,K.ll]):[108,112];let Q=this.quer.get(s.k);if(!Q){Q=[];const n=s.bue?2:floor(1+this.r()*4*tf);for(let k=0;k<n;k++){const m=k%2?1:-1;Q.push({p:-Lm(m)[0]*(.3+.7*this.r()),m,v:8,typ:floor(this.r()*2.4),col:floor(this.r()*9),L:4.6})}this.quer.set(s.k,Q)}
      const rw=(R.rw[R.ix(K.s)]||6)+(s.bue?4:5),frei=this.eins&&this.eins.sperrtKreuz(s.uk)?false:s.anl?s.anl.quer==='gruen'||s.anl.quer==='aus':s.ph==='rot'&&!(s.bue&&s.req&&s.t<3);for(const q of Q){let gap=200,vl=9;for(const o of Q)if(o!==q&&o.m===q.m){const d=o.p-q.p-4.8;if(d>-1&&d<gap){gap=d;vl=o.v}}const d=-rw-q.p-2.4;if(d>-1&&!frei&&d<gap){gap=d;vl=0}if(this.nv&&K.l1&&gap>.5){const o=this.nv.querOrt(K,q);if(this.nv.blockiert(o.x,o.z,o.h,q.L)){gap=.5;vl=0}}const ds=2+max(0,q.v*1.2+q.v*(q.v-vl)/3.6);q.v=max(0,q.v+clamp(1.7*(1-(q.v/10)**4-(ds/max(.3,gap))**2),-7,1.7)*dt);q.p+=q.v*dt;if(q.p>Lm(q.m)[1]){if(this.nv&&K.l1){const o=this.nv.querOrt(K,q);this.nv.nimm({typ:q.typ,col:q.col,L:q.L},o.x,o.z,o.h,q.v)}q.p=-Lm(q.m)[0]-this.r()*60;q.typ=floor(this.r()*2.4);q.col=floor(this.r()*9)}
      }if(s.anl&&s.anl.quer!=='gruen')s.anl.stau=max(s.anl.stau,Q.filter(q=>q.v<.3&&q.p<0).length)}
    if(this.nv){this.nv.soll=round((this.o.verkehr??1)*(this.nv.zahl||22)*max(.3,tf));this.nv.step(dt,this)}
    // Hindernisse im Gleis
    if(this.bahn){if(!this._ht||this.t-this._ht>1){this._ht=this.t;const u=me+300,i=R.ix(this.S(u));if(R.typ[i]==='S'&&!R.rasen?.[i]&&R.stopD[i]>75&&R.spur(i,1)!=null&&this.stoer.length===0&&this.v>4&&this.r()<.028&&!this.sig.some(s=>abs(s.uk-u)<30))this.stoer.push({u,typ:floor(this.r()*2.9),col:floor(this.r()*9),lat:this.R.tz[i]-1.0,seit:this.t,L:4.7,v:0})}
      for(const q of this.stoer){const d=q.u-q.L/2-this.uF;if((q.geklingelt&&this.t-q.geklingelt>1.4)||(d<45&&this.t-q.seit>75))q.los=1;if(q.los){const i=R.ix(this.S(q.u));q.lat=min(R.lane[i],q.lat+dt*.8);q.v=min(9,q.v+1.6*dt);q.u+=q.v*dt}if(d<0&&d>-3&&this.v>q.v+.3&&q.lat<R.tz[R.ix(this.S(q.u))]+.55){this.v=0;this.kraft=0;q.los=1;q.v=4;q.u+=2;this.strafe('x',6,()=>{this.e('ton',{n:'unfall'});this.abzug(25,'unfall','Zusammenstoß mit einem Auto im Gleis')})}}
      this.stoer=this.stoer.filter(q=>q.u>me-120&&q.u<me+520&&q.lat<R.lane[R.ix(this.S(q.u))]-.02||(q.u>me-120&&q.u<me+520&&!(this.autos.push({u:q.u,dir:1,v:q.v,f:1,typ:q.typ,L:q.L,col:q.col,id:this._id=(this._id||0)+1}))))}
  }
  // Einbiegen und Abbiegen an den Enden des Straßenkorridors. true: das Fahrzeug folgt gerade einem Bogen
  // zufällige Ausfahrt für jedes Auto auf der Hauptstraße
  ausfahrt(A,s,c,KO){const L=this.R.kreuz.filter(k=>(this.nv?this.nv.N.tor(k,c):KO.re(k,c))&&(k.s-s)*c>45&&(A.aus.s-k.s)*c>=0);if(!L.length)return KO.re(A.aus,c)?A.aus:null;if(!this.nv||this.nv.N.tor(A.aus,c))L.push(A.aus);return L[floor(this.r()*L.length)]}
  biege(q,dt,KO){const R=this.R,c=this.dir*q.dir;if(q.bog){const b=q.bog,v=min(6,q.v+1.3*dt);let frei=true;if(!b.aus&&b.L-q.p<16)for(const o of this.autos)if(o!==q&&!o.bog&&o.dir===q.dir&&abs(o.u-q.u)<(o.L+q.L)/2+7)frei=false;if(b.aus&&this.nv){const e=b.at(q.p);if(this.nv.blockiert(e.x,e.z,e.h,q.L))frei=false}q.v=frei?v:max(0,q.v-3.5*dt);q.a=frei?0:-1;q.p+=q.v*dt;if(q.p>=b.L){if(b.aus){q.weg=1;if(!q.sev&&this.nv){const e=b.at(b.L);this.nv.nimm(q,e.x,e.z,e.h,q.v)}if(q.sev){q.sev.q=null;q.sev.fertig=q.i>=q.sev.H.length}}else q.bog=null}return true}
    if(q.kx===undefined){const s=this.S(q.u),A=KO.in(s,c),E=q.sev&&q.sev.sAus?q.sev.sAus:q.sev?A?.aus:A&&this.ausfahrt(A,s,c,KO);q.kx=E||null;q.ux=E?this.U(E.s-c*(E.w+3)):null}
    if(q.kx&&(q.ux-q.u)*q.dir<.4){const Q=this.quer.get(R.kreuz.indexOf(q.kx)),rw=R.rw[R.ix(q.kx.s)];if(Q&&Q.some(o=>o.m===c&&o.p>-8&&o.p<rw+14)){q.v=max(0,q.v-4*dt);return true}q.bog=bogen(R,q.kx,c,true,q.sev?undefined:this.nv?.N.tor(q.kx,c));q.bog.aus=true;q.p=0;return true}
    if(q.kx){const d=(q.ux-q.u)*q.dir;if(d<40)q.v=min(q.v,Math.sqrt(36+2.6*max(0,d)))}return false}
  // Ersatzbusse in der Nähe werden zu Fahrzeugen im Straßenverkehr
  sev(dt,A,KO){if(this._sv&&this.t-this._sv<.5)return;const erst=!this._sv;this._sv=this.t;const E=this.o.ersatz;if(this.o.fahrt&&!this.o.fahrt.wAnf)this.o.fahrt.v=max(0,this.delay||0);for(const f of E.F)if(f.q&&!A.includes(f.q)){f.fertig=f.q.i>=f.H.length;f.q=null}for(const l of E.aktiv(this.zeit)){const f=l.f,c=f.c;if(f.q)continue;const dir=c*this.dir;
      const H=f.H.map((h,i)=>i).filter(i=>KO.in(f.H[i].s,c));if(!H.length)continue;if(f.sEin===undefined){f.sEin=KO.K(f.H[H[0]].s,c,1);f.sAus=KO.K(f.H[H[H.length-1]].s,c,0)}
      const K=f.sEin,s=l.s,ok=u=>!A.some(q=>q.dir===dir&&abs(q.u-u)<(q.L+12)/2+4);const neu=(u,i,x)=>{const q={u,dir,v:0,f:.95,typ:7,L:12.1,col:0,id:this._id=(this._id||0)+1,lat:0,sp:0,rl:0,sev:f,i,s,p:0,a:0,...x};A.push(q);f.q=q;return q};
      const vorH=K&&l.i<=H[0]&&(l.halt||(s-K.s)*c<60);if(vorH&&K){const u=this.U(K.s+c*(K.w+3));if(abs(u-this.uF)>560||u<30||u>this.uE-30)continue;if(this.zeit<f.H[H[0]].ab+f.v-70)continue;const Q=this.quer.get(this.R.kreuz.indexOf(K));if(Q&&Q.some(o=>o.m===-c&&o.p<0&&o.p>-70)||A.some(q=>q.dir===dir&&abs(q.u-u)<20)){f.v+=.5;continue}const b=bogen(this.R,K,c,false);if(erst&&l.halt){const uh=this.U(f.H[H[0]].s);if(ok(uh)){neu(uh,H[0],{hl:1,th:0});continue}}neu(u,H[0],{bog:b,v:5});continue}
      const u=this.U(s);if(!KO.in(s,c)||f.sAus&&(f.sAus.s-s)*c<8||u<30||u>this.uE-30||l.i>H[H.length-1])continue;const d=abs(u-this.uF);if(d<640&&u>this.uF-440&&(erst||d>400||u<this.uF-150)&&ok(u))neu(u,l.i,l.halt?{hl:1,th:8}:{v:6})}}
  // ---- Vorführbetrieb (fährt selbst)
  auto(dt){const h=this.halte[this.idx],F=this.F,R=this.R;if(!h)return;this.wach=0;if(this.zwang)return;this.not=0;
    if(this.amHalt){this.lever=-.5;this.gas=0;this.brems=.4;if(abs(this.v)<.05){if(!h.ang||(!this.T.ziel&&this.T.auf===0&&!h._zu)){if(this.idx===0&&h._zu!==1&&this.T.ziel){}else if(!this.T.ziel)this.tueroffen()}
        const fertig=!this.fgWarte&&!(this.eins&&this.eins.arbeitet)&&(h.aus||0)<=0&&(h.warten<=0||this.anBord>=F.cap);if(this.T.ziel&&this.T.auf>=1&&fertig&&this.zeit>=h.ab-3&&this.idx<this.halte.length-1){h._zu=1;this.schliessen()}
        if(!this.T.ziel&&this.T.auf===0&&!(this.T.tf>0)&&h._zu){if(!this.bahn){this.bl=-1;this._bz=this.uF;if(R.lane[this.i0]+1<this.lat&&this.autos.some(q=>q.dir>0&&q.u>this.uF-F.L-1&&q.u<this.uF+5))return}this.feder=false}else return;}}
    if(!this.bahn&&!this.amHalt){if(this.bl===-1&&this.uF-this._bz>22)this.bl=0;if(h&&!h.ohne&&h.u-this.uF<70)this.bl=1;}else if(!this.bahn&&this.amHalt&&this.T.ziel)this.bl=0;
    if(h&&!this.amHalt&&this.v<.05&&h.u-this.uF<-.3&&!h.ohne&&this.t-(this._ueb||0)>20){this._ueb=this.t;h.ohne=true}
    const B=this.bahn?.85:1.15;let vz=99;const hs=h._zu?this.halte[this.idx+1]:h;const vis=max(60,this.v*this.v/(2*B)+45);for(let d=0;d<vis;d+=4){const l=(this.bahn&&d===0?this.limit():this.grenze(this.uF+d))/3.6-.6;vz=min(vz,sqrt(l*l+2*B*max(0,d-3)))}
    const halt=(d,e=.15)=>{d-=this.bahn?min(1.6,this.v*.42):.0;vz=min(vz,d<=e?0:sqrt(2*B*.8*max(0,d-e)))};if(hs&&!hs.ohne)halt(hs.u-this.uF);if(this.torD!=null&&this.torD<40)halt(this.torD-2.5);if(this.eins&&this.eins.halt!==null)halt(this.eins.halt-this.uF-2);for(const q of this.sig){if(q.vorbei||q.okd)continue;const d=q.u-this.uF-1.5;if(d>-1&&d<290&&q.ph!=='gruen'&&!(q.ph==='gelb'&&d<this.v*1.5))halt(d,.6)}
    if(this.bahn){for(const q of this.stoer){const d=q.u-q.L/2-this.uF-4;if(d>0&&d<200&&q.lat<R.tz[R.ix(this.S(q.u))]+.6){halt(d);if(d<70&&!q.geklingelt)this.taste('klingel')}}}
    else for(const q of this.autos)if(q.dir>0&&abs(R.lane[R.ix(this.S(q.u))]-this.lat)<2.2){const d=q.u-q.L/2-this.uF-3;if(d>-3&&d<120)vz=min(vz,sqrt(max(0,q.v*q.v+2*B*d)))}
    const e=vz-this.v;if(this.bahn){const z=clamp(e*.9,-1,1);this.lever=vz===0?-.8:z;if(this.v<.3&&vz>.3)this.lever=max(.35,z);if(this.lever>0)this.feder=false}
    else{if(e>0){this.gas=clamp(e*.6+(this.v<.5?.3:.1),0,1);this.brems=0}else{this.gas=0;this.brems=vz===0?.5:clamp(-e*.5-.05,0,1)}this.lenkAuto(hs)}}
  lenkAuto(hs){const R=this.R,F=this.F,V=max(0,this.v);const uH=this.U(this.iH*DS);const ld=clamp(5.5+V*.75,6,22);const ut=uH+ld,i=R.ix(this.S(ut));const kk=R.K[this.iH]*this.dir;let off=R.lane[i]+(kk>.02?min(.75,kk*16):0);const zu=q=>{if(!q)return;const d=q.u-F.ax-ut;const k=smooth((d+0<0?1:1-(d-3)/26))*smooth(1-(ut-q.u-1)/14);off=lerp(off,this.haltOff(R.ix(this.S(q.u))),clamp(k,0,1))};if(!(hs&&hs.ohne))zu(hs);const pr=this.halte[this.idx-1];if(!this.amHalt)zu(pr);else zu(this.halte[this.idx]);
    const p=R.at(this.S(ut),this.dir*off);const dx=p.x-this.x,dz=p.z-this.z;const al=atan2(sin(atan2(dx,-dz)-this.h),cos(atan2(dx,-dz)-this.h));const D=hypot(dx,dz);const de=atan2(2*F.wb*sin(al),D);const ma=min(.80,atan2(F.wb*4.2,max(4,V*V)));const qf=this.uF>0&&V>4?(R.lane[this.i0]-this.lat):0;const nh=[pr,hs].some(q=>q&&!q.ohne&&abs(q.u-this.uF)<60);this.steer=clamp(de/ma,-1,1);return this.steer}
  beenden(){if(this.fertig)return;const m=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;const p={puenkt:m(this.pkt.puenkt),halt:m(this.pkt.halt),komfort:this.pkt.komfort,sicher:this.pkt.sicher};const ges=p.puenkt*.25+p.halt*.2+p.komfort*.2+p.sicher*.35;this.fertig={...p,ges,note:ges>=92?1:ges>=80?2:ges>=66?3:ges>=50?4:ges>=30?5:6,km:this.km/1000,dauer:this.t,bef:this.bef,log:this.log,halte:this.halte.map(h=>({name:h.name,plan:h.an,ist:h.ist,fehler:h.fehler})),auto:this.autopilot||this.o.warAuto};this.e('ende')}
}
const n1=f=>f.halte.length-1;
export const sprich=n=>n.replace(/ZOB/,'Z O B').replace(/\//g,', ').replace('IKEA','Ikea');
