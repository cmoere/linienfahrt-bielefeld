// Starter: nimmt den Programmkern aus einem geladenen Update, wenn er zur installierten Fassung passt und jede Prüfsumme stimmt.
// Startet er zweimal hintereinander nicht richtig, fällt das Programm auf die eingebaute Fassung zurück.
const {app}=require('electron'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const ordner=path.join(app.getPath('userData'),'pakete'),kern=path.join(ordner,'kern'),zaehler=path.join(app.getPath('userData'),'startversuche');
const weg=()=>{try{fs.rmSync(ordner,{recursive:true,force:true});fs.rmSync(zaehler,{force:true})}catch{}};
function geladen(){try{const a=JSON.parse(fs.readFileSync(path.join(ordner,'aktiv.json'),'utf8'));if(a.basis!==app.getVersion()||!a.kern)return false;
  for(const n of['kern.js','preload.js','update.js','pakete.js','geoimport.js'])if(crypto.createHash('sha256').update(fs.readFileSync(path.join(kern,n))).digest('hex')!==a.kern[n]){weg();return false}
  let n=0;try{n=+fs.readFileSync(zaehler,'utf8')||0}catch{}if(n>=2){weg();return false}fs.writeFileSync(zaehler,String(n+1));return true}catch{return false}}
let ok=false;if(geladen())try{require(path.join(kern,'kern.js'))({eigen:__dirname,geladen:true});ok=true}catch(e){console.error('Geladener Kern startet nicht',e);weg()}
if(!ok)require('./kern.js')({eigen:__dirname,geladen:false});
