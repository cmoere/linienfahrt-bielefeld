import * as THREE from 'three';
import {DS,clamp,lerp,smooth,rng,noise,hash2,natur} from './route.js';
import {GB,C,W} from './geo.js';
import * as TX from './textures.js';
const {sin,cos,abs,max,min,floor,ceil,round,PI,sqrt,hypot,atan2}=Math;
export const CH=100; export const SW=2.6;
export const JZ={sommer:{gras:C('#a9c07a'),laub:['#7f9c4a','#6d8f42','#91a552','#587a3a'],feld:['#c9b469','#8aa653','#a9b562','#7c9a4c']},
 herbst:{gras:C('#a8a873'),laub:['#c98a2e','#b5622a','#d0a63a','#8f8a3c'],feld:['#9a7d56','#8d9a55','#a58a5e','#7f8d4e']},
 winter:{gras:C('#98997a'),laub:['#8a7a68','#7c6e60','#95846f','#857a6c'],feld:['#7d6a52','#8a8f66','#8f7c60','#74805a']},
 schnee:{gras:C('#f2f5f8'),laub:['#a79f96','#a0988f','#b0a89e','#9d958c'],feld:['#f3f6f9','#e8edf2','#f5f7fa','#e2e8ee']}};
export const mat={};
export function baueMaterial(jz,nass){
  for(const k in mat){const m=mat[k];if(m&&m.dispose){m.map&&m.map.dispose();m.dispose()}delete mat[k]}
  const S=(o)=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92,metalness:0,...o});
  const sn=jz==='schnee',rf=nass?.38:.9;
  mat.asphalt=S({map:TX.asphalt(sn?'#8f9296':'#5d5e60'),roughness:rf});mat.gleisasph=S({map:TX.gleisasphalt(),roughness:rf});
  mat.platten=S({map:TX.platten(),roughness:nass?.5:.92});mat.pflaster=S({map:TX.pflaster(),roughness:nass?.5:.92});mat.steig=S({map:TX.bahnsteig(),roughness:nass?.5:.85});
  mat.gras=S({map:TX.gras(sn),roughness:1});mat.schotter=S({map:TX.schotter(),roughness:1});mat.rasengl=S({map:TX.rasengleis(sn),roughness:1});
  mat.schiene=S({color:'#c4c3c0',roughness:.28,metalness:.9});mat.beton=S({map:TX.beton()});mat.weiss=S({color:'#eceae4',roughness:.8,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  mat.fensterd=S({roughness:.1,metalness:.6});mat.metall=S({color:'#ffffff',roughness:.5,metalness:.45});mat.matt=S({roughness:.8});mat.glas=new THREE.MeshStandardMaterial({color:'#9fb6bf',roughness:.06,metalness:.4,transparent:true,opacity:.32,side:2,depthWrite:false});
  mat.fass=[];for(let i=0;i<8;i++){const f=TX.fassade(i);const m=S({map:f.map,emissiveMap:f.em,emissive:'#ffffff',emissiveIntensity:0,roughnessMap:f.rm,metalnessMap:f.rm,roughness:1,metalness:1});mat['f'+i]=m;mat.fass.push(m)}
  {const f=TX.laeden();mat.laden=S({map:f.map,emissiveMap:f.em,emissive:'#fff',emissiveIntensity:0,roughnessMap:f.rm,metalnessMap:f.rm,roughness:1,metalness:1})}
  const dw=sn?.85:0;mat.dachrot=S({map:TX.dach(sn?'#dfe4e8':'#9a4a33',sn?'#c9ced2':'#3a1d16',31),side:2});mat.dachgrau=S({map:TX.dach(sn?'#e4e8ec':'#565a60',sn?'#cbd0d4':'#24262a',32),side:2});mat.flach=S({map:TX.kies(),color:sn?'#fff':'#ddd'});
  mat.laub=new THREE.MeshStandardMaterial({map:TX.laub(jz==='winter'||jz==='schnee'?1:0),alphaTest:.45,side:2,roughness:1});mat.nadel=new THREE.MeshStandardMaterial({map:TX.laub(2),alphaTest:.4,side:2,roughness:1,color:sn?'#cdd6dc':'#fff'});mat.stamm=new THREE.MeshStandardMaterial({color:'#5d4c3d',roughness:1});
  // Untertage: Helligkeit steckt in der Eckfarbe (Bahnhofslicht, Tageslicht am Mund), alles andere beleuchtet nur der Scheinwerfer
  const U=o=>{const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.93,metalness:0,flatShading:true,...o});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','float uL=max(max(vColor.r,vColor.g),max(vColor.b,.02));vec3 uE=diffuseColor.rgb*vColor.rgb;diffuseColor.rgb*=clamp(vColor.rgb/uL,0.,1.)*.62;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=uE;').replace('#include <lights_fragment_begin>',THREE.ShaderChunk.lights_fragment_begin.replace('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )','#if 0')).replace('#include <aomap_fragment>','#include <aomap_fragment>\nreflectedLight.indirectDiffuse*=0.;reflectedLight.indirectSpecular*=0.;')};m.customProgramCacheKey=()=>'untertage'+(o.map?1:0);return m};
  mat.ub=U({map:TX.beton()});mat.uf=U({map:TX.fliesen('#dfe3e0')});mat.us=U({map:TX.schotter()});mat.up=U({map:TX.bahnsteig()});mat.uw=U({});
  mat.licht=new THREE.MeshBasicMaterial({color:'#fff3d6'});mat.lichtaus=0;
  mat.pool=new THREE.MeshBasicMaterial({map:TX.glow(),color:'#ffcf8c',transparent:true,opacity:0,fog:false,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
  mat.schein=new THREE.PointsMaterial({map:TX.glow(),color:'#ffd9a0',size:3.4,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});
  mat.draht=new THREE.LineBasicMaterial({color:'#23262a'});
  mat.jz=jz;return mat}
// Baumgeometrien
let baumG=null;
function baumGeo(kahl){const r=rng(5);const mk=(n,rx,ry,cy,q)=>{const p=[],no=[],u=[],ix=[];for(let i=0;i<n;i++){let a,b,c,l;do{a=r()*2-1;b=r()*2-1;c=r()*2-1;l=hypot(a,b,c)}while(l>1||l<.35);const x=a*rx,y=cy+b*ry,z=c*rx,w=q*(.75+r()*.6),t=r()*6.28,f=(r()-.5)*1.4;const ux=[cos(t)*w,0,sin(t)*w],vy=[-sin(t)*sin(f)*w,cos(f)*w,cos(t)*sin(f)*w];const k=p.length/3;for(const[su,sv]of[[-1,-1],[1,-1],[1,1],[-1,1]]){p.push(x+ux[0]*su+vy[0]*sv,y+vy[1]*sv,z+ux[2]*su+vy[2]*sv);const nl=hypot(a,b*.9+.35,c);no.push(a/nl,(b*.9+.35)/nl,c/nl);u.push((su+1)/2,(sv+1)/2)}ix.push(k,k+1,k+2,k,k+2,k+3)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(no,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);return g};
  const nad=(()=>{const p=[],no=[],u=[],ix=[];for(let k=0;k<4;k++){const t=k*PI/4,a=cos(t)*2.3,b=sin(t)*2.3,i=p.length/3;p.push(-a,.5,-b,a,.5,b,a,10.5,b,-a,10.5,-b);for(let q=0;q<4;q++)no.push((q%3?a:-a)/3,.5,(q%3?b:-b)/3);u.push(0,0,1,0,1,1,0,1);ix.push(i,i+1,i+2,i,i+2,i+3)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(no,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);return g})();
  const st=new THREE.CylinderGeometry(.10,.2,4.2,6);st.translate(0,2.1,0);
  baumG={laub:[mk(kahl?26:46,2.6,2.7,5.8,kahl?1.7:1.35),mk(kahl?22:40,1.9,3.4,6.2,kahl?1.6:1.25),mk(kahl?14:20,1.0,.9,1.0,.75)],nad,st}}
const seitTyp=t=>t==='S'||t==='E'||t==='W'||t==='Q';
export class Welt{
  constructor(R,scene,opt){this.R=R;this.scene=scene;this.opt=opt;this.dir=opt.dir;this.J=JZ[opt.jz];this.g=new THREE.Group();scene.add(this.g);this.ch=new Map();this.atlas=new TX.Atlas(2048,2048);
    mat.schild=new THREE.MeshStandardMaterial({map:this.atlas.t,roughness:.6,emissive:'#fff',emissiveMap:this.atlas.t,emissiveIntensity:.05,vertexColors:true});mat.uschild=new THREE.MeshBasicMaterial({map:this.atlas.t,vertexColors:true});
    baumGeo(opt.jz==='winter'||opt.jz==='schnee');this.nC=ceil(R.len/CH);this.vor&&this.vor();this.planen();this.kacheln();this.fern();this.nacht=0}
  // ---------- Planung der ganzen Strecke
  planen(){const R=this.R,r=rng(R.L.id.length*977+R.N);this.geb=Array.from({length:this.nC},()=>[]);this.baum=Array.from({length:this.nC},()=>[]);this.lamp=Array.from({length:this.nC},()=>[]);
    const grid=new Map(),key=(a,b)=>a*4096+b,CS=40;
    const obb=(b)=>{const f=[sin(b.h),-cos(b.h)],q=[cos(b.h),sin(b.h)];return{c:[b.x,b.z],a:[f,q],e:[b.w/2,b.d/2]}};
    const sat=(A,B)=>{for(const ax of[...A.a,...B.a]){const d=abs((A.c[0]-B.c[0])*ax[0]+(A.c[1]-B.c[1])*ax[1]);const p=O=>abs(O.a[0][0]*ax[0]+O.a[0][1]*ax[1])*O.e[0]+abs(O.a[1][0]*ax[0]+O.a[1][1]*ax[1])*O.e[1];if(d>=p(A)+p(B)-.05)return false}return true};
    const kreuzfrei=(x,z,m)=>{for(const k of this.kn(x,z)){if(k.ecke){for(const[w,sg]of[[k.ecke.u,1],[k.ecke.v,-1]]){const dx=(x-k.x)*sg,dz=(z-k.z)*sg,l=dx*sin(w)-dz*cos(w),q=abs(dx*cos(w)+dz*sin(w));if(l>-6&&l<130&&q<k.hw+SW+m)return false}}
        else{const h=k.h+PI/2,dx=x-k.x,dz=z-k.z,l=dx*sin(h)-dz*cos(h),q=abs(dx*cos(h)+dz*sin(h));if((k.nur===0||l*k.nur>-3)&&abs(l)<130&&q<k.w+SW-.4+m)return false}}return true};this.kreuzfrei=kreuzfrei;
    const setze=(b)=>{const o=obb(b),f=o.a[0],q=o.a[1];for(const[a,c]of[[0,0],[1,1],[1,-1],[-1,1],[-1,-1],[0,1],[0,-1],[1,0],[-1,0],[.5,1],[-.5,1],[.5,-1],[-.5,-1]]){const x=b.x+f[0]*a*b.w/2+q[0]*c*b.d/2,z=b.z+f[1]*a*b.w/2+q[1]*c*b.d/2;const n=R.nah(x,z,90);if(n){const t=R.typ[n.i];if(t!=='T'&&n.d<R.rw[n.i]+(t==='R'||t==='X'?4:t==='L'?2.2:SW)-.15)return false;if(t==='T'&&n.d<3)return false}if(!kreuzfrei(x,z,.3))return false}
      const cx=floor(b.x/CS),cz=floor(b.z/CS);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const g of grid.get(key(cx+i,cz+j))||[])if(sat(o,g))return false;const k=key(cx,cz);(grid.get(k)||grid.set(k,[]).get(k)).push(o);
      const n=R.nah(b.x,b.z,300);b.y=1e9;for(const[a,c]of[[1,1],[1,-1],[-1,1],[-1,-1]])b.y=min(b.y,R.boden(b.x+f[0]*a*b.w/2+q[0]*c*b.d/2,b.z+f[1]*a*b.w/2+q[1]*c*b.d/2));this.geb[clamp(floor(n.i*DS/CH),0,this.nC-1)].push(b);return true};
    this.frei=(x,z,m)=>{const cx=floor(x/CS),cz=floor(z/CS);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const g of grid.get(key(cx+i,cz+j))||[]){const dx=x-g.c[0],dz=z-g.c[1];if(abs(dx*g.a[0][0]+dz*g.a[0][1])<g.e[0]+m&&abs(dx*g.a[1][0]+dz*g.a[1][1])<g.e[1]+m)return false}return true};
    const tun=s=>R.tunnel.some(u=>s>u.a2+130&&s<u.b2-130);
    if(R.L.id==='4'){for(let k=0;k<5;k++)setze({x:(8.4945-8.5335)*68504+k*62,z:-(52.0376-52.0235)*111320+(k%2)*58,h:.5,w:52,d:19,fl:10,st:5,dach:'f',col:[.86,.86,.84],r:.5})}
    for(const sd of[1,-1])for(let row=0;row<4;row++){let s=20+r()*20;while(s<R.len-20){const i=R.ix(s),e=R.env[i],t=R.typ[i];if(tun(s)){s+=40;continue}
        const o=R.at(s);let w,d,fl,set,gap,st,dach='s',p=1;const side=t==='R'||t==='X'?7:t==='L'?3:SW;
        if(e==='c'){w=13+r()*11;d=12+r()*3;fl=3+floor(r()*3.2);set=row*25+(row?4+r()*6:.1);gap=row?3+r()*14:(r()<.12?5:0);st=[0,0,1,5,0,2][floor(r()*6)];if(row>2)p=.5;if(st===5)dach='f'}
        else if(e==='m'){w=12+r()*9;d=11+r()*2;fl=2+floor(r()*2.6);set=row*27+(row?5+r()*8:r()<.6?.4:2.5+r()*3);gap=r()<.4?.0:3+r()*9;st=[0,1,2,3,1,4][floor(r()*6)];p=row>1?.6:.93;if(st===3){dach='f';w=20.8;fl=4;}}
        else if(e==='w'){w=9+r()*4;d=9+r()*2;fl=1+floor(r()*1.7);set=row*27+4.5+r()*4;gap=6+r()*9;st=[1,2,4,1,7,4,2][floor(r()*7)];if(st===7&&r()<.6)st=4;p=row>2?.4:.86;if(r()<.07&&row){st=3;w=20.8;fl=4;dach='f'}}
        else if(e==='g'){w=24+r()*26;d=18+r()*14;fl=2+floor(r()*2);set=row*52+9+r()*10;gap=12+r()*24;st=r()<.3?5:6;dach='f';p=row>1?0:.8}
        else if(e==='f'){w=14+r()*8;d=11+r()*4;fl=1+floor(r()*1.4);set=18+row*42+r()*60;gap=90+r()*220;st=r()<.5?7:2;p=row<2?.55:.2}
        else if(e==='p'){w=14;d=12;fl=2;set=22+row*30;gap=60+r()*120;st=0;p=row<2?.3:0} else {s+=60;continue}
        if(r()<p){const off=sd*(R.rw[i]+side+set+d/2),pc=R.at(s+w/2,off);if(1/max(1e-6,abs(R.K[i]))>abs(off)*.8||r()<.2){const v=.86+r()*.18,wm=(r()-.5)*.10;let col=st===2?[v,v,v]:[v+wm*.6,v,v-wm*.9];if(st===0&&r()<.5)col=[[.98,.90,.74],[.86,.92,.86],[.93,.82,.76],[.82,.88,.94]][floor(r()*4)];
            setze({x:pc.x,z:pc.z,h:pc.h,w,d,fl,st,dach,col,sd,laden:row===0&&((e==='c'&&r()<.85)||(e==='m'&&r()<.3)),rot:r()<.65,lq:r()<.3,r:r()})}}
        s+=w+gap}}
    // Bäume
    const addB=(x,z,art,sc,m=1.2)=>{const n=R.nah(x,z,260);if(!n)return;const t=R.typ[n.i];if(t!=='T'&&n.d<R.rw[n.i]+m)return;if(R.tief[n.i]>.2&&n.d<R.rw[n.i]+4)return;if(!kreuzfrei(x,z,1.2)||!this.frei(x,z,1.7))return;this.baum[clamp(floor(n.i*DS/CH),0,this.nC-1)].push({x,z,y:R.boden(x,z)-.1,art,sc,c:r()*4|0,ro:r()*6.28})};
    const dichte=this.opt.q>1?1:.6;
    for(let s=8;s<R.len-8;s+=6){const i=R.ix(s),e=R.env[i],t=R.typ[i],rw=R.rw[i];if(tun(s))continue;for(const sd of[1,-1]){const setz=(off,art,sc,j=2)=>{const o=R.at(s+(r()-.5)*6,sd*off);addB(o.x+(r()-.5)*j,o.z+(r()-.5)*j,art,sc)};
        if(e==='l'){for(let k=0;k<7*dichte;k++){const q=rw+3.5+r()*r()*95;setz(q,r()<.3?3:r()<.5?0:1,.9+r()*1.1,5)}if(r()<.6)setz(rw+2.4+r()*2,2,.8+r()*.7)}
        else if(e==='f'){if((s/6|0)%3===0&&r()<.5)setz(rw+2.6,0,.8+r()*.5,.5);if(r()<.18*dichte)setz(30+r()*110,r()<.25?3:0,.8+r()*.8,8);if(r()<.28)setz(rw+3+r()*2,2,.6+r()*.6)}
        else if(e==='p'){for(let k=0;k<2;k++)if(r()<.5*dichte)setz(rw+4+r()*80,r()<.2?3:r()*2|0,.9+r()*.8,8);if((s/6|0)%2===0)setz(rw+SW+1.2,0,.9+r()*.3,.3)}
        else if(e==='w'){if(r()<.4*dichte)setz(rw+SW+2+r()*60,r()<.2?3:r()*2|0,.55+r()*.7,6);if(r()<.55)setz(rw+SW+1.3,2,.5+r()*.35,.6);if(t!=='W'&&(s/6|0)%3===0&&r()<.6)setz(rw+1.0,0,.75+r()*.2,.1)}
        else if(e==='m'){if((s/6|0)%3===0&&r()<.62&&R.stopD[i]>30)setz(rw+1.0,1,.72+r()*.25,.1);if(r()<.22*dichte)setz(rw+18+r()*60,r()*2|0,.7+r()*.6,6)}
        else if(e==='g'){if(r()<.4)setz(rw+SW+2+r()*7,r()<.3?2:0,.7+r()*.5,2)}
        else if(e==='c'){if((s/6|0)%4===0&&r()<.35&&R.stopD[i]>34)setz(rw+1.1,1,.7+r()*.2,.1)}
        if(t==='R'&&r()<.75)setz(R.rw[i]+3.4+r()*4,2,.7+r()*.8)}}
    // Laternen
    for(let s=24,k=0;s<R.len-20;s+=R.bahn?34:32,k++){const i=R.ix(s),t=R.typ[i],e=R.env[i];if(t==='T'||t==='R'||((e==='f'||e==='l')&&(t==='L'||t==='X')))continue;for(const sd of R.bahn?[1,-1]:[k%2?1:-1]){const o=R.at(s,sd*(R.rw[i]+.55));if(!kreuzfrei(o.x,o.z,.2))continue;this.lamp[floor(s/CH)].push({s,sd,x:o.x,z:o.z,y:R.v(R.G,s)+.1,h:o.h})}}
  }
  kn(x,z){if(!this._kg){this._kg=new Map();this.R.kreuz.forEach(k=>{for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){const q=(floor(k.x/50)+a)*4096+floor(k.z/50)+b;(this._kg.get(q)||this._kg.set(q,[]).get(q)).push(k)}})}return this._kg.get(floor(x/50)*4096+floor(z/50))||[]}
  kacheln(){const T=96,R=this.R,seen=new Set();this.kach=Array.from({length:this.nC},()=>[]);for(let i=0;i<R.N;i+=20)for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){const x=floor(R.X[i]/T)+a,z=floor(R.Z[i]/T)+b,k=x+','+z;if(seen.has(k))continue;seen.add(k);const n=R.nah((x+.5)*T,(z+.5)*T,420);if(!n||n.d>330)continue;this.kach[clamp(floor(n.i*DS/CH),0,this.nC-1)].push([x*T,z*T])}}
  bodenfarbe(x,z,n){const J=this.J,g=J.gras,v=.82+.32*noise(x/23,z/23);if(this.opt.jz==='schnee')return[g[0]*(.9+v*.1),g[1]*(.9+v*.1),g[2]*(.9+v*.1)];const e=n?this.R.env[n.i]:'f';
    if(e==='c'&&n.d<70)return[.42*v,.41*v,.40*v];
    if(e==='g'&&n.d<60&&noise(x/50,z/50)>.45)return[.36*v,.36*v,.35*v];
    if(e==='l'&&this.opt.jz!=='sommer')return[g[0]*.8*v,g[1]*.62*v,g[2]*.55*v];
    if((e==='f'||e==='l')&&(!n||n.d>22)){const a=.35,q=x*cos(a)+z*sin(a),p=-x*sin(a)+z*cos(a);const h=hash2(floor(q/150),floor(p/95));const c=C(J.feld[floor(h*4)]);const st=.93+.07*sin(p*1.1);return[c[0]*v*st*1.25,c[1]*v*st*1.25,c[2]*v*st*1.25]}
    return[g[0]*v,g[1]*v,g[2]*v]}
  fern(){const R=this.R;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<R.N;i+=10){x0=min(x0,R.X[i]);x1=max(x1,R.X[i]);z0=min(z0,R.Z[i]);z1=max(z1,R.Z[i])}x0-=3600;x1+=3600;z0-=3600;z1+=3600;const D=120,nx=ceil((x1-x0)/D),nz=ceil((z1-z0)/D),b=new GB();
    for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=x0+i*D,z=z0+j*D,n=R.nah(x,z,420);const hh=R.natur?R.natur(x,z):natur(x,z);let y=hh-3;if(n&&n.d<330)y=min(hh,R.G[n.i])-22;const wald=hh>150||noise(x/420,z/420)>.62;let c=wald?(this.opt.jz==='schnee'?[.52,.56,.58]:this.opt.jz==='sommer'?[.13,.20,.08]:[.21,.17,.12]):this.bodenfarbe(x,z,null).map(v=>v*.62);if(wald)y+=n&&n.d<330?0:9*hash2(i,j);b.v(x,y,z,0,1,0,0,0,c)}
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;b.i.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2)}const g=b.geo();g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}));this.g.add(m);this.fernM=m;
    // Wahrzeichen: Sparrenburg und Fernmeldeturm
    const q=new GB(),q2=new GB();{const x=-30,z=1075,y=(R.natur||natur)(x,z)-2;const st=[.62,.56,.47];q.zyl(x,y+4,z,4.6,4.4,31,20,st);for(let k=0;k<12;k++){const a=k/12*6.28;q.box(x+cos(a)*4.4,y+35,z+sin(a)*4.4,1.2,1.6,1,a,st)}q2.zyl(x,y+35.4,z,3.6,.1,6,16,[.25,.27,.3]);q.box(x+32,y,z+6,26,14,14,.3,st);q.box(x-20,y-4,z+20,60,12,3,1.8,st);for(const[a,b]of[[-38,-14],[40,-22],[46,30],[-34,36]])q.zyl(x+a,y-8,z+b,10,9,17,18,st);q2.box(x+32,y+14,z+6,27,4,9,.3,[.45,.2,.14])}
    {const x=-3781,z=1469,y=natur(x,z);q.zyl(x,y,z,4,2.4,95,14,[.75,.75,.74]);q.zyl(x,y+70,z,8,9,9,20,[.7,.7,.7]);q.zyl(x,y+95,z,.9,.5,48,8,[.8,.25,.2])}
    const mm=new THREE.Mesh(q.geo(),mat.matt);this.g.add(mm);this.g.add(new THREE.Mesh(q2.geo(),mat.matt))}
  // ---------- Abschnitt bauen
  baue(c){const g=this.bauen(c);let r;do r=g.next();while(!r.done);return r.value}
  *bauen(c){const R=this.R,B={},g=new THREE.Group();const b=k=>B[k]||(B[k]=new GB());const s0=c*CH,s1=min(R.len-.01,s0+CH),i0=s0/DS,i1=min(R.N-1,round(s1/DS));const lin=[],pts=[],A=this.atlas;const bahn=R.bahn;
    const P=(i,o,y)=>[R.X[i]+cos(R.H[i])*o,y,R.Z[i]+sin(R.H[i])*o];
    // Band zwischen zwei Querabständen
    const band=(k,i,oa,ob,ya,yb,us,vs,col,cb)=>{const j=i+1,G=b(k);const f=v=>typeof v==='function'?v:()=>v;const A0=f(oa),B0=f(ob),YA=f(ya),YB=f(yb);const a=P(i,A0(i),YA(i)),e=P(i,B0(i),YB(i)),h=P(j,B0(j),YB(j)),d=P(j,A0(j),YA(j));const v0=i*DS/vs,v1=j*DS/vs,u0=us<0?0:A0(i)/us,u1=us<0?1:B0(i)/us;const c0=typeof col==='function'?col(i):col,c1=typeof col==='function'?col(j):col;
      const e1=[e[0]-a[0],e[1]-a[1],e[2]-a[2]],e2=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];let nx=e1[1]*e2[2]-e1[2]*e2[1],ny=e1[2]*e2[0]-e1[0]*e2[2],nz=e1[0]*e2[1]-e1[1]*e2[0];const l=hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;const q=G.v(...a,nx,ny,nz,u0,v0,c0);G.v(...e,nx,ny,nz,u1,v0,c0);G.v(...h,nx,ny,nz,u1,v1,c1);G.v(...d,nx,ny,nz,u0,v1,c1);G.i.push(q,q+1,q+2,q,q+2,q+3)};
    const gY=o=>i=>R.G[i]+o,tY=o=>i=>R.Y[i]+o,rw=(o,m=1)=>i=>m*(R.rw[i]+o),tz=(o,m=1)=>i=>m*(R.tz[i]+o);
    const G0=this.J.gras,grey=[.95,.95,.95];const kante=[.78,.77,.74];
    const inKreuz=(s,m=0)=>R.kreuz.find(k=>abs(k.s-s)<k.w+m+(k.ecke?7:0));
    const cq=R.l1?i=>R.cc[i]:()=>1.65,tr=R.l1?(m,o)=>i=>R.of[m][i]+o:(m,o)=>i=>m*cq(i)+o,swm=m=>R.l1?(m>0?i=>R.swR[i]:i=>R.swL[i]):()=>SW,L1=R.l1;
    const helle=i=>{const s=i*DS;if(R.plat[i]>.55&&R.typ[i]==='T'&&R.stopD[i]<60)return .93;const q=abs(((s%12)+12)%12-6)/6;let v=.17+.34*q*q*q;for(const u of R.tunnel){v+=.55*max(0,1-abs(s-u.a2)/45)*this.tagU()+.55*max(0,1-abs(s-u.b2)/45)*this.tagU()}if(R.stopD[i]<95&&R.typ[i]==='T'&&R.stops.some(q=>q.u&&abs(q.s-s)<95))v+=.45*(1-smooth((R.stopD[i]-45)/45));return min(.95,v)};
    for(let i=i0;i<i1;i++){yield;if(L1&&(i*DS<R.J0||i*DS>=R.JE))continue;const t=R.typ[i],e=R.env[i],s=i*DS,ob=t==='T'&&!(L1&&s<R.TS[1]+4)&&R.tunnel.some(u=>(s-u.a2<110&&s>=u.a2-2)||(u.b2-s<110&&s<=u.b2+2)),kr=t==='T'?null:inKreuz(s+1);
      if(bahn){if(L1&&t!=='T')band('flach',i,tz(0,-1),tz(0),tY(-.2),tY(-.2),2,2,[.5,.48,.45]);
        if(t==='T'&&L1){}else if(t==='T'){const hw=i=>L1?R.cc[i]+2.25:lerp(4.15,7.7,smooth((R.plat[i]-.25)/.6)),hh=i=>lerp(5.0,5.6,R.plat[i]);const gr=(f)=>i=>{const v=helle(i)*f;return[v,v*.985,v*.94]};
          band('us',i,i=>-hw(i),i=>hw(i),tY(-.16),tY(-.16),2.6,2.6,gr(.42));for(const m of[1,-1])band('us',i,tr(m,-1.3),tr(m,1.3),tY(-.12),tY(-.12),-1,2.6,gr(.75));
          const st=R.plat[i]>.8&&R.stopD[i]<60;const wm=st?'uf':'ub';
          const wand=(m)=>{const G=b(wm),j=i+1;const a=P(i,m*hw(i),R.Y[i]-.2),d=P(j,m*hw(j),R.Y[j]-.2),f=P(j,m*hw(j),R.Y[j]+hh(j)),h=P(i,m*hw(i),R.Y[i]+hh(i));const us=st?1.5:4,vt=st?3.6:1.35,u0=s/us,u1=(s+2)/us,c0=gr(.86)(i),c1=gr(.86)(j);const n0=G.v(...a,0,0,0,u0,0,c0);G.v(...d,0,0,0,u1,0,c1);G.v(...f,0,0,0,u1,vt,c1);G.v(...h,0,0,0,u0,vt,c0);if(m>0)G.i.push(n0,n0+2,n0+1,n0,n0+3,n0+2);else G.i.push(n0,n0+1,n0+2,n0,n0+2,n0+3)};wand(1);wand(-1);
          {const G=b('ub'),j=i+1,c0=gr(.62)(i),c1=gr(.62)(j);const a=P(i,-hw(i),R.Y[i]+hh(i)),d=P(i,hw(i),R.Y[i]+hh(i)),f=P(j,hw(j),R.Y[j]+hh(j)),h=P(j,-hw(j),R.Y[j]+hh(j));const n0=G.v(...a,0,-1,0,0,s/5,c0);G.v(...d,0,-1,0,2,s/5,c0);G.v(...f,0,-1,0,2,(s+2)/5,c1);G.v(...h,0,-1,0,0,(s+2)/5,c1);G.i.push(n0,n0+2,n0+1,n0,n0+3,n0+2)}
          if(st)for(const m of[1,-1]){const o=R.at(s+1,m*(L1?2:4.6));b('uw').box(o.x,o.y+5.15,o.z,.35,.12,1.85,o.h,[1,.98,.93],{boden:1})}
          else if(s%12===6)for(const m of[1,-1]){const o=R.at(s,m*(hw(i)-.08));b('uw').box(o.x,o.y+3.1,o.z,.12,.22,1.1,o.h,[1,.95,.8],{boden:1})}
          for(const m of[1,-1])band('uw',i,tr(m,-.55),tr(m,-.45),tY(5-.35),tY(5-.35),1,1,[.1,.1,.1]);
        } else if(t==='S'){for(const m of[1,-1])band('gleisasph',i,tr(m,-1.3),tr(m,1.3),tY(-.01),tY(-.01),-1,5,kr?grey:[1.08,1.06,1.04]);band('asphalt',i,tr(-1,1.3),tr(1,-1.3),tY(-.01),tY(-.01),5,5,grey);}
        else if(t==='E'&&!kr){const gl='schotter';for(const m of[1,-1]){band(gl,i,tr(m,-1.3),tr(m,1.3),tY(gl==='schotter'?-.1:-.03),tY(gl==='schotter'?-.1:-.03),-1,2.6,gl==='schotter'?W:G0)}band(gl==='schotter'?'schotter':'gras',i,tr(-1,1.3),tr(1,-1.3),tY(-.08),tY(-.08),2.6,2.6,gl==='schotter'?[.9,.9,.9]:G0);}
        else if(kr){band('asphalt',i,tz(0,-1),tz(0),tY(-.015),tY(-.015),5,5,grey)}
        else{for(const m of[1,-1])band('schotter',i,tr(m,-1.3),tr(m,1.3),tY(-.12),tY(-.12),-1,2.6,W);band('flach',i,tr(-1,1.3),tr(1,-1.3),tY(-.12),tY(-.12),2,2,[.6,.57,.53])}
        // seitlicher Rest der Gleiszone
        if(t!=='T'&&!kr){for(const m of[1,-1]){const a=m>0?tr(1,1.3):tz(0,-1),d=m>0?tz(0):tr(-1,-1.3);if(t==='S')band('asphalt',i,a,d,tY(-.01),tY(-.01),5,5,grey);else if(t==='E')band('flach',i,a,d,tY(-.06),tY(-.06),2.6,2.6,[.6,.58,.54]);else band('flach',i,a,d,tY(-.13),tY(-.13),2,2,[.58,.55,.5])}
          if(t==='E')for(const m of[1,-1])band('beton',i,m>0?tz(-.12):tz(.06,-1),m>0?tz(.06):tz(-.12,-1),gY(.1),gY(.1),3,3,kante)}
        // Schienen
        if(!(L1&&t==='T'))for(const m of[1,-1])for(const q of[-.5,.5]){if(t==='S'||kr){const w=q>0?-1:1;band('matt',i,tr(m,q+(w>0?.036:-.082)),tr(m,q+(w>0?.082:-.036)),tY(.004),tY(.004),1,1,[.05,.05,.055])}else if(t!=='T'&&s%2===0&&i%1===0)for(const w of[-1,1]){const o=R.of?R.of[m][i]:m*1.65,p=P(i,o+q+w*.1,R.Y[i]-.055);b('matt').box(p[0],p[1],p[2],.09,.045,.16,R.H[i],[.20,.15,.12])}band(t==='T'?'uw':'schiene',i,tr(m,q-.035),tr(m,q+.035),L1?i=>R.Y[i]+.012-q*R.ca[m][i]:tY(.012),L1?i=>R.Y[i]+.012-q*R.ca[m][i]:tY(.012),1,1,t==='T'?(i=>{const v=.10+helle(i)*.34;return[v,v,v]}):W);if(t==='R'||t==='Q')for(const w of[-1,1])band('matt',i,tr(m,q+(w>0?.035:-.07)),tr(m,q+(w>0?.07:-.035)),w>0?i=>R.Y[i]+.012-(L1?q*R.ca[m][i]:0):tY(-.14),w>0?tY(-.14):i=>R.Y[i]+.012-(L1?q*R.ca[m][i]:0),1,1,[.23,.15,.1])}
        if(t==='S'||t==='E'||t==='Q'||ob){for(const m of[1,-1])band('asphalt',i,m>0?tz(0):rw(0,-1),m>0?rw(0):tz(0,-1),gY(-.02),gY(-.02),5,5,grey);if(ob)band('asphalt',i,tz(0,-1),tz(0),gY(-.02),gY(-.02),5,5,grey);
          if(L1&&t==='E'&&!kr&&s%12<6)for(const m of[1,-1])band('weiss',i,i=>m*(R.tz[i]+3.45)-.06,i=>m*(R.tz[i]+3.45)+.06,gY(-.005),gY(-.005),1,1,W);
          if(t==='S'&&!kr&&s%12<8)for(const m of[1,-1])band('weiss',i,i=>m*R.tz[i]-.06,i=>m*R.tz[i]+.06,gY(-.005),gY(-.005),1,1,W)}
        if(t==='Q'){for(const m of[1,-1]){const G=b('beton'),j=i+1,x=k=>m*(R.tz[k]-.0);const a=P(i,x(i),R.Y[i]-.2),d=P(j,x(j),R.Y[j]-.2),f=P(j,x(j),R.G[j]+1),h=P(i,x(i),R.G[i]+1);const u=[[s/5,0],[(s+2)/5,0],[(s+2)/5,(R.tief[j]+1.2)/5],[s/5,(R.tief[i]+1.2)/5]];if(m<0)G.quad(a,d,f,h,...u,W);else G.quad(d,a,h,f,u[1],u[0],u[3],u[2],W);
            const x2=k=>m*(R.tz[k]+.28);const a2=P(i,x2(i),R.G[i]-.1),d2=P(j,x2(j),R.G[j]-.1),f2=P(j,x2(j),R.G[j]+1),h2=P(i,x2(i),R.G[i]+1);if(m<0)G.quad(d2,a2,h2,f2,...u,W);else G.quad(a2,d2,f2,h2,...u,W);band('beton',i,m>0?tz(0):tz(.28,-1),m>0?tz(.28):tz(0,-1),gY(1),gY(1),5,5,[1.1,1.1,1.1])}}
      } else {
        band('asphalt',i,rw(0,-1),rw(0),gY(0),gY(0),5,5,t==='W'?[1.05,1.05,1.05]:grey);
        if(!kr){const m1=(o,w)=>band('weiss',i,i=>(typeof o==='function'?o(i):o)-w,i=>(typeof o==='function'?o(i):o)+w,gY(.008),gY(.008),1,1,W);
          if(t==='X'){for(const m of[1,-1]){m1(m*1.7,.07);m1(m*9,.1);if(s%18<6)m1(m*5.35,.07)}band('gras',i,-1.2,1.2,gY(.06),gY(.06),2.6,2.6,G0)}
          else{if(t==='L'?(s%12<4):(s%9<3)&&t!=='W')m1(0,.06);if(t==='L'){for(const m of[1,-1])m1(i=>m*(min(R.rw[i],3.6)-.18),.06)}
            if(t==='S'){for(const m of[1,-1])if(s%4<2)m1(m*3.55,.05)}}}
      }
      // Gehweg / Bankett
      if(t!=='T'||ob){for(const m of[1,-1]){const geh=t!=='R'&&t!=='X'&&t!=='L',sw=swm(m);const sg=(a,d)=>m>0?[a,d]:[d,a];let ko=null;if(kr){const nur=kr.nur||0;ko=nur===0||nur===m||kr.ecke}
          if(geh&&!ko){const[a,d]=sg(rw(0,m),k=>m*(R.rw[k]+sw(k)));band(e==='c'?'pflaster':'platten',i,a,d,gY(.12),gY(.12),2.6,2.6,W);const[a2,d2]=sg(rw(-.02,m),rw(.14,m));band('beton',i,a2,d2,gY(.125),gY(.125),2,2,[1.12,1.12,1.1]);
            const G=b('beton'),j=i+1,p=P(i,m*(R.rw[i]-.02),R.G[i]-.05),q=P(j,m*(R.rw[j]-.02),R.G[j]-.05),q2=P(j,m*(R.rw[j]-.02),R.G[j]+.125),p2=P(i,m*(R.rw[i]-.02),R.G[i]+.125);if(m<0)G.quad(p,q,q2,p2,[0,0],[.5,0],[.5,.05],[0,.05],[.9,.9,.88]);else G.quad(q,p,p2,q2,[.5,0],[0,0],[0,.05],[.5,.05],[.9,.9,.88])}
          else if(ko&&geh){const[a,d]=sg(rw(0,m),k=>m*(R.rw[k]+sw(k)+.2));band('asphalt',i,a,d,gY(0),gY(0),5,5,grey)}
          const w0f=geh?sw:()=>0,wm=k=>{const w0=w0f(k);const im=-m*R.K[k]>0?0:0;const r=1/max(1e-5,abs(R.K[k])),inn=(R.K[k]*m)>0;let w=R.rw[k]+w0+10;if(inn)w=min(w,max(R.rw[k]+w0+.4,r*.86));return w};
          const fy=k=>{const p=P(k,m*wm(k),0);return R.boden(p[0],p[2])-.55};const base=geh?.1:-.02;const fc=k=>{const c=this.bodenfarbe(...[P(k,m*(R.rw[k]+w0f(k)+3),0)].flatMap(p=>[p[0],p[2]]),{i:k,d:R.rw[k]+4});return c};
          const mid=k=>R.rw[k]+w0f(k)+ (wm(k)-R.rw[k]-w0f(k))*.45;const my=k=>{const p=P(k,m*mid(k),0);return R.boden(p[0],p[2])+(geh?.06:-.06)};const mk=L1?'boden':(e==='c'&&geh)?'pflaster':'gras',mc=mk==='pflaster'?[.92,.92,.9]:fc;
          const G1=(oa,od,ya,yd)=>{const[a,d]=sg(k=>m*oa(k),k=>m*od(k));const[y1,y2]=m>0?[ya,yd]:[yd,ya];band(mk,i,a,d,y1,y2,mk==='pflaster'?2.6:3.2,mk==='pflaster'?2.6:3.2,mc)};if(!(ko&&!kr.ecke)||t==='R'){G1(k=>R.rw[k]+w0f(k),mid,gY(base),my);G1(mid,wm,my,fy)}else{G1(k=>R.rw[k]+w0f(k),mid,gY(-.06),k=>my(k)-.12);G1(mid,wm,k=>my(k)-.12,k=>fy(k)-.1)}}}
      // Fahrdraht
      if(bahn&&t!=='T'){for(const m of[1,-1]){const ca=m*cq(i),ce=m*cq(i+1),a=P(i,ca,R.Y[i]+5.45),d=P(i+1,ce,R.Y[i+1]+5.45);if(L1){const f1=R.of[m][i],f2=R.of[m][i+1];a.splice(0,3,...P(i,f1,R.Y[i]+this.dh1(i)));d.splice(0,3,...P(i+1,f2,R.Y[i+1]+this.dh1(i+1)))}lin.push(...a,...d);if(t==='E'||t==='R'){const f=q=>{const w=((q*DS)%36)/36;return .28+2.6*(w-.5)**2};lin.push(...P(i,ca,R.Y[i]+5.45+f(i)),...P(i+1,ce,R.Y[i+1]+5.45+(((i+1)*DS)%36===0?.93:f(i+1))));if(s%12===0)lin.push(...a,...P(i,ca,R.Y[i]+5.45+f(i)))}}}
      if(bahn&&s%36===0&&(t==='E'||t==='R')&&!kr&&!(L1&&(cq(i)>2.2||R.stopD[i]<40||(R.L.l1.ml||[]).some(q=>abs(q-s)<19)))){const ab=L1?R.of[1][i]-R.of[-1][i]:3.3,mi=L1?(R.of[1][i]+R.of[-1][i])/2:0,H1=L1?this.huelleAn(s):0;if(!L1||ab>=H1+.42){const o=R.at(s,mi);b('metall').box(o.x,o.y-.2,o.z,.2,7,.2,o.h,[.28,.36,.33]);b('metall').box(o.x,o.y+6.35,o.z,3.9,.08,.08,o.h,[.28,.36,.33],{boden:1})}else{const q=R.of[1][i]+2.15,o=R.at(s,q),m=R.at(s,(q+R.of[-1][i]-.4)/2);b('metall').box(o.x,o.y-.2,o.z,.2,7,.2,o.h,[.28,.36,.33]);b('metall').box(m.x,o.y+6.35,m.z,q-R.of[-1][i]+.4,.09,.09,o.h,[.28,.36,.33],{boden:1})}}
    }
    const pool=[];yield*this.kreuzungen(c,b,P);yield;yield*this.halte(c,b,P,g,pts,pool);yield;this.schilder(c,b);yield;yield*this.haeuser(c,b);yield*this.terrain(c,b);yield;if(L1){yield*this.schleifen(c,b,lin);yield;yield*this.roehre(c,b);yield;yield*this.neben(c,b,lin);yield;yield*this.einzel(c,b,lin,pts);yield;if(this.opt.q>1)yield*this.kleines(c,b);yield}
    // Portale
    if(!L1)for(const u of R.tunnel)for(const[s,m]of[[u.a2,1],[u.b2,-1]]){let i=R.ix(s);while(R.typ[i]!=='T')i+=m;while(R.typ[i-m]==='T')i-=m;if(floor(i*DS/CH)!==c)continue;const o=R.at(i*DS),y=o.y;const w=R.tz[i],pw=L1?R.cc[i]+2.25:4.15;for(const q of[1,-1]){const p=R.at(i*DS,q*(pw+(w+1.2-pw)/2));b('beton').box(p.x,y-.2,p.z,w+1.2-pw,R.tief[i]+1.3,.5,o.h,W)}b('beton').box(o.x,y+4.95,o.z,2*w+2.4,R.tief[i]+1.05-4.95,.6,o.h,W,{boden:1})}
    // Laternen
    for(const l of this.lamp[c]){const h=8,f=l.sd;const ar=[cos(l.h)*-f,sin(l.h)*-f];b('metall').zyl(l.x,l.y,l.z,.09,.06,h,6,[.42,.45,.46]);b('metall').box(l.x+ar[0]*.9,l.y+h,l.z+ar[1]*.9,1.9,.07,.09,l.h,[.42,.45,.46],{boden:1});b('metall').box(l.x+ar[0]*1.9,l.y+h-.04,l.z+ar[1]*1.9,.75,.12,.3,l.h,[.34,.36,.38],{boden:1});b('lampe').box(l.x+ar[0]*1.9,l.y+h-.08,l.z+ar[1]*1.9,.6,.05,.22,l.h,W,{boden:1});pts.push(l.x+ar[0]*1.9,l.y+h-.1,l.z+ar[1]*1.9);const i=R.ix(l.s),o=R.rw[i]-2.2;pool.push([l.s,f*o]);
      if(R.bahn&&R.typ[i]==='S'&&l.sd>0){const q=R.at(l.s,-R.rw[i]-.55);lin.push(l.x,l.y+6.9,l.z,...P(i,cq(i),R.Y[i]+5.6),...P(i,cq(i),R.Y[i]+5.6),...P(i,-cq(i),R.Y[i]+5.6),...P(i,-cq(i),R.Y[i]+5.6),q.x,l.y+6.9,q.z)}}
    if(pool.length){const G=b('pool');for(const[s,o,st]of pool){const n=5,w=st?9:12.5;for(let a=0;a<n;a++){const sa=clamp(s-w+a*2*w/n,0,R.len-1),sb=clamp(s-w+(a+1)*2*w/n,0,R.len-1);const y=q=>st?R.v(R.Y,q)+.92:R.v(R.G,q)+.14;const e=(st?[-1.7,1.35]:[-w*.75,w*.75]).map(d=>[R.at(sa,o+d),R.at(sb,o+d)]);G.quad([e[0][0].x,y(sa),e[0][0].z],[e[1][0].x,y(sa),e[1][0].z],[e[1][1].x,y(sb),e[1][1].z],[e[0][1].x,y(sb),e[0][1].z],[0,a/n],[1,a/n],[1,(a+1)/n],[0,(a+1)/n],W)}}}
    // Zusammensetzen
    for(const k in B){if(!B[k].i.length)continue;yield;const mk=k==='lampe'?mat.licht:mat[k];const m=new THREE.Mesh(B[k].geo(),mk);m.name=k;m.receiveShadow=!k.startsWith('u')&&k!=='pool'&&k!=='glas';m.castShadow=/^f\d|dach|metall|matt|laden/.test(k);if(k==='pool'||k==='glas')m.renderOrder=k==='pool'?2:5;g.add(m);if(k==='lampe')m.userData.lampe=1}
    if(lin.length){const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(lin,3));g.add(new THREE.LineSegments(lg,mat.draht))}
    if(pts.length){const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));const p=new THREE.Points(pg,mat.schein);p.renderOrder=6;g.add(p)}
    // Bäume
    yield;const by=[[],[],[],[]];for(const t of this.baum[c])by[t.art].push(t);const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),U=new THREE.Vector3(0,1,0),V=new THREE.Vector3(),Sc=new THREE.Vector3();const st=[];
    by.forEach((l,a)=>{if(!l.length)return;const im=new THREE.InstancedMesh(a===3?baumG.nad:baumG.laub[a],a===3?mat.nadel:mat.laub,l.length);l.forEach((t,k)=>{M.compose(V.set(t.x,t.y,t.z),Q.setFromAxisAngle(U,t.ro),Sc.setScalar(t.sc));im.setMatrixAt(k,M);const c=new THREE.Color(a===3?'#8fa98a':this.J.laub[t.c]);im.setColorAt(k,c);if(a!==2)st.push(t)});im.castShadow=this.opt.q>1;im.receiveShadow=false;g.add(im)});
    if(st.length){const im=new THREE.InstancedMesh(baumG.st,mat.stamm,st.length);st.forEach((t,k)=>{M.compose(V.set(t.x,t.y,t.z),Q.setFromAxisAngle(U,t.ro),Sc.setScalar(t.sc));im.setMatrixAt(k,M)});g.add(im)}
    g.traverse(o=>{if(o.geometry&&!o.isInstancedMesh)o.geometry.computeBoundingSphere();if(o.isInstancedMesh)o.computeBoundingSphere();o.matrixAutoUpdate=false});
    this.g.add(g);return g}
  tagU(){return this.nacht>.5?.1:1}
  *kreuzungen(c,b,P){const R=this.R;for(const k of R.kreuz){yield;if(floor(k.s/CH)!==c)continue;const i=R.ix(k.s),y=R.G[i];
      const arm=(x,z,h,L,w,ab,geh=true)=>{const n=24,f=[sin(h),-cos(h)],q=[cos(h),sin(h)];const yy=t=>{const px=x+f[0]*t,pz=z+f[1]*t;return t<ab+9?lerp(y-.035,R.boden(px,pz)+.05,smooth((t-ab)/9)):R.boden(px,pz)+.05};
        for(let a=0;a<n;a++){const t0=ab+(L-ab)*a/n,t1=ab+(L-ab)*(a+1)/n,y0=yy(t0),y1=yy(t1);const p=(t,o,yy)=>[x+f[0]*t+q[0]*o,yy,z+f[1]*t+q[1]*o];b('asphalt').quad(p(t0,-w,y0),p(t0,w,y0),p(t1,w,y1),p(t1,-w,y1),[-w/5,t0/5],[w/5,t0/5],[w/5,t1/5],[-w/5,t1/5],[.95,.95,.95]);
          if(geh)for(const m of[1,-1]){const A=m*w,B=m*(w+1.9),[o0,o1]=m>0?[A,B]:[B,A];b('platten').quad(p(t0,o0,y0+.12),p(t0,o1,y0+.12),p(t1,o1,y1+.12),p(t1,o0,y1+.12),[o0/2.6,t0/2.6],[o1/2.6,t0/2.6],[o1/2.6,t1/2.6],[o0/2.6,t1/2.6],W)}
          if(w>4&&a%2===0&&a>1){b('weiss').quad(p(t0,-.06,y0+.015),p(t0,.06,y0+.015),p(t1,.06,y1+.015),p(t1,-.06,y1+.015),[0,0],[1,0],[1,1],[0,1],W)}}
        if(k.sig&&!k.bue){const t=ab+2.4,yy0=yy(t)+.02,p=(t,o)=>[x+f[0]*t+q[0]*o,yy(t)+.02,z+f[1]*t+q[1]*o];b('weiss').quad(p(t,-w+.3),p(t,-.2),p(t+.45,-.2),p(t+.45,-w+.3),[0,0],[1,0],[1,1],[0,1],W)}};
      if(k.ecke){arm(k.x,k.z,k.ecke.u,120,max(3.3,min(5,k.hw)),k.hw+3);arm(k.x,k.z,k.ecke.v+PI,120,max(3.3,min(5,k.hw)),k.hw+3);
        {const n=16,w=k.hw+9;const G=b('asphalt');for(let a=0;a<n;a++){const A=a/n*6.283,B=(a+1)/n*6.283;G.tri([k.x,y-.03,k.z],[k.x+cos(B)*w,y-.03,k.z+sin(B)*w],[k.x+cos(A)*w,y-.03,k.z+sin(A)*w],[0,0],[cos(B)*w/5,sin(B)*w/5],[cos(A)*w/5,sin(A)*w/5],[.95,.95,.95])}}}
      else{for(const m of[1,-1])if(k.nur===0||k.nur===m)arm(k.x,k.z,k.h+m*PI/2,120,k.w,R.rw[i]-.3,!k.bue)}
      // Zebrastreifen-Haltlinien
      if(k.sig){for(const[s,m]of[[k.s-(k.w+(k.ecke?13:5)),1],[k.s+(k.w+(k.ecke?13:5)),-1]]){const j=R.ix(s);const o0=R.bahn?R.tz[j]+.2:.15,o1=R.bahn?R.rw[j]-.2:min(R.rw[j],5.3)-.2;const a=R.at(s,m*o0),d=R.at(s,m*o1),e=R.at(s+m*.45,m*o1),f=R.at(s+m*.45,m*o0),yy=R.v(R.G,s)+.012;b('weiss').quad([a.x,yy,a.z],[d.x,yy,d.z],[e.x,yy,e.z],[f.x,yy,f.z],[0,0],[1,0],[1,1],[0,1],W);
            if(!k.bue&&!k.ecke){const z0=s+m*1.4;for(let o=-R.rw[j]+.4;o<R.rw[j]-.5;o+=1){if(R.bahn&&abs(o)<R.tz[j]&&R.typ[j]==='E')continue;const p=[R.at(z0,o),R.at(z0,o+.5),R.at(z0+m*2.6,o+.5),R.at(z0+m*2.6,o)];const q=p.map(p=>[p.x,yy,p.z]);if(m>0)b('weiss').quad(...q,[0,0],[1,0],[1,1],[0,1],W);else b('weiss').quad(q[3],q[2],q[1],q[0],[0,0],[1,0],[1,1],[0,1],W)}}}}
      if(k.bue){for(const m of[1,-1]){const o=R.at(k.s+m*4.6,m*(R.rw[i]+1.2));b('metall').zyl(o.x,o.y-.2,o.z,.06,.06,3.2,6,[.8,.8,.8]);for(const q of[.8,-.8]){}b('matt').box(o.x,o.y+2.6,o.z,.12,.9,.05,o.h+PI/2,[.85,.1,.1])}}}}
  schildQ(b,x,y,z,h,w,hh,q,m='schild'){ // sichtbar von hinten gesehen (Fahrtrichtung h)
    const r=[cos(h),sin(h)],G=b(m);G.quad([x-r[0]*w/2,y,z-r[1]*w/2],[x+r[0]*w/2,y,z+r[1]*w/2],[x+r[0]*w/2,y+hh,z+r[1]*w/2],[x-r[0]*w/2,y+hh,z-r[1]*w/2],[q.u0,q.v0],[q.u1,q.v0],[q.u1,q.v1],[q.u0,q.v1],W)}
  *halte(c,b,P,g,pts,pool){const R=this.R,A=this.atlas,L=R.L;for(const st of R.stops){yield;if(floor(st.s/CH)!==c)continue;const i=R.ix(st.s);
      const nm=(q=512)=>A.get('n'+st.name,512,72,(g,w,h)=>{g.fillStyle='#14386b';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.textBaseline='middle';let f=46;do{g.font=`600 ${f}px "Barlow Semi",Barlow,sans-serif`;f--}while(g.measureText(st.name).width>w-30);g.textAlign='center';g.fillText(st.name,w/2,h/2+2)});
      const H=A.get('H',128,128,(g)=>{g.fillStyle='#f3c70b';g.fillRect(0,0,128,128);g.fillStyle='#12703a';g.beginPath();g.arc(64,64,62,0,7);g.fill();g.fillStyle='#f3c70b';g.beginPath();g.arc(64,64,52,0,7);g.fill();g.fillStyle='#12703a';g.font='700 88px Barlow,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('H',64,70)});
      const li=A.get('L',128,72,(g,w,h)=>{g.fillStyle=L.farbe;g.fillRect(0,0,w,h);g.fillStyle=L.dunkel?'#111':'#fff';g.font='700 56px Barlow,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(L.id,w/2,h/2+3)});
      if(R.bahn){const u=st.u,hl=38,mt=u?'up':'steig',gr=u?[.86,.85,.82]:W;for(const m of[1,-1]){
          for(let s=st.s-hl;s<st.s+hl-.1;s+=2){const j=R.ix(s),k=j+1;const y=q=>R.Y[q]+.9;const p=(q,o,yy)=>P(q,m*o,yy);const in0=3.0,ou=u?7.7:6.05;const Q=(a,d,e,f,mm,cl,uv)=>m>0?b(mm).quad(a,d,e,f,...uv,cl):b(mm).quad(d,a,f,e,uv[1],uv[0],uv[3],uv[2],cl);
            const uv=(a,d)=>[[a/2.6,s/2.6],[d/2.6,s/2.6],[d/2.6,(s+2)/2.6],[a/2.6,(s+2)/2.6]];
            Q(p(j,in0,y(j)),p(j,ou,y(j)),p(k,ou,y(k)),p(k,in0,y(k)),mt,gr,uv(in0,ou));
            Q(p(j,in0,y(j)+.006),p(j,in0+.12,y(j)+.006),p(k,in0+.12,y(k)+.006),p(k,in0,y(k)+.006),u?'uw':'weiss',u?[.95,.95,.9]:W,uv(0,1));
            Q(p(j,in0+.62,y(j)+.006),p(j,in0+.92,y(j)+.006),p(k,in0+.92,y(k)+.006),p(k,in0+.62,y(k)+.006),u?'uw':'weiss',u?[.9,.9,.86]:[.86,.86,.82],uv(0,1));
            Q(p(k,in0,R.Y[k]-.15),p(j,in0,R.Y[j]-.15),p(j,in0,y(j)),p(k,in0,y(k)),u?'ub':'beton',u?[.5,.5,.48]:W,uv(0,1));
            if(!u){Q(p(j,ou,R.G[j]-.1),p(k,ou,R.G[k]-.1),p(k,ou,y(k)),p(j,ou,y(j)),'beton',W,uv(0,1));
              b('glas').quad(...(m>0?[p(j,ou-.05,y(j)+.15),p(k,ou-.05,y(k)+.15),p(k,ou-.05,y(k)+1.1),p(j,ou-.05,y(j)+1.1)]:[p(k,ou-.05,y(k)+.15),p(j,ou-.05,y(j)+.15),p(j,ou-.05,y(j)+1.1),p(k,ou-.05,y(k)+1.1)]),[0,0],[1,0],[1,1],[0,1],W);const o=R.at(s,m*(ou-.05));b('metall').box(o.x,o.y+.9,o.z,.05,1.2,.05,o.h,[.5,.53,.55])}
          }
          for(const e of[1,-1]){const s=st.s+e*hl,o=R.at(s,m*((3+(u?7.7:6.05))/2)),w=(u?7.7:6.05)-3;if(!u){const p=(t,q,y)=>{const a=R.at(s+e*t,m*q);return[a.x,a.y+y,a.z]};const a=p(0,3,.9),d=p(0,6.05,.9),f=p(7,6.05,-.02),h=p(7,3,-.02);(m*e>0)?b('steig').quad(a,d,f,h,[0,0],[1,0],[1,3],[0,3],W):b('steig').quad(d,a,h,f,[1,0],[0,0],[0,3],[1,3],W);for(const q of[3,6.05]){const t1=p(0,q,.9),t2=p(7,q,-.05),t3=p(0,q,-.1);b('beton').tri(t1,t2,t3,[0,1],[3,0],[0,0],W);b('beton').tri(t1,t3,t2,[0,1],[0,0],[3,0],W)}}
            else b('ub').box(o.x,o.y-.1,o.z,w,1,.2,o.h,[.4,.4,.39])}
          // Schilder, Dach, Bänke
          for(const q of[-24,-8,8,24]){const s=st.s+q;if(u){for(const f of[0,PI]){const o=R.at(s,m*7.62);const h=R.at(s).h;const nq=nm();
                const oo=R.at(s,m*5.4);this.schildQ(b,oo.x,oo.y+3.35,oo.z,oo.h+f,2.7,.4,nq,'uschild')}const oo=R.at(s,m*5.4);b('uw').box(oo.x,oo.y+3.75,oo.z,2.7,.04,.05,oo.h,[.3,.3,.3],{boden:1});b('uw').box(oo.x,oo.y+3.78,oo.z,.05,1.5,.05,oo.h,[.35,.35,.35]);
              const w=R.at(s+6,m*7.62),nq=nm(),h=w.h+(m>0?PI/2:-PI/2);const r=[cos(h),sin(h)];this.schildQ(b,w.x,w.y+2.2,w.z,h,3.4,.5,nq,'uschild');const bk=R.at(s+6,m*7.2);b('uw').box(bk.x,bk.y+1.3,bk.z,.5,.07,3,bk.h,[.32,.36,.4],{boden:1});b('uw').box(bk.x,bk.y+.9,bk.z,.1,.4,2.6,bk.h,[.2,.22,.24])}
            else if(abs(q)<10){const o=R.at(s,m*5.0);b('metall').box(o.x,o.y+3.5,o.z,2.6,.12,11,o.h,[.52,.56,.58],{boden:1});b('lampe').box(o.x,o.y+3.44,o.z,.14,.05,9.5,o.h,W,{boden:1});for(const e of[-3.5,0,3.5]){const q3=R.at(s+e,m*5);pts.push(q3.x,q3.y+3.3,q3.z)}pool.push([s,m*4.7,R.Y]);for(const e of[-4.6,0,4.6]){const p=R.at(s+e,m*5.75);b('metall').box(p.x,p.y+.9,p.z,.12,2.6,.12,p.h,[.35,.39,.42])}const p=R.at(s,m*5.6);b('matt').box(p.x,p.y+1.35,p.z,.45,.06,4,p.h,[.55,.38,.22],{boden:1});b('metall').box(p.x,p.y+.9,p.z,.08,.45,3.4,p.h,[.3,.32,.34]);
              for(const f of[0,PI]){this.schildQ(b,R.at(s-5.4,m*4.9).x,o.y+3.0,R.at(s-5.4,m*4.9).z,o.h+f,2.6,.38,nm())}}
            else{const p=R.at(s,m*5.7);b('metall').box(p.x,p.y+.9,p.z,.08,2.9,.08,p.h,[.35,.39,.42]);for(const f of[0,PI]){this.schildQ(b,p.x,p.y+3.0,p.z,p.h+f,1.9,.29,nm());this.schildQ(b,p.x,p.y+3.36,p.z,p.h+f,.55,.55,H)}}}
          if(!u){const p=R.at(st.s+16,m*5.5);b('metall').box(p.x,p.y+.9,p.z,.6,1.75,.7,p.h,[.12,.3,.55])}
          // Haltetafel
          for(const Lz of[17,34]){const o=R.at(st.s+m*(Lz+1.2),m*3.35);const tq=A.get('T'+Lz,64,128,(g)=>{g.fillStyle='#fff';g.fillRect(0,0,64,128);g.fillStyle='#111';g.fillRect(6,6,52,8);g.font='700 60px Barlow,sans-serif';g.textAlign='center';g.fillText('H',32,70);g.font='600 34px Barlow,sans-serif';g.fillText(Lz===17?'1':'2',32,112)});b(u?'uw':'metall').box(o.x,o.y+.9,o.z,.05,1.5,.05,o.h,[.4,.4,.42]);this.schildQ(b,o.x,o.y+2.3,o.z,o.h+(m>0?0:PI),.34,.66,tq,u?'uschild':'schild')}}}
      else for(const m of[1,-1]){const s=st.s+m*9.2,j=R.ix(s),o=R.at(s,m*(R.rw[j]+.75)),y=R.G[j]+.1;b('metall').zyl(o.x,y,o.z,.04,.04,3.1,6,[.55,.57,.58]);for(const f of[0,PI]){this.schildQ(b,o.x,y+2.5,o.z,o.h+f,.62,.62,H);this.schildQ(b,o.x,y+2.18,o.z,o.h+f,1.7,.26,nm());this.schildQ(b,o.x,y+1.86,o.z,o.h+f,.5,.28,li)}
          const lz=R.typ[j]==='L',e=st.s+m*1,k=R.ix(e),q=R.at(e,m*(R.rw[k]+2.0)),yy=R.G[k]+.12;if(lz){for(let t=-13;t<13;t+=2){const a=R.ix(st.s+t),r0=m*R.rw[a],r1=m*(R.rw[a]+2.8);const ps=[P(a,r0,R.G[a]+.14),P(a,r1,R.G[a]+.14),P(a+1,m*(R.rw[a+1]+2.8),R.G[a+1]+.14),P(a+1,m*R.rw[a+1],R.G[a+1]+.14)];m>0?b('platten').quad(...ps,[0,0],[1,0],[1,1],[0,1],W):b('platten').quad(ps[1],ps[0],ps[3],ps[2],[0,0],[1,0],[1,1],[0,1],W);const w=[P(a+1,m*(R.rw[a+1]),R.G[a+1]-.1),P(a,m*(R.rw[a]),R.G[a]-.1),P(a,r0,R.G[a]+.14),P(a+1,m*R.rw[a+1],R.G[a+1]+.14)];m>0?b('beton').quad(w[1],w[0],w[3],w[2],[0,0],[1,0],[1,.1],[0,.1],W):b('beton').quad(...w,[0,0],[1,0],[1,.1],[0,.1],W)}}
          // Wartehaus
          b('metall').box(q.x,yy+2.35,q.z,1.5,.1,4.2,q.h,[.3,.33,.35],{boden:1});const bk=R.at(e,m*(R.rw[k]+2.68));b('glas').box(bk.x,yy+.25,bk.z,.03,2,4,bk.h,W);for(const t of[-2,2]){const p=R.at(e+t,m*(R.rw[k]+2.68));b('metall').box(p.x,yy,p.z,.08,2.4,.08,p.h,[.3,.33,.35]);const p2=R.at(e+t,m*(R.rw[k]+2.05));b('glas').box(p2.x,yy+.25,p2.z,1.2,2,.03,p2.h,W)}const p=R.at(e,m*(R.rw[k]+2.4));b('matt').box(p.x,yy+.45,p.z,.4,.06,2.6,p.h,[.52,.36,.2],{boden:1});b('metall').box(p.x,yy,p.z,.06,.45,2.2,p.h,[.3,.32,.34])}
    }}
  schilder(c,b){const R=this.R,A=this.atlas;if(R.l1)return this.schilder1(c,b);for(const m of[1,-1]){const a=c*CH,e=min(R.len,a+CH);for(let s=a;s<e;s+=DS){const i=R.ix(s);const cur=R.lim[i],pre=R.lim[clamp(i-m,0,R.N-1)];if(cur===pre)continue;const t=R.typ[i];let q;if(R.bahn)q=A.get('v'+cur,96,96,(g)=>{g.fillStyle='#111';g.fillRect(0,0,96,96);g.fillStyle='#f6cf12';g.fillRect(5,5,86,86);g.fillStyle='#111';g.font='700 78px Barlow,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(cur/10,48,53)});
        else q=A.get('b'+cur,128,128,(g)=>{g.fillStyle='#8d9296';g.fillRect(0,0,128,128);g.fillStyle='#c8161d';g.beginPath();g.arc(64,64,62,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(64,64,46,0,7);g.fill();g.fillStyle='#111';g.font=`700 ${cur>99?46:58}px "Barlow Condensed",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(cur,64,68)});
        if(R.l1&&(s<R.J0+4||s>R.JE-4))continue;const u=t==='T';const off=R.bahn?(u?(R.l1?R.cc[i]+1.85:3.75):t==='R'?(R.l1?R.cc[i]+1.65:3.45):R.tz[i]-(R.l1?.12:.25)):R.rw[i]+.6;const o=R.at(s,m*off),y=u||R.bahn?R.Y[i]:R.G[i];if(!u)b('metall').zyl(o.x,y-.1,o.z,.035,.035,R.bahn?2.4:2.9,6,[.6,.6,.6]);this.schildQ(b,o.x,y+(R.bahn?1.9:2.3),o.z,o.h+(m>0?0:PI),R.bahn?.42:.65,R.bahn?.42:.65,q,u?'uschild':'schild')}}}
  *haeuser(c,b){for(const h of this.geb[c]){yield;const f=[sin(h.h),-cos(h.h)],q=[cos(h.h),sin(h.h)];const y=h.y-.1,GH=3.2,sock=h.laden?3.9:0,H=h.fl*GH+sock+(h.dach==='s'?.35:.6);const P=(a,d,yy)=>[h.x+f[0]*a+q[0]*d,yy,h.z+f[1]*a+q[1]*d];const w2=h.w/2,d2=h.d/2;const M=b('f'+h.st),bd=h.r*8|0,bu=h.r*4|0;
      const wand=(a0,d0,a1,d1,l,y0,y1,u0)=>{const n=max(1,round(l/2.6)),us=n/8;M.quad(P(a0,d0,y0),P(a1,d1,y0),P(a1,d1,y1),P(a0,d0,y1),[u0/8,(y0-y-sock)/12.8],[u0/8+us,(y0-y-sock)/12.8],[u0/8+us,(y1-y-sock)/12.8],[u0/8,(y1-y-sock)/12.8],h.col)};
      const seiten=(y0,y1)=>{wand(-w2,d2,w2,d2,h.w,y0,y1,bd);wand(w2,d2,w2,-d2,h.d,y0,y1,bd+3);wand(w2,-d2,-w2,-d2,h.w,y0,y1,bd+1);wand(-w2,-d2,-w2,d2,h.d,y0,y1,bd+5)};
      // Außen ist gegen den Uhrzeigersinn: Reihenfolge so gewählt, dass die Normale nach außen zeigt
      seiten(y+sock-(h.laden?0:1.2),y+H);
      if(h.laden){const n=max(1,round(h.w/4.4));const lw=h.w/n;for(let k=0;k<n;k++){const id=floor(hash2(h.x|0,k+(h.z|0))*16),u0=(id%8)/8,v1=1-(id>>3)/2;const a0=-w2+k*lw,a1=a0+lw;const fr=h.sd>0?-d2:d2;const L=b('laden');const e=[[u0,v1-.5],[u0+.125,v1-.5],[u0+.125,v1],[u0,v1]];if(fr>0)L.quad(P(a0,fr,y),P(a1,fr,y),P(a1,fr,y+sock),P(a0,fr,y+sock),...e,W);else L.quad(P(a1,fr,y),P(a0,fr,y),P(a0,fr,y+sock),P(a1,fr,y+sock),...e,W);if(hash2(k,h.x|0)>.55){const mc=C(['#8f2f2a','#2f5a44','#c9a24a','#33506e'][id%4]),fo=fr>0?1.3:-1.3;const B=b('matt');const p=[P(a0+.3,fr,y+3),P(a1-.3,fr,y+3),P(a1-.3,fr+fo,y+2.45),P(a0+.3,fr+fo,y+2.45)];B.quad(...p,[0,0],[1,0],[1,1],[0,1],mc);B.quad(p[3],p[2],p[1],p[0],[0,0],[1,0],[1,1],[0,1],mc)}}
        const o=b('beton');const fr=h.sd>0?d2:-d2;const sB=(a0,d0,a1,d1,l)=>o.quad(P(a0,d0,y-.6),P(a1,d1,y-.6),P(a1,d1,y+sock),P(a0,d0,y+sock),[0,0],[l/5,0],[l/5,.8],[0,.8],h.col);sB(w2,d2,w2,-d2,h.d);sB(-w2,-d2,-w2,d2,h.d);if(fr>0)sB(-w2,d2,w2,d2,h.w);else sB(w2,-d2,-w2,-d2,h.w)}
      const yt=y+H;if(h.dach==='s'){const D=b(h.rot?'dachrot':'dachgrau'),ue=.45;let lx=w2,ly=d2;const rh=min(5.2,(h.fl>2?.62:.82)*d2);
          const quer=h.lq&&h.w<h.d*1.25; if(!quer){const e=P(-w2-.2,0,yt+rh),e2=P(w2+.2,0,yt+rh);const l=hypot(d2+ue,rh)/3.2;const yy=yt-ue*rh/d2;D.quad(P(-w2-.2,d2+ue,yy),P(w2+.2,d2+ue,yy),e2,e,[0,0],[h.w/3.2,0],[h.w/3.2,l],[0,l],W);D.quad(P(w2+.2,-d2-ue,yy),P(-w2-.2,-d2-ue,yy),e,e2,[0,0],[h.w/3.2,0],[h.w/3.2,l],[0,l],W);
            const T=(a)=>{const p=P(a,d2,yt),r=P(a,-d2,yt),t=P(a,0,yt+rh);const u=[[0,(yt-y-sock)/12.8],[h.d/20.8,(yt-y-sock)/12.8],[h.d/41.6,(yt+rh-y-sock)/12.8]];a>0?M.tri(p,r,t,...u,h.col):M.tri(r,p,t,...u,h.col)};T(w2);T(-w2);
            if(h.fl>1||h.r>.5){const n=max(1,floor(h.w/6));for(const m of[1,-1])for(let k=0;k<n;k++){const a=(k+.5)*h.w/n-w2,d=m*d2*.55;const p=P(a,d,yt+rh*.30);b('matt').box(p[0],p[1],p[2],1.7,1.55,1.6,h.h+PI/2,[.72,.72,.7].map((v,i)=>v*h.col[i]));const g=P(a,m*(d2*.55+.86),0);b('fensterd').box(g[0],p[1]+.35,g[2],.04,.95,1.0,h.h,[.10,.13,.16]);b(h.rot?'dachrot':'dachgrau').box(p[0],p[1]+1.55,p[2],2.0,.14,1.9,h.h+PI/2,W,{uv:.3})}}}
          else{const e=P(0,-d2-.2,yt+rh),e2=P(0,d2+.2,yt+rh);const l=hypot(w2+ue,rh)/3.2,yy=yt-ue*rh/w2;D.quad(P(w2+ue,d2+.2,yy),P(w2+ue,-d2-.2,yy),e,e2,[0,0],[h.d/3.2,0],[h.d/3.2,l],[0,l],W);D.quad(P(-w2-ue,-d2-.2,yy),P(-w2-ue,d2+.2,yy),e2,e,[0,0],[h.d/3.2,0],[h.d/3.2,l],[0,l],W);
            const T=(m)=>{const p=P(-w2,m*d2,yt),r=P(w2,m*d2,yt),t=P(0,m*d2,yt+rh);const u=[[bd/8,(yt-y-sock)/12.8],[bd/8+h.w/20.8,(yt-y-sock)/12.8],[bd/8+h.w/41.6,(yt+rh-y-sock)/12.8]];m>0?M.tri(p,r,t,...u,h.col):M.tri(r,p,t,...u,h.col)};T(1);T(-1)}
          const p=P(w2*.45*(h.r>.5?1:-1),d2*.2,yt+rh*.55);b('matt').box(p[0],p[1],p[2],.6,rh*.45+1.1,.7,h.h,[.42,.25,.19])}
      else{b('flach').quad(P(-w2,d2,yt-.3),P(w2,d2,yt-.3),P(w2,-d2,yt-.3),P(-w2,-d2,yt-.3),[0,0],[h.w/4,0],[h.w/4,h.d/4],[0,h.d/4],W);for(let k=0;k<2;k++){const p=P((h.r-.5+k*.4)*h.w*.6,(k-.5)*d2*.6,yt-.3);b('matt').box(p[0],p[1],p[2],3,1.6,2.4,h.h,[.6,.62,.63])}}
    }}
  *terrain(c,b){const R=this.R,D=8,n=12,G=b('gras');for(const[X,Z]of this.kach[c]){const V=[],I=[],BH=new Map(),bh=(x,z)=>{const k=x*131072+z;let v=BH.get(k);if(v===undefined)BH.set(k,v=R.boden(x,z));return v};for(let j=0;j<=n;j++){yield;for(let i=0;i<=n;i++){const x=X+i*D,z=Z+j*D,q=R.nah(x,z,340);let y=bh(x,z);if(q&&q.d<R.rw[q.i]+8.5&&R.typ[q.i]!=='T')y-=.45;const c=this.bodenfarbe(x,z,q);const e=8;const nx=(bh(x-e,z)-bh(x+e,z))/(2*e),nz=(bh(x,z-e)-bh(x,z+e))/(2*e),l=hypot(nx,1,nz);V.push(G.v(x,y,z,nx/l,1/l,nz/l,x/3.2,z/3.2,c));I.push(q&&R.typ[q.i]!=='T'&&(R.tief[q.i]>.05||R.tief[clamp(q.i+6,0,R.N-1)]>.05||R.tief[clamp(q.i-6,0,R.N-1)]>.05)&&q.d<R.tz[q.i]+7.5?1:0)}}
      for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,q=a+1,r=a+n+1,s=r+1;if(I[a]||I[q]||I[r]||I[s])continue;G.i.push(V[a],V[r],V[q],V[q],V[r],V[s])}}}
  update(s,fr,vor,rueck,sofort){const a=floor((fr>0?s-rueck:s-vor)/CH),e=floor((fr>0?s+vor:s+rueck)/CH),mid=floor(s/CH);let need=null,bd=1e9;for(let c=max(0,a);c<=min(this.nC-1,e);c++)if(!this.ch.has(c)){if(sofort){this.ch.set(c,this.baue(c))}else if(abs(c-mid)<bd){bd=abs(c-mid);need=c}}
    if(this.job&&(this.job.c<a||this.job.c>e||this.ch.has(this.job.c)))this.job=null;if(!this.job&&need!==null)this.job={c:need,g:this.bauen(need)};if(this.job){const t=performance.now(),eil=this.job.c-mid<3&&this.job.c-mid>-3?14:4;let r;do r=this.job.g.next();while(!r.done&&performance.now()-t<eil);if(r.done){this.ch.set(this.job.c,r.value);this.job=null}}for(const[c,g]of this.ch)if(c<a-1||c>e+1){this.weg(g);this.ch.delete(c)}return need!==null}
  weg(g){this.g.remove(g);g.traverse(o=>{if(o.isInstancedMesh)o.dispose();else if(o.geometry)o.geometry.dispose()})}
  licht(n,h=18){this.nacht=n;const sp=h<5?.32:h>23?.55:h<6?.6:.95;for(const m of mat.fass)m.emissiveIntensity=n*sp;mat.laden.emissiveIntensity=n*(h<6||h>22?.55:1.1)+.04;mat.pool.opacity=n*.5;mat.schein.opacity=n*.95;mat.licht.color.set(n>.3?'#ffe3b0':'#9a9c9c');mat.schild.emissiveIntensity=.04+n*.34}
  ende(){for(const[,g]of this.ch)this.weg(g);this.ch.clear();this.scene.remove(this.g);this.fernM.geometry.dispose();this.atlas.t.dispose()}
}
