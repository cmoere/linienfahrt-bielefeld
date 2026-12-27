// Straßenkorridor neben der Linie 1 (Ein- und Abbiegen an echten Einmündungen) und Ersatzbusse bei gesperrter Strecke.
// Lage der Kreuzungen aus dem Stadtplan. Takt, Fahrzeiten und Zahl der Busse sind Spielannahmen, kein Plan von moBiel.
import {weg} from './ki.js';import {rng} from './route.js';
const {sin,cos,abs,min,max,hypot,floor,round,PI}=Math;
// Abschnitte mit Fahrbahn je Richtung c (+1 Senne): wo der Verkehr einbiegt und wo er wieder abbiegt
export function korridor(R){if(R._kor)return R._kor;const L=[];let r=null;for(let s=0;s<R.len;s+=5){const i=R.ix(s),k=R.spur(i,1)!=null&&R.spur(i,-1)!=null;if(k){if(r)r[1]=s;else r=[s,s]}else if(r){L.push(r);r=null}}if(r)L.push(r);
  const re=(K,c)=>K.l1&&!K.weg&&!K.bue&&(c>0?K.lr:K.ll)>=60;const o={1:[],'-1':[]};for(const[a,e]of L)for(const c of[1,-1]){const Q=R.kreuz.filter(k=>re(k,c)&&k.s>a+12&&k.s<e-12).sort((p,q)=>(p.s-q.s)*c);if(!Q.length)continue;const aus=Q[Q.length-1],ein=Q.length>1?Q[0]:null;const s0=ein?ein.s:c>0?a:e;if((aus.s-s0)*c<150)continue;o[c].push({a:min(s0,aus.s),e:max(s0,aus.s),ein,aus})}
  o.re=re;o.in=(s,c)=>o[c].find(q=>s>=q.a&&s<=q.e)||null;o.K=(s,c,vor)=>{// nächste geeignete Einmündung vor oder hinter s
    const A=o.in(s,c);if(!A)return null;const Q=R.kreuz.filter(k=>re(k,c)&&k.s>=A.a-1&&k.s<=A.e+1&&(vor?(s-k.s)*c>25:(k.s-s)*c>25));return Q.sort((p,q)=>abs(p.s-s)-abs(q.s-s))[0]||null};return R._kor=o}
// Bogen zwischen Fahrspur und Seitenstraße, aus: rechts abbiegen, sonst rechts einbiegen
// T: Anschluss an das Netz der Nebenstraßen (stadtnetz.js), dann folgt der Bogen dem wirklichen Straßenverlauf
export function bogen(R,K,c,aus,T){const rw=R.rw[R.ix(K.s)],h=T?T.h:c>0?K.hr:K.hl,l=T?T.l:min(48,(c>0?K.lr:K.ll)-rw-8),hi=aus?h:h+PI,s1=K.s+(aus?-c:c)*(K.w+3),i=R.ix(s1),p=R.at(s1,R.spur(i,c)??c*R.lane[i]),hd=p.h+(c>0?0:PI);
  const S=T?d=>T.at(d-rw-5,aus):d=>({x:K.x+sin(h)*d+cos(hi)*1.65,z:K.z-cos(h)*d+sin(hi)*1.65}),q=S(rw+5),P0=aus?{x:p.x,z:p.z}:q,P1=aus?q:{x:p.x,z:p.z},h0=aus?hd:hi,h1=aus?hi:hd;const D=sin(h0)*-cos(h1)+cos(h0)*sin(h1);let C;if(abs(D)<.2)C={x:(P0.x+P1.x)/2,z:(P0.z+P1.z)/2};else{const t=((P1.x-P0.x)*-cos(h1)-(P1.z-P0.z)*sin(h1))/D;C={x:P0.x+sin(h0)*t,z:P0.z-cos(h0)*t}}
  const B=[];const z=S(rw+5+l);if(!aus)for(let k=0;k<10;k++){const t=T&&S(rw+5+l*(1-k/10));B.push(t?[t.x,t.z]:[z.x+(P0.x-z.x)*k/10,z.z+(P0.z-z.z)*k/10])}for(let k=0;k<=16;k++){const t=k/16,u=1-t;B.push([u*u*P0.x+2*u*t*C.x+t*t*P1.x,u*u*P0.z+2*u*t*C.z+t*t*P1.z])}if(aus)for(let k=1;k<=10;k++){const t=T&&S(rw+5+l*k/10);B.push(t?[t.x,t.z]:[P1.x+(z.x-P1.x)*k/10,P1.z+(z.z-P1.z)*k/10])}
  const S_=[0];for(let k=1;k<B.length;k++)S_.push(S_[k-1]+hypot(B[k][0]-B[k-1][0],B[k][1]-B[k-1][1]));return{L:S_[S_.length-1],s:s1,frei:aus?12:0,at:v=>{let k=1;while(k<B.length-1&&S_[k]<v)k++;const t=max(0,min(1,(v-S_[k-1])/(S_[k]-S_[k-1]||1))),a=B[k-1],b=B[k],x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;return{x,z:y,h:Math.atan2(b[0]-a[0],-(b[1]-a[1])),d:hypot(x-K.x,y-K.z)}}}}
