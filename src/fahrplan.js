// Linie 1, gültig ab 20.07.2026 (moBiel). Durchgehende Fahrten; Minuten ab Abfahrt am ersten Halt
const A_TAG=[0,1,2,3,5,7,9,11,12,13,15,17,18,19,21,23,24,26,27,29,30,31], A_RAND=[0,1,2,3,4,6,8,10,11,12,14,16,17,18,20,21,22,24,25,27,28,29];
const B_TAG=[0,1,2,3,5,7,8,10,12,13,14,16,19,20,21,23,25,27,29,30,31,32], B_RAND=[0,1,2,3,5,7,8,10,12,13,14,16,18,19,20,22,24,25,27,28,29,30];
const m=t=>{const[h,q]=t.split('.').map(Number);return (h<4?h+24:h)*60+q};
const folge=(a,b,d,p)=>{const o=[];for(let t=m(a);t<=m(b);t+=d)o.push([t,p]);return o};
const sort=l=>l.sort((x,y)=>x[0]-y[0]);
export const PLAN={ // Richtung 1: Schildesche → Senne, -1: Senne → Schildesche
 1:{mf:sort([...folge('4.58','5.28',15,A_RAND),...folge('5.41','19.41',10,A_TAG),[m('7.14'),A_TAG,'S'],[m('13.35'),A_TAG,'S'],...folge('19.58','0.28',15,A_RAND)]),
    sa:sort([...folge('6.43','10.28',15,A_RAND),...folge('10.41','19.41',10,A_TAG),...folge('19.58','0.28',15,A_RAND)]),
    so:folge('8.43','0.28',15,A_RAND)},
 '-1':{mf:sort([...folge('4.45','5.30',15,B_RAND),...folge('5.45','19.15',10,B_TAG),[m('7.56'),B_TAG,'S'],[m('13.52'),B_TAG,'S'],...folge('19.30','0.15',15,B_RAND)]),
    sa:sort([...folge('6.45','10.30',15,B_RAND),...folge('10.45','19.35',10,B_TAG),...folge('19.45','0.15',15,B_RAND)]),
    so:folge('8.45','0.15',15,B_RAND)}};
export const TAGE={mf:'Montag bis Freitag',sa:'Samstag',so:'Sonn- und Feiertag'};
export const zeitText=t=>{t%=1440;return Math.floor(t/60)+'.'+String(t%60).padStart(2,'0')};
// Ostersonntag nach Gauß, dazu die Feiertage in Nordrhein-Westfalen
export function tagart(d){const y=d.getFullYear(),a=y%19,b=y>>2,c=Math.floor(y/100);const h=(c-(c>>2)-Math.floor((8*c+13)/25)+19*a+15)%30,i=h-Math.floor(h/28)*(1-Math.floor(29/(h+1))*Math.floor((21-a)/11)),j=(y+b+i+2-c+(c>>2))%7,l=i-j,mo=3+Math.floor((l+40)/44),da=l+28-31*Math.floor(mo/4);const o=new Date(y,mo-1,da);const n=Math.round((new Date(y,d.getMonth(),d.getDate())-o)/864e5);
  if([-2,1,39,50,60].includes(n)||['1-1','5-1','10-3','11-1','12-25','12-26'].includes((d.getMonth()+1)+'-'+d.getDate())||d.getDay()===0)return'so';return d.getDay()===6?'sa':'mf'}
