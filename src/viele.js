// Bäume und geparkte Autos als gemeinsamer Bestand: nah genau, weiter weg einfacher, ganz fern ohne Schatten. Spart Zeichenaufrufe und Eckpunkte
import * as THREE from 'three';
const {hypot,max,ceil}=Math;const _c=new THREE.Color();
// Art: [nah, fern] je Liste von Teilen {g,m,cast,farbe,recv}
export class Viele{
  constructor(gruppe){this.g=gruppe;this.A=new Map();this.L=[];this.x=1e9;this.z=1e9;this.neu=true}
  art(k,nah,fern,r0){this.A.set(k,{r0,F:[nah,fern,fern].map((T,s)=>({n:0,T:T.map(t=>({...t,cast:s<2&&t.cast,im:null,N:0}))}))})}
  // alle Dinge der geladenen Abschnitte: {k,x,z,m:Matrixwerte,c:[r,g,b]}
  setze(L){this.L=L;this.neu=true}
  _gross(t,n){if(t.im&&t.N>=n)return;const N=max(32,ceil(n*1.3));if(t.im){this.g.remove(t.im);t.im.dispose()}const i=t.im=new THREE.InstancedMesh(t.g,t.m,N);t.N=N;i.frustumCulled=false;i.castShadow=!!t.cast;i.receiveShadow=t.recv!==false;i.userData.fest=1;i.name=t.name||'viele';i.matrixAutoUpdate=false;i.instanceMatrix.setUsage(THREE.DynamicDrawUsage);if(t.farbe)i.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(N*3),3);this.g.add(i)}
  up(x,z,rS,weit){if(!this.neu&&hypot(x-this.x,z-this.z)<6)return;this.neu=false;this.x=x;this.z=z;const E=[];for(const a of this.A.values())for(const f of a.F){f.n=0;f.l=f.l||[];f.l.length=0}
    for(const o of this.L){const d=hypot(o.x-x,o.z-z);if(d>weit||d>260&&o.k[0]==='a')continue;const a=this.A.get(o.k);if(!a)continue;a.F[d<a.r0?0:d<rS?1:2].l.push(o)}
    for(const a of this.A.values())for(const f of a.F){const n=f.l.length;for(const t of f.T){if(!n){if(t.im)t.im.count=0,t.im.visible=false;continue}this._gross(t,n);const i=t.im,M=i.instanceMatrix.array,C=t.farbe&&i.instanceColor.array;for(let k=0;k<n;k++){const o=f.l[k];M.set(o.m,k*16);if(C)C.set(o.c,k*3)}i.count=n;i.visible=true;i.instanceMatrix.clearUpdateRanges();i.instanceMatrix.addUpdateRange(0,n*16);i.instanceMatrix.needsUpdate=true;if(C){i.instanceColor.clearUpdateRanges();i.instanceColor.addUpdateRange(0,n*3);i.instanceColor.needsUpdate=true}}}}
  ende(){for(const a of this.A.values())for(const f of a.F)for(const t of f.T)if(t.im){this.g.remove(t.im);t.im.dispose()}this.A.clear();this.L=[]}
}
