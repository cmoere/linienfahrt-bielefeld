// LED-Matrix: Punktschrift mit echter Pixelbreite, Zeichenfläche und Shader mit einzelnen Leuchtpunkten.
// Die Schrift ist frei gezeichnet, die Originalschriften der Hersteller liegen nicht vor.
import * as THREE from 'three';
// 5 mal 8 Punkte, je Zeichen fünf Spalten, unterstes Bit oben, achte Zeile für Unterlängen
const Z={' ':'000000','!':'5F','"':'070007','#':'147F147F14','$':'242A7F2A12','%':'2313086462','&':'3649562050',"'":'07','(':'1C2241',')':'41221C','*':'2A1C7F1C2A','+':'08083E0808',',':'8060','-':'08080808','.':'6060','/':'2010080402',
'0':'3E4141413E','1':'00427F4000','2':'4261514946','3':'2241494936','4':'1814127F10','5':'2745454539','6':'3C4A494930','7':'0171090503','8':'3649494936','9':'064949291E',':':'3636',';':'8036','<':'08142241','=':'14141414','>':'41221408','?':'0201510906','@':'3E415D551E',
A:'7E1111117E',B:'7F49494936',C:'3E41414122',D:'7F4141413E',E:'7F49494941',F:'7F09090901',G:'3E4149497A',H:'7F0808087F',I:'417F41',J:'2040413F01',K:'7F08142241',L:'7F40404040',M:'7F020C027F',N:'7F0408107F',O:'3E4141413E',P:'7F09090906',Q:'3E4151215E',R:'7F09192946',S:'2649494932',T:'01017F0101',U:'3F4040403F',V:'1F2040201F',W:'3F4038403F',X:'6314081463',Y:'0304780403',Z:'6151494543','[':'7F4141','\\':'0204081020',']':'41417F','^':'0402010204',_:'4040404040','`':'0102',
a:'2054545478',b:'7F44444438',c:'3844444428',d:'384444447F',e:'3854545418',f:'087E0902',g:'18A4A4A47C',h:'7F04040478',i:'447D40',j:'80847D',k:'7F102844',l:'417F40',m:'7C04780478',n:'7C04040478',o:'3844444438',p:'FC24242418',q:'18242424FC',r:'7C080404',s:'48545424',t:'043F4420',u:'3C4040407C',v:'1C2040201C',w:'3C4030403C',x:'4428102844',y:'1CA0A0A07C',z:'4464544C44','{':'083641','|':'7F','}':'413608','~':'0201020402',
'Ä':'7915121579','Ö':'3942424239','Ü':'3D4040403D','ä':'2055545578','ö':'3845444538','ü':'3C4140417C','ß':'7E01494E30','é':'3854565518','è':'3855565418','–':'0808080808','−':'08080808','„':'8060008060','“':'06010601','”':'03040304','’':'0403','…':'600060006000','·':'18','€':'143E555541','°':'060906','×':'22140814','→':'08082A1C08','←':'081C2A0808',
// Sinnbilder: Bahn, Bus, Achtung, Rollstuhl
'\ue001':'7E4B4B7F4B4B7E','\ue002':'7E5B4B4B4B4B5B7E','\ue003':'406058566E46586040','\ue004':'304A4F7850400000'};
const roh=new Map();const GL=c=>{let g=roh.get(c);if(!g){const h=Z[c];if(!h)return null;g=[];for(let i=0;i<h.length;i+=2)g.push(parseInt(h.slice(i,i+2),16));roh.set(c,g)}return g};
export const kann=c=>c in Z;const ERS={'\u00a0':' ','—':'–','ẞ':'ß','É':'E','á':'a','à':'a','ó':'o','í':'i','ç':'c','«':'„','»':'“','‘':'’','\t':' ','\n':' '};
export const sauber=t=>[...String(t)].map(c=>kann(c)?c:ERS[c]??'').join('');export const fremd=t=>[...new Set([...String(t)].filter(c=>!kann(c)&&!(c in ERS)))];
// Schriftgrößen: Zeilen je Zeichen, Grundlinie. „normal“ entsteht durch Strecken an Zeilen ohne waagerechten Strich
export const SCHRIFT={klein:{h:8,v:7,n:'Klein, 7 Punkte'},normal:{h:11,v:10,n:'Normal, 10 Punkte'},hoch:{h:16,v:14,n:'Hoch, 14 Punkte'},gross:{h:16,v:14,n:'Groß, 14 Punkte'},riesig:{h:22,v:20,n:'Sehr groß, 20 Punkte'}};
const lang=(g,r)=>{let m=0,l=0;for(const s of g){l=s>>r&1?l+1:0;m=Math.max(m,l)}return m};
const gc=new Map();
export function zeichen(c,gr='normal',fett=false){const K=gr+(fett?'f':'')+c;let q=gc.get(K);if(q)return q;const g=GL(c);if(!g)return zeichen(' ',gr,fett);let S;
  const reihen=(rows)=>g.map(s=>{let v=0;rows.forEach((r,i)=>{if(s>>r&1)v|=1<<i});return v});
  const mitte=()=>{const klein=/[a-zäöüß,;.:]/.test(c),w=(v,n)=>v.map((r,i)=>[lang(g,r),i,r]).sort((a,b)=>(a[0]>2)-(b[0]>2)||a[1]-b[1]).slice(0,n).map(x=>x[2]);const dop=klein?[1,...w([5,3,4],2)]:w([1,5,2,4,3],3);const o=[];for(let r=0;r<8;r++){o.push(r);if(dop.includes(r))o.push(r)}return o};
  if(gr==='klein')S=g;else if(gr==='hoch')S=g.map(s=>{let v=0;for(let r=0;r<8;r++)if(s>>r&1)v|=3<<2*r;return v});else{const N=reihen(mitte());if(gr==='normal')S=N;else{const B=gr==='gross'?g:N,h=gr==='gross'?8:11;S=[];for(const s of B){let v=0;for(let r=0;r<h;r++)if(s>>r&1)v|=3<<2*r;S.push(v,v)}}}
  if(fett){const o=[];for(let i=0;i<=S.length;i++)o.push((S[i]||0)|(S[i-1]||0));S=o}gc.set(K,S);return S}
