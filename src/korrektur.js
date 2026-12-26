// Korrekturen aus dem Streckeneditor: Liste kleiner Änderungen, die vor dem Aufbau auf eine Kopie der Streckendatenbank angewendet wird
const {cos,sin,PI,max,min,abs,round,hypot,atan2}=Math;const cl=(x,a,b)=>x<a?a:x>b?b:x,gl=t=>.5-.5*cos(PI*cl(t,0,1));
export const ARTEN={gleis:'Gleis verschieben',glatt:'Kurve ausrunden',hoehe:'Höhe ändern',tempo:'Tempo',oberbau:'Gleisoberfläche',steig:'Bahnsteig',halt:'Halteposition',signalneu:'Signal setzen',signalweg:'Signal entfernen',signalver:'Signal verschieben',signalbild:'Signalbilder ändern',la:'Langsamfahrstelle',weicheneu:'Weiche und Gleis bauen',weicheweg:'Weiche entfernen',weichever:'Weiche verschieben',mastweg:'Mast entfernen',draht:'Fahrdrahthöhe',hausneu:'Gebäude setzen',hausweg:'Gebäude entfernen',tunnel:'Tunnelmund verschieben',brueckeneu:'Brücke setzen',brueckeweg:'Brücke entfernen',baumneu:'Baum setzen',baumweg:'Bewuchs entfernen'};
export function gueltig(k){return k&&typeof k==='object'&&k.o in ARTEN&&Object.values(k).every(v=>typeof v==='number'?isFinite(v):typeof v==='string'?v.length<60:typeof v==='boolean')}
export function anwenden(D0,liste){if(!liste||!liste.length)return D0;const D={...D0,gl:{1:D0.gl[1].map(p=>p.slice()),'-1':D0.gl[-1].map(p=>p.slice())},lim:{1:D0.lim[1].map(p=>p.slice()),'-1':D0.lim[-1].map(p=>p.slice())},tunnel:{1:[...D0.tunnel[1]],'-1':[...D0.tunnel[-1]]},halte:D0.halte.map(h=>({...h,1:[...h[1]],'-1':[...h[-1]]})),weichen:[...D0.weichen],netz:[...D0.netz],sig:[...D0.sig],haeuser:[...D0.haeuser],ha:[...D0.ha],baum:[...D0.baum],dh:[],ob:[],hp:[],ml:[],draht:[],sk:[],la:[],br:[],brw:[],bw:[]};
  for(const k of liste){if(!gueltig(k))continue;const P=k.d&&D.gl[k.d],n=P&&P.length;const R=(i)=>{const a=P[max(0,i-1)],b=P[min(n-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/l,(b[0]-a[0])/l]};
    if(k.o==='gleis'){const c=k.u/2,r=max(6,k.r/2),N=[];for(let i=max(1,Math.ceil(c-r));i<=min(n-2,c+r);i++)N.push([i,R(i),gl(1-abs(i-c)/r)*k.dq]);for(const[i,q,w]of N){P[i][0]+=q[0]*w;P[i][1]+=q[1]*w}}
    else if(k.o==='glatt'){const a=max(3,round((k.u-k.r)/2)),b=min(n-4,round((k.u+k.r)/2));for(let t=0;t<30;t++)for(const f of[.5,-.51]){const q=[];for(let i=a;i<=b;i++)q.push([(P[i-1][0]+P[i+1][0])/2-P[i][0],(P[i-1][1]+P[i+1][1])/2-P[i][1]]);for(let i=a;i<=b;i++){const w=min(1,(i-a)/8,(b-i)/8)*f;P[i][0]+=q[i-a][0]*w;P[i][1]+=q[i-a][1]*w}}}
    else if(k.o==='hoehe')D.dh.push(k);
    else if(k.o==='tempo'){const L=D.lim[k.d],v=u=>{let x=0;for(const q of L)if(q[0]<=u)x=q[1];return x};const nach=v(k.e);D.lim[k.d]=[...L.filter(q=>q[0]<k.a),[k.a,k.v],[k.e,nach],...L.filter(q=>q[0]>k.e)].sort((a,b)=>a[0]-b[0])}
    else if(k.o==='oberbau')D.ob.push(k);
    else if(k.o==='steig'){const h=D.halte[k.i];if(h)h[k.d]=[k.a,k.e,k.seite<0?-1:1,k.b+1.2]}
    else if(k.o==='halt')D.hp.push(k);
    else if(k.o==='signalneu')D.sig.push([k.d,k.u,k.art==='h'?'h':'f',k.ref||'',k.art==='h'?'':k.b||'014',1]);
    else if(k.o==='signalver'||k.o==='signalbild'||k.o==='signalweg'&&k.id)D.sk.push(k);else if(k.o==='la')D.la.push(k);
    else if(k.o==='signalweg')D.sig=D.sig.filter(q=>!(q[0]===k.d&&abs(q[1]-k.u)<6));
    else if(k.o==='weicheneu'){const i=round(k.u/2),e=round(k.bis/2),m=k.seite<0?-1:1,p=[];if(i<2||e<=i+12||e>n-3)continue;for(let j=i;j<=e;j++){const q=R(j),w=m*3.1*gl(min((j-i)/14,k.verb?(e-j)/14:1));p.push([P[j][0]+q[0]*w,P[j][1]+q[1]*w])}D.netz.push(['siding',0,0,20,'',p]);D.weichen.push([k.nr||'neu',P[i][0],P[i][1],k.d,k.u,k.d>0||k.d<0?1:0,m,1,'Nebengleis']);if(k.verb)D.weichen.push([(k.nr||'neu')+'b',P[e][0],P[e][1],k.d,k.bis,0,m,1,'Nebengleis'])}
    else if(k.o==='weicheweg')D.weichen=D.weichen.filter(w=>!(w[3]===k.d&&abs(w[4]-k.u)<4));
    else if(k.o==='weichever')D.weichen=D.weichen.map(w=>{if(!(w[3]===k.d&&abs(w[4]-k.u)<4))return w;const i=cl(round((k.u+k.du)/2),0,n-1),x=w.slice();x[1]=P[i][0];x[2]=P[i][1];x[4]=k.u+k.du;return x});
    else if(k.o==='mastweg')D.ml.push(k.s);else if(k.o==='draht')D.draht.push(k);
    else if(k.o==='hausneu'){const c=cos(k.h||0),s=sin(k.h||0),e=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>`${round((k.x+c*a*k.l/2-s*b*k.w/2)*10)},${round((k.z+s*a*k.l/2+c*b*k.w/2)*10)}`);D.haeuser.push('h'+e.join(' '));D.ha.push([D.haeuser.length-1,k.g||2,k.dach||'s',''])}
    else if(k.o==='hausweg'){let b=-1,m=1e9;D.haeuser.forEach((z,i)=>{if(!z)return;const[x,y]=z.slice(1).split(' ',1)[0].split(',').map(v=>v/10);const e=hypot(x-k.x,y-k.z);if(e<60){const p=z.slice(1).split(' ').map(q=>q.split(',').map(v=>v/10)),cx=p.reduce((s,q)=>s+q[0],0)/p.length,cz=p.reduce((s,q)=>s+q[1],0)/p.length,f=hypot(cx-k.x,cz-k.z);if(f<m){m=f;b=i}}});if(b>=0&&m<25)D.haeuser[b]='h0,0 1,0 1,1'}
    else if(k.o==='tunnel')D.tunnel[k.d][k.k]+=k.du;
    else if(k.o==='brueckeneu')D.br.push(k);else if(k.o==='brueckeweg')D.brw.push(k.s);
    else if(k.o==='baumneu')D.baum.push([k.x,k.z]);else if(k.o==='baumweg')D.bw.push(k)}
  return D}
