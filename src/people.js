// Fahrgäste und Passanten: Figuren aus der Microsoft Rocketbox Avatar Library (MIT), instanziert mit Skelettbewegung in der Grafikkarte
import * as THREE from 'three';
const {sin,cos,random:rd,floor,min,max,abs,hypot,PI,atan2,round}=Math;const NB=25;
const bytes=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer};
const KOPF=`attribute vec4 si,sw,iA,iB;uniform sampler2D tK;
mat4 kn(float b,float r){int x=int(b+.5)*3,y=int(r+.5);vec4 a=texelFetch(tK,ivec2(x,y),0),c=texelFetch(tK,ivec2(x+1,y),0),d=texelFetch(tK,ivec2(x+2,y),0);return mat4(a.x,c.x,d.x,0.,a.y,c.y,d.y,0.,a.z,c.z,d.z,0.,a.w,c.w,d.w,1.);}
mat4 reihe(float r){mat4 m=kn(si.x,r)*sw.x;if(sw.y>.004)m+=kn(si.y,r)*sw.y;if(sw.z>.004)m+=kn(si.z,r)*sw.z;if(sw.w>.004)m+=kn(si.w,r)*sw.w;return m;}
mat4 haltung(){mat4 m=reihe(iA.x);
#ifdef FEIN
m=m*(1.-iA.z)+reihe(iA.y)*iA.z;if(iA.w>.01){mat4 q=reihe(iB.x);m=m*(1.-iA.w)+q*iA.w;}
#endif
return m;}`;
// Außerhalb des Sommers: Strumpfhose statt nackter Beine
export const BEIN={value:0};const DUENN=/^(Male_Adult_0[28]|Business_Male_07)$/;
const bau=(m,tK,fein)=>{m.onBeforeCompile=s=>{s.uniforms.tK={value:tK};s.uniforms.uBein=BEIN;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+(fein?'#define FEIN\n':'')+KOPF+'\nvarying vec2 vTon;varying float vBn;').replace('#include <uv_vertex>','#include <uv_vertex>\nmat4 hM=haltung();vTon=iB.zw;vBn=step(position.y,1.)*step(.06,position.y)*step(abs(position.x),.34);').replace('#include <beginnormal_vertex>','vec3 objectNormal=normalize(mat3(hM)*normal);').replace('#include <begin_vertex>','vec3 transformed=(hM*vec4(position,1.)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vTon;varying float vBn;uniform float uBein;').replace('#include <map_fragment>',`#include <map_fragment>
  #ifdef USE_MAP
  if(vMapUv.x<.667){vec3 q=diffuseColor.rgb;float l=dot(q,vec3(.3,.59,.11));float haut=smoothstep(.02,.09,q.r-q.g)*smoothstep(.0,.05,q.g-q.b)*smoothstep(.18,.32,l);if(uBein>.5&&vBn>.9&&haut>.02){q=mix(q,vec3(.018,.019,.024)+.05*l,smoothstep(.02,.4,haut));haut=0.;l=dot(q,vec3(.3,.59,.11));}q=mix(vec3(l),q,mix(vTon.x,1.,haut))*mix(vTon.y,1.,haut);diffuseColor.rgb=q;}
  #endif`)};m.customProgramCacheKey=()=>'leute'+(fein?1:0)+m.type;return m};
