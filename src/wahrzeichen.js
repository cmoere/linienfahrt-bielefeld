// Markante Gebäude auf ihren echten Grundrissen. Form nach Beschreibungen und Fotos, Höhen teils aus OpenStreetMap, sonst geschätzt
import {W} from './geo.js';
const {sin,cos,PI,abs,min,max,hypot,atan2,round}=Math;
// Vorgaben je Grundriss: weg = wird durch ein eigenes Modell ersetzt
const SAND=[1.0,1.05,1.22];
export const WAHR={6269:{weg:1},6270:{weg:1},6273:{weg:1},6274:{weg:1},6275:{weg:1},6276:{weg:1},
  6281:{mw:'sandst',H:14,col:SAND,flach:1},6238:{H:16.5,col:[.93,.88,.78],dach:'w',rot:1},6247:{H:19,col:[.80,.74,.60],dach:'w',rot:1},6216:{H:17,col:[.86,.81,.74],dach:'f'},6401:{mw:'sandst',H:9.5,col:SAND,flach:1},3584:{mw:'ziegel',H:10,col:W,flach:1}};
const ORTE=[{n:'Kunsthalle',x:-503,z:594,f:kunsthalle},{n:'Neustädter Marienkirche',x:-253,z:722,f:marien},{n:'Altes Rathaus',x:145,z:264,f:rathaus},{n:'Stadttheater',x:140,z:306,f:theater},{n:'Bartholomäuskirche',x:-1344,z:3902,f:bartho},{n:'Glückundseligkeit',x:-907,z:1340,f:martini}];
export const NAMEN=ORTE.map(o=>o.n);
export function*wahrzeichen(R,c,nC,CH,DS,b){for(const o of ORTE){const q=R.nah(o.x,o.z,500);if(!q||min(nC-1,max(0,Math.floor(q.i*DS/CH)))!==c)continue;yield;let y=1e9;for(const[a,e]of[[0,0],[12,0],[-12,0],[0,12],[0,-12]])y=min(y,R.boden(o.x+a,o.z+e));o.f(b,y,o.x,o.z)}}
// Zeichenhilfe in einem gedrehten System: l längs der Achse, q quer
function sys(b,x,z,h,y){const s=sin(h),c=cos(h),P=(l,q,v)=>[x+s*l+c*q,y+v,z-c*l+s*q];return{P,
  box:(m,l,q,v,w,H,L,f=W,uv=.4)=>{const p=P(l,q,v);b(m).box(p[0],p[1],p[2],w,H,L,h,f,{boden:1,uv})},
  // Satteldach mit First in Achsrichtung
  dach(m,l0,l1,w,v0,v1,f=W,g='sandst',gf=SAND){const A=P(l0,-w,v0),B=P(l0,w,v0),C=P(l1,w,v0),D=P(l1,-w,v0),E=P(l0,0,v1),F=P(l1,0,v1),t=abs(l1-l0)/3,k=hypot(w,v1-v0)/3,G=b(m),uv=[[0,0],[t,0],[t,k],[0,k]];const i=G.i.length;G.quad(D,A,E,F,...uv,f);G.quad(B,C,F,E,...uv,f);G.quad(A,D,F,E,...uv,f);G.quad(C,B,E,F,...uv,f);const Q=b(g);for(const[a,c2,d]of[[A,B,E],[C,D,F]]){Q.tri(a,c2,d,[0,0],[2*w/3,0],[w/3,k],gf);Q.tri(c2,a,d,[0,0],[2*w/3,0],[w/3,k],gf)}},
  // spitzer Helm mit n Seiten
  helm(m,l,q,v0,v1,r,n,f=W,dr=0){const S=P(l,q,v1),G=b(m);for(let i=0;i<n;i++){const a=dr+i/n*2*PI,e=dr+(i+1)/n*2*PI,A=P(l+cos(a)*r,q+sin(a)*r,v0),B=P(l+cos(e)*r,q+sin(e)*r,v0);G.tri(A,B,S,[0,0],[1,0],[.5,3],f);G.tri(B,A,S,[0,0],[1,0],[.5,3],f)}},
  fenster(l,q,v,w,H,seite){const d=.06;if(seite)this.box('fensterd2',l,q+seite*d,v,.12,H,w,[.07,.08,.10]);else this.box('fensterd2',l,q,v,w,H,.12,[.07,.08,.10])},
  // Treppengiebel quer zur Achse
  giebel(m,l,w,v0,stufen,sh,f=SAND){const n=stufen;for(let k=0;k<n;k++){const wk=w*(1-k/n);this.box(m,l,0,v0+k*sh,wk,sh+.02,.55,f);for(const s of[1,-1])this.box(m,l,s*(wk/2-.22),v0+(k+1)*sh,.44,.55,.62,f)}this.box(m,l,0,v0+n*sh,.5,1.4,.5,f)}}}
