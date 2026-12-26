// Eigene Aufnahmen für Haltestellenansagen. Dateien bleiben auf dem Rechner (IndexedDB), das Spiel liefert keine Originalaufnahmen mit
const DB=()=>new Promise((a,b)=>{const r=indexedDB.open('linienfahrt',1);r.onupgradeneeded=()=>r.result.createObjectStore('ansagen');r.onsuccess=()=>a(r.result);r.onerror=()=>b(r.error)});
const tx=async(art,f)=>{const d=await DB();return new Promise((a,b)=>{const t=d.transaction('ansagen',art),s=t.objectStore('ansagen'),r=f(s);t.oncomplete=()=>{d.close();a(r&&r.result)};t.onerror=()=>{d.close();b(t.error)}})};
export const flach=t=>String(t).toLowerCase().replace(/\.[a-z0-9]+$/,'').replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/[^a-z]/g,'').replace(/^(naechsterhalt|naechstehaltestelle|haltestelle|halt|ansage)/,'').replace(/strasse/g,'str');
export const ZUSATZ=[['gong','Gong vor der Ansage'],['endstation','Endstation, bitte alle aussteigen'],['ersatzverkehr','Hinweis auf Ersatzbusse']];
// Dateiname → Haltestelle oder Zusatz: der längste passende Name gewinnt
export function zuordnen(datei,halte){const f=flach(datei);let b=null;for(const n of[...halte,...ZUSATZ.map(z=>z[0])]){const k=flach(n);if(k&&f.includes(k)&&(!b||k.length>flach(b).length))b=n}return b}
export async function einlesen(dateien,halte,ctx){const o={neu:[],fehlt:[]};for(const d of dateien){const n=zuordnen(d.name,halte);if(!n||d.size>12e6){o.fehlt.push(d.name);continue}try{const b=await d.arrayBuffer();await ctx.decodeAudioData(b.slice(0));await tx('readwrite',s=>s.put(b,n));o.neu.push([n,d.name])}catch{o.fehlt.push(d.name)}}return o}
export async function alle(ctx){const m=new Map();try{const k=await tx('readonly',s=>s.getAllKeys())||[],v=await tx('readonly',s=>s.getAll())||[];for(let i=0;i<k.length;i++)try{m.set(k[i],await ctx.decodeAudioData(v[i].slice(0)))}catch{}}catch{}return m}
export const weg=n=>tx('readwrite',s=>n?s.delete(n):s.clear());