let KA=null;
// Knochenmatrizen je Figur aus gemeinsamer Bewegung berechnen
function clips(){if(KA)return KA;KA={};const D=window.MODELLE.leute;for(const s of['f','m']){let r=0;const C={};const L=[];for(const a of D.an)if(a.s===s){C[a.k]={r,N:a.N,weg:a.weg/100};L.push({q:new Int16Array(bytes(a.q)),pos:a.pos,N:a.N,r});r+=a.N}KA[s]={C,L,R:r}}return KA}
const GEL=new Map();
export function figur(i){let f=GEL.get(i);if(f)return f;const D=window.MODELLE.leute,A=D.av[i],K=clips()[A.s];const T=new Float32Array(NB*3*4*K.R);const inv=[];for(let b=0;b<NB;b++)inv.push(new THREE.Matrix4().fromArray(A.inv,b*16));const W=Array.from({length:NB},()=>new THREE.Matrix4()),q=new THREE.Quaternion(),v=new THREE.Vector3(),o=new THREE.Vector3(1,1,1),M=new THREE.Matrix4();const hy=A.loc[1]/(A.s==='f'?91.9:89.6);
  for(const c of K.L)for(let n=0;n<c.N;n++){for(let b=0;b<NB;b++){const k=(n*NB+b)*4;q.set(c.q[k]/32767,c.q[k+1]/32767,c.q[k+2]/32767,c.q[k+3]/32767).normalize();if(b===0)v.set(c.pos[n*3],c.pos[n*3+1],c.pos[n*3+2]).multiplyScalar(hy);else v.fromArray(A.loc,b*3);W[b].compose(v,q,o);if(A.par[b]>=0)W[b].premultiply(W[A.par[b]]);M.multiplyMatrices(W[b],inv[b]);const e=M.elements,z=((c.r+n)*NB+b)*12;/* cm nach m */T[z]=e[0];T[z+1]=e[4];T[z+2]=e[8];T[z+3]=e[12]/100;T[z+4]=e[1];T[z+5]=e[5];T[z+6]=e[9];T[z+7]=e[13]/100;T[z+8]=e[2];T[z+9]=e[6];T[z+10]=e[10];T[z+11]=e[14]/100}}
  const tK=new THREE.DataTexture(T,NB*3,K.R,THREE.RGBAFormat,THREE.FloatType);tK.needsUpdate=true;
  const geo=A.L.map(l=>{const g=new THREE.BufferGeometry();const p=new Int16Array(bytes(l.p)),P=new Float32Array(p.length);for(let k=0;k<p.length;k++)P[k]=p[k]/1e4;g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(bytes(l.n)),3,true));g.setAttribute('uv',new THREE.BufferAttribute(new Uint16Array(bytes(l.u)),2,true));g.setAttribute('si',new THREE.BufferAttribute(new Uint8Array(bytes(l.i)),4));g.setAttribute('sw',new THREE.BufferAttribute(new Uint8Array(bytes(l.w)),4,true));g.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(l.x)),1));return g});
  const map=new THREE.Texture();map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;const im=new Image();const fertig=new Promise(r=>{im.onload=()=>{map.image=im;map.needsUpdate=true;r()};im.onerror=r});im.src='data:image/webp;base64,'+A.tex;
  const mat=[1,1,0].map(fein=>bau(new THREE.MeshStandardMaterial({map,alphaTest:.24,alphaToCoverage:true,side:THREE.DoubleSide,roughness:.82,metalness:0,envMapIntensity:.8}),tK,fein)),tiefe=bau(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking}),tK,0);
  f={A,K,C:K.C,geo,map,mat,tiefe,fertig,i,h:A.loc[1]/92};GEL.set(i,f);return f}
