const {app,BrowserWindow,Menu,ipcMain,net}=require('electron');const path=require('path');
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
    const U=require('./update.js')({version:test?(process.env.LFB_VERSION||app.getVersion()):app.getVersion(),holen:(u,o)=>net.fetch(u,o),ordner:app.getPath('temp'),...(test?{api:test,nurGithub:false}:{}),melde:p=>w&&!w.isDestroyed()&&w.webContents.send('update-teil',p)});
    ipcMain.handle('version',()=>app.getVersion());ipcMain.handle('update-suchen',()=>U.suchen());ipcMain.on('update-abbrechen',()=>U.abbrechen());
    ipcMain.handle('update-laden',async()=>{const r=await U.laden();if(r.status!=='bereit')return r;if(process.platform==='win32'){U.installieren(r.datei);setTimeout(()=>app.quit(),700)}return{status:'bereit'}});
    ipcMain.on('vollbild',()=>w.setFullScreen(!w.isFullScreen()));
    if(process.env.LFB_TEST){w.webContents.on('console-message',(e)=>console.log('KONSOLE',e.message||''));setTimeout(async()=>{console.log(await w.webContents.executeJavaScript('JSON.stringify({app:!!window.APP,gl:APP.spiel.r.capabilities.isWebGL2,voll:!!window.app})'));await w.webContents.executeJavaScript("APP.setOpt('q',1);APP.los({linie:'1',dir:1,fzg:'m8d',zeit:50460,jz:'sommer',wetter:'sonnig',von:0,autopilot:true})");setTimeout(async()=>{console.log(await w.webContents.executeJavaScript('JSON.stringify({faehrt:APP.faehrt,zeit:APP.spiel.f.zeit})'));app.quit()},9000)},6000)}
  });
  app.on('window-all-closed',()=>app.quit());
}
