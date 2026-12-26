// Einsätze mit Autopilot: jede Lage in beiden Richtungen, dazu Durchfahrten mit Sondersignal. node test/einsatz.mjs [Durchgänge]
import {LINIEN} from '../src/data.js';import {baueRoute} from '../src/route.js';import {Fahrt1} from '../src/sim1.js';import {Betrieb} from '../src/ki.js';import {EINSATZ} from '../src/einsatz.js';
const N=+(process.argv[2]||2),R=baueRoute(LINIEN.find(l=>l.id==='1'));let schlecht=0;const zahl={};
for(const art of[...Object.keys(EINSATZ),'fahrt'])for(const dir of[1,-1])for(let k=0;k<N;k++){const B=new Betrieb(R,'mf'),fa=B.naechste(dir,14*3600),M=fa.H.map(h=>h.t/60);
  const f=new Fahrt1(R,{dir,fzg:k%2?'m8d2':'m8dmb4',zeit:fa.ab,minuten:M.map(m=>m-M[0]),seed:11+k*7+dir,autopilot:true,betrieb:B,fahrt:fa,stoer:'aus',einsatz:art==='fahrt'?'oft':'aus',nurStoer:art==='fahrt'?null:art});if(art==='fahrt'){f.st.length=0}
  const s=f.st.find(s=>s.art===art),ms=[],F=[];let n=0,st=0,nah=1e9,fahr=0,eng=0,cr=0;const da=new Set();
  while(!f.fertig&&n<30*3600*2){f.step(1/30);n++;for(const e of f.ev)if(e.t==='msg'&&/Leitstelle|Notfall|Rettung|Polizei|Fahrzeuge|Einsatz|Unfall|Türen bleiben/i.test(e.text))ms.push(e.text.slice(0,90));f.ev.length=0;
    if(s&&s.b&&!s.frei)nah=Math.min(nah,s.b-f.uF);for(const z of f.eins.zuege){if(!da.has(z)){da.add(z);fahr++}for(const q of f.autos){if(q.dir!==z.dir)continue;const d=Math.abs(q.u-z.u)-(q.L+z.L)/2;if(d<-.4&&Math.abs((q.rl||0)-z.rl)<1.7){eng++;q._x=q._x||(cr++,1)}}}
    if(Math.abs(f.v)<.05&&!f.amHalt)st+=1/30;else st=0;if(st>300){F.push('steht '+f.uF.toFixed(0));break}}
  if(!f.fertig)F.push('nicht fertig');if(f.log.some(l=>/Unfall/i.test(JSON.stringify(l))))F.push('Unfall');if(art!=='fahrt'){if(!s)F.push('keine Lage');else if(!s.ok)F.push('nicht beendet '+s.ph)}else{if(!fahr)F.push('keine Durchfahrt');if(cr>Math.max(1,fahr*.1))F.push('zu eng '+cr)}
  if(F.length)schlecht++;console.log(F.length?'FEHLT':'ok   ',art,dir,k,s?(s.b?`Abstand ${nah.toFixed(1)} m u${s.u}`:f.halte[s.halt].name):`${fahr} Fahrzeuge, ${cr} eng`,F.join(', '),k===0&&dir>0?'\n   '+[...new Set(ms)].join('\n   '):'')}
process.exit(schlecht?1:0)
