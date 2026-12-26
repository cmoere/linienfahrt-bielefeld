const {app,BrowserWindow,Menu,ipcMain,net}=require('electron');const path=require('path'),fs=require('fs');
app.commandLine.appendSwitch('force_high_performance_gpu');
app.commandLine.appendSwitch('ignore-gpu-blocklist');
app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');
let w;
if(!app.requestSingleInstanceLock())app.quit();
else{
  app.on('second-instance',()=>{if(w){if(w.isMinimized())w.restore();w.focus()}});
  app.whenReady().then(()=>{Menu.setApplicationMenu(null);
    w=new BrowserWindow({width:1440,height:860,minWidth:1100,minHeight:680,show:false,backgroundColor:'#e8ede9',title:'Linienfahrt Bielefeld',icon:path.join(__dirname,'icon.png'),webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,nodeIntegration:false,sandbox:true,spellcheck:false}});
    w.loadFile(path.join(__dirname,'index.html'));w.once('ready-to-show',()=>{w.maximize();w.show()});
    w.webContents.setWindowOpenHandler(()=>({action:'deny'}));w.webContents.on('will-navigate',e=>e.preventDefault());
    const test=!app.isPackaged&&process.env.LFB_UPDATE_API;
    const U=require('./update.js')({version:test?(process.env.LFB_VERSION||app.getVersion()):app.getVersion(),holen:(u,o)=>net.fetch(u,o),ordner:app.getPath('temp'),...(test?{api:test,roh:test,nurGithub:false}:{}),melde:p=>w&&!w.isDestroyed()&&w.webContents.send('update-teil',p)});
    ipcMain.handle('version',()=>app.getVersion());ipcMain.handle('update-suchen',()=>U.suchen());ipcMain.on('update-abbrechen',()=>U.abbrechen());
    let bereit=null;ipcMain.handle('update-laden',async()=>{const r=await U.laden();if(r.status!=='bereit')return r;bereit=r.datei;return{status:'bereit'}});
    const einrichten=()=>{if(bereit&&process.platform==='win32'){const d=bereit;bereit=null;U.installieren(d)}};
    ipcMain.on('update-installieren',()=>{einrichten();setTimeout(()=>app.quit(),700)});ipcMain.on('update-spaeter',()=>{app.once('will-quit',einrichten)});
    // Sicherung der Spielstände und Einstellungen, die letzten zehn bleiben liegen
    const so=path.join(app.getPath('userData'),'sicherung');ipcMain.handle('sichern',(_,t)=>{try{if(typeof t!=='string'||t.length>5e6)return null;JSON.parse(t);fs.mkdirSync(so,{recursive:true});const n=`spielstand-${new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')}.json`;fs.writeFileSync(path.join(so,n),t);const a=fs.readdirSync(so).filter(x=>/^spielstand-.*\.json$/.test(x)).sort();for(const x of a.slice(0,-10))fs.rmSync(path.join(so,x));return n}catch{return null}});
    ipcMain.handle('holen',()=>{try{const a=fs.readdirSync(so).filter(x=>/^spielstand-.*\.json$/.test(x)).sort();return a.length?fs.readFileSync(path.join(so,a[a.length-1]),'utf8'):null}catch{return null}});
    ipcMain.on('vollbild',()=>w.setFullScreen(!w.isFullScreen()));
    if(process.env.LFB_TEST){w.webContents.on('console-message',(e)=>console.log('KONSOLE',e.message||''));setTimeout(async()=>{console.log(await w.webContents.executeJavaScript('JSON.stringify({app:!!window.APP,gl:APP.spiel.r.capabilities.isWebGL2,voll:!!window.app})'));await w.webContents.executeJavaScript("APP.setOpt('q',1);APP.los({linie:'1',dir:1,fzg:'m8dmb4',tag:'mf',ab:50400,zeit:50400,minuten:[0,1,2,3,5,7,9,11,12,13,15,17,18,19,21,23,24,26,27,29,30,31],jz:'sommer',wetter:'sonnig',von:0,autopilot:true})");setTimeout(async()=>{console.log(await w.webContents.executeJavaScript('JSON.stringify({faehrt:APP.faehrt,zeit:APP.spiel.f.zeit})'));app.quit()},9000)},6000)}
  });
  app.on('window-all-closed',()=>app.quit());
}