function kunsthalle(b,y,x,z){const S=sys(b,x,z,0,y),R=W,R2=[.9,.9,.9];S.box('beton',0,0,-.8,36,1.0,36,[.8,.78,.74]);
  S.box('glas2',0,0,.2,20,4.3,20,[.10,.12,.14]);for(const a of[-9,0,9])for(const e of[1,-1]){for(const[l,q,w,L]of[[e*11.4,a,1.3,4.2],[a,e*11.4,4.2,1.3]]){S.box('rotsand',l,q,.2,w,4.4,L,R);for(const t of[1,-1]){const p=L>w?S.P(l+t*L/2,q,.2):S.P(l,q+t*w/2,.2);b('rotsand').zyl(p[0],p[1],p[2],.65,.65,4.4,14,R)}}}
  // Obergeschosse: ausladender Kubus, Wandscheiben mit gerundeten Enden und schmalen Fensterschlitzen
  S.box('beton',0,0,4.5,27,.5,27,R2);S.box('glas2',0,0,5,25.6,8.6,25.6,[.07,.08,.10]);for(const e of[1,-1])for(const a of[-9.1,0,9.1]){S.box('rotsand',e*13.1,a,5,7.6,8.6,.9,R);S.box('rotsand',a,e*13.1,5,.9,8.6,7.6,R);for(const t of[1,-1]){let p=S.P(e*13.1,a+t*3.8,5);b('rotsand').zyl(p[0],p[1],p[2],.45,.45,8.6,12,R);p=S.P(a+t*3.8,e*13.1,5);b('rotsand').zyl(p[0],p[1],p[2],.45,.45,8.6,12,R)}}
  S.box('rotsand',0,0,13.6,27.4,1.3,27.4,R);S.box('flach',0,0,14.9,26.2,.05,26.2);S.box('beton',3,-2,14.9,8,1.6,6,[.7,.68,.66])}
function marien(b,y){const h=atan2(.94,-.35),S=sys(b,-279.4,711.7,h,y);S.dach('dachgrau',9,40,10.3,13.9,25,[.80,.84,.84]);S.dach('dachgrau',36,54.6,9.9,13.9,24,[.80,.84,.84]);for(const l of[14,20,26,32,39,45,51])for(const s of[1,-1]){S.fenster(l,s*10.45,3.2,1.7,8.2,s);S.box('sandst',l+3,s*10.9,0,1.5,11.5,1.0,SAND)}
  for(const s of[1,-1]){const q=s*6.9;S.box('sandst',7.4,q,-1,7.0,40,7.0,SAND);for(const v of[13,26,38.6])S.box('sandst',7.4,q,v,7.4,.5,7.4,[.92,.96,1.1]);for(const v of[17,29.5]){for(const e of[1,-1]){S.fenster(7.4,q+e*3.5,v,1.5,6,e);S.fenster(7.4+e*3.52,q,v,1.5,6,0)}}S.helm('dachgrau',7.4,q,39,78,4.75,8,[.62,.70,.68],PI/8);const p=S.P(7.4,q,77.6);b('metall').zyl(p[0],p[1],p[2],.07,.04,2.6,6,[.85,.72,.35])}
  S.box('sandst',6.6,0,-1,7.2,19,3,SAND);S.dach('dachgrau',4.8,9.5,3.7,18,22.5,[.80,.84,.84]);S.fenster(5.0,0,7,3,7.5,0)}
