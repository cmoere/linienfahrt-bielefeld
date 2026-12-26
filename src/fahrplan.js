export {PLAN,ANDERE} from './plandaten.js';
export const TAGE={mf:'Montag bis Freitag',sa:'Samstag',so:'Sonn- und Feiertag'};
export const zeitText=t=>{t%=1440;return Math.floor(t/60)+'.'+String(t%60).padStart(2,'0')};
// Ostersonntag nach Gauß, dazu die Feiertage in Nordrhein-Westfalen
export function tagart(d){const y=d.getFullYear(),a=y%19,b=y>>2,c=Math.floor(y/100);const h=(c-(c>>2)-Math.floor((8*c+13)/25)+19*a+15)%30,i=h-Math.floor(h/28)*(1-Math.floor(29/(h+1))*Math.floor((21-a)/11)),j=(y+b+i+2-c+(c>>2))%7,l=i-j,mo=3+Math.floor((l+40)/44),da=l+28-31*Math.floor(mo/4);const o=new Date(y,mo-1,da);const n=Math.round((new Date(y,d.getMonth(),d.getDate())-o)/864e5);
  if([-2,1,39,50,60].includes(n)||['1-1','5-1','10-3','11-1','12-25','12-26'].includes((d.getMonth()+1)+'-'+d.getDate())||d.getDay()===0)return'so';return d.getDay()===6?'sa':'mf'}
