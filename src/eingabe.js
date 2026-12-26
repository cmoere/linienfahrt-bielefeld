// Gamepad, Joystick und externe Fahrhebel: Zuordnung von Achsen und Knöpfen, Totzone, Empfindlichkeit, Umkehrung
export const GERAET0={hebel:'trigger',fahr:7,brems:6,achse:1,um:false,tot:.06,kurve:1,blick:true,knopf:{0:'tuer',1:'klingel',2:'tot',3:'kam',4:'blL',5:'blR',9:'pause',12:'funk',13:'weiche'}};
export const KNOPF=[['tuer','Türen öffnen und schließen'],['klingel','Klingel'],['tot','Totmann quittieren'],['not','Gefahrbremsung'],['feder','Feststellbremse'],['null','Fahrhebel auf null'],['kam','Nächste Ansicht'],['blL','Blinker links'],['blR','Blinker rechts'],['pause','Pause'],['funk','Leitstelle rufen'],['weiche','Weiche umstellen'],['licht','Fahrlicht'],['wisch','Scheibenwischer'],['sand','Sanden'],['ansage','Haltestelle ansagen'],['karte','Streckenkarte']];
export const pad=()=>navigator.getGamepads?[...navigator.getGamepads()].find(g=>g&&g.connected)||null:null;
const {abs,sign,min,max}=Math;
// Totzone herausrechnen, Kennlinie anwenden
export function kennlinie(v,tot=.06,kurve=1){const a=abs(v);if(a<=tot)return 0;return sign(v)*min(1,((a-tot)/(1-tot))**kurve)}
// Zustand eines Geräts: hebel −1…1 oder null (unberührt), neu gedrückte Aktionen, Blick
export function lies(gp,G,alt){const o={hebel:null,neu:[],bx:0,by:0};if(!gp)return o;if(G.hebel==='trigger'){const f=kennlinie(gp.buttons[G.fahr]?.value||0,G.tot,G.kurve),b=kennlinie(gp.buttons[G.brems]?.value||0,G.tot,G.kurve);if(f||b||alt.an){alt.an=!!(f||b);o.hebel=f>b?f:-b}}
  else{const r=gp.axes[G.achse];if(r!==undefined){const v=kennlinie(G.um?r:-r,G.tot,G.kurve);if(alt.v===undefined)alt.v=v;if(abs(v-alt.v)>.012||v===0&&alt.v!==0){alt.v=v;o.hebel=v}}}
  if(G.blick&&gp.mapping==='standard'&&G.hebel==='trigger'){o.bx=kennlinie(gp.axes[2]||0,max(.12,G.tot));o.by=kennlinie(gp.axes[3]||0,max(.12,G.tot))}
  const K=alt.k||(alt.k={});for(const i in G.knopf){const p=!!gp.buttons[i]?.pressed;if(p&&!K[i])o.neu.push(G.knopf[i]);K[i]=p}return o}
// Doppelte Belegungen
export function konflikte(tasten,G){const o=[],m={};for(const k in tasten){(m[tasten[k]]=m[tasten[k]]||[]).push(k)}for(const c in m)if(m[c].length>1)o.push([c,m[c]]);const n={};for(const i in G.knopf)(n[G.knopf[i]]=n[G.knopf[i]]||[]).push(i);if(G.hebel==='trigger')for(const i of[G.fahr,G.brems])if(G.knopf[i])o.push(['Knopf '+(+i+1),['Fahrhebel',G.knopf[i]]]);return o}
