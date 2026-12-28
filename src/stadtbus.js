// Moderne Niederflur-Stadtbusse: Solobus 12,1 m und Gelenkbus 18,1 m. Form und Maße nach heutigen Stadtbussen dieser Bauart (Breite 2,55 m, Radstand 5,9 und 5,99 m),
// eigene Ausführung ohne Stern und Markennamen. Ausgabe wie bei den Autos: b Lack, gl Glas, sw Schwarzteile, li und re Leuchten, led Zielanzeige
import {GB,W} from './geo.js';
const {sin,cos,PI,abs,min,max,hypot,sign}=Math;
const dk=[.022,.023,.026],gr=[.16,.17,.18],hg=[.50,.52,.54],BLAU=[.030,.145,.40],ROT=[.62,.10,.035];
const B=1.272,DACH=3.04,HAUBE=3.32;
// Einzug der Seitenwand je Höhe
const ein=y=>y<.5?.035*(.5-y)/.24:y<1?0:y<2.6?.045*((y-1)/1.6)**2:y<2.8?.045+.055*(y-2.6)/.2:min(.36,.10+.26*((y-2.8)/(DACH-2.8))**1.7);
export const GELENK={vorn:10.35,hinten:7.775,dreh:10.35,achse:4.26,L:18.125};
// Karosserieteil: a vorn, e hinten (z), bug und heck gerundet oder gerade am Gelenk
function teil({a,e,bug,heck,achsen,tueren,scheiben,haube}){const L=new GB(),S=new GB(),D=new GB(),li=new GB(),re=new GB(),E=new GB();const bx=(Q,x,y,z,w,h,l,c,r=0)=>Q.box(x,y,z,w,h,l,r,c,{boden:1});
  // Grundriss der rechten Hälfte von der Mitte vorn bis zur Mitte hinten: x, z, Normale, Neigungsanteil, Bereich
  const O=[],add=(x,z,nx,nz,n,b)=>{const l=hypot(nx,nz)||1;O.push({x,z,nx:nx/l,nz:nz/l,n,b})};
  if(bug){const rx=.62,rz=.50,bo=.13;for(let i=0;i<=7;i++){const x=(B-rx)*i/7;add(x,a+bo*(x/B)**2*.8,x*.14,-1,1,'v')}const x0=B-rx,z0=a+bo*(x0/B)**2*.8;for(let i=1;i<=11;i++){const t=i/11*PI/2;add(x0+sin(t)*rx,z0+(1-cos(t))*rz,sin(t)*rz+.02,-cos(t)*rx,(1-sin(t)*.85),i<5?'v':i<9?'c':'s')}}
  else{add(0,a,0,-1,0,'g');add(B-.06,a,0,-1,0,'g');add(B,a+.05,1,-.6,0,'s')}
  const zA=O[O.length-1].z,zE=heck?e-.34:e-.05,M=new Set([zA,zE]);for(const t of[...tueren,...scheiben])for(const v of t)if(v>zA+.02&&v<zE-.02)M.add(v);for(const k of achsen)for(const d of[-.62,.62])if(k+d>zA&&k+d<zE)M.add(k+d);const Z=[...M].sort((p,q)=>p-q);
  for(let i=1;i<Z.length;i++){const n=max(1,Math.round((Z[i]-Z[i-1])/1.1));for(let k=1;k<=n;k++)add(B,Z[i-1]+(Z[i]-Z[i-1])*k/n,1,0,0,'s')}
  if(heck){const r=.34;for(let i=1;i<=7;i++){const t=i/7*PI/2;add(B-r+cos(t)*r,zE+sin(t)*r,cos(t),sin(t),0,i<4?'s':'h')}for(let i=1;i<=6;i++){const x=(B-r)*(1-i/6);add(x,e+.05*(1-(x/B)**2),x*.06,1,0,'h')}}else{add(B-.06,e,.6,1,0,'g');add(0,e,0,1,0,'g')}
  const Y=[.27,.36,.50,.66,.84,1.00,1.12,1.50,1.95,2.36,2.50,2.62,2.74,2.86,2.95,3.01,DACH];
  const neig=y=>y<.5?.02:y<.95?.02*(1-(y-.5)/.45):.115*((y-.95)/(DACH-.95))**1.25+(y>2.86?.10*((y-2.86)/.18)**2:0);
  const pkt=(o,y,aus=0)=>{const i=ein(y)-aus;return[max(0,o.x-o.nx*i*(o.x>.02?1:0)),y,o.z-o.nz*i*(o.n>0?.35:1)+o.n*neig(y)]};
  const nrm=(o,y)=>{const d=(ein(y+.03)-ein(y-.03))/.06,ny=d+(o.n>.3?.05:0),l=hypot(1,ny);return[o.nx/l,ny/l,o.nz/l]};
  const inT=(z0,z1)=>tueren.some(t=>z0>=t[0]-.01&&z1<=t[1]+.01),inS=(z0,z1)=>scheiben.some(t=>z0>=t[0]-.01&&z1<=t[1]+.01);
  // Werkstoff je Feld: b Lack, s Glas, d Schwarz matt, k Farbe
  const art=(o,p,y0,y1,r)=>{const y=(y0+y1)/2,z0=min(o.z,p.z),z1=max(o.z,p.z);if(o.b==='g')return['D',dk];
    if(p.b==='v'){if(y<.36)return['D',gr];if(y<.95)return['L',W];if(y<2.62)return['S',W];if(y<2.95)return['S',W];return['L',W]}
    if(p.b==='c'){if(y<.36)return['D',gr];if(y<1)return['L',W];if(y<2.62)return y<1.05?['L',W]:['S',W];if(y<2.86)return['D',dk];return['L',W]}
    if(p.b==='h'){if(y<.36)return['D',gr];if(y<.50)return['L',BLAU];if(o.x<.98&&y>1.5&&y<2.36)return['S',W];if(y>2.5&&y<2.86&&o.x<.98)return['D',dk];return['L',W]}
    if(y<.36)return['D',gr];if(r&&inT(z0,z1))return y<2.5?['S',W]:y<2.62?['D',dk]:['L',W];
    if(y>1.00&&y<2.50&&(inS(z0,z1)||y>1.12&&z0>scheiben[0][0]-.01&&z1<scheiben[scheiben.length-1][1]+.01))return inS(z0,z1)?['S',W]:['D',dk];
    if(y>=2.50&&y<2.62&&z0>scheiben[0][0]-.4&&z1<scheiben[scheiben.length-1][1]+.01)return['D',dk];
    if(y<.50)return['L',BLAU];if(y<.66)return['L',BLAU];return['L',W]};
  const Q={L,S,D};for(const s of[1,-1])for(let i=0;i<O.length-1;i++)for(let j=0;j<Y.length-1;j++){const o=O[i],p=O[i+1],[m,c]=art(o,p,Y[j],Y[j+1],s>0),q=Q[m],k=q.i.length,tief=m==='S'?-.012:0;const v=(u,y)=>{const a=pkt(u,y,tief),n=nrm(u,y);return q.v(s*a[0],a[1],a[2],s*n[0],n[1],n[2],u.z,y,c)};const w=[v(o,Y[j]),v(p,Y[j]),v(p,Y[j+1]),v(o,Y[j+1])];q.i.push(w[0],w[1],w[2],w[0],w[2],w[3]);q.richte(k)}
  // Dach schließen, darauf die flache Verkleidung der Batterien und der Klimaanlage
  {const k=L.i.length;for(let i=0;i<O.length-1;i++)for(const s of[1,-1]){const p=pkt(O[i],DACH),q=pkt(O[i+1],DACH);const w=[L.v(s*p[0],DACH,p[2],0,1,0,0,0,W),L.v(s*q[0],DACH,q[2],0,1,0,0,0,W),L.v(0,DACH+.02,q[2],0,1,0,0,0,W),L.v(0,DACH+.02,p[2],0,1,0,0,0,W)];L.i.push(w[0],w[1],w[2],w[0],w[2],w[3])}L.richte(k)}
  for(const[z0,z1]of haube){const P=[[1.02,DACH-.02],[1.0,DACH+.12],[.94,HAUBE-.05],[.84,HAUBE],[0,HAUBE+.015]],r=.30,k=L.i.length;const Zs=[[z0,.0],[z0+r*.35,.62],[z0+r,1],[z1-r,1],[z1-r*.35,.62],[z1,0]];for(let i=0;i<5;i++)for(let j=0;j<4;j++)for(const s of[1,-1]){const v=(a,b)=>{const[z,f]=Zs[a],[x,y]=P[b],h=DACH-.02+(y-DACH+.02)*f;const nx=j<2?1:j===2?.5:0,ny=j<2?.12:1,nz=i===0||i===1?-.7*(1-f):i>=3?.7*(1-f):0,l=hypot(nx,ny,nz);return L.v(s*x*(.9+.1*f),h,z,s*nx/l,ny/l,nz/l,0,0,[.95,.96,.96])};const w=[v(i,j),v(i+1,j),v(i+1,j+1),v(i,j+1)];L.i.push(w[0],w[1],w[2],w[0],w[2],w[3])}L.richte(k);for(let z=z0+.8;z<z1-.6;z+=1.15)for(const s of[1,-1])bx(D,s*1.0,DACH+.03,z,.03,.10,.62,gr)}
  bx(D,0,.17,(a+e)/2,2.1,.14,e-a-.7,dk);
  const sx=(y)=>B-ein(y);
  for(const s of[1,-1]){
    // Fensterstege und Kappfenster
    for(const[z0,z1]of scheiben){if(s>0&&inT(z0,z1))continue;for(const z of[z0,z1])D.quad([s*(sx(1.02)+.004),1.02,z-.022],[s*(sx(1.02)+.004),1.02,z+.022],[s*(sx(2.5)+.004),2.5,z+.022],[s*(sx(2.5)+.004),2.5,z-.022],[0,0],[1,0],[1,1],[0,1],dk);if(z1-z0>1.1&&z1-z0<2.2)D.quad([s*(sx(2.1)+.004),2.10,z0],[s*(sx(2.1)+.004),2.10,z1],[s*(sx(2.13)+.004),2.13,z1],[s*(sx(2.13)+.004),2.13,z0],[0,0],[1,0],[1,1],[0,1],dk)}
    // Klappenfugen, Streifen über dem Fensterband
    for(let z=zA+.9;z<zE-.3;z+=1.22)if(!achsen.some(k=>abs(k-z)<.72)&&!(s>0&&tueren.some(t=>z>t[0]-.05&&z<t[1]+.05)))bx(D,s*(B+.001),.40,z,.006,.56,.008,[.30,.31,.32]);
    D.quad([s*(sx(2.665)+.003),2.655,zA+.3],[s*(sx(2.665)+.003),2.655,zE-.1],[s*(sx(2.70)+.003),2.70,zE-.1],[s*(sx(2.70)+.003),2.70,zA+.3],[0,0],[1,0],[1,1],[0,1],ROT);
    // Radausschnitt, Reifen, Felge mit Nabe
    for(const k of achsen){const n=16;for(let i=0;i<n;i++){const u=i/n*PI,v=(i+1)/n*PI,p=(t,r)=>[s*(B+.006),.49+sin(t)*r,k+cos(t)*r],q=D.i.length;D.quad(p(u,.50),p(v,.50),p(v,.575),p(u,.575),[0,0],[1,0],[1,1],[0,1],gr);D.richte(q)}{const n=18,q=D.i.length;for(let i=0;i<n;i++){const u=-.25+i/n*(PI+.5),v=-.25+(i+1)/n*(PI+.5),p=(t,r)=>[s*(B+.003),max(.26,.49+sin(t)*r),k+cos(t)*r];D.tri([s*(B+.003),.49,k],p(u,.555),p(v,.555),[0,0],[1,0],[1,1],[.008,.008,.009])}for(let t=q;t<D.i.length;t++)D.n[D.i[t]*3]=s,D.n[D.i[t]*3+1]=0,D.n[D.i[t]*3+2]=0;D.richte(q)}reifen(D,s,B+.006,k,.485)}
    // Seitenblinker, Rückstrahler
    for(let z=zA+1.6;z<zE;z+=2.9)bx(li,s*(B+.004),.70,z,.012,.035,.11,[1.4,.75,.10])}
  // Türen: zwei Schwenkschiebeflügel, Glas bis unten, Griffstangen innen
  for(const[t0,t1]of tueren){const m=(t0+t1)/2;for(const z of[t0,m,t1])for(let y=.36;y<2.5;y+=.535){const y1=min(2.5,y+.535),w=z===m?.030:.034;D.quad([sx(y)+.010,y,z+w],[sx(y)+.010,y,z-w],[sx(y1)+.010,y1,z-w],[sx(y1)+.010,y1,z+w],[0,0],[1,0],[1,1],[0,1],dk)}for(const y of[.36,2.46])bx(D,sx(y)+.002,y,m,.016,.05,t1-t0,dk);for(const z of[m-.12,m+.12])D.rohr([sx(1)-.05,.9,z],[sx(1.8)-.05,1.85,z],.014,6,[.85,.62,.08]);bx(D,sx(1.3)+.012,1.25,m-.05,.012,.07,.07,[.10,.35,.75])}
  if(bug){const zf=(x,y)=>a+.13*(x/B)**2*.8+neig(y);
    // Lampen: flache Einheit mit zwei Linsen und Lichtleiste, Nebelleuchte darunter
    for(const s of[1,-1]){const P=(x,y,o)=>{let u=O[0],v=O[1];for(let i=0;i<O.length-1;i++)if(O[i].x<=x&&O[i+1].x>=x){u=O[i];v=O[i+1];break}const t=(x-u.x)/((v.x-u.x)||1),n=[u.nx+(v.nx-u.nx)*t,u.nz+(v.nz-u.nz)*t];return[s*(x+n[0]*o),y,u.z+(v.z-u.z)*t+neig(y)*(u.n+(v.n-u.n)*t)+n[1]*o]};
      const fl=(Q,x0,x1,f0,f1,o,c,n=8)=>{for(let i=0;i<n;i++){const u=x0+(x1-x0)*i/n,v=x0+(x1-x0)*(i+1)/n,k=Q.i.length;Q.quad(P(u,f0(u),o),P(v,f0(v),o),P(v,f1(v),o),P(u,f1(u),o),[0,0],[1,0],[1,1],[0,1],c);for(let t=k;t<Q.i.length;t++){const w=Q.i[t]*3;Q.n[w]=s*.35;Q.n[w+1]=.05;Q.n[w+2]=-.93}Q.richte(k)}};
      const un=x=>.655+.03*((x-.62)/.55),ob=x=>.835+.075*((x-.62)/.55);fl(D,.60,1.20,un,ob,.010,[.018,.018,.02]);fl(li,.63,1.18,x=>ob(x)-.028,x=>ob(x)-.010,.016,W);for(const x of[.76,.95]){const p=P(x,(un(x)+ob(x))/2-.012,.017);li.scheibe(p,[s*.12,.02,-1],.058,16,W);D.scheibe([p[0],p[1],p[2]+.003],[s*.12,.02,-1],.072,16,[.42,.44,.46])}fl(li,1.06,1.18,x=>un(x)+.02,x=>un(x)+.055,.016,[1.5,.8,.12]);
      fl(D,.70,1.02,()=>.41,()=>.52,.010,dk);{const p=P(.86,.465,.016);li.scheibe(p,[s*.1,0,-1],.040,14,W)}
      // Spiegel als Fühler nach vorn, Scheibenwischer
      const w=P(1.10,2.70,.0);D.rohr(w,[s*1.33,2.66,a-.30],.024,7,dk);D.rohr([s*1.33,2.66,a-.30],[s*1.38,2.44,a-.34],.022,7,dk);oval(D,s*1.385,2.14,a-.33,.105,.29,.085,dk);D.quad([s*1.385-.075,1.93,a-.243],[s*1.385+.075,1.93,a-.243],[s*1.385+.075,2.35,a-.243],[s*1.385-.075,2.35,a-.243],[0,0],[1,0],[1,1],[0,1],[.42,.47,.52]);
      D.rohr([s*.42,1.10,zf(.42,1.10)-.02],[s*.10,2.02,zf(.1,2.02)-.02],.011,5,dk);D.rohr([s*.42,1.04,zf(.42,1.04)-.03],[s*.42,1.12,zf(.42,1.12)-.02],.02,6,dk)}
    // dunkle Blende unter der Scheibe mit schmaler Zierleiste, Stoßfängermitte, Kennzeichen
    for(let i=0;i<12;i++){const u=-.60+i*.1,f=(x,y,o)=>[x,y,zf(x,y)-o],k=D.i.length;D.quad(f(u,.70,.008),f(u+.1,.70,.008),f(u+.1,.80,.008),f(u,.80,.008),[0,0],[1,0],[1,1],[0,1],[.018,.018,.02]);D.quad(f(u,.795,.012),f(u+.1,.795,.012),f(u+.1,.808,.012),f(u,.808,.012),[0,0],[1,0],[1,1],[0,1],hg);D.quad(f(u*.95,.40,.008),f((u+.1)*.95,.40,.008),f((u+.1)*.95,.50,.008),f(u*.95,.50,.008),[0,0],[1,0],[1,1],[0,1],dk);for(let t=k;t<D.i.length;t++){const w=D.i[t]*3;D.n[w]=0;D.n[w+1]=0;D.n[w+2]=-1}D.richte(k)}bx(D,0,.545,zf(0,.6)-.008,.56,.13,.016,dk);bx(D,0,.555,zf(0,.6)-.014,.52,.11,.016,[.86,.86,.84]);bx(D,-.245,.555,zf(0,.6)-.016,.03,.11,.016,[.05,.12,.5]);
    // Zielanzeige hinter der Scheibe, dunkler Hintergrund
    const an=(x,y,z,w,h,ry)=>{const c=cos(ry),q=sin(ry),p=(u,v)=>[x+c*u,y+v,z-q*u];E.quad(p(-w/2,-h/2),p(w/2,-h/2),p(w/2,h/2),p(-w/2,h/2),[0,0],[1,0],[1,1],[0,1],W)};an(0,2.775,zf(0,2.90)-.030,1.62,.25,PI);an(sx(2.36)+.012,2.36,tueren[0][1]+.95,1.22,.17,PI/2)}
  if(heck){const zh=e+.05;for(const s of[1,-1]){oval(D,s*1.055,1.32,e-.045,.085,.44,.055,[.03,.012,.012]);for(const[y,c]of[[1.62,W],[1.44,W],[1.26,[1.5,.75,.1]],[1.08,W]])re.scheibe([s*1.06,y,e+.017],[s*.25,0,1],.058,14,c);bx(re,s*.96,.42,e+.01,.22,.045,.03,W);bx(re,s*.80,2.90,e-.11,.16,.03,.03,W)}
    bx(D,0,.62,zh-.012,1.72,.018,.02,gr);bx(D,0,1.40,zh-.012,1.72,.018,.02,gr);for(const s of[1,-1])bx(D,s*.86,.62,zh-.022,.018,.78,.03,gr);for(let k=0;k<7;k++)bx(D,0,.98+k*.052,zh-.004,1.25,.020,.012,[.12,.125,.13]);bx(D,0,.70,zh-.004,.52,.11,.014,[.9,.9,.88]);bx(D,0,.44,zh-.03,2.0,.10,.08,gr);
    const c=[0,2.68,e+.012-ein(2.68)*.2];E.quad([c[0]-.58,2.57,zh-.035],[c[0]+.58,2.57,zh-.035],[c[0]+.58,2.77,zh-.045],[c[0]-.58,2.77,zh-.045],[0,0],[1,0],[1,1],[0,1],W)}
  return{b:L.geo(),gl:S.geo(),sw:D.geo(),li:li.geo(),re:re.geo(),led:E.geo?E:E,_E:E,_D:D}}
