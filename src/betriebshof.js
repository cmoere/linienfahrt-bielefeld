// Betriebshof Sieker: Halle A (Schienenfahrzeuge) mit acht Toren, Halle F, Beleuchtung. Grundrisse und Gleise aus Stadtplan und Luftbild der Stadt Bielefeld.
// Angenommen: Höhen, Fassaden, Bauart und Steuerung der Tore, Nutzung der Hallen, abgestellte Züge und Rangierfahrten
import * as THREE from 'three';import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';import {W} from './geo.js';import {clamp,lerp,rng} from './route.js';import {BHHALLE,BHTORE,BHWEG,BHUJ,BHRAND,bhPunkte} from './linie4.js';import {FZG} from './fahrzeugdaten.js';import {Fzg} from './wagen.js';
const {sin,cos,abs,min,max,floor,round,hypot,atan2,PI}=Math;
export const TB=3.7,TH=4.95;// Torbreite und Torhöhe über Schienenoberkante
const HL=k=>BHHALLE.find(h=>h[0]===k);
const grau=[.74,.75,.74],hell=[.70,.71,.70],dkl=[.34,.36,.38];
// Boden der Hallen: ein Wert je Halle
const sohle=(R,p)=>{let m=-1e9;for(const q of p)m=max(m,R.boden(q[0],q[1]));return m};
const wand=(b,m,a,e,y0,y1,c,uv=.25)=>{const l=hypot(e[0]-a[0],e[1]-a[1]);b(m).quad([a[0],y0,a[1]],[e[0],y0,e[1]],[e[0],y1,e[1]],[a[0],y1,a[1]],[0,0],[l*uv,0],[l*uv,(y1-y0)*uv],[0,(y1-y0)*uv],c)};
const beide=(b,m,a,e,y0,y1,c,uv)=>{wand(b,m,a,e,y0,y1,c,uv);wand(b,m,e,a,y0,y1,c,uv)};
export function*hofBau(Wt,c,b){const R=Wt.R,CH=100;const in_=(x,z)=>{const q=R.nah(x,z,760);return!!q&&clamp(floor(q.i*2/CH),0,Wt.nC-1)===c};
  for(const k of['A','F']){const p=HL(k)[3],x=(p[0][0]+p[2][0])/2,z=(p[0][1]+p[2][1])/2;if(!in_(x,z))continue;yield;const H=HL(k)[2],n=k==='A'?6:7,y0=sohle(R,p)-.1,yT=y0+H,[A,B,C,D]=p;const m=(a,e,t)=>[a[0]+(e[0]-a[0])*t,a[1]+(e[1]-a[1])*t];
    // Längswände mit Fensterband, Rückwand
    for(const[a,e]of[[B,C],[D,A],[C,D],...(k==='F'?[[A,B]]:[])]){beide(b,'matt',a,e,y0-1.6,yT,hell);const l=hypot(e[0]-a[0],e[1]-a[1]),o=[(e[1]-a[1])/l*.03,-(e[0]-a[0])/l*.03];for(const s of[1,-1]){const v=q=>[q[0]+o[0]*s,q[1]+o[1]*s];s>0?wand(b,'fensterd',v(a),v(e),y0+4.6,y0+6.2,[.5,.56,.6]):wand(b,'fensterd',v(e),v(a),y0+4.6,y0+6.2,[.5,.56,.6])}}
    // Sheddach: senkrechtes Glasband nach Norden, flache Seite mit Solarmodulen (Luftbild)
    for(let i=0;i<n;i++){yield;const t0=i/n,t1=(i+1)/n,a=m(A,D,t0),e=m(B,C,t0),d=m(A,D,t1),f=m(B,C,t1),h=2.5;beide(b,'fensterd',a,e,yT,yT+h,[.62,.68,.72]);const Q=(aa,ee,ff,dd,ya,yd,mt,cl,uv=.3)=>{const l=hypot(ee[0]-aa[0],ee[1]-aa[1]),w=hypot(dd[0]-aa[0],dd[1]-aa[1]);b(mt).quad([dd[0],yd,dd[1]],[ff[0],yd,ff[1]],[ee[0],ya,ee[1]],[aa[0],ya,aa[1]],[0,0],[l*uv,0],[l*uv,w*uv],[0,w*uv],cl);b(mt).quad([aa[0],ya-.1,aa[1]],[ee[0],ya-.1,ee[1]],[ff[0],yd-.1,ff[1]],[dd[0],yd-.1,dd[1]],[0,0],[1,0],[1,1],[0,1],[.5,.5,.49])};
      Q(a,e,f,d,yT+h,yT+.02,'dachgrau',[1.25,1.23,1.18]);const sol=k==='F'||i<4;if(sol){const v=(s,t)=>{const x1=m(a,e,s),x2=m(d,f,s);return[x1[0]+(x2[0]-x1[0])*t,x1[1]+(x2[1]-x1[1])*t]};const N=k==='F'?16:9;for(let j=0;j<N;j++){if(k==='A'&&(i*5+j*3)%7===2)continue;const s0=.03+j/N*.95,s1=s0+.9/N;const yy=t=>lerp(yT+h,yT+.02,t)+.10;b('metall').quad([...v(s0,.72)].reduce((o,q,z)=>z?[o[0],yy(.72),q]:[q],[]),[v(s1,.72)[0],yy(.72),v(s1,.72)[1]],[v(s1,.12)[0],yy(.12),v(s1,.12)[1]],[v(s0,.12)[0],yy(.12),v(s0,.12)[1]],[0,0],[1,0],[1,1],[0,1],[.10,.15,.30])}}
      for(const[x1,x2,s]of[[a,d,1],[e,f,-1]]){const T=[[x1[0],yT,x1[1]],[x2[0],yT,x2[1]],[x1[0],yT+h,x1[1]]];b('matt').tri(T[0],T[1],T[2],[0,0],[2,0],[0,1],hell);b('matt').tri(T[1],T[0],T[2],[0,0],[2,0],[0,1],hell)}}
    if(k==='A'){// Torwand: Öffnungen an den acht Gleisen
      const l=hypot(B[0]-A[0],B[1]-A[1]),f=[(B[0]-A[0])/l,(B[1]-A[1])/l],TT=BHTORE.filter(t=>t[0][0]==='A').map(t=>({s:(t[1]-A[0])*f[0]+(t[2]-A[1])*f[1],y:R.nebenY(t[1],t[2])})),at=s=>[A[0]+f[0]*s,A[1]+f[1]*s];let v=0;for(const t of[...TT,null]){const e=t?t.s-TB/2:l;if(e>v)beide(b,'matt',at(v),at(e),y0-1.6,yT,grau);if(!t)break;beide(b,'matt',at(t.s-TB/2),at(t.s+TB/2),t.y+TH,yT,grau);
          // Rahmen, Nummer, Leuchte
          for(const g of[-1,1]){const p=at(t.s+g*(TB/2+.06));b('metall').box(p[0],t.y-.3,p[1],.16,TH+.5,.34,atan2(f[0],-f[1]),[.92,.72,.05])}const p=at(t.s),q=[p[0]+f[1]*.2,p[1]-f[0]*.2];Wt.schildQ(b,q[0],t.y+TH+.45,q[1],atan2(f[1],f[0])+0,.9,.9,Wt.atlas.get('tor'+TT.indexOf(t),96,96,g=>{g.fillStyle='#1d4f8f';g.fillRect(0,0,96,96);g.fillStyle='#fff';g.font='700 70px Barlow,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(TT.indexOf(t)+1,48,52)}),'schild');v=t.s+TB/2}
      // Hallenboden zwischen den Gleisen und Deckenleuchten
      const u=[-f[1],f[0]];const tief=hypot(D[0]-A[0],D[1]-A[1]);for(let j=0;j<TT.length;j++)for(let q=6;q<tief;q+=9){const p=at(TT[j].s);b('licht').box(p[0]+u[0]*q,yT-.55,p[1]+u[1]*q,.22,.10,1.6,atan2(u[0],-u[1]),W,{boden:1})}
      // Verbindungsbau dahinter, damit der Blick durch ein offenes Tor nicht ins Freie geht
      const p2=HL('A2')[3],yA=y0+HL('A2')[2];for(let i=0;i<p2.length;i++){const a=p2[i],e=p2[(i+1)%p2.length];if(i)beide(b,'matt',a,e,y0-1.6,yA,hell)}const S=new THREE.Shape(p2.map(q=>new THREE.Vector2(q[0],q[1])));b('dachgrau').form(S,(x,z)=>[x,yA,z],[0,1,0],[1.05,1.04,1.0])}}
  // Lichtmasten über dem Abstellfeld
  for(const[e,z]of[[1776,1800],[1762,1865],[1748,1930],[1752,1650],[1700,1700]]){if(!in_(e,z))continue;const y=R.boden(e,z);if(R.nahG(e,z,true,1)?.d<2.2)continue;b('metall').zyl(e,y-.2,z,.16,.09,14,8,[.62,.64,.66]);for(const g of[0,PI/2,PI,PI*1.5])b('lampe').box(e+sin(g)*.6,y+13.6,z-cos(g)*.6,.5,.16,.7,g,W,{boden:1})}}
// Weg aus Punkten mit Lage je Meter
export function wegAus(R,P){const c=[0];for(let i=1;i<P.length;i++)c.push(c[i-1]+hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const L=c[c.length-1];return{L,at(u,o={}){u=clamp(u,0,L-.01);let a=0,b=c.length-2;while(a<b){const m=(a+b+1)>>1;if(c[m]<=u)a=m;else b=m-1}const t=(u-c[a])/(c[a+1]-c[a]);o.x=lerp(P[a][0],P[a+1][0],t);o.z=lerp(P[a][1],P[a+1][1],t);o.y=R.nebenY(o.x,o.z);return o}}}
export const hofPunkte=k=>bhPunkte(BHWEG[k]);export {BHUJ};
const verbinde=(...T)=>{const o=[];for(const P of T)for(const p of P){const v=o[o.length-1];if(v&&hypot(v[0]-p[0],v[1]-p[1])<.4)continue;o.push(p)}return o};
// Kürzester Schnitt zweier Wege: Punkt auf Q, der dem Ende von P am nächsten liegt
const naechst=(Q,p)=>{let m=1e9,b=0;Q.forEach((q,i)=>{const e=hypot(q[0]-p[0],q[1]-p[1]);if(e<m){m=e;b=i}});return b};
export class Hof3D{
  constructor(S){this.S=S;const R=this.R=S.R;this.g=new THREE.Group();S.g.add(this.g);this.t=0;this.tore=[];const M=(c,r=.5,m=.4)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m}),blatt=M('#c9ccce',.45,.5),leiste=M('#8d9498',.5,.5),glas=new THREE.MeshStandardMaterial({color:'#2a363c',roughness:.12,metalness:.3});this.gelb=new THREE.MeshStandardMaterial({color:'#6b4a08',emissive:'#ffae1a',emissiveIntensity:0,roughness:.4});this.rot=new THREE.MeshStandardMaterial({color:'#5a1210',emissive:'#ff2a18',emissiveIntensity:1.6,roughness:.4});this.gruen=new THREE.MeshStandardMaterial({color:'#0f3d1c',emissive:'#26e060',emissiveIntensity:1.6,roughness:.4});
    for(const[n,x,z,h]of BHTORE){if(n[0]!=='A')continue;const G=new THREE.Group(),y=R.nebenY(x,z);G.position.set(x+sin(h)*.24,y,z-cos(h)*.24);G.rotation.y=-h;const tor=new THREE.Group();if(!this._tg){const k=5,B=[],L=[],Q=[],bx=(l,w,h,t,x,yy)=>l.push(new THREE.BoxGeometry(w,h,t).translate(x,yy,0));for(let i=0;i<k;i++){bx(B,TB,TH/k-.03,.06,0,(i+.5)*TH/k);if(i===2||i===3)for(const q of[-1.2,0,1.2])bx(Q,.92,.52,.08,q,(i+.5)*TH/k);bx(L,TB,.05,.10,0,i*TH/k+.02)}this._tg=[[B,blatt],[L,leiste],[Q,glas]].map(([l,m])=>[mergeGeometries(l),m])}for(const[g,m]of this._tg){const f=new THREE.Mesh(g,m);f.castShadow=m===blatt;tor.add(f)}G.add(tor);
      const lampe=(m,q,yy)=>{const s=new THREE.Mesh(new THREE.SphereGeometry(.11,12,8),m);s.position.set(q,yy,.42);G.add(s);return s};const T={n,x,z,h,y,tor,auf:0,soll:0,halt:0,gelb:lampe(this.gelb,-TB/2-.45,TH+.25),amp:lampe(this.rot,TB/2+.45,TH+.25)};this.tore.push(T);this.g.add(G)}
    // Abgestellte Züge und eine Rangierfahrt: Halle 3, Ring, Abstellgleis und zurück
    this.park=[];const zug=(k,nr)=>{const F=FZG[k],z=new Fzg('bahn',{detail:false,zug:F.zug});S.packeZug(z);z.licht({licht:false});z.text('','','','aus');z.nummern(nr);this.g.add(z.g);z.setPan(()=>0,0,9,0,0);z._L=F.L;return z};
    const nah=R.linie==='2'?['s4','s7','s10']:['s4','s7','n2','n4','n7'];nah.forEach((k,i)=>{const P=hofPunkte(k),Wg=wegAus(R,P),z=zug(i%2?'m8d2':'m8dmb4',i%2?[561+i*2,562+i*2]:[573+i,512+i,580+i]);const u=k[0]==='s'?Wg.L*.62+z._L/2:Wg.L*.46+z._L/2;S.setzBahn(z,u,Wg);this.park.push(z)});
    const r3=hofPunkte('r3'),west=hofPunkte('west'),s2=hofPunkte('s2');// rückwärts aus der Halle bis auf das Westgleis, dann vorwärts über den Ring in das Abstellfeld
    const e=r3[0],w=naechst(west,e);const ausW=verbinde([...r3].reverse(),west.slice(w+1,w+80));const zurW=verbinde(west.slice(0,w+80).reverse(),s2.slice(naechst(s2,west[0])));this.rang={W:[wegAus(R,ausW),wegAus(R,zurW)],z:zug('m8d2',[567,568]),ph:0,u:0,v:0,t:0};this.rang.u=this.rang.z._L+2;this.setzR()}
  // Phasen: 0 wartet in der Halle, 1 fährt aus, 2 Führerstandswechsel, 3 ins Abstellfeld, 4 wartet, 5 zurück auf das Westgleis, 6 Wechsel, 7 zurück in die Halle
  setzR(){const r=this.rang,L=r.z._L;const W=r.W[r.ph<3||r.ph>6?0:1];if(r.ph===5||r.ph===7){// rückwärts durchfahren: gleiche Lage, Licht hinten
      this.S.setzBahn(r.z,r.u,W)}else this.S.setzBahn(r.z,r.u,W)}
  step(dt){this.t+=dt;const r=this.rang,L=r.z._L;r.t+=dt;const[A,B]=r.W;const fahr=(ziel,vm=2.8)=>{const d=ziel-r.u,s=Math.sign(d)||1,ab=abs(d);if(this.sperre(r)&&s*(r.ph===1||r.ph===7?1:0)){r.v=max(0,r.v-1.2*dt)}else r.v=min(vm,r.v+.45*dt,Math.sqrt(2*.5*ab)+.03);r.u+=s*min(ab,r.v*dt);return ab<.05};const weiter=(p,u)=>{r.ph=p;r.t=0;r.v=0;if(u!==undefined)r.u=u};
    if(r.ph===0){if(r.t>16&&!(this.S.f?.G?.hof))weiter(1)}else if(r.ph===1){if(fahr(A.L-2))weiter(2)}else if(r.ph===2){if(r.t>14)weiter(3,L+2)}else if(r.ph===3){if(fahr(B.L*.72,4.2))weiter(4)}else if(r.ph===4){if(r.t>40)weiter(5)}else if(r.ph===5){if(fahr(L+2,4.2))weiter(6)}else if(r.ph===6){if(r.t>14)weiter(7,A.L-2)}else if(fahr(L+2))weiter(0);
    if(r._p!==r.ph){r._p=r.ph;const f=r.ph===1||r.ph===3||r.ph===5||r.ph===7;r.z.licht({licht:f});}
    if(r.v>.01||r._s!==r.ph){r._s=r.ph;this.setzR();r.z.rollen?.(r.v*dt)}
    // Tore: Induktionsschleife 24 m davor und dahinter, Nachlauf 5 s, Öffnen in 6 s
    const Z=[];const lage=(W,u,l,z)=>{for(let q=0;q<=l;q+=6){const o=W.at(u-q,{});Z.push([o.x,o.z,z])}};lage(r.ph<3||r.ph>6?A:B,r.u,L,r);const f=this.S.f;if(f&&f.G&&f.G.hof)for(let q=0;q<=f.F.L;q+=6){const o=f.G.at(f.uF-q,{});Z.push([o.x,o.z,f])}
    for(const T of this.tore){let nah=false;for(const[x,z,w]of Z){const dx=x-T.x,dz=z-T.z,l=dx*sin(T.h)-dz*cos(T.h),q=abs(dx*cos(T.h)+dz*sin(T.h));if(q<2.2&&abs(l)<(w===r?(r.v>.01||r.ph===1||r.ph===7?24:4):28)){if(w!==r||r.ph===1||r.ph===7||abs(l)<4){nah=true;break}}}if(nah)T.halt=5;else T.halt-=dt;T.soll=T.halt>0?1:0;const v=T.auf;T.auf=clamp(T.auf+(T.soll?1:-1)*dt/6,0,1);T.laeuft=v!==T.auf;T.tor.position.y=T.auf*(TH-.12);T.gelb.material=T.laeuft?this.gelb:this.gelbAus||(this.gelbAus=new THREE.MeshStandardMaterial({color:'#6b4a08',roughness:.5}));T.amp.material=T.auf>.98?this.gruen:this.rot}
    if(f){const v=f.G&&f.G.hof?this.torVor(f):null;f.torD=v&&v.T.auf<.97?v.d:null}
    this.gelb.emissiveIntensity=this.t%.9<.45?3:0}
  // Tor vor der Rangierfahrt noch nicht ganz offen
  sperre(r){const W=r.W[0],o=W.at(r.ph===7?r.u-r.z._L:r.u,{});return this.tore.some(T=>{const dx=o.x-T.x,dz=o.z-T.z,l=dx*sin(T.h)-dz*cos(T.h),q=abs(dx*cos(T.h)+dz*sin(T.h));return q<2&&abs(l)<5&&T.auf<.97})}
  // Tor vor dem eigenen Zug
  torVor(f){if(!f.G||!f.G.hof)return null;const o=f.G.at(f.uF,{});let b=null;for(const T of this.tore){const dx=o.x-T.x,dz=o.z-T.z,l=dx*sin(T.h)-dz*cos(T.h),q=abs(dx*cos(T.h)+dz*sin(T.h));if(q<2&&l>-1&&(!b||l<b.d))b={T,d:l}}return b}
}
