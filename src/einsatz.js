// Einsätze von Polizei, Rettungsdienst und Feuerwehr: Durchfahrten mit Sondersignal, Verkehrsunfall im Gleis, Notfall im Zug, Polizeieinsatz am Halt
import {clamp} from './route.js';
const {sin,cos,PI,abs,min,max,floor,round,hypot}=Math;
export const EINSATZ={unfall:'Verkehrsunfall im Gleis',notfall:'Medizinischer Notfall im Zug',polizei:'Polizeieinsatz am Halt'};
export const STUFEN={aus:[0,0],selten:[.45,900],normal:[.95,420],oft:[2.4,150]};
// Fahrzeugarten: Nummer der Form in autos.js, Länge
export const WAGEN={pol:[3,4.8],rtw:[4,6.5],nef:[5,4.7],hlf:[6,8.2]};
export class Einsaetze{
  constructor(f){this.f=f;const s=f.o.einsatz||(f.o.stoer==='aus'?'aus':'normal');this.p=STUFEN[s]||STUFEN.normal;this.zuege=[];this.lagen=[];this.t=this.p[1]?this.p[1]*(.25+f.r()*.6):1e9;this.leute=[]}
  // ---- Planung je Fahrt
  plan(){const f=this.f,n=floor(this.p[0]+f.r());const A=Object.keys(EINSATZ),da=new Set();for(let k=0;k<n;k++){const a=A[floor(f.r()*A.length)];if(!da.has(a)){da.add(a);f.setStoer(a)}}}
  ort(u){const f=this.f,h=f.halte.reduce((a,b)=>abs(b.u-u)<abs(a.u-u)?b:a);return h.name}
  // Unfallstelle: straßenbündiges Gleis, gerade, Abstand zu Halt und Kreuzung
  stelle(ab,bis){const f=this.f,R=f.R,L=[];for(let u=ab;u<bis;u+=12){const i=R.ix(f.S(u));if(R.typ[i]!=='S'||R.stopD[i]<70||abs(f.Kr(u))>1/250||f.Tu(u))continue;if(R.spur(i,1)==null||R.spur(i,-1)==null)continue;if(R.kreuz.some(k=>abs(k.s-f.S(u))<34)||f.sig.some(q=>q.u>u-26&&q.u<u+40)||f.wei.some(w=>abs(w.u-u)<45))continue;L.push(u)}return L}
  setze(art,jetzt,s){const f=this.f,L=f.halte.length;
    if(art==='unfall'){const l=this.stelle(f.uF+(jetzt?330:700),jetzt?f.uF+1600:f.uE-900);if(!l.length)return null;s.u=jetzt?l[0]:l[floor(f.r()*l.length)];s.b=s.u-13;s.d=38+f.r()*40}
    else{let v=f.idx+1,k=jetzt?v:v+floor(f.r()*max(1,L-v-2));while(k<L-1&&(f.halte[k].betr||f.halte[k].ohne||!f.halte[k].p))k++;if(k>=L-1||k<1)return null;s.halt=k;s.d=art==='notfall'?52+f.r()*30:34+f.r()*22}
    return s}
  // ---- Sondersignalfahrt
  fahrt(vonHinten){const f=this.f,R=f.R,hin=vonHinten??f.r()<.45;const u=hin?f.uF-190:f.uF+520,dir=hin?1:-1;const frei=(a,b)=>{for(let q=a;q<b;q+=15)if(q<30||q>f.uE-30||R.spur(R.ix(f.S(q)),f.dir*dir)==null)return false;return true};if(!(hin?frei(u,f.uF+260):frei(f.uF-60,u)))return false;
    const T=f.r(),W=T<.40?['pol']:T<.62?['rtw']:T<.80?['nef','rtw']:T<.92?['hlf','rtw']:['pol','pol'];let x=u;W.forEach((w,i)=>{this.zuege.push({w,typ:WAGEN[w][0],L:WAGEN[w][1],u:x,dir,v:13,rl:0,vz:16.5+f.r()*2.5,ph:f.r()*2,lead:i===0});x-=dir*(15+f.r()*8)});f.autos=f.autos.filter(q=>q.dir!==dir||!this.zuege.some(z=>z.dir===dir&&abs(z.u-q.u)<16));return true}
  // Verhalten der übrigen Autofahrer: Rettungsgasse bilden. Ergebnis: null oder Zieltempo
  platz(q){for(const z of this.zuege){if(z.dir!==q.dir)continue;const d=(q.u-z.u)*z.dir,l=(q.L+z.L)/2;if(d>-l-4&&d<90)return z.eng?9:d<45?1.6:5}return null}
  // wer hinter einem Einsatzfahrzeug fährt, hält Abstand
  hinter(q){let g=null;for(const z of this.zuege){if(z.dir!==q.dir)continue;const d=(z.u-q.u)*z.dir-(q.L+z.L)/2;if(d>1.5&&d<60&&(!g||d<g[0]))g=[d,z.v]}return g}
  sperrtKreuz(uk){return this.zuege.some(z=>{const d=(uk-z.u)*z.dir;return d>-8&&d<75})}
  get halt(){let u=null;for(const l of this.lagen)if(l.art==='unfall'&&!l.frei&&l.b>this.f.uF-3)u=u===null?l.b:min(u,l.b);return u}
  get arbeitet(){const f=this.f;return this.lagen.find(l=>l.halt===f.idx&&f.amHalt&&l.akt&&!l.ok&&l.ph!=='fertig')}
  // ---- Schritt
  step(dt){const f=this.f,R=f.R;
    if((this.t-=dt)<0){this.t=this.fahrt()?this.p[1]*(.6+f.r()*.9):12}
    for(const z of this.zuege){let g=300,vl=20;for(const o of this.zuege){if(o===z||o.dir!==z.dir)continue;const d=(o.u-z.u)*z.dir-(o.L+z.L)/2;if(d>-1&&d<g){g=d;vl=o.v}}
      const nah=f.autos.some(q=>q.dir===z.dir&&(q.u-z.u)*z.dir>-9&&(q.u-z.u)*z.dir<34);const gg=f.autos.some(q=>q.dir!==z.dir&&(q.u-z.u)*z.dir>-4&&(q.u-z.u)*z.dir<45);
      // neben der Bahn ist kein Platz zum Ausscheren; solange die Gasse zu eng ist, dahinter bleiben (Versatz in Metern)
      const nb=z.dir>0?z.u>f.uF-f.F.L-22&&z.u<f.uF+12:!!(f.ki||[]).some(k=>k.d!==f.dir&&abs((k.d===f.dir?k.u:f.R.gl[f.dir].n-k.u)-z.u)<60);z.eng=nb&&nah;{let zr=nah?(nb?-.35:-1.3):0;/* neben einem Auto nicht wieder einscheren */for(const q of f.autos)if(q.dir===z.dir&&abs(q.u-z.u)<(q.L+z.L)/2+.6)zr=min(zr,max(-1.3,(q.rl||0)-1.78));const m=(.1+min(1,z.v/3)*1.3)*dt;z.rl+=clamp(zr-z.rl,-m,m)}
      for(const q of f.autos){if(q.dir!==z.dir)continue;const d=(q.u-z.u)*z.dir-(q.L+z.L)/2;if(d>-1&&d<g&&(q.rl||0)-z.rl<1.88-(d>14?1.2:0)&&d<45){g=max(.4,d-1);vl=q.v}}
      let vz=nah?8.5:gg?12:z.vz;for(const s of f.sig)if(s.art==='ampel'&&!s.bue){const d=(s.uk-z.u)*z.dir;if(d>0&&d<32)vz=min(vz,7.5)}
      const rad=1/max(1e-5,abs(f.Kr(z.u)||0));vz=min(vz,max(4,(3.2*rad)**.5));const ds=6+z.v*.9+z.v*(z.v-vl)/4;const a=clamp(2.6*(1-(z.v/vz)**4-(ds/max(.5,g))**2),-6,2.6);z.v=max(0,z.v+a*dt);z.u+=z.v*dt*z.dir;z.ph+=dt}
    this.zuege=this.zuege.filter(z=>z.u>f.uF-260&&z.u<f.uF+620&&z.u>12&&z.u<f.uE-12&&R.spur(R.ix(f.S(z.u)),f.dir*z.dir)!=null);
    const vorn=this.zuege.find(z=>z.lead&&abs(z.u-f.uF)<150&&!z.ge);if(vorn){vorn.ge=1;if(!this._hg||f.t-this._hg>240){this._hg=f.t;f.msg(vorn.dir>0?'Einsatzfahrzeug mit Sondersignal von hinten':'Einsatzfahrzeug mit Sondersignal kommt entgegen')}}
    for(const s of this.lagen)this.lage(s,dt);this.lagen=this.lagen.filter(s=>!s.weg)}
  // ---- Ablauf je Lage
  start(s){this.lagen.push(s);s.akt=1;s.ph='da';s.zt=0;s.seite=this.f.halte[s.halt]?.p?.seite}
  lage(s,dt){const f=this.f;s.zt+=dt;
    if(s.art==='unfall'){const d=s.b-f.uF;if(!s.frei){if(d<170&&(abs(f.v)<.5||s.wa))s.wa=(s.wa||0)+dt;if(s.wa>s.d){s.frei=1;s.fz=f.t;s.l=f.stw.langsam(f.dir,s.u-22,s.u+34,10,'Unfallstelle');f.stEnde(s,'Die Fahrzeuge sind aus dem Gleis geräumt. Weiterfahrt frei, mit höchstens 10 km/h an der Unfallstelle vorbei.')}
        if(d<-1.2&&!s.crash){s.crash=1;f.v=0;f.kraft=0;f.e('ton',{n:'unfall'});f.abzug(40,'unfall','In die Unfallstelle gefahren');s.frei=1;s.fz=f.t;f.stEnde(s,'Unfallstelle berührt. Bitte warten, dann langsam weiterfahren.')}}
      s.rm=clamp((s.rm||0)+(s.frei?dt/5:0),0,1);if(f.uF-f.F.L>s.u+260)s.weg=1;return}
    // Notfall und Polizei: Ankunft am Halt, Arbeit im Zug, Abmarsch
    if(f.idx>s.halt||f.uF>(f.halte[s.halt]?.u||0)+190){s.weg=1;return}
    if(s.ph==='da'&&f.amHalt&&f.idx===s.halt&&f.T.auf>.8){s.ph='rein';s.pt=0;const h=f.halte[s.halt];h.ab+=s.d;f.msg(s.art==='notfall'?'Rettungsdienst steigt ein, Türen offen lassen':'Polizei steigt ein, Türen offen lassen')}
    else if(s.ph==='rein'){s.pt+=dt;if(s.pt>s.d){s.ph='raus';s.pt=0}}
    else if(s.ph==='raus'){s.pt+=dt;if(s.pt>7&&!s.ok){s.ph='fertig';f.stEnde(s,s.art==='notfall'?'Der Fahrgast wird versorgt und ins Krankenhaus gebracht. Weiterfahrt frei, danke für deine Hilfe.':'Der Polizeieinsatz ist beendet. Weiterfahrt frei.')}}}
  // Meldung zur passenden Zeit
  pruefe(s){const f=this.f;if(s.akt)return;
    if(s.art==='unfall'&&s.b-f.uF<520){this.start(s);f.stMeld(s,`Leitstelle: Verkehrsunfall in Höhe ${this.ort(s.u)}, Fahrzeuge stehen im Gleis. Vor der Unfallstelle anhalten und auf Freigabe warten.`)}
    else if(s.halt!==undefined&&f.idx===s.halt&&!f.amHalt&&f.v>1){this.start(s);const n=f.halte[s.halt].name;f.stMeld(s,s.art==='notfall'?`Notfall in Wagen ${1+floor(f.r()*f.F.zug.length)}: Fahrgast zusammengebrochen. Am Halt ${n} Türen öffnen und warten, Rettungsdienst ist unterwegs.`:`Leitstelle: Polizeieinsatz am Halt ${n}. Anhalten, Türen öffnen und auf Freigabe warten.`)}}
  // ---- Standplätze der Fahrzeuge und Personen, in Metern längs (l) und quer (q) zum Gleis
  aufstellung(s){const f=this.f,R=f.R;if(s.plan)return s.plan;const P=s.plan={autos:[],leute:[],kegel:[]};const G=f.G0;
    if(s.art==='unfall'){const u=s.u,i=R.ix(f.S(u)),la=R.lane[i],rk=R.rw[i];const seit=la+.2;// Fahrspur rechts neben dem Gleis
      P.autos.push({typ:0,L:4.2,col:4,u:u,q:.55,dh:.62,zu:seit+1.5,zdh:.05,un:1},{typ:1,L:4.72,col:6,u:u+4.4,q:-.10,dh:-.42,zu:seit+1.3,zdh:0,un:1,zl:7});
      P.autos.push({typ:3,L:4.8,u:u-7.6,q:.15,dh:.22,bl:1,zu:seit+1.4,zdh:0,zl:-7},{typ:4,L:6.5,u:u+17,q:.1,dh:-.05,bl:1,zu:seit+1.3,zdh:0,zl:6},{typ:6,L:8.2,u:u+28.5,q:.12,dh:.03,bl:1,zu:seit+1.35,zdh:0,zl:8});
      const g=rk+1.3;P.leute.push({d:'ret',u:u+9.2,q:g+.55,st:'knie',h:-1.4,kn:1},{d:'ret',u:u+10.6,q:g-.2,st:'knie2',h:2.2,kn:1},{pat:1,u:u+9.9,q:g+.2,h:0},{d:'pol',u:u-12.5,q:.9,st:'wink',h:PI},{d:'pol',u:u+2.0,q:la+1.9,st:'rede',h:1.2},{ziv:1,u:u+2.2,q:la+3.0,st:'hoer',h:-1.8},{d:'feu',u:u+7.8,q:-.6,st:'steh',h:.4},{d:'feu',u:u+24,q:2.0,st:'schau',h:2.6},{d:'feu',u:u+1.6,q:-1.5,st:'knie2',h:1.1});
      for(let k=0;k<5;k++)P.leute.push({ziv:1,u:u-6+k*3.7+f.r()*2,q:rk+2.4+f.r()*1.1,st:['schau','steh','tel','hoer','schau'][k],h:-PI/2+(f.r()-.5)*.5});
      for(let k=0;k<6;k++)P.kegel.push({u:u-15.5+k*.75,q:-1.1+k*.5});for(let k=0;k<5;k++)P.kegel.push({u:u+2+k*6.5,q:la-1.35})}
    else{const h=f.halte[s.halt],p=h.p,m=h.u-f.F.L*.35;const sp=R.spur(R.ix(f.S(p.e+13)),1);if(!h.st.u&&sp!=null){const A=s.art==='notfall'?[[4,6.5,14],[5,4.7,23]]:[[3,4.8,14],[3,4.8,21]];A.forEach(([typ,L,o],i)=>{const uu=p.e+o,j=R.ix(f.S(uu));if(R.spur(j,1)==null||f.Tu(uu)||uu>f.uE-20)return;P.autos.push({typ,L,u:uu,q:R.rw[j]-1.25,dh:.0,bl:1})})}
      const D=s.art==='notfall'?['ret','ret']:['pol','pol'];D.forEach((d,i)=>P.leute.push({d,u:m-i*1.1,q:p.seite*((p.q0?p.q0(m)+.6:2.0)+i*.5),st:'steh',h:p.seite>0?-PI/2:PI/2,steig:1,geht:1}))}
    return P}
}
