// Fahrgastmodus: am Bahnsteig warten, einsteigen, sitzen oder stehen, Haltewunsch, aussteigen
import * as THREE from 'three';
const {sin,cos,PI,abs,min,max,hypot,atan2,round}=Math;const klemm=(x,a,b)=>x<a?a:x>b?b:x;
const AUG=1.62,SITZ=1.18;
export class Mitfahrt{
  constructor(S,o){this.S=S;this.o=o;const f=S.f;this.zu='steig';this.halt=o.von;this.ziel=o.ziel;const h=f.halte[o.von],p=h.p;this.seite=p.seite;this.u=klemm(h.u-(o.von?16:7),p.a+4,p.e-4);this.q=1.23+min(p.breite,3.4)*.62;const g=S.R.gl[f.dir].at(this.u,{});
    // Blick zum Gleis, dem Zug entgegen
    const t=[-sin(g.h)*.8-cos(g.h)*this.seite*.5,cos(g.h)*.8-sin(g.h)*this.seite*.5];this.yaw=atan2(-t[0],-t[1]);this.pit=-.03;this.k={};this.pos=new THREE.Vector3();this.t0=f.zeit;this.schritt=0;this.wegA=0;this.v3=new THREE.Vector3();this.qa=new THREE.Quaternion();this.e=new THREE.Euler(0,0,0,'YXZ');this.fahrer()}
  // Jemand muss fahren: Figur auf dem Fahrersitz
  fahrer(){const S=this.S,L=S.leute,g=S.fz.teile[0].g,a=S.fz.auge;const f=L.wahl(0);this.fa={l:[{f,t:g,n:0,m:new THREE.Matrix4().compose(new THREE.Vector3(a[0],a[1]-1.24,a[2]+.10),new THREE.Quaternion(),new THREE.Vector3(1,1,1)),ph:3,u:0,v:0,g:1,st:'sitz',ge:'geh',ton:[.5,.6]}],zahl:1};this.fa.l[0].m.multiply(new THREE.Matrix4().makeRotationY(PI));L.sitz.push(this.fa)}
  get f(){return this.S.f}
  // Weg auf dem eigenen Gleis, an dem die Welt geladen wird
  get bezug(){return this.zu==='steig'?this.u:this.f.uF}
  drehe(x,y){if(this.zu==='steig')this.yaw+=x;else this.yaw=this.yaw+x;this.pit=klemm(this.pit+y,-1.2,1.1)}
  tueren(zu){const S=this.S,f=this.f,o=[],se=f.T===f.tR?1:-1,h=f.halte[f.idx];for(const t of S.fz.tueren){if(zu?!(t.seite===se&&t.auf<.05&&f.T.ziel&&f.TW[t.i]===null&&!f.TL[t.i].aus&&!(h&&h.sperr&&h.sperr[t.i])):t.auf<.6)continue;const g=S.fz.teile[t.sek].g;g.updateMatrixWorld();const p=q=>new THREE.Vector3(t.side*(t.x+q),t.y,t.t).applyMatrix4(g.matrixWorld);o.push({t,aus:p(.55),ein:p(-.62)})}return o}
  // nächste offene Tür: von außen gemessen oder im eigenen Wagen
  nah(zu){let b=null;for(const d of this.tueren(zu)){if(this.zu!=='steig'&&d.t.sek!==this.te)continue;const p=this.zu==='steig'?d.aus:d.ein,m=hypot(p.x-this.pos.x,p.z-this.pos.z);if(m<(this.zu==='steig'?1.5:1.05)&&(!b||m<b.m))b={...d,m}}return b}
  platz(){const T=this.S.fz.teile[this.te];let b=null;for(const p of T.plaetze||[]){if(p[4])continue;const m=hypot(p[0]-this.x,p[2]-this.z);if(m<1.0&&(!b||m<b.m))b={p,m}}return b}
  // Türtaster: verschlossene, aber freigegebene Tür in Reichweite öffnen
  taster(){const d=!this.nah()&&this.f.amHalt&&this.nah(1);if(!d)return false;this.f.TW[d.t.i]=.12;this.S.ton.spiel('relais');return true}
  sag(text,art='info'){this.f.e('msg',{text,art,mit:1})}
  // Vorlesetaste am Anzeiger und Fahrscheinautomat am Bahnsteig
  dfiNah(){return this.zu==='steig'&&this.S.d3?this.S.d3.taste(this.pos.x,this.pos.z,2.1):null}
  vorlesen(){const q=this.dfiNah();if(!q)return this.sag('Hier ist keine Vorlesetaste in Reichweite','info');const S=this.S,t=S.fgi.vorlesen(q.A,q.A.g.d?0:sin(q.o.h)*(this.pos.x-q.o.x)-cos(q.o.h)*(this.pos.z-q.o.z)>0?1:0);S.ton.spiel('taste');if(!t)return this.sag('Der Anzeiger antwortet nicht','warn');S.ton.sage(t,'steig',.9);this.sag(t,'info')}
  automat(){if(this.zu!=='steig')return false;const st=this.f.halte[this.halt].st;if(st.u||st.name==='Rathaus')return false;const m=(st.p[this.f.dir].a+st.p[this.f.dir].e)/2;return abs(this.u-m-11)<3||abs(this.u-m+11)<3}
  // Was die Taste E gerade bewirkt: an der Tür aussteigen oder Platz nehmen
  naechste(){const d=this.amHalt&&this.nah(),s=this.platz();if(d&&(this.f.idx===this.ziel&&this.f.idx!==this.ein||!s||d.m<.55&&d.m<s.m))return{d};return s?{s}:null}
  get amHalt(){const f=this.f;return f.amHalt&&f.T.auf>.6||!!f.fertig}
  aktion(){const f=this.f,S=this.S;
    if(this.zu!=='sitz'&&!(this.zu==='drin'&&this.naechste())&&this.taster())return;
    if(this.zu==='steig'){const d=this.nah();if(!d)return;if(S.sitz.s&&f.anBord>=f.F.cap)return this.sag('Der Zug ist voll, nimm bitte die nächste Bahn','warn');const T=S.fz.teile[d.t.sek],v=d.ein.clone().applyMatrix4(T.g.matrixWorld.clone().invert());this.te=d.t.sek;this.x=v.x;this.z=v.z;T.g.getWorldQuaternion(this.qa);this.e.setFromQuaternion(this.qa);this.yaw-=this.e.y;this.zu='drin';this.von3=this.pos.clone();this.ub=0;this.ein=f.idx;this.te0=f.zeit;f.anBord++;S.ton.spiel('schritt');this.aus=false;this.sag(`Eingestiegen in Wagen ${f.nr[T.wagen]}, Linie 1 nach ${f.fgZiel}`,'gut');return}
    if(this.zu==='sitz'){this.zu='drin';this.von3=this.pos.clone();this.ub=0;this.x=klemm(this.sp[0],-.40,.40);this.z=this.sp[2]+.05;this.frei();return}
    const w=this.naechste();if(!w)return;const d=w.d;if(d){const h=f.halte[f.idx]||f.halte[f.halte.length-1],G=S.R.gl[f.dir],p=h.p;const T=S.fz.teile[this.te];T.g.getWorldQuaternion(this.qa);this.e.setFromQuaternion(this.qa);this.yaw+=this.e.y;this.seite=p.seite;this.halt=f.halte.indexOf(h);
      const m=S.R.gl[f.dir].at(p.a,{});let b=1e9;for(let u=p.a;u<=p.e;u+=.5){G.at(u,m);const w=hypot(m.x-d.aus.x,m.z-d.aus.z);if(w<b){b=w;this.u=u}}this.q=1.95;this.zu='steig';this.von3=this.pos.clone();this.ub=0;this.aus=true;f.anBord=max(0,f.anBord-1);S.ton.spiel('schritt');this.ank=f.zeit;
      if(this.halt===this.ziel){this.fertig=true;this.sag(`Angekommen: ${h.name}. Eingabetaste beendet die Mitfahrt.`,'gut')}else this.sag(`Ausgestiegen an ${h.name}. Dein Ziel war ${f.halte[this.ziel].name}. Du kannst wieder einsteigen, solange die Türen offen sind.`,'info');return}
    const s=w.s;if(s){this.sp=s.p;this.zu='sitz';this.von3=this.pos.clone();this.ub=0;this.yaw=s.p[3];this.pit=-.05;this.raeume(s.p)}}
  // Wer auf dem gewählten Platz sitzt, steht auf
  raeume(p){const s=this.S.sitz.s,T=this.S.fz.teile[this.te].g,v=this.v3;for(const q of s.l){if(q.t!==T||q.weg)continue;v.setFromMatrixPosition(q.m);if(hypot(v.x-p[0],v.z-p[2])<.3){q.weg=1;this.wegP=q}}}
  frei(){if(this.wegP){this.wegP.weg=0;this.wegP=null}}
  wunsch(){const f=this.f;if(this.zu==='steig')return;if(!this.w||this.w!==f.idx){this.w=f.idx;f.e('ton',{n:'wunsch'});this.sag('Haltewunsch gedrückt','info')}}
  tipp(){const f=this.f,h=f.halte[f.idx],zi=f.halte[this.ziel];if(this.zu==='steig'){if(this.fertig)return'Eingabe: Mitfahrt beenden';if(this.nah())return'E: Einsteigen';const e=f.halte[this.halt];if(f.idx>this.halt||(f.idx===this.halt&&!f.amHalt&&f.uF>e.u+4))return'Die Bahn ist weg. Eingabe: auf die nächste warten';if(f.amHalt&&this.nah(1))return'E: Tür öffnen';if(f.amHalt&&f.idx===this.halt)return'Geh zu einer offenen Tür';const x=(this.dfiNah()?' · V: Anzeige vorlesen':'')+(this.automat()?' · F: Fahrscheinautomat':'');const s=max(0,e.an-f.zeit+max(0,f.delay));return(s<70?'Die Bahn fährt ein':`Die Bahn kommt in ${round(s/60)} min`)+x}
    if(this.zu==='sitz')return f.idx===this.ziel&&!f.amHalt&&h&&h.u-f.uF<350?`Nächster Halt ${zi.name}: E zum Aufstehen, H für den Haltewunsch`:'E: Aufstehen';
    const w=this.naechste();if(w&&w.d)return`E: Aussteigen an ${(f.halte[f.idx]||zi).name}`;if(f.amHalt&&this.nah(1)&&!w)return'E: Tür öffnen';if(f.amHalt&&f.T.ziel&&f.idx===this.ziel)return'Dein Ziel: geh zu einer offenen Tür';if(w)return'E: Hinsetzen';return f.idx===this.ziel?`Nächster Halt ist dein Ziel ${zi.name}`:`Noch ${this.ziel-f.idx+(f.amHalt?0:1)} ${this.ziel-f.idx+(f.amHalt?0:1)===1?'Halt':'Halte'} bis ${zi.name}`}
  step(dt){const S=this.S,f=this.f,k=this.k;this.oz=f.amHalt&&f.T.ziel?(this.oz||0)+dt:0;/* Der Fahrer wartet, solange du ein- oder aussteigen willst */f.fgWarte=!!this.oz&&(this.oz<8||this.oz<30&&(this.zu==='steig'?f.idx===this.halt&&!this.fertig:f.idx!==this.ein&&(f.idx===this.ziel||f.idx===this.w)));if(this.zu==='steig'&&!this.gs){const h=f.halte[this.halt],d=h.u-f.uF;if(f.idx===this.halt&&!f.amHalt&&d<230&&d>20){this.gs=1;if(/^(Hauptbahnhof|Jahnplatz|Schildesche|Senne)$/.test(h.name))S.ton.sage(`Es fährt ein: StadtBahn Linie 1 nach ${f.fgZiel}.`,'steig',h.st.u?.9:.6)}}let vx=(k.r?1:0)-(k.l?1:0),vz=(k.z?1:0)-(k.v?1:0);const n=hypot(vx,vz),V=(k.eil?2.6:1.45)*dt;this.geht=n>0&&this.zu!=='sitz';if(n){vx/=n;vz/=n}const sy=sin(this.yaw),cy=cos(this.yaw),dx=(vx*cy+vz*sy)*V,dz=(-vx*sy+vz*cy)*V;
    if(this.geht){this.schritt+=V;if(this.schritt>.72){this.schritt=0;S.ton.spiel('schritt')}}
    if(this.zu==='steig'){const G=S.R.gl[f.dir],h=f.halte[this.halt],p=h.p,o=G.at(this.u,{});if(n){this.u=klemm(this.u+dx*sin(o.h)-dz*cos(o.h),p.a+.4,p.e-.4);this.q=klemm(this.q+(dx*cos(o.h)+dz*sin(o.h))*this.seite,1.62,1.23+max(1.2,min(p.breite,h.st.u?3.6:2.8))-.35);G.at(this.u,o)}this.p3=this.p3||new THREE.Vector3();this.p3.set(o.x+cos(o.h)*this.q*this.seite,o.y+.9+AUG,o.z+sin(o.h)*this.q*this.seite);this.qz=null}
    else{const P=S.fz.teile;let T=P[this.te];if(this.zu==='drin'&&n){this.x+=dx;this.z+=dz;let m=.40;for(const t of S.fz.tueren)if(t.sek===this.te&&abs(t.t-this.z)<.62)m=.98;if(abs(this.x)>m)this.x+=(Math.sign(this.x)*m-this.x)*min(1,dt*12);
        const nb=e=>{const i=P[this.te+e];return i&&i.wagen===T.wagen?i:null},A=nb(-1),B=nb(1),lo=A?.05:T.wag==='MB4'?.9:T.rev?1.25:2.55,hi=T.len-(B?.05:T.wag==='MB4'?.9:T.rev?2.55:1.25);if(this.z<lo){const a=A;if(a){this.te--;this.z=a.len-.08;this.x=klemm(this.x,-.35,.35)}else this.z=lo}else if(this.z>hi){const a=B;if(a){this.te++;this.z=.08;this.x=klemm(this.x,-.35,.35)}else this.z=hi}T=P[this.te]}
      const s=this.zu==='sitz',w=abs(f.v)>1?sin(f.km*1.9)*.0016*min(2.4,abs(f.v)/8)*(S.ruhig?0:1):0;this.p3=this.p3||new THREE.Vector3();this.p3.set(s?this.sp[0]*.98:this.x,(s?.93+SITZ-.02:.93+AUG)+w+(this.geht&&!S.ruhig?abs(sin(this.schritt/.72*PI))*.018:0),s?this.sp[2]-cos(this.sp[3])*.10:this.z);T.g.updateMatrixWorld();this.p3.applyMatrix4(T.g.matrixWorld);T.g.getWorldQuaternion(this.qa);this.qz=this.qa}
    if(this.von3){this.ub+=dt/.75;if(this.ub>=1)this.von3=null;else{const t=this.ub*this.ub*(3-2*this.ub);this.p3.lerpVectors(this.von3,this.p3.clone(),t)}}
    this.pos.copy(this.p3);if(this.zu!=='steig'&&f.idx>this.ziel&&!this.verp){this.verp=1;this.sag('Du bist an deinem Ziel vorbeigefahren. Steig am nächsten Halt aus.','warn')}}
  kamera(cam){cam.position.copy(this.pos);this.e.set(this.pit,this.yaw,0);cam.quaternion.setFromEuler(this.e);if(this.qz)cam.quaternion.premultiply(this.qz)}
  bilanz(){const f=this.f,h=f.halte[this.halt],a=f.halte[this.o.von];return{von:a.name,nach:h.name,ziel:h===f.halte[this.ziel],min:max(1,round(((this.ank||f.zeit)-(this.te0||this.t0))/60)),spaet:round((h.ist?h.ist-h.an:0)/60),km:abs(h.u-a.u)/1000,halte:abs(this.halt-this.o.von),wagen:f.nr}}
}
