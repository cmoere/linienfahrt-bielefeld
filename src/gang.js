// Vom Fahrersitz aufstehen: im Führerstand und durch den Wagen gehen, sich setzen, an jeder Tür hinaus, draußen frei umhergehen und wieder zurück
import {HB} from './haltestellen.js';import * as THREE from 'three';
import {Mitfahrt} from './mitfahrt.js';import {DS} from './route.js';
const {sin,cos,PI,abs,min,max,hypot,atan2,sign,floor}=Math;const klemm=(x,a,b)=>x<a?a:x>b?b:x;
const AUG=1.62,SITZ=1.18,WEIT0=260;
export class Gang{
  constructor(S){this.S=S;const a=S.fz.auge;this.wo='drin';this.te=0;this.x=.46;this.z=1.42;this.yaw=S.yaw||0;this.pit=S.pit||0;this.k={};this.pos=new THREE.Vector3();this.p3=new THREE.Vector3();this.v3=new THREE.Vector3();this.qa=new THREE.Quaternion();this.e=new THREE.Euler(0,0,0,'YXZ');this.sch=0;this.wip=0;this.v=0;S.cam&&this.pos.copy(S.cam.position);this.von3=null;this.ub=0;this.neu=1}
  get f(){return this.S.f}
  get drin(){return this.wo!=='draussen'}
  get kabine(){return this.drin&&this.te===0&&this.z<1.95}
  drehe(x,y){this.yaw+=x;this.pit=klemm(this.pit+y,-1.35,1.25)}
  sag(t,a='info'){this.f.e('msg',{text:t,art:a})}
  belegt(te,p){return Mitfahrt.prototype.belegt.call(this,te,p)}
  platz(){const T=this.S.fz.teile[this.te];let b=null;for(const p of T.plaetze||[]){if(p[4]||this.belegt(this.te,p))continue;const m=hypot(p[0]-this.x,p[2]-this.z);if(m<.95&&(!b||m<b.m))b={p,m}}return b}
  // Türen in Reichweite, mit Punkt außen und innen
  tuer(){let b=null;for(const t of this.S.fz.tueren){if(this.drin&&t.sek!==this.te)continue;const g=this.S.fz.teile[t.sek].g,p=q=>new THREE.Vector3(t.side*(t.x+q),t.y,t.t).applyMatrix4(g.matrixWorld);const aus=p(.62),ein=p(-.62),z=this.drin?ein:aus,m=hypot(z.x-this.pos.x,z.z-this.pos.z);if(m<(this.drin?.95:1.6)&&(!b||m<b.m))b={t,aus,ein,m}}return b}
  amSitz(){return this.kabine&&hypot(this.x,this.z-1.45)<.85}
  // Was E gerade tut
  was(){if(this.wo==='sitz')return{a:'auf',t:'Aufstehen'};if(this.drin){if(this.amSitz())return{a:'fahrer',t:'Auf den Fahrersitz setzen'};const d=this.tuer(),s=this.platz();if(d&&(!s||d.m<s.m+.25))return d.t.auf>.6?{a:'raus',d,t:'Aussteigen'}:abs(this.f.v)<.05?{a:'tuer',d,t:'Tür öffnen'}:null;if(s)return{a:'setz',s,t:'Hinsetzen'};return null}
    const d=this.tuer();if(d)return d.t.auf>.6?{a:'rein',d,t:'Einsteigen'}:abs(this.f.v)<.05?{a:'tuer',d,t:'Tür öffnen'}:null;return null}
  aktion(){const w=this.was(),S=this.S,f=this.f;if(!w)return;const sanft=()=>{this.von3=this.pos.clone();this.ub=0};
    if(w.a==='fahrer')return S.hinsetzen();
    if(w.a==='auf'){this.wo='drin';sanft();this.x=klemm(this.sp[0],-.40,.40);this.z=this.sp[2]+.05;return}
    if(w.a==='setz'){this.sp=w.s.p;this.wo='sitz';sanft();this.yaw=w.s.p[3];this.pit=-.05;return}
    if(w.a==='tuer'){w.d.t.hand=1;S.ton.spiel('tuerauf');return}
    const T=S.fz.teile[w.d.t.sek];T.g.getWorldQuaternion(this.qa);this.e.setFromQuaternion(this.qa);sanft();S.ton.schritt('innen',1);
    if(w.a==='raus'){this.yaw+=this.e.y;this.wo='draussen';this.pos.set(w.d.aus.x,this.pos.y,w.d.aus.z);this.ax=w.d.aus.x;this.az=w.d.aus.z;this.ay=this.hoehe(this.ax,this.az)?.y??this.pos.y-AUG-.9;return}
    this.te=w.d.t.sek;const v=w.d.ein.clone().applyMatrix4(T.g.matrixWorld.clone().invert());this.x=v.x;this.z=v.z;this.yaw-=this.e.y;this.wo='drin'}
  // Boden unter den Füßen: Bahnsteig, Gleis, Fahrbahn, Gehweg oder Gelände. null: dort geht es nicht weiter
  hoehe(x,z){const S=this.S,R=S.R,n=R.nah(x,z,300);if(!n)return null;const s=n.i*DS,typ=R.typ[n.i],tu=typ==='T';let g=null;
    // Treppen, Verteilerebenen und Bahnsteige der Tunnelbahnhöfe, darüber die Straße
    const Z=S.w._zug;if(Z&&tu){const b=Z.boden(x,z,this.ay);if(b!==null)return{y:b,art:'platten',steig:1};const o=R.boden(x,z)+.03;if(this.ay>o-1.6&&!Z.loch.some(f=>f.in(x,z,-.1)))return{y:o,art:'pflaster'}}
    for(const st of R.stops){if(abs(st.p[1].a-R.gl[1].q(s))>190)continue;for(const d of[1,-1]){const G=R.gl[d],p=st.p[d];let u=klemm(G.q(s),1,G.n-2),o=null,l=0;for(let i=0;i<3;i++){o=G.at(u,{});l=(x-o.x)*sin(o.h)-(z-o.z)*cos(o.h);u=klemm(u+l,1,G.n-2)}o=G.at(u,{});const q=((x-o.x)*cos(o.h)+(z-o.z)*sin(o.h))*p.seite;const k0=p.q0?p.q0(u):1.23,f=q>k0-.01&&q<k0+p.breite+(tu?-.25:.1)?1:0;if(!f)continue;if(p.q0){if(u<p.a||u>p.e)continue;return{y:R.v(R.G,s)+.12,art:'pflaster',steig:1}}const a=u<p.a?p.a-u:u>p.e?u-p.e:0;const hb=HB(st),rl=hb<.5?1.4:6;if(a===0)return{y:o.y+hb,art:'platten',steig:1};if(a<rl&&!tu)g={y:o.y+hb*(1-a/rl),art:'platten',steig:1}}}
    if(g)return g;const e=R.nahG(x,z,!tu,1);if(tu){if(!e||e.d>1.75)return null;return{y:e.G.y[e.u]-.02,art:'kies',gl:1}}
    if(R.platz&&R.platz.in(x,z))return{y:R.platzY(x,z),art:'asphalt',gl:e&&e.d<1.3};
    const o=R.at(s,0,{}),q=(x-o.x)*cos(o.h)+(z-o.z)*sin(o.h),rw=R.rw[n.i],sw=(q>0?R.swR:R.swL)[n.i],G=R.v(R.G,s);
    if(e&&e.d<1.35)return{y:e.G.y[e.u]-(typ==='S'?0:.03),art:typ==='S'?'asphalt':'kies',gl:1};
    if(R.tief[n.i]>.4&&abs(q)<rw+1)return null;if(abs(q)<rw)return{y:typ==='S'||typ==='E'?G:min(G,e&&e.d<3?e.G.y[e.u]-.1:G),art:typ==='S'?'asphalt':'kies'};
    const d=abs(q)-rw-sw,b=R.boden(x,z);return d<=0?{y:G+.12,art:'pflaster'}:{y:max(b+.02,G*(1-min(1,d/4.4))+b*min(1,d/4.4)+.04),art:d<4?'pflaster':'gras'}}
  frei(x,z){const W=this.S.w,R=this.S.R,n=R.nah(x,z,300);if(!n)return false;if(R.typ[n.i]==='T'&&W._zug){if(W._zug.boden(x,z,this.ay)!==null)return true;if(!W.haus(x,z,.34))return false}else if(!W.frei(x,z,.34))return false;const c0=floor(n.i*DS/100);for(let c=max(0,c0-1);c<=min(W.nC-1,c0+1);c++){for(const b of W.baum[c])if(hypot(b.x-x,b.z-z)<(b.art===2?.75:.42))return false;for(const l of W.lamp[c])if(hypot(l.x-x,l.z-z)<.30)return false}for(const m of W.mast?.values()||[])if(hypot(m[0]-x,m[1]-z)<.36)return false;return true}
  // Züge und Fahrzeuge drücken dich zur Seite, statt durch dich hindurchzufahren
  schub(){const S=this.S,v=this.v3;const zug=(fz,V)=>{for(const T of fz.teile){const g=T.g;if(hypot(g.position.x-this.ax,g.position.z-this.az)>22||abs(g.position.y-this.ay)>2.4)continue;v.set(this.ax,g.position.y+1,this.az);g.worldToLocal(v);if(v.z<-.45||v.z>T.len+.45||abs(v.x)>1.52)continue;const vorn=v.z<.4&&abs(v.x)<1.2&&T===fz.teile[0]&&V<.1;if(vorn)v.z=-.46;else v.x=(v.x<0?-1:1)*1.53;g.localToWorld(v);this.ax=v.x;this.az=v.z;if(V>1&&!(this.wn>S.f.t)){this.wn=S.f.t+4;S.ton.spiel('klingel');this.sag('Achtung, Bahn! Geh aus dem Gleis.','warn')}}};
    zug(S.fz,abs(S.f.v));for(const[k,z]of S.kiZ)zug(z,k.v||0);
    for(const a of S.autoP||[]){const dx=this.ax-a[0],dz=this.az-a[1],fx=sin(a[2]),fz=-cos(a[2]),l=dx*fx+dz*fz,q=dx*cos(a[2])+dz*sin(a[2]),L=a[3]/2+.3,B=a[4]+.3;if(abs(l)<L&&abs(q)<B){const w=(q<0?-1:1)*B-q;this.ax+=cos(a[2])*w;this.az+=sin(a[2])*w}}}
  // In eine offene Tür laufen heißt hindurchgehen
  durch(dx,dz){const d=this.tuer();if(!d||d.t.auf<.62||this.von3)return;if(this.drin){if(this.wo==='drin'&&dx*d.t.side>.55*hypot(dx,dz)&&this.x*d.t.side>.80&&d.m<.72)this.aktion()}else{const ix=d.ein.x-d.aus.x,iz=d.ein.z-d.aus.z,l=hypot(ix,iz);if(d.m<.85&&(dx*ix+dz*iz)/(l*hypot(dx,dz))>.72)this.aktion()}}
  step(dt){const S=this.S,f=this.f,k=this.k;for(const t of S.fz.teile)t.g.updateMatrixWorld();let vx=(k.r?1:0)-(k.l?1:0),vz=(k.z?1:0)-(k.v?1:0);const n=hypot(vx,vz),soll=n?(k.eil?(this.drin?2.3:4.2):1.45):0;this.v+=(soll-this.v)*min(1,dt*(n?7:11));if(n){this.rx=vx/n;this.rz=vz/n}const V=this.wo==='sitz'||this.v<.03?0:this.v*dt,sy=sin(this.yaw),cy=cos(this.yaw),dx=((this.rx||0)*cy+(this.rz||0)*sy)*V,dz=(-(this.rx||0)*sy+(this.rz||0)*cy)*V;
    let y0;if(this.wo==='draussen'){if(V){for(const[a,b]of[[dx,dz],[dx,0],[0,dz]]){if(!a&&!b)continue;const x=this.ax+a,z=this.az+b,h=this.hoehe(x,z);if(!h||!this.frei(x,z))continue;const T=S.fz.teile[0].g.position,WEIT=S.R.typ[S.R.ix(f.S(f.uF))]==='T'?WEIT0+110:WEIT0;if(hypot(x-T.x,z-T.z)>WEIT&&hypot(x-T.x,z-T.z)>hypot(this.ax-T.x,this.az-T.z)){if(!(this.ww>f.t)){this.ww=f.t+8;this.sag('Dein Zug steht weit hinter dir. Weiter weg geht es nicht.','info')}continue}this.ax=x;this.az=z;break}}this.schub();const h=this.hoehe(this.ax,this.az);if(h){this.art=h.art;this.steig=h.steig;this.ay+=(h.y-this.ay)*min(1,dt*(h.y>this.ay?6:9))}this.p3.set(this.ax,this.ay+AUG,this.az);this.qz=null}
    else{const P=S.fz.teile;let T=P[this.te];this.art='innen';if(this.wo==='drin'&&V){let x=this.x+dx,z=this.z+dz;const kopf=this.te===0;
        if(kopf&&z<2.06){// Führerstand: um den Sitz herum, durch die Tür in der Rückwand
          const tz=1.95,tx=abs(x-.08)<.24;if(this.z<=tz+.1&&z>1.70&&abs(x-.08)<.42&&dz>0||this.z>=tz-.1&&z<2.5&&dz<0&&tx)f.ktuer=1;if((this.z-tz)*(z-tz)<=0||abs(z-tz)<.16){if(tx||abs(this.x-.08)<.24){x+=(.08-x)*min(1,dt*10)}else z=this.z<tz?tz-.16:tz+.16}
          if(z<tz-.1){x=klemm(x,-.70,.72);z=max(z,.98);if(abs(x)<.36&&z<1.74&&z>.9){if(this.z>=1.735)z=1.74;else x=(this.x<0?-1:1)*.36}}}
        else if(kopf&&z<2.45&&dz<0&&abs(x-.08)<.5)f.ktuer=1;
        if(!(kopf&&z<2.10)){let m=.40;for(const t of S.fz.tueren)if(t.sek===this.te&&abs(t.t-z)<.62)m=.98;if(abs(x)>m)x+=(sign(x)*m-x)*min(1,dt*12)}this.x=x;this.z=z;
        const nb=e=>{const i=P[this.te+e];return i&&i.wagen===T.wagen?i:null},A=nb(-1),B=nb(1),lo=kopf?.98:A?.05:T.wag==='MB4'?.9:T.rev?1.25:2.55,hi=T.len-(B?.05:T.wag==='MB4'?.9:T.rev?2.55:1.25);if(this.z<lo){if(A){this.te--;this.z=A.len-.08;this.x=klemm(this.x,-.35,.35)}else this.z=lo}else if(this.z>hi){if(B){this.te++;this.z=.08;this.x=klemm(this.x,-.35,.35)}else this.z=hi}T=P[this.te]}
      const s=this.wo==='sitz',w=abs(f.v)>1&&!S.ruhig?sin(f.km*1.9)*.0016*min(2.4,abs(f.v)/8):0;this.p3.set(s?this.sp[0]*.98:this.x,(s?.93+SITZ-.02:.93+AUG)+w,s?this.sp[2]-cos(this.sp[3])*.10:this.z).applyMatrix4(T.g.matrixWorld);T.g.getWorldQuaternion(this.qa);this.qz=this.qa}
    if(V&&this.S.fr%4===0)this.durch(dx,dz);
    // Schritte: Wippen und Ton im gleichen Takt
    if(V){this.sch+=V;const L=k.eil&&!this.drin?1.15:.74;if(this.sch>L){this.sch-=L;S.ton.schritt(this.art||'innen',k.eil?1.25:1)}this.wip+=(1-this.wip)*min(1,dt*6)}else this.wip*=1-min(1,dt*7);if(!S.ruhig)this.p3.y+=abs(sin(this.sch/.74*PI))*.030*this.wip-.012*this.wip;
    if(this.neu){this.neu=0;if(this.pos.distanceTo(this.p3)<3){this.von3=this.pos.clone();this.ub=0}}
    if(this.von3){this.ub+=dt/.7;if(this.ub>=1)this.von3=null;else{const t=this.ub*this.ub*(3-2*this.ub);this.p3.lerpVectors(this.von3,this.p3.clone(),t)}}
    this.pos.copy(this.p3);f.fgWarte=this.wo==='draussen';const gu=this.wo==='draussen'?f.G:null;if(gu){const n=S.R.nah(this.ax,this.az,60);if(n){const o=S.R.at(n.i*DS,0,{});f.fuss={u:f.U(n.i*DS),q:(this.ax-o.x)*cos(o.h)+(this.az-o.z)*sin(o.h)}}}else f.fuss=null}
  kamera(cam){cam.position.copy(this.pos);this.e.set(this.pit,this.yaw,0);cam.quaternion.setFromEuler(this.e);if(this.qz)cam.quaternion.premultiply(this.qz)}
  // Strecke, um die die Welt geladen wird
  get s(){const R=this.S.R;if(this.drin)return null;const n=R.nah(this.ax,this.az,300);return n?n.i*DS:null}
  tipp(T){const w=this.was();return(w?`E: ${w.t} · `:'')+(this.wo==='sitz'?'':'W, A, S, D gehen, Umschalt eilen · ')+`${T}: zurück auf den Fahrersitz`}
}
