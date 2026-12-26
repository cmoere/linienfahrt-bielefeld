// Update-Suche: fragt die neueste Veröffentlichung auf GitHub ab, lädt das Setup, prüft die Prüfsumme und startet es
const fs=require('fs'),path=require('path'),crypto=require('crypto'),{spawn}=require('child_process');
const PROJEKT='cmoere/linienfahrt-bielefeld';
const zahl=v=>String(v).replace(/^v/i,'').split(/[.-]/).map(n=>parseInt(n,10)||0);
const neuer=(a,b)=>{const x=zahl(a),y=zahl(b);for(let i=0;i<3;i++){const d=(x[i]||0)-(y[i]||0);if(d)return d>0}return false};
module.exports=({version,holen,ordner,api='https://api.github.com',roh='https://raw.githubusercontent.com',nurGithub=true,system=process.platform,melde=()=>{}})=>{
  let gefunden=null,laeuft=null,abbruch=null;const jetzt=typeof version==='function'?version:()=>version;
  async function suchen(){const version=jetzt();let r;try{r=await holen(`${api}/repos/${PROJEKT}/releases/latest`,{headers:{Accept:'application/vnd.github+json','User-Agent':'Linienfahrt-Bielefeld'},signal:AbortSignal.timeout(15000)})}catch{return{status:'fehler',version,netz:true,text:'Prüf deine Internetverbindung und versuch es noch einmal.'}}
    if(r.status===404)return angekuendigt();if(r.status===403||r.status===429)return{status:'fehler',version,text:'GitHub nimmt gerade keine weiteren Anfragen an. Versuch es in einer Stunde noch einmal.'};if(!r.ok)return{status:'fehler',version,text:`GitHub antwortet mit Fehler ${r.status}.`};
    const j=await r.json(),neu=String(j.tag_name||'').replace(/^v/i,'');if(!neuer(neu,version)){gefunden=null;return angekuendigt()}
    if(system!=='win32')return{status:'angekuendigt',version,neu,datum:j.published_at};const a=(j.assets||[]).find(a=>/setup.*\.exe$/i.test(a.name)&&a.state!=='starter');if(!a)return{status:'aktuell',version};
    const m=/^sha256:([0-9a-f]{64})$/i.exec(a.digest||'');if(!m||(nurGithub&&!a.browser_download_url.startsWith(`https://github.com/${PROJEKT}/releases/download/`)))return{status:'fehler',version,text:'Das Update hat keine gültige Prüfsumme und wird nicht geladen.'};
    gefunden={version:neu,url:a.browser_download_url,groesse:a.size,summe:m[1].toLowerCase()};return{status:'neu',version,neu,groesse:a.size,datum:j.published_at||null,notizen:String(j.body||'').slice(0,4000)}}
  // version.json im Projekt nennt die neueste Fassung, auch wenn die Datei noch nicht veröffentlicht ist
  async function angekuendigt(){const version=jetzt();try{const r=await holen(`${roh}/${PROJEKT}/main/version.json`,{cache:'no-store',signal:AbortSignal.timeout(10000)});if(r.ok){const j=await r.json(),n=String(j.version||'');if(/^\d+\.\d+\.\d+$/.test(n)){if(neuer(n,version))return{status:'angekuendigt',version,neu:n,datum:j.datum};return{status:'aktuell',version,neueste:neuer(version,n)?version:n}}}}catch{}return{status:'aktuell',version}}
  function laden(){return laeuft||(laeuft=los().finally(()=>{laeuft=null;abbruch=null}))}
  async function los(){if(!gefunden)return{status:'fehler',text:'Es liegt kein Update bereit.'};const g=gefunden;try{const s=fs.statfsSync(ordner);if(s.bavail*s.bsize<g.groesse*4)return{status:'fehler',text:`Auf dem Laufwerk ist zu wenig Platz. Das Update braucht etwa ${Math.round(g.groesse*4/1048576)} MB.`}}catch{}const d=path.join(ordner,'linienfahrt-update');fs.rmSync(d,{recursive:true,force:true});fs.mkdirSync(d,{recursive:true});const datei=path.join(d,`Setup-${g.version}.exe`);abbruch=new AbortController();
    try{const r=await holen(g.url,{signal:abbruch.signal});if(!r.ok||!r.body)throw new Error('HTTP '+r.status);const h=crypto.createHash('sha256'),f=fs.createWriteStream(datei);let n=0,l=0;const rd=r.body.getReader();for(;;){const{done,value}=await rd.read();if(done)break;const b=Buffer.from(value);h.update(b);n+=b.length;if(!f.write(b))await new Promise(q=>f.once('drain',q));if(Date.now()-l>120){l=Date.now();melde(n/g.groesse)}}await new Promise((a,b)=>f.end(e=>e?b(e):a()));melde(1);
      if(n!==g.groesse||h.digest('hex')!==g.summe){fs.rmSync(d,{recursive:true,force:true});return{status:'fehler',text:'Die Datei kam beschädigt an. Versuch es noch einmal.'}}return{status:'bereit',datei}}
    catch(e){fs.rmSync(d,{recursive:true,force:true});return{status:'fehler',text:e.name==='AbortError'?'Download abgebrochen.':'Der Download ist abgebrochen. Prüf deine Internetverbindung und versuch es noch einmal.'}}}
  const installieren=datei=>{spawn(datei,['/S','/neustart'],{detached:true,stdio:'ignore'}).unref()};
  return{suchen,laden,installieren,abbrechen:()=>abbruch&&abbruch.abort()}};
module.exports.neuer=neuer;
