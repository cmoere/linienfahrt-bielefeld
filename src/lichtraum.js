// Hüllkurve des Zuges: wie weit der Langzug M8D + MB4 + M8D je Meter Gleis nach links und rechts ausschwenkt
const {sin,cos,hypot,max,min,abs,floor,round}=Math;
// Wagenkästen: Beginn im Zug, Länge, Drehzapfen, gedreht, Verjüngung am Kopf
export const KAST={M8D:[[.35,10,2.35,10.2,0,1],[10.75,5.39,-.2,5.59,0,0],[16.54,10,-.2,7.65,0,2]],M8Dr:[[.35,10,-.2,7.65,1,2],[10.75,5.39,-.2,5.59,1,0],[16.54,10,2.35,10.2,1,1]],MB4:[[.35,13.54,2.7,10.84,0,0]]};const WL={M8D:26.89,M8Dr:26.89,MB4:14.24};
export const kaesten=zug=>{const o=[];let a=0;zug.forEach((w,k)=>{for(const[z,l,p,q,rev,kopf]of KAST[w])o.push({z0:a+z,l,p,q,rev,kopf,w:k});a+=WL[w]});return o};
export const HB=1.15; // halbe Wagenbreite
export function huelle(R,d,zug=['M8D','MB4','M8Dr']){R._hu=R._hu||{};const key=d+zug.join();if(R._hu[key])return R._hu[key];const G=R.gl[d],n=G.n,L=new Float32Array(n).fill(HB),Re=new Float32Array(n).fill(HB),K=kaesten(zug),A={},B={},ZL=zug.reduce((s,w)=>s+WL[w],0);
  const trag=(x,z,i0)=>{let m=1e9,b=i0;for(let i=max(0,i0-7);i<=min(n-1,i0+7);i++){const e=(G.x[i]-x)**2+(G.z[i]-z)**2;if(e<m){m=e;b=i}}const q=(x-G.x[b])*cos(G.h[b])+(z-G.z[b])*sin(G.h[b]);if(q>0)Re[b]=max(Re[b],q);else L[b]=max(L[b],-q)};
  for(let u=ZL+1;u<n-1;u+=1)for(const k of K){const a=u-(k.rev?k.z0+k.l-k.q:k.z0+k.p),b=u-(k.rev?k.z0+k.l-k.p:k.z0+k.q);let kr=0;for(let i=max(0,floor(b));i<=min(n-1,a+1);i+=2)kr=max(kr,abs(G.k[i]));if(kr<.0012)continue;G.at(a,A);G.at(b,B);const l=hypot(A.x-B.x,A.z-B.z)||1,fx=(A.x-B.x)/l,fz=(A.z-B.z)/l,rx=-fz,rz=fx;const v=k.rev?k.l-k.q:k.p; // Abstand vorderer Zapfen zur Vorderkante
      for(let z=0;z<=k.l+.01;z+=k.l/10){const e=k.rev?k.l-z:z;const nase=k.kopf===1&&e<.8||k.kopf===2&&k.l-e<.8?.27*(1-(k.kopf===1?e:k.l-e)/.8):0,w=HB-nase,t=v-z,x=A.x+fx*t,y=A.z+fz*t,i0=round(u-k.z0-z);if(i0<1||i0>n-2)continue;trag(x+rx*w,y+rz*w,i0);trag(x-rx*w,y-rz*w,i0)}}
  // auf Nachbarmeter ausdehnen
  const g=q=>{const o=q.slice();for(let i=1;i<n-1;i++)o[i]=max(q[i-1],q[i],q[i+1]);return o};return R._hu[key]={l:g(L),r:g(Re)}}
// Begegnung zweier Züge: kleinster freier Raum zwischen den Hüllkurven
export function begegnung(R){const A=huelle(R,1),B=huelle(R,-1),G=R.gl[1],O=R.gl[-1];let m={f:9};const eng=[];for(let i=430;i<G.n-300;i+=2){const s=G.s[i];if(s>R.JE-90||s<R.J0+40)continue;const j0=round(O.q(s));let b=j0,e=1e9;for(let j=max(0,j0-25);j<=min(O.n-1,j0+25);j++){const q=hypot(O.x[j]-G.x[i],O.z[j]-G.z[i]);if(q<e){e=q;b=j}}if(e>9||abs(O.y[b]-G.y[i])>2.5)continue;const dx=O.x[b]-G.x[i],dz=O.z[b]-G.z[i],q=dx*cos(G.h[i])+dz*sin(G.h[i]);const f=e-(q>0?A.r[i]:A.l[i])-(q>0?B.r[b]:B.l[b]);if(f<m.f)m={f,u:i,s};if(f<.12)eng.push([i,b,f])}return{...m,eng}}
