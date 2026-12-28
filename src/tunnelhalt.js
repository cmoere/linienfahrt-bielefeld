// Tunnelstationen der Nordäste: Beckhausstraße, Wittekindstraße, Nordpark, Siegfriedplatz, Rudolf-Oetker-Halle.
// Lage der Gleise aus dem Stadtplan, Farben und Bauteile nach Beschreibung und Fotos der Stationen nachgebaut. Raumhöhen, Säulenabstände, Stufenzahl im Bild und alle Maße sind geschätzt
import {clamp} from './route.js';import {W} from './geo.js';import {halle,treppe,rolltreppe,schildWand,kante,notruf,eimer,bank,plakat,uhr} from './bahnhof.js';
const {sin,cos,abs,max,min,floor,round,PI,hypot,ceil}=Math;const leucht=[1.9,1.86,1.72];
// saeule: Material, Farbe, Halbmesser. boden: Farbe des Belags. wand: Bauart der Wand hinter den Gleisen
export const TSTIL={
  'Wittekindstraße':{s:['hflies',[.50,.86,.88],.50],sockel:.05,kopf:[.36,.25,.19],boden:[.80,.62,.48],kante:[1.08,1.02,.92],wand:'putz',wf:[1.06,1.08,1.08],band:{bg:'#1f5fa8',fg:'#ffffff'},decke:[1.05,1.05,1.02],ton:[1,.98,.93],hoch:3.55},
  'Nordpark':{s:['hflies',[.26,.44,.80],.48],sockel:.35,kopf:[.62,.64,.66],boden:[1.12,1.13,1.15],kante:[1.25,1.02,.30],wand:'streifen',wf:[1,1,1],band:{bg:'#e9edf0',fg:'#1a2a3c'},decke:[.98,1.0,1.02],ton:[.98,1,1],hoch:3.6},
  'Siegfriedplatz':{s:['hflies',[1.02,.42,.20],.46],sockel:.05,kopf:[.80,.78,.73],boden:[1.22,1.19,1.12],kante:[1.2,1.16,1.05],wand:'beton',streif:[1.0,.40,.19],wf:[1.02,.98,.90],band:{bg:'#efe9dc',fg:'#6d2a12'},decke:[1.04,1.0,.94],ton:[1,.965,.90],hoch:3.7,stahl:1},
  'Rudolf-Oetker-Halle':{boden:[1.05,1.05,1.04],kante:[1.15,1.14,1.1],wand:'paneel',streif:[.16,.36,.70],wf:[.92,.92,.90],band:{bg:'#eceeef',fg:'#17324f'},decke:[.72,.73,.74],ton:[1,.98,.95],hoch:6.6},
  'Beckhausstraße':{boden:[1.06,1.05,1.02],kante:[1.15,1.12,1.05],wand:'kachel',streif:[.20,.42,.74],wf:[1.02,1.02,1.0],band:{bg:'#e8ecef',fg:'#17324f'},decke:[.95,.95,.94],ton:[1,.98,.94],hoch:3.4}};
const treppenhaus=(welt,b,H,G,L,u,rr,a,e,name,A)=>{const c=(a+e)/2,ho=4.3,l=round(ho/.165)*.29,us=u+rr*4.6,ue=us-rr*(l+6.5),lo=min(u,ue),hi=max(u,ue);
  const br=e-a,tr=br>4.0;treppe(H,us,-rr,a+.06,tr?c+.45:e-1.36,ho,'hterrazzo',{b});rolltreppe(H,b,us+rr*.2,-rr,e-.70,ho);if(br>5.4)rolltreppe(H,b,us+rr*.2,-rr,e-2.05,ho);
  const K=halle(b,G,{amb:.52,ton:L.ton,l:[[c,7.8,.9]]}),yd=x=>{const t=clamp((rr*(us-x))/l,0,1);return 4.2+min(3.1,max(0,t*ho-1.0))};
  for(const[q,s]of[[a,1],[e,-1]])K.band('hcreme',lo,hi,()=>[q,.9],x=>[q,yd(x)],[s,0],W,[3.2,3.2],1,5);K.band('hputz',lo,hi,x=>[a,yd(x)],x=>[e,yd(x)],[0,-1],[.95,.94,.9],[2.6,2.6],1,3);
  K.boden('hterrazzo',min(us-rr*l,ue),max(us-rr*l,ue),a,e,.9+ho);K.quer('hcreme',ue,a,e,.9+ho,max(.9+ho+2.76,yd(ue)),rr,W,3.2);K.quer('hcreme',us-rr*l,a,e,.9,.9+ho,rr,[.5,.48,.44],3.2);
  for(let x=us-rr*3;rr>0?x>ue+1:x<ue-1;x-=rr*2.2)K.box('hglatt',x,c,yd(x)-.05,.8,.04,.8,leucht,1);
  // Wegweiser zum Ausgang über der Treppe. Der Weg endet am Verteiler, die Oberfläche ist über diesen Stationen nicht gebaut
  const t=A.get('ausg'+name,384,64,(g,w,h)=>{g.fillStyle='#17324a';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='600 36px Barlow,sans-serif';g.textBaseline='middle';g.textAlign='center';g.fillText('Ausgang',w/2,h/2+3)}),o=G.at(u,{}),h=o.h+(rr>0?PI:0),p=H.P(u+rr*.06,c,3.35);welt.schildQ(b,p[0],p[1],p[2],h,2.7,.45,t,'uschild')};
