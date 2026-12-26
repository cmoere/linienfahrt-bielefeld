// Linie 1: Umfeld aus amtlichen Kartendaten (Grundrisse, Straßen, Grünflächen, Wald), Bahnsteige und Wendeschleifen
import * as THREE from 'three';
import {DS,clamp,lerp,smooth,rng,noise,hash2} from './route.js';
import {GB,C,W} from './geo.js';
import * as TX from './textures.js';
import {Welt,CH,mat,JZ} from './world.js';
import {L1PNG} from './linie1.js';
const {sin,cos,abs,max,min,floor,ceil,round,PI,sqrt,hypot,atan2}=Math;
// ---------- Bodenraster (Klassen: 0 Grundstück, 1 Straße, 2 Grün, 3 Wald, 4 Platz, 5 Wasser, 6 Bahnfläche, 7 außerhalb)
let KL=null,KT=null;
export async function ladeRaster(){if(KL)return;const im=new Image();im.src=L1PNG;await im.decode();const w=im.width,h=im.height,c=document.createElement('canvas');c.width=w;c.height=512;const g=c.getContext('2d',{willReadFrequently:true});KL=new Uint8Array(w*h);const P=new Uint16Array(w*h);
  const V=[0x0000,0xF000,0x0F00,0x00F0,0x000F,0x0F00,0x7007,0x0700];
  for(let y=0;y<h;y+=512){const n=min(512,h-y);g.clearRect(0,0,w,512);g.drawImage(im,0,-y);const d=g.getImageData(0,0,w,n).data;for(let i=0,k=y*w;i<w*n;i++,k++){const q=min(7,round(d[i*4]/30));KL[k]=q;P[k]=V[q]}}
  // Klassengrenzen glätten
  {const o=new Int32Array([-1,0,1]),B=P;const Q=new Uint16Array(P);for(let y=1;y<h-1;y++)for(let x=1,k=y*w+1;x<w-1;x++,k++){const q=B[k];if(KL[k]===7||(B[k-1]===q&&B[k+1]===q&&B[k-w]===q&&B[k+w]===q&&B[k-w-1]===q&&B[k+w+1]===q&&B[k-w+1]===q&&B[k+w-1]===q))continue;let a=0,b=0,c=0,d=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const v=B[k+j*w+i],g=(i?1:2)*(j?1:2);a+=(v>>12)*g;b+=((v>>8)&15)*g;c+=((v>>4)&15)*g;d+=(v&15)*g}Q[k]=(round(a/16)<<12)|(round(b/16)<<8)|(round(c/16)<<4)|round(d/16)}P.set(Q)}
  KL.w=w;KL.h=h;KT=new THREE.DataTexture(P,w,h,THREE.RGBAFormat,THREE.UnsignedShort4444Type);KT.minFilter=THREE.LinearMipmapLinearFilter;KT.magFilter=THREE.LinearFilter;KT.generateMipmaps=true;KT.anisotropy=4;KT.needsUpdate=true}
