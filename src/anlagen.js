// Bordanlagen: Stromabnehmer, Heizung, Lüftung, Beschlag, Bordnetz, Zielanzeige, einzelne Türen mit Fahrgastwunsch
import {clamp} from './route.js';import {brTaste,brNeu} from './bordrechner.js';
const {abs,max,min,ceil,floor,round}=Math;
export const AKTIONEN=['fern','kabine','heiz','lueft','panto','technik','ziel','blende','ktuer','wasch'];
export const BEHALTEN=['innen','wisch','licht','fern','kabine','heiz','lueft','panto','pantoH','diag','zielart','blende','ktuer','tI','tK','besch','tMot','scheibe','br','ipt','ang_','brS','tuerAlle','t1','ansAus','blHand'];
export function anlagenAn(f){const o=f.o,w=o.wetter,tA={fruehling:14,sommer:24,herbst:11,winter:1}[o.jz]??15;f.tA=w==='schnee'?-3:w==='regen'?tA-4:w==='nebel'?min(tA,7):tA;const v={fern:false,kabine:false,heiz:f.tA<6?2:f.tA<13?1:0,lueft:f.tA>21?2:1,panto:1,pantoH:1,diag:0,zielart:'linie',blende:0,ktuer:0,wasch:0,tI:f.tA<18?19:f.tA+1,tK:20,besch:0,tMot:f.tA+12,scheibe:1};for(const k in v)if(f[k]===undefined)f[k]=v[k];f.br={...brNeu(),...f.br};if(f.brS)f.brS.forEach((q,i)=>{if(q&&f.TL[i])f.TL[i].aus=1});f.volt=750;f.amp=0;f.netz=true;f.TA=f.TL.map(()=>0);f.TW=f.TL.map(()=>null);f._kl=0;f._an=0}
export function anlagenTaste(f,k){const st=abs(f.v)<.15;
  if(k==='fern'){f.fern=!f.fern;return f.fern&&!f.licht&&f.msg('Fernlicht wirkt nur mit Fahrlicht')}
  if(k==='kabine')return f.kabine=!f.kabine;if(k==='heiz')return f.heiz=(f.heiz+1)%4;if(k==='lueft')return f.lueft=(f.lueft+1)%4;if(k==='technik')return brTaste(f,f.br?.s===5?'s0':'s5');
  if(k==='blende')return f.blende=f.blende>=.99?0:round((f.blende+1/3)*3)/3;if(k==='ktuer')return f.ktuer=f.ktuer?0:1;if(k==='wasch'){f.wasch=4.5;return f.e('ton',{n:'wasch'})}
  if(k==='ziel'){f.zielart={linie:'nicht',nicht:'betrieb',betrieb:'sonder',sonder:'e3',e3:'e4',e4:'linie'}[f.zielart]||'linie';f.e('ziel');return f.msg('Zielanzeige: '+(f.zielart==='linie'?`${f.L.id} ${f.ziel}`:({betrieb:'Betriebsfahrt',nicht:'Nicht einsteigen',e3:'E Sieker Mitte',e4:'E R.-Oetker-Halle'})[f.zielart]||'Sonderfahrt'))}
  if(k==='panto'){if(!st)return f.msg('Stromabnehmer nur im Stand bewegen','warn');f.panto=f.panto?0:1;f.e('ton',{n:'panto'});return f.msg(f.panto?'Stromabnehmer hebt':'Stromabnehmer senkt, kein Fahrstrom')}}
// Türen einzeln: nur, wo jemand ein- oder aussteigen will
export function tuerenUp(f,dt){const T=f.T,n=f.TL.length,h=f.halte[f.idx];if(T.ziel&&!f._tz1){f._tz1=1;const zu=i=>f.TL[i].aus||(h&&h.sperr&&h.sperr[i]);const I=[...Array(n).keys()].filter(i=>!zu(i));if(f._nurTuer!=null){f.TW=f.TL.map((_,i)=>i===f._nurTuer?0:null);f._nurTuer=null}else{const leute=(h?(h.warten||0)+(h.aus||0):0)||4,k=f.tuerAlle?I.length:clamp(ceil(leute/2.6),min(3,I.length),I.length);for(let i=I.length-1;i>0;i--){const j=floor(f.r()*(i+1));[I[i],I[j]]=[I[j],I[i]]}f.TW=f.TL.map(()=>null);I.slice(0,k).forEach((i,j)=>{f.TW[i]=j<2?f.r()*.35:.2+f.r()*1.5})}}
  if(!T.ziel)f._tz1=0;const zu=!T.ziel&&!(T.warnt>0);let of=0;for(let i=0;i<n;i++){let a=f.TA[i];if(T.ziel){if(f.trittN&&!(T.tf>=1)){f.TA[i]=a;continue}if(f.TW[i]!==null&&(f.TW[i]-=dt)<=0)a=min(1,a+dt/1.6)}else if(zu)a=min(a,T.auf);f.TA[i]=a;if(a>.75)of++}f.offeneTueren=of}
export function anlagenUp(f,dt){tuerenUp(f,dt);f._kl=max(0,f._kl-dt);f._an=max(0,f._an-dt);
  f.pantoH=clamp(f.pantoH+(f.panto?dt/2.6:-dt/2.2),0,1);const war=f.netz;f.netz=!!(f.strom&&f.pantoH>=1);if(war&&!f.netz&&!f.panto)f.e('ton',{n:'relais'});
  const m=f.masse*1.1,V=abs(f.v),P=f.kraft>0?m*f.kraft*V/.86:f.kraft<0&&V>3?-m*min(1.1,-f.kraft)*V*.55:0;const hilf=18+f.heiz*14+f.lueft*6;f.amp+=((f.netz?(P+hilf)/.75:0)-f.amp)*min(1,dt*5);f.volt+=((f.netz?760-f.amp*.055:0)-f.volt)*min(1,dt*4);
  f.tMot+=(f.tA+12+min(70,abs(P)*.12)-f.tMot)*dt/140;const w=f.netz?f.heiz*7.5:0,k=f.lueft>1&&f.tA>20&&f.netz?-(f.lueft-1)*3.5:0;const tuer=f.offeneTueren?.6:0;f.tI+=((f.tA+2+w+k+f.anBord*.015)-f.tI)*dt/(tuer?55:260);f.tK+=((f.tA+4+w+k)-f.tK)*dt/150;
  // Beschlag an der Frontscheibe: feuchte Luft, kalte Scheibe; Lüftung und Heizung halten sie frei
  const naes=f.o.wetter==='regen'?1:f.o.wetter==='schnee'?.85:f.o.wetter==='nebel'?.7:.25;const z=clamp((18-f.tA)/22*naes*1.25-f.lueft*.42-f.heiz*.10,0,.85);f.besch+=clamp(z-f.besch,-dt/14,dt/45);
  {const h=f.halte[f.idx];f.wunschHalt=!!h&&(f.amHalt||h.gesagt&&(f.anBord>0||h.warten>0))}
  if(f.wasch>0){f.wasch-=dt;f.scheibe=max(.05,f.scheibe-dt*.28)}else f.scheibe=min(1,f.scheibe+dt/900)}
