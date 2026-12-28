// Oberirdische Haltestellen der Linie 1, jede nach ihrem Vorbild. Bauarten, Farben und Ausstattung nach Fotos und Tabellen des
// Stadtbahn-Wikis Bielefeld (CC BY-SA 4.0) und nach den Planunterlagen zur Hauptstraße in Brackwede. Fotos selbst sind nicht enthalten.
// Maße der Dächer sind aus den Fotos geschätzt. „belegt" nennt, was angenommen ist.
import {lfb} from './linie.js';import {W,C} from './geo.js';import {rng} from './route.js';
const {sin,cos,abs,min,max,floor,round,PI,hypot}=Math;
const BLAU=C('#54585c'),BLAUD=C('#44484c'),GRAU=C('#8d9294'),UNTER=[.80,.79,.75],ROT=[.52,.29,.25],ROTD=[.42,.225,.195],HELL=[.80,.78,.73],BET=[.66,.64,.59],DUNKEL=C('#3a3d40'),HOLZ=[.62,.44,.27];
// m: Felder der Überdachung von hinten nach vorn (Zugrichtung d=1): W Glaswand mit Schild und Bank, O offen. a: Feld mit Automat, z: Lage der Dachmitte
// enden: [hinten, vorn] rampe, treppe oder zu. boden: rot, grau. n: Laternen, e: Mülleimer, w: freistehende Werbung, b: Bänke ohne Dach
const A=(m,x={})=>({art:'A',m,...x}),B=(x={})=>({art:'B',...x}),FB=(x={})=>({art:'F',...x});
// Höhe der Wartefläche über der Schiene: an den beiden Halten ohne Hochbahnsteig wartet man auf dem Gehweg und steigt von der Fahrbahn über Klapptritte ein
export const NIEDRIG=.13;
// Innenkante der Wartefläche: Bahnsteigkante oder, am Halt auf der Fahrbahn, der Bordstein
export const Q0=(p,u)=>p.q0?p.q0(u):1.23;export const HB=st=>st&&st.hoch!==undefined?st.hoch:.9;
export const VORBILD={
 'Schildesche':{1:A('WWWW',{a:3,n:3,e:3,s:3,wand:'beton'}),'-1':A('WW',{n:4,e:3,wand:'beton'}),offen:'Dachform angenommen, belegt sind Sitzplätze, Laternen und Schaukästen'},
 'Heidegärten':{1:A('WW',{z:10,n:2,e:2,s:1,wand:'beton',boden:'grau',stufen:-14}),'-1':A('',{n:2,e:1,s:1,wand:'beton',boden:'grau',stufen:14}),zaun:1,enden:['zu','zu']},
 'Kattenkamp':{1:A('WOW',{a:1,n:6,e:2,s:2,w:1}),enden:['zu','rampe'],offen:'Zahl der Dachfelder angenommen'},
 'Deciusstraße':{1:A('WOW',{a:1,n:3,e:4,s:2,w:2,b:2}),enden:['rampe','treppe']},
 'Johannesstift':{1:A('WOW',{a:1,n:3,e:4,s:2,w:2,b:4}),enden:['rampe','treppe']},
 'Sudbrackstraße':{1:A('WWW',{a:0,n:5,e:3,s:3,w:2,b:2,wand:'beton',boden:'rot',hecke:1}),'-1':A('WW',{a:1,n:5,e:4,s:3,w:2,wand:'beton',boden:'rot',hecke:1})},
 'Landgericht':{1:A('WOWOW',{a:3,n:4,e:4,s:2,w:2,wi:2})},
 'Adenauerplatz':{1:A('WOWOW',{a:3,n:5,e:2,s:2,w:1,wi:2,b:2})},
 'Bethel':{1:A('WOWOW',{a:3,n:3,e:3,s:2,wi:4,boden:'rot'}),enden:['zu','rampe'],offen:'Stand 2022, eine geplante Erneuerung ist nicht berücksichtigt'},
 'Friedrich-List-Straße':{1:A('WOWOW',{a:1,n:3,e:4,s:2,wi:4})},
 'Eggeweg':{1:A('WOW',{a:1,n:4,e:3,s:2,w:2,b:2})},
 'Brackwede Bahnhof':{1:A('WOW',{a:1,n:6,e:4,s:2,w:1,b:4})},
 'Gaswerkstraße':{1:B({n:4,e:2})},'Normannenstraße':{1:B({n:4,e:2,kurz:1}),offen:'nach dem Muster von Gaswerkstraße und Brackwede Kirche'},'Brackwede Kirche':{1:B({n:6,e:2})},
 'Brackwede Friedhof':{1:B({n:4,e:2,kurz:1}),offen:'Bauart angenommen'},
 'Rosenhöhe':{1:A('WW',{a:0,n:3,e:2,s:1,wi:1,wand:'beton',boden:'grau',gel:1}),'-1':A('WW',{a:1,n:3,e:3,s:1,w:1,wand:'beton',boden:'grau'})},
 'Sennefriedhof':{1:A('',{n:3,e:2,wand:'beton',boden:'grau',hecke:1,name:1}),'-1':A('WW',{n:3,e:3,s:1,wand:'beton',boden:'grau',hecke:1})},
 'August-Bebel-Straße':{1:FB({at:'alt'}),'-1':FB({at:'neu',haus:1}),offen:'Halt auf der Fahrbahn, Ausstattung nach Fotos von 2022. Genaue Standorte auf dem Gehweg angenommen'},
 'Teutoburger Straße':{1:FB({at:'alt'}),'-1':FB({at:'neu'}),offen:'Halt auf der Fahrbahn, Ausstattung nach Fotos von 2022. Genaue Standorte auf dem Gehweg angenommen'},
 'Mozartstraße/Synagoge':{1:A('WWW',{a:1,n:4,e:4,s:3,b:4}),offen:'Ausstattung nach Stadtbahn-Wiki, Dachform angenommen'},
 'Prießallee':{1:A('WWW',{a:1,n:4,e:4,s:3,b:4}),offen:'Ausstattung nach Stadtbahn-Wiki, Dachform angenommen'},
 'Sieker':{1:A('WW',{a:1,n:2,e:3,s:2,b:2}),'-1':A('WWW',{a:1,n:4,e:3,s:3,b:4}),offen:'Ausstattung nach Stadtbahn-Wiki, Dachform und Bahnsteigbreite angenommen'},
 // Linien 3 und 4: Lage der Bahnsteige aus Karte und Luftbild, Bauart und Ausstattung nach dem Muster der übrigen Hochbahnsteige angenommen
 'Dürkopp Tor 6':{1:A('WOW',{a:1,n:4,e:3,s:2,b:2}),enden:['rampe','zu'],offen:'Dachform und Ausstattung angenommen, Lage aus Karte und Luftbild'},
 'Marktstraße':{1:A('WOW',{a:1,n:4,e:3,s:2,b:2}),enden:['zu','rampe'],offen:'Hochbahnsteig zwischen den Gleisen laut Planfeststellung, Ausstattung angenommen'},
 'Krankenhaus Mitte':{1:A('WOWOW',{a:1,n:4,e:4,s:2,b:2,wi:2}),offen:'Ausstattung angenommen'},'Oststraße':{1:A('WOW',{a:1,n:4,e:3,s:2,b:2}),offen:'Ausstattung angenommen'},
 'Sieker Mitte':{1:A('WOWOW',{a:3,n:5,e:4,s:3,b:4,wi:2}),offen:'Hochbahnsteig von 2021, Ausstattung angenommen'},
 'Lutherkirche':{1:A('WW',{a:0,n:3,e:3,s:1,wand:'beton',boden:'grau'}),'-1':A('WOW',{a:1,n:3,e:3,s:2,wand:'beton',boden:'grau'}),offen:'Ausstattung angenommen'},
 'Roggenkamp':{1:A('WW',{a:0,n:3,e:3,s:1,wand:'beton',boden:'grau'}),'-1':A('WOW',{a:1,n:3,e:3,s:2,wand:'beton',boden:'grau'}),offen:'Ausstattung angenommen'},
 'Elpke':{1:A('WW',{a:0,n:3,e:3,s:1,wand:'beton',boden:'grau'}),'-1':A('WOW',{a:1,n:3,e:3,s:2,wand:'beton',boden:'grau'}),offen:'Ausstattung angenommen'},
 'Stieghorst Gesamtschule':{1:A('WW',{a:0,n:3,e:3,s:1,wand:'beton',boden:'grau'}),'-1':A('WOW',{a:1,n:3,e:3,s:2,wand:'beton',boden:'grau'}),offen:'Ausstattung angenommen'},
 'Stieghorst':{1:A('WOWOW',{a:1,n:4,e:4,s:3,b:2,wand:'rot',boden:'rot'}),enden:['rampe','rampe'],offen:'Mittelbahnsteig zwischen zwei Stumpfgleisen. Rampen, Sitze, Laternen, Schaukästen und rötliche Bahnsteigwand nach Stadtbahn-Wiki, Maße angenommen'},
 'Bültmannshof':{1:A('WOWOW',{a:1,n:5,e:4,s:4,w:2,b:4,wi:2}),enden:['rampe','rampe'],offen:'Sitze, Laternen, Schaukästen und Rampen nach Stadtbahn-Wiki, Dachform angenommen'},
 'Graf-von-Stauffenberg-Straße':{1:A('WOWOW',{a:1,n:4,e:4,s:3,b:2,boden:'rot'}),enden:['rampe','rampe'],offen:'rötlicher Belag und Dach in der Mitte aus dem Luftbild, Ausstattung angenommen'},
 'Senne':{1:{art:'S',e:3,n:4},'-1':{art:'S',e:2,n:2,kiosk:1,a:1}}};
