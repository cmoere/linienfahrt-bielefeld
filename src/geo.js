import * as THREE from 'three';
export class GB{ // Geometrie-Sammler
  constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[];this.al=[];this.c4=0}
  v(x,y,z,nx,ny,nz,u,v,c){this.p.push(x,y,z);this.n.push(nx,ny,nz);this.u.push(u,v);this.c.push(c[0],c[1],c[2]);if(c.length>3){this.c4=1;this.al.push(c[3])}else this.al.push(1);return this.p.length/3-1}
  quad(a,b,c,d,ua,ub,uc,ud,col){// gegen den Uhrzeigersinn
    const e1=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],e2=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];let nx=e1[1]*e2[2]-e1[2]*e2[1],ny=e1[2]*e2[0]-e1[0]*e2[2],nz=e1[0]*e2[1]-e1[1]*e2[0];const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
    const i=this.v(...a,nx,ny,nz,...ua,col);this.v(...b,nx,ny,nz,...ub,col);this.v(...c,nx,ny,nz,...uc,col);this.v(...d,nx,ny,nz,...ud,col);this.i.push(i,i+1,i+2,i,i+2,i+3)}
  tri(a,b,c,ua,ub,uc,col){const e1=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],e2=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];let nx=e1[1]*e2[2]-e1[2]*e2[1],ny=e1[2]*e2[0]-e1[0]*e2[2],nz=e1[0]*e2[1]-e1[1]*e2[0];const l=Math.hypot(nx,ny,nz)||1;const i=this.v(...a,nx/l,ny/l,nz/l,...ua,col);this.v(...b,nx/l,ny/l,nz/l,...ub,col);this.v(...c,nx/l,ny/l,nz/l,...uc,col);this.i.push(i,i+1,i+2)}
  // Quader: Mitte x,z ; Unterkante y ; Drehung über Vorwärtsvektor (fx,fz) ; w quer, l längs
  box(x,y,z,w,h,l,h0,col,o={}){const f=[Math.sin(h0),-Math.cos(h0)],r=[Math.cos(h0),Math.sin(h0)];const P=(a,b,c)=>[x+r[0]*a*w/2+f[0]*c*l/2,y+b*h,z+r[1]*a*w/2+f[1]*c*l/2];
    const s=o.uv||1,q=(a,b)=>[[0,0],[a*s,0],[a*s,b*s],[0,b*s]];
    const F=[[P(1,0,1),P(-1,0,1),P(-1,1,1),P(1,1,1),w,h],[P(-1,0,-1),P(1,0,-1),P(1,1,-1),P(-1,1,-1),w,h],[P(1,0,-1),P(1,0,1),P(1,1,1),P(1,1,-1),l,h],[P(-1,0,1),P(-1,0,-1),P(-1,1,-1),P(-1,1,1),l,h]];
    // Reihenfolge prüfen: Normalen nach außen
    for(const k of F){const u=q(k[4],k[5]);this.quad(k[0],k[1],k[2],k[3],u[0],u[1],u[2],u[3],col)}
    if(!o.ohneDach){const u=q(w,l);this.quad(P(-1,1,-1),P(1,1,-1),P(1,1,1),P(-1,1,1),u[0],u[1],u[2],u[3],col)}
    if(o.boden){const u=q(w,l);this.quad(P(-1,0,1),P(1,0,1),P(1,0,-1),P(-1,0,-1),u[0],u[1],u[2],u[3],col)}}
  zyl(x,y,z,r0,r1,h,n,col){for(let k=0;k<n;k++){const a=k/n*6.2832,b=(k+1)/n*6.2832,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);const i=this.v(x+ca*r0,y,z+sa*r0,ca,0,sa,k/n,0,col);this.v(x+cb*r0,y,z+sb*r0,cb,0,sb,(k+1)/n,0,col);this.v(x+cb*r1,y+h,z+sb*r1,cb,0,sb,(k+1)/n,h,col);this.v(x+ca*r1,y+h,z+sa*r1,ca,0,sa,k/n,h,col);this.i.push(i,i+2,i+1,i,i+3,i+2)}}
  geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));if(this.c4){const n=this.al.length,a=new Float32Array(n*4);for(let i=0;i<n;i++){a[i*4]=this.c[i*3];a[i*4+1]=this.c[i*3+1];a[i*4+2]=this.c[i*3+2];a[i*4+3]=this.al[i]}g.setAttribute('color',new THREE.BufferAttribute(a,4))}else g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setIndex(this.p.length/3>65535?new THREE.Uint32BufferAttribute(this.i,1):new THREE.Uint16BufferAttribute(this.i,1));return g}
}
export const C=(hex)=>{const c=new THREE.Color(hex);return[c.r,c.g,c.b]};
export const W=[1,1,1];
