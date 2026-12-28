// Detmolder Straße zwischen Landgericht und Sieker: Fahrspuren, Parkstreifen, Abbiegespuren und Sperrflächen, abgelesen aus den Luftbildern 2025 der Stadt Bielefeld (CC BY 4.0).
// Streckenmeter auf rund einen Meter, Querlagen auf wenige Dezimeter genau. Im Schatten der Häuser (meist Südseite) sind Linien aus sichtbaren Teilen ergänzt. Belegung der Parkstände zufällig.
import {W} from './geo.js';import {hash2} from './route.js';
const {abs,floor,min,max,hypot,ceil,sign}=Math;
// mehr: zusätzliche Fahrbahnbreite je Seite [Streckenmeter, m]. park: [Seite, von, bis, Abstand der Stellplatzmitte vom Gleis, Lage: 0 Fahrbahn, 1 Bucht im Gehweg]
// spur: Linien [Art, [s,q] ...], Art d kurz gestrichelt (Schutzstreifen), l Leitlinie, s durchgezogen. links: Abbiegespur auf den Gleisen [Fahrtrichtung, von, bis]
export const PLAN={2:{von:5214,bis:7268,
 mehr:{'-1':[[5200,2.9],[5232,2.9],[5262,1.4],[5292,0],[6668,0],[6690,4.9],[6790,4.7],[6812,2.6],[6836,0]],1:[[5200,1.7],[5290,1.5],[5318,0]]},
 park:[[-1,5216,5250,8.6,0],[-1,5258,5330,6,0],[-1,5354,5402,8.3,1],[-1,5628,5650,6.2,0],[-1,5703,5736,6.4,0],[-1,5813,5832,8.3,1],[-1,5836,5884,8.9,1],[-1,5966,5998,8.2,1],[-1,6010,6018,7,0],[-1,6373,6394,8.5,1],[-1,6401,6421,8.5,1],[-1,6429,6442,8.5,1],[-1,6447,6466,8.5,1],[-1,6500,6521,8.4,1],[-1,6529,6552,8.4,1],[-1,6557,6586,8.4,1],[-1,6590,6602,8.4,1],[-1,6926,6951,8.8,1],[-1,6961,6978,8.8,1],[-1,6982,6998,8.7,1],[-1,7033,7059,8.9,1],[-1,7145,7156,8.9,1],
  [1,5812,5834,8.7,1],[1,6408,6436,7.9,1],[1,7003,7047,8,1]],
 spur:[['d',[5405,-6.4],[5442,-6.4]],['d',[5462,-6.5],[5592,-6.5]],['d',[5404,5.7],[5444,5.9]],['d',[5462,6],[5596,6]],['d',[5652,-5.9],[5700,-5.9]],['d',[5738,-5.8],[5806,-5.6]],['d',[5836,-6],[5905,-6.3]],['d',[5840,5.8],[5904,6]],['d',[5940,-6.6],[5996,-6.1]],['d',[5940,6.3],[5996,5.9]],['d',[6020,-5.8],[6104,-6.1]],['d',[6012,5.8],[6104,6]],['d',[6120,-6.1],[6198,-6]],['d',[6120,6],[6198,5.9]],['d',[6212,-6.3],[6330,-6.6]],['d',[6212,6.3],[6330,6.6]],['d',[6824,-6.3],[6874,-6]],['d',[6824,6.2],[6874,6]],['d',[7064,-5.8],[7178,-6.3]],['d',[7120,6.2],[7184,6]],
  ['l',[6694,-6.7],[6792,-6.7]],['l',[6686,-10],[6792,-9.9]],['s',[6676,-3.4],[6702,-3.6]],['s',[6796,-3.7],[6822,-3.2]]],
 links:[[1,5404,5446],[-1,5482,5560],[-1,5614,5646],[1,5872,5905],[-1,5944,5962],[1,6846,6870],[-1,7134,7158]],
 pfeil:[[-1,6712,-8.4,'g'],[-1,6712,-11.6,'r'],[-1,6712,-5.2,'g'],[-1,6742,-8.4,'g'],[-1,6742,-11.6,'r'],[-1,6742,-5.2,'g'],[1,5432,4.4,'g'],[-1,5496,-4.6,'g'],[1,5890,4.6,'g'],[-1,5960,-4.8,'g']],
 sperr:[[[5216,-4.4],[5284,-2],[5284,-.5],[5216,-1.1]]]}};