function bodenMaterial(jz,nass,ra){const sn=jz==='schnee';const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:nass?.6:.97,metalness:0,map:TX.gras(sn)});const ex={tA:TX.asphalt(sn?'#8f9296':'#5d5e60'),tP:TX.pflaster(),tW:TX.waldboden(jz)};m.userData.ex=ex;
  m.onBeforeCompile=s=>{s.uniforms.tK={value:KT};s.uniforms.tA={value:ex.tA};s.uniforms.tP={value:ex.tP};s.uniforms.tW={value:ex.tW};s.uniforms.uR={value:new THREE.Vector4(ra[0],ra[1],1/(ra[2]*KL.w),1/(ra[2]*KL.h))};
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vWp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.)).xz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vWp;uniform sampler2D tK,tA,tP,tW;uniform vec4 uR;').replace('#include <map_fragment>',`
      vec2 kp=(vWp-uR.xy)*uR.zw;vec4 kk=texture2D(tK,kp);vec4 k=smoothstep(vec4(.40),vec4(.58),kk);
      vec2 vr=mat2(.79,.61,-.61,.79)*vWp;float ln=texture2D(map,vr/97.).g*.9+texture2D(map,vWp/29.).g*.5;vec3 gr=mix(texture2D(map,vWp/3.2).rgb,texture2D(map,vr/7.9).rgb,.55)*(.62+ln*1.15);vec3 as=texture2D(tA,vWp/5.).rgb,pf=texture2D(tP,vWp/2.6).rgb,wa=texture2D(tW,vWp/3.7).rgb;
      float st=vColor.a;vec3 tint=vColor.rgb;
      vec3 b=mix(gr*tint,pf*.78,st);b=mix(b,gr*tint,k.g);b=mix(b,wa*.8,k.b);b=mix(b,pf*.9,k.a);b=mix(b,as*.95,k.r);diffuseColor.rgb=b;`).replace('#include <color_fragment>','')};
  m.customProgramCacheKey=()=>'boden1';return m}
// ---------- Grundrisse
const PO=[];let polyFertig=null;
function grundrisse(L){if(polyFertig)return polyFertig;const out=[];for(const z of L.haeuser){const a=z.slice(1).split(' ').map(p=>{const[x,y]=p.split(',');return[x/10,y/10]});let S=0,x=0,y=0;for(let i=0;i<a.length;i++){const p=a[i],q=a[(i+1)%a.length],c=p[0]*q[1]-q[0]*p[1];S+=c;x+=(p[0]+q[0])*c;y+=(p[1]+q[1])*c}if(abs(S)<16)continue;x/=3*S;y/=3*S;if(S>0)a.reverse();
    // kleinstes umschließendes Rechteck
    let be=null;for(let i=0;i<a.length;i++){const p=a[i],q=a[(i+1)%a.length],l=hypot(q[0]-p[0],q[1]-p[1]);if(l<2)continue;const c=(q[0]-p[0])/l,s=(q[1]-p[1])/l;let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(const[X,Y]of a){const u=X*c+Y*s,v=-X*s+Y*c;u0=min(u0,u);u1=max(u1,u);v0=min(v0,v);v1=max(v1,v)}const A=(u1-u0)*(v1-v0);if(!be||A<be.A)be={A,c,s,u0,u1,v0,v1}}
    if(!be)continue;out.push({art:z[0],p:a,A:abs(S)/2,x,z:y,r:be})}return polyFertig=out}
const inP=(p,x,z)=>{let f=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])f=!f}return f};
const abst=(p,x,z)=>{let m=1e9;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[j],b=p[i],dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/((dx*dx+dz*dz)||1),0,1);m=min(m,hypot(a[0]+dx*t-x,a[1]+dz*t-z))}return m};
// Vieleck um d nach innen versetzen
function innen(p,d){const n=p.length,o=[];for(let i=0;i<n;i++){const a=p[(i+n-1)%n],b=p[i],c=p[(i+1)%n];const e=(q,r)=>{const l=hypot(r[0]-q[0],r[1]-q[1])||1;return[(r[0]-q[0])/l,(r[1]-q[1])/l]};const u=e(a,b),v=e(b,c),n1=[u[1],-u[0]],n2=[v[1],-v[0]];const k=1+n1[0]*n2[0]+n1[1]*n2[1];if(k<.35)return null;o.push([b[0]+(n1[0]+n2[0])*d/k,b[1]+(n1[1]+n2[1])*d/k])}
  for(let i=0;i<n;i++){const j=(i+1)%n;if((p[j][0]-p[i][0])*(o[j][0]-o[i][0])+(p[j][1]-p[i][1])*(o[j][1]-o[i][1])<=.02)return null}return o}
export class Welt1 extends Welt{
  vor(){const J=this.opt.jz;this.ra=this.R.L.l1.raster;mat.boden=bodenMaterial(J,false,this.ra)}
  kl(x,z){const[a,b,q]=this.ra,i=floor((x-a)/q),j=floor((z-b)/q);return i<0||j<0||i>=KL.w||j>=KL.h?7:KL[j*KL.w+i]}
  tun(s,m=130){return this.R.tunnel.some(u=>s>u.a2+m&&s<u.b2-m)}
  planen(){const R=this.R,L=R.L.l1,r=rng(1977);const arr=()=>Array.from({length:this.nC},()=>[]);this.geb=arr();this.pol=arr();this.baum=arr();this.lamp=arr();const CS=40;const PG=this.pg=new Map(),key=(a,b)=>a*4096+b;
    this.kreuzfrei=()=>true;
    this.frei=(x,z,m)=>{for(const g of PG.get(key(floor(x/CS),floor(z/CS)))||[])if(x>g.b[0]-m&&x<g.b[1]+m&&z>g.b[2]-m&&z<g.b[3]+m&&(inP(g.p,x,z)||abst(g.p,x,z)<m))return false;return true};
    for(const h of grundrisse(L)){const n=R.nah(h.x,h.z,340);if(!n)continue;if(R.typ[n.i]!=='T'&&n.d<60){let m=99;for(let i=0;i<h.p.length;i++){const a=h.p[i],e=h.p[(i+1)%h.p.length],k=ceil(hypot(e[0]-a[0],e[1]-a[1])/3)||1;for(let j=0;j<k;j++)m=min(m,this.glD(a[0]+(e[0]-a[0])*j/k,a[1]+(e[1]-a[1])*j/k))}const amHalt=R.stops.some(q=>abs(q.sd[1]-n.i*DS)<60||abs(q.sd[-1]-n.i*DS)<60);if(m<2.6||(amHalt&&m<5.2))continue}const s=n.i*DS;let b=[1e9,-1e9,1e9,-1e9];for(const[x,z]of h.p){b[0]=min(b[0],x);b[1]=max(b[1],x);b[2]=min(b[2],z);b[3]=max(b[3],z)}h.b=b;for(let i=floor((b[0]-5)/CS);i<=floor((b[1]+5)/CS);i++)for(let j=floor((b[2]-5)/CS);j<=floor((b[3]+5)/CS);j++){const k=key(i,j);(PG.get(k)||PG.set(k,[]).get(k)).push(h)}
      if(this.tun(s))continue;const e=R.env[n.i],t=R.typ[n.i],A=h.A,q=h.r,rr=[hash2(h.x*7|0,h.z*7|0),hash2(h.x*3|0,h.z*11|0),hash2(h.x*5|0,h.z*13|0),hash2(h.x*13|0,h.z*5|0)];const lw=q.u1-q.u0,ld=q.v1-q.v0,fill=A/q.A,kurz=min(lw,ld),lang=max(lw,ld);const v=.86+rr[0]*.18,wm=(rr[1]-.5)*.10;
      let y=1e9;for(const[x,z]of h.p)y=min(y,R.boden(x,z));
      let fl,st,col,dach='f',H=0;if(h.art==='i'){st=rr[0]<.3?5:6;fl=1;H=5+rr[1]*3.5+(A>1500?2:0)}
      else if(h.art==='o'){st=[1,0,5,2][rr[0]*4|0];fl=2+(rr[1]*2|0)+(A>500?1:0)}
      else if(A<44){st=-1;fl=1;H=2.5+rr[1]*.4}
      else if(e==='c'){st=[0,0,1,5,0,2,1][rr[0]*7|0];fl=A<110?2:3+(rr[1]*2.4|0)}
      else if(e==='m'){st=[0,1,2,4,1,4][rr[0]*6|0];fl=A<100?1+(rr[1]*1.6|0):2+(rr[1]*2.1|0);if(A>420&&fill>.8&&lang>28){st=3;fl=3+(rr[1]*2|0)}}
      else if(e==='g'){st=A>500?6:[1,2,4,5][rr[0]*4|0];fl=2+(rr[1]*1.5|0);if(st===6){fl=1;H=5.5+rr[1]*3}}
      else{st=[1,2,4,1,4,2,7][rr[0]*7|0];if(st===7&&rr[1]<.7)st=2;fl=1+(rr[1]*1.5|0);if(A>230&&lang>24){st=3;fl=3+(rr[2]*1.5|0)}}
      if(A>=44&&h.art!=='i'&&kurz<17&&(h.art!=='o'||A<420)&&st!==5&&st!==6)dach=fill>.80&&(st!==3||rr[3]<.6)?'s':'w';
      col=st===2?[v,v,v]:[v+wm*.6,v,v-wm*.9];if(st===0&&rr[2]<.5)col=[[.98,.90,.74],[.86,.92,.86],[.93,.82,.76],[.82,.88,.94]][rr[3]*4|0];
      const zx=R.X[n.i]-h.x,zz=R.Z[n.i]-h.z;const front=(t==='S'||t==='E'||t==='Q')&&n.d<R.rw[n.i]+7+kurz;const laden=front&&A>70&&h.art==='h'&&((e==='c'&&rr[2]<.82)||(e==='m'&&rr[2]<.30));const c=clamp(floor(n.i*DS/CH),0,this.nC-1);
      if(dach==='s'){ // Rechteck mit Satteldach
        const um=(q.u0+q.u1)/2,vm=(q.v0+q.v1)/2,x=um*q.c-vm*q.s,z=um*q.s+vm*q.c;const a=[q.c,q.s],d=[-q.s,q.c];const l=hypot(zx,zz)||1,pa=abs(zx*a[0]+zz*a[1])/l;let w,dd,hh;const ang=v=>atan2(v[0],-v[1]);
        // q-Achse (quer) zeigt möglichst zur Strecke
        if(pa>.707){w=ld;dd=lw;hh=ang(d)}else{w=lw;dd=ld;hh=ang(a)}const Q=[cos(hh),sin(hh)],zu=(R.X[n.i]-x)*Q[0]+(R.Z[n.i]-z)*Q[1];this.geb[c].push({x,z,y,h:hh,w,d:dd,fl,st,dach:'s',col,sd:zu>0?-1:1,laden,rot:rr[3]<.68,lq:w<dd,r:rr[0]})}
      else this.pol[c].push({...h,y,H:H||fl*3.2+(laden?3.9:0)+.5,st,col,laden,dach,rr,fl,rx:R.X[n.i],rz:R.Z[n.i]})}
    // ---------- Bäume: Wald und Grün aus der Karte, Gärten zwischen den Häusern
    const q=this.opt.q>1?1:.55;const setz=(x,z,art,sc,m)=>{const n=R.nah(x,z,260);if(!n)return;const s=n.i*DS;const schl=s<R.J0||s>=R.JE;if(!schl&&R.typ[n.i]!=='T'&&n.d<R.rw[n.i]+(R.typ[n.i]==='R'?1.6:m))return;if(schl&&this.glD(x,z)<3.4)return;if(R.tief[n.i]>.2&&n.d<R.rw[n.i]+4)return;if(this.tun(s))return;if(!this.frei(x,z,art===2?.6:1.9))return;for(const st of R.stops)if(!st.u&&abs(st.x-x)+abs(st.z-z)<62&&this.glD(x,z)<6)return;this.baum[clamp(floor(s/CH),0,this.nC-1)].push({x,z,y:R.boden(x,z)-.1,art,sc,c:r()*4|0,ro:r()*6.28})};
    const G=7,done=new Set();for(let i=0;i<R.N;i+=14)for(let a=-22;a<=22;a++)for(let b=-22;b<=22;b++){const gx=floor(R.X[i]/G)+a,gz=floor(R.Z[i]/G)+b,k=gx*65536+gz;if(done.has(k))continue;done.add(k);const x=(gx+r())*G,z=(gz+r())*G,c=this.kl(x,z);const u=r();if(c===1||c===4||c===5||c===6||c===7)continue;const d=hypot(R.X[i]-x,R.Z[i]-z),nah=d<75?1:.55;
      if(c===3){if(u<.80*q*nah)setz(x,z,r()<.28?3:r()*2|0,1+r()*.9,3);if(d<60&&r()<.4*q)setz(x+2,z+1.5,2,.7+r()*.7,2.2)}
      else if(c===2){if(u<.10*q*nah)setz(x,z,r()<.15?3:r()*2|0,.8+r()*.8,3);else if(u<.17*q&&d<80)setz(x,z,2,.7+r()*.6,2.6)}
      else{const e=R.env[i];const p=e==='c'?.025:e==='m'?.07:e==='g'?.04:.12;if(u<p*q*nah)setz(x,z,r()<.16?3:r()*2|0,.55+r()*.55,3.2);else if(u<p*2.4*q&&d<90)setz(x,z,2,.5+r()*.6,2.8)}}
    // Straßenbäume, wo der Gehweg breit genug ist
    for(let s=R.J0+20;s<R.JE;s+=22){const i=R.ix(s),t=R.typ[i];if(t!=='S'&&t!=='E')continue;for(const m of[1,-1]){const sw=m>0?R.swR[i]:R.swL[i];if(sw<2.4||r()<.45||R.kreuz.some(k=>abs(k.s-s)<k.w+9))continue;const o=R.at(s,m*(R.rw[i]+1));if(!this.frei(o.x,o.z,2.6))continue;this.baum[floor(s/CH)].push({x:o.x,z:o.z,y:R.v(R.G,s)+.05,art:1,sc:.72+r()*.22,c:r()*4|0,ro:r()*6})}}
    // Laternen
    for(let s=R.J0+6;s<R.JE;s+=32){const i=R.ix(s),t=R.typ[i];if(t==='T')continue;for(const sd of[1,-1]){let off=sd*(R.rw[i]+.55);if(t==='R'){const p=R.spur(i,1);if(p==null||sd<0)continue;off=p-1.7+(p>0?4.3:-4.3)}const o=R.at(s,off);if(R.kreuz.some(k=>abs(k.s-s)<k.w+2)||!this.frei(o.x,o.z,.4))continue;this.lamp[floor(s/CH)].push({s,sd:t==='R'?Math.sign(off):sd,x:o.x,z:o.z,y:t==='R'?R.boden(o.x,o.z):R.v(R.G,s)+.1,h:o.h})}}}
  // Abstand zum nächsten Gleis (auch in den Schleifen)
  glD(x,z){if(!this._gg){this._gg=new Map();for(const d of[1,-1]){const G=this.R.gl[d];for(let i=0;i<G.n;i+=2){const k=floor(G.x[i]/16)*4096+floor(G.z[i]/16);(this._gg.get(k)||this._gg.set(k,[]).get(k)).push(G.x[i],G.z[i])}}}let m=99;const a=floor(x/16),b=floor(z/16);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const l=this._gg.get((a+i)*4096+b+j);if(l)for(let q=0;q<l.length;q+=2)m=min(m,hypot(l[q]-x,l[q+1]-z))}return m}
  bodenfarbe(x,z,n){const g=this.J.gras,v=.86+.3*noise(x/23,z/23);const e=n?this.R.env[n.i]:'f';const st=e==='c'?.85:e==='g'?.55:e==='m'?.45:.08;return[g[0]*v,g[1]*v,g[2]*v,this.opt.jz==='schnee'?st*.35:st]}
  // ---------- Häuser mit beliebigem Grundriss
  *haeuser(c,b){yield*super.haeuser(c,b);const E=[.9,.89,.86];for(const h of this.pol[c]){yield;const y=h.y-.1,sock=h.laden?3.9:0,yt=y+h.H,p=h.p,n=p.length;const M=h.st<0?b('beton'):b('f'+h.st);let u0=h.rr[0]*8|0;
      for(let i=0;i<n;i++){const a=p[i],e=p[(i+1)%n],l=hypot(e[0]-a[0],e[1]-a[1]);if(l<.05)continue;const nx=-(e[1]-a[1])/l,nz=(e[0]-a[0])/l;let y0=y-1.3;
        if(sock){const mx=(a[0]+e[0])/2,mz=(a[1]+e[1])/2,zx=h.rx-mx,zz=h.rz-mz,d=hypot(zx,zz)||1;if((zx*nx+zz*nz)/d>.55&&l>3){const k=max(1,round(l/4.4));for(let q=0;q<k;q++){const id=floor(hash2(mx*3|0,q+(mz|0))*16),U=(id%8)/8,V=1-(id>>3)/2;const t0=q/k,t1=(q+1)/k,A=[a[0]+(e[0]-a[0])*t0,a[1]+(e[1]-a[1])*t0],B=[a[0]+(e[0]-a[0])*t1,a[1]+(e[1]-a[1])*t1];b('laden').quad([A[0],y,A[1]],[B[0],y,B[1]],[B[0],y+sock,B[1]],[A[0],y+sock,A[1]],[U,V-.5],[U+.125,V-.5],[U+.125,V],[U,V],W)}}
          else b('beton').quad([a[0],y0,a[1]],[e[0],y0,e[1]],[e[0],y+sock,e[1]],[a[0],y+sock,a[1]],[0,0],[l/5,0],[l/5,1],[0,1],h.col);y0=y+sock}
        if(h.st<0)M.quad([a[0],y0,a[1]],[e[0],y0,e[1]],[e[0],yt,e[1]],[a[0],yt,a[1]],[0,0],[l/5,0],[l/5,(yt-y0)/5],[0,(yt-y0)/5],h.col);
        else{const k=l<1.7?.02*l:max(1,round(l/2.6))/8;const v0=(y0-y-sock)/12.8,v1=(yt-y-sock)/12.8;M.quad([a[0],y0,a[1]],[e[0],y0,e[1]],[e[0],yt,e[1]],[a[0],yt,a[1]],[u0/8,v0],[u0/8+k,v0],[u0/8+k,v1],[u0/8,v1],h.col);u0+=max(1,round(l/2.6))}}
      let top=p,yd=yt;const rot=h.rr[3]<.68;let dm='flach';
      if(h.dach==='w'){const kz=min(h.r.u1-h.r.u0,h.r.v1-h.r.v0),d0=min(3.4,kz*.34);let o=null,d=d0;for(const f of[1,.7,.45]){o=innen(p,d=d0*f);if(o)break}if(o){const D=b(rot?'dachrot':'dachgrau');yd=yt+d*.85;for(let i=0;i<n;i++){const a=p[i],e=p[(i+1)%n],q=o[(i+1)%n],r=o[i],l=hypot(e[0]-a[0],e[1]-a[1]);if(l<.05)continue;D.quad([a[0],yt,a[1]],[e[0],yt,e[1]],[q[0],yd,q[1]],[r[0],yd,r[1]],[0,0],[l/3.2,0],[l/3.2,d*1.3/3.2],[0,d*1.3/3.2],W)}top=o;dm=rot?'dachrot':'dachgrau'}}
      else yd=yt-(h.A>60?.35:0);
      const T=THREE.ShapeUtils.triangulateShape(top.map(q=>new THREE.Vector2(q[0],q[1])),[]);const G=b(dm),i0=G.p.length/3,cl=dm==='flach'?W:[.94,.94,.94];for(const q of top)G.v(q[0],yd,q[1],0,1,0,q[0]/4,q[1]/4,cl);for(const[a,e,f]of T){const A=top[a],B=top[e],D=top[f];const ny=(B[1]-A[1])*(D[0]-A[0])-(B[0]-A[0])*(D[1]-A[1]);ny>0?G.i.push(i0+a,i0+e,i0+f):G.i.push(i0+a,i0+f,i0+e)}
      if(dm==='flach'&&h.A>140&&inP(p,h.x,h.z))b('matt').box(h.x,yd,h.z,3,1.5,2.4,h.rr[0]*3,[.6,.62,.63]);else if(dm!=='flach'&&inP(top,h.x,h.z))b('matt').box(h.x,yd-.3,h.z,.7,1.6,.6,h.rr[1]*3,[.42,.25,.19])}}
  // ---------- Gelände
  *terrain(c,b){const R=this.R,D=8,n=12,G=b('boden');for(const[X,Z]of this.kach[c]){const V=[],I=[],BH=new Map(),bh=(x,z)=>{const k=x*131072+z;let v=BH.get(k);if(v===undefined)BH.set(k,v=R.boden(x,z));return v};for(let j=0;j<=n;j++){yield;for(let i=0;i<=n;i++){const x=X+i*D,z=Z+j*D,q=R.nah(x,z,340);let y=bh(x,z);const s=q?q.i*DS:0,sl=s<R.J0-4||s>R.JE+4;if(q&&!sl&&q.d<R.rw[q.i]+8.5&&R.typ[q.i]!=='T')y-=.45;if(q&&sl&&q.d<90)y-=.14;const e=8,nx=(bh(x-e,z)-bh(x+e,z))/(2*e),nz=(bh(x,z-e)-bh(x,z+e))/(2*e),l=hypot(nx,1,nz);V.push(G.v(x,y,z,nx/l,1/l,nz/l,0,0,this.bodenfarbe(x,z,q)));I.push(q&&R.typ[q.i]!=='T'&&(R.tief[q.i]>.05||R.tief[clamp(q.i+6,0,R.N-1)]>.05||R.tief[clamp(q.i-6,0,R.N-1)]>.05)&&q.d<R.tz[q.i]+7.5?1:0)}}
      for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,q=a+1,r=a+n+1,s=r+1;if(I[a]||I[q]||I[r]||I[s])continue;G.i.push(V[a],V[r],V[q],V[q],V[r],V[s])}}}
  // ---------- Kreuzungen: nur Markierungen, die Straßen liegen schon im Boden
  *kreuzungen(c,b){const R=this.R;for(const k of R.kreuz){if(floor(k.s/CH)!==c)continue;yield;const i=R.ix(k.s);if(k.sig&&!k.bue){for(const m of[1,-1]){const s=k.s-m*(k.w+1.6),j=R.ix(s),yy=R.v(R.G,s)+.014;for(const t of[1,-1])for(let o=R.tz[j]+.3;o<R.rw[j]-.5;o+=1){const p=[R.at(s-1.3,t*o),R.at(s-1.3,t*(o+.5)),R.at(s+1.3,t*(o+.5)),R.at(s+1.3,t*o)].map(q=>[q.x,yy,q.z]);const u=[[0,0],[1,0],[1,1],[0,1]];t>0?b('weiss').quad(...p,...u,W):b('weiss').quad(p[1],p[0],p[3],p[2],...u,W)}
          const s2=k.s-m*(k.w+3.6),j2=R.ix(s2),a=R.at(s2,m*(R.tz[j2]+.2)),d=R.at(s2,m*(R.rw[j2]-.2)),e=R.at(s2+m*.45,m*(R.rw[j2]-.2)),f=R.at(s2+m*.45,m*(R.tz[j2]+.2)),y2=R.v(R.G,s2)+.014;b('weiss').quad([a.x,y2,a.z],[d.x,y2,d.z],[e.x,y2,e.z],[f.x,y2,f.z],[0,0],[1,0],[1,1],[0,1],W)}}
      if(k.bue)for(const m of[1,-1])for(const t of[1,-1]){const o=R.at(k.s+m*(k.w+1),t*(R.rw[i]+1.4));const G=b('metall');G.zyl(o.x,o.y-.2,o.z,.05,.05,3.1,6,[.8,.8,.8]);for(const w of[.75,-.75]){const h=o.h+PI/2,r=[cos(h),sin(h)],z=o,l=.55,cs=cos(w)*l,sn=sin(w)*l;for(const f of[0,PI]){const q=[cos(h+f),sin(h+f)];const P=(u,v)=>[z.x+q[0]*u-sin(h+f)*.07,z.y+2.6+v,z.z+q[1]*u+cos(h+f)*.07];const nx=-sn*.16/l,ny=cs*.16/l;b('matt').quad(P(-cs-nx,-sn-ny),P(cs-nx,sn-ny),P(cs+nx,sn+ny),P(-cs+nx,-sn+ny),[0,0],[1,0],[1,1],[0,1],[.92,.90,.88]);b('matt').quad(P(cs*.55-nx,sn*.55-ny),P(cs-nx,sn-ny),P(cs+nx,sn+ny),P(cs*.55+nx,sn*.55+ny),[0,0],[1,0],[1,1],[0,1],[.75,.07,.08])}}}}}
  // ---------- Gleise der Wendeschleifen
  *schleifen(c,b,lin){const R=this.R;for(const d of[1,-1]){const G=R.gl[d];for(let i=0;i<G.n-2;i+=2){const s=G.s[i];if(s>=R.J0-1&&s<=R.JE+1)continue;if(clamp(floor(s/CH),0,this.nC-1)!==c)continue;if(i%20===0)yield;const a=G.at(i),e=G.at(i+2);const P=(o,q,y)=>[o.x+cos(o.h)*q,o.y+y,o.z+sin(o.h)*q];const Q=(m,o0,o1,y0,y1,u0,u1,vs,cl)=>b(m).quad(P(a,o0,y0),P(a,o1,y1),P(e,o1,y1),P(e,o0,y0),[u0,i/vs],[u1,i/vs],[u1,(i+2)/vs],[u0,(i+2)/vs],cl);
        Q('schotter',-1.3,1.3,-.10,-.10,0,1,2.6,W);Q('flach',1.3,2.2,-.10,-.36,0,.4,2,[.58,.55,.5]);Q('flach',-2.2,-1.3,-.36,-.10,0,.4,2,[.58,.55,.5]);
        for(const q of[-.5,.5]){Q('schiene',q-.035,q+.035,.012,.012,0,1,1,W);Q('matt',q+.035,q+.07,.012,-.1,0,1,1,[.23,.15,.1]);Q('matt',q-.07,q-.035,-.1,.012,0,1,1,[.23,.15,.1])}
        lin.push(...P(a,0,5.45),...P(e,0,5.45));if(i%28===0){const m=2.5;const st=R.stops.some(h=>!h.u&&abs(G.s[i]-h.sd[d])<44);const w=P(a,st?-m:m,-.3);b('metall').zyl(w[0],w[1],w[2],.1,.08,6.6,8,[.28,.36,.33]);const mi=P(a,(st?-m:m)/2,5.95);b('metall').box(mi[0],mi[1],mi[2],m,.07,.07,a.h,[.28,.36,.33],{boden:1});lin.push(...P(a,0,5.95),...P(a,0,5.45))}}}}
  // ---------- Bahnsteige
  *halte(c,b,P0,g,pts,pool){const R=this.R,A=this.atlas,L=R.L;const T=(k,w,h,f)=>A.get(k,w,h,f);
    for(const st of R.stops){const mit=st.mitte,u=st.u;for(const d of mit?[1]:[1,-1]){const s0=st.sd[d];if(clamp(floor(s0/CH),0,this.nC-1)!==c)continue;yield;const G=R.gl[d];
        // F(t, quer): Punkt am Bahnsteig, t in Fahrtrichtung d
        const q0=G.q(s0);const F=t=>{if(mit){const o=R.at(s0+t);return{x:o.x,z:o.z,y:o.y,h:o.h,c:R.v(R.cc,s0+t)}}const o=G.at(q0+t);return{x:o.x,z:o.z,y:o.y,h:o.h,c:0}};
        const E0=o=>mit?-(o.c-1.23):1.23,br=u?3.6:3.0,E1=o=>mit?o.c-1.23:1.23+br;const pt=(o,q,y)=>[o.x+cos(o.h)*q,o.y+y,o.z+sin(o.h)*q];const hl=38,ty=u?'up':'steig',gr=u?[.86,.85,.82]:W,ws=u?'uw':'weiss';
        for(let t=-hl;t<hl-.1;t+=2){const a=F(t),e=F(t+2);const Q=(m,o0,o1,y0,y1,cl,uv)=>b(m).quad(pt(a,o0(a),y0),pt(a,o1(a),y1),pt(e,o1(e),y1),pt(e,o0(e),y0),[uv?0:o0(a)/2.6,t/2.6],[uv?1:o1(a)/2.6,t/2.6],[uv?1:o1(e)/2.6,(t+2)/2.6],[uv?0:o0(e)/2.6,(t+2)/2.6],cl);
          Q(ty,E0,E1,.9,.9,gr);const kan=mit?[[E0,1],[E1,-1]]:[[E0,1]];for(const[K,m]of kan){const s=(x,y)=>m>0?[o=>K(o)+x,o=>K(o)+y]:[o=>K(o)-y,o=>K(o)-x];Q(ws,...s(0,.12),.906,.906,u?[.95,.95,.9]:W,1);Q(ws,...s(.62,.92),.906,.906,u?[.9,.9,.86]:[.86,.86,.82],1)}
          const wand=(K,m,mt,cl,y0)=>{const p=[pt(a,K(a),y0),pt(e,K(e),y0),pt(e,K(e),.9),pt(a,K(a),.9)];const v=[[t/4,0],[(t+2)/4,0],[(t+2)/4,.25],[t/4,.25]];m>0?b(mt).quad(p[1],p[0],p[3],p[2],v[1],v[0],v[3],v[2],cl):b(mt).quad(...p,...v,cl)};
          // linke Kante zeigt nach links, rechte nach rechts
          {const l=[pt(a,E0(a),-.2),pt(e,E0(e),-.2),pt(e,E0(e),.9),pt(a,E0(a),.9)],v=[[t/4,0],[(t+2)/4,0],[(t+2)/4,.25],[t/4,.25]],mt=u?'ub':'beton',cl=u?[.5,.5,.48]:W;b(mt).quad(...l,...v,cl);const r=[pt(e,E1(e),-.4),pt(a,E1(a),-.4),pt(a,E1(a),.9),pt(e,E1(e),.9)];b(mt).quad(...r,...v,cl)}
          if(!mit&&!u){const w=o=>E1(o)-.06;b('glas').quad(pt(e,w(e),1.02),pt(a,w(a),1.02),pt(a,w(a),1.95),pt(e,w(e),1.95),[0,0],[1,0],[1,1],[0,1],W);const p=pt(a,w(a),.9);b('metall').box(p[0],p[1],p[2],.05,1.1,.05,a.h,[.5,.53,.55]);const pm=pt({x:(a.x+e.x)/2,y:(a.y+e.y)/2,z:(a.z+e.z)/2,h:a.h},w(a),1.96);b('metall').box(pm[0],pm[1],pm[2],.06,.05,2.02,a.h,[.5,.53,.55])}}
        // Enden: Rampe oder Treppe
        for(const e of[1,-1]){const o=F(e*hl);if(u){const p=pt(o,(E0(o)+E1(o))/2,-.2);b('ub').box(p[0],p[1],p[2],E1(o)-E0(o),1.1,.2,o.h,[.4,.4,.39]);continue}const o2=F(e*(hl+7)),k0=E0(o),k1=E1(o),p=[pt(o,k0,.9),pt(o,k1,.9),pt(o2,mit?-abs(E0(o2)):k0,-.02),pt(o2,mit?E1(o2):k1,-.02)];e>0?b('steig').quad(p[0],p[1],p[3],p[2],[0,0],[1,0],[1,3],[0,3],W):b('steig').quad(p[2],p[3],p[1],p[0],[0,0],[1,0],[1,3],[0,3],W);for(const[i1,i2,k]of[[0,2,k0],[1,3,k1]]){const f=pt(o,k,-.3);b('beton').tri(p[i1],p[i2],f,[0,1],[3,0],[0,0],W);b('beton').tri(p[i1],f,p[i2],[0,1],[0,0],[3,0],W)}
          if(mit)for(const q of[-1,1]){const w=pt(o,q*(k1-.12),.9);b('metall').box(w[0],w[1],w[2],.06,1.05,.06,o.h,[.85,.7,.1])}}
        // Ausstattung
        const nm=T('n'+st.name,512,72,(g,w,h)=>{g.fillStyle='#f4f5f3';g.fillRect(0,0,w,h);g.fillStyle='#1b2b3a';g.textBaseline='middle';let f=46;do{g.font=`600 ${f}px Barlow,sans-serif`;f--}while(g.measureText(st.name).width>w-110);g.textAlign='left';g.fillText(st.name,92,h/2+3);g.fillStyle=L.farbe;g.fillRect(12,12,64,48);g.fillStyle=L.dunkel?'#111':'#fff';g.font='700 44px Barlow,sans-serif';g.textAlign='center';g.fillText('1',44,h/2+3)});
        const H=T('H',128,128,g=>{g.fillStyle='#f3c70b';g.fillRect(0,0,128,128);g.fillStyle='#12703a';g.beginPath();g.arc(64,64,62,0,7);g.fill();g.fillStyle='#f3c70b';g.beginPath();g.arc(64,64,52,0,7);g.fill();g.fillStyle='#12703a';g.font='700 88px Barlow,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('H',64,70)});
        const zi=dd=>dd>0?R.stops[R.stops.length-1].name:R.stops[0].name;const dfi=dd=>T('d'+dd,384,96,(g,w,h)=>TX.matrix(g,0,0,w,h,'1 '+zi(dd),{dot:4,an:'#ffb52e',px:19}));
        const mp=o=>(E0(o)+E1(o))/2,hin=o=>mit?0:E1(o)-.45;const schild=(t,q,y,w,hh,tx,f)=>{const o=F(t),p=pt(o,q(o),y);this.schildQ(b,p[0],p[1],p[2],o.h+f,w,hh,tx,u?'uschild':'schild')};
        const box=(m,t,q,y,w,h,l,cl,o2)=>{const o=F(t),p=pt(o,q(o),y);b(m).box(p[0],p[1],p[2],w,h,l,o.h,cl,o2)};
        for(const t of[-27,-9,9,27]){for(const f of[0,PI])schild(t,mp,3.3,2.9,.41,nm,f);box(u?'uw':'metall',t,mp,3.72,3,.05,.06,[.3,.33,.35],{boden:1});
          if(u)box('uw',t,mp,3.76,.05,1.6,.05,[.35,.35,.35]);else for(const e of[-1.2,1.2])if(abs(t)>20)box('metall',t,o=>mp(o)+e*(mit?.9:.9),.9,.08,2.85,.08,[.3,.33,.35])}
        for(const t of[-18,18]){box('uw',t,mp,2.95,1.9,.5,.16,[.08,.08,.08],{boden:1});for(const f of[0,PI]){const o=F(t),s=f?-1:1,p=pt(o,mp(o),2.98);const h=o.h+f;this.schildQ(b,p[0]-sin(h)*.09,p[1],p[2]+cos(h)*.09,h,1.8,.44,dfi(mit?(f?-1:1):d),'uschild')}if(!u)box('metall',t,o=>mp(o)+.0,.9,.1,2.1,.1,[.3,.33,.35]);else box('uw',t,mp,3.4,.05,2,.05,[.3,.3,.3])}
        if(u){for(const t of[-14,-4,4,14,24,-24]){box('uw',t,mp,1.32,.5,.07,3,[.45,.33,.2],{boden:1});box('uw',t,mp,.9,.12,.45,2.6,[.2,.22,.24])}for(let t=-34;t<=34;t+=8.5)box('ub',t,mp,.9,.55,4.8,.55,[.72,.73,.7]);
          for(const m of mit?[1,-1]:[1])for(const t of[-22,0,22]){const o=mit?R.at(s0+t,m*(R.v(R.cc,s0+t)+2.13)):null;if(!o)continue;const h=o.h+(m>0?PI/2:-PI/2);this.schildQ(b,o.x,o.y+1.9,o.z,h,4,.56,nm,'uschild')}}
        else{const dw=mit?min(4.6,2*F(0).c-3):2.9;box('metall',0,o=>mit?0:mp(o)+.1,3.55,dw,.14,14,[.50,.54,.56],{boden:1});box('lampe',0,mp,3.49,.16,.05,12.5,W,{boden:1});for(const t of[-6,0,6]){box('metall',t,hin,.9,.13,2.7,.13,[.33,.37,.40]);const o=F(t),p=pt(o,mp(o),3.35);pts.push(...p)}pool.push([s0,mit?0:d*(R.v(R.cc,s0)+2.7),R.Y]);
          for(const t of[-3.2,3.2]){box('matt',t,hin,1.35,.46,.06,3.6,[.55,.38,.22],{boden:1});box('metall',t,hin,.9,.08,.45,3,[.3,.32,.34])}box('glas',-6.6,o=>mit?0:E1(o)-1.1,1.05,mit?2.2:1.9,2.2,.03,W);box('glas',6.6,o=>mit?0:E1(o)-1.1,1.05,mit?2.2:1.9,2.2,.03,W);
          for(const t of[-33,-21,21,33]){box('metall',t,hin,.9,.09,4.6,.09,[.33,.37,.40]);box('lampe',t,hin,5.45,.5,.07,.5,W,{boden:1});const o=F(t);pts.push(...pt(o,hin(o),5.4));pool.push([s0+t*(mit?1:d),mit?0:d*(R.v(R.cc,s0)+2.4),R.Y])}
          box('metall',11,hin,.9,.62,1.8,.75,[.16,.19,.22]);box('matt',-11.5,hin,.9,.42,.95,.42,[.30,.33,.30]);
          for(const f of[0,PI])schild(33,o=>hin(o)-(mit?0:.0),4.55,.62,.62,H,f);
          const plan=T('plan',96,128,g=>{g.fillStyle='#fff';g.fillRect(0,0,96,128);g.fillStyle=L.farbe;g.fillRect(6,6,84,16);g.fillStyle='#777';for(let i=0;i<20;i++)g.fillRect(8,30+i*4.7,80-(i*13%30),1.6)});for(const m of[1,-1]){const o=F(15),p=pt(o,hin(o),1.5),h=o.h+m*PI/2;this.schildQ(b,p[0]-sin(h)*.04,p[1],p[2]+cos(h)*.04,h,.75,1.0,plan)}box('metall',15,hin,.9,.05,1.7,.9,[.3,.33,.35])}
        // Haltetafeln für 1, 2 und 3 Wagen
        for(const dd of mit?[1,-1]:[d])for(const[n,Lz]of[[1,13.45],[2,26.9],[3,34.0]]){const t=(mit?dd:1)*(Lz+1.3),o=F(t),k=mit?dd*(E1(o)-.12):E0(o)+.12,p=pt(o,k,0);const tq=T('T'+n,64,128,g=>{g.fillStyle='#fff';g.fillRect(0,0,64,128);g.fillStyle='#111';g.fillRect(6,6,52,8);g.font='700 60px Barlow,sans-serif';g.textAlign='center';g.fillText('H',32,70);g.font='600 34px Barlow,sans-serif';g.fillText(n,32,112)});b(u?'uw':'metall').box(p[0],p[1]+.9,p[2],.04,1.5,.04,o.h,[.4,.4,.42]);this.schildQ(b,p[0],p[1]+2.3,p[2],o.h+(mit&&dd<0?PI:0),.30,.60,tq,u?'uschild':'schild')}
      }}}
}
