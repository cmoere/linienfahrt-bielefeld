// Übrige Züge der Linie 1 nach Fahrplan: jede Fahrt des Tages hat Umlauf, Zugverband, Wagennummern und eine Position zu jeder Uhrzeit
import {LN} from './linie.js';import {PLAN,ANDERE,planVon} from './fahrplan.js';import {WENDEN} from './wege.js';
const {sqrt,min,max,abs,floor}=Math;
const M8=[560,595],MB=[511,515];
// Weg-Zeit-Kurve zwischen zwei Halten: anfahren, fahren, bremsen
export function weg(D,T,t,a=.85){if(t<=0)return 0;if(t>=T)return D;const q=T*T-4*D/a;if(q<=0){const b=4*D/(T*T);return t<T/2?b*t*t/2:D-b*(T-t)**2/2}const v=a*(T-sqrt(q))/2,ta=v/a;return t<ta?a*t*t/2:t>T-ta?D-a*(T-t)**2/2:v*(t-ta/2)}
export class Betrieb{
  constructor(R,tag,L=68.02,wendeId){this.R=R;this.tag=tag;this.F=[];const n=R.stops.length,WE=this.we=wendeId?WENDEN.find(w=>w.id===wendeId):null;
    for(const d of[1,-1]){const st=d>0?R.stops:[...R.stops].reverse();for(const[ab,mu,sch]of planVon(R.linie)[d][tag]){const H=st.map((s,i)=>({u:R.haltU(s,d,L),t:(ab+mu[i])*60,n:s.name}));this.F.push({d,ab:ab*60,an:(ab+mu[n-1])*60,H,sch:!!sch,v:0,T:H.map(h=>h.t),/* Linie 2 fährt vor dem Hauptbahnhof ein und dahinter Richtung Altenhagen aus */...(R.linie!=='1'?{linie:R.linie,sk:R.linie+(d>0?'S':'N'),ein:d>0,aus:d<0,ziel:LN.ri[d]}:{})})}}
    // Ein- und Ausrücken über das Gleisdreieck am Landgericht. Bei verkürztem Betrieb entfallen diese Fahrten.
    const SK=PLAN.sieker;this.l2=R.linie!=='1';if(SK&&!WE&&!this.l2)for(const[d,t0,typ,mu,nur]of SK[tag]){const ein=typ[0]==='1',a=ein?SK.ab[typ]:0,e=ein?n:SK.bis[typ],st=(d>0?R.stops:[...R.stops].reverse()),H=[];for(let i=a;i<e;i++)H.push({u:R.haltU(st[i],d,L),t:(t0+mu[i]-mu[a])*60,n:st[i].name});this.F.push({d,ab:H[0].t,an:H[H.length-1].t,H,sch:!!nur,v:0,T:H.map(h=>h.t),sk:typ,ein,aus:!ein,...(ein?{}:typ==='HB'?{ziel:'Hauptbahnhof'}:{linie:'2',ziel:'Sieker'})})}
    // Verkürzter Betrieb: Ankunftsrichtung endet am letzten Halt vor der Wendestelle, die Gegenrichtung beginnt dahinter
    if(WE)for(const f of this.F){const i=f.H.findIndex(h=>h.n===(f.d===WE.an?WE.halt:WE.ab));if(f.d===WE.an){f.H=f.H.slice(0,i+1);f.wEnd=WE.id;f.an=f.H[i].t}else{f.H=f.H.slice(i);f.wAnf=WE.id;f.ab0=f.ab;f.ab=f.H[0].t}}
    // Notfahrplan: die Gegenrichtung rückt so vor, dass an der Wendestelle rund vier Minuten bleiben
    if(WE){const A=this.F.filter(f=>f.d===WE.an).map(f=>f.an),B=this.F.filter(f=>f.d!==WE.an).map(f=>f.ab).sort((a,b)=>a-b),g=[];for(const a of A){const b=B.find(b=>b>=a+255);if(b&&b-a<900)g.push(b-a-255)}g.sort((a,b)=>a-b);const v=g.length?g[floor(g.length*.35)]:0;this.schub=v;if(v>20)for(const f of this.F)if(f.d!==WE.an){for(const h of f.H)h.t-=v;f.ab-=v;f.an-=v}}
    // Umläufe: ankommender Zug übernimmt die nächste freie Abfahrt nach der Mindestwendezeit
    const an=[...this.F].filter(f=>!f.aus).sort((a,b)=>a.an-b.an),ab=[...this.F].sort((a,b)=>a.ab-b.ab);let nr=0;/* wer zuerst ankommt, fährt zuerst wieder ab */for(const x of ab){if(x.ein)continue;const k=(this.l2?/* kürzeste Wende: überzählige Züge rücken in Sieker ein */(f=>{for(let i=an.length-1;i>=0;i--)if(f(an[i]))return an[i]}):f=>an.find(f))(k=>!k.nach&&k.d===-x.d&&x.ab>=k.an+(k.wEnd?200:R.stumpf&&k.d>0?110:180)&&x.ab-k.an<(k.wEnd?4200:3000));if(k){k.nach=x;x.vor=k}}for(const f of ab)if(!f.vor){nr++;for(let k=f;k;k=k.nach)k.uml=nr}this.nUml=nr;
    // Verbände: überwiegend mit Beiwagen; Nummern je Umlauf ohne Doppelung zur selben Zeit
    for(const f of this.F){const u=f.uml-1;f.zug=u%5<4&&u<MB[1]-MB[0]+1?'m8dmb4':'m8d2';const a=M8[0]+(u*2)%36,b=M8[0]+(u*2+1)%36;f.nr=f.zug==='m8dmb4'?[a,MB[0]+u%5,b]:[a,b]}
    
    an.length=0}
  // Lage einer Fahrt zur Zeit t: {u (Zugspitze auf Gleis d), v, halt, i} oder null
  lage(f,t){const v=f.v||0,R=this.R,H=f.H,n=H.length;t-=v;if(f.ein&&t<H[0].t-20||f.aus&&t>H[n-1].t-4)return null;
    if(t<H[0].t-20){if(!f.vor||f.wAnf)return t>H[0].t-90?{u:H[0].u,v:0,halt:1,i:0}:null;const t0=max(f.vor.an+50+(f.vor.v||0)-v,min(H[0].t-150,f.vor.an+400));if(t<t0)return null;const u0=R.um(-f.d,f.vor.H[f.vor.H.length-1].u,68.02),D=max(0,H[0].u-u0),T=D/4.2;const q=D<.5?D:weg(D,T,t-t0,.6);return{u:u0+q,v:q<D&&q>0?4:0,halt:q>=D,i:0}}
    if(t>H[n-1].t){const g=f.wEnd?null:f.nach;const nt=t+v;if(g){const t0=max(f.an+50+v,min(g.H[0].t-150,f.an+400));if(nt>=t0)return null}else if(t>H[n-1].t+70)return null;return{u:H[n-1].u,v:0,halt:1,i:n-1}}
    let i=0;while(i<n-2&&t>=H[i+1].t)i++;const ab=H[i].t,dw=i<n-2?20:0,T=max(20,H[i+1].t-dw-ab),D=H[i+1].u-H[i].u,x=t-ab,q=weg(D,T,x);if(x>=T)return{u:H[i+1].u,v:0,halt:1,i:i+1};const e=weg(D,T,x+.5);return{u:H[i].u+q,v:(e-q)*2,halt:0,i:i+1}}
  aktiv(t,ohne){const o=[];for(const f of this.F){if(ohne&&f.uml===ohne.uml)continue;if(t<f.ab-1200||t>f.an+1500+(f.v||0))continue;const l=this.lage(f,t);if(l)o.push({f,...l})}return o}
  finde(d,ab){return this.F.find(f=>f.d===d&&(!f.sk||this.l2)&&(f.ab0??f.ab)===ab)}
  naechste(d,t){let m=null;for(const f of this.F)if(f.d===d&&(!f.sk||this.l2)&&f.ab>=t&&(!m||f.ab<m.ab))m=f;return m}
  // Fahrten der Linien 2, 3 und 4 im gemeinsamen Abschnitt nach den Tabellen von moBiel. Fahrten nur an Vorlesungstagen bleiben weg.
  andereFahrten(W,R){if(this._an)return this._an;const o=[],P=ANDERE[this.tag],L=53.78,wo=[];for(const[k,w]of Object.entries(W)){if(w.sk)continue;const st=w.d>0?R.stops:[...R.stops].reverse(),ix=w.halte.map(n=>st.findIndex(s=>s.name===n));if(k==='1S'||k==='1N'){/* Linie 1 als Gast auf der gemeinsamen Strecke */const N=R.L.l1.namen1;PLAN[w.d][this.tag].forEach(([ab,mu],i)=>{const H=ix.map((q,j)=>({u:R.haltU(st[q],w.d,L),t:(ab+mu[w.d>0?N.indexOf(w.halte[j]):N.length-1-N.indexOf(w.halte[j])])*60,n:w.halte[j]}));o.push({id:'1'+k[1]+i,linie:'1',ziel:w.ziel,pfad:k,d:w.d,H,ab:H[0].t,an:H[H.length-1].t,t0:H[0].t-(H[0].u-w.G.ua)/8.5-34,zug:'m8d2',uml:1000+i,v:0,ende:w.G.ue})});continue}(P[k]||[]).forEach(([t0,m,z,nur],i)=>{if(nur===2)return;const[li,ziel]=ANDERE.ziele[z].split('|'),M=w.m0!=null?ANDERE.muster[m].slice(w.m0):ANDERE.muster[m].slice(-ix.length);const H=ix.map((q,j)=>({u:R.haltU(st[q],w.d,L),t:(t0+M[j])*60+(j?20:0),n:w.halte[j]}));const ta=H[0].t-(H[0].u-w.G.ua)/8.5-34;o.push({id:li+(w.d>0?'S':'N')+k[0]+i,linie:li,ziel,pfad:k,d:w.d,H,ab:H[0].t,an:H[H.length-1].t,t0:ta,zug:'m8d2',uml:+li*1000+i,v:0,ende:w.G.ue})})}
    // Wagennummern ohne Doppelung zur selben Zeit
    o.sort((a,b)=>a.t0-b.t0).forEach((f,i)=>{f.nr=[M8[0]+(i*2+7)%36,M8[0]+(i*2+8)%36]});return this._an=o}
  lageAndere(f,t){const H=f.H,n=H.length;if(t<H[0].t-30||t>H[n-1].t-4)return null;let i=0;while(i<n-1&&t>=H[i].t)i++;if(i===0)return{u:H[0].u,v:0,halt:true,i:0};const a=H[i-1],b=H[i],T=max(20,b.t-a.t-22),D=b.u-a.u,x=t-a.t,q=weg(D,T,x);if(x>=T)return{u:b.u,v:0,halt:true,i};return{u:a.u+q,v:(weg(D,T,x+.5)-q)*2,halt:false,i}}
}