export const vorbild=(st,d)=>{const v=VORBILD[st.name];return v&&{...(v[st.mitte?1:d]||v[1]),enden:v.enden||['rampe','rampe'],zaun:v.zaun}};
const STUFEN=10;
// Treppe an der Rückseite: Lage am Bahnsteig, Abstand der oberen Kante von der Rückseite und Höhe über der Schiene
export const treppe=(st,d)=>{const v=VORBILD[st.name]?.[d];return v&&v.stufen!==undefined?{t:v.stufen,weit:1.5+STUFEN*.34+2.6,hoch:.9+STUFEN*.17}:null};
// Ist das Bahnsteigende (-1 hinten, 1 vorn, in Zugrichtung d des Bahnsteigs) begehbar?
export const offen=(st,d,e)=>{const v=VORBILD[st.name];if(!v||!v.enden)return true;return v.enden[(st.mitte&&d<0?-e:e)<0?0:1]!=='zu'};
// Breite der Mittelwand: dort stehen keine Wartenden
export const wandMitte=st=>!!(st.mitte&&VORBILD[st.name]);

export function haltBau({welt,b,Bs,E0,E1,F,pt,hl,st,d,se,T,pts,schl,licht}){const mit=st.mitte||!!st.mb,V=vorbild(st,d),r=rng(st.name.length*97+d*7+floor(abs(st.x)));const art=V.art;
  const mp=o=>(E0(o)+E1(o))/2,breit=F(0).q1-F(0).q0;
  // Achse der Ausstattung: Mitte des Mittelbahnsteigs oder Rückseite des Seitenbahnsteigs. vor: Richtung zum Gleis
  const ax=mit?mp:se>0?o=>E1(o)-.62:o=>E0(o)+.62,vor=mit?1:-se,hinter=se>0?o=>E1(o):o=>E0(o);
  const N=art==='F',DY=N?NIEDRIG-.9:0;const P=(t,q,y)=>{const o=F(t);return pt(o,typeof q==='function'?q(o):q,y>=.9?y+DY:y)},H=t=>F(t).h;
  const box=(m,t,q,y,w,h,l,c,o2={boden:1},dh=0)=>{const p=P(t,q,y);b(m).box(p[0],p[1],p[2],w,h,l,H(t)+dh,c,o2)};
  const rohr=(m,t0,q0,y0,t1,q1,y1,rr,c,n=8)=>b(m).rohr(P(t0,q0,y0),P(t1,q1,y1),rr,n,c);
  const aus=(q,v)=>o=>q(o)+v;const schild=(t,q,y,w,h,tx,f,m='schild')=>{const p=P(t,q,y);welt.schildQ(b,p[0],p[1],p[2],H(t)+f,w,h,tx,m)};
  // Seitenbahnsteig: t zählt in Zugrichtung d, die Felder der Tabelle ebenso
  const kanten=mit?[[E0,1],[E1,-1]]:se>0?[[E0,1]]:[[E1,-1]];
  // ---------- Bahnsteigkörper
  const bf=art==='B'?[.90,.89,.86]:V.boden==='rot'?[.80,.52,.45]:V.boden==='grau'?[.70,.67,.62]:[.76,.66,.60],kv=art==='B'?[1.02,1.01,.98]:[.98,.97,.93];
  if(!N)for(let t=-hl;t<hl-.1;t+=2){const a=F(t),e=F(t+2);const Q=(m,o0,o1,y0,y1,cl,k=2.6)=>b(m).quad(pt(a,o0(a),y0),pt(a,o1(a),y1),pt(e,o1(e),y1),pt(e,o0(e),y0),[o0(a)/k,t/k],[o1(a)/k,t/k],[o1(e)/k,(t+2)/k],[o0(e)/k,(t+2)/k],cl);
    Q('steig',E0,E1,.9,.9,bf,art==='B'?3.4:2.2);
    for(const[K,m]of kanten){const s=(x,y)=>m>0?[aus(K,x),aus(K,y)]:[aus(K,-y),aus(K,-x)];Q('beton',...s(0,.32),.906,.906,kv,2);Q('weiss',...s(.32,.40),.909,.909,[.98,.97,.93]);Q('steig',...s(art==='B'?.55:.45,art==='B'?.95:.75),.908,.908,art==='B'?[1.06,1.05,1.02]:[.93,.91,.86],.6)}
    // Stirnfläche zum Gleis und, beim Seitenbahnsteig, nach hinten
    for(const[K,m,gleis]of mit?[[E0,1,1],[E1,-1,1]]:[[E0,1,se>0],[E1,-1,se<0]]){const wandQ=(q0,q1,y0,y1,c,mt='beton')=>{const A0=pt(a,K(a)+m*q0,y0),B0=pt(e,K(e)+m*q0,y0),C1=pt(e,K(e)+m*q1,y1),D1=pt(a,K(a)+m*q1,y1),u=[[t/2.4,y0/2.4],[(t+2)/2.4,y0/2.4],[(t+2)/2.4,y1/2.4],[t/2.4,y1/2.4]];m<0?b(mt).quad(A0,B0,C1,D1,...u,c):b(mt).quad(B0,A0,D1,C1,u[1],u[0],u[3],u[2],c)};
      if(!gleis){wandQ(0,0,-.3,.9,BET);continue}
      if(art==='B'){wandQ(0,0,.76,.9,[.93,.92,.88]);wandQ(.03,.03,.72,.76,[.3,.28,.26]);wandQ(.24,.03,-.3,.72,[.72,.65,.57])}
      else if(V.wand==='beton'||art==='S'){wandQ(0,0,.66,.9,[.80,.78,.72]);wandQ(.34,.34,-.3,.66,[.60,.58,.53]);/* Unterseite der Kragplatte */const A0=pt(a,K(a),.66),B0=pt(e,K(e),.66),C1=pt(e,K(e)+m*.34,.66),D1=pt(a,K(a)+m*.34,.66);m<0?b('beton').quad(A0,D1,C1,B0,[0,0],[0,.2],[1,.2],[1,0],[.30,.29,.27]):b('beton').quad(B0,C1,D1,A0,[0,0],[0,.2],[1,.2],[1,0],[.30,.29,.27])}
      else{wandQ(0,0,.76,.9,HELL);wandQ(.03,.03,.74,.76,[.34,.30,.27]);wandQ(.13,.13,.42,.74,ROTD);wandQ(.07,.07,-.3,.42,ROT);const A0=pt(a,K(a)+m*.07,.42),B0=pt(e,K(e)+m*.07,.42),C1=pt(e,K(e)+m*.13,.42),D1=pt(a,K(a)+m*.13,.42);m<0?b('beton').quad(A0,B0,C1,D1,[0,0],[1,0],[1,.1],[0,.1],[.6,.36,.31]):b('beton').quad(B0,A0,D1,C1,[0,0],[1,0],[1,.1],[0,.1],[.6,.36,.31])}}}
  // Fugen und Pfeiler der Verkleidung
  if(!N)for(const[K,m]of kanten){if(art==='A'&&V.wand!=='beton'){for(let t=-hl+1.6;t<hl;t+=5.3)box('beton',t,aus(K,m*.075),-.3,.13,1.05,.95,ROT,{});for(let t=-hl+.5;t<hl;t+=1.32)box('matt',t,aus(K,m*.085),-.25,.04,.98,.018,[.24,.13,.11],{ohneDach:1})}
    else for(let t=-hl+1.2;t<hl;t+=art==='B'?2.4:1.5)box('matt',t,aus(K,m*(art==='B'?.145:.352)),-.25,art==='B'?.24:.03,art==='B'?.95:.90,.02,art==='B'?[.42,.37,.32]:[.34,.33,.30],{ohneDach:1})}
  // ---------- Enden
  const gelaender=(t0,q0,y0,t1,q1,y1,c=BLAU,netz=0)=>{const L=hypot(t1-t0,1e-6),n=max(1,round(L/1.9));for(let i=0;i<=n;i++){const k=i/n,tt=t0+(t1-t0)*k,qq=typeof q0==='function'?q0:q0+(q1-q0)*k,yy=y0+(y1-y0)*k;rohr('metall',tt,qq,yy,tt,qq,yy+1.02,.022,c,6)}for(const y of netz?[1.02,.12]:[1.02,.55])rohr('metall',t0,q0,y0+y,t1,typeof q1==='function'?q1:q1,y1+y,y>1?.026:.016,c,6);if(netz){for(let i=0;i<n;i++){const a=t0+(t1-t0)*i/n,e=t0+(t1-t0)*(i+1)/n;for(let k=1;k<9;k++){const u=a+(e-a)*k/9;rohr('metall',u,q0,y0+.14,u,q0,y0+1.0,.007,c,4)}}}};
  const rg=art==='B'?DUNKEL:art==='S'?BLAUD:BLAU;
  if(!N)for(const e of[1,-1]){const wie=V.enden?.[e<0?0:1]||'rampe',o=F(e*hl),k0=E0(o),k1=E1(o);
    const stirn=(q0,q1,y1)=>{const a=pt(o,q0,-.3),c=pt(o,q1,-.3),f=pt(o,q1,y1),g=pt(o,q0,y1),w=art==='A'&&V.wand!=='beton'?ROT:BET;e>0?b('beton').quad(c,a,g,f,[0,0],[1.6,0],[1.6,.5],[0,.5],w):b('beton').quad(a,c,f,g,[0,0],[1.6,0],[1.6,.5],[0,.5],w)};
    if(wie==='zu'){stirn(k0,k1,.9);const p=pt(o,k0+.1,.9),q=pt(o,k1-.1,.9);for(const y of[.35,.7,1.04])b('metall').rohr([p[0],p[1]+y,p[2]],[q[0],q[1]+y,q[2]],.022,6,rg);for(const z of[p,q])b('metall').rohr(z,[z[0],z[1]+1.06,z[2]],.025,6,rg);continue}
    if(wie==='treppe'){// fünf Stufen über die ganze Breite, Handlauf in der Mitte und außen
      const n=6,h=.92/n;for(let i=0;i<n;i++){const t=e*(hl+.16+i*.32),y=.9-(i+1)*h,oo=F(t),w=E1(oo)-E0(oo);if(y<-.05)break;box('beton',t,mp,-.35,w,y+.35,.33,[.80,.78,.73],{});box('weiss',t+e*.14,mp,y+.002,w,.004,.04,[.95,.93,.86])}stirn(k0,k1,.9);for(const q of[aus(E0,.12),mp,aus(E1,-.12)]){rohr('metall',e*hl,q,.9,e*hl,q,1.85,.024,rg,6);rohr('metall',e*(hl+1.9),q,0,e*(hl+1.9),q,.95,.024,rg,6);rohr('metall',e*hl,q,1.85,e*(hl+1.9),q,.95,.026,rg,6)}continue}
    // Rampe, 6 % bis 13 %, seitlich mit Wangen und Geländer
    const L=V.kurz?6:7,o2=F(e*(hl+L)),p=[pt(o,k0,.9),pt(o,k1,.9),pt(o2,mit?min(E0(o2)+.18,E1(o2)-.3):E0(o2)+(se>0?.18:0),-.02),pt(o2,E1(o2)-(mit||se<0?.18:0),-.02)];e>0?b('steig').quad(p[0],p[1],p[3],p[2],[0,0],[1,0],[1,3],[0,3],bf):b('steig').quad(p[2],p[3],p[1],p[0],[0,0],[1,0],[1,3],[0,3],bf);for(const[i1,i2,k]of[[0,2,k0],[1,3,k1]]){const f=pt(o,k,-.3),w=art==='B'?[.72,.65,.57]:V.wand==='beton'||art==='S'?BET:ROT;b('beton').tri(p[i1],p[i2],f,[0,1],[3,0],[0,0],w);b('beton').tri(p[i1],f,p[i2],[0,1],[0,0],[3,0],w)}
    for(const s of[0,1]){const a=p[s],c=p[s+2],G=b('metall'),ein=s?-1:1,rr=[cos(o.h)*ein*.09,sin(o.h)*ein*.09];const Z=(k,y)=>[a[0]+(c[0]-a[0])*k+rr[0],a[1]+(c[1]-a[1])*k+y,a[2]+(c[2]-a[2])*k+rr[1]];for(const k of[0,.33,.66,.97])G.rohr(Z(k,0),Z(k,.98),.022,6,rg);for(const y of[.98,.52])G.rohr(Z(0,y),Z(.97,y),y>.9?.026:.016,6,rg)}
    if(mit)for(const q of[k0+.12,k1-.12]){const w=pt(o,q,.9);b('metall').box(w[0],w[1],w[2],.07,1.0,.07,o.h,art==='B'?DUNKEL:[.88,.87,.83])}}
  // ---------- Schilder und Tafeln
  const nm=T('hn'+art+st.name,512,64,(g,w,h)=>{const neu=art==='B',s=art==='S';g.fillStyle=neu?'#f3f3f0':s?'#c9ccc8':'#e7e3d2';g.fillRect(0,0,w,h);g.fillStyle='#1c1d1f';g.textBaseline='middle';let f=s?46:38;do{g.font=`${neu?500:600} ${f}px Barlow,sans-serif`;f--}while(g.measureText(s?st.name.toUpperCase():st.name).width>w-(neu||s?40:190));g.textAlign=neu?'left':'center';g.fillText(s?st.name.toUpperCase().split('').join('\u200a'):st.name,neu?22:w/2-(s?0:18),h/2+2);if(!neu&&!s){// Rollstuhl und Pfeil zum stufenlosen Ausgang
      g.strokeStyle='#1c1d1f';g.lineWidth=3;g.strokeRect(w-104,14,36,36);g.beginPath();g.arc(w-87,38,8,0,7);g.moveTo(w-88,20);g.lineTo(w-87,31);g.lineTo(w-78,31);g.lineTo(w-74,41);g.stroke();g.lineWidth=5;g.beginPath();g.moveTo(w-56,32);g.lineTo(w-20,32);g.moveTo(w-32,20);g.lineTo(w-19,32);g.lineTo(w-32,44);g.stroke()}});
  const plan=T('hplan',128,96,g=>{g.fillStyle='#f6f6f2';g.fillRect(0,0,128,96);g.fillStyle='#d9dcd6';g.fillRect(6,16,72,44);g.strokeStyle='#c64b2c';g.lineWidth=2;g.beginPath();g.moveTo(10,50);g.lineTo(30,30);g.lineTo(56,38);g.lineTo(74,22);g.stroke();g.strokeStyle='#1f6fb0';g.beginPath();g.moveTo(12,24);g.lineTo(40,46);g.lineTo(72,50);g.stroke();g.fillStyle='#00497f';g.fillRect(6,5,116,7);g.fillStyle='#7a7f82';for(let i=0;i<9;i++)g.fillRect(84,18+i*5,34-(i*7%12),2);for(let i=0;i<4;i++)g.fillRect(8,68+i*6,108-(i*23%40),2)});
  const werb=k=>T('hw'+k,128,176,g=>{const F0=[['#1f6d4d','#f2efe2','Teutoburger Wald','Raus ins Grüne'],['#b3202c','#fff3d6','Theater','Neue Spielzeit'],['#174a7c','#e9f3fb','Stadtbibliothek','Lies dich fort'],['#e0a100','#231a00','Wochenmarkt','Jeden Samstag']][k%4];const z=g.createLinearGradient(0,0,0,176);z.addColorStop(0,F0[0]);z.addColorStop(1,'#14181c');g.fillStyle=z;g.fillRect(0,0,128,176);g.fillStyle=F0[1];g.globalAlpha=.25;g.beginPath();g.moveTo(0,130);g.lineTo(40,70);g.lineTo(70,110);g.lineTo(98,60);g.lineTo(128,120);g.lineTo(128,176);g.lineTo(0,176);g.fill();g.globalAlpha=1;g.font='700 15px Barlow,sans-serif';g.fillText(F0[2],10,28);g.font='500 11px Barlow,sans-serif';g.fillText(F0[3],10,46)});
  const beid=(t,q,y,w,h,tx,dq=.05,m='schild')=>{for(const s of mit?[1,-1]:[vor])schild(t,aus(q,s*dq),y,w,h,tx,s>0?-PI/2:PI/2,m)};
  const automat=(t,q)=>{const tx=T('haut',96,192,g=>{g.fillStyle='#d5d9d8';g.fillRect(0,0,96,192);g.fillStyle='#3c4044';g.fillRect(0,0,96,24);g.fillStyle='#fff';g.font='600 15px Barlow,sans-serif';g.fillText('Tickets',8,17);g.fillStyle='#1a2126';g.fillRect(10,46,38,30);g.fillStyle='#4f83a6';g.fillRect(13,49,32,24);g.fillStyle='#2c3337';for(const[a,c,w,h]of[[60,40,12,16],[76,40,10,16],[60,62,26,6],[62,76,22,14],[12,96,34,10],[60,100,24,18]])g.fillRect(a,c,w,h);g.fillStyle='#b8bdbc';g.fillRect(6,130,84,56)});box('beton',t,q,.9,.72,.42,1.02,[.66,.65,.61],{});box('metall',t,q,1.32,.66,1.62,.96,art==='B'?DUNKEL:C('#45494d'),{boden:1});for(const s of mit?[1]:[vor])schild(t,aus(q,s*.345),1.36,.88,1.5,tx,s>0?-PI/2:PI/2)};
  const korb=(t,q,c=BLAU)=>{box('metall',t,q,.9,.10,1.05,.10,c,{});const p=P(t+.24,q,1.28);b('metall').zyl(p[0],p[1],p[2],.17,.17,.56,10,c);b('metall').scheibe([p[0],p[1]+.56,p[2]],[0,1,0],.17,10,[.10,.11,.12])};
  const laterne=(t,q,c=BLAU)=>{const p=P(t,q,.9);b('metall').zyl(p[0],p[1],p[2],.055,.05,2.75,8,c);const G=b('metall'),K=b('lampe');for(let i=0;i<4;i++){const a0=i*PI/8,a1=(i+1)*PI/8;G.zyl(p[0],p[1]+2.98+.22*sin(a0),p[2],.23*cos(a0),.23*cos(a1),.22*(sin(a1)-sin(a0)),10,c)}for(let i=0;i<3;i++){const a0=-PI/2+i*PI/6,a1=a0+PI/6;K.zyl(p[0],p[1]+2.98+.22*sin(a0),p[2],max(.02,.22*cos(a0)),.22*cos(a1),.22*(sin(a1)-sin(a0)),10,[1,.98,.93])}pts.push(p[0],p[1]+2.95,p[2]);licht&&licht(t)};
  const bank=(t,q,n=3)=>{if(art==='B'){for(const e of[-.85,.85])box('matt',t+e,q,.9,.42,.36,.16,DUNKEL);box('matt',t,q,1.26,.50,.09,2.5,HOLZ);return}rohr('metall',t-n*.29,q,1.30,t+n*.29,q,1.30,.03,GRAU,6);for(const e of[-1,1])rohr('metall',t+e*n*.24,q,.9,t+e*n*.24,q,1.3,.025,GRAU,6);for(let i=0;i<n;i++){const u=t+(i-(n-1)/2)*.56;box('matt',u,q,1.32,.42,.05,.46,BLAUD);if(!mit)box('matt',u,aus(q,-vor*.20),1.36,.05,.26,.46,BLAUD)}};
  const rahmen=(t,q,y,w,h,tx,c=BLAU)=>{for(const s of[-1,1])box('metall',t+s*w/2,q,y-.03,.09,h+.06,.055,c,{});for(const yy of[y-.05,y+h])box('metall',t,q,yy,.09,.055,w+.05,c);box('metall',t,q,y,.055,h,w-.02,[.28,.30,.32],{});beid(t,q,y+.02,w-.08,h-.04,tx,.034)};
  const tafel=(t,q,w,h,tx)=>{for(const s of[-1,1])box('metall',t+s*(w/2+.05),q,.9,.10,h+.72,.08,BLAU,{});rahmen(t,q,1.5,w,h,tx)};
  // ---------- Halt auf der Fahrbahn: Mast, Automat, Schaukasten und Abfallbehälter auf dem Gehweg
  if(N){const q=ax,kante=aus(E0,.55),NM=C('#2f3336'),SG=C('#7d8a80');
    // Mast mit Haltestellenzeichen und Linien am Bordstein, an der Zugspitze
    const hs=T('hschild',96,96,g=>{g.fillStyle='#f5d800';g.beginPath();g.arc(48,48,47,0,7);g.fill();g.fillStyle='#0d7a3c';g.beginPath();g.arc(48,48,43,0,7);g.fill();g.fillStyle='#f5d800';g.beginPath();g.arc(48,48,34,0,7);g.fill();g.fillStyle='#0d7a3c';g.font='700 56px Barlow,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('H',48,51)});
    const ls=T('hlin'+st.name+d,192,128,(g,w,h)=>{g.fillStyle='#f4f4f0';g.fillRect(0,0,w,h);g.fillStyle='#1c1d1f';g.textBaseline='middle';let f=30;do{g.font=`600 ${f}px "Barlow Condensed",sans-serif`;f--}while(g.measureText(st.name).width>w-14);g.fillText(st.name,7,24);const[fl,sf]=lfb('2');g.fillStyle=fl;g.fillRect(7,46,50,44);g.fillStyle=sf;g.font='700 38px Barlow,sans-serif';g.textAlign='center';g.fillText('2',32,70);g.textAlign='left';g.fillStyle='#1c1d1f';let z=25;const zi=d>0?'Sieker':'Altenhagen';g.font=`500 ${z}px "Barlow Condensed",sans-serif`;g.fillText(zi,66,70);g.fillStyle='#5b6167';g.font='500 15px "Barlow Condensed",sans-serif';g.fillText('Einstieg über die Fahrbahn',7,110)});
    const tm=hl-6;box('metall',tm,kante,.9,.07,3.05,.07,GRAU,{});for(const f of[0,PI]){schild(tm+(f?-.045:.045),aus(kante,vor*0),3.35,.5,.5,hs,f);schild(tm+(f?-.045:.045),kante,2.92,.62,.40,ls,f)}box('metall',tm,kante,3.33,.52,.54,.03,NM);box('metall',tm,kante,2.91,.64,.42,.03,NM);
    // Haltestellenname, Fahrplan und Netz im Schaukasten auf grauem Schrank
    const ts=hl-14;box('matt',ts,q,.9,.42,.95,1.25,SG,{});box('metall',ts,q,1.85,.20,1.02,1.25,NM);for(const s of[vor])schild(ts,aus(q,s*.115),1.89,1.15,.92,plan,s>0?-PI/2:PI/2);
    const na=T('hfb'+st.name,320,56,(g,w,h)=>{g.fillStyle='#f3f3ee';g.fillRect(0,0,w,h);g.fillStyle='#1c1d1f';g.textAlign='center';g.textBaseline='middle';let f=36;do{g.font=`600 ${f}px Barlow,sans-serif`;f--}while(g.measureText(st.name).width>w-20);g.fillText(st.name,w/2,h/2+2)});
    const tn=2;for(const s of[-1,1])box('metall',tn+s*.95,q,.9,.07,2.35,.07,GRAU,{});box('metall',tn,q,2.82,.05,.38,1.96,NM);for(const s of[1,-1])schild(tn,aus(q,s*.03),2.84,1.92,.34,na,s>0?-PI/2:PI/2);
    // Automat: ältere Bauart oder neuer Automat mit der Aufschrift Tickets
    const ta=hl-23;if(V.at==='neu')automat(ta,q);else{const tx=T('haltt',96,192,g=>{g.fillStyle='#8f979a';g.fillRect(0,0,96,192);g.fillStyle='#e9ebe8';g.fillRect(6,8,84,30);g.fillStyle='#1c1d1f';g.font='600 14px Barlow,sans-serif';g.fillText('Fahrscheine',10,28);g.fillStyle='#22292d';g.fillRect(10,48,44,26);for(let k=0;k<12;k++){g.fillStyle=k%3?'#d7dad8':'#c8a63a';g.fillRect(60+k%3*10,48+floor(k/3)*10,8,7)}g.fillStyle='#22292d';g.fillRect(12,96,26,6);g.fillRect(58,100,24,10);g.fillStyle='#5f676b';g.fillRect(14,146,68,30)});box('metall',ta,q,.9,.52,1.78,.78,[.52,.55,.56],{});schild(ta,aus(q,vor*.27),.98,.74,1.6,tx,vor>0?-PI/2:PI/2)}
    // Eckiger Abfallbehälter
    const te=ts+1.9;box('metall',te,q,.9,.06,1.0,.06,GRAU,{});box('matt',te,aus(q,vor*.18),1.18,.30,.62,.36,NM,{});box('matt',te,aus(q,vor*.18),1.80,.33,.04,.39,GRAU);
    // Wartehäuschen mit Bank und Werbefläche
    if(V.haus){const t0=-7,L=3.9,tief=1.25,hy=3.25;const v=o=>q(o)+vor*(tief-.35);for(const t of[t0-L/2,t0+L/2])for(const k of[aus(q,-vor*.28),v])box('metall',t,k,.9,.07,hy-.9,.07,NM,{});box('matt',t0,o=>(q(o)-vor*.28+v(o))/2,hy,tief+.35,.10,L+.4,NM);b('glas').quad(P(t0-L/2,aus(q,-vor*.28),1.1),P(t0+L/2,aus(q,-vor*.28),1.1),P(t0+L/2,aus(q,-vor*.28),3.1),P(t0-L/2,aus(q,-vor*.28),3.1),[0,0],[1,0],[1,1],[0,1],W);box('metall',t0-L/2,o=>(q(o)-vor*.28+v(o))/2,1.05,1.2,1.85,.10,NM);for(const f of[0,PI])schild(t0-L/2+(f?-.06:.06),o=>(q(o)-vor*.28+v(o))/2,1.12,1.05,1.68,werb(1),f);box('matt',t0+.35,aus(q,vor*.05),1.32,.40,.06,2.3,HOLZ);for(const e of[-.9,.9])box('metall',t0+.35+e,aus(q,vor*.05),.9,.30,.42,.06,NM);beid(t0+.3,aus(q,-vor*.2),2.95,2.3,.24,na,.03)}
    return}
  // ---------- Überdachung Bauart A: gestaffelte, leicht geneigte Dachplatten an Rohrstützen, dazwischen Glaswände
  let z0=V.z||0,belegt=[];
  if(art==='A'&&V.m){const n=V.m.length,Lm=4.75,ges=n*Lm,q=ax,wv=mit?min(1.42,breit/2-.42):min(1.95,breit-.95),wh=mit?wv:.42;let kw=0;belegt.push([z0-ges/2-.5,z0+ges/2+.5]);
    for(let i=0;i<n;i++){const t0=z0-ges/2+i*Lm,t1=t0+Lm,W_=V.m[i]==='W',y0=2.98+.9-.9,y1=y0+.34;// Platte steigt nach vorn an und liegt über der nächsten
      const A0=(t,s,y)=>P(t,o=>q(o)+(mit?s*wv:s>0?vor*wv:-vor*wh),y),a=t0-.12,e=t1+.30;const G=b('metall');{const p=[A0(a,-1,y0+.9),A0(a,1,y0+.9),A0(e,1,y1+.9),A0(e,-1,y1+.9)],di=.15,u=p.map(v=>[v[0],v[1]-di,v[2]]);const q4=(m,k,c)=>{const c0=[(p[0][0]+p[2][0])/2,(p[0][1]+p[2][1])/2-di/2,(p[0][2]+p[2][2])/2],x=[k[1][0]-k[0][0],k[1][1]-k[0][1],k[1][2]-k[0][2]],y=[k[3][0]-k[0][0],k[3][1]-k[0][1],k[3][2]-k[0][2]],N=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],m0=[(k[0][0]+k[2][0])/2-c0[0],(k[0][1]+k[2][1])/2-c0[1],(k[0][2]+k[2][2])/2-c0[2]];const f=N[0]*m0[0]+N[1]*m0[1]+N[2]*m0[2]>0?k:[k[3],k[2],k[1],k[0]];b(m).quad(...f,[0,0],[1,0],[1,1],[0,1],c)};q4('matt',p,[.33,.35,.36]);q4('matt',u,UNTER);for(let k=0;k<4;k++){const g=(k+1)%4;q4('metall',[u[k],u[g],p[g],p[k]],BLAU)}}
      // Leuchte unter der Platte
      box('lampe',(t0+t1)/2,mit?q:aus(q,vor*.75),(y0+y1)/2+.9-.19,.16,.03,.7,W,{boden:1});
      // Stützen: an jedem Feldende zwei Rohre, am hinteren Ende eins, oben mit Abspannung
      const st_=(t,hoch)=>{rohr('metall',t,q,.9,t,q,.9+hoch,.075,BLAU,10)};st_(t1+.02,3.62);st_(t1+.30,3.62);rohr('metall',t1+.02,q,4.36,t1+.30,q,4.36,.035,BLAU,6);if(i===0)st_(t0-.02,3.36);for(const s of mit?[-1,1]:[1])b('metall').rohr(P(t1+.05,q,4.42),A0(t1-1.5,s*.72,y1+.9-.10),.011,4,[.82,.83,.82]);
      if(W_){// Glaswand
        const g0=t0+.30,g1=t1-.28,m=(g0+g1)/2,lw=g1-g0;for(let k=0;k<=3;k++)rohr('metall',g0+lw*k/3,q,.9,g0+lw*k/3,q,3.42,.026,GRAU,6);rohr('metall',g0,q,1.86,g1,q,1.86,.02,GRAU,6);b('glas').quad(P(g0,q,1.12),P(g1,q,1.12),P(g1,q,3.12),P(g0,q,3.12),[0,0],[1,0],[1,1],[0,1],W);
        box('metall',m,q,3.16,.13,.42,lw,[.30,.32,.33]);beid(m,q,3.19,lw-.06,.36,nm,.07,'schild');
        const links=g0+lw/6,rechts=g1-lw/6;if(V.a===i)automat(mit?rechts:rechts,mit?q:aus(q,vor*.42));else bank(mit?rechts:rechts-.1,mit?aus(q,.02):aus(q,vor*.34),3);
        if((V.wi||0)>kw&&kw%2===0||!V.s){if(V.wi>kw)rahmen(links,q,1.22,1.16,1.72,werb(floor(r()*4)));else if(V.s>0)rahmen(links,q,1.72,1.18,1.12,plan)}else rahmen(links,q,1.72,1.18,1.12,plan);kw++;if(kw===2&&mit)bank(m,aus(q,.02),2)}
      else if(V.a===i)automat(t1-.75,q)}}
  // ---------- Bauart B, Hauptstraße in Brackwede: dunkle Stahlrahmen, Glasdach, Holzbänke, Lichtstelen
  if(art==='B'){const n=V.kurz?7:9,Lm=2.45,ges=n*Lm,q=o=>mp(o)+.55,wv=min(2.35,breit-1.5),y0=3.52,y1=3.74;belegt.push([-ges/2-.4,ges/2+.4]);const Z=(t,k,y)=>P(t,o=>q(o)-k*wv+.25,y);
    for(let i=0;i<=n;i++){const t=-ges/2+i*Lm,G=b('metall');box('metall',t,q,.9,.16,y0-.9,.12,DUNKEL,{});const a=Z(t,0,y0-.05),c=Z(t,1,y1-.05);G.rohr(a,c,.07,4,DUNKEL,1);if(i<n){const e=t+Lm;const g=[Z(t,0,y0+.05),Z(e,0,y0+.05),Z(e,1,y1+.05),Z(t,1,y1+.05)];b('glas').quad(...g,[0,0],[1,0],[1,1],[0,1],W);for(const k of[0,1])G.rohr(Z(t,k,(k?y1:y0)+.01),Z(e,k,(k?y1:y0)+.01),.035,4,DUNKEL);if(i%4!==2){b('glas').quad(P(t+.08,q,1.05),P(e-.08,q,1.05),P(e-.08,q,3.3),P(t+.08,q,3.3),[0,0],[1,0],[1,1],[0,1],W);rohr('metall',t,q,1.02,e,q,1.02,.02,DUNKEL,4)}}}
    for(const e of[-1,1]){const t=e*ges/2,a=Z(t,0,1.05),c=Z(t,.62,1.05);b('glas').quad(a,c,[c[0],c[1]+2.3,c[2]],[a[0],a[1]+2.3,a[2]],[0,0],[1,0],[1,1],[0,1],W)}
    for(const t of[-ges/2+Lm/2,ges/2-Lm/2]){box('metall',t,q,2.98,.05,.46,2.2,[.95,.95,.93]);for(const s of[1,-1])schild(t,aus(q,s*.035),3.0,2.14,.42,nm,s>0?-PI/2:PI/2);bank(t,aus(q,-.62))}bank(Lm*.5,aus(q,-.62));automat(-Lm*2.5,aus(q,-.25));for(const t of[-Lm*.6,Lm*2.5]){box('metall',t,aus(q,-.08),1.55,.09,1.15,.95,DUNKEL);for(const s of[1,-1])schild(t,aus(q,-.08+s*.055),1.6,.85,1.02,plan,s>0?-PI/2:PI/2)}
    // Lichtstelen und Tafel mit Ausstieg und Gleis
    const tz=T('htaf'+st.name,192,96,g=>{g.fillStyle='#f4f4f1';g.fillRect(0,0,192,96);g.fillStyle='#1c1d1f';g.textAlign='right';let f=22;do{g.font=`600 ${f}px Barlow,sans-serif`;f--}while(g.measureText(st.name).width>150);g.fillText(st.name,164,28);g.font='500 18px Barlow,sans-serif';g.fillText('Gleis 1, 2',164,56);g.fillText('Ausstieg',164,80);g.fillStyle='#0a5fa8';g.fillRect(170,12,16,18)});
    for(let k=0;k<V.n;k++){const t=(k+.5)/V.n*2*hl-hl;if(abs(t)<ges/2+1)continue;const p=P(t,mp,.9);b('metall').zyl(p[0],p[1],p[2],.09,.09,3.7,12,DUNKEL);b('lampe').zyl(p[0],p[1]+3.7,p[2],.085,.085,.42,12,[1,.97,.9]);b('metall').zyl(p[0],p[1]+4.12,p[2],.095,.095,.08,12,DUNKEL);pts.push(p[0],p[1]+3.9,p[2]);licht&&licht(t)}
    for(const e of[-1,1]){const t=e*(hl-4.2);box('metall',t,mp,.9,.07,2.7,.07,DUNKEL,{});for(const s of[0,PI])schild(t,mp,2.75,1.7,.78,tz,s);korb(e*(ges/2+1.6),mp,DUNKEL)}}
  // ---------- Endstelle Senne: langes flaches Dach, blau gestrichenes Fachwerk aus Stahl, weiße Brüstung und Milchglas
  if(art==='S'){const L=27,q0=ax,wv=min(3.4,breit-.75),y=3.22;belegt.push([-L/2-.5,L/2+.5]);const Z=(t,k,yy)=>P(t,o=>q0(o)+vor*(k*wv-.45),yy),G=b('metall');
    const p=[Z(-L/2,0,y+.42),Z(-L/2,1,y+.42),Z(L/2,1,y+.42),Z(L/2,0,y+.42)],m0=P(0,q0,y+.2),fl=(mt,k,c,uv=1)=>{const x=[k[1][0]-k[0][0],k[1][1]-k[0][1],k[1][2]-k[0][2]],yv=[k[3][0]-k[0][0],k[3][1]-k[0][1],k[3][2]-k[0][2]],N=[x[1]*yv[2]-x[2]*yv[1],x[2]*yv[0]-x[0]*yv[2],x[0]*yv[1]-x[1]*yv[0]],mm=[(k[0][0]+k[2][0])/2-m0[0],(k[0][1]+k[2][1])/2-m0[1],(k[0][2]+k[2][2])/2-m0[2]],f=N[0]*mm[0]+N[1]*mm[1]+N[2]*mm[2]>0?k:[k[3],k[2],k[1],k[0]];b(mt).quad(...f,[0,0],[uv,0],[uv,uv],[0,uv],c)};
    const tief=(v,h)=>v.map(a=>[a[0],a[1]-h,a[2]]),u=tief(p,.40),o=p.map(a=>[a[0],a[1]+.07,a[2]]);fl('matt',o,[.45,.47,.47]);fl('matt',u,[.86,.83,.76]);for(let k=0;k<4;k++){const g=(k+1)%4;fl('beton',[u[k],u[g],p[g],p[k]],[.97,.96,.92],3);fl('metall',[p[k],p[g],o[g],o[k]],BLAU)}
    const wand=(t0,t1,sch,info)=>{const n=max(2,round((t1-t0)/1.05));box('matt',(t0+t1)/2,q0,.9,.06,.78,t1-t0,[.90,.90,.87],{});const a=P(t0,q0,1.70),c=P(t1,q0,1.70),h=1.22;b('matt').quad(a,c,[c[0],c[1]+h,c[2]],[a[0],a[1]+h,a[2]],[0,0],[1,0],[1,1],[0,1],[.55,.62,.55]);b('matt').quad(c,a,[a[0],a[1]+h,a[2]],[c[0],c[1]+h,c[2]],[0,0],[1,0],[1,1],[0,1],[.55,.62,.55]);for(let i=0;i<=n;i++){const t=t0+(t1-t0)*i/n;box('metall',t,q0,.9,i%n?.07:.13,2.34,i%n?.05:.12,BLAUD,{})}for(const yy of[.92,1.68,2.90])box('metall',(t0+t1)/2,q0,yy,.075,.05,t1-t0,BLAUD);if(sch){box('metall',(t0+t1)/2,q0,2.94,.10,.30,t1-t0,[.80,.81,.80]);beid((t0+t1)/2,q0,2.95,min(2.9,t1-t0),.27,nm,.06)}if(info)rahmen((t0+t1)/2,aus(q0,vor*.05),1.62,1.9,1.12,plan,BLAUD)};
    if(V.kiosk){// geschlossener Raum am Kopfende
      const t0=-L/2+.6,t1=-L/2+10.2;for(const s of[0,1]){const qk=s?(o=>q0(o)+vor*(wv-1.35)):q0;for(let i=0;i<8;i++){const a=t0+(t1-t0)*i/8,e=t0+(t1-t0)*(i+1)/8,m=(a+e)/2;box('matt',m,qk,.9,.08,i===3?2.0:.95,e-a-.06,[.92,.92,.89],{});if(i!==3)box(i<3&&s?'metall':'fensterd2',m,qk,1.85,.05,1.12,e-a-.08,i<3&&s?[.80,.81,.80]:[.16,.20,.21]);box('metall',a,qk,.9,.12,2.36,.08,BLAUD,{})}box('matt',(t0+t1)/2,qk,2.96,.10,.30,t1-t0,[.94,.93,.88]);if(s)beid(t0+3.0,qk,2.98,2.6,.26,nm,.08)}for(const t of[t0,t1])box('matt',t,o=>q0(o)+vor*(wv-1.35)/2,.9,wv-1.3,2.35,.08,[.92,.92,.89],{});wand(-1.6,.8,1,0);wand(1.6,4.6,0,1);wand(8.2,12.4,1,0);bank(3.1,aus(q0,vor*.45),5);bank(6.6,aus(q0,vor*.2),5);bank(10.2,aus(q0,vor*.45),5);automat(5.6,aus(q0,vor*.35))}
    else{wand(-12.6,-9.9,1,0);wand(-7.6,-4.6,0,0);wand(-4.5,-1.4,1,1);wand(1.6,7.4,0,0);wand(9.8,12.8,1,0);bank(-6.1,aus(q0,vor*.42),3);bank(4.5,aus(q0,vor*.42),3)}
    for(let t=-L/2+.6;t<L/2;t+=5.15)rohr('metall',t,aus(q0,vor*(wv-1.2)),.9,t,aus(q0,vor*(wv-1.2)),y+.02,.06,BLAUD,8);for(const t of[-9,-3,3,9]){box('lampe',t,aus(q0,vor*1.1),y-.02,.18,.05,1.2,W,{boden:1});const z=P(t,aus(q0,vor*1.1),y-.1);pts.push(...z)}for(const t of[-3.4,8.6])korb(t,aus(q0,vor*.3))}
  // ---------- frei stehende Ausstattung
  if(art!=='B'){const frei=t=>belegt.every(([a,e])=>t<a||t>e),S=[];let t=-hl+3;while(t<hl-2.5){if(frei(t)&&frei(t+.8))S.push(t);t+=1}const nimm=(anteil,br=1.4)=>{if(!S.length)return null;let k=min(S.length-1,max(0,round(anteil*(S.length-1))));const x=S[k];for(let i=S.length-1;i>=0;i--)if(abs(S[i]-x)<br)S.splice(i,1);return x};
    const q=mit?mp:aus(ax,-vor*.12);const n=V.n||0;for(let k=0;k<n;k++){const x=nimm(n<2?.5:.04+.92*k/(n-1));if(x!==null)laterne(x,q)}
    for(let k=0;k<(V.w||0);k++){const x=nimm(k%2?.84:.16,2.4);if(x!==null)tafel(x,q,1.2,1.72,werb(floor(r()*4)))}
    const sf=max(0,(V.s||0)-[...(V.m||'')].filter(c=>c==='W').length+(V.wi?min(V.wi,2):0));for(let k=0;k<min(1,sf);k++){const x=nimm(.62,2);if(x!==null)tafel(x,q,1.5,1.06,plan)}
    if(V.name)for(const a of[.35,.75]){const x=nimm(a,3);if(x!==null){for(const s of[-1,1])box('metall',x+s*1.05,q,.9,.08,2.0,.08,BLAU,{});box('metall',x,q,2.25,.07,.62,2.4,[.9,.9,.87]);beid(x,q,2.27,2.32,.58,nm,.045)}}
    for(let k=0;k<(V.b||0)/2;k++){const x=nimm(k%2?.74:.28,3);if(x!==null){bank(x,mit?aus(q,-.02):aus(q,vor*.2),4)}}
    for(let k=0;k<(V.e||0);k++){const x=nimm((k+.5)/(V.e||1));if(x!==null)korb(x,q)}}
  // ---------- Rückseite der Seitenbahnsteige
  if(!mit){const q=aus(hinter,se*-.06);const von=V.stufen!==undefined?V.stufen:99;if(!V.hecke||art==='S'){for(let t=-hl+.2;t<hl-1.8;t+=5.6){const e=min(hl-.1,t+5.5);if(von<e+1&&von>t-1)continue;if(art==='S'&&abs(t+2)<14)continue;gelaender(t,q,.9,e,q,.9,V.wand==='beton'&&V.boden==='grau'&&!V.gel?[.30,.32,.34]:BLAU,V.gel?1:0)}}
    if(V.hecke)for(let t=-hl+1;t<hl;t+=2.0){const p=P(t,aus(hinter,se*.75),.05),h=1.35+r()*.5;b('hecke').box(p[0],p[1],p[2],.95,h+.7,2.1,H(t),[.75+r()*.2,.78+r()*.2,.72],{uv:.7})}
    if(V.stufen!==undefined){// Treppe durch die Böschung hinauf zur Straße
      const t=V.stufen,n=STUFEN,st0=.17;const oben=.9+n*st0;for(let i=0;i<n;i++)box('beton',t,aus(hinter,se*(1.5+i*.34)),-.2,.35,1.1+(i+1)*st0,2.0,[.70,.68,.63],{});for(const s of[-1.12,1.12]){for(let i=0;i<n;i++)box('beton',t+s,aus(hinter,se*(1.5+i*.34)),-.2,.35,1.35+(i+1)*st0,.24,[.62,.60,.55],{});rohr('metall',t+s,aus(hinter,se*1.4),2.1,t+s,aus(hinter,se*(1.4+n*.34)),oben+1.25,.026,BLAU,6);for(const k of[0,.5,1])rohr('metall',t+s,aus(hinter,se*(1.4+k*n*.34)),1.0+k*n*st0,t+s,aus(hinter,se*(1.4+k*n*.34)),2.1+k*(oben-.85),.022,BLAU,6)}box('beton',t,aus(hinter,se*.75),-.2,1.5,1.1,2.2,[.70,.68,.63],{});box('beton',t,aus(hinter,se*(1.5+n*.34+1.2)),-.2,2.4,1.1+n*st0,2.4,[.66,.64,.60],{})}}
  // Gitterzaun zwischen den Gleisen
  if(V.zaun&&d>0){const R=welt.R,G=R.gl[1],O=R.gl[-1],p=st.p[1],gr=C('#1f4a38');let vorher=null;for(let u=p.a-6;u<=p.e+6;u+=2.5){const o=G.at(u,{}),j=O.at(O.q(G.S(u)),{}),x=(o.x+j.x)/2,z=(o.z+j.z)/2,q=[x,o.y-.15,z];if(hypot(o.x-j.x,o.z-j.z)<2.9){vorher=null;continue}b('metall').rohr(q,[x,q[1]+1.25,z],.03,6,gr);if(vorher){for(const y of[.1,.35,.6,.85,1.2])b('metall').rohr([vorher[0],vorher[1]+y,vorher[2]],[x,q[1]+y,z],y>1?.018:.008,4,gr);for(let k=1;k<10;k++){const f=k/10,X=vorher[0]+(x-vorher[0])*f,Zz=vorher[2]+(z-vorher[2])*f;b('metall').rohr([X,q[1]+.08,Zz],[X,q[1]+1.2,Zz],.005,3,gr)}}vorher=q}}
}
