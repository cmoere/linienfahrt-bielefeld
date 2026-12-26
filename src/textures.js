import * as THREE from 'three';
import {rng} from './route.js';
let AN=8; export const setAniso=a=>AN=a;
export function cv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]}
export function tex(c,{rep=true,srgb=true}={}){const t=new THREE.CanvasTexture(c);if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=AN;return t}
function korn(g,w,h,r,amt,n=1){const d=g.getImageData(0,0,w,h),a=d.data;for(let i=0;i<a.length;i+=4){const v=(r()-.5)*amt;a[i]+=v;a[i+1]+=v;a[i+2]+=v}g.putImageData(d,0,0)}
function flecken(g,w,h,r,n,col,rmin,rmax){for(let i=0;i<n;i++){const x=r()*w,y=r()*h,q=rmin+r()*(rmax-rmin);for(const ox of[-w,0,w])for(const oy of[-h,0,h]){if(x+ox+q<0||x+ox-q>w||y+oy+q<0||y+oy-q>h)continue;const gr=g.createRadialGradient(x+ox,y+oy,0,x+ox,y+oy,q);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x+ox-q,y+oy-q,q*2,q*2)}}}
export function asphalt(base='#5a5b5d',seed=3){const[c,g]=cv(512,512),r=rng(seed);g.fillStyle=base;g.fillRect(0,0,512,512);flecken(g,512,512,r,26,'rgba(0,0,0,.05)',40,130);flecken(g,512,512,r,20,'rgba(255,255,255,.05)',30,110);korn(g,512,512,r,34);
  g.strokeStyle='rgba(25,25,26,.5)';g.lineWidth=1.6;for(let i=0;i<5;i++){let x=r()*512,y=r()*512;g.beginPath();g.moveTo(x,y);for(let k=0;k<14;k++){x+=(r()-.5)*36;y+=r()*26;g.lineTo(x,y)}g.stroke()}return tex(c)}
export function platten(){const[c,g]=cv(512,512),r=rng(5);g.fillStyle='#8f8d88';g.fillRect(0,0,512,512);for(let y=0;y<8;y++)for(let x=0;x<8;x++){const v=148+r()*22|0;g.fillStyle=`rgb(${v},${v-2},${v-7})`;g.fillRect(x*64+1.5+(y%2)*32,y*64+1.5,61,61);if(y%2)g.fillRect(-31,y*64+1.5,61,61)}korn(g,512,512,r,18);flecken(g,512,512,r,14,'rgba(40,40,35,.10)',40,120);return tex(c)}
export function bahnsteig(){const[c,g]=cv(512,512),r=rng(6);g.fillStyle='#6d6c69';g.fillRect(0,0,512,512);for(let y=0;y<6;y++)for(let x=0;x<6;x++){const v=138+r()*14|0;g.fillStyle=`rgb(${v},${v},${v-3})`;g.fillRect(x*85.33+1,y*85.33+1,83,83)}korn(g,512,512,r,16);return tex(c)}
export function gras(sn){const[c,g]=cv(512,512),r=rng(8);if(sn){g.fillStyle='#eef2f5';g.fillRect(0,0,512,512);flecken(g,512,512,r,30,'rgba(150,170,190,.16)',30,120);for(let i=0;i<500;i++){g.strokeStyle='rgba(120,120,95,.35)';g.beginPath();const x=r()*512,y=r()*512;g.moveTo(x,y);g.lineTo(x+(r()-.5)*5,y-3-r()*6);g.stroke()}korn(g,512,512,r,8);return tex(c)}g.fillStyle='#8f9a72';g.fillRect(0,0,512,512);for(let i=0;i<9000;i++){const x=r()*512,y=r()*512,l=5+r()*9,v=r();g.strokeStyle=v<.5?`rgba(70,88,42,${.25+r()*.35})`:v<.85?`rgba(172,182,122,${.2+r()*.3})`:`rgba(150,130,90,.35)`;g.lineWidth=1+r();g.beginPath();g.moveTo(x,y);g.lineTo(x+(r()-.5)*7,y-l);g.stroke()}flecken(g,512,512,r,14,'rgba(50,60,30,.16)',50,130);return tex(c)}
export function schotter(gr=0){const[c,g]=cv(512,512),r=rng(9);g.fillStyle='#57524c';g.fillRect(0,0,512,512);for(let i=0;i<5200;i++){const x=r()*512,y=r()*512,q=3+r()*6,v=70+r()*85|0;g.fillStyle=`rgb(${v+8},${v+3},${v-4})`;g.beginPath();for(let k=0;k<6;k++){const a=k/6*6.28+r()*.6,w=q*(.7+r()*.5);g.lineTo(x+Math.cos(a)*w,y+Math.sin(a)*w*.85)}g.fill();g.strokeStyle='rgba(25,20,16,.35)';g.lineWidth=.8;g.stroke()}
  // Schwellen: Textur = 2,6 m quer, 2,6 m längs, 4 Schwellen
  for(let k=0;k<4;k++){const y=k*128+38;g.fillStyle='rgba(20,18,16,.35)';g.fillRect(74,y+3,364,52);const v=132+r()*16|0;g.fillStyle=`rgb(${v},${v-3},${v-9})`;g.fillRect(76,y,360,48);g.fillStyle='rgba(255,255,255,.10)';g.fillRect(76,y,360,5);g.fillStyle='rgba(70,48,32,.55)';for(const x of[148,340]){g.fillRect(x-4,y+6,32,36)}}
  korn(g,512,512,r,14);return tex(c)}