const an=(L,s)=>{if(s<L[0][0]||s>L[L.length-1][0])return 0;for(let i=1;i<L.length;i++)if(s<=L[i][0]){const a=L[i-1],b=L[i];return a[1]+(b[1]-a[1])*(s-a[0])/(b[0]-a[0])}return 0};
export function planBreite(R,D,DS){const P=PLAN[R.linie];R.mehr={1:new Float32Array(R.N),'-1':new Float32Array(R.N)};if(!P)return;R.plan=P;for(const m of[1,-1])for(let i=0;i<R.N;i++)R.mehr[m][i]=an(P.mehr[m],i*DS)}
// geparkte Autos: Reihen mit Lücken
export function planParken(Wt,CH,DS){const R=Wt.R,P=R.plan;if(!P)return;for(const[m,a,e,q]of P.park)for(let s=a+2.7,k=0;s<e-2;s+=5.4+hash2(k,a)*.6,k++){if(hash2(k*3+1,a)<.2)continue;const o=R.at(s,m*q);const c=floor(s/CH);(Wt._pk[c]=Wt._pk[c]||[]).push([o.x,0,o.z,o.h+(m>0?0:Math.PI),floor(hash2(a,k)*9),hash2(k,a+5)<.14?2:hash2(k,a+5)<.6?0:1,s,m*q])}
  for(const c in Wt._pk)for(const p of Wt._pk[c])if(p.length>6)p[1]=R.v(R.G,p[6])+.012+(istBucht(R,p[7],p[6])?.0:0)}
