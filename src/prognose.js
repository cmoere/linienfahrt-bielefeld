// Abfahrtsprognose je Halt und Richtung: aus der Lage der Züge in der Simulation, nicht aus einem Countdown.
import {LN} from './linie.js';import {LINIEN} from './data.js';
const {max,min,abs}=Math;const DW=20,WENDEZEIT=180;
const WICHTIG=/^(Hauptbahnhof|Jahnplatz|Rathaus|Landgericht|Adenauerplatz|Bethel|Brackwede (Bahnhof|Kirche)|Johannesstift|Sudbrackstraße|Senne|Schildesche|Universität|Rudolf-Oetker-Halle|Siegfriedplatz|Krankenhaus Mitte|Baumheide|Milse|Babenhausen Süd|Nordpark|Dürkopp Tor 6|Stieghorst|Sieker|Lohmannshof)$/;
export function ueber(linie,halt,ziel){const L=LINIEN.find(l=>l.id===String(linie));if(!L)return[];const N=L.stops.map(s=>s.name),a=N.indexOf(halt),b=N.indexOf(ziel);if(a<0||b<0||a===b)return[];const S=a<b?N.slice(a+1,b):N.slice(b+1,a).reverse();return S.filter(n=>WICHTIG.test(n)).slice(0,5)}
// Ankunfts- und Abfahrtszeit eines fahrenden Zuges am Halt k
export function eta(H,z,k,t){const i=z.i;if(k<i)return null;if(z.halt){if(k===i)return{t:max(t,H[i].t),da:1};return{t:max(t,H[i].t)+(H[k].t-H[i].t)}}if(i<=0)return{t:max(t,H[0].t)+H[k].t-H[0].t};
  const a=H[i-1],b=H[i],D=b.u-a.u,q=max(0,min(1,(b.u-z.u)/max(1,D))),seg=max(15,b.t-a.t-DW),steht=z.v<.3&&b.u-z.u>8?12:0;const an=t+q*seg+steht,ab=max(an+DW,b.t);return{t:ab+(H[k].t-b.t),an:k===i?an:null}}
export class Prognose{
  constructor(R){this.R=R;this._k=''}
  // Q: {bt, andere, ki, ich, ersatz, t}
  setze(Q){this.Q=Q;this.m=new Map();for(const z of Q.ki||[])if(z.f)this.m.set(z.f,z);this.live=!!Q.ki}
  zielVon(f){const W=this.Q.bt?.we;return f.ziel||(W&&f.wEnd?W.halt:f.d>0?LN.ri[1]:LN.ri[-1])}
  liste(halt,d,{bis=3600,n=12}={}){const{bt,andere,ich,ersatz,t}=this.Q,o=[];
    const nimm=(F,li)=>{for(const f of F){if(f.d!==d||f.ab>t+bis+600||f.an+1500+(f.v||0)<t)continue;if(ich&&f===ich.eigene)continue;const H=f.H,k=H.findIndex(h=>h.n===halt);if(k<0||k===H.length-1)continue;const soll=H[k].t;if(soll>t+bis)continue;const e={id:f.id||f.d+':'+(f.sk||'')+(f.ab0??f.ab),linie:f.linie||li,ziel:this.zielVon(f),d,soll,halt,f};
        if(f.faellt){if(soll<t-90)continue;o.push({...e,ist:soll,ausfall:1,echt:1});continue}
        const z=this.m.get(f);if(z&&!z.weg_){const q=eta(H,z,k,t);if(!q)continue;o.push({...e,ist:q.t,da:q.da,an:q.an,echt:1,unb:z.steht?1:0,uz:z});continue}
        // noch nicht unterwegs: der Zug kommt aus der Gegenrichtung
        let v=0,echt=0;const w=f.vor&&this.m.get(f.vor);if(w){const E=f.vor.H,q=eta(E,w,E.length-1,t);if(q){v=max(0,q.t+WENDEZEIT-H[0].t);echt=1}}else if(this.live&&(f.v||0)>0){v=f.v;echt=1}
        const ist=soll+v;if(ist<t-(this.live&&f.ab<t-60?5:20))continue;if(this.live&&f.ab<t-90&&!echt)continue;o.push({...e,ist,echt})}};
    if(bt)nimm(bt.F,LN.id);if(andere)nimm(andere,'');
    if(ich&&!ich.fertig&&ich.dir===d){const H=ich.halte.filter(h=>!h.betr),k=H.findIndex(h=>h.name===halt),i=ich.idx;if(k>=0&&k<H.length-1&&k>=i&&!H[k].ohne){const T=H.map(h=>({t:h.ab,u:h.u})),z={i,u:ich.uF,v:ich.v,halt:ich.amHalt},q=eta(T,z,k,t);if(q&&q.t<t+bis)o.push({id:'ich',linie:LN.id,ziel:ich.anzZiel||ich.fgZiel,d,soll:H[k].ab,ist:q.t,da:q.da,an:q.an,echt:1,ich:1,halt,neu:ich.zielNeu?1:0,uz:z,unb:ich.st?.some(s=>s.akt&&!s.ok&&s.t0!==undefined&&ich.t-s.t0>90)&&abs(ich.v)<.2&&!ich.amHalt?1:0,sonder:ich.zielart==='sonder'?1:0,nicht:['nicht','aus','betrieb'].includes(ich.zielart)?1:0})}}
    if(ersatz)for(const[a,q]of ersatz.naechste(halt,d,t))o.push({id:q.id+halt,linie:'SEV',ziel:q.ziel,d,soll:a-(q.v||0),ist:a,echt:1,bus:1,halt});
    // Reihenfolge bleibt stehen, solange zwei Fahrten weniger als 25 Sekunden auseinander liegen
    const K=halt+d,al=(this._o||(this._o=new Map())).get(K)||new Map();o.sort((a,b)=>{const D=a.ist-b.ist,x=al.get(a.id),y=al.get(b.id);return abs(D)<25&&x!==undefined&&y!==undefined?x-y:D||String(a.id).localeCompare(String(b.id))});this._o.set(K,new Map(o.map((e,i)=>[e.id,i])));
    return o.filter(e=>!e.nicht).slice(0,n)}
}
// Text der Abfahrtsspalte. Mit Echtzeit in Minuten, ohne Echtzeit als Uhrzeit
export function zeitText(e,t,uhr){if(e.ausfall)return'fällt aus';if(e.unb)return'verspätet';if(!e.echt)return uhr(e.ist);const m=Math.round((e.ist-t)/60);return e.da||m<=0?'sofort':m>59?uhr(e.ist):m+' min'}