function rathaus(b,y){// Schauseite nach Westen zum Niederwall
  for(const[z,w,n]of[[250.4,11,5],[260,7.5,4],[274,12.5,6]]){const S=sys(b,104.6+(z===274?3.5:0),z,PI/2,y);S.giebel('sandst',.4,w,16.4,n,1.65);S.fenster(.10,0,17.2,1.3,2.3,0);if(n>4)for(const q of[-2.2,2.2])S.fenster(.10,q,17.0,1.1,1.9,0);S.box('sandst',.2,0,15.9,w+1,.5,1.2,[.9,.94,1.08]);S.dach('dachrot',.6,9,w/2-.4,16.4,16.4+n*1.45,W)}
  const S=sys(b,104.2,260,PI/2,y);S.box('sandst',-.4,0,0,6.4,5.6,1.8,SAND);for(const q of[-1.7,1.7])S.fenster(-1.32,q,.4,1.7,3.9,0);S.box('sandst',-.5,0,5.6,6.8,.9,2.2,[.9,.94,1.08]);const T=sys(b,130,262,0,y);T.box('sandst',0,0,19,4.6,5.5,4.6,SAND);T.helm('dachgrau',0,0,24.5,31,3.3,8,[.62,.74,.68],PI/8)}
function theater(b,y){const F=[1.02,1.04,1.16],h=atan2(101-93.3,-(308-298)),S=sys(b,97.2,302.6,h-PI/2,y);for(const s of[1,-1]){S.box('sandst',2.2,s*7.6,-.5,5.2,24.5,5.2,F);S.box('sandst',2.2,s*7.6,24,5.8,.6,5.8,[.92,.94,1.05]);S.helm('dachgrau',2.2,s*7.6,24.6,28.6,3.4,16,[.45,.62,.55]);for(const v of[4,10.5,17])S.fenster(-.42,s*7.6,v,1.6,4,0)}
  S.box('sandst',1.6,0,-.5,10.2,19.6,2.6,F);for(let k=0;k<9;k++){const t=(k+.5)/9*PI,w=9.8*sin(t*.5+PI/2)**.7;if(k<7)S.box('sandst',1.6,0,19+k*.62,max(1,9.8*(1-(k/7)**2)),.64,1.3,F)}for(const q of[-3.1,0,3.1]){S.fenster(.26,q,.3,1.9,3.7,0);S.fenster(.26,q,7.2,1.9,7.4,0)}S.box('metall',-1.6,0,4.5,11,.18,3.6,[.30,.38,.35])}
function bartho(b,y){const h=atan2(.93,-.05),S=sys(b,-1357.5,3903.2,h,y);S.dach('dachrot',2,24,6.4,9.4,17.5);S.box('sandst',3,0,-1,6,29,6,SAND);for(const e of[1,-1]){S.fenster(3,e*3.05,20,1.4,4.6,e);S.fenster(3+e*3.05,0,20,1.4,4.6,0)}S.helm('dachgrau',3,0,28,52,4.1,8,[.62,.70,.68],PI/8);for(const l of[10,15,20])for(const s of[1,-1])S.fenster(l,s*7,2.5,1.4,5,s)}
function martini(b,y){const Z=[.80,.46,.36],h=atan2(.96,.04),S=sys(b,-924,1341.5,h,y);S.dach('dachrot',4,34,6.6,9.9,19,W,'ziegel',W);S.box('ziegel',32,0,-1,5.6,27,5.6,W);for(const e of[1,-1]){S.fenster(32,e*2.85,18.5,1.3,4.4,e);S.fenster(32+e*2.85,0,18.5,1.3,4.4,0)}S.helm('dachgrau',32,0,26,46,3.85,8,[.60,.68,.66],PI/8);for(const l of[9,14,19,24])for(const s of[1,-1])S.fenster(l,s*7.1,2.5,1.4,5,s)}
