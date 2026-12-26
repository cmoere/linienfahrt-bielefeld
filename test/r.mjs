import {LINIEN} from '../src/data.js'; import {baueRoute,DS} from '../src/route.js';
for(const L of LINIEN){const t=Date.now(),R=baueRoute(L);const k=[];let w=0;for(let i=1;i<R.N;i++){if(Math.abs(R.K[i])>1/(R.bahn?35:13)&&i*DS-w>60){w=i*DS;let j=0;while(j<R.stops.length-1&&R.stops[j+1].s<w)j++;k.push(R.stops[j].name+'+'+Math.round(w-R.stops[j].s)+' R'+Math.round(1/Math.abs(R.K[i])))}}
let sl=0;for(let i=1;i<R.N;i++)sl=Math.max(sl,Math.abs(R.Y[i]-R.Y[i-1])/DS);
console.log(L.id,(R.len/1000).toFixed(1)+'km',L.stops.length,'Rmin',R.Rmin.toFixed(0),'slope',sl.toFixed(3),'kreuz',R.kreuz.length,'sig',R.sig.length,'Y',Math.round(Math.min(...R.G)),Math.round(Math.max(...R.G)),Date.now()-t+'ms',k.join('; '), R.tunnel.map(t=>Object.values(t).map(Math.round)).join('|'))}
