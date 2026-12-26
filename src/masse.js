// Gültige Baumaße: Grundmaße aus dem Fahrzeugpaket plus eigene Änderungen aus dem Fahrzeugeditor
import {MASSE,FZG,WAGEN} from './fahrzeugdaten.js';
const kopie=o=>JSON.parse(JSON.stringify(o));
export const M={M8D:kopie(MASSE.M8D),MB4:kopie(MASSE.MB4)};
export const WL={M8D:0,M8Dr:0,MB4:0},TUEREN={M8D:[],MB4:[]},KAST={M8D:[],M8Dr:[],MB4:[]};
export const stand={n:0};
export const lies=(o,p)=>p.split('.').reduce((q,k)=>q?.[k],o);
export function setze(o,p,v){const k=p.split('.'),l=k.pop();const q=k.reduce((q,k)=>q?.[k],o);if(q&&typeof q[l]==='number')q[l]=v}
// Änderungen: {'M8D.dreh.0':2.7, ...}
export function massUp(korr){for(const w of['M8D','MB4']){M[w]=kopie(MASSE[w])}for(const[p,v]of Object.entries(korr||{})){const[w,...r]=p.split('.');if(M[w]&&typeof v==='number'&&isFinite(v))setze(M[w],r.join('.'),v)}
  const k8=M.M8D.kasten,f=M.M8D.fuge,ganz=k8[0]+f+k8[1]+f+k8[2],d=M.M8D.dreh,z1=k8[0]+f,z2=z1+k8[1]+f,m=M.MB4;
  WL.M8D=WL.M8Dr=ganz+.7;WL.MB4=m.kasten[0]+.7;TUEREN.M8D=M.M8D.tuer.map(t=>t+.35);TUEREN.MB4=m.tuer.map(t=>t+.35);
  // Kästen: Beginn im Zug, Länge, vorderer und hinterer Drehzapfen, gedreht, Kopf (1 Bug, 2 Heck, 3 Beiwagen), Wagen
  KAST.M8D=[[.35,k8[0],d[0],d[1],0,1],[.35+z1,k8[1],d[1]-z1,d[2]-z1,0,0],[.35+z2,k8[2],d[2]-z2,d[3]-z2,0,2]];
  KAST.M8Dr=[[.35,k8[2],d[2]-z2,d[3]-z2,1,2],[.35+k8[2]+f,k8[1],d[1]-z1,d[2]-z1,1,0],[.35+k8[2]+f+k8[1]+f,k8[0],d[0],d[1],1,1]];
  KAST.MB4=[[.35,m.kasten[0],m.dreh[0],m.dreh[1],0,3]];
  for(const z in FZG)FZG[z].L=FZG[z].zug.reduce((s,w)=>s+WL[w],0);stand.n++}
massUp(null);
// Halbe Kastenbreite an der Stelle e (Abstand zum Kopfende)
export const halb=(w,e)=>{const m=M[w],b=m.breite/2;return e>=m.verj?b:m.bug+(b-m.bug)*Math.max(0,e)/m.verj};
// Zug aus Wagennummern: Werte für den Konfigurator
export function zugwerte(zug){const o={L:0,leer:0,sitz:0,steh:0,kw:0};for(const w of zug){const k=w==='MB4'?'MB4':'M8D',d=WAGEN[k];o.L+=WL[k];o.leer+=d.leer;o.sitz+=d.sitz;o.steh+=d.steh;o.kw+=d.kw}return o}
