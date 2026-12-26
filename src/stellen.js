// Zug auf ein Gleis stellen: Kästen über ihren Drehzapfen, Drehgestelle über ihren Achsen, danach Bälge und Kupplungen
const {atan2,atan,sin,cos,hypot,min,max,round}=Math;const clamp=(x,a,b)=>min(b,max(a,x));
const KL=1.9; // Abstand der Kupplungsgelenke zweier Wagen
export function stelleZug(z,uF,G,lehn=0,{nick=0,fern=0}={}){const A={},B={};let vor=null,vs=0;const W=z.winkel=[],V=z.versatz=[0];
  const setz=t1=>{const u=uF+vs,a=t1.rev?t1.z0+t1.len-t1.drehs[1]:t1.z0+t1.drehs[0],b=t1.rev?t1.z0+t1.len-t1.drehs[0]:t1.z0+t1.drehs[1];G.at(u-a,A);G.at(u-b,B);const dx=A.x-B.x,dz=A.z-B.z,l=hypot(dx,dz)||1,fx=dx/l,fz=dz/l,sl=(A.y-B.y)/l,g=t1.g;const c=G.c?(G.c[clamp(A.i,0,G.n-1)]+G.c[clamp(B.i,0,G.n-1)])/2:0,ro=c-lehn*(1+.12*sin(t1.z0));const ni=nick*(t1.kopf==='mitte'?0:.5);g.rotation.order='YXZ';
    if(t1.rev){g.rotation.y=atan2(fx,fz);g.rotation.x=-atan(sl)-ni;g.rotation.z=ro;g.position.set(B.x-fx*t1.drehs[0],B.y-sl*t1.drehs[0]+.012-ni*t1.len/2,B.z-fz*t1.drehs[0])}else{g.rotation.y=atan2(-fx,-fz);g.rotation.x=atan(sl)+ni;g.rotation.z=-ro;g.position.set(A.x+fx*t1.drehs[0],A.y+sl*t1.drehs[0]+.012+ni*t1.len/2,A.z+fz*t1.drehs[0])}
    t1.kurs=atan2(fx,-fz);t1.fx=fx;t1.fz=fz};
  // Kupplungsgelenk 0,6 m innerhalb des Wagenendes; vorn = Zugspitze
  const gel=(t,hinten)=>{const p=t.g.position,q=t.rev?-1:1,e=t.rev?(hinten?.6:t.len-.6):(hinten?t.len-.6:.6);return[p.x-q*t.fx*e,p.z-q*t.fz*e]};
  for(const t1 of z.teile){setz(t1);if(vor&&vor.wagen!==t1.wagen){for(let i=0;i<2;i++){const p=gel(vor,1),q=gel(t1,0);vs+=hypot(p[0]-q[0],p[1]-q[1])-KL;setz(t1)}V[t1.wagen]=vs}
    if(vor){let w=vor.kurs-t1.kurs;w=atan2(sin(w),cos(w));W.push({w,k:vor.wagen!==t1.wagen})}vor=t1}
  for(const D of z.dreh){const u=uF+(V[D.wagen]||0);G.at(u-D.z+D.a,A);G.at(u-D.z-D.a,B);const dx=A.x-B.x,dz=A.z-B.z,l=hypot(dx,dz)||1,g=D.g;const c=G.c?G.c[clamp(round(A.i||0),0,G.n-1)]:0;g.rotation.order='YXZ';g.rotation.set(atan((A.y-B.y)/l),atan2(-dx/l,-dz/l),-c);g.position.set((A.x+B.x)/2,(A.y+B.y)/2+.012,(A.z+B.z)/2);D.kurs=atan2(dx,-dz)}
  z.formen(fern)}
