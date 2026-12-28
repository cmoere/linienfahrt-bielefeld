// Stellwerk ohne Spieler: ganzer Betriebstag mit allen Linien. node test/stellwerk.mjs [von] [bis] [tag] [Wendestelle]
import {fahrLinie} from '../src/data.js';import {baueRoute} from '../src/route.js';import {Betrieb} from '../src/ki.js';import {Stellwerk} from '../src/stellwerk.js';
const [,,von=4.6,bis=25.6,tag='mf',we]=process.argv;const R=baueRoute(fahrLinie(process.env.LINIE||'1'));const B=new Betrieb(R,tag,68.02,we),S=new Stellwerk(R,{betrieb:B,seed:3});let t=von*3600;S.setze(t,null);const t0=Date.now();
const F={};let mx=0,rot=0,vm=0,n=0,spaet=[],steh=new Map(),haengt=0;const letzt=new Map();
while(t<bis*3600&&haengt<6){const vorher=S.ki.map(z=>[z,z.u,z.d]);S.step(.1,t);t+=.1;n++;
  for(const[z,u,d]of vorher){if(z.d!==d||!z.halt&&z.v===0&&z.u!==u)continue;if(z.u-u>3)F['Sprung '+z.id]=1;const q=(z.sl||S.alle[z.d]).find(q=>q.u>u&&q.u<=z.u);if(q&&!q.dunkel&&q.ph==='rot'&&!(z.G&&(z.G.ub!=null&&q.u>z.G.ub||!q.pfad&&z.G.uj!=null&&q.u<z.G.uj))){const e='ROT '+q.id;F[e]=(F[e]||0)+1}}
  if(n%10===0){mx=Math.max(mx,S.ki.length);for(const e of S.kontrolle())F[e]=(F[e]||0)+1;for(const z of S.ki){const l=letzt.get(z)||{u:z.u,t};if(Math.abs(l.u-z.u)>1||z.halt&&(z.H||z.i===z.f.H.length-1||t<z.f.H[z.i].t+30))letzt.set(z,{u:z.u,t});else{letzt.set(z,l);if(t-l.t>420&&!l.g){l.g=1;haengt++;F[`steht ${z.id} u${Math.round(z.u)} d${z.d} halt${z.halt} i${z.i} grund ${z.grund} ${S.voraus(z)?.id}:${S.voraus(z)?.grund} vorn ${z.vorne?.z.id||''}`]=Math.round(t/36)/100}}}}
  if(n%600===0)for(const z of S.ki)if(z.linie===(process.env.LINIE||'1'))spaet.push(z.f.v||0)}
spaet.sort((a,b)=>a-b);console.log(`${tag} ${von}-${bis} Uhr, höchstens ${mx} Züge, Verspätung Mitte ${Math.round(spaet[spaet.length>>1])} s, 90 % unter ${Math.round(spaet[Math.floor(spaet.length*.9)])} s, max ${Math.round(spaet.at(-1))} s, ${Date.now()-t0} ms`);
const e=Object.entries(F);console.log(e.length?e.slice(0,40).map(x=>x.join(': ')).join('\n'):'keine Fehler');process.exit(e.length?1:0)
