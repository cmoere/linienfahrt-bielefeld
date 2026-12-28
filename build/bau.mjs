// Baut das Spiel in vier Paketen und schreibt Prüfsummen für getrennte Updates
import {build} from 'esbuild';import fs from 'fs';import path from 'path';import crypto from 'crypto';import {LOG} from '../src/protokoll.js';import {VERSIONEN,SCHNITT,RAHMEN} from '../src/versionen.js';
const W=path.resolve(import.meta.dirname,'..'),q=n=>path.join(W,'src',n),z=n=>path.join(W,'app',n);
const P={strecke:['linie1.js',['L1','L1PNG']],fahrzeuge:['fahrzeugdaten.js',['FZG','WAGEN','MASSE','LACKE','FARBEN','ANGABEN']],fahrplan:['plandaten.js',['PLAN','ANDERE']]};
const o={bundle:true,minify:!process.env.KLAR,format:'iife',logLevel:'warning',loader:{'.woff2':'dataurl'}};
for(const k in P)await build({...o,stdin:{contents:`import * as D from './${P[k][0]}';(window.LFB=window.LFB||{}).${k}={v:${JSON.stringify(VERSIONEN[k])},...D};`,resolveDir:q('')},outfile:z(k+'.js')});
await build({...o,entryPoints:[q('main.js')],outfile:z('game.js'),plugins:[{name:'pakete',setup(b){for(const k in P)b.onResolve({filter:new RegExp('^\\./'+P[k][0].replace('.','\\.')+'$')},a=>a.namespace==='paket'?{path:q(P[k][0])}:{path:k,namespace:'paket'});b.onLoad({filter:/.*/,namespace:'paket'},a=>{const N=P[a.path][1],w='window.LFB.'+a.path;
  // Fahrzeuge: passt das installierte Paket nicht zu dieser Spielversion, gelten die mitgelieferten Daten
  return a.path==='fahrzeuge'?{resolveDir:q(''),contents:`import * as F from './${P[a.path][0]}';const Q=${w}&&${w}.MASSE?${w}:F;\n`+N.map(n=>`export const ${n}=Q.${n};`).join('\n')}:{contents:N.map(n=>`export const ${n}=${w}.${n};`).join('\n')}})}}]});
fs.writeFileSync(z('modelle.js'),fs.readdirSync(path.join(W,'modelle')).filter(f=>f.endsWith('.js')).sort().map(f=>fs.readFileSync(path.join(W,'modelle',f),'utf8')).join('\n'));
const teil=(v,...n)=>({v,dateien:n.map(n=>{const b=fs.readFileSync(z(n));return{n,groesse:b.length,sha256:crypto.createHash('sha256').update(b).digest('hex')}})});
const pk=JSON.parse(fs.readFileSync(path.join(W,'package.json')));if(pk.version!==VERSIONEN.spiel)throw new Error('Version in package.json und versionen.js verschieden');
const j={version:pk.version,datum:new Date().toISOString().slice(0,10),schnitt:SCHNITT,rahmen:RAHMEN,infrastruktur:VERSIONEN.infrastruktur,geodaten:VERSIONEN.geodaten,teile:{spiel:teil(VERSIONEN.spiel,'game.js','stil.css'),strecke:teil(VERSIONEN.strecke,'strecke.js'),fahrzeuge:teil(VERSIONEN.fahrzeuge,'fahrzeuge.js'),fahrplan:teil(VERSIONEN.fahrplan,'fahrplan.js')},
  // eigener Eintrag: ältere Programme kennen dieses Paket nicht und sollen das ganze Programm laden
  modelle:teil(VERSIONEN.modelle,'modelle.js'),programm:teil(VERSIONEN.programm,'index.html','kern.js','preload.js','update.js','pakete.js','geoimport.js'),notizen:LOG[0][2]};
fs.writeFileSync(path.join(W,'version.json'),JSON.stringify(j,null,1)+'\n');fs.writeFileSync(z('teile.json'),JSON.stringify(j));console.log('modelle',j.modelle.v,(j.modelle.dateien[0].groesse/1e6).toFixed(1)+' MB');console.log('programm',j.programm.v,j.programm.dateien.reduce((s,d)=>s+d.groesse,0));for(const k in j.teile)console.log(k,j.teile[k].v,j.teile[k].dateien.map(d=>`${d.n} ${(d.groesse/1e3).toFixed(0)} kB`).join(', '));