function oval(Q,x,y,z,a,b,c,col){const n=14,m=8,k=Q.i.length,V=[];for(let j=0;j<=m;j++){const w=(j/m-.5)*PI;for(let i=0;i<=n;i++){const t=i/n*2*PI,p=[cos(w)*cos(t),sin(w),cos(w)*sin(t)],q=p.map(v=>sign(v)*abs(v)**.62);const N=[p[0]/a,p[1]/b,p[2]/c],l=hypot(...N);V.push(Q.v(x+q[0]*a,y+q[1]*b,z+q[2]*c,N[0]/l,N[1]/l,N[2]/l,0,0,col))}}for(let j=0;j<m;j++)for(let i=0;i<n;i++){const g=j*(n+1)+i;Q.i.push(V[g],V[g+n+1],V[g+1],V[g+1],V[g+n+1],V[g+n+2])}Q.richte(k)}
function reifen(D,s,b,z,r){const n=26,X=u=>s*(b+u),P=[[-.24,r*.96,.045],[-.03,r,.05],[.0,r*.95,.045],[.004,r*.66,.04]],F=[[.004,r*.66,.62],[-.035,r*.60,.50],[-.055,r*.42,.55],[-.02,r*.34,.62],[.012,r*.20,.52],[.012,0,.42]];const k=D.i.length;for(const[Q,g]of[[P,0],[F,1]])for(let i=0;i<n;i++)for(let j=0;j<Q.length-1;j++){const u=i/n*2*PI,v=(i+1)/n*2*PI,A=Q[j],C=Q[j+1],p=(q,t)=>[X(q[0]),r+sin(t)*q[1],z+cos(t)*q[1]],h=(A[2]+C[2])/2;const nx=C[0]-A[0]===0?1:abs(A[1]-C[1])/hypot(A[1]-C[1],C[0]-A[0]),nr=sign(C[0]-A[0]||0)*abs(C[0]-A[0])/hypot(A[1]-C[1],C[0]-A[0]);const w=[[A,u],[A,v],[C,v],[C,u]].map(([q,t])=>D.v(...p(q,t),s*nx,sin(t)*nr,cos(t)*nr,0,0,g?[h,h*1.01,h*1.03]:[.045,.045,.048]));D.i.push(w[0],w[1],w[2],w[0],w[2],w[3])}
  D.richte(k);for(let i=0;i<10;i++){const t=i/10*2*PI;D.scheibe([X(.004),r+sin(t)*r*.27,z+cos(t)*r*.27],[s,0,0],.016,6,[.22,.22,.23])}}
