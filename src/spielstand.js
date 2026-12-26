// Spielstände: mehrere Plätze, Prüfsumme, letzte gute Fassung als Kopie, Schreiben in zwei Schritten
import {VERSION} from './protokoll.js';
export const FORMAT=3;const L=()=>localStorage;
export function summe(t){let a=2166136261,b=5381;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a=Math.imul(a^c,16777619);b=(Math.imul(b,33)+c)|0}return(a>>>0).toString(16).padStart(8,'0')+(b>>>0).toString(16).padStart(8,'0')}
const auf=t=>{if(!t)return null;try{const h=JSON.parse(t);if(typeof h.d!=='string'||summe(h.d)!==h.s)return null;const d=JSON.parse(h.d);return d&&d.o&&d.stand&&d.f<=FORMAT?d:null}catch{return null}};
const gut=id=>/^sp_[a-z0-9]{1,20}$/.test(id);
export function schreibe(id,d){if(!gut(id))return'Ungültiger Speicherplatz';const t=JSON.stringify({...d,f:FORMAT,id,spiel:VERSION,datum:new Date().toISOString()}),h=JSON.stringify({s:summe(t),d:t});try{const alt=L().getItem(id);L().setItem(id+'_neu',h);if(L().getItem(id+'_neu')!==h)throw 0;if(alt&&auf(alt))L().setItem(id+'_alt',alt);L().setItem(id,h);L().removeItem(id+'_neu');return''}catch{try{L().removeItem(id+'_neu')}catch{}return'Der Speicher ist voll. Lösche einen alten Spielstand.'}}
// Liest einen Stand. quelle sagt, ob die Kopie einspringen musste
export function lies(id){const a=L().getItem(id),n=L().getItem(id+'_neu'),k=L().getItem(id+'_alt');if(!a&&!n&&!k)return null;let d;if(d=auf(a))return d;if(d=auf(n))return{...d,quelle:'neu'};if(d=auf(k))return{...d,quelle:'kopie'};return{id,kaputt:true}}
export function loesche(id){for(const x of['','_neu','_alt'])L().removeItem(id+x)}
export function liste(){const I=new Set();for(let i=0;i<L().length;i++){const m=/^(sp_[a-z0-9]{1,20})(_neu|_alt)?$/.exec(L().key(i));if(m)I.add(m[1])}return[...I].map(lies).filter(Boolean).sort((a,b)=>(a.id==='sp_auto'?-1:b.id==='sp_auto'?1:String(b.datum||'').localeCompare(String(a.datum||''))))}
export const neueId=()=>'sp_'+Date.now().toString(36);
export const gross=()=>{let n=0;for(let i=0;i<L().length;i++){const k=L().key(i);n+=k.length+(L().getItem(k)||'').length}return n*2};
