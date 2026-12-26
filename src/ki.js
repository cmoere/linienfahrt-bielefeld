// Übrige Züge der Linie 1 nach Fahrplan: jede Fahrt des Tages hat Umlauf, Zugverband, Wagennummern und eine Position zu jeder Uhrzeit
import {PLAN} from './fahrplan.js';
const {sqrt,min,max,abs,floor}=Math;
const M8=[560,595],MB=[511,515];
// Weg-Zeit-Kurve zwischen zwei Halten: anfahren, fahren, bremsen
export function weg(D,T,t,a=.85){if(t<=0)return 0;if(t>=T)return D;const q=T*T-4*D/a;if(q<=0){const b=4*D/(T*T);return t<T/2?b*t*t/2:D-b*(T-t)**2/2}const v=a*(T-sqrt(q))/2,ta=v/a;return t<ta?a*t*t/2:t>T-ta?D-a*(T-t)**2/2:v*(t-ta/2)}
export class Betrieb{
  constructor(R,tag,L=68.02){this.R=R;this.tag=tag;this.F=[];const n=R.stops.length;
    for(const d of[1,-1]){const st=d>0?R.stops:[...R.stops].reverse();for(const[ab,mu,sch]of PLAN[d][tag]){const H=st.map((s,i)=>({u:R.haltU(s,d,L),t:(ab+mu[i])*60}));this.F.push({d,ab:ab*60,an:(ab+mu[n-1])*60,H,sch:!!sch,v:0})}}
    // Umläufe: ankommender Zug übernimmt die nächste freie Abfahrt nach der Mindestwendezeit
    const an=[...this.F].sort((a,b)=>a.an-b.an),ab=[...this.F].sort((a,b)=>a.ab-b.ab);const frei=new Set(ab);let nr=0;const kette=f=>{let k=f,u=++nr;while(k){k.uml=u;frei.delete(k);let m=null;for(const x of ab)if(frei.has(x)&&x.d===-k.d&&x.ab>=k.an+180){m=x;break}if(m&&m.ab-k.an<3000){k.nach=m;m.vor=k}else m=null;k=m}};for(const f of ab)if(frei.has(f))kette(f);this.nUml=nr;
    // Verbände: überwiegend mit Beiwagen; Nummern je Umlauf ohne Doppelung zur selben Zeit
    for(const f of this.F){const u=f.uml-1;f.zug=u%5<4&&u<MB[1]-MB[0]+1?'m8dmb4':'m8d2';const a=M8[0]+(u*2)%36,b=M8[0]+(u*2+1)%36;f.nr=f.zug==='m8dmb4'?[a,MB[0]+u%5,b]:[a,b]}
    for(const f of this.F){const W=R.wende[-f.d];f.off=W;}
    an.length=0}
  // Lage einer Fahrt zur Zeit t: {u (Zugspitze auf Gleis d), v, halt, i} oder null
  lage(f,t){const v=f.v||0,R=this.R,H=f.H,n=H.length;t-=v;const w=f.vor?R.wende[-f.d]:0;
    if(t<H[0].t-20){if(!f.vor)return t>H[0].t-90?{u:H[0].u,v:0,halt:1,i:0}:null;const t0=max(f.vor.an+50+(f.vor.v||0)-v,min(H[0].t-150,f.vor.an+400));if(t<t0)return null;const u0=f.vor.H[n-1].u-w,D=H[0].u-u0,T=D/4.2;const q=weg(D,T,t-t0,.6);return{u:u0+q,v:q<D&&q>0?4:0,halt:q>=D,i:0}}
    if(t>H[n-1].t){const g=f.nach;const nt=t+v;if(g){const t0=max(f.an+50+v,min(g.H[0].t-150,f.an+400));if(nt>=t0)return null}else if(t>H[n-1].t+70)return null;return{u:H[n-1].u,v:0,halt:1,i:n-1}}
    let i=0;while(i<n-2&&t>=H[i+1].t)i++;const ab=H[i].t,dw=i<n-2?20:0,T=max(20,H[i+1].t-dw-ab),D=H[i+1].u-H[i].u,x=t-ab,q=weg(D,T,x);if(x>=T)return{u:H[i+1].u,v:0,halt:1,i:i+1};const e=weg(D,T,x+.5);return{u:H[i].u+q,v:(e-q)*2,halt:0,i:i+1}}
  aktiv(t,ohne){const o=[];for(const f of this.F){if(ohne&&f.uml===ohne.uml)continue;if(t<f.ab-1200||t>f.an+1500+(f.v||0))continue;const l=this.lage(f,t);if(l)o.push({f,...l})}return o}
  finde(d,ab){return this.F.find(f=>f.d===d&&f.ab===ab)}
  naechste(d,t){let m=null;for(const f of this.F)if(f.d===d&&f.ab>=t&&(!m||f.ab<m.ab))m=f;return m}
}
