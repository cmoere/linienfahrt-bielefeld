// Programmkern: Fenster, Updates, Sicherungen. Wird von main.js gestartet, entweder eingebaut oder als geladenes Update.
// eigen: Ordner des installierten Programms, hier: Ordner dieser Datei, geladen: Kern stammt aus einem Update
const {app,BrowserWindow,Menu,ipcMain,net}=require('electron');const path=require('path'),fs=require('fs');
module.exports=({eigen,geladen})=>{
app.commandLine.appendSwitch('force_high_performance_gpu');
app.commandLine.appendSwitch('ignore-gpu-blocklist');
app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');
let w;
if(!app.requestSingleInstanceLock())app.quit();
else{
  app.on('second-instance',()=>{if(w){if(w.isMinimized())w.restore();w.focus()}});
  app.whenReady().then(()=>{const mac=process.platform==='darwin';Menu.setApplicationMenu(mac?Menu.buildFromTemplate([{role:'appMenu'},{label:'Fenster',submenu:[{role:'minimize',label:'Im Dock ablegen'},{role:'togglefullscreen',label:'Vollbild'},{role:'close',label:'Schließen'}]}]):null);
    w=new BrowserWindow({width:1440,height:860,minWidth:1100,minHeight:680,show:false,backgroundColor:'#e8ede9',title:'Linienfahrt Bielefeld',icon:path.join(eigen,'icon.png'),webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,nodeIntegration:false,sandbox:true,spellcheck:false}});
    // getrennte Updates: geladene Teile prüfen, sonst die eingebaute Fassung nehmen
    const PK=require('./pakete.js')({eigen,ordner:path.join(app.getPath('userData'),'pakete'),version:app.getVersion(),holen:(u,o)=>net.fetch(u,o),...(!app.isPackaged&&process.env.LFB_UPDATE_API?{roh:process.env.LFB_UPDATE_API}:{}),melde:p=>w&&!w.isDestroyed()&&w.webContents.send('teil-stand',p)});
    let wache=null;const laden=()=>{const s=PK.seite(),eigene=s===path.join(eigen,'index.html');clearTimeout(wache);w.loadFile(s);if(!eigene)wache=setTimeout(()=>{PK.verwerfen();laden()},40000)};ipcMain.on('bereit',()=>{clearTimeout(wache);PK.gelungen()});w.webContents.on('render-process-gone',()=>{if(PK.seite()!==path.join(eigen,'index.html')){PK.verwerfen();laden()}});
    ipcMain.handle('teile-stand',()=>PK.stand());ipcMain.on('teile-abbrechen',()=>PK.abbrechen());ipcMain.handle('teile-suchen',()=>PK.suchen());ipcMain.handle('teile-laden',(_,n)=>PK.laden(Array.isArray(n)?n.map(String):null));ipcMain.on('teile-neu',()=>{if(PK.kernNeu()){app.relaunch();app.quit()}else laden()});ipcMain.handle('teile-weg',()=>{PK.verwerfen();if(geladen){app.relaunch();app.quit()}return PK.stand()});
    // Geodatenimport im Entwicklungsmodus, nur zu den beiden amtlichen Diensten und Overpass
    const GEO=require('./geoimport.js'),gd=path.join(app.getPath('userData'),'geodaten.json');let gab=null;const gh=(u,o)=>{if(!GEO.HOSTS.includes(new URL(u).hostname))throw new Error('Adresse nicht erlaubt');return net.fetch(u,o)};
    const gm=f=>async(_,a)=>{if(gab)return{fehler:'Es läuft schon ein Import.'};gab=new AbortController();try{return await f(a)}catch(e){return{fehler:e.name==='AbortError'?'Import abgebrochen.':/fetch|net::|ENOT|timeout/i.test(e.message)?'Keine Verbindung zum Geodatendienst.':e.message}}finally{gab=null}};
    ipcMain.handle('geo-hoehen',gm(async a=>{const r=await GEO.hoehen({holen:gh,punkte:a.punkte,haeuser:a.haeuser,signal:gab.signal,melde:(p,t)=>w.webContents.send('geo-stand',{p,t})});fs.writeFileSync(gd,JSON.stringify(r));return{ok:true,stand:r.stand,haeuser:r.domh.filter(Boolean).length}}));
    ipcMain.handle('geo-osm',gm(a=>GEO.osm({holen:gh,gleise:a.gleise,signal:gab.signal})));ipcMain.on('geo-ab',()=>gab&&gab.abort());ipcMain.handle('geo-lesen',()=>{try{return fs.readFileSync(gd,'utf8')}catch{return null}});ipcMain.handle('geo-weg',()=>{fs.rmSync(gd,{force:true});return true});
    laden();w.once('ready-to-show',()=>{w.maximize();w.show()});
    // Fehlertexte aus dem Spiel mit Fundstelle an das Protokoll geben
    w.webContents.on('console-message',e=>{if((e.level==='error'||e.level===3)&&!/Electron Security/.test(e.message||''))w.webContents.send('fehler',{t:String(e.message||'').slice(0,400),o:`${String(e.sourceId||'').split('/').pop()}:${e.lineNumber||0}`})});w.webContents.on('render-process-gone',(_,d)=>{if(d.reason!=='clean-exit')setTimeout(laden,600)});
    w.webContents.setWindowOpenHandler(()=>({action:'deny'}));w.webContents.on('will-navigate',e=>e.preventDefault());
    const test=!app.isPackaged&&process.env.LFB_UPDATE_API;
    const U=require('./update.js')({version:()=>test&&process.env.LFB_VERSION||PK.gesamt(),holen:(u,o)=>net.fetch(u,o),ordner:app.getPath('temp'),...(test?{api:test,roh:test,nurGithub:false}:{}),melde:p=>w&&!w.isDestroyed()&&w.webContents.send('update-teil',p)});
    ipcMain.handle('version',()=>PK.gesamt());ipcMain.handle('rahmen',()=>({version:app.getVersion(),electron:process.versions.electron,kern:geladen?'update':'eingebaut'}));ipcMain.handle('update-suchen',()=>U.suchen());ipcMain.on('update-abbrechen',()=>U.abbrechen());
    let bereit=null;ipcMain.handle('update-laden',async()=>{const r=await U.laden();if(r.status!=='bereit')return r;bereit=r.datei;return{status:'bereit'}});
    const einrichten=()=>{if(bereit&&process.platform==='win32'){const d=bereit;bereit=null;U.installieren(d)}};
    ipcMain.on('update-installieren',()=>{einrichten();setTimeout(()=>app.quit(),700)});ipcMain.on('update-spaeter',()=>{app.once('will-quit',einrichten)});
    // Sicherung der Spielstände und Einstellungen, die letzten zehn bleiben liegen
    const so=path.join(app.getPath('userData'),'sicherung');ipcMain.handle('sichern',(_,t)=>{try{if(typeof t!=='string'||t.length>5e6)return null;JSON.parse(t);fs.mkdirSync(so,{recursive:true});const n=`spielstand-${new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')}.json`;fs.writeFileSync(path.join(so,n),t);const a=fs.readdirSync(so).filter(x=>/^spielstand-.*\.json$/.test(x)).sort();for(const x of a.slice(0,-10))fs.rmSync(path.join(so,x));return n}catch{return null}});
    ipcMain.handle('holen',()=>{try{const a=fs.readdirSync(so).filter(x=>/^spielstand-.*\.json$/.test(x)).sort();return a.length?fs.readFileSync(path.join(so,a[a.length-1]),'utf8'):null}catch{return null}});
    // Eigenes Logo oder eigene Aufnahme von einer Adresse laden, die der Spieler selbst eingibt. Nur https, nur Bild oder Ton, höchstens 12 MB, nichts davon wird ausgeführt oder weitergegeben
    ipcMain.handle('link-laden',async(_,l)=>{try{const u=new URL(String(l));if(u.protocol!=='https:'||u.username||u.password||!/^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i.test(u.hostname)||/\.(local|localhost|internal|lan|home)$/i.test(u.hostname))return{fehler:'Die Adresse muss mit https:// beginnen und zu einer Webseite führen.'};const r=await net.fetch(u.href,{credentials:'omit',signal:AbortSignal.timeout(30000)});if(!r.ok)return{fehler:`Der Server antwortet mit Fehler ${r.status}.`};if(+r.headers.get('content-length')>12e6)return{fehler:'Die Datei ist größer als 12 MB.'};const S=[];let n=0;const rd=r.body.getReader();for(;;){const{done,value}=await rd.read();if(done)break;n+=value.length;if(n>12e6){rd.cancel();return{fehler:'Die Datei ist größer als 12 MB.'}}S.push(Buffer.from(value))}const b=Buffer.concat(S),k=b.subarray(0,400).toString('latin1'),typ=/^\x89PNG/.test(k)?'image/png':/^\xff\xd8\xff/.test(k)?'image/jpeg':/^RIFF....WEBP/s.test(k)?'image/webp':/<svg[\s>]/i.test(b.subarray(0,4000).toString('latin1'))?'image/svg+xml':/^ID3|^\xff[\xe2-\xfb]|^OggS|^RIFF....WAVE|^fLaC|^....ftyp|^\x1aE\xdf\xa3/s.test(k)?'audio/*':null;if(!typ)return{fehler:'Hinter der Adresse liegt weder ein Bild noch eine Tondatei.'};return{typ,daten:new Uint8Array(b)}}catch{return{fehler:'Keine Verbindung zu dieser Adresse.'}}});
    ipcMain.on('vollbild',()=>w.setFullScreen(!w.isFullScreen()));
    if(process.env.LFB_TEST){w.webContents.on('console-message',(e)=>console.log('KONSOLE',e.message||''));setTimeout(async()=>{console.log(await w.webContents.executeJavaScript('JSON.stringify({app:!!window.APP,gl:APP.spiel.r.capabilities.isWebGL2,voll:!!window.app,plan:window.LFB.fahrplan.v,ort:location.pathname.slice(-40)})'),'kern',geladen?'update':'eingebaut',PK.gesamt());await w.webContents.executeJavaScript("APP.setOpt('q',1);APP.los({linie:'1',dir:1,fzg:'m8dmb4',tag:'mf',ab:50400,zeit:50400,minuten:[0,1,2,3,5,7,9,11,12,13,15,17,18,19,21,23,24,26,27,29,30,31],jz:'sommer',wetter:'sonnig',von:0,autopilot:true})");setTimeout(async()=>{console.log(await w.webContents.executeJavaScript('JSON.stringify({faehrt:APP.faehrt,zeit:APP.spiel.f.zeit})'));app.quit()},9000)},6000)}
  });
  app.on('window-all-closed',()=>app.quit());
}
};