const istBucht=(R,q,s)=>abs(q)-1>R.rw[R.ix(s)]+R.mehr[q>0?1:-1][R.ix(s)]-.3;
export const planGilt=(R,s)=>R.plan&&s>=R.plan.von&&s<=R.plan.bis;
export function*planBau(Wt,c,b,CH,DS){const R=Wt.R,P=R.plan;if(!P)return;const s0=c*CH,s1=s0+CH;if(s1<P.von||s0>P.bis)return;
  const p=(s,q,y=.012)=>{const o=R.at(s,q);return[o.x,R.v(R.G,s)+y,o.z]},im=s=>s>=s0&&s<s1&&!(R.platz&&(o=>R.platz.in(o.x,o.z))(R.at(s,0)));
  const fl=(k,a,e,q0,q1,y,us,col)=>{for(let s=a;s<e-.01;s+=2){const t=min(e,s+2);if(!im(s))continue;const f=typeof q0==='function'?q0:()=>q0,g=typeof q1==='function'?q1:()=>q1;b(k).quad(p(s,f(s),y),p(s,g(s),y),p(t,g(t),y),p(t,f(t),y),[f(s)/us,s/us],[g(s)/us,s/us],[g(t)/us,t/us],[f(t)/us,t/us],col)}};
  const lin=(L,br,an,aus,y=.012)=>{let v=0;for(let i=1;i<L.length;i++){const A=L[i-1],B=L[i],l=hypot(B[0]-A[0],B[1]-A[1]),n=[-(B[1]-A[1])/l*br/2,(B[0]-A[0])/l*br/2],e=t=>[A[0]+(B[0]-A[0])*t/l,A[1]+(B[1]-A[1])*t/l];for(let t=0;t<l;){const ph=(v+t)%(an+aus),r=max(.02,min(l-t,ph<an?an-ph:an+aus-ph,2));if(ph<an-1e-6||!aus){const a=e(t),d=e(t+r);if(im(a[0]))b('weiss').quad(p(a[0]+n[0],a[1]+n[1],y),p(d[0]+n[0],d[1]+n[1],y),p(d[0]-n[0],d[1]-n[1],y),p(a[0]-n[0],a[1]-n[1],y),[0,0],[1,0],[1,1],[0,1],W),b('weiss').quad(p(a[0]-n[0],a[1]-n[1],y),p(d[0]-n[0],d[1]-n[1],y),p(d[0]+n[0],d[1]+n[1],y),p(a[0]+n[0],a[1]+n[1],y),[0,0],[1,0],[1,1],[0,1],W)}t+=r}v+=l}};
  // Parkstände: Pflaster im Gehweg oder Streifen auf der Fahrbahn, Randlinie gestrichelt
  for(const[m,a,e,q,bucht]of P.park){if(e<s0||a>s1)continue;const rb=s=>{const i=R.ix(s);return R.rw[i]+R.mehr[m][i]};if(bucht){const i0=s=>m*(rb(s)-.04),i1=()=>m*(q+1.05),A=m>0?i0:i1,B=m>0?i1:i0;fl('pflaster',a,e,A,B,.136,2.2,[.74,.73,.72])}else{lin([[a,m*(q-1.05)],[e,m*(q-1.05)]],.12,1,1);for(let s=a;s<=e+.1;s+=max(5.4,(e-a)/max(1,floor((e-a)/5.7))))lin([[s,m*(q-1.05)],[s,m*(q+.9)]],.1,9,0)}yield}
  for(const[k,...L]of P.spur){k==='d'?lin(L,.12,1,1):k==='l'?lin(L,.12,3,6):lin(L,.12,9,0);yield}
  // Linksabbieger warten auf den Gleisen: Pfeile in der Mitte
  const pf=(d,s,q,art)=>{const P2=(l,r)=>[s+d*l,q+d*r],Q=(...A)=>{const B=A.map(([r,l])=>P2(l,r)),f=B.reduce((v,x,i)=>{const y=B[(i+1)%B.length];return v+x[1]*y[0]-y[1]*x[0]},0);if(f<0)B.reverse();if(!im(s))return;const V=B.map(([u,w])=>p(u,w,.013));if(V.length===4)b('weiss').quad(...V,[0,0],[1,0],[1,1],[0,1],W);else b('weiss').tri(...V,[0,0],[1,0],[0,1],W)};
    if(art==='g'){Q([-.08,0],[.08,0],[.08,3.6],[-.08,3.6]);Q([-.28,3.5],[.28,3.5],[0,5])}else{const m=art==='l'?-1:1;Q([-.08,0],[.08,0],[.08,2.6],[-.08,2.6]);Q([-.08*m,2.2],[-.08*m,2.6],[.7*m,3.5],[.7*m,3.1]);Q([.6*m,2.7],[.6*m,3.9],[1.25*m,3.3])}};
  for(const[d,a,e]of P.links){if(e<s0||a>s1)continue;const i=R.ix((a+e)/2),mi=(R.of[1][i]+R.of[-1][i])/2,q=d>0?max(mi,R.of[1][i]-1.5):min(mi,R.of[-1][i]+1.5);for(const t of[.25,.8])pf(d,d>0?a+(e-a)*t:e-(e-a)*t,q,'l')}
  for(const[d,s,q,art]of P.pfeil)pf(d,s,q,art);yield;
  for(const L of P.sperr){lin([...L,L[0]],.12,9,0);const a=L[0][0],e=L[1][0];for(let s=a+3;s<e;s+=3.2){const t=(s-a)/(e-a),o=L[0][1]+(L[1][1]-L[0][1])*t,u=L[3][1]+(L[2][1]-L[3][1])*t;lin([[s-2,o],[s,u]],.5,9,0)}}}
