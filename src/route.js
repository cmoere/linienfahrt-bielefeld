import {baueL1} from './route1.js';
// Streckengeometrie: aus Haltestellen wird eine befahrbare Trasse mit Bögen, Höhen, Tunneln und Tempolimits
export const DS=2;
const {PI,sin,cos,atan2,hypot,min,max,abs,sqrt,round,floor,tan}=Math;
export const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const wrap=a=>{while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;return a};
export function rng(seed){let s=seed>>>0||1;return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export function hash2(x,z){let h=Math.imul(x|0,374761393)+Math.imul(z|0,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296}
export function noise(x,z){const xi=floor(x),zi=floor(z),u=smooth(x-xi),v=smooth(z-zi);return lerp(lerp(hash2(xi,zi),hash2(xi+1,zi),u),lerp(hash2(xi,zi+1),hash2(xi+1,zi+1),u),v)}
// Gelände: Teutoburger Wald mit Bielefelder Pass
export function natur(x,z){
  let b=104+14*noise(x/900+50,z/900+50)+5*noise(x/260,z/260);
  const q=0.933,p=(z-(2925+.385*x))*q, p2=(z-(1130+.385*x))*q;
  const g=((x+555)*.815+(z-580)*.579), gap=1-.94*Math.exp(-g*g/(2*420*420));
  const am=.75+.5*noise(x/1300+9,z/1300+3);
  b+=gap*am*(165*Math.exp(-p*p/(2*620*620))+62*Math.exp(-p2*p2/(2*330*330)));
  return b;
}
function verbinde(out,A,u,B,v,bahn,tiefe=0){
  const dx=B[0]-A[0],dz=B[1]-A[1],d=hypot(dx,dz); if(d<1)return;
  const c=atan2(dx,-dz), al=wrap(c-u), be=wrap(v-c), th=al+be, sharp=bahn?.9:.85;
  const geo=()=>{ if(al*be<=0||abs(th)>2.1)return false;
    const a=d*sin(be)/sin(th), b=d*sin(al)/sin(th); if(a<0||b<0)return false;
    let R=min(a,b)/tan(abs(th)/2); if(R<(bahn?45:17))return false;
    if(abs(th)<sharp&&R<d*.3)return false;
    if(abs(th)>sharp)R=min(R,bahn?70:21); R=min(R,700);
    const t=R*tan(abs(th)/2), sg=Math.sign(th), n=max(2,Math.ceil(R*abs(th)/1.5));
    let x=A[0]+sin(u)*(a-t),z=A[1]-cos(u)*(a-t); out.push([x,z]);
    const cx=x+cos(u)*R*sg, cz=z+sin(u)*R*sg;
    for(let i=1;i<=n;i++){const w=u+th*i/n; out.push([cx-cos(w)*R*sg,cz-sin(w)*R*sg]);}
    if(R<40&&!bahn){const xx=A[0]+sin(u)*a,zz=A[1]-cos(u)*a;(out.ecken||(out.ecken=[])).push({x:xx,z:zz,u,v})}
    out.push(B);return true};
  if(abs(al)<.03&&abs(be)<.03){out.push(B);return}
  if(geo())return;
  if(tiefe<1&&al*be<0&&min(abs(al),abs(be))>.2&&d>(bahn?260:110)){
    const M=[(A[0]+B[0])/2,(A[1]+B[1])/2], w=c+Math.sign(al)*max(.08,.6*min(abs(al),abs(be)));
    verbinde(out,A,u,M,w,bahn,2);verbinde(out,M,w,B,v,bahn,2);return}
  const m=d*(1+.35*max(abs(al),abs(be))*.6), n=max(8,Math.ceil(d/3));
  for(let i=1;i<=n;i++){const t=i/n,t2=t*t,t3=t2*t,h1=2*t3-3*t2+1,h2=t3-2*t2+t,h3=-2*t3+3*t2,h4=t3-t2;
    out.push([h1*A[0]+h2*m*sin(u)+h3*B[0]+h4*m*sin(v),h1*A[1]-h2*m*cos(u)+h3*B[1]-h4*m*cos(v)])}
}
export function baueRoute(L){
  if(L.l1)return baueL1(L);
  const bahn=L.art==='bahn', P=L.stops, n=P.length, half=bahn?40:15, dirs=[];
  const hd=i=>atan2(P[i+1].x-P[i].x,-(P[i+1].z-P[i].z));
  for(let i=0;i<n;i++){ if(i===0)dirs.push(hd(0)); else if(i===n-1)dirs.push(hd(n-2));
    else{const a=hd(i-1),b=hd(i),l1=hypot(P[i].x-P[i-1].x,P[i].z-P[i-1].z),l2=hypot(P[i+1].x-P[i].x,P[i+1].z-P[i].z);
      dirs.push(a+wrap(b-a)*clamp(l1/(l1+l2),.25,.75));} }
  const D1=L.l1;
  let raw=[], marks=[]; const ext=bahn?110:60;
  raw.push([P[0].x-sin(dirs[0])*ext,P[0].z+cos(dirs[0])*ext]);
  for(let i=0;i<n;i++){const u=dirs[i],s=[sin(u),-cos(u)];
    const gap=i<n-1?hypot(P[i+1].x-P[i].x,P[i+1].z-P[i].z):999, gp=i?hypot(P[i].x-P[i-1].x,P[i].z-P[i-1].z):999;
    const h1=min(half,gp*.3),h2=min(half,gap*.3);
    const a=[P[i].x-s[0]*h1,P[i].z-s[1]*h1], b=[P[i].x+s[0]*h2,P[i].z+s[1]*h2];
    if(i===0)raw.push(a); else verbinde(raw,raw[raw.length-1],dirs[i-1],a,u,bahn);
    marks.push(raw.length); raw.push([P[i].x,P[i].z]); raw.push(b);}
  const e=raw[raw.length-1]; raw.push([e[0]+sin(dirs[n-1])*ext,e[1]-cos(dirs[n-1])*ext]);
  if(D1){const A=D1.achse,n0=A.length,e0=D1.ext,k=6;const d0=[A[0][0]-A[k][0],A[0][1]-A[k][1]],l0=hypot(...d0),d1=[A[n0-1][0]-A[n0-1-k][0],A[n0-1][1]-A[n0-1-k][1]],l1=hypot(...d1);raw=[[A[0][0]+d0[0]/l0*e0,A[0][1]+d0[1]/l0*e0],...A,[A[n0-1][0]+d1[0]/l1*e0,A[n0-1][1]+d1[1]/l1*e0]]}
  const cum=[0]; for(let i=1;i<raw.length;i++)cum.push(cum[i-1]+hypot(raw[i][0]-raw[i-1][0],raw[i][1]-raw[i-1][1]));
  const len=cum[cum.length-1], N=floor(len/DS)+1;
  let X=new Float64Array(N),Z=new Float64Array(N); for(let i=0,j=0;i<N;i++){const s=i*DS;while(j<raw.length-2&&cum[j+1]<s)j++;const t=(s-cum[j])/max(1e-6,cum[j+1]-cum[j]);X[i]=lerp(raw[j][0],raw[j+1][0],t);Z[i]=lerp(raw[j][1],raw[j+1][1],t)}
  const gl=(A,r,it=2)=>{for(let k=0;k<it;k++){const B=A.slice();let sum=0;const w=r;
      for(let i=0;i<N;i++){let a=0,c=0;const rr=min(w,i,N-1-i);for(let j=-rr;j<=rr;j++){a+=B[i+j];c++}A[i]=a/c}}return A};
  gl(X,bahn?5:2);gl(Z,bahn?5:2);
  const R={L,bahn,N,X,Z,len:(N-1)*DS};
  R.H=new Float64Array(N); let ph=0;
  for(let i=0;i<N;i++){const a=max(0,i-1),b=min(N-1,i+1);let h=atan2(X[b]-X[a],-(Z[b]-Z[a]));if(i)h=ph+wrap(h-ph);R.H[i]=ph=h}
  R.K=new Float64Array(N);for(let i=1;i<N-1;i++)R.K[i]=(R.H[i+1]-R.H[i-1])/(2*DS);gl(R.K,3,1);
  R.stops=P.map((p,i)=>({...p,i,s:D1?(p.sd[1]+p.sd[-1])/2:cum[marks[i]]}));R.l1=!!D1;
  // Abschnitte
  R.typ=new Array(N);R.env=new Array(N);R.stopD=new Float64Array(N).fill(1e9);
  const F=(name,init=0)=>R[name]=new Float64Array(N).fill(init);
  F('tief');F('Y');F('plat');F('lim');F('tz');F('rw');F('lane');F('hs');
  const segAt=s=>{for(let i=0;i<n-1;i++)if(s<R.stops[i+1].s)return i;return n-2};
  const tun=[];
  if(bahn){ let i=0; while(i<n){ if(!R.stops[i].u){i++;continue} let j=i;while(j<n-1&&R.stops[j+1].u)j++;
      const A=R.stops[i-1],B=R.stops[j+1]; let ra=A?A.s+62:0; if(R.stops[i].name==='Beckhausstraße')ra=R.stops[i].s-55-190;
      const rb=B?B.s-62:len; const la=min(190,R.stops[i].s-48-ra), lb=min(190,rb-(R.stops[j].s+48)); tun.push({a:ra,a2:ra+la,b2:rb-lb,b:rb}); i=j+1; } }
  R.tunnel=tun;
  for(let i=0;i<N;i++){const s=i*DS,k=segAt(s),g=L.segs[k];let t=g.typ,e=g.env;
    if(t==='T'){t='E'}
    for(const u of tun){ if(s>u.a&&s<u.b){const d=s<u.a2?smooth((s-u.a)/(u.a2-u.a)):s>u.b2?smooth((u.b-s)/(u.b-u.b2)):1;R.tief[i]=d*8.6;t=R.tief[i]>5.6?'T':'Q'} }
    if(D1){const q=s-D1.ext;if(t!=='T'&&t!=='Q'){t=q<1700?'R':q<2246?'S':q<2600?'R':q<4700?'S':q<7955?'E':q<10285?'S':'R'}e=q<1600?'w':q<2246?'g':q<2600?'m':q<3000?'m':q<5150?'c':q<5900?'m':q<6350?'m':q<7100?'g':q<7850?'m':q<8380?'m':q<9560?'c':q<9950?'m':q<10285?'w':'l'}
    R.typ[i]=t;R.env[i]=e;}
  if(D1)R.stops.forEach(q=>{q.u=q.u});
  for(const st of R.stops){const c=round(st.s/DS);for(let i=max(0,c-90);i<min(N,c+90);i++){const d=abs(i*DS-st.s);R.stopD[i]=min(R.stopD[i],d);
      R.plat[i]=max(R.plat[i],bahn?1-smooth((d-46)/42):1-smooth((d-19)/36))}
    st.typ=R.typ[c];st.env=R.env[c]; if(st.u)st.typ='T';}
  if(tun.length)for(let i=0;i<N;i++)if(R.typ[i]==='Q'||(R.typ[i]==='E'&&tun.some(u=>i*DS>u.a-60&&i*DS<u.b+60)))R.plat[i]=max(R.plat[i],R.typ[i]==='Q'?.35:0);
  // Höhenprofil
  for(let i=0;i<N;i++)R.Y[i]=natur(X[i],Z[i]); gl(R.Y,55,2);
  const mg=bahn?.045:.065;for(let k=0;k<2;k++){for(let i=1;i<N;i++)R.Y[i]=clamp(R.Y[i],R.Y[i-1]-mg*DS,R.Y[i-1]+mg*DS);for(let i=N-2;i>=0;i--)R.Y[i]=clamp(R.Y[i],R.Y[i+1]-mg*DS,R.Y[i+1]+mg*DS)} gl(R.Y,12,2);
  R.G=R.Y.slice(); for(let i=0;i<N;i++)R.Y[i]-=R.tief[i];
  // Querschnitt
  for(let i=0;i<N;i++){const t=R.typ[i],p=R.plat[i];
    if(bahn){R.tz[i]=t==='S'?3.15:t==='E'?3.5:t==='Q'?4.3:3.5; if(t!=='R')R.tz[i]=lerp(R.tz[i],6.25,p);
      R.lane[i]=R.tz[i]+1.85; R.rw[i]=t==='R'||t==='T'?R.tz[i]:R.tz[i]+3.7;}
    else {R.lane[i]=t==='X'?7.1:t==='L'?1.8:t==='W'?1.65:1.75; const b=t==='X'?9.6:t==='L'?3.6:t==='W'?3.3:5.8; R.rw[i]=t==='S'||t==='X'?b:lerp(b,t==='L'?6.3:3.9,p);}}
  if(D1){F('cc');F('swR');F('swL');const cl=(a,s)=>{const k=clamp(round((s-D1.ext)/D1.ds),0,a.length-1);return a[k]};
    for(let i=0;i<N;i++){const t=R.typ[i];R.cc[i]=t==='S'?1.5:t==='T'||t==='Q'?1.9:1.6}
    for(const st of R.stops)if(st.mitte){const w=st.u?4.7:3.3,c=round(st.s/DS);for(let i=max(0,c-50);i<min(N,c+50);i++){const d=abs(i*DS-st.s);R.cc[i]=max(R.cc[i],lerp(R.cc[i],w,1-smooth((d-41)/44)))}}
    gl(R.cc,5,2);const sp=new Float64Array(N);for(const st of R.stops)if(!st.mitte&&!st.u)for(const m of[1,-1]){const c=round(st.sd[m]/DS);for(let i=max(0,c-50);i<min(N,c+50);i++)sp[i]=max(sp[i],1-smooth((abs(i*DS-st.sd[m])-42)/30))}
    for(let i=0;i<N;i++){const t=R.typ[i],s=i*DS,k=min(cl(D1.clr,s),cl(D1.cll,s));R.tz[i]=R.cc[i]+(t==='S'?1.45:t==='Q'?2.35:1.75);if(t!=='T'&&t!=='Q')R.tz[i]=lerp(R.tz[i],max(R.tz[i],R.cc[i]+1.21+3.25),sp[i]);
      const w=t==='S'?3.5:t==='E'?6.9:0;R.rw[i]=w?max(R.tz[i]+2.8,min(R.tz[i]+w,k-1.3)):R.tz[i];R.lane[i]=t==='E'?R.tz[i]+1.9:R.tz[i]+min(1.8,(R.rw[i]-R.tz[i])/2)}}
  gl(R.tz,D1?5:8,2);gl(R.rw,bahn?8:6,2);
  if(D1)for(let i=0;i<N;i++){const s=i*DS,k=clamp(round((s-D1.ext)/D1.ds),0,D1.clr.length-1);R.swR[i]=clamp(D1.clr[k]-R.rw[i]-.2,.7,2.6);R.swL[i]=clamp(D1.cll[k]-R.rw[i]-.2,.7,2.6)}gl(R.lane,bahn?8:18,2);
  // Tempolimit (km/h)
  for(let i=0;i<N;i++){const t=R.typ[i],e=R.env[i];let v;
    if(bahn){v=t==='T'?60:t==='R'?70:t==='E'?(e==='c'?50:60):t==='Q'?40:(e==='c'?30:50);
      const r=1/max(1e-5,abs(R.K[i]));v=min(v,max(15,sqrt(1.0*r)*3.6))}
    else{v=t==='X'?100:t==='L'?(e==='f'||e==='l'?70:50):t==='W'?30:(e==='c'?50:50)}
    R.lim[i]=v}
  if(bahn){const w=8,B=R.lim.slice();for(let i=0;i<N;i++){let m=99;for(let j=max(0,i-w);j<=min(N-1,i+w);j++)m=min(m,B[j]);R.lim[i]=max(15,floor(m/10+.05)*10)}}
  else{for(const st of R.stops){}}
  { // kurze Abschnitte zusammenfassen
    const L0=bahn?22:60;let i=0;while(i<N){let j=i;while(j<N&&R.lim[j]===R.lim[i])j++;if(j-i<L0&&i>0&&j<N){const m=min(R.lim[i-1],R.lim[j]);if(m<R.lim[i]){for(let k=i;k<j;k++)R.lim[k]=m;let q=i;while(q>0&&R.lim[q-1]===m)q--;i=q;j=i;while(j<N&&R.lim[j]===m)j++}}i=j}}
  // schnelle Suche
  const G=new Map(),CS=32;for(let i=0;i<N;i+=2){const k=floor(X[i]/CS)+','+floor(Z[i]/CS);let a=G.get(k);a?a.push(i):G.set(k,[i])}
  const ki=(a,b)=>G.get(a+','+b);
  R.nah=(x,z,r=400)=>{const cx=floor(x/CS),cz=floor(z/CS);let bd=1e18,bi=-1;const mr=Math.ceil(r/CS);
    for(let q=0;q<=mr;q++){if(bi>=0&&(q-1)*CS>sqrt(bd))break;
      for(let a=-q;a<=q;a++)for(let b=-q;b<=q;b++){if(max(abs(a),abs(b))!==q)continue;const l=ki(cx+a,cz+b);if(l)for(const i of l){const d=(X[i]-x)**2+(Z[i]-z)**2;if(d<bd){bd=d;bi=i}}}}
    return bi<0?null:{i:bi,d:sqrt(bd)}};
  R.at=(s,off=0,o={})=>{const f=clamp(s/DS,0,N-1.001),i=floor(f),t=f-i;const h=lerp(R.H[i],R.H[i+1],t);
    o.h=h;o.dx=sin(h);o.dz=-cos(h);o.x=lerp(X[i],X[i+1],t)+cos(h)*off;o.z=lerp(Z[i],Z[i+1],t)+sin(h)*off;o.y=lerp(R.Y[i],R.Y[i+1],t);o.sl=(R.Y[i+1]-R.Y[i])/DS;o.i=i;return o};
  R.v=(arr,s)=>{const f=clamp(s/DS,0,N-1.001),i=floor(f);return lerp(arr[i],arr[i+1],f-i)};
  R.ix=s=>clamp(round(s/DS),0,N-1);
  R.lokal=(x,z,i0,w=30)=>{let bd=1e18,bi=i0;for(let i=max(0,i0-w);i<=min(N-1,i0+w);i++){const d=(X[i]-x)**2+(Z[i]-z)**2;if(d<bd){bd=d;bi=i}}
    const h=R.H[bi],dx=x-X[bi],dz=z-Z[bi];return{i:bi,s:bi*DS+dx*sin(h)-dz*cos(h),o:dx*cos(h)+dz*sin(h)}};
  // Boden: Trasse verschmilzt mit Gelände
  R.boden=(x,z)=>{const q=R.nah(x,z,340),nt=natur(x,z);if(!q)return nt;const w=R.rw[q.i]+7;const t=smooth((q.d-w)/70);return lerp(R.G[q.i],nt,t)-.0};
  // Kreuzungen und Signale
  const rnd=rng(L.id.split('').reduce((a,c)=>a*31+c.charCodeAt(0),7)); R.kreuz=[];R.sig=[];
  if(D1){for(const[s,w,t,a,b,hr,lr,hl,ll]of D1.kreuz){const i=R.ix(s);if('TQ'.includes(R.typ[i]))continue;const o=R.at(s);R.kreuz.push({s,x:o.x,z:o.z,h:o.h,w,sig:!!t,bue:t==='b',nur:a&&b?0:a?1:-1,hr,lr,hl,ll,l1:1})}}
  const frei=(s,w)=>{for(const k of R.kreuz)if(abs(k.s-s)<w)return false;return true};
  if(raw.ecken)for(const e of raw.ecken){const q=R.nah(e.x,e.z);R.kreuz.push({s:q.i*DS,ecke:e,x:e.x,z:e.z,w:5,sig:R.env[q.i]==='c'||R.env[q.i]==='m',hw:R.rw[q.i]})}
  if(!D1)for(let s=140;s<R.len-140;s+=20){const i=R.ix(s),t=R.typ[i],e=R.env[i];if('TQX'.includes(t))continue;
    if(R.stopD[i]<(bahn?72:42)||abs(R.K[i])>.006||!frei(s,e==='c'?130:e==='m'?170:t==='R'?700:e==='f'||e==='l'?420:200))continue;
    if(tun.some(u=>s>u.a-45&&s<u.b+45))continue; if(rnd()<.35)continue;
    const ps=t==='R'?0:e==='c'?.75:e==='m'?.55:e==='g'?.4:e==='w'?.22:.08; const big=rnd()<ps;
    const o=R.at(s);R.kreuz.push({s,x:o.x,z:o.z,h:o.h+(rnd()-.5)*.35,w:big?4.6:t==='R'?3:3.2,sig:big||t==='R',bue:t==='R',nur:big||t==='R'?0:rnd()<.35?0:rnd()<.5?1:-1})}
  R.kreuz.sort((a,b)=>a.s-b.s);
  R.kreuz.forEach((k,q)=>{if(!k.sig)return;const m=k.w+(k.ecke?13:k.l1?3.5:5);R.sig.push({art:'ampel',k:q,sp:k.s-m,sm:k.s+m,s:k.s,t:rnd()*50,ph:rnd()<.5?'gruen':'rot',bue:k.bue})});
  for(const u of tun)for(const st of R.stops)if(st.u){for(const d of[1,-1]){const s=st.s+d*50;R.sig.push({art:'block',dir:d,s,sp:s,sm:s,ph:'rot',t:0,U:st.i});
      const nx=R.stops[st.i+d];if(nx&&nx.u&&abs(nx.s-st.s)>330){const s2=nx.s-d*75;R.sig.push({art:'block',dir:d,s:s2,sp:s2,sm:s2,ph:'gruen',t:0,U:-1})}}}
  R.sig=R.sig.filter((a,i)=>!(a.art==='block'&&R.sig.findIndex(b=>b.art==='block'&&b.s===a.s&&b.dir===a.dir)!==i));
  R.sig.sort((a,b)=>a.s-b.s);
  // Fahrspur der Autos: seitlicher Abstand zur Achse, null = keine Straße
  R.spur=(i,c)=>{if(!D1)return (!bahn||'SEQ'.includes(R.typ[i]))?c*R.lane[i]:null;const t=R.typ[i];if(t==='S'||t==='E')return c*R.lane[i];if(t!=='R')return null;const k=round((i*DS-D1.ext)/D1.ds);const p=D1.pl[k]??D1.pr[k];return p==null||abs(p)<R.tz[i]+3.4?null:p+c*1.7};
  if(D1){ // Gleise mit Wendeschleifen
    R.gl={};const J0=78+D1.ext,JE=2*floor((D1.halte[21][1]-52)/2);R.J0=J0;R.JE=JE;
    for(const d of[1,-1]){let p=[],S0=[];const mitte=[];for(let s=J0;s<=JE;s+=2){const o=R.at(s,d*R.v(R.cc,s));mitte.push([o.x,o.z,s])}
      if(d<0)mitte.reverse();const A=d>0?D1.loops.a1:D1.loops.e2,E=d>0?D1.loops.e1:D1.loops.a2;const weg=a=>{const o=[0];for(let i=1;i<a.length;i++)o.push(o[i-1]+hypot(a[i][0]-a[i-1][0],a[i][1]-a[i-1][1]));return o};
      const a=A.map(v=>[v[0],v[1]]);a.push([mitte[0][0],mitte[0][1]]);const wa=weg(a),la=wa[wa.length-1];a.pop();const e=[[mitte[mitte.length-1][0],mitte[mitte.length-1][1]],...E],we=weg(e);const sa=mitte[0][2],se=mitte[mitte.length-1][2];
      const al=[...a.map((v,i)=>[v[0],v[1],sa-d*(la-wa[i])]),...mitte,...E.map((v,i)=>[v[0],v[1],se+d*we[i+1]])];const w=weg(al),Ln=w[w.length-1],n2=floor(Ln);const G={n:n2+1,x:new Float64Array(n2+1),z:new Float64Array(n2+1),s:new Float64Array(n2+1),y:new Float64Array(n2+1)};
      for(let i=0,j=0;i<=n2;i++){while(j<al.length-2&&w[j+1]<i)j++;const t=(i-w[j])/max(1e-6,w[j+1]-w[j]);G.x[i]=lerp(al[j][0],al[j+1][0],t);G.z[i]=lerp(al[j][1],al[j+1][1],t);G.s[i]=lerp(al[j][2],al[j+1][2],t)}
      const gg=(A,r)=>{for(let k=0;k<3;k++){const B=A.slice();for(let i=0;i<A.length;i++){const q=min(r,i,A.length-1-i);let a=0;for(let j=-q;j<=q;j++)a+=B[i+j];A[i]=a/(2*q+1)}}};gg(G.x,5);gg(G.z,5);
      G.at=(q,o={})=>{q=clamp(q,0,G.n-1.001);const i=floor(q),t=q-i;o.x=lerp(G.x[i],G.x[i+1],t);o.z=lerp(G.z[i],G.z[i+1],t);o.y=lerp(G.y[i],G.y[i+1],t);const a=max(0,i-1),b=min(G.n-1,i+2);o.h=atan2(G.x[b]-G.x[a],-(G.z[b]-G.z[a]));o.i=i;return o};
      G.q=s=>{let a=0,b=G.n-1;while(b-a>1){const m=(a+b)>>1;if((G.s[m]-s)*d>0)b=m;else a=m}return a+clamp((s-G.s[a])/((G.s[b]-G.s[a])||1),0,1)};R.gl[d]=G}
    for(const d of[1,-1]){const G=R.gl[d];for(let i=0;i<G.n;i++){const s=clamp(G.s[i],0,R.len-1),n=R.nah(G.x[i],G.z[i],120),y0=R.v(R.Y,s);const dd=n?n.d:99;G.y[i]=s<J0+6||s>JE-6?lerp(n?R.Y[n.i]:y0,R.boden(G.x[i],G.z[i])+.12,smooth((dd-5)/8)):y0}}}
  if(D1){for(const d of[1,-1]){const G=R.gl[d];for(let i=4;i<G.n-4;i++){const s=G.s[i];if(s<D1.halte[0][1]-40||s>D1.halte[21][1]+40)continue;const a=atan2(G.x[i+4]-G.x[i],-(G.z[i+4]-G.z[i])),b=atan2(G.x[i]-G.x[i-4],-(G.z[i]-G.z[i-4])),k=abs(wrap(a-b))/4;if(k<.004)continue;const v=max(15,floor(sqrt(1/k)*3.6/10+.05)*10);const c=round(s/DS);for(let j=max(0,c-2);j<=min(N-1,c+2);j++)R.lim[j]=min(R.lim[j],v)}}
    for(let i=0;i<N;){let j=i;while(j<N&&R.lim[j]===R.lim[i])j++;if(j-i<30&&i>0&&j<N&&R.lim[i-1]<R.lim[i]&&R.lim[j]<R.lim[i]){const m=max(R.lim[i-1],R.lim[j]);for(let k=i;k<j;k++)R.lim[k]=m}i=j}}
  let km=0;for(let i=0;i<N;i++)km=max(km,abs(R.K[i]));R.Rmin=1/km;
  return R;
}
