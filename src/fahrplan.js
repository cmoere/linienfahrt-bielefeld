import {PLAN,ANDERE} from './plandaten.js';export {PLAN,ANDERE};
// Linie 2 zwischen Hauptbahnhof und Sieker: Abfahrten der Fahrplantabellen, Minuten je Halt aus derselben Quelle. Aufbau wie PLAN: [Abfahrt, Minuten je Halt]
let P2=null;const T2=[['2S','S2|Sieker','Hauptbahnhof',1],['2N','N2|Altenhagen','Sieker',-1]];
export function planVon(id){if(String(id)!=='2')return PLAN;if(P2)return P2;P2={};for(const[k,l,von,d]of T2){const H=ANDERE.lauf[l],a=H.findIndex(q=>q[0]===von),M=H.slice(a,a+9).map(q=>q[1]-H[a][1]);P2[d]={};for(const t of['mf','sa','so'])P2[d][t]=(ANDERE[t][k]||[]).filter(q=>q[3]!==2).map(([t0,m])=>{const mu=ANDERE.muster[m],r=t0+(d>0?mu[mu.length-2]:mu[1]);return[r+H[a][1],M,0]}).sort((p,q)=>p[0]-q[0])}return P2}
export const TAGE={mf:'Montag bis Freitag',sa:'Samstag',so:'Sonn- und Feiertag'};
export const zeitText=t=>{t%=1440;return Math.floor(t/60)+'.'+String(t%60).padStart(2,'0')};
// Ostersonntag nach Gauß, dazu die Feiertage in Nordrhein-Westfalen
export function tagart(d){const y=d.getFullYear(),a=y%19,b=y>>2,c=Math.floor(y/100);const h=(c-(c>>2)-Math.floor((8*c+13)/25)+19*a+15)%30,i=h-Math.floor(h/28)*(1-Math.floor(29/(h+1))*Math.floor((21-a)/11)),j=(y+b+i+2-c+(c>>2))%7,l=i-j,mo=3+Math.floor((l+40)/44),da=l+28-31*Math.floor(mo/4);const o=new Date(y,mo-1,da);const n=Math.round((new Date(y,d.getMonth(),d.getDate())-o)/864e5);
  if([-2,1,39,50,60].includes(n)||['1-1','5-1','10-3','11-1','12-25','12-26'].includes((d.getMonth()+1)+'-'+d.getDate())||d.getDay()===0)return'so';return d.getDay()===6?'sa':'mf'}