const STEH=['steh','steh','wart','schau','tel','hoer'],GEH=['geh','geh','geh2'],SITZ=['sitz','sitz2','sitz3'];
const MAX=[64,110,260];
export class Leute{
  // o: {anzahl verschiedener Figuren, jz Jahreszeit}
  constructor(scene,o={}){this.s=scene;this.l=[];this.o=o;const D=window.MODELLE.leute.av,kalt=o.jz&&o.jz!=='sommer',wi=/winter|schnee/.test(o.jz||'');BEIN.value=kalt?1:0;const idx=D.map((a,i)=>i).filter(i=>!D[i].dienst&&!(D[i].warm&&kalt)&&!(wi&&DUENN.test(D[i].n)));const mi=idx.map(i=>[rd(),i]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]);const f=mi.filter(i=>D[i].s==='f'&&!D[i].kind),m=mi.filter(i=>D[i].s==='m'&&!D[i].kind),k=mi.filter(i=>D[i].kind);const n=o.arten||20;const W=[];for(let i=0;W.length<n-2&&(f[i]!==undefined||m[i]!==undefined);i++){if(f[i]!==undefined)W.push(f[i]);if(m[i]!==undefined)W.push(m[i])}W.push(...k.slice(0,2));
    this.nF=W.length;this.FD={};if(o.dienst)D.forEach((a,i)=>{if(a.dienst){(this.FD[a.dienst]=this.FD[a.dienst]||[]).push(W.length);W.push(i)}});
    this.F=W.map(figur);this.G=this.F.map(F=>F.geo.map((g0,j)=>{const g=g0.clone();const N=MAX[j];const A=new THREE.InstancedBufferAttribute(new Float32Array(N*4),4),B=new THREE.InstancedBufferAttribute(new Float32Array(N*4),4);A.setUsage(THREE.DynamicDrawUsage);B.setUsage(THREE.DynamicDrawUsage);g.setAttribute('iA',A);g.setAttribute('iB',B);const i=new THREE.InstancedMesh(g,F.mat[j],N);i.instanceMatrix.setUsage(THREE.DynamicDrawUsage);i.count=0;i.frustumCulled=false;i.castShadow=j<2;i.receiveShadow=true;i.customDepthMaterial=F.tiefe;scene.add(i);return{i,A,B,n:0}}));
    this.M=new THREE.Matrix4();this.q=new THREE.Quaternion();this.e=new THREE.Euler();this.v=new THREE.Vector3();this.sc=new THREE.Vector3();this.sitz=[];this.fertig=Promise.all(this.F.map(f=>f.fertig))}
  wahl(kind){if(!this.beu||!this.beu.length){const n=this.nF;this.beu=[];for(let k=0;k<2;k++)for(let i=0;i<n;i++)if(!this.F[i].A.kind||k===0)this.beu.push(i);for(let i=this.beu.length-1;i>0;i--){const j=floor(rd()*(i+1));[this.beu[i],this.beu[j]]=[this.beu[j],this.beu[i]]}}let i=this.beu.pop();if(kind===0&&this.F[i].A.kind)i=floor(rd()*(this.nF-2));return i}
  // Einsatzkräfte: eigene Figuren, abwechselnd vergeben
  neuDienst(d,o){const l=this.FD[d];if(!l)return null;this._nd=(this._nd||0)+1;const p=this.neu({ton:[1,1],...o,f:l[this._nd%l.length]});if(!this.F[p.f].C[p.st])p.st='steh';return p}
  neu(o){const f=o&&o.f!==undefined?o.f:this.wahl(),F=this.F[f];const p={x:0,y:0,z:0,h:0,f,ph:rd()*40,g:(F.A.kind?1:.96+rd()*.09),v:0,st:STEH[floor(rd()*STEH.length)],ge:GEH[floor(rd()*GEH.length)],ton:[.55+rd()*.5,.7+rd()*.42],u:0,...o};this.l.push(p);return p}
  // Gehtempo → Schrittfolge, weicher Übergang zwischen Gehen und Stehen
  update(dt,cam){for(const p of this.l){if(p.ziel){const dx=p.ziel[0]-p.x,dz=p.ziel[2]-p.z,d=hypot(dx,dz),m=p.ziel[3];const v=m&&m.roll?m.v:m&&m.v?(m.v>1?m.v:(p.tempo||1.35)*m.v):p.tempo||1.35;/* am Überweg warten, bis frei ist */if(m&&m.c&&!p.gr&&!(p.gr=m.c()?1:0)){p.v=0;let q=atan2(-dx,-dz)-p.h;q=atan2(sin(q),cos(q));p.h+=q*min(1,dt*3)}else if(d<.12){p.y=p.ziel[1];p.gr=0;p.ziel=p.weg&&p.weg.shift();if(!p.ziel){p.v=0;if(p.fort)p.tot=1}}else{const w=min(d,v*dt);p.v=m&&m.roll?0:v;p.x+=dx/d*w;p.z+=dz/d*w;p.y+=(p.ziel[1]-p.y)*w/d;const zh=atan2(-dx,-dz);let q=zh-p.h;q=atan2(sin(q),cos(q));p.h+=q*min(1,dt*8)}}else{p.v=0;if(p.hz!==undefined){let q=p.hz-p.h;q=atan2(sin(q),cos(q));p.h+=q*min(1,dt*2.6)}}if(p.leben!==undefined){p.leben-=dt;if(p.leben<0)p.tot=1}p.u+=((p.v>0?1:0)-p.u)*min(1,dt*5);p.ph+=dt}
    this.l=this.l.filter(p=>!p.tot);for(const G of this.G)for(const L of G)L.n=0;const{M,q,e,v,sc}=this;const c=cam?cam.position:null;
    for(const p of this.l){const d=c?hypot(p.x-c.x,p.y+1-c.y,p.z-c.z):20;if(p.lieg)e.set(-PI/2,p.h+PI,0,'YXZ');else e.set(0,p.h+PI,0,'XYZ');q.setFromEuler(e);sc.setScalar(p.g);M.compose(v.set(p.x,p.y,p.z),q,sc);this.setz(p,d,M,dt)}
    for(const s of this.sitz)if(s.an!==false)for(const p of s.l){if(p.n>=s.zahl||p.weg)continue;M.multiplyMatrices(p.t.matrixWorld,p.m);v.setFromMatrixPosition(M);p.ph+=dt;this.setz(p,c?hypot(v.x-c.x,v.y-c.y,v.z-c.z)*(s.fern||1):20,M,dt)}
    for(const G of this.G)for(const L of G){L.i.count=L.n;L.i.visible=L.n>0;if(L.n){L.i.instanceMatrix.needsUpdate=L.A.needsUpdate=L.B.needsUpdate=true}}}
  setz(p,d,M,dt){const F=this.F[p.f],g=this.G[p.f];let j=d<this.nah0?0:d<this.nah1?1:2;if(d>this.weit)return;while(j<2&&g[j].n>=MAX[j])j++;const L=g[j];if(L.n>=MAX[j])return;const n=L.n++;L.i.setMatrixAt(n,M);const C=F.C,gk=p.v>1.75?'eil':p.ge;const cg=C[gk],cs=C[p.st]||C.steh;const a=(k,t)=>{const x=((t%k.N)+k.N)%k.N,i=floor(x);return[k.r+i,k.r+(i+1)%k.N,x-i]};
    p.sch=(p.sch||p.ph*9)+dt*(p.v||.6*p.u)/(cg.weg*F.h*p.g)*cg.N;const G=p.u>.01?a(cg,p.sch):null,S=p.u<.99?a(cs,p.ph*15):null;const x=G||S,y=G&&S?S:x;L.A.setXYZW(n,x[0],x[1],x[2],G&&S?1-p.u:0);L.B.setXYZW(n,y[0],0,p.ton[0],p.ton[1])}
  nah0=9;nah1=34;weit=260;
  guete(q){[this.nah0,this.nah1,this.weit]=[[0,0,0],[4,14,110],[6,26,190],[9,38,260]][q]}
  ende(){for(const G of this.G)for(const L of G){this.s.remove(L.i);L.i.geometry.dispose();L.i.dispose()}}
}
// Sitzende und stehende Fahrgäste in einem Zug
export function sitzende(fzg,L,stehplaetze=true){const l=[];const P=[];for(const t of fzg.teile)for(const p of t.plaetze||[])if(!p[4])P.push([t.g,p,1]);P.sort(()=>rd()-.5);
  const E=new THREE.Euler(),q=new THREE.Quaternion();const neu=(g,x,y,z,r,st)=>{const f=L.wahl(0),F=L.F[f],s=(F.A.kind?1:.97+rd()*.06);l.push({f,t:g,n:l.length,m:new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),q.setFromEuler(E.set(0,r+PI,0)),new THREE.Vector3(s,s,s)),ph:rd()*40,u:0,v:0,g:s,st,ge:'geh',ton:[.55+rd()*.5,.7+rd()*.42]})};
  for(const[g,p]of P)neu(g,p[0],p[1]-.47,p[2],p[3],SITZ[floor(rd()*3)]);const ns=l.length;
  if(stehplaetze)for(const t of fzg.teile){if(!t.len)continue;for(let k=0;k<floor(t.len*.9);k++){const z=(t.steh0??1.2)+rd()*(t.len-1.6);neu(t.g,(rd()-.5)*.55,.93,z,rd()*6.28,['steh','tel','wart','hoer'][floor(rd()*4)])}}
  const s={l,zahl:0,ns};L.sitz.push(s);const f=a=>{s.zahl=min(l.length,a)};f.s=s;return f}
