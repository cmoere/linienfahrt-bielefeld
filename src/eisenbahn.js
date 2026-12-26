// Eisenbahn Bielefeld – Hamm bei Brackwede. Lage der vier Streckengleise und Umriss der Abstellgleise
// vom Stadtplan abgegriffen (OpenStreetMap-Karte, ODbL, etwa 3 m genau). Höhe, Zahl der Abstellgleise, Masten und Züge sind angenähert.
import * as THREE from 'three';import {GB} from './geo.js';import {mat} from './world.js';
const {hypot,floor,max,min,abs,atan2}=Math,B0=4.6;
// Kartenpunkte in m (UTM) → Spiel, dazu Zahl der Nebengleise links (W) und rechts (O)
const P=[[-1596.5,1655.3,0,1],[-1674.7,1730.9,1,1],[-1737.9,1806.5,3,1],[-1797.4,1874.6,6,1],[-1853.0,1961.4,11,2],[-1893.8,2021.8,12,2],[-1930.9,2082.1,12,2],[-2005.1,2187.9,12,2],[-2049.6,2252.0,10,2],[-2109.0,2335.1,5,2],[-2153.5,2399.3,3,2],[-2209.1,2489.9,2,1],[-2274.8,2633.1,1,1],[-2304.3,2700.9,1,1],[-2337.6,2761.3,1,1],[-2374.6,2829.2,1,1],[-2398.6,2878.2,0,0]];
const mix=(a,b,t)=>a+(b-a)*t,weich=t=>{t=max(0,min(1,t));return t*t*(3-2*t)};
export class Eisenbahn{
  constructor(R){const L=[];let s=0;const n=P.length,cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
    for(let i=0;i<n-1;i++)for(let k=0;k<20;k++){const t=k/20,g=j=>P[max(0,min(n-1,j))];L.push({x:cr(g(i-1)[0],g(i)[0],g(i+1)[0],g(i+2)[0],t),z:cr(g(i-1)[1],g(i)[1],g(i+1)[1],g(i+2)[1],t),w:mix(g(i)[2],g(i+1)[2],weich(t)),o:mix(g(i)[3],g(i+1)[3],weich(t))})}
    const roh=L.map(p=>R.boden(p.x,p.z));L.forEach((p,i)=>{const a=L[max(0,i-1)],b=L[min(L.length-1,i+1)],l=hypot(b.x-a.x,b.z-a.z);p.tx=(b.x-a.x)/l;p.tz=(b.z-a.z)/l;if(i)s+=hypot(p.x-a.x,p.z-a.z);p.s=s;let y=0,m=0;for(let k=-22;k<=22;k++){const q=roh[i+k];if(q!==undefined){y+=q;m++}}p.y=y/m+.5});
    this.L=L;this.len=s;this.x0=min(...L.map(p=>p.x))-110;this.x1=max(...L.map(p=>p.x))+110;this.z0=min(...L.map(p=>p.z))-110;this.z1=max(...L.map(p=>p.z))+110;
    const alt=R.boden;R.boden=(x,z)=>{const y=alt(x,z),q=this.nah(x,z);if(!q||q.r>26)return y;return mix(q.y-.55,y,weich(q.r/26))}}
  // Rand der Gleisanlage: r Abstand vom Schotterrand, y Höhe
  nah(x,z){if(x<this.x0||x>this.x1||z<this.z0||z>this.z1)return null;const L=this.L;let b=1e9,k=0;for(let i=0;i<L.length;i+=6){const d=(L[i].x-x)**2+(L[i].z-z)**2;if(d<b){b=d;k=i}}for(let i=max(0,k-6);i<min(L.length,k+7);i++){const d=(L[i].x-x)**2+(L[i].z-z)**2;if(d<b){b=d;k=i}}
    const p=L[k],q=(x-p.x)*-p.tz+(z-p.z)*p.tx,e=(k===0||k===L.length-1)?abs((x-p.x)*p.tx+(z-p.z)*p.tz):0;return{r:max(0,(q>0?q-this.br(p,1):-q-this.br(p,-1)),e),y:p.y}}
  br(p,m){return 2*B0+2.6+(m>0?p.w:p.o)*B0}
  frei(x,z,r=2){const q=this.nah(x,z);return!q||q.r>r}
  // Punkt auf einem Gleis: q quer (+ links der Zählrichtung im Bild: Nordwest)
  at(s,q){const L=this.L;let a=0,b=L.length-1;while(b-a>1){const m=(a+b)>>1;if(L[m].s<=s)a=m;else b=m}const p=L[a],n=L[b],t=max(0,min(1,(s-p.s)/(n.s-p.s||1))),tx=mix(p.tx,n.tx,t),tz=mix(p.tz,n.tz,t);return{x:mix(p.x,n.x,t)-tz*q,z:mix(p.z,n.z,t)+tx*q,y:mix(p.y,n.y,t),tx,tz}}
  bauen(g,dir,sn){const L=this.L,bett=new GB(),sch=new GB(),holz=new GB(),mast=new GB(),dr=[],V=(G,a,b,c,d,ua,ub,uc,ud,col)=>G.quad(a,d,c,b,ua,ud,uc,ub,col),C=[.56,.5,.45],R0=[.42,.36,.32],ST=[.2,.19,.175];const O=(p,q,y)=>[p.x-p.tz*q,p.y+y,p.z+p.tx*q];
    for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1],la=this.br(a,1),lb=this.br(b,1),ra=-this.br(a,-1),rb=-this.br(b,-1);const k=(q0,q1,y0,r0,r1,y1)=>{const A=O(a,q0,y0),B=O(b,q1,y0),D=O(a,r0,y1),E=O(b,r1,y1);V(bett,D,E,B,A,[r0/3,a.s/3],[r1/3,b.s/3],[q1/3,b.s/3],[q0/3,a.s/3],C)};
      k(la,lb,-.12,ra,rb,-.12);k(la+3,lb+3,-1.3,la,lb,-.12);k(ra,rb,-.12,ra-3,rb-3,-1.3)}
    const gl=[-1.5,-.5,.5,1.5].map(v=>({f:()=>v*B0}));for(let k=1;k<=12;k++)gl.push({n:p=>p.w-k+1,f:p=>(1.5+min(k,p.w))*B0,ab:1});for(let k=1;k<=2;k++)gl.push({n:p=>p.o-k+1,f:p=>-(1.5+min(k,p.o))*B0,ab:1});
    for(const t of gl)for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1];if(t.n&&t.n(a)<=.02&&t.n(b)<=.02)continue;const qa=t.f(a),qb=t.f(b),c=t.ab?R0:[.75,.73,.7];for(const m of[-.75,.75]){const w=.05;V(sch,O(a,qa+m-w,.1),O(b,qb+m-w,.1),O(b,qb+m+w,.1),O(a,qa+m+w,.1),[0,0],[0,1],[1,1],[1,0],c);V(sch,O(a,qa+m+w,.1),O(b,qb+m+w,.1),O(b,qb+m+w,-.1),O(a,qa+m+w,-.1),[0,0],[0,1],[1,1],[1,0],R0);V(sch,O(a,qa+m-w,-.1),O(b,qb+m-w,-.1),O(b,qb+m-w,.1),O(a,qa+m-w,.1),[0,0],[0,1],[1,1],[1,0],R0)}
      // Schwellen als dunkle Querstreifen
      const l=b.s-a.s,N=max(1,floor(l/1.3));for(let j=0;j<N;j++){const u=j/N,q=mix(qa,qb,u),p={x:mix(a.x,b.x,u),y:mix(a.y,b.y,u),z:mix(a.z,b.z,u),tx:a.tx,tz:a.tz},v=(r,d)=>{const e=O(p,q+r,-.09);return[e[0]+p.tx*d,e[1],e[2]+p.tz*d]};V(holz,v(-1.25,-.13),v(-1.25,.13),v(1.25,.13),v(1.25,-.13),[0,0],[0,1],[1,1],[1,0],ST)}
      if(!t.ab)dr.push(...O(a,qa,5.6),...O(b,qb,5.6),...O(a,qa,6.9),...O(b,qb,6.9))}
    for(let s=20;s<this.len;s+=62){const h=(p=>atan2(p.tx,-p.tz))(this.at(s,0)),o=2*B0+1.2;for(const m of[-1,1]){const p=this.at(s,m*o);mast.box(p.x,p.y-.8,p.z,.32,9.2,.32,h,[.6,.62,.6]);for(const q of[.5,1.5]){const e=this.at(s,m*(q*B0+(q===1.5?1.4:2.4)));mast.box(e.x,e.y+6.8,e.z,q===1.5?4:4.4,.09,.09,h,[.55,.57,.55]);const i=this.at(s,m*q*B0);mast.box(i.x,i.y+5.6,i.z,.05,1.3,.05,h,[.4,.42,.4])}}}
    const M=(b,m,sh)=>{const x=new THREE.Mesh(b.geo(),m);x.receiveShadow=true;g.add(x);return x};this.m=[M(bett,mat.flach),M(sch,mat.schiene),M(holz,mat.matt),M(mast,mat.matt)];const d=new THREE.BufferGeometry();d.setAttribute('position',new THREE.Float32BufferAttribute(dr,3));const D=new THREE.LineSegments(d,mat.draht);g.add(D);this.m.push(D);
    // Züge ohne Betreiberfarben: Triebzug auf den Streckengleisen, Güterwagen auf den Abstellgleisen
    const wagen=(kopf,far)=>{const b=new GB(),f=new GB();b.box(0,.55,0,2.8,.5,24,0,[.16,.17,.18]);b.box(0,1,0,2.84,2.7,24.6,0,far);b.box(0,3.7,0,2.3,.32,24.4,0,[.42,.44,.46]);for(const z of[-8.5,8.5])b.box(0,.1,z,2.3,.6,3,0,[.1,.1,.11]);for(const m of[-1,1])f.box(m*1.4,2.05,0,.06,.95,kopf?20:23,0,[.05,.07,.09]);for(const z of[-6,6])for(const m of[-1,1])b.box(m*1.43,1.05,z,.03,2.1,1.5,0,[.85,.86,.86]);if(kopf)f.box(0,2,-12.28,2.3,1.2,.1,0,[.05,.07,.09]);return[b.geo(),f.geo()]};
    const K=wagen(1,[.55,.6,.66]),W=wagen(0,[.55,.6,.66]);this.z=[0,1].map(i=>({q:(i?.5:-.5)*B0,d:i?1:-1,s:-1,warte:20+i*47,w:[0,1,2,3].map(k=>{const e=new THREE.Group(),G=k===0||k===3?K:W;e.add(new THREE.Mesh(G[0],mat.matt),new THREE.Mesh(G[1],mat.fensterd));e.children[0].castShadow=true;e.visible=false;e.end=k===3;g.add(e);return e})}));
    const gw=new GB();const F=[[.34,.2,.15],[.2,.27,.22],[.3,.31,.33],[.42,.33,.2]];for(const[k,s0,n]of[[3,560,9],[6,640,12],[7,520,6],[10,690,8]])for(let j=0;j<n;j++){const s=s0+j*15.5,p0=this.at(s,0),i=L.findIndex(p=>p.s>=s);if(i<0||L[i].w<k)continue;const p=this.at(s,(1.5+k)*B0),h=atan2(p.tx,-p.tz),c=F[(j*7+k)%4];gw.box(p.x,p.y+.55,p.z,2.6,.5,14,h,[.14,.14,.15]);gw.box(p.x,p.y+1.05,p.z,2.75,(j+k)%3?2.6:1.5,13.2,h,c);for(const z of[-5,5])gw.box(p.x+p.tx*z,p.y+.1,p.z+p.tz*z,2,.5,1.8,h,[.1,.09,.09])}this.m.push(M(gw,mat.matt))}
  ende(){for(const m of this.m)m.geometry.dispose();for(const z of this.z)for(const e of z.w)for(const m of e.children)m.geometry.dispose()}
  // Züge fahren in unregelmäßigem Abstand durch. Kein echter Fahrplan der Eisenbahn
  update(dt){for(const z of this.z){if(z.warte>0){z.warte-=dt;if(z.warte<=0)z.s=z.d>0?0:this.len;else continue}z.s+=z.d*31*dt;let da=false;z.w.forEach((e,k)=>{const s=z.s-z.d*(13+k*25.2);e.visible=s>2&&s<this.len-2;if(!e.visible)return;da=true;const p=this.at(s,z.q),h=atan2(p.tx,-p.tz)+(z.d<0?Math.PI:0)+(e.end?Math.PI:0);e.position.set(p.x,p.y+.1,p.z);e.rotation.y=-h});if(!da&&(z.d>0?z.s>this.len:z.s<0))z.warte=70+Math.random()*160}}
}