const fertig=(T,l)=>({b:T.b,gl:T.gl,sw:T.sw,li:T.li,re:T.re,led:T._E.p.length?T._E.geo():null,l});
let G={};
// Solobus: vorn −z, Mitte im Ursprung
export function solobus(){return G.s||(G.s=fertig(teil({a:-6.05,e:6.05,bug:1,heck:1,achsen:[-3.33,2.57],tueren:[[-5.42,-4.17],[-.72,.53],[3.62,4.87]],scheiben:[[-4.02,-2.55],[-2.55,-.72],[-.72,.53],[.53,1.98],[1.98,3.62],[3.62,4.87],[4.87,5.55]],haube:[[-4.3,-.4],[.2,4.9]]}),12.1))}
// Vorderwagen des Gelenkbusses, Mitte zwischen Bug und Drehpunkt im Ursprung
export function gelenkVorn(){if(G.v)return G.v;const a=-GELENK.vorn/2,T=teil({a,e:a+9.72,bug:1,heck:0,achsen:[a+2.72,a+8.62],tueren:[[a+.63,a+1.88],[a+5.05,a+6.30]],scheiben:[[a+2.03,a+3.5],[a+3.5,a+5.05],[a+5.05,a+6.30],[a+6.30,a+7.85],[a+7.85,a+9.45]],haube:[[a+1.8,a+5.4],[a+5.9,a+9.3]]});return G.v=fertig(T,GELENK.vorn)}
// Hinterwagen, Ursprung im Drehpunkt; Balg fest am Hinterwagen, halb so weit gedreht wirkt er wie im Original über beide Hälften
export function gelenkHinten(){if(G.h)return G.h;const T=teil({a:.62,e:7.775,bug:0,heck:1,achsen:[4.26],tueren:[[1.42,2.67],[5.30,6.55]],scheiben:[[.75,1.42],[1.42,2.67],[2.67,4.0],[4.0,5.30],[5.30,6.55],[6.55,7.28]],haube:[[1.1,6.4]]});return G.h=fertig(T,GELENK.hinten)}
// Faltenbalg um den Drehpunkt, je Falte ein Ring
export function balg(){if(G.b)return G.b;const D=new GB(),n=9,A=.66,P=[];const pr=[[1.20,.42],[1.22,1.0],[1.20,2.5],[1.10,2.86],[.92,2.98],[0,3.0]];const R=[...pr.map(p=>[p[0],p[1]]),...pr.slice(0,-1).reverse().map(p=>[-p[0],p[1]])];
  for(let i=0;i<=n*2;i++)P.push([-A+2*A*i/(n*2),i%2?1:.945]);for(let i=0;i<P.length-1;i++)for(let j=0;j<R.length-1;j++){const k=D.i.length,v=(a,b)=>{const[z,f]=P[a],[x,y]=R[b],c=i%2?1:-1;const m=1.75;return D.v(x*f,m+(y-m)*(1-(1-f)*.7),z,sign(x)*(j<2||j>R.length-4?.7:.2),j<2||j>R.length-4?.1:.8,c*.6,0,0,[.075,.078,.084])};const w=[v(i,j),v(i+1,j),v(i+1,j+1),v(i,j+1)];D.i.push(w[0],w[1],w[2],w[0],w[2],w[3]);D.richte(k)}
  D.box(0,.30,0,2.2,.14,1.3,0,[.03,.03,.033],{boden:1});const leer=new GB();leer.tri([0,-9,0],[0,-9,.01],[.01,-9,0],[0,0],[1,0],[0,1],W);return G.b={b:leer.geo(),gl:leer.geo(),sw:D.geo(),li:leer.geo(),re:leer.geo(),led:null,l:1.3}}
