// Darstellung der Einsätze: Fahrzeuge mit Blaulicht, Einsatzkräfte, Absicherung
import {HB} from './haltestellen.js';import * as THREE from 'three';
import {autoGeo,autoMat,beklebung,DIENSTF} from './autos.js';import {GB} from './geo.js';
const {sin,cos,PI,abs,min,max,floor,hypot}=Math;const MAXF=8;
export class Einsatzbild{
  constructor(S){this.S=S;const A=autoMat();this.t=0;this.c=new THREE.Color();
    const blau=()=>new THREE.MeshBasicMaterial({color:'#fff',toneMapped:false});
    this.am={};for(const t of[3,4,5,6]){const G=autoGeo(t),K=['b','gl','sw','dk','li','re','bA','bB'],M=[A.b,A.gl,A.sw,beklebung(),new THREE.MeshStandardMaterial({color:'#dfe6ea',roughness:.1,metalness:.4,emissive:'#fff4de',emissiveIntensity:1.6}),new THREE.MeshStandardMaterial({color:'#9a1512',roughness:.2,emissive:'#ff2010',emissiveIntensity:.35}),blau(),blau()];
      this.am[t]=K.map((k,i)=>{const m=new THREE.InstancedMesh(G[k],M[i],MAXF);m.count=0;m.frustumCulled=false;m.userData.fest=1;m.name='einsatz';if(i<4)m.receiveShadow=true;if(i===0||i===2)m.castShadow=true;S.g.add(m);if(i>5)for(let j=0;j<MAXF;j++)m.setColorAt(j,this.c.set('#fff'));return m});for(let j=0;j<MAXF;j++)this.am[t][0].setColorAt(j,this.c.set(DIENSTF[t]))}
    const k=new GB();k.box(0,0,0,.36,.035,.36,0,[.9,.22,.05],{boden:1});k.zyl(0,.03,0,.135,.10,.16,14,[.95,.25,.05]);k.zyl(0,.19,0,.10,.075,.13,14,[.95,.95,.92]);k.zyl(0,.32,0,.075,.035,.20,14,[.95,.25,.05]);k.zyl(0,.52,0,.035,.02,.02,10,[.95,.25,.05]);
    this.ke=new THREE.InstancedMesh(k.geo(),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6,side:THREE.DoubleSide}),14);this.ke.count=0;this.ke.frustumCulled=false;this.ke.castShadow=true;S.g.add(this.ke);
    this.li=[0,1].map(()=>{const l=new THREE.PointLight('#2a5cff',0,34,1.6);S.g.add(l);return l});this.M=new THREE.Matrix4();this.q=new THREE.Quaternion();this.e=new THREE.Euler(0,0,0,'YXZ');this.v=new THREE.Vector3();this.o=new THREE.Vector3(1,1,1)}
  wagen(typ,x,y,z,h,sl,ph,an,pt,nacht){const m=this.am[typ],i=this.n[typ];if(i>=MAXF)return;this.n[typ]++;this.e.set(sl,-h,0);this.q.setFromEuler(this.e);this.M.compose(this.v.set(x,y,z),this.q,this.o);for(const k of m)k.setMatrixAt(i,this.M);
    // Doppelblitz, linke und rechte Hälfte versetzt
    const b=o=>{const t=((ph+o)%.52)/.52;return an&&(t<.13||t>.22&&t<.35)?1:0},a=b(0),c=b(.26);m[6].setColorAt(i,this.c.setRGB(.05+a*.5,.12+a*1.5,.55+a*8));m[7].setColorAt(i,this.c.setRGB(.05+c*.5,.12+c*1.5,.55+c*8));
    const L=autoGeo(typ).l,fx=sin(h),fz=-cos(h),rx=cos(h),rz=sin(h);for(const s of[-.68,.68]){pt(x+fx*(L/2+.1)+rx*s,y+.72,z+fz*(L/2+.1)+rz*s,.85,.8,.65);pt(x-fx*(L/2+.05)+rx*s,y+.9,z-fz*(L/2+.05)+rz*s,.35,.03,.02)}
    if(an){const H={3:1.65,4:2.45,5:1.9,6:3.0}[typ],w=1/max(.3,nacht),zb={3:-.05,4:-1.42,5:0,6:-3.55}[typ],k=max(a,c);if(k)for(const[s,f]of[[a,.4],[c,-.4]])if(s)pt(x-fx*zb+rx*f,y+H,z-fz*zb+rz*f,.12*w,.35*w,1.6*w);const d=hypot(x-this.S.cam.position.x,z-this.S.cam.position.z);this.bl.push([d,x-fx*zb,y+H+.5,z-fz*zb,k])}}
  up(dt,auto,pt,nacht){const S=this.S,f=S.f,R=S.R,E=f.eins;this.t+=dt;this.n={3:0,4:0,5:0,6:0};this.bl=[];let nk=0,laut=0,ph=0,dop=1;const A={};
    for(const z of E.zuege){const s=f.S(z.u),i=R.ix(s),sp=R.spur(i,f.dir*z.dir);if(sp==null)continue;const vor=f.dir*z.dir>0;R.at(s,f.dir*(f.dir*sp+f.dir*z.dir*z.rl),A);const l0=z._rl??z.rl,dl=(z.rl-l0);z._rl=z.rl;const dh=max(-.12,min(.12,dl/max(.05,z.v*dt)));this.wagen(z.typ,A.x,R.typ[i]==='R'?R.boden(A.x,A.z)+.03:R.v(R.G,s),A.z,A.h+(vor?0:PI)+dh,0,this.t+z.ph,1,pt,nacht);
      if(z.lead){const d=hypot(A.x-S.cam.position.x,A.z-S.cam.position.z),l=min(1,(16/max(16,d))**1.15);if(l>laut&&d<520){laut=l;ph=this.t+z.ph;const ve=((z.u-f.uF)*z.dir<0?1:-1)*z.v+((z.u-f.uF)>0?1:-1)*f.v;dop=1/(1-ve/340)}}}
    S.ton.horn&&S.ton.horn(laut,ph,dop,S.innen!==false);
    for(const s of E.lagen){const da=s.art==='unfall'?abs(s.u-f.uF)<420:true;const P=E.aufstellung(s);if(!da)continue;const k=s.rm||0,w=k*k*(3-2*k);const ort=(u,q)=>{const o=f.G0.neben(u,q,0,{});const i=R.ix(f.S(u));o.y=max(R.v(R.G,f.S(u)),R.typ[i]==='R'?R.boden(o.x,o.z)+.03:-99);o.h=f.G0.at(u,{}).h;return o};
      for(const a of P.autos){const u=a.u+(a.zl||0)*w,q=a.q+((a.zu??a.q)-a.q)*w,h=(a.dh||0)+((a.zdh??a.dh??0)-(a.dh||0))*w,o=ort(u,q);if(a.typ<3)auto(a.typ,o.x,o.y,o.z,o.h+h,0,a.col,1,a.L);else this.wagen(a.typ,o.x,o.y,o.z,o.h+h,0,this.t+a.u*.37,a.bl,pt,nacht)}
      if(!s.frei)for(const c of P.kegel){if(nk>=14)break;const o=ort(c.u,c.q);this.M.makeTranslation(o.x,o.y,o.z);this.ke.setMatrixAt(nk++,this.M)}
      if(!s.leute)this.leute(s,P,ort);this.ablauf(s,P,ort,dt)}
    for(const s of this.alt||[])if(!E.lagen.includes(s)&&s.leute)for(const p of s.leute)p.tot=1;this.alt=[...E.lagen];
    for(const t in this.am)for(const m of this.am[t]){m.count=this.n[t];m.visible=m.count>0;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}this.ke.count=nk;this.ke.visible=nk>0;this.ke.instanceMatrix.needsUpdate=true;
    this.bl.sort((a,b)=>a[0]-b[0]);this.li.forEach((l,i)=>{const b=this.bl[i];if(!b||b[0]>140){l.intensity=0;return}l.position.set(b[1],b[2],b[3]);l.intensity=b[4]*(8+nacht*46)})}
  leute(s,P,ort){const L=this.S.leute;s.leute=[];if(s.art!=='unfall'&&this.S.f.halte[s.halt].u-this.S.f.uF>240){s.leute=null;return}
    for(const a of P.leute){const o=ort(a.u,a.q),x={x:o.x,y:a.steig?o.y+HB(this.S.f.halte[s.halt]?.st):max(o.y,a.q>this.S.R.rw[this.S.R.ix(this.S.f.S(a.u))]+.2?this.S.R.boden(o.x,o.z)+.04:o.y+.02),z:o.z,h:-(o.h+(a.h||0)),st:a.st||'steh'};if(a.pat){x.lieg=1;x.y+=.13;x.st='steh'}const p=a.d?L.neuDienst(a.d,x):L.neu(x);if(!p)continue;p._a=a;s.leute.push(p)}}
  // Rettungskräfte oder Polizei gehen durch eine offene Tür in den Zug und wieder heraus
  ablauf(s,P,ort,dt){if(!s.leute)return;const S=this.S,f=S.f;if(s.art==='unfall'){if(s.frei&&!s._ab){s._ab=1;for(const p of s.leute){const a=p._a;if(a.ziv||!a.d&&!a.pat)continue;if(a.pat||a.kn){p.leben=2;continue}const o=ort(a.u+2,S.R.rw[S.R.ix(f.S(a.u))]+1.1);p.ziel=[o.x,o.y+.12,o.z];p.st='steh'}}return}
    if(s.ph==='rein'&&!s._in){const T=S.fz.tueren.filter(t=>t.auf>.5&&t.sek<3);if(!T.length)return;s._in=1;const l=s.leute.filter(p=>p._a.geht);const p0=l[0];const w=t=>{const g=S.fz.teile[t.sek].g;g.updateMatrixWorld();return(x,y,z)=>new THREE.Vector3(x,y,z).applyMatrix4(g.matrixWorld)};let t=T[0],b=1e9;for(const k of T){const v=w(k)(k.side*(k.x+.45),k.y,k.t),d=hypot(v.x-p0.x,v.z-p0.z);if(d<b){b=d;t=k}}const m=w(t);s.tuer=t;const aus=m(t.side*(t.x+.5),t.y,t.t),ein=m(t.side*(t.x-.75),t.y,t.t);s.w=[aus,ein];
      const h=-Math.atan2(ein.x-aus.x,-(ein.z-aus.z));const lage=m(-t.side*.35,t.y,t.t+.15);if(s.art==='notfall'){s.pat=S.leute.neu({x:lage.x,y:t.y+(S.fz.teile[t.sek].g.position.y||0)-.0,z:lage.z,h:h+PI/2,st:'steh',lieg:1});s.pat.y=lage.y+.13;s.leute.push(s.pat);s.pat._a={}}
      l.forEach((p,i)=>{const z=m(t.side*(.18+i*.1),t.y,t.t+(i?.62:-.30));p.ziel=[aus.x,p.y,aus.z];p.weg=[[ein.x,ein.y,ein.z],[z.x,z.y,z.z]];p.tempo=1.7-i*.12;p._da=0;p._h=h+(i?.6:-.4)})}
    if(s._in&&s.ph==='rein')for(const p of s.leute)if(p._a.geht&&!p.ziel&&!p._da){p._da=1;p.h=p._h;p.st=s.art==='notfall'?(p===s.leute[0]?'knie':'knie2'):p===s.leute[0]?'rede':'steh'}
    if(s.ph==='raus'&&!s._out&&s.w){s._out=1;const[aus,ein]=s.w,h=f.halte[s.halt],o=ort(h.p.e+3,h.p.seite*2.6);if(s.pat){s.pat.lieg=0;s.pat.y-=.13}else{const g=S.leute.neu({x:ein.x,y:ein.y,z:ein.z});g._a={};s.pat=g;s.leute.push(g)}
      s.leute.forEach((p,i)=>{p.st='steh';p.ziel=[ein.x,ein.y,ein.z];p.weg=[[aus.x,ein.y,aus.z],[o.x+cos(o.h)*(i-.8)*.7,o.y+HB(h.st),o.z+sin(o.h)*(i-.8)*.7]];p.tempo=1.25-i*.1;p.leben=60})}}
}