const ab=gr=>gr==='gross'||gr==='riesig'?2:1;
// Breite in Leuchtpunkten, nicht in Zeichen
export function breite(t,gr='normal',fett=false){let w=0;for(const c of sauber(t))w+=zeichen(c,gr,fett).length+ab(gr);return Math.max(0,w-ab(gr))}
export class Matrix{
  constructor(w,h){this.w=w;this.h=h;this.d=new Uint8Array(w*h*4);this.f=[255,255,255]}
  leer(){this.d.fill(0)}
  set(x,y,f=this.f){if(x<0||y<0||x>=this.w||y>=this.h)return;const i=(y*this.w+x)*4;this.d[i]=f[0];this.d[i+1]=f[1];this.d[i+2]=f[2];this.d[i+3]=255}
  feld(x,y,w,h,f){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)this.set(i,j,f)}
  loesche(x,y,w,h){for(let j=Math.max(0,y);j<Math.min(this.h,y+h);j++)for(let i=Math.max(0,x);i<Math.min(this.w,x+w);i++){const k=(j*this.w+i)*4;this.d[k]=this.d[k+1]=this.d[k+2]=this.d[k+3]=0}}
  // Schrift aus dunklen Punkten in einer leuchtenden Fläche
  loescheText(t,x,y,gr,fett){for(const c of sauber(t)){const g=zeichen(c,gr,fett);g.forEach((v,i)=>{for(let r=0;v>>>r;r++)if(v>>>r&1)this.loesche(x+i,y+r,1,1)});x+=g.length+ab(gr)}}
  // Schrift mit dunkler Kontur auf farbiger Fläche, wie bei den Linienziffern
  textRand(t,x,y,o){const p=new Matrix(this.w,this.h);p.text(t,x,y,o);for(let j=0;j<this.h;j++)for(let i=0;i<this.w;i++)if(p.d[(j*this.w+i)*4+3])this.loesche(i-1,j-1,3,3);p.text(t,x,y,o);for(let k=0;k<p.d.length;k+=4)if(p.d[k+3])for(let q=0;q<4;q++)this.d[k+q]=p.d[k+q]}
  text(t,x,y,{gr='normal',fett=false,f=this.f,x0=0,x1=this.w}={}){x=Math.round(x);for(const c of sauber(t)){const g=zeichen(c,gr,fett);if(x+g.length>x0&&x<x1)for(let i=0;i<g.length;i++){const X=x+i;if(X<x0||X>=x1)continue;let v=g[i];for(let r=0;v;r++,v>>>=1)if(v&1)this.set(X,y+r,f)}x+=g.length+ab(gr);if(x>=x1)break}return x}
}
// Laufband: alle Texte einmal gesetzt, dann nur noch verschoben
export function band(teile,abstand,gr='normal'){let w=0;const P=[];for(const t of teile){P.push([w,sauber(t)]);w+=breite(t,gr)+abstand}const sp=new Uint32Array(w);for(const[x0,t]of P){let x=x0;for(const c of t){const g=zeichen(c,gr);for(let i=0;i<g.length;i++)if(x+i<w)sp[x+i]=g[i];x+=g.length+ab(gr)}}return{sp,w,P,h:SCHRIFT[gr].h}}
export function bandAuf(m,b,x0,x1,y,weg,ring=true,f=m.f){for(let X=x0;X<x1;X++){let k=X-x1+weg;if(k<0)continue;if(k>=b.w){if(!ring)continue;k%=b.w}let v=b.sp[k];for(let r=0;v;r++,v>>>=1)if(v&1)m.set(X,y+r,f)}}
// ---------- Darstellung in 3D: jeder Punkt ist rund, aus der Ferne geht das Raster in eine Fläche über
export function ledTextur(m){const t=new THREE.DataTexture(m.d,m.w,m.h,THREE.RGBAFormat);t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
export function ledMaterial(tex,w,h,o={}){return new THREE.ShaderMaterial({fog:true,uniforms:{...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),tM:{value:tex},res:{value:new THREE.Vector2(w,h)},hell:{value:1},tagl:{value:1},grund:{value:new THREE.Color(o.grund||'#060605')},aus:{value:new THREE.Color(o.aus||'#2a2318')},seite:{value:o.winkel??.22}},
  vertexShader:`varying vec2 vU;varying float vW;
#include <fog_pars_vertex>
void main(){vU=uv;vec4 mvPosition=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);vW=dot(n,normalize(-mvPosition.xyz));gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,fragmentShader:`uniform sampler2D tM;uniform vec2 res;uniform float hell,tagl,seite;uniform vec3 grund,aus;varying vec2 vU;varying float vW;
#include <fog_pars_fragment>
void main(){vec2 U=vec2(vU.x,1.-vU.y),p=U*res;vec2 q=fract(p)-.5;float fw=max(length(dFdx(p)),length(dFdy(p)));vec4 z=texelFetch(tM,ivec2(clamp(p,vec2(0.),res-1.)),0);vec3 fl=texture2D(tM,U).rgb;float d=length(q),kt=.5*fw;
  float pk=1.-smoothstep(.36-kt,.40+kt,d);vec3 nah=mix(grund,aus*(.35+.65*tagl),pk*.8)+z.rgb*z.a*pk*1.9*hell+fl*.16*hell;vec3 fern=grund*.6+aus*.25*tagl+fl*.95*hell;
  float w=smoothstep(.45,1.15,fw);vec3 c=mix(nah,fern,w);c=mix(grund+vec3(.01)*tagl,c,smoothstep(0.,seite,vW));gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}`})}
// Vorschau auf einer Zeichenfläche, k Bildpunkte je Leuchtpunkt
export function malLed(c,m,k=4,{hell=1,aus='#241e14',grund='#0a0908'}={}){if(c.width!==m.w*k||c.height!==m.h*k){c.width=m.w*k;c.height=m.h*k;c._g=null}const g=c.getContext('2d');if(!c._g||c._a!==aus){c._a=aus;const o=document.createElement('canvas');o.width=c.width;o.height=c.height;const x=o.getContext('2d');x.fillStyle=grund;x.fillRect(0,0,o.width,o.height);x.fillStyle=aus;x.beginPath();for(let j=0;j<m.h;j++)for(let i=0;i<m.w;i++){x.moveTo(i*k+k*.88,j*k+k/2);x.arc(i*k+k/2,j*k+k/2,k*.38,0,6.3)}x.fill();c._g=o}g.drawImage(c._g,0,0);const F=new Map();for(let j=0;j<m.h;j++)for(let i=0;i<m.w;i++){const q=(j*m.w+i)*4;if(!m.d[q+3])continue;const f=m.d[q]<<16|m.d[q+1]<<8|m.d[q+2];let l=F.get(f);if(!l)F.set(f,l=[]);l.push(i,j)}
  const h=.35+.65*hell;for(const[f,l]of F){g.fillStyle=`rgb(${(f>>16)*h|0},${(f>>8&255)*h|0},${(f&255)*h|0})`;g.beginPath();for(let i=0;i<l.length;i+=2){g.moveTo(l[i]*k+k*.93,l[i+1]*k+k/2);g.arc(l[i]*k+k/2,l[i+1]*k+k/2,k*.43,0,6.3)}g.fill()}}
