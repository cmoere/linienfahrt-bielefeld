import * as THREE from 'three';
import {GB,C,W} from './geo.js';
import {cv,tex,matrix} from './textures.js';
const S=o=>new THREE.MeshStandardMaterial({vertexColors:true,side:2,...o});
let FM=null;
export function fahrzeugMaterial(){if(FM)return FM;const st=(()=>{const[c,g]=cv(128,128);g.fillStyle='#1d3e6e';g.fillRect(0,0,128,128);for(let i=0;i<60;i++){g.fillStyle=['#2f68a8','#143053','#d9822b','#3f7dbd'][i%4];g.globalAlpha=.7;g.fillRect((i*37)%128,(i*53)%128,12,5)}return tex(c)})();
  FM={lack:new THREE.MeshPhysicalMaterial({vertexColors:true,side:2,roughness:.34,metalness:0,clearcoat:.7,clearcoatRoughness:.12}),dunkel:S({roughness:.6}),innen:S({roughness:.75}),glas:new THREE.MeshStandardMaterial({color:'#5b6b72',roughness:.04,metalness:.3,transparent:true,opacity:.24,depthWrite:false,side:2}),scheibe:new THREE.MeshStandardMaterial({color:'#aebfc4',roughness:.03,metalness:.1,transparent:true,opacity:.07,depthWrite:false,side:2}),dglas:S({color:'#1a2126',roughness:.08,metalness:.55}),sitz:S({map:st,roughness:.95}),stange:S({color:'#f0b41c',roughness:.35,metalness:.25}),metall:S({roughness:.35,metalness:.7}),gummi:S({color:'#17181a',roughness:.9}),decke:new THREE.MeshStandardMaterial({color:'#fff',emissive:'#fff6e4',emissiveIntensity:.2}),haut:S({roughness:.8})};return FM}
