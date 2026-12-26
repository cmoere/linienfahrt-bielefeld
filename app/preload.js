const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('app',{vollbild:()=>ipcRenderer.send('vollbild'),version:()=>ipcRenderer.invoke('version'),
  updateSuchen:()=>ipcRenderer.invoke('update-suchen'),updateLaden:f=>{const h=(_,p)=>f(p);ipcRenderer.on('update-teil',h);return ipcRenderer.invoke('update-laden').finally(()=>ipcRenderer.off('update-teil',h))},updateAbbrechen:()=>ipcRenderer.send('update-abbrechen')});
