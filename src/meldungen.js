// Fahrgastmeldungen für alle Geräte: Prioritäten, Warteschlange, Zeitsteuerung, Vorschläge bei Störungen, Textprüfung.
// Alles gehört zur Simulation, nichts davon ist eine echte Meldung von moBiel.
import {LN} from './linie.js';import {breite,fremd,sauber,SCHRIFT} from './led.js';import {TEXTE,ortVon} from './ansagen.js';
const {max,min,round,floor,ceil}=Math;
export const PRIO=[[1,'Reguläre Information'],[2,'Allgemeiner Hinweis'],[3,'Geplante Änderung'],[4,'Betriebsstörung'],[5,'Dringend']];
export const ARTEN=['Betriebsstörung','Notfalleinsatz','Fahrzeugstörung','Weichenstörung','Signalstörung','Oberleitungsstörung','Gleisschaden','Baustelle','Umleitung','Pendelverkehr','Ersatzverkehr','Fahrtausfall','Vorzeitiges Fahrtende','Haltestellenausfall','Geänderte Abfahrtsposition','Allgemeiner Hinweis'];
export const DARST=[['auto','Automatisch'],['statisch','Statischer Text'],['lauf','Lauftext'],['wechsel','Wechselanzeige'],['seiten','Mehrere Seiten'],['blink','Blinktext'],['voll','Vollbild']];
export const KANAL=[['dfi','Haltestellenanzeiger'],['fzg','Bildschirme im Zug'],['fahrer','Fahrerterminal'],['aussen','Außenanzeigen'],['halt','Ansage an der Haltestelle'],['zug','Ansage im Zug'],['app','Fahrgast-App']];
// Vorlagen nach Art
export const VORLAGEN={Betriebsstörung:'Linie 1: Wegen einer Betriebsstörung kommt es zu Verspätungen und einzelnen Fahrtausfällen.',Notfalleinsatz:'Linie 1: Aufgrund eines Notfalleinsatzes kommt es zu Verspätungen und einzelnen Fahrtausfällen.',Fahrzeugstörung:'Linie 1: Wegen einer Fahrzeugstörung kommt es zu Verspätungen.',Weichenstörung:'Linie 1: Wegen einer Weichenstörung kommt es zu Verspätungen.',Signalstörung:'Linie 1: Wegen einer Signalstörung kommt es zu Verspätungen.',Oberleitungsstörung:'Linie 1: Wegen einer Störung an der Oberleitung ist der Verkehr unterbrochen.',Gleisschaden:'Linie 1: Wegen eines Gleisschadens fahren die Bahnen langsamer.',Baustelle:'Linie 1: Wegen Bauarbeiten ändern sich die Fahrzeiten.',Umleitung:'Linie 1: Die Bahnen werden umgeleitet. Einzelne Haltestellen werden nicht anbedient.',Pendelverkehr:'Linie 1: Zurzeit besteht Pendelverkehr. Bitte steigen Sie unterwegs um.',Ersatzverkehr:'Zwischen den betroffenen Haltestellen ist ein Ersatzverkehr mit Bussen eingerichtet.',Fahrtausfall:'Linie 1: Einzelne Fahrten fallen aus.','Vorzeitiges Fahrtende':'Aufgrund einer Betriebsstörung endet diese Fahrt vorzeitig.',Haltestellenausfall:'Die Haltestelle wird derzeit nicht anbedient.','Geänderte Abfahrtsposition':'Bitte beachten Sie die geänderte Abfahrtsposition.','Allgemeiner Hinweis':'Bitte beachten Sie die Aushänge.'};
const tag0=d=>{const[y,m,t]=(d||'2026-01-01').split('-').map(Number);return floor(Date.UTC(y,m-1,t)/864e5)};
export const absT=(datum,sek)=>tag0(datum)*86400+sek;export const ausT=a=>{const d=new Date(floor(a/86400)*864e5);return{datum:d.toISOString().slice(0,10),sek:a%86400}};
export class Meldungen{
  constructor(L=[]){this.L=[];this.nr=1;this.log=[];for(const m of L)this.neu(m,m.erst??0)}
  neu(m,t){const n={id:m.id||'M'+this.nr++,titel:'Hinweis',text:'',art:'Allgemeiner Hinweis',prio:2,linien:['1'],halte:[],d:0,geraete:[],von:null,bis:null,taeglich:false,dauer:8,pause:0,wdh:0,gr:'normal',aus:'links',zeile:'auto',darst:'auto',kanal:{dfi:1,fzg:1,app:1},texte:{},an:true,erst:t,reihe:0,...m};const z=/^M(\d+)$/.exec(n.id);if(z)this.nr=max(this.nr,+z[1]+1);this.L.push(n);this.v=(this.v||0)+1;return n}
  aendern(id,x){const m=this.L.find(m=>m.id===id);if(m){Object.assign(m,x);this.v++}return m}
  loeschen(id){this.L=this.L.filter(m=>m.id!==id);this.v=(this.v||0)+1}
  schieben(id,r){const m=this.L.find(m=>m.id===id);if(m){m.reihe=(m.reihe||0)+r;this.v++}}
  gilt(m,T){if(!m.an||m.wartet)return false;if(m.taeglich){const s=T%86400,a=(m.von??0)%86400,e=m.bis==null?86400:m.bis%86400;if(m.von!=null&&T<m.von)return false;return a<=e?s>=a&&s<e:s>=a||s<e}return(m.von==null||T>=m.von)&&(m.bis==null||T<m.bis)}
  zustand(m,T){return!m.an?'angehalten':m.wartet?'wartet auf Freigabe':m.von!=null&&T<m.von?'geplant':this.gilt(m,T)?'aktiv':'abgelaufen'}
  aktiv(T,k){return this.L.filter(m=>this.gilt(m,T)&&(!k||m.kanal[k])).sort((a,b)=>b.prio-a.prio||(a.reihe||0)-(b.reihe||0)||a.erst-b.erst)}
  textFuer(m,k){return m.texte?.[k]||m.text}
  // Meldungen für einen Anzeiger. Dringende Meldungen verdrängen einfache, bis sie enden
  fuer(D,T,d){const L=this.aktiv(T,'dfi').filter(m=>trifft(m,D,d));const h=L.length?L[0].prio:0;return h>=5?L.filter(m=>m.prio>=4):h===4?L.filter(m=>m.prio>=3):L}
  speichern(){return{L:this.L.map(m=>({...m})),nr:this.nr}}
  static aus(o){const M=new Meldungen(o?.L||[]);if(o)M.nr=max(M.nr,o.nr||1);return M}
}
export function trifft(m,D,d){if(m.geraete?.length)return m.geraete.includes(D.id);if(m.halte?.length&&!m.halte.includes(D.halt))return false;if(m.linien?.length&&!m.linien.some(l=>D.linien.includes(l)))return false;const r=d??D.d;return!m.d||!r||m.d===r}
// Vorschlag aus dem Zustand einer Störung
const ARTVON={weiche:'Weichenstörung',signal:'Signalstörung',freimeldung:'Signalstörung',tuer:'Fahrzeugstörung',langsam:'Baustelle',gleis:'Gleisschaden',strom:'Oberleitungsstörung',vorzug:'Fahrzeugstörung',ampel:'Betriebsstörung',bahnsteig:'Haltestellenausfall',unfall:'Notfalleinsatz',notfall:'Notfalleinsatz',polizei:'Notfalleinsatz'};
export function vorschlag(s,f){const T=TEXTE[s.art];if(!T||s.art==='fahrgast')return null;const o=ortVon(s,f),H=f.halte.filter(h=>!h.betr).map(h=>h.name),ri=f.fgZiel,a=o.split(' bis ')[0],i=max(0,H.indexOf(a)),art=ARTVON[s.art]||'Betriebsstörung';
  if(s.art==='bahnsteig'){const x=`Die Haltestelle ${o} wird derzeit in Richtung ${ri} nicht anbedient.`;return{titel:'Haltestelle nicht anbedient',art,prio:5,halte:[o],d:f.dir,darst:'voll',dauer:9,text:x,texte:{app:x+' Bitte weichen Sie auf die nächste Haltestelle aus.',fahrer:x+' Ohne Halt mit höchstens 20 km/h durchfahren.'},kanal:{dfi:1,fzg:1,fahrer:1,app:1}}}
  const ab=['strom','unfall'].includes(s.art),kurz=`Linie ${LN.id}: Wegen ${T.u} ${ab?'ist der Verkehr zurzeit unterbrochen.':'kommt es zu Verspätungen.'}`;const wo=/ bis /.test(o)?`zwischen ${o.replace(' bis ',' und ')}`:`im Bereich ${o}`;
  return{titel:art,art,prio:ab?5:4,halte:H.slice(max(0,i-2)),d:f.dir,darst:'lauf',text:kurz,texte:{fzg:`Wegen ${T.u} ${ab?'ist die Weiterfahrt zurzeit nicht möglich.':'verzögert sich die Fahrt.'}`,app:`Linie ${LN.id} Richtung ${ri}: Wegen ${T.u} kommt es ${wo} zu Verspätungen. ${T.a}`,fahrer:`${art} ${wo}. ${T.a} Maßnahme: ${T.m}.`},kanal:{dfi:1,fzg:1,fahrer:1,app:1}}}