const LW=C('#f3f4f2'),LB=C('#1c4f97'),LG=C('#3c4248'),IN=C('#c9ccca'),DK=C('#202327');
function mesh(b,m,sh=true){const o=new THREE.Mesh(b.geo(),m);o.castShadow=sh;o.receiveShadow=true;return o}
export class Fzg{
  // art: 'bahn' | 'bus' ; detail: Innenraum und bewegliche Teile
  constructor(art,opt={}){this.art=art;this.o=opt;this.g=new THREE.Group();this.teile=[];this.tueren=[];this.raeder=[];this.vr=[];const M=fahrzeugMaterial();this.M=M;const d=opt.detail!==false;this.detail=d;
    this.anz=opt.anz||[];this.mk('vorn',640,72);this.mk('seite',320,56);this.mk('innen',512,56);
    this.bl=new THREE.MeshBasicMaterial({color:'#5a3305'});this.br=new THREE.MeshBasicMaterial({color:'#5a3305'});this.sw=new THREE.MeshBasicMaterial({color:'#fff'});this.rl=new THREE.MeshBasicMaterial({color:'#5a0c0c'});this.bw=new THREE.MeshBasicMaterial({color:'#3c0a0a'});
    if(art==='bahn'&&opt.zug){this.B=2.3;this.m8=1;let o=.35;const Z=opt.zug;Z.forEach((w,u)=>{this.wagen=u;if(w==='M8D'){
        // drei Wagenkästen auf vier Drehgestellen, die mittleren unter den Gelenken
        this.sek({z0:o,len:10,kopf:'cab',drehs:[2.35,10.2],gest:[2.35,10.2],wag:'M8D'});this.sek({z0:o+10.4,len:5.39,kopf:null,drehs:[-.2,5.59],gest:[5.59],wag:'M8D',mitte:1});this.sek({z0:o+16.19,len:10,kopf:'heck',drehs:[-.2,7.65],gest:[7.65],wag:'M8D'});o+=26.89}
      else if(w==='M8Dr'){ // gedreht: Heck voraus gekuppelt, Führerstand am Zugende
        const e=o+26.19;this.sek({z0:e-26.19,len:10,kopf:'heck',drehs:[-.2,7.65],gest:[7.65],wag:'M8D',rev:1});this.sek({z0:e-15.79,len:5.39,kopf:null,drehs:[-.2,5.59],gest:[5.59],wag:'M8D',mitte:1,rev:1});this.sek({z0:e-10,len:10,kopf:'cab',drehs:[2.35,10.2],gest:[2.35,10.2],wag:'M8D',rev:1});o+=26.89}
      else{this.sek({z0:o,len:13.54,kopf:'mb',drehs:[2.7,10.84],gest:[2.7,10.84],wag:'MB4'});o+=14.24}});this.L=o-.35;this.kupplungen()}
    else if(art==='bahn'){const n=opt.einheiten||1;this.L=34*n+(n>1?.6:0);this.B=2.65;for(let u=0;u<n;u++){const o=u*34.6;this.sek({z0:o,len:12.9,kopf:u===0?'cab':'cab',spiegel:0,drehs:[2.4,9.9]});this.sek({z0:o+13.3,len:7.4,kopf:null,drehs:[1.2,6.2]});this.sek({z0:o+21.1,len:12.9,kopf:'heck',drehs:[3,10.5]})}}
    else{this.B=2.55;if(opt.gelenk){this.L=18;this.sek({z0:0,len:10.4,kopf:'cab',drehs:[2.75,8.6]});this.sek({z0:11,len:7,kopf:'heck',drehs:[-1.2,3.9]})}else{this.L=12;this.sek({z0:0,len:12,kopf:'cab+heck',drehs:[2.7,8.7]})}}
  }
  mk(n,w,h){const[c,g]=cv(w,h);const t=tex(c,{rep:false});this[n+'C']=g;this[n+'T']=t;this[n+'M']=new THREE.MeshBasicMaterial({map:t})}
  text(line,ziel,naechst,farbe){const ww=(g,w,h,q,t)=>{matrix(g,0,0,w,h,q);t.needsUpdate=true};
    const g=this.vornC;g.fillStyle='#0b0b0a';g.fillRect(0,0,640,72);matrix(g,4,2,136,68,line,{dot:4,an:'#ffc04d'});matrix(g,146,2,490,68,ziel,{dot:4,an:'#ffc04d',align:'left',px:17});this.vornT.needsUpdate=true;
    const s=this.seiteC;s.fillStyle='#0b0b0a';s.fillRect(0,0,320,56);matrix(s,2,2,72,52,line,{dot:4,an:'#ffc04d'});matrix(s,78,2,240,52,ziel,{dot:3,an:'#ffc04d',align:'left',px:16});this.seiteT.needsUpdate=true;this.innen(naechst)}
  innen(t){if(this._i===t)return;this._i=t;matrix(this.innenC,0,0,512,56,t,{dot:4,an:'#ff9a2e',px:14});this.innenT.needsUpdate=true}
  sek(q){const M=this.M,bahn=this.art==='bahn',d=this.detail,g=new THREE.Group();this.g.add(g);const hw=this.B/2,L=q.len;const B={};const b=k=>B[k]||(B[k]=new GB());
    const m8=this.m8,mb=q.kopf==='mb';const Y=m8?{b:.30,k:.92,s:1.66,h:2.74,r:2.98,t:3.26,f:.9}:bahn?{b:.32,k:.95,s:1.62,h:2.92,r:3.18,t:3.5,f:.93}:{b:.3,k:.62,s:1.18,h:2.62,r:2.86,t:3.08,f:.36};
    const Z=z=>z; // lokale z: 0 = vorne, +L = hinten (vorwärts ist -z)
    const cab=q.kopf&&q.kopf.includes('cab'),heck=q.kopf&&q.kopf.includes('heck');const nose=m8?.8:bahn?1.25:.35,tail=heck?(m8?.8:bahn?1.25:.25):0;
    const prof=(w)=>[[w-.05,Y.b],[w,Y.k],[w,Y.s],[w-.03,Y.h],[w-.10,Y.r],[w-.34,Y.t-.06],[0,Y.t]];
    const cols=[LB,LB,null,LW,LW,LG];const im=['lack','lack',null,'lack','lack','lack'];
    const strip=(z0,w0,z1,w1,k,mk,col,inn=0)=>{const p0=prof(w0-inn),p1=prof(w1-inn);for(const s of[1,-1]){const a=[s*p0[k][0],p0[k][1],z0],e=[s*p1[k][0],p1[k][1],z1],f=[s*p1[k+1][0],p1[k+1][1],z1],h=[s*p0[k+1][0],p0[k+1][1],z0];const u=[[z0,0],[z1,0],[z1,1],[z0,1]];const vorw=(s>0)!==(inn>0);if(vorw)b(mk).quad(e,a,h,f,u[1],u[0],u[3],u[2],col);else b(mk).quad(a,e,f,h,...u,col)}};
    // Türen und Fenster festlegen
    const tb=bahn?1.4:1.3;let T=[];const sb=.8,bt=t=>mb&&Math.abs(t-L/2)>1?sb:tb;if(m8)T=mb?[1.6,6.77,11.94]:q.kopf==='cab'?[3.75,8.2]:heck?[1.8,6.25]:[];else if(bahn)T=q.kopf==='cab'?[4.6,8.9]:heck?[L-8.9,L-4.6]:[L/2];else T=cab&&heck?[1.15,5.9,9.9-.55]:cab?[1.15,5.6]:[2.05,5.3];
    if(!bahn&&cab&&!heck)T=[1.15,6.1];
    const zs=cab?nose:0,ze=L-tail;const tuer=(z)=>T.find(t=>Math.abs(z-t)<bt(t)/2+.001);
    const br=[zs,ze];for(const t of T)br.push(t-bt(t)/2,t+bt(t)/2);const cuts=[...new Set(br.filter(z=>z>=zs-.001&&z<=ze+.001))].sort((a,b)=>a-b);
    const fw=(z)=>{return hw};
    for(let i=0;i<cuts.length-1;i++){const a=cuts[i],e=cuts[i+1],m=(a+e)/2,isT=!!tuer(m)&&e-a<bt(tuer(m))+.1;
      for(const s of[0]){}
      const wall=(side,z0,z1,part)=>{// eine Seite
        const p=prof(hw);const F=(k,mk,col,y0=p[k][1],y1=p[k+1][1],zz0=z0,zz1=z1,x0=p[k][0],x1=p[k+1][0])=>{const A=[side*x0,y0,zz0],E=[side*x0,y0,zz1],G=[side*x1,y1,zz1],H=[side*x1,y1,zz0];const u=[[0,0],[1,0],[1,1],[0,1]];side>0?b(mk).quad(E,A,H,G,...u,col):b(mk).quad(A,E,G,H,...u,col);if(d&&mk!=='glas'&&k>=(bahn?1:0)&&k<4){const n=.06;const A2=[side*(x0-n),y0,zz0],E2=[side*(x0-n),y0,zz1],G2=[side*(x1-n),y1,zz1],H2=[side*(x1-n),y1,zz0];side>0?b('innen').quad(A2,E2,G2,H2,...u,k===2?DK:IN):b('innen').quad(E2,A2,H2,G2,...u,k===2?DK:IN)}};
        F(3,'lack',LW);F(4,'lack',LW);
        if(part==='t'){F(0,'lack',LB,Y.b,Math.min(Y.f-.03,Y.k));if(bahn)F(1,'lack',LB,Y.k,Y.f-.03+.0);return}
        F(0,'lack',LB);const mid=bahn?1.22:.9;F(1,'lack',LB,Y.k,mid);F(1,'lack',LW,mid,Y.s);
        const n=Math.max(1,Math.round((z1-z0)/1.75)),w=(z1-z0)/n;for(let k=0;k<n;k++){const c0=z0+k*w+.07,c1=z0+(k+1)*w-.07;F(2,'dunkel',DK,Y.s,Y.h,z0+k*w,c0);F(2,'dunkel',DK,Y.s,Y.h,c1,z0+(k+1)*w);if(c1-c0<.45)F(2,'dunkel',DK,Y.s,Y.h,c0,c1);else F(2,d?'glas':'dglas',W,Y.s,Y.h,c0,c1)}};
      wall(1,a,e,isT?'t':'w');if(bahn)wall(-1,a,e,isT?'t':'w');else if(i===0)wall(-1,zs,ze,'w');strip(a,hw,e,hw,5,'lack',LG);
      if(isT){const t=tuer(m);for(const side of bahn?[1,-1]:[1]){if(d)this.tuer(g,side,t,bt(t),Y,hw,q.rev,bt(t)<1);else{const x=side*(hw+.005);const u=[[0,0],[1,0],[1,1],[0,1]];const A=[x,Y.f,a],E=[x,Y.f,e],G=[x,Y.h,e],H=[x,Y.h,a];side>0?b('dglas').quad(E,A,H,G,...u,W):b('dglas').quad(A,E,G,H,...u,W)}}}}
    // Kopf und Heck
    const nase=(z0,dir,hinten)=>{ // z0 = äußerste Kante, dir=+1 nach hinten in den Wagen
      const n=hinten?tail:nose,wf=m8?hw-.27:bahn?hw-.42:hw-.10,zi=z0+dir*n;const P=(k,w)=>prof(w)[k];const rake=[0.10,0,.10,.42,.52,.62,.7].map((v,k)=>m8?[.12,0,0,.20,.26,.30,.36][k]:v*(bahn?1:.35));const ring=k=>z0+dir*rake[k];const u=[[0,0],[1,0],[1,1],[0,1]];
      const Q=(m,a,e,f,h,c)=>{dir>0?b(m).quad(a,e,f,h,...u,c):b(m).quad(e,a,h,f,...u,c)};
      for(let k=0;k<6;k++){const w0=P(k,wf),w1=P(k+1,wf),g0=P(k,hw),g1=P(k+1,hw);const kk=k<2?LB:k===5?LG:LW;
        for(const s of[1,-1]){const a=[s*w0[0],w0[1],ring(k)],e=[s*g0[0],g0[1],zi],f=[s*g1[0],g1[1],zi],h=[s*w1[0],w1[1],ring(k+1)];const mk=k===2?(d?'glas':'dglas'):'lack';s>0?Q(mk,e,a,h,f,kk):Q(mk,a,e,f,h,kk);if(k===2){ // Eckholm
              const A=[s*w0[0],w0[1],ring(k)],H=[s*w1[0],w1[1],ring(k+1)];const w=.09;const A2=[s*(w0[0]-.03),w0[1],ring(k)+dir*.02],q=dir*.12;b('dunkel').quad([s*w0[0]+.01*s,w0[1],ring(k)+q],[s*w0[0]-.07*s,w0[1],ring(k)-.0],[s*w1[0]-.07*s,w1[1],ring(k+1)],[s*w1[0]+.01*s,w1[1],ring(k+1)+q],...u,DK);b('dunkel').quad([s*w0[0]-.07*s,w0[1],ring(k)],[s*w0[0]+.01*s,w0[1],ring(k)+q],[s*w1[0]+.01*s,w1[1],ring(k+1)+q],[s*w1[0]-.07*s,w1[1],ring(k+1)],...u,DK)}}
        // Stirnfläche
        const a=[w0[0],w0[1],ring(k)],e=[-w0[0],w0[1],ring(k)],f=[-w1[0],w1[1],ring(k+1)],h=[w1[0],w1[1],ring(k+1)];const mk=k===2?(d&&!hinten?'scheibe':'dglas'):'lack';const cc=k===3?DK:kk;dir>0?b(k===3?'dunkel':mk).quad(a,e,f,h,...u,cc):b(k===3?'dunkel':mk).quad(e,a,h,f,...u,cc)}
      // Stoßfänger, Leuchten
      b('gummi').box(0,Y.b-.02,z0+dir*.07,wf*2-.1,.22,.2,0,W);
      const lm=(m,x,y,w,h)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,.05),m);o.position.set(x,y,z0+dir*.0);g.add(o);return o};const ly=bahn?1.12:.72;
      if(!hinten&&q.rev){for(const s of[1,-1]){lm(this.rl,s*(wf-.26),ly,.3,.13);lm(s>0?this.bl:this.br,s*(wf-.05),ly-.17,.14,.09);lm(this.bw,s*(wf-.26),ly+.17,.2,.09)}}else if(!hinten){for(const s of[1,-1]){lm(this.sw,s*(wf-.26),ly,.34,.13);lm(s>0?this.br:this.bl,s*(wf-.05),ly-.17,.14,.09)}}else if(m8){/* gekuppeltes Heck: keine Leuchten an */const dl=M.dunkel;for(const s of[1,-1])lm(dl,s*(wf-.3),ly,.3,.13)}else{for(const s of[1,-1]){lm(this.rl,s*(wf-.2),ly,.2,.12);lm(this.bw,s*(wf-.42),ly,.2,.12);lm(s>0?this.br:this.bl,s*(wf-.2),ly+.16,.2,.1)}}
      // Zielanzeige
      const dz=new THREE.Mesh(new THREE.PlaneGeometry(hinten?1.0:1.9,hinten?.22:.24),hinten?this.seiteM:this.vornM);const yy=(Y.h+Y.r)/2+(bahn?-.02:.0);dz.position.set(0,bahn?Y.h+.13:Y.h+.12,ring(3)-dir*.012+dir*(rake[4]-rake[3])*.5);dz.rotation.y=dir>0?Math.PI:0;dz.scale.setScalar(bahn?1:1.0);if(!(m8&&hinten)&&!q.rev)g.add(dz)};
    if(mb){for(const[z,dir]of[[0,1],[L,-1]]){const P=prof(hw),u=[[0,0],[1,0],[1,1],[0,1]];for(let k=0;k<6;k++){const a=[P[k][0],P[k][1],z],e=[-P[k][0],P[k][1],z],f=[-P[k+1][0],P[k+1][1],z],h=[P[k+1][0],P[k+1][1],z],m=k===2?(d?'glas':'dglas'):'lack',c=k<2?LB:LW;dir>0?b(m).quad(a,e,f,h,...u,c):b(m).quad(e,a,h,f,...u,c)}for(const s of[1,-1])b('dunkel').box(s*(hw-.12),Y.s,z,.2,Y.h-Y.s,.05,0,DK)}}
    if(m8&&cab){for(const z of[-.18])b('gummi').box(0,.42,z,.22,.2,.5,0,W)}
    if(cab)nase(0,1,false);if(heck)nase(L,-1,true);
    // Boden, Decke, Unterbau
    const zf0=cab?.25:-.0,zf1=heck?L-.2:L;b('dunkel').box(0,Y.f-.06,(zf0+zf1)/2,this.B-.1,.06,zf1-zf0,0,C('#4a4e52'),{boden:1});b('dunkel').box(0,Y.b+.08,(zf0+zf1)/2,this.B-.35,Y.f-.2-Y.b,zf1-zf0-1,0,DK,{boden:1});
    if(d){b('innen').quad([-hw+.1,Y.r-.02,zf1-.1],[-hw+.1,Y.r-.02,zf0+(cab?.6:0)],[hw-.1,Y.r-.02,zf0+(cab?.6:0)],[hw-.1,Y.r-.02,zf1-.1],[0,0],[1,0],[1,1],[0,1],C('#dfe1de'));
      const ld=new GB();for(const s of[1,-1])ld.box(s*.62,Y.r-.06,(zs+ze)/2+(cab?.9:0),.16,.035,ze-zs-(cab?2.6:.6),0,W,{boden:1});g.add(mesh(ld,M.decke,false))}
    // Dachaufbauten
    if(bahn){b('lack').box(0,Y.t-.08,L*.35,1.7,.34,2.6,0,C('#c6cacc'));b('lack').box(0,Y.t-.08,L*.72,1.7,.3,2.2,0,C('#c6cacc'));if(q.kopf==='cab'){this.pan(g,L*.55,Y.t)}}
    else{b('lack').box(0,Y.t-.06,L*.6,1.8,.3,Math.min(4,L*.4),0,C('#dfe2e2'));b('lack').box(0,Y.t-.06,L*.28,1.6,.2,1.8,0,C('#dfe2e2'))}
    // Sitze, Stangen
    const plaetze=[];if(d){const sit=(x,z,rueck)=>{const y=Y.f;b('sitz').box(x,y+.42,z,.44,.09,.44,0,W,{uv:2,boden:1});const r=rueck?-1:1;b('sitz').box(x,y+.46,z+r*.23,.44,.72,.07,0,W,{uv:2});b('metall').box(x,y,z,.08,.42,.3,0,[.4,.42,.44]);plaetze.push([x,y+.5,z,rueck?Math.PI:0])};
      const st=cab?(bahn?3.0:2.4):.75,en=ze-(heck?.75:.6);for(let z=st;z<en;z+=.82){const nt=T.some(t=>Math.abs(z-t)<bt(t)/2+.42);if(mb)continue;for(const s of[1,-1]){if(nt&&(bahn||s>0))continue;if(!bahn&&s<0&&T.slice(1).some(t=>Math.abs(z-t)<1.0))continue;const k=Math.floor((z-st)/.82);sit(s*(hw-.33),z,k%4>1);if(!(cab&&z<st+.3&&!bahn)&&!(m8&&s<0))sit(s*(hw-.80),z,k%4>1)}}
      if(mb){ // MB4: 22 feste Sitze längs zur Fahrtrichtung, 4 Klappsitze an der Mitteltür
        const laengs=(s,z,kl)=>{const x=s*(hw-.33),y=Y.f;b('sitz').box(x,y+.42,z,.44,kl?.05:.09,.44,0,W,{uv:2,boden:1});b('sitz').box(s*(hw-.13),y+.46,z,.07,kl?.5:.72,.44,0,W,{uv:2});b('metall').box(x,y,z,.3,.42,.08,0,[.4,.42,.44]);plaetze.push([x,y+.5,z,s>0?Math.PI/2:-Math.PI/2])};
        for(const s of[1,-1]){for(const z0 of[2.35,8.1])for(let k=0;k<6;k++){if(z0>8&&k===5)continue;laengs(s,z0+k*.53,0)}for(const z of[5.72,7.82])laengs(s,z===5.72?5.6:7.75,1)}}
      const GP=b('stange');for(const t of T)for(const dz of[-.8,.8]){for(const s of bahn?[1,-1]:[1]){if(t+dz<zs+.6)continue;GP.zyl(s*(hw-.62),Y.f,t+dz,.018,.018,Y.r-Y.f-.02,8,W)}}for(let z=st+.6;z<en;z+=2.4)for(const s of[1,-1]){GP.box(s*.42,Y.f+1.92,z,.03,.03,2.4,0,W,{boden:1})}
      const sc=new THREE.Mesh(new THREE.PlaneGeometry(1.15,.13),this.innenM);sc.position.set(0,Y.r-.16,L*.5);g.add(sc);const s2=sc.clone();s2.rotation.y=Math.PI;s2.position.z+=.03;b('dunkel').box(0,Y.r-.25,L*.5+.015,1.25,.2,.02,0,DK,{boden:1});g.add(s2);
      if(cab&&q.rev){b('dunkel').box(0,Y.f,.8,1.9,.92,.55,0,DK);b('innen').box(0,Y.f,2.35,1.9,1.95,.05,0,C('#b9bdbb'));this.sitzB(b,0,1.75,Y.f)}else if(cab&&!this.cabFertig){this.cabFertig=1;this.wischer(g,bahn);this.cabBau(g,b,Y,hw,bahn)}}
    // Seitenanzeige
    if(d||1){for(const s of bahn?[1,-1]:[1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(1.15,.2),this.seiteM);const z=bahn?6.75:T[0]+1.6;if(z<L-1){p.position.set(s*(hw+.004),Y.h-.14,z);p.rotation.y=s*Math.PI/2;g.add(p)}}}
    // Räder
    if(bahn){for(const z of q.gest||q.drehs){const o=new THREE.Group();o.position.set(0,0,z);const w=new GB();for(const dz of[-.9,.9])for(const s of[1,-1]){const r=new THREE.Mesh(RG(.33,.12),M.metall);r.position.set(s*.52,.34,dz);o.add(r);this.raeder.push([r,q.rev?-.33:.33])}b('dunkel').box(0,.30,z,1.25,.26,2.3,0,DK);for(const s of[1,-1]){b('dunkel').box(s*.72,.24,z,.09,.22,2.35,0,DK);for(const dz of[-.9,.9])b('metall').box(s*.76,.24,z+dz,.1,.2,.24,0,[.3,.31,.33]);b('metall').zyl(s*.62,.5,z,.11,.11,.28,8,[.28,.29,.3])}b('metall').box(0,.05,z,.1,.1,1.0,0,[.35,.3,.28]);for(const s of[1,-1])b('gummi').box(s*.5,.06,z,.07,.09,.9,0,W);g.add(o)}}
    else{const vz=q.drehs;vz.forEach((z,k)=>{if(z<0)return;const front=cab&&k===0;for(const s of[1,-1]){const p=new THREE.Group();p.position.set(s*(hw-.125),.48,z);const r=new THREE.Mesh(RG(.48,.3),M.gummi);p.add(r);const n=new THREE.Mesh(RG(.27,.31),M.metall);r.add(n);g.add(p);this.raeder.push([r,.48]);if(front)this.vr.push(p);
          b('gummi').box(s*(hw+.002),.25,z,.02,.86,1.22,0,W)}})}
    for(const k in B)if(B[k].i.length){const o=mesh(B[k],M[k],!['glas','scheibe','innen','sitz','stange'].includes(k));if(k==='glas'||k==='scheibe')o.renderOrder=8;o.name=k;g.add(o)}
    this.teile.push({g,z0:q.z0,len:L,drehs:q.drehs,plaetze,Y,T,rev:!!q.rev,wagen:this.wagen||0,kopf:q.kopf,wag:q.wag});if(m8&&q.kopf)this.nummer(g,q,Y,hw,L);
    // Faltenbalg
    if(!(cab&&heck)&&!heck&&!mb){const f=new GB();f.box(0,Y.b+.35,0,this.B-.3,Y.r-Y.b-.2,(bahn?.42:.62)+.3,0,C('#24262a'),{boden:1,ohneDach:0});const m=new THREE.Mesh(f.geo(),M.gummi.clone());m.material.side=THREE.DoubleSide;m.position.z=L+(bahn?.2:.3);g.add(m);this.teile[this.teile.length-1].balg=m;if(d){m.scale.set(1,1,1);const inn=new THREE.Mesh(new THREE.PlaneGeometry(.8,1.95),M.dunkel);}}
  }
  // Kupplungen zwischen den Wagen, stellen sich nach beiden Wagenenden
  kupplungen(){this.kupp=[];for(let i=0;i<this.teile.length-1;i++){const a=this.teile[i],e=this.teile[i+1];if(a.wagen===e.wagen)continue;const b=new GB();b.box(0,-.08,0,.17,.17,1.05,0,C('#4a4d50'),{boden:1});b.box(0,-.15,0,.34,.3,.26,0,C('#3a3d40'),{boden:1});const m=mesh(b,this.M.metall);this.g.add(m);this.kupp.push({m,a,e})}}
  // Wagennummer an Stirn und Seiten; der Text folgt mit nummern()
  nummer(g,q,Y,hw,L){const w=this.wagen||0;this.nrT=this.nrT||{};if(!this.nrT[w]){const[c,x]=cv(128,48);const t=tex(c,{rep:false});this.nrT[w]={x,t,m:new THREE.MeshBasicMaterial({map:t,transparent:true,fog:true})}}const m=this.nrT[w].m,P=(x,y,z,ry,s=.42)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(s,s*.375),m);o.position.set(x,y,z);o.rotation.y=ry;g.add(o)};for(const s of[1,-1])P(s*(hw+.006),1.2,q.kopf==='mb'?4.4:q.kopf==='cab'?2.2:L-2.2,s*Math.PI/2);if(q.kopf==='cab')P(0,1.28,.02,Math.PI,.5)}
  nummern(n){this.nr=n;n.forEach((z,w)=>{const T=this.nrT&&this.nrT[w];if(!T)return;T.x.clearRect(0,0,128,48);T.x.fillStyle='#20262b';T.x.font='700 44px Barlow,sans-serif';T.x.textAlign='center';T.x.textBaseline='middle';T.x.fillText(z,64,26);T.t.needsUpdate=true})}
  tuer(g,side,t,tb,Y,hw,rev,eins){const M=this.M,grp=[];for(const k of eins?[1]:[-1,1]){const b=new GB(),gl=new GB(),w=eins?tb:tb/2,h=Y.h-Y.f-.02;const fr=C('#2b3036');b.box(0,0,-w/2+.035,.045,h,.07,0,fr);b.box(0,0,w/2-.035,.045,h,.07,0,fr);b.box(0,0,0,.045,.16,w,0,fr);b.box(0,h-.09,0,.045,.09,w,0,fr);gl.box(0,.16,0,.02,h-.25,w-.14,0,W);const o=new THREE.Group();o.add(mesh(b,M.lack));const G=mesh(gl,M.glas,false);G.renderOrder=8;o.add(G);const z=eins?t:t+k*w/2;o.position.set(side*(hw-.02),Y.f,z);g.add(o);grp.push([o,k*(eins?2:1)*(t>8?-1:1)*(eins?1:t>8?-1:1),z,side*(hw-.02)])}
    this.tueren.push({side,seite:rev?-side:side,wagen:this.wagen||0,grp,t,w:tb,sek:this.teile.length,y:Y.f,auf:0,x:hw})}
  // Türen von vorn nach hinten durchnummeriert, je Zugseite
  ordnen(){for(const s of[1,-1])this.tueren.filter(t=>(t.seite??t.side)===s).sort((a,b)=>this.zugZ(a)-this.zugZ(b)).forEach((t,i)=>{t.i=i})}
  zugZ(t){const q=this.teile[t.sek];return q.rev?q.z0+q.len-t.t:q.z0+t.t}
  setTuer(side,f0,sperr,nur){for(const T of this.tueren){if((T.seite??T.side)!==side)continue;const f=sperr&&sperr[T.i]?0:nur&&nur[T.i]!==undefined?nur[T.i]:f0;T.auf=f;for(const[o,k,z,x]of T.grp){const a=Math.min(1,f*4),s=Math.max(0,(f-.15)/.85);o.position.x=x+Math.sign(x)*.075*a;o.position.z=z+k*T.w/2*.96*s}}}
  pan(g,z,y){const b=new GB(),m=C('#5b6166');const p=[[0,.3,z+.6],[0,1.05,z-.35],[0,1.92,z+.35]];const G=new THREE.Group();const seg=(a,e,x)=>{const l=Math.hypot(e[1]-a[1],e[2]-a[2]);const o=new THREE.Mesh(new THREE.BoxGeometry(.05,l,.05),this.M.metall);o.position.set(x,(a[1]+e[1])/2+y-.2,(a[2]+e[2])/2);o.rotation.x=Math.atan2(e[2]-a[2],e[1]-a[1]);G.add(o)};for(const x of[-.35,.35]){seg(p[0],p[1],x*.8);seg(p[1],p[2],x)}const s=new THREE.Mesh(new THREE.BoxGeometry(1.5,.05,.28),this.M.dunkel);s.position.set(0,y+1.73,z+.35);G.add(s);g.add(G);(this.panto=this.panto||[]).push({G,y,h:5.42,ph:Math.random()*6,teil:this.teile.length})}
  // Stromabnehmer folgt dem Fahrdraht; bei Tempo schwingt er leicht
  setPan(hoehe,v,dt,t){(this.panto||[]).forEach((p,i)=>{const z=hoehe(this.teile[p.teil])+Math.sin(t*7+p.ph)*Math.min(.018,v*.0012);p.h+=(z-p.h)*Math.min(1,dt*5);const s=(p.h-.03-p.y)/1.755;p.G.scale.y=s;p.G.position.y=p.y*(1-s)})}
  cabBau(g,b,Y,hw,bahn){const M=this.M;const P=C('#33383d'),P2=C('#24282c');this.instr=[];
    const scr=(w,h,cw,ch)=>{const[c,x]=cv(cw,ch);const t=tex(c,{rep:false});const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}));return{o,x,t,w:cw,h:ch}};
    if(bahn){const z=.98;b('dunkel').box(0,Y.f,.78,1.95,.70,.55,0,P);b('dunkel').box(0,Y.f+.70,.74,2.0,.045,.68,0,P2);
      // Pultfläche geneigt
      const u=[[0,0],[1,0],[1,1],[0,1]];b('dunkel').quad([-.95,Y.f+.75,1.05],[.95,Y.f+.75,1.05],[.95,Y.f+.98,.72],[-.95,Y.f+.98,.72],...u,P);b('dunkel').box(0,Y.f+.74,.70,1.9,.24,.05,0,P2);
      this.scrA=scr(.46,.23,640,320);this.scrA.o.position.set(-.02,Y.f+.905,.845);this.scrA.o.rotation.x=-.96;g.add(this.scrA.o);
      this.scrB=scr(.42,.23,560,308);this.scrB.o.position.set(.52,Y.f+.905,.845);this.scrB.o.rotation.x=-.96;g.add(this.scrB.o);
      this.scrM=new THREE.Mesh(new THREE.PlaneGeometry(.34,.23),new THREE.MeshBasicMaterial({color:'#889'}));this.scrM.position.set(-.5,Y.f+.905,.845);this.scrM.rotation.x=-.96;g.add(this.scrM);
      const H=new THREE.Group();H.position.set(-.62,Y.f+.80,1.0);const st=new THREE.Mesh(new THREE.CylinderGeometry(.013,.016,.14,10),M.metall);st.position.y=.07;H.add(st);const kn=new THREE.Mesh(new THREE.SphereGeometry(.034,14,10),M.gummi);kn.position.y=.15;kn.scale.set(1.5,.8,1);H.add(kn);g.add(H);this.hebel=H;
      for(let i=0;i<9;i++){const c=['#2fae4a','#2fae4a','#e0b010','#c9252b','#dadde0','#dadde0','#dadde0','#2a6fc0','#c9252b'][i];b('dunkel').box(-.34+i*.085,Y.f+.765,1.03,.045,.02,.03,0,C(c))}
      // Rückwand der Kabine mit Tür
      const zr=2.35,wx=this.m8?.85:.92,wb=this.m8?.48:.7;b('innen').box(-wx,Y.f,zr,wb,this.m8?1.95:2.2,.05,0,C('#b9bdbb'));b('innen').box(wx,Y.f,zr,wb,this.m8?1.95:2.2,.05,0,C('#b9bdbb'));b('innen').box(0,Y.f+1.95,zr,1.2,.28,.05,0,C('#b9bdbb'));b('innen').box(0,Y.f,zr,1.2,1.0,.05,0,C('#b9bdbb'));b('glas').box(0,Y.f+1,zr,1.2,.95,.02,0,W);
      this.sitzB(b,0,1.75,Y.f);this.auge=[0,Y.f+1.42,1.62]}
    else{const x=-.68;b('dunkel').box(0,Y.f,.46,2.34,.85,.66,0,P);b('dunkel').box(x,Y.f+.5,.80,1.05,.28,.42,0,P);const u=[[0,0],[1,0],[1,1],[0,1]];b('dunkel').quad([x-.5,Y.f+.78,1.0],[x+.5,Y.f+.78,1.0],[x+.5,Y.f+.99,.72],[x-.5,Y.f+.99,.72],...u,P);b('dunkel').box(x,Y.f+.76,.70,1.0,.24,.05,0,P2);
      this.scrA=scr(.42,.21,640,320);this.scrA.o.position.set(x,Y.f+.915,.84);this.scrA.o.rotation.x=-.90;g.add(this.scrA.o);
      this.scrB=scr(.36,.20,560,308);this.scrB.o.position.set(x+.72,Y.f+1.02,.80);this.scrB.o.rotation.set(-.35,-.35,0,'YXZ');g.add(this.scrB.o);b('dunkel').box(x+.72,Y.f+.6,.76,.1,.35,.06,0,P2);
      const R=new THREE.Group();const to=new THREE.Mesh(new THREE.TorusGeometry(.235,.017,10,40),M.gummi);R.add(to);for(const a of[0,2.3,3.98]){const s=new THREE.Mesh(new THREE.BoxGeometry(.03,.22,.015),M.dunkel);s.position.set(Math.sin(a)*.11,-Math.cos(a)*.11,0);s.rotation.z=a;R.add(s)}const nb=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.03,20),M.gummi);nb.rotation.x=Math.PI/2;R.add(nb);const T=new THREE.Group();T.position.set(x,Y.f+.80,1.13);T.rotation.x=-1.02;T.add(R);g.add(T);this.lenk=R;
      // Fahrertür / Zahltisch
      b('innen').box(-.12,Y.f,1.55,.05,1.0,1.1,0,C('#aeb3b2'));b('glas').box(-.12,Y.f+1,1.7,.02,.75,.8,0,W);b('dunkel').box(-.10,Y.f+.95,1.25,.3,.12,.3,0,P2);b('innen').box(-.7,Y.f,2.15,1.15,1.15,.05,0,C('#aeb3b2'));b('glas').box(-.7,Y.f+1.15,2.15,1.15,.95,.02,0,W);
      this.sitzB(b,x,1.62,Y.f-.02);this.auge=[x,Y.f+1.36,1.50];
      // Spiegel
      for(const s of[1,-1]){b('dunkel').box(s*(hw+.16),2.5,-.05,.34,.05,.05,0,DK,{boden:1});b('dunkel').box(s*(hw+.24),1.78,-.10,.27,.66,.10,0,DK,{boden:1});const m=new THREE.Mesh(new THREE.PlaneGeometry(.24,.62),new THREE.MeshBasicMaterial({color:'#99a'}));m.position.set(s*(hw+.24),2.11,-.045);m.rotation.y=0;g.add(m);if(s>0)this.spR=m;else this.spL=m}}
  }
  wischer(g,bahn){this.wi=[];for(const x of bahn?[-.05]:[-.95,.12]){const t=new THREE.Group();t.position.set(x,bahn?1.60:1.16,bahn?.07:.02);t.rotation.x=bahn?.24:.08;const r=new THREE.Group();const l=bahn?1.0:.98;const a=new THREE.Mesh(new THREE.BoxGeometry(.022,l*.62,.015),this.M.gummi);a.position.y=l*.31;const e=new THREE.Mesh(new THREE.BoxGeometry(.016,l*.8,.03),this.M.gummi);e.position.set(.02,l*.66,.01);r.add(a,e);r.rotation.z=-1.35;t.add(r);g.add(t);this.wi.push(r)}}
  sitzB(b,x,z,y){b('dunkel').box(x,y,z,.3,.38,.3,0,DK);b('sitz').box(x,y+.4,z,.5,.11,.5,0,W,{uv:2});b('sitz').box(x,y+.48,z+.27,.48,.72,.1,0,W,{uv:2})}
  licht(o){const a=(m,on,x,y)=>m.color.set(on?x:y);a(this.bl,o.bl,'#ffa21a','#4a2c08');a(this.br,o.br,'#ffa21a','#4a2c08');a(this.sw,o.licht,'#fffbe8','#9a9c98');a(this.rl,o.licht,'#e01515','#5a0c0c');a(this.bw,o.brems,'#ff2a1e','#3c0a0a')}
  rollen(ds){for(const[r,q]of this.raeder)r.rotation.x-=ds/q}
}
const rgc={};function RG(r,w){const k=r+'_'+w;if(!rgc[k]){const g=new THREE.CylinderGeometry(r,r,w,24);g.rotateZ(Math.PI/2);const c=new Float32Array(g.attributes.position.count*3).fill(.75);g.setAttribute('color',new THREE.BufferAttribute(c,3));rgc[k]=g}return rgc[k]}
// Autos
export function autoGeo(typ){const b=new GB(),gl=new GB(),li=new GB(),re=new GB();const V=[{l:4.2,w:1.78,h:1.46,p:[[-2.1,.55],[-2.05,.75],[-1.15,.92],[-.45,1.42],[.95,1.46],[1.75,1.1],[2.08,.95],[2.1,.5]]},{l:4.75,w:1.86,h:1.62,p:[[-2.37,.6],[-2.3,.86],[-1.2,1.0],[-.6,1.56],[1.7,1.62],[2.2,1.05],[2.36,.95],[2.37,.5]]},{l:5.4,w:2.0,h:2.35,p:[[-2.7,.6],[-2.65,1.0],[-2.0,1.2],[-1.4,2.2],[-1.0,2.32],[2.6,2.35],[2.7,2.2],[2.7,.5]]}][typ];const w=V.w/2;
  const P=V.p,wt=y=>y>1.0?w-.16*Math.min(1,(y-1)/.45):w;const isG=i=>typ===2?i===2:(i===2||i===4);
  for(let i=0;i<P.length-1;i++){const[a,ya]=P[i],[e,ye]=P[i+1];const G=isG(i)?gl:b;G.quad([wt(ya),ya,a],[-wt(ya),ya,a],[-wt(ye),ye,e],[wt(ye),ye,e],[0,0],[1,0],[1,1],[0,1],W);
    for(const s of[1,-1]){const y0=.2;const A=[s*w,y0,a],E=[s*w,y0,e],F=[s*wt(ye),ye,e],H=[s*wt(ya),ya,a];const hi=ya>1.02||ye>1.02;if(!hi){s>0?b.quad(E,A,H,F,[0,0],[1,0],[1,1],[0,1],W):b.quad(A,E,F,H,[0,0],[1,0],[1,1],[0,1],W)}
      else{const q=typ===2?1.25:.93;const A1=[s*w,q,a],E1=[s*w,q,e];s>0?b.quad(E,A,A1,E1,[0,0],[1,0],[1,1],[0,1],W):b.quad(A,E,E1,A1,[0,0],[1,0],[1,1],[0,1],W);const gg=typ===2&&i>3?b:gl;const h2=[H[0],Math.max(q,ya),a],f2=[F[0],Math.max(q,ye),e];s>0?gg.quad(E1,A1,h2,f2,[0,0],[1,0],[1,1],[0,1],W):gg.quad(A1,E1,f2,h2,[0,0],[1,0],[1,1],[0,1],W)}}}
  const lz=V.l/2;gl.box(0,.17,0,V.w-.12,.4,V.l-.3,0,[.03,.03,.03],{boden:1});for(const s of[1,-1])for(const z of[-lz*.62,lz*.60]){for(let k=0;k<14;k++){const a=k/14*6.283,e=(k+1)/14*6.283;const r=.33,x=s*(w+.01),x2=s*(w-.2);const p=(t,x)=>[x,.33+Math.sin(t)*r,z+Math.cos(t)*r];s>0?gl.tri([x,.33,z],p(e,x),p(a,x),[0,0],[1,0],[1,1],[.05,.05,.05]):gl.tri([x,.33,z],p(a,x),p(e,x),[0,0],[1,0],[1,1],[.05,.05,.05])}}
  for(const s of[1,-1]){li.box(s*(w-.3),.62,-lz-.01+.03,.36,.13,.06,0,W);re.box(s*(w-.25),.82,lz-.02,.3,.13,.06,0,W)}
  return{b:b.geo(),gl:gl.geo(),li:li.geo(),re:re.geo(),l:V.l}}