export function tunnelhalt(welt,b,Bs,h0,zeit){const{R,atlas:A}=welt,{st}=Bs,S=TSTIL[st.name]||TSTIL.Beckhausstraße,G=R.gl[1],O=R.gl[-1],{u0,u1}=h0,um=(u0+u1)/2,mit=st.mitte;
  // Lage des Gegengleises quer zum Gleis 1, geglättet
  const nq=new Map();for(let u=u0-6;u<=u1+6;u+=3){const o=G.at(u,{}),j0=round(O.q(G.S(u)));let m=1e9,q=-9;for(let j=max(0,j0-26);j<=min(O.n-1,j0+26);j++){const dx=O.x[j]-o.x,dz=O.z[j]-o.z,l=abs(dx*sin(o.h)-dz*cos(o.h));if(l<m){m=l;q=dx*cos(o.h)+dz*sin(o.h)}}nq.set(round((u-u0)/3),q)}
  const nr=k=>nq.get(clamp(k,-2,floor((u1+6-u0)/3)-0))??nq.get(0),n1=k=>(nr(k-2)+nr(k-1)+nr(k)+nr(k+1)+nr(k+2))/5,nb=u=>{const f=(u-u0)/3,k=floor(f);return n1(k)+(n1(k+1)-n1(k))*(f-k)};
  const sg=1;// Gegengleis liegt links (negativ)
  const BS=5.4,wR=()=>mit?2.35:1.30+BS,wL=u=>nb(u)-(mit?2.35:1.30+BS);const eA=()=>mit?-1.30:1.30,eB=u=>mit?nb(u)+1.30:nb(u)-1.30;const mi=u=>nb(u)/2,hb=u=>mit?(-1.30-eB(u))/2:0;
  const Hd=S.hoch+.9,Hg=S.hoch>5?Hd:Hd+.55;const L={amb:.10,ton:S.ton,l:[],mod:null};const nm=nb(um);L.l=mit?[[-1.75,Hd-.35,.62],[nm+1.75,Hd-.35,.62],[mi(um),Hd-.15,hb(um)>4?1.05:.35]]:[[3.3,Hd-.4,.85],[nm-3.3,Hd-.4,.85],[mi(um),Hd+.2,.30]];const H=halle(b,G,L);
  H.boden('us',u0-.3,u1+.3,u=>wL(u)-.2,()=>wR()+.2,-.185,[.42,.42,.42],[2.6,2.6]);
  // Bahnsteige: Belag, helle Kante, Leitstreifen
  const plat=(ka,wa,m)=>{const r=kante(H,u0,u1,ka,m,'jp');const q=u=>ka(u)+m*r,lo=u=>min(q(u),wa(u)),hi=u=>max(q(u),wa(u));H.boden('hterrazzo',u0,u1,lo,hi,.9,S.boden,[2.4,2.4]);H.boden('hglatt',u0,u1,u=>min(ka(u)+m*.02,ka(u)+m*.20),u=>max(ka(u)+m*.02,ka(u)+m*.20),.905,S.kante,[1,1])};
  if(mit){const r=kante(H,u0,u1,eB,1,'jp');kante(H,u0,u1,eA,-1,'jp');H.boden('hterrazzo',u0,u1,u=>eB(u)+r,()=>-1.30-r,.9,S.boden,[2.4,2.4]);H.boden('hglatt',u0,u1,u=>eB(u)+.02,u=>eB(u)+.2,.905,S.kante,[1,1]);H.boden('hglatt',u0,u1,()=>-1.5,()=>-1.32,.905,S.kante,[1,1])}
  else{plat(eA,wR,1);plat(eB,wL,-1)}
  // Wände. Hinter dem Gleis (Mittelbahnsteig) ab Schotter, hinter dem Bahnsteig ab Belag
  const y0=mit?.55:.9;for(const[wa,s]of[[wR,-1],[wL,1]]){const band=(m,a,e,f,uv=[2.6,2.6],t=2,v=.02)=>H.wand(m,u0,u1,u=>wa(u)+s*v,a,e,s,f,uv,t);
    if(mit){H.wand('ub',u0,u1,wa,-.2,.55,s,[.42,.40,.38],[4,4],1);H.boden('us',u0,u1,u=>min(wa(u),wa(u)+s*.55),u=>max(wa(u),wa(u)+s*.55),-.165,[.42,.42,.42],[2.6,2.6])}
    if(S.wand==='kachel'){H.wand('hcreme',u0,u1,wa,y0,Hg,s,S.wf,[3.2,3.2],5);band('hflies',2.62,2.86,S.streif,[1.2,1.2],1);band('hdunkel',y0,y0+.18,W,[4.8,4.8],1)}
    else if(S.wand==='beton'){H.wand('hputz',u0,u1,wa,y0,Hg,s,S.wf,[3.4,3.4],5);for(const[a,e]of[[1.15,1.45],[3.05,3.35]])band('hflies',a,e,S.streif,[1.2,1.2],1,.03)}
    else if(S.wand==='streifen'){H.wand('hputz',u0,u1,wa,y0,Hg,s,[.17,.20,.28],[3.4,3.4],4);for(const[a,e,f]of[[.95,1.45,[1.15,1.17,1.2]],[1.50,2.0,[.70,.73,.77]],[2.05,2.95,[1.15,1.17,1.2]]])band('hblech',a,e,f,[3.2,6],1,.04);band('hglatt',2.98,3.02,[.2,.35,.62],[1,1],1,.05)}
    else if(S.wand==='paneel'){H.wand('hputz',u0,u1,wa,y0,Hg,s,S.wf,[4.2,4.2],8);/* senkrechte blaue Paneele vor rohem Beton */for(let u=u0+2.4;u<u1-1.6;u+=2.9){const k=round((u-u0-2.4)/2.9);if(k%4===3)continue;H.box('hglatt',u,wa(u)+s*.09,1.05+(k%3)*.35,.07,3.5+(k%2)*.9,1.15,k%5===2?[.42,.62,.86]:S.streif)}}
    else{H.wand('hputz',u0,u1,wa,y0,Hg,s,S.wf,[2.6,2.6],5);band('hglatt',2.02,2.68,[.12,.33,.60],[1,1],1)}
    if(S.wand==='paneel'){for(let k=3;u0+2.4+k*2.9<u1-2;k+=4)schildWand(H,u0+2.4+k*2.9,wa(u0+2.4+k*2.9),s,st.name,A,welt,b,{art:'t',bg:S.band.bg,fg:S.band.fg});continue}
    let k=0;for(let u=u0+5.5;u<u1-3;u+=7.6,k++){if(k%2===0)schildWand(H,u,wa(u),s,st.name,A,welt,b,{art:'t',bg:S.band.bg,fg:S.band.fg});else plakat(H,u,wa(u),s,2.5,1.6,A,welt,b,k+(s>0?3:0))}}
  // Decke: über den Gleisen ein flaches Gewölbe, dazwischen Paneele
  const NG=10,gew=(qa,qe,ya,ye,st_)=>{const p=(u,t)=>[qa(u)+(qe(u)-qa(u))*t,ya+(ye-ya)*t+st_*sin(t*PI)];for(let i=0;i<NG;i++){const a=i/NG,e=(i+1)/NG,A0=p(um,a),B0=p(um,e),l=hypot(B0[0]-A0[0],B0[1]-A0[1]);let n=[(B0[1]-A0[1])/l,-(B0[0]-A0[0])/l];if(n[1]>0)n=n.map(v=>-v);H.band('hputz',u0,u1,u=>p(u,a),u=>p(u,e),n,S.decke,[2.6,2.6],2,1)}};
  const zR=!S.s?null:hb(um)>4.15?[u=>mi(u)+hb(u)-2.35,u=>mi(u)-hb(u)+2.35]:[mi];
  if(mit&&S.hoch<5){const q=u=>zR.length>1?hb(u)-2.35:min(1.25,hb(u)-1.6);gew(u=>mi(u)+q(u),()=>wR(),Hd,Hd-.25,.62);gew(u=>mi(u)-q(u),u=>wL(u),Hd,Hd-.25,.62);H.decke('hdecke',u0,u1,u=>mi(u)-q(u),u=>mi(u)+q(u),Hd,[1.15,1.15,1.14],[3,3],4)}
  else if(mit){H.decke('hputz',u0,u1,wL,()=>wR(),Hd,S.decke,[4.2,4.2],8);for(let u=u0+3;u<u1-1;u+=5.8){H.box('hputz',u,(wL(u)+wR())/2,Hd-.62,wR()-wL(u)-.05,.62,.5,[.80,.80,.79])}for(let u=u0+5.9;u<u1-2;u+=2.9)for(const q of[mi(u)-hb(u)*.45,mi(u)+hb(u)*.45]){H.rohr('hglatt',[u,q,Hd-.05],[u,q,4.55],.012,5,[.2,.2,.2]);H.saeule('hglatt',u,q,4.28,4.56,.20,14,[.16,.17,.18]);H.box('hglatt',u,q,4.262,.30,.016,.30,leucht,1)}}
  else H.decke('hdecke',u0,u1,wL,()=>wR(),Hd,[1.0,1.0,1.0],[4,4],8);
  // Leuchtband über der Bahnsteigkante
  for(const[ka,m]of mit?[[eA,-1],[eB,1]]:[[eA,1],[eB,-1]]){const y=S.hoch>5?4.35:Hd-.30;H.band('hglatt',u0,u1,u=>[ka(u)+m*.16,y],u=>[ka(u)+m*.16,y+.17],[-m,0],[.80,.81,.82],[1,1],1);H.band('hglatt',u0,u1,u=>[ka(u)+m*.52,y],u=>[ka(u)+m*.52,y+.17],[m,0],[.80,.81,.82],[1,1],1);H.decke('hglatt',u0,u1,u=>min(ka(u)+m*.16,ka(u)+m*.52),u=>max(ka(u)+m*.16,ka(u)+m*.52),y,[.7,.7,.7],[1,1],1);for(let u=u0+1;u<u1-1;u+=1.72)H.box('hglatt',u,ka(u)+m*.34,y-.035,.17,.035,1.52,leucht,1);if(S.hoch>5||!mit)for(let u=u0+3;u<u1;u+=6)H.rohr('hglatt',[u,ka(u)+m*.34,y+.17],[u,ka(u)+m*.34,Hd],.018,5,[.3,.3,.3])}
  // Säulen mit Fliesen, dunkler Fuge unten und Kopfring
  if(S.s&&mit)for(let u=um-floor((u1-u0-20)/2/5.6)*5.6;u<=u1-9;u+=5.6)for(const q of zR){if(u<u0+9)continue;const[m,f,r]=S.s,z=q(u);if(S.sockel>.1)H.saeule('hgranit',u,z,.9,.9+S.sockel,r+.03,28,[.85,.86,.88]);H.saeule('hglatt',u,z,.9+(S.sockel>.1?S.sockel:0),.9+S.sockel+.03,r-.02,24,[.12,.12,.12]);H.saeule(m,u,z,.93+S.sockel,Hd-.26,r,32,f,1.2);H.saeule('hglatt',u,z,Hd-.26,Hd-.02,r+.035,28,S.kopf)}
  // Querwände mit Tunnelmund, Treppen an den Enden
  for(const[u,rr]of[[u0,1],[u1,-1]]){const F=[.80,.79,.75];const loch=[];for(const d of[1,-1]){const GG=d>0?G:O,i=d>0?clamp(round(u-rr*3),0,G.n-1):clamp(round(O.q(G.S(u-rr*3))),0,O.n-1),c=d>0?0:nb(u);const l=d>0?welt.wl[1][i]:welt.wr[-1][i],r=d>0?welt.wr[1][i]:welt.wl[-1][i];loch.push([c-min(l,2.6)+.03,c+min(r,2.6)-.03])}loch.sort((a,e)=>a[0]-e[0]);
    const top=Hg+.75;H.quer('hputz',u,wL(u),loch[0][0],-.2,top,rr,F,2.6);H.quer('hputz',u,loch[1][1],wR(),-.2,top,rr,F,2.6);for(const l of loch)H.quer('hputz',u,l[0],l[1],4.98,top,rr,F.map(v=>v*.75),2.6);
    if(mit){const br=min(6.0,2*hb(u)-1.5),c=mi(u),a=c-br/2,e=c+br/2;H.quer('hputz',u,loch[0][1],a,-.2,top,rr,F,2.6);H.quer('hputz',u,e,loch[1][0],-.2,top,rr,F,2.6);H.quer('hputz',u,a,e,4.18,top,rr,F,2.6);treppenhaus(welt,b,H,G,L,u,rr,a,e,st.name,A)}
    else H.quer('hputz',u,loch[0][1],loch[1][0],-.2,top,rr,F,2.6)}
  if(!mit){// Seitenbahnsteige: blaue Stahl-Glas-Einfassung der Treppen in Bahnsteigmitte
    for(const s of[1,-1]){const wa=s>0?wR:wL,ho=Hd-1.0,l=ho/.165*.29,q0=u=>s>0?wR()-2.55:wL(u)+.12,q1=u=>s>0?wR()-.12:wL(u)+2.55;const T=halle(b,G,{amb:.42,ton:S.ton,l:[[wa(um)-s*1.3,Hd+.6,.7]]});for(const r of[1,-1]){const a=um-r*(l+1.2);treppe(T,a,r,q0(um),q1(um),ho,'hterrazzo',{b,ohne:s})}
      for(let u=um-l-1.2;u<=um+l+1.21;u+=(2*l+2.4)/8){H.rohr('hglatt',[u,wa(u)-s*2.62,.9],[u,wa(u)-s*2.62,Hd],.05,8,[.10,.28,.56])}for(const y of[1.95,2.9])for(let u=um-l-1.2;u<um+l+1.1;u+=(2*l+2.4)/8)H.rohr('hglatt',[u,wa(u)-s*2.62,y],[u+(2*l+2.4)/8,wa(u)-s*2.62,y],.03,6,[.10,.28,.56])}}
  // Ausstattung
  const ab=mit?[[u=>mi(u),0]]:[[()=>wR()-.95,1],[u=>wL(u)+.95,-1]];const bf=S.stahl?[.74,.76,.78]:st.name==='Rudolf-Oetker-Halle'?[.16,.30,.52]:[.42,.44,.46];
  for(const[q,s]of ab){for(const t of mit?[-22,-10.5,10.5,22]:[-32,-24,24,32]){const u=um+t+1.3;if(u<u0+10&&mit||u>u1-10&&mit)continue;if(mit){bank(H,u,q(u)+.42,2.5,bf);bank(H,u,q(u)-.42,2.5,bf);H.box('hglatt',u,q(u),1.35,.05,.55,2.4,bf)}else bank(H,u,q(u),2.5,bf)}
    for(const t of mit?[-16.3,16.3]:[-28,28])notruf(H,um+t+1.3,q(um+t),A,welt,b);for(const t of mit?[-6,6]:[-20,20])eimer(H,um+t+1.3,q(um+t));{const u=um+(mit?0:-16);uhr(H,u,mit?mi(u):q(u)-s*1.2,min(3.5,Hd-.75),A,welt,b,zeit);H.rohr('hglatt',[u,mit?mi(u):q(u)-s*1.2,min(3.5,Hd-.75)+.4],[u,mit?mi(u):q(u)-s*1.2,Hd],.02,6,[.2,.2,.2])}}
  return{H,hh:Hg}}
// Begehbarer Boden der neuen Stationen
export function haltFlaechen(welt,flaeche,feld,zu){const R=welt.R,G=R.gl[1];for(const h of welt.hallen()){if(!h.st.neu)continue;for(const d of h.st.mitte?[1]:[1,-1]){const g=R.gl[d],r=h.r[d];if(!r)continue;const n=8;for(let i=0;i<n;i++){const u=r[0]+(r[1]-r[0])*i/n,w=r[0]+(r[1]-r[0])*(i+1)/n,A=g.at(u,{}),B=g.at(w,{});let q0=1.3,q1=6.7;if(h.st.mitte){const v=welt.nb[1][clamp(round((u+w)/2),0,G.n-1)]??-12;q0=v+1.3;q1=-1.3}flaeche(feld(A.x,A.z,zu([A.x,A.z],[B.x,B.z]),hypot(B.x-A.x,B.z-A.z)+.05,q0,q1),A.y+.9,B.y+.9)}}}}