// Prüfung vor dem Veröffentlichen
export function pruefe(m,G,M,T){const o=[],t=sauber(m.text),X=(s,x,v)=>o.push({s,x,v});if(!t.trim())X('fehler','Der Text ist leer.');const f=fremd(m.text+(m.titel||''));if(f.length)X('fehler',`Diese Zeichen kann die LED-Matrix nicht darstellen: ${f.join(' ')}`);
  if(m.von!=null&&m.bis!=null&&!m.taeglich&&m.bis<=m.von)X('fehler','Das Ende liegt vor dem Beginn.');if(m.bis!=null&&!m.taeglich&&m.bis<=T)X('fehler','Der Zeitraum ist schon vorbei.');
  const D=G.filter(g=>trifft(m,g));if(m.kanal?.dfi&&!D.length)X('fehler','Kein Anzeiger ist betroffen.');const w=breite(t,m.gr),eng=D.filter(g=>g.w&&w>g.w-2),zl=D.filter(g=>g.h&&SCHRIFT[m.gr].h>g.zh);
  if(eng.length&&['statisch','blink','wechsel'].includes(m.darst))X('warnung',`Der Text überschreitet die verfügbare Anzeigebreite an ${eng.length} Anzeigern (${w} von ${min(...eng.map(g=>g.w))} Punkten). Als Lauftext darstellen?`,{darst:'lauf'});
  if(m.darst==='voll'){for(const g of D){if(!g.w)continue;const z=umbruch(t,g.w-2,'normal').length,r=floor(g.h/14);if(z>r){X('hinweis',`Als Vollbild braucht der Text ${ceil(z/r)} Seiten auf dem ${r}-zeiligen Anzeiger.`);break}}}if(zl.length)X('warnung','Die Schriftgröße ist höher als eine Anzeigezeile.',{gr:'normal'});
  const doppelt=M.L.filter(x=>x.id!==m.id&&M.zustand(x,T)!=='abgelaufen'&&x.an&&G.some(g=>trifft(x,g)&&trifft(m,g))&&(x.bis==null||m.von==null||x.bis>m.von)&&(m.bis==null||x.von==null||m.bis>x.von));
  if(doppelt.some(x=>x.text===m.text))X('warnung','Dieselbe Meldung ist schon aktiv oder geplant.');else if(doppelt.length)X('hinweis',`${doppelt.length} ${doppelt.length===1?'andere Meldung gilt':'andere Meldungen gelten'} gleichzeitig an denselben Anzeigern. Sie wechseln sich ab, höhere Priorität geht vor.`);
  if(w>1500)X('warnung',`Als Lauftext dauert ein Durchgang rund ${round((w+190)/45)} Sekunden. Ein kürzerer Text ist besser lesbar.`);return{L:o,breite:w,betroffen:D.length,ok:!o.some(q=>q.s==='fehler')}}
// Umbruch nach Leuchtpunkten, nie mitten im Wort, außer ein Wort ist breiter als die Anzeige
export function umbruch(t,w,gr='normal'){const o=[];let z='';for(let q of sauber(t).split(/\s+/).filter(Boolean)){const p=z?z+' '+q:q;if(breite(p,gr)<=w){z=p;continue}if(z)o.push(z);z='';while(breite(q,gr)>w){let n=q.length-1;while(n>1&&breite(q.slice(0,n)+'-',gr)>w)n--;o.push(q.slice(0,n)+'-');q=q.slice(n)}z=q}if(z)o.push(z);return o}
