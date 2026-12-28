// Bahnübergänge mit Halbschranken: Elpke (Angabe des Auftraggebers) und Flensburger Straße (Sicherung angenommen).
// Lage der Gleise, der Straße und der Bahnsteige aus Stadtplan und Luftbild der Stadt Bielefeld (CC BY 4.0). Bauform, Ablauf und Zeiten sind angenommen:
// 3 s Gelb, danach Rot und Läutewerk, nach 7 s senken sich die Bäume in 6 s, nach 15 s bekommt die Bahn das Überwachungssignal.
import * as THREE from 'three';import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const {sin,cos,PI,abs,min,max,hypot,atan2,ceil}=Math;
// Name: halbe Fahrbahnbreite, halbe Breite mit Gehwegen
export const SCHRANKE={'Elpke':[3.25,5.0],'Flensburger Straße':[2.75,3.2]};
export const ZEIT={gelb:3,senken:7,dauer:6,frei:15,heben:5};
export function anKreuz(R){for(const k of R.kreuz){const b=k.bue&&SCHRANKE[k.name];if(!b)continue;k.schranke=1;[k.rb,k.rg]=b;k.l0=5.1/max(.55,abs(sin(k.hr-k.h)))}}
// Stellung der Bäume 0 offen bis 1 geschlossen und Lichtzeichen der Straße
export function stand(A){const t=A.t;if(A.quer==='aus')return{b:0,l:'aus',g:0};if(A.ph==='raeum')return{b:max(0,min(1,(t-ZEIT.senken)/ZEIT.dauer)),l:t<ZEIT.gelb?'gelb':'rot',g:t>=ZEIT.gelb?1:0};if(A.ph==='haupt')return{b:1,l:'rot',g:0};if(A.ph==='schluss')return{b:max(0,1-t/ZEIT.heben),l:t<ZEIT.heben-.4?'rot':'aus',g:0};return{b:0,l:'aus',g:0}}
const pkt=(K,h,l,q)=>[K.x+sin(h)*l+cos(h)*q,K.z-cos(h)*l+sin(h)*q];
// Fester Teil: Fahrbahn mit Platten zwischen den Schienen, Randlinien, Haltlinien
export function*bueBau(w,c,b,CH,DS){const R=w.R;for(const K of R.kreuz){if(!K.schranke||Math.floor(K.s/CH)!==c)continue;yield;
  const i=R.ix(K.s),yS=R.v(R.Y,K.s),tz=max(R.of[1][i],-R.of[-1][i])+1.1,ff=(x,z)=>{const g=R.nahG(x,z,true,1);return g?g.d:9};
  const Y=(x,z)=>{const g=R.nahG(x,z,true,2),y=g?g.G.y[g.u]:yS,d=g?g.d:9,t=max(0,min(1,(d-2.2)/6));return y+(R.boden(x,z)+.05-y)*t*t*(3-2*t)};
  // Zwei Hälften mit eigener Richtung, die Straße knickt am Gleis leicht
  for(const h of[K.hr,K.hl]){const G=(mat,l0,l1,q0,q1,dy,us,col)=>{const nl=max(1,ceil((l1-l0)/1)),nq=max(1,ceil((q1-q0)/1.7));for(let a=0;a<nl;a++)for(let e=0;e<nq;e++){const P=(l,q)=>{const p=pkt(K,h,l,q);return[p[0],Y(...p)+dy,p[1]]},la=l0+(l1-l0)*a/nl,lb=l0+(l1-l0)*(a+1)/nl,qa=q0+(q1-q0)*e/nq,qb=q0+(q1-q0)*(e+1)/nq;b(mat).quad(P(la,qa),P(la,qb),P(lb,qb),P(lb,qa),[qa/us,la/us],[qb/us,la/us],[qb/us,lb/us],[qa/us,lb/us],col)}};
    G('asphalt',-1.2,11.5,-K.rb,K.rb,-.012,5,[.92,.92,.93]);if(K.rg>K.rb+.5)for(const m of[1,-1])G('platten',-1.2,11.5,m>0?K.rb:-K.rg,m>0?K.rg:-K.rb,.004,2.6,[1,1,1]);
    // Rand- und Haltlinie, unterbrochene Mitte
    for(const m of[1,-1])G('weiss',.4,K.l0+1.2,m*(K.rb-.1)-.06,m*(K.rb-.1)+.06,.004,1,[1,1,1]);G('weiss',K.l0+1.7,K.l0+2.1,-K.rb+.2,-.12,.004,1,[1,1,1]);for(let l=K.l0+2.4;l<11;l+=3)G('weiss',l,min(11.4,l+1.6),-.06,.06,.004,1,[1,1,1])}
  // Gleiseindeckung: Betonplatten neben und zwischen den Schienen, quer zur Bahn gefugt
  for(const d of[1,-1]){const Gl=R.gl[d],u0=Gl.q(K.s),W=K.w+.4;for(let u=u0-W;u<u0+W-.01;u+=1.2)for(const[qa,qb]of[[-.43,.43],[.57,1.22],[-1.22,-.57]]){const p=(du,q)=>{const o=Gl.neben(u+du,q,.004,{});return[o.x,o.y,o.z]};const f=.62+.06*abs(sin(u*7.1+qa));b('beton').quad(p(.02,qa),p(.02,qb),p(1.18,qb),p(1.18,qa),[0,0],[.5,0],[.5,.6],[0,.6],[f,f,f*.98])}}}}