export function rasengleis(sn){const t=gras(sn),c=t.image,g=c.getContext('2d');g.fillStyle='#8b8a86';for(const x of[150,346]){g.fillRect(x-9,0,30,512)}g.fillStyle='rgba(0,0,0,.25)';for(const x of[150,346])g.fillRect(x-10,0,3,512);return tex(c)}
export function gleisasphalt(){const t=asphalt('#626262',14),c=t.image,g=c.getContext('2d');g.fillStyle='rgba(25,25,26,.75)';for(const x of[158,354]){g.fillRect(x-14,0,6,512);g.fillRect(x+8,0,6,512)}return tex(c)}
export function beton(){const[c,g]=cv(512,512),r=rng(12);g.fillStyle='#a3a19b';g.fillRect(0,0,512,512);flecken(g,512,512,r,26,'rgba(60,58,52,.14)',40,150);korn(g,512,512,r,14);g.strokeStyle='rgba(50,48,44,.4)';g.lineWidth=2;g.strokeRect(1,1,510,510);g.fillStyle='rgba(50,48,44,.45)';for(const x of[90,422])for(const y of[90,422]){g.beginPath();g.arc(x,y,5,0,7);g.fill()}for(let i=0;i<12;i++){const x=r()*512;const q=g.createLinearGradient(0,0,0,300);q.addColorStop(0,'rgba(50,46,40,.22)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(x,0,3+r()*12,300)}return tex(c)}
export function fliesen(col){const[c,g]=cv(256,256),r=rng(13);g.fillStyle='#77756f';g.fillRect(0,0,256,256);const k=new THREE.Color(col);for(let y=0;y<8;y++)for(let x=0;x<4;x++){const v=.9+r()*.16;g.fillStyle=`rgb(${k.r**.4545*255*v|0},${k.g**.4545*255*v|0},${k.b**.4545*255*v|0})`;g.fillRect(x*64+1+(y%2)*32,y*32+1,62,30);if(y%2)g.fillRect(-31,y*32+1,62,30)}return tex(c)}
export function dach(a,b,seed){const[c,g]=cv(256,256),r=rng(seed);g.fillStyle=b;g.fillRect(0,0,256,256);const k=new THREE.Color(a);for(let y=0;y<16;y++)for(let x=-1;x<13;x++){const v=.78+r()*.34;const X=x*21.33,Y=y*16;g.fillStyle=`rgb(${k.r**.4545*255*v|0},${k.g**.4545*255*v|0},${k.b**.4545*255*v|0})`;g.fillRect(X+1,Y,19.5,14);g.fillStyle='rgba(255,255,255,.10)';g.fillRect(X+4,Y,5,14);g.fillStyle='rgba(0,0,0,.30)';g.fillRect(X+1,Y+12,19.5,2.5)}return tex(c)}
export function kies(){const[c,g]=cv(256,256),r=rng(21);g.fillStyle='#8d8a84';g.fillRect(0,0,256,256);korn(g,256,256,r,46);flecken(g,256,256,r,10,'rgba(40,40,36,.06)',30,80);return tex(c)}
export function pflaster(){const[c,g]=cv(512,512),r=rng(23);g.fillStyle='#5d5a56';g.fillRect(0,0,512,512);for(let y=0;y<26;y++)for(let x=-1;x<27;x++){const v=112+r()*40|0;g.fillStyle=`rgb(${v},${v-3},${v-8})`;g.fillRect(x*19.7+(y%2)*9.8+1,y*19.7+1,17.6,17.6)}korn(g,512,512,r,18);return tex(c)}
// Fassaden: Textur deckt 8 Achsen (20,8 m) und 4 Geschosse (12,8 m)
export function fassade(stil){
  const W=1024,H=1024;const[c,g]=cv(W,H),[e,ge]=cv(512,512),[m,gm]=cv(512,512),r=rng(100+stil*17);
  ge.fillStyle='#000';ge.fillRect(0,0,512,512);gm.fillStyle='rgb(0,225,0)';gm.fillRect(0,0,512,512);
  const bw=128,bh=256;
  const base=['#e9e4d8','#e4e4e0','#a35f49','#dcdad2','#d8cfc0','#c9ccce','#b9bfc3','#ece6d6'][stil];
  g.fillStyle=base;g.fillRect(0,0,W,H);
  if(stil===2||stil===4){for(let y=0;y<64;y++)for(let x=-1;x<33;x++){const v=.8+r()*.4,b=stil===2?[150,84,64]:[206,190,166];g.fillStyle=`rgb(${b[0]*v|0},${b[1]*v|0},${b[2]*v|0})`;g.fillRect(x*32+(y%2)*16+.8,y*16+.8,30.6,14.4)}}
  if(stil===6){for(let x=0;x<128;x++){g.fillStyle=x%2?'rgba(0,0,0,.10)':'rgba(255,255,255,.12)';g.fillRect(x*8,0,8,H)}}
  flecken(g,W,H,r,18,'rgba(70,64,52,.07)',80,240);
  const fenster=(x,y,w,h,o={})=>{const lit=r()<.42,k=.5;
    g.fillStyle=o.rahmen||'#f4f2ec';g.fillRect(x-7,y-7,w+14,h+14);g.fillStyle='rgba(0,0,0,.28)';g.fillRect(x-7,y-7,w+14,3);
    const q=g.createLinearGradient(x,y,x+w*.6,y+h);q.addColorStop(0,'#2b3540');q.addColorStop(.5,'#46535f');q.addColorStop(1,'#232b33');g.fillStyle=q;g.fillRect(x,y,w,h);
    const gd=r();if(gd<.55&&!o.klar){g.fillStyle=`rgba(236,232,222,${.35+r()*.4})`;const f=r();if(f<.5){g.fillRect(x,y,w*.24,h);g.fillRect(x+w*.76,y,w*.24,h)}else g.fillRect(x,y,w,h*(.2+r()*.5))}
    g.fillStyle=o.rahmen||'#f4f2ec';if(!o.klar){g.fillRect(x+w/2-2.5,y,5,h);if(o.kreuz)g.fillRect(x,y+h*.3,w,5)}
    g.fillStyle=o.bank||'#cfccc3';g.fillRect(x-10,y+h+7,w+20,6);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(x-10,y+h+13,w+20,4);
    gm.fillStyle='rgb(0,18,120)';gm.fillRect(x*k,y*k,w*k,h*k);
    if(lit){const cl=['#ffcf8a','#ffe0ae','#ffc270','#dfe8ff'][r()*4|0];ge.fillStyle=cl;ge.globalAlpha=.45+r()*.55;ge.fillRect(x*k,y*k,w*k,h*k);ge.globalAlpha=1;ge.fillStyle='#000';if(!o.klar)ge.fillRect((x+w/2-2)*k,y*k,3,h*k)}};
  for(let j=0;j<4;j++)for(let i=0;i<8;i++){const x=i*bw,y=j*bh;
    if(stil===0){g.fillStyle='rgba(255,255,255,.55)';g.fillRect(x+26,y+38,76,14);g.fillStyle='rgba(0,0,0,.16)';g.fillRect(x+26,y+52,76,4);fenster(x+37,y+68,54,120,{kreuz:1});if(!i){g.fillStyle='rgba(255,255,255,.5)';g.fillRect(0,y+226,W,14);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(0,y+240,W,5)}}
    else if(stil===1)fenster(x+(i%2?22:18),y+72,i%2?70:88,108);
    else if(stil===2)fenster(x+34,y+74,60,104,{bank:'#8d5140'});
    else if(stil===3){if(i%4===1||i%4===2){if(i%4===1){g.fillStyle='#6f757a';g.fillRect(x+6,y+40,bw*2-12,176);fenster(x+24,y+62,92,146,{klar:0});fenster(x+140,y+62,92,146);g.fillStyle=['#7f98a8','#b98a5a','#8fa27c','#a9a9a4'][j];g.fillRect(x+2,y+148,bw*2-4,72);g.fillStyle='rgba(255,255,255,.3)';g.fillRect(x+2,y+148,bw*2-4,5);gm.fillStyle='rgb(0,225,0)';gm.fillRect((x+2)/2,(y+148)/2,bw-2,36);ge.fillStyle='#000';ge.fillRect((x+2)/2,(y+148)/2,bw-2,36)}}else fenster(x+26,y+76,76,104)}
    else if(stil===4)fenster(x+30,y+70,68,110,{rahmen:'#fff'});
    else if(stil===5){fenster(x+5,y+50,118,150,{klar:1,rahmen:'#59626a',bank:'#59626a'})}
    else if(stil===6){if(j===0)fenster(x+8,y+44,112,60,{klar:1,rahmen:'#5a6166',bank:'#5a6166'})}
    else if(stil===7)fenster(x+38,y+84,52,84,{kreuz:1,rahmen:'#fbfaf5',bank:'#4a3324'})}
  if(stil===7){g.strokeStyle='#4b3424';g.lineWidth=13;for(let j=0;j<4;j++){for(const y of[j*256+8,j*256+68,j*256+196]){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}for(let i=0;i<8;i++){for(const x of[i*128+4,i*128+28,i*128+100]){g.beginPath();g.moveTo(x,j*256);g.lineTo(x,j*256+256);g.stroke()}if(i%4===0||i%4===3){g.beginPath();g.moveTo(i*128+28,j*256+200);g.lineTo(i*128+100,j*256+252);g.stroke()}}}}
  if(stil!==2&&stil!==4)korn(g,W,H,r,9);
  return{map:tex(c),em:tex(e),rm:tex(m,{srgb:false})}}
const LADEN=[['Bäckerei','#7a3b12','#fff'],['Apotheke','#fff','#c4161c'],['Café','#2c4a3b','#f6ecd2'],['Friseur','#1c1c1f','#fff'],['Blumen','#3a7a3f','#fff'],['Optik','#123a6b','#fff'],['Kiosk','#e6b800','#111'],['Pizzeria','#9d1c1c','#fff'],['Bücher','#5a2d2d','#f2e6d0'],['Schuhe','#333','#ffd27a'],['Reisebüro','#0a7ea4','#fff'],['Imbiss','#c8511b','#fff'],['Eiscafé','#d98ca6','#fff'],['Fahrräder','#25543a','#fff'],['Schreibwaren','#41407a','#fff'],['Reinigung','#4c8fb8','#fff']];
export function laeden(){const[c,g]=cv(2048,512),[e,ge]=cv(1024,256),[m,gm]=cv(1024,256),r=rng(77);gm.fillStyle='rgb(0,210,0)';gm.fillRect(0,0,1024,256);ge.fillStyle='#000';ge.fillRect(0,0,1024,256);
  LADEN.forEach((l,i)=>{const x=(i%8)*256,y=(i>>3)*256;g.fillStyle=['#d9d4c7','#c9c9c6','#bcb3a3','#e2ddd0'][i%4];g.fillRect(x,y,256,256);g.fillStyle=l[1];g.fillRect(x+8,y+20,240,50);g.fillStyle=l[2];g.font='600 34px "Barlow Condensed",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(l[0],x+128,y+46);
    const q=g.createLinearGradient(x,y+80,x+200,y+230);q.addColorStop(0,'#3d4348');q.addColorStop(1,'#6e6757');g.fillStyle=q;g.fillRect(x+14,y+84,150,140);g.fillRect(x+178,y+84,62,166);
    for(let k=0;k<16;k++){g.fillStyle=`hsla(${r()*360},35%,${35+r()*35}%,.8)`;g.fillRect(x+20+r()*130,y+150+r()*55,8+r()*14,10+r()*16)}g.fillStyle='#2c2c2c';g.fillRect(x+14,y+224,150,5);g.fillRect(x+10,y+80,4,150);g.fillRect(x+164,y+80,4,150);g.fillRect(x+174,y+80,4,172);g.fillRect(x+240,y+80,4,172);g.fillRect(x+90,y+84,4,140);
    ge.fillStyle='#ffe2b0';ge.globalAlpha=.75;{const q2=ge.createLinearGradient(0,(y+84)/2,0,(y+250)/2);q2.addColorStop(0,'#fff0cf');q2.addColorStop(.5,'#b98f58');q2.addColorStop(1,'#5a4128');ge.fillStyle=q2}ge.fillRect((x+14)/2,(y+84)/2,75,70);ge.fillRect((x+178)/2,(y+84)/2,31,83);ge.globalAlpha=.8;for(let k=0;k<14;k++){ge.fillStyle=`hsl(${r()*360},40%,${12+r()*35}%)`;ge.fillRect((x+20+r()*130)/2,(y+150+r()*50)/2,5+r()*7,6+r()*9)}ge.fillStyle='#1a1510';ge.fillRect((x+90)/2,(y+84)/2,2,70);ge.globalAlpha=1;ge.fillStyle=l[2]==='#111'?l[1]:l[2];ge.font='600 17px "Barlow Condensed",sans-serif';ge.textAlign='center';ge.textBaseline='middle';ge.fillText(l[0],(x+128)/2,(y+46)/2);
    gm.fillStyle='rgb(0,20,90)';gm.fillRect((x+14)/2,(y+84)/2,75,70);gm.fillRect((x+178)/2,(y+84)/2,31,83)});
  return{map:tex(c),em:tex(e),rm:tex(m,{srgb:false})}}
export function laub(art){const[c,g]=cv(256,256),r=rng(200+art);g.clearRect(0,0,256,256);
  if(art===1){g.strokeStyle='#6b5a4c';for(let i=0;i<30;i++){let x=128+(r()-.5)*60,y=250,a=-1.57+(r()-.5)*1.7;g.lineWidth=3;for(let k=0;k<9;k++){g.beginPath();g.moveTo(x,y);x+=Math.cos(a)*24;y+=Math.sin(a)*24;a+=(r()-.5)*.8;g.lineTo(x,y);g.stroke();g.lineWidth*=.8}}}
  else if(art===2){for(let i=0;i<900;i++){const y=r()*r()*250,w=(256-y)*.0+128*(1-y/270),x=128+(r()-.5)*2*w*.95;const v=.55+r()*.6;g.strokeStyle=`rgb(${60*v|0},${88*v|0},${58*v|0})`;g.lineWidth=2.4;g.beginPath();g.moveTo(x,250-y);g.lineTo(x+(x-128)*.10+(r()-.5)*8,250-y+13);g.stroke()}}
  else for(let i=0;i<420;i++){const a=r()*6.28,q=Math.sqrt(r())*112,x=128+Math.cos(a)*q,y=128+Math.sin(a)*q,v=.68+r()*.5;g.fillStyle=`rgb(${190*v|0},${198*v|0},${150*v|0})`;g.save();g.translate(x,y);g.rotate(r()*6.28);g.beginPath();g.ellipse(0,0,9+r()*5,4.5+r()*3,0,0,6.28);g.fill();g.restore()}
  const t=tex(c,{rep:false});return t}
export function glow(){const[c,g]=cv(128,128);const q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.18,'rgba(255,255,255,.55)');q.addColorStop(.5,'rgba(255,255,255,.12)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,128,128);return tex(c,{rep:false})}
// Matrixanzeige
export function matrix(ctx,x,y,w,h,text,{an='#ffb52e',aus='#1a1712',bg='#0b0b0a',dot=4,font=null,align='center',px=null}={}){
  const nx=Math.floor(w/dot),ny=Math.floor(h/dot),[c,g]=matrix._c||(matrix._c=cv(400,80));g.fillStyle='#000';g.fillRect(0,0,400,80);g.fillStyle='#fff';let fs=px||Math.floor(ny*1.12);g.textBaseline='middle';
  do{g.font=font?font.replace('$',fs):`700 ${fs}px "Barlow Condensed",sans-serif`;if(g.measureText(text).width<=nx-2)break;fs--}while(fs>6);
  g.textAlign=align;g.fillText(text,align==='center'?nx/2:1,ny/2+.8);const d=g.getImageData(0,0,nx,ny).data;ctx.fillStyle=bg;ctx.fillRect(x,y,w,h);
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){ctx.fillStyle=d[(j*nx+i)*4]>105?an:aus;ctx.beginPath();ctx.arc(x+(i+.5)*dot,y+(j+.5)*dot,dot*.42,0,6.3);ctx.fill()}}
// Schilder-Atlas
export class Atlas{constructor(w=2048,h=2048){[this.c,this.g]=cv(w,h);this.w=w;this.h=h;this.x=0;this.y=0;this.row=0;this.m=new Map();this.g.fillStyle='#444';this.g.fillRect(0,0,w,h);this.t=tex(this.c,{rep:false})}
  get(key,w,h,draw){let q=this.m.get(key);if(q)return q;if(this.x+w>this.w){this.x=0;this.y+=this.row+4;this.row=0}if(this.y+h>this.h){this.y=0;this.x=0}
    this.g.save();this.g.translate(this.x,this.y);this.g.beginPath();this.g.rect(0,0,w,h);this.g.clip();draw(this.g,w,h);this.g.restore();
    q={u0:(this.x+1)/this.w,u1:(this.x+w-1)/this.w,v1:1-(this.y+1)/this.h,v0:1-(this.y+h-1)/this.h};this.x+=w+4;this.row=Math.max(this.row,h);this.m.set(key,q);this.t.needsUpdate=true;return q}}

export function waldboden(jz){const[c,g]=cv(512,512),r=rng(31);const F=jz==='schnee'?['#e9eef1','#dfe6ea','#c9cdc9']:jz==='sommer'?['#59603a','#6b6a42','#4a5230']:['#7a5f40','#8f6b3e','#5d4b34'];g.fillStyle=F[0];g.fillRect(0,0,512,512);for(let i=0;i<5200;i++){g.fillStyle=F[r()*3|0];g.globalAlpha=.35+r()*.5;g.beginPath();g.ellipse(r()*512,r()*512,2+r()*5,1.5+r()*3,r()*3,0,7);g.fill()}g.globalAlpha=1;korn(g,512,512,r,20);return tex(c)}
