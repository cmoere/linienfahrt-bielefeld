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
  // Viereck mit Standard-Textur
  q(a,b,c,d,col=W,u=1,v=1){this.quad(a,b,c,d,[0,0],[u,0],[u,v],[0,v],col)}
  // Platte: Viereck mit Dicke entgegen der Normalen
  platte(a,b,c,d,t,col=W,rand=col,uv=1){const e1=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],e2=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];const n=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]],l=Math.hypot(...n)||1;const m=p=>[p[0]-n[0]/l*t,p[1]-n[1]/l*t,p[2]-n[2]/l*t],A=m(a),B=m(b),C=m(c),D=m(d);this.q(a,b,c,d,col,uv,uv);this.q(B,A,D,C,rand);this.q(A,B,b,a,rand);this.q(B,C,c,b,rand);this.q(C,D,d,c,rand);this.q(D,A,a,d,rand)}
  // Umlaufsinn der Dreiecke ab Index k an die Normalen anpassen
  richte(k){const P=this.p,N=this.n,I=this.i;for(;k<I.length;k+=3){const a=I[k]*3,b=I[k+1]*3,c=I[k+2]*3;const ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2];if((uy*vz-uz*vy)*N[a]+(uz*vx-ux*vz)*N[a+1]+(ux*vy-uy*vx)*N[a+2]<0){const t=I[k+1];I[k+1]=I[k+2];I[k+2]=t}}}
  // Rohr zwischen zwei Punkten
  rohr(p,q,r,n=8,col=W,deckel=0){const d=new THREE.Vector3(q[0]-p[0],q[1]-p[1],q[2]-p[2]),l=d.length()||1;d.divideScalar(l);const a=Math.abs(d.y)>.9?new THREE.Vector3(1,0,0):new THREE.Vector3(0,1,0),u=new THREE.Vector3().crossVectors(d,a).normalize(),w=new THREE.Vector3().crossVectors(d,u);const ii=this.i.length;let i0=this.p.length/3;for(let k=0;k<=n;k++){const t=k/n*Math.PI*2,c=Math.cos(t),s=Math.sin(t),nx=u.x*c+w.x*s,ny=u.y*c+w.y*s,nz=u.z*c+w.z*s;this.v(p[0]+nx*r,p[1]+ny*r,p[2]+nz*r,nx,ny,nz,k/n,0,col);this.v(q[0]+nx*r,q[1]+ny*r,q[2]+nz*r,nx,ny,nz,k/n,l,col)}for(let k=0;k<n;k++){const i=i0+k*2;this.i.push(i,i+1,i+3,i,i+3,i+2)}this.richte(ii);if(deckel){this.scheibe(q,[d.x,d.y,d.z],r,n,col);this.scheibe(p,[-d.x,-d.y,-d.z],r,n,col)}}
  zug(P,r,n,col){for(let i=0;i<P.length-1;i++)this.rohr(P[i],P[i+1],r,n,col)}
  // Kreisscheibe mit Normale
  scheibe(m,n,r,k,col,r0=0){const d=new THREE.Vector3(...n).normalize(),a=Math.abs(d.y)>.9?new THREE.Vector3(1,0,0):new THREE.Vector3(0,1,0),u=new THREE.Vector3().crossVectors(d,a).normalize(),w=new THREE.Vector3().crossVectors(d,u);const ii=this.i.length,i0=this.p.length/3;const P=(t,q)=>{const c=Math.cos(t),s=Math.sin(t);return this.v(m[0]+(u.x*c+w.x*s)*q,m[1]+(u.y*c+w.y*s)*q,m[2]+(u.z*c+w.z*s)*q,d.x,d.y,d.z,.5+c*.5*q/r,.5+s*.5*q/r,col)};for(let j=0;j<=k;j++){P(j/k*6.28319,r0);P(j/k*6.28319,r)}for(let j=0;j<k;j++){const i=i0+j*2;this.i.push(i,i+1,i+3,i,i+3,i+2)}this.richte(ii)}
  // Ebene Form mit Löchern, abgebildet über f(x,y) auf den Raum
  form(shape,f,n,col,seg=8){const g=new THREE.ShapeGeometry(shape,seg),P=g.attributes.position,ii=this.i.length,i0=this.p.length/3;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),q=f(x,y);this.v(q[0],q[1],q[2],n[0],n[1],n[2],x,y,col)}for(const k of g.index.array)this.i.push(i0+k);this.richte(ii);g.dispose()}
  geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));if(this.c4){const n=this.al.length,a=new Float32Array(n*4);for(let i=0;i<n;i++){a[i*4]=this.c[i*3];a[i*4+1]=this.c[i*3+1];a[i*4+2]=this.c[i*3+2];a[i*4+3]=this.al[i]}g.setAttribute('color',new THREE.BufferAttribute(a,4))}else g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setIndex(this.p.length/3>65535?new THREE.Uint32BufferAttribute(this.i,1):new THREE.Uint16BufferAttribute(this.i,1));return g}
}
export const C=(hex)=>{const c=new THREE.Color(hex);return[c.r,c.g,c.b]};
export const W=[1,1,1];

export const rundrecht=(x,y,w,h,r,art=THREE.Shape)=>{const s=new art(),a=x-w/2,b=y,c=x+w/2,d=y+h;s.moveTo(a+r,b);s.lineTo(c-r,b);s.absarc(c-r,b+r,r,-Math.PI/2,0,false);s.lineTo(c,d-r);s.absarc(c-r,d-r,r,0,Math.PI/2,false);s.lineTo(a+r,d);s.absarc(a+r,d-r,r,Math.PI/2,Math.PI,false);s.lineTo(a,b+r);s.absarc(a+r,b+r,r,Math.PI,Math.PI*1.5,false);return s};