export const BUS_CAP=75;
// Fahrten der Ersatzbusse eines Tages: ab dem Umsteigehalt nach jeder ankommenden Bahn, zurück nach kurzer Pause
export class Ersatz{
  constructor(R,bt,sev){this.R=R;const n=q=>R.stops.findIndex(s=>s.name===q),a=n(sev[0]),e=n(sev[1]);this.von=sev[0];this.bis=sev[1];const c=e>a?1:-1;this.c=c;const st=[];for(let i=a;c>0?i<=e:i>=e;i+=c)st.push(R.stops[i]);this.st=st;const r=rng(4711);
    const dt=[0];for(let i=1;i<st.length;i++){const d=abs(st[i].s-st[i-1].s),T=R.typ[R.ix((st[i].s+st[i-1].s)/2)]==='T';dt.push(dt[i-1]+round((d/(T?4.6:6.4)+45)/30)*30)}this.dauer=dt[dt.length-1];
    // Ankünfte der Bahnen am Umsteigehalt
    const an=bt.F.filter(f=>f.wEnd).map(f=>[f.H[f.H.length-1].t,f.zug,f]).sort((x,y)=>x[0]-y[0]);this.F=[];const bau=(dir,t0,k)=>{const S=dir===c?st:[...st].reverse(),D=dir===c?dt:dt.map((_,i)=>dt[dt.length-1]-dt[dt.length-1-i]);const H=S.map((s,i)=>({n:s.name,s:s.s,t:t0+D[i]-(i?22:0),ab:t0+D[i],p:s}));const f={id:'SEV'+dir+'-'+k+'-'+t0,c:dir,H,ab:t0,an:H[H.length-1].t,ziel:S[S.length-1].name,v:0,k};let b=0;f.n=H.map((h,i)=>{if(i===H.length-1)return 0;if(dir===c){b=i?round(b*(.72+r()*.2)):round(22+r()*46)}else b=min(BUS_CAP,b+round(1+r()*6));return b});this.F.push(f);return f};
    for(const[t,z,b]of an)for(let k=0;k<(z==='m8dmb4'?2:1);k++){const f=bau(c,t+210+k*75,k);f.bahn=b;bau(-c,f.an+300,k)}
    // Umläufe
    const A=[...this.F].sort((x,y)=>x.an-y.an);let nr=0;for(const f of[...this.F].sort((x,y)=>x.ab-y.ab)){const g=A.find(g=>!g.nach&&g.c===-f.c&&g.an+120<=f.ab);if(g){g.nach=f;f.uml=g.uml}else f.uml=++nr}this.busse=nr;this.wagen=k=>900+k}
  // Ort zur Uhrzeit: s, Fahrt oder Halt, nächster Halt, Fahrgäste. Ist der Bus in der 3D-Welt, gilt dessen Lage
  lage(f,t){if(f.fertig)return null;if(f.q){const q=f.q;return{f,s:q.s,halt:!!q.hl,i:q.i,n:f.n[max(0,q.hl?q.i:q.i-1)]||0,echt:1}}const H=f.H,n=H.length;t-=f.v;if(t<H[0].t-120||t>H[n-1].t+30)return null;let i=0;while(i<n-1&&t>=H[i].ab)i++;if(i===0||t>=H[i].t)return{f,s:H[i].s,halt:true,i,n:f.n[max(0,i-(t<H[i].ab-8?1:0))]||0};const a=H[i-1],b=H[i],D=abs(b.s-a.s);return{f,s:a.s+f.c*weg(D,b.t-a.ab,t-a.ab,.9),halt:false,i,n:f.n[i-1]}}
  aktiv(t){const o=[];for(const f of this.F){/* Anschluss: der Bus wartet auf eine verspätete Bahn */if(f.bahn&&!f.q&&f.bahn.v>f.v&&t<f.ab+f.v)f.v=min(1200,f.bahn.v);if(t<f.ab-130||t>f.an+900)continue;const l=this.lage(f,t);if(l)o.push(l)}return o}
  naechste(name,c,t,m=3){const o=[];for(const f of this.F){if(c&&f.c!==c)continue;const i=f.H.findIndex(h=>h.n===name);if(i<0||i===f.H.length-1||f.fertig)continue;const a=f.H[i].ab+f.v;if(a>=t-10&&a<t+3600)o.push([a,f])}return o.sort((x,y)=>x[0]-y[0]).slice(0,m)}
}