// ---------- Beweglicher Teil
const farb=(g,c)=>{const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set(c,i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));return g.index?g.toNonIndexed():g};
const box=(w,h,l,x,y,z,c)=>{const g=new THREE.BoxGeometry(w,h,l);g.translate(x,y,z);return farb(g,c)},zyl=(r,h,x,y,z,c,n=10)=>{const g=new THREE.CylinderGeometry(r,r,h,n);g.translate(x,y,z);return farb(g,c)},scheibe=(r,x,y,z,c)=>{const g=new THREE.CircleGeometry(r,20);g.translate(x,y,z);return farb(g,c)};
const GRAU=[.46,.48,.49],D=[.03,.032,.035],WS=[.86,.86,.84],RT=[.62,.03,.035],GB=[.70,.52,.05];
const kreuz=()=>{const o=[];for(const a of[.62,-.62]){for(const[l0,l1,c]of[[-.55,-.33,RT],[-.33,.33,WS],[.33,.55,RT]]){const g=new THREE.BoxGeometry(l1-l0,.13,.018);g.translate((l0+l1)/2,0,0);g.rotateZ(a);g.translate(0,2.72,a>0?.085:.105);o.push(farb(g,c))}}return o};
// Vor ort zeigt +z des Mastes zur ankommenden Straße
export class Schranke{
  constructor(R,K,mat){this.K=K;this.mat=mat;this.g=new THREE.Group();this.arme=[];this.rot=[];this.gelb=[];this.an={};const L=(c)=>new THREE.MeshBasicMaterial({color:c,toneMapped:false});this.mR=L('#ff2a1a');this.mG=L('#ffb400');const F=[],yB=(x,z)=>{const g=R.nahG(x,z,true,1);return max(R.boden(x,z)+.03,g&&g.d<4?g.G.y[g.u]-.15:-1e9)};
    for(const h of[K.hr,K.hl])for(const s of[-1,1]){/* s=-1: rechte Seite für ankommende Fahrzeuge */const q=s*(K.rb+.55),l=K.l0,[x,z]=pkt(K,h,l,q),y=yB(x,z),dreh=PI-h;/* Blick nach außen */
      const T=[zyl(.045,3.1,0,1.5,0,GRAU),...kreuz(),box(.30,.58,.16,0,2.02,.10,D),scheibe(.095,0,2.16,.187,[.10,.02,.02]),scheibe(.095,0,1.88,.187,[.12,.09,.02]),box(.13,.13,.13,0,3.12,0,[.30,.31,.32])];const m=mergeGeometries(T);m.rotateY(dreh);m.translate(x,y,z);F.push(m);
      for(const[dy,mm,li]of[[2.16,this.mR,this.rot],[1.88,this.mG,this.gelb]]){const f=new THREE.Mesh(new THREE.CircleGeometry(.088,20),mm);f.position.set(x+sin(dreh)*.19,y+dy,z+cos(dreh)*.19);f.rotation.y=dreh;f.visible=false;this.g.add(f);li.push(f);f.userData.p=[x+sin(h)*.2,y+dy,z-cos(h)*.2]}
      // Antrieb und Baum. Halbschranke: nur die rechte Fahrspur, dazu ein kurzer Baum über den Gehweg
      const baum=(qa,len,ri,klein)=>{const[ax,az]=pkt(K,h,l-.75,qa),ay=yB(ax,az),A=new THREE.Group();A.position.set(ax,ay,az);A.rotation.y=dreh;const S=[box(klein?.30:.42,klein?.85:1.05,klein?.34:.55,0,klein?.42:.52,0,[.62,.63,.62]),box(klein?.32:.44,.05,klein?.36:.57,0,klein?.86:1.06,0,[.30,.31,.32]),box(.5,.12,.6,0,.03,0,[.55,.55,.53])];const sm=new THREE.Mesh(mergeGeometries(S),mat);sm.castShadow=true;A.add(sm);
        const B=new THREE.Group();B.position.set(0,klein?.78:.92,klein?.24:.34);const o=[],n=max(2,Math.round(len/.55));for(let k=0;k<n;k++){const a=len*k/n,e=len*(k+1)/n;o.push(box(e-a,.105,.035,ri*(a+e)/2,0,0,k%2?WS:RT))}o.push(box(.5,.20,.07,-ri*.38,0,0,[.25,.26,.27]),box(.16,.22,.10,0,0,0,[.35,.36,.37]));if(!klein)for(let k=1;k<n*2;k++)o.push(box(.012,.44,.012,ri*len*k/(n*2),-.27,0,WS));if(!klein)o.push(box(len-.3,.02,.02,ri*len/2,-.49,0,WS));const bm=new THREE.Mesh(mergeGeometries(o),mat);bm.castShadow=true;B.add(bm);A.add(B);this.g.add(A);this.arme.push({B,ri})};
      // Im Mastkoordinatensystem zeigt +x nach links der Straßenachse, die Mitte liegt darum auf der Seite s
      if(s<0)baum(-(K.rb+.62),K.rb+.35,s,false);if(K.rg>K.rb+.5)baum(s*(K.rg+.35),K.rg-K.rb+.2,s,true)}
    // Schalthaus neben dem Übergang
    {const[x,z]=pkt(K,K.hl,K.l0+3.2,-(K.rg+2.6));if(!R.fahr||R.fahr(x,z)<-.3){const y=R.boden(x,z),g=mergeGeometries([box(1.7,2.15,1.2,0,1.05,0,[.44,.45,.43]),box(1.9,.12,1.4,0,2.18,0,[.36,.37,.37]),box(.75,1.7,.03,-.3,.98,.61,[.42,.45,.44]),box(.3,.18,.02,.5,1.6,.61,[.25,.26,.26])]);g.rotateY(PI-K.hl);g.translate(x,y,z);F.push(g)}}
    const m=new THREE.Mesh(mergeGeometries(F),mat);m.castShadow=true;this.g.add(m)}
  stell(A,t,nacht,pt){const s=stand(A);for(const a of this.arme){const b=max(0,s.b),f=b<1&&b>0?b+sin(t*5)*.004:b;a.B.rotation.z=a.ri*(1-f)*1.47}for(const f of this.rot)f.visible=s.l==='rot';for(const f of this.gelb)f.visible=s.l==='gelb';const on=s.l==='rot'?this.rot:s.l==='gelb'?this.gelb:null;if(on&&pt)for(const f of on){const p=f.userData.p;pt(...p,s.l==='rot'?1.4:1.2,s.l==='rot'?.10:.7,.04)}this.st=s}
}
