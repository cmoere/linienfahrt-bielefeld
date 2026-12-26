// Autos im Straßenverkehr
import {GB,W} from './geo.js';
export function autoGeo(typ){const b=new GB(),gl=new GB(),li=new GB(),re=new GB();const V=[{l:4.2,w:1.78,h:1.46,p:[[-2.1,.55],[-2.05,.75],[-1.15,.92],[-.45,1.42],[.95,1.46],[1.75,1.1],[2.08,.95],[2.1,.5]]},{l:4.75,w:1.86,h:1.62,p:[[-2.37,.6],[-2.3,.86],[-1.2,1.0],[-.6,1.56],[1.7,1.62],[2.2,1.05],[2.36,.95],[2.37,.5]]},{l:5.4,w:2.0,h:2.35,p:[[-2.7,.6],[-2.65,1.0],[-2.0,1.2],[-1.4,2.2],[-1.0,2.32],[2.6,2.35],[2.7,2.2],[2.7,.5]]}][typ];const w=V.w/2;
  const P=V.p,wt=y=>y>1.0?w-.16*Math.min(1,(y-1)/.45):w;const isG=i=>typ===2?i===2:(i===2||i===4);
  for(let i=0;i<P.length-1;i++){const[a,ya]=P[i],[e,ye]=P[i+1];const G=isG(i)?gl:b;G.quad([wt(ya),ya,a],[-wt(ya),ya,a],[-wt(ye),ye,e],[wt(ye),ye,e],[0,0],[1,0],[1,1],[0,1],W);
    for(const s of[1,-1]){const y0=.2;const A=[s*w,y0,a],E=[s*w,y0,e],F=[s*wt(ye),ye,e],H=[s*wt(ya),ya,a];const hi=ya>1.02||ye>1.02;if(!hi){s>0?b.quad(E,A,H,F,[0,0],[1,0],[1,1],[0,1],W):b.quad(A,E,F,H,[0,0],[1,0],[1,1],[0,1],W)}
      else{const q=typ===2?1.25:.93;const A1=[s*w,q,a],E1=[s*w,q,e];s>0?b.quad(E,A,A1,E1,[0,0],[1,0],[1,1],[0,1],W):b.quad(A,E,E1,A1,[0,0],[1,0],[1,1],[0,1],W);const gg=typ===2&&i>3?b:gl;const h2=[H[0],Math.max(q,ya),a],f2=[F[0],Math.max(q,ye),e];s>0?gg.quad(E1,A1,h2,f2,[0,0],[1,0],[1,1],[0,1],W):gg.quad(A1,E1,f2,h2,[0,0],[1,0],[1,1],[0,1],W)}}}
  const lz=V.l/2;gl.box(0,.17,0,V.w-.12,.4,V.l-.3,0,[.03,.03,.03],{boden:1});for(const s of[1,-1])for(const z of[-lz*.62,lz*.60]){for(let k=0;k<14;k++){const a=k/14*6.283,e=(k+1)/14*6.283;const r=.33,x=s*(w+.01),x2=s*(w-.2);const p=(t,x)=>[x,.33+Math.sin(t)*r,z+Math.cos(t)*r];s>0?gl.tri([x,.33,z],p(e,x),p(a,x),[0,0],[1,0],[1,1],[.05,.05,.05]):gl.tri([x,.33,z],p(a,x),p(e,x),[0,0],[1,0],[1,1],[.05,.05,.05])}}
  for(const s of[1,-1]){li.box(s*(w-.3),.62,-lz-.01+.03,.36,.13,.06,0,W);re.box(s*(w-.25),.82,lz-.02,.3,.13,.06,0,W)}
  return{b:b.geo(),gl:gl.geo(),li:li.geo(),re:re.geo(),l:V.l}}

