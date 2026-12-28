// Anzeiger in der Spielwelt: Gehäuse, Halterung, Bildfläche. Nur Geräte in der Nähe existieren, entfernte werden seltener neu gezeichnet.
import {HB} from './haltestellen.js';import * as THREE from 'three';import {ledTextur,ledMaterial} from './led.js';import {malTft} from './dfi.js';
const {sin,cos,PI,hypot,max,min,floor,round}=Math;const WEITE=230;
export function ortAuf(w,g){const B=w.steig.find(b=>b.st.name===g.halt&&(b.st.mitte||b.d===g.d))||w.steig.find(b=>b.st.name===g.halt);if(!B)return null;const o=B.F(B.d===-g.d?-g.t:g.t),mit=(o.q0+o.q1)/2,se=B.p.seite,hin=B.st.mitte?mit:se>0?o.q1-.45:o.q0+.45;let q=(g.montage==='stele'||g.montage==='wand'?hin:mit)+(g.q||0);return{x:o.x+cos(o.h)*q,y:o.y+HB(B.st),z:o.z+sin(o.h)*q,h:o.h,q,hin,mit,u:B.st.u,inselig:B.st.mitte,se,rueck:q-hin}}
export function geo(w,g){const o=ortAuf(w,g);return o?{lon:8.5335+o.x/68504,lat:52.0235-o.z/111320,h:((o.h*180/PI)%360+360)%360}:null}
export class Dfi3D{
  constructor(S,F){this.S=S;this.F=F;this.g=new THREE.Group();S.g.add(this.g);this.m=new Map();this.fr=0;this.mt={g:new THREE.MeshStandardMaterial({color:'#23272a',roughness:.55,metalness:.25}),r:new THREE.MeshStandardMaterial({color:'#8b9296',roughness:.45,metalness:.6}),gl:new THREE.MeshStandardMaterial({color:'#0c0d0e',roughness:.15}),t:new THREE.MeshStandardMaterial({color:'#e6b800',roughness:.5}),s:new THREE.MeshStandardMaterial({color:'#15181a',roughness:.8})}}
  neu(){for(const[,q]of this.m)this.weg(q);this.m.clear();this.orte=null}
  weg(q){this.g.remove(q.g);q.g.traverse(o=>{if(o.geometry)o.geometry.dispose()});for(const s of q.s){s.tex.dispose();s.mat.dispose()}}
  baue(A){const g=A.g,M=A.M,o=ortAuf(this.S.w,g);if(!o)return null;const G=new THREE.Group(),mt=this.mt;const bx=(m,w,h,t,x,y,z)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,t),m);b.position.set(x,y,z);b.castShadow=false;G.add(b);return b};const yo=g.hoehe,ym=yo+M.ho/2;G.position.set(o.x,o.y,o.z);G.rotation.y=-o.h+(g.montage==='stele'?(o.se>0||o.inselig?-PI/2:PI/2):0)+(g.dreh||0)*PI/180;const S=[];
    bx(mt.g,M.b,M.ho,M.t,0,ym,0);for(const e of[1,-1]){bx(mt.r,.012,M.ho+.012,M.t+.012,e*M.b/2,ym,0);bx(mt.r,M.b+.02,.012,M.t+.012,0,ym+e*M.ho/2,0)}
    const pw=M.w?M.w*M.raster/1000:M.b-.05,ph=M.w?M.h*M.raster/1000:M.ho-.05,f=min(1,(M.b-.04)/pw,(M.ho-.03)/ph);for(let s=0;s<g.seiten;s++){const e=s?-1:1;let tex,mat,c=null;if(M.w){tex=ledTextur(A.m[s]);mat=ledMaterial(tex,M.w,M.h,{aus:'#1c1710'})}else{c=document.createElement('canvas');c.width=620;c.height=1060;tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;mat=new THREE.MeshBasicMaterial({map:tex})}const p=new THREE.Mesh(new THREE.PlaneGeometry(pw*f,ph*f),mat);p.position.set(0,ym,e*(M.t/2+.004));if(s)p.rotation.y=PI;G.add(p);if(M.w){bx(mt.s,.05,.010,.004,M.b/2-.07,yo+.013,e*(M.t/2+.001))}S.push({tex,mat,c,p})}
    // Lautsprecher, Lichtsensor, Halterung und Vorlesetaste
    if(g.laut)for(const e of[1,-1]){bx(mt.g,.16,.09,.09,e*(M.b/2-.12),yo-.045,0);for(let i=0;i<5;i++)bx(mt.s,.11,.004,.094,e*(M.b/2-.12),yo-.075+i*.014,0)}
    {const l=new THREE.Mesh(new THREE.SphereGeometry(.013,10,6),mt.gl);l.position.set(M.b/2-.05,yo+M.ho+.008,0);G.add(l)}
    let ta=null;const taste=(x,y,z,ry)=>{const k=bx(mt.t,.09,.13,.035,x,y,z);k.rotation.y=ry;const b=new THREE.Mesh(new THREE.CylinderGeometry(.021,.021,.02,18),mt.s);b.rotation.set(PI/2,0,ry);b.position.set(x+sin(ry)*.02,y-.02,z+cos(ry)*.02);G.add(b);ta=new THREE.Vector3(x,y,z)};
    if(g.montage==='haeng'||g.montage==='decke'){const l=g.montage==='decke'?.25:o.u?.9:1.1;for(const e of[1,-1])bx(mt.r,.035,l,.035,e*M.b*.33,yo+M.ho+l/2,0);if(g.vorlesen){bx(mt.r,.06,1.25,.06,0,.625,-1.2);taste(0,1.12,-1.2+.045,0)}}
    else if(g.montage==='stele'){bx(mt.g,M.b*.55,yo,.10,0,yo/2,0);bx(mt.r,M.b*.7,.03,.34,0,.015,0);if(g.vorlesen)taste(0,.80,.06,0)}
    else{const dx=-(o.q-o.hin);const mh=Math.abs(dx)<M.b/2+.05?yo:yo+M.ho+.06;bx(mt.r,.10,mh,.10,dx,mh/2,0);const l=Math.abs(dx)-M.b/2;if(l>.02)for(const y of[yo+.08,yo+M.ho-.08])bx(mt.r,l,.045,.045,Math.sign(dx)*(M.b/2+l/2),y,0);bx(mt.r,.22,.02,.22,dx,.01,0);if(g.vorlesen)taste(dx,1.12,.065,0)}
    G.traverse(x=>{x.matrixAutoUpdate=false;x.updateMatrix()});G.updateMatrixWorld(true);this.g.add(G);if(ta)ta.applyMatrix4(G.matrixWorld);return{g:G,s:S,A,o,ta}}
  // Vorlesetaste in Reichweite
  taste(x,z,r=1.7){let b=null;for(const q of this.m.values()){if(!q.ta)continue;const d=hypot(q.ta.x-x,q.ta.z-z);if(d<r&&(!b||d<b.d))b={d,A:q.A,q}}return b}
  up(dt,C,K,nacht){const c=this.S.cam.position;this.fr++;if(!this.orte){this.orte=[];for(const A of this.F.A.values()){const o=ortAuf(this.S.w,A.g);if(o)this.orte.push([A,o.x,o.z])}}
    if(this.fr%20===1){for(const[A,x,z]of this.orte){const d=hypot(x-c.x,z-c.z),da=this.m.get(A.g.id);if(d<WEITE&&!da){const q=this.baue(A);if(q)this.m.set(A.g.id,q)}else if(d>WEITE+30&&da){this.weg(da);this.m.delete(A.g.id)}}}
    let i=0;for(const q of this.m.values()){const d=hypot(q.o.x-c.x,q.o.z-c.z),n=d<45?1:d<90?3:d<150?10:30;if((this.fr+i++)%n)continue;const A=q.A,h=A.helligkeit(nacht)*(q.o.u?.62:1);q.s.forEach((s,k)=>{if(s.c){if(n===1&&this.fr%2)return;malTft(s.c.getContext('2d'),A,C,K);s.tex.needsUpdate=true;s.mat.color.setScalar(.35+.65*A.helligkeit(q.o.u?.5:nacht));return}
        // die abgewandte Seite braucht niemand
        const ri=(c.x-q.o.x)*-sin(q.o.h)+(c.z-q.o.z)*cos(q.o.h);if(q.A.g.montage!=='stele'&&(k?ri>1.5:ri<-1.5))return;A.bild(k,C,K);s.tex.needsUpdate=true;s.mat.uniforms.hell.value=h;s.mat.uniforms.tagl.value=q.o.u?.25:1-.9*nacht})}}
  ende(){this.neu();this.S.g.remove(this.g)}
}
