// Ausstattung der Tunnelröhren: Schalungsbeton mit Fugen und Wasserspuren, Kabelpritschen, Notgehweg mit Handlauf, Fluchtwegschilder, Leuchten, Mittelstützen,
// Löschwasserleitung, Notruf, Betriebsräume und Aufhängung der Fahrleitung. Nach dem üblichen Bild deutscher Stadtbahntunnel in offener Bauweise, für Bielefeld im Einzelnen nicht belegt
import * as TX from './textures.js';import {rng,clamp} from './route.js';import {W} from './geo.js';
const {cos,sin,abs,min,max,round,floor,PI}=Math;const {cv,tex}=TX;
export function tunnelMaterial(mat,U){
  mat.utw=U({roughness:.9,map:(()=>{const w=2048,h=1024,[c,g]=cv(w,h),r=rng(61);g.fillStyle='#a9a69e';g.fillRect(0,0,w,h);// 10,4 m mal 5,2 m
    const I=g.getImageData(0,0,w,h),d=I.data;for(let k=0;k<d.length;k+=4){const v=(r()-.5)*17;d[k]+=v;d[k+1]+=v;d[k+2]+=v}g.putImageData(I,0,0);
    // Schaltafeln mit eigener Tönung, Fugen und Ankerlöchern
    for(let x=0;x<8;x++)for(let y=0;y<2;y++){const v=r()*26-13|0;g.fillStyle=v>0?`rgba(255,252,244,${v/150})`:`rgba(38,36,32,${-v/130})`;g.fillRect(x*256,y*512,256,512);g.fillStyle='rgba(46,43,38,.42)';g.fillRect(x*256,y*512,2,512);g.fillRect(x*256,y*512,256,2);g.fillStyle='rgba(235,232,222,.20)';g.fillRect(x*256+2,y*512,1.5,512);for(const a of[52,204])for(const b of[90,300,440]){g.fillStyle='rgba(40,37,33,.62)';g.beginPath();g.arc(x*256+a,y*512+b,4.6,0,7);g.fill();g.fillStyle='rgba(225,220,208,.28)';g.beginPath();g.arc(x*256+a+1,y*512+b+2,2.4,0,7);g.fill()}}
    const wolke=(x,y,a,b,f)=>{for(const X of[x,x-w,x+w]){const G=g.createRadialGradient(0,0,0,0,0,1);G.addColorStop(0,f);G.addColorStop(1,f.replace(/[\d.]+\)$/,'0)'));g.save();g.translate(X,y);g.scale(a,b);g.fillStyle=G;g.beginPath();g.arc(0,0,1,0,7);g.fill();g.restore()}};
    for(let i=0;i<70;i++)wolke(r()*w,r()*h,60+r()*190,30+r()*130,r()<.6?'rgba(54,49,42,.10)':'rgba(240,236,224,.09)');
    // Bremsstaub unten und oben, Dehnfuge, Rostfahnen und Kalkfahnen
    let G=g.createLinearGradient(0,h,0,h-330);G.addColorStop(0,'rgba(42,34,26,.62)');G.addColorStop(1,'rgba(42,34,26,0)');g.fillStyle=G;g.fillRect(0,h-330,w,330);G=g.createLinearGradient(0,0,0,170);G.addColorStop(0,'rgba(30,28,26,.40)');G.addColorStop(1,'rgba(30,28,26,0)');g.fillStyle=G;g.fillRect(0,0,w,170);
    for(let i=0;i<46;i++){const x=r()*w,y=r()*h*.6,l=90+r()*430,b=3+r()*15,ka=r()<.45;const F=g.createLinearGradient(0,y,0,y+l);const f=ka?'226,222,210':r()<.4?'104,62,34':'48,44,38';F.addColorStop(0,`rgba(${f},0)`);F.addColorStop(.12,`rgba(${f},${.16+r()*.22})`);F.addColorStop(1,`rgba(${f},0)`);g.fillStyle=F;g.beginPath();g.moveTo(x,y);g.lineTo(x+b,y);g.lineTo(x+b*(.4+r()*.5),y+l);g.lineTo(x+b*.2,y+l);g.fill()}
    g.fillStyle='rgba(22,20,18,.86)';g.fillRect(0,0,7,h);g.fillStyle='rgba(214,210,198,.30)';g.fillRect(7,0,3,h);for(let i=0;i<9;i++)wolke(4,r()*h,16+r()*30,60+r()*180,'rgba(214,208,194,.22)');return tex(c)})()});
  mat.ukab=U({color:'#34342f',roughness:.7});mat.ustahl=U({color:'#5c6063',roughness:.5});mat.uhell=U({color:'#a9a9a2',roughness:.6});mat.urot=U({color:'#8e1c15',roughness:.55});mat.udunk=U({color:'#15161a',roughness:.8})}
// Schild mit laufender Person, Pfeilen und Entfernungen zu beiden Ausgängen
const flucht=(A,a,b)=>A.get('fl'+a+'_'+b,192,64,g=>{g.fillStyle='#0b7a3b';g.fillRect(0,0,192,64);g.strokeStyle='#eaf6ee';g.lineWidth=2.5;g.strokeRect(3,3,186,58);g.fillStyle='#f4fbf6';g.strokeStyle='#f4fbf6';g.beginPath();g.arc(99,17,5,0,7);g.fill();g.lineWidth=5;g.lineCap='round';for(const[x,y,X,Y]of[[97,24,92,38],[92,38,100,46],[100,46,97,55],[92,38,84,45],[84,45,75,45],[96,26,106,32],[106,32,112,28],[95,26,86,31]]){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}for(const[m,x]of[[-1,20],[1,172]]){g.beginPath();g.moveTo(x+m*10,20);g.lineTo(x-m*4,11);g.lineTo(x-m*4,29);g.fill();g.fillRect(m<0?x+3:x-14,17,11,6)}g.font='700 22px "Barlow Condensed",sans-serif';g.textAlign='center';g.fillText(a+' m',34,52);g.fillText(b+' m',158,52)});
const tafel=(A,t)=>A.get('tk'+t,96,64,g=>{g.fillStyle='#f3f2ea';g.fillRect(0,0,96,64);g.strokeStyle='#17191b';g.lineWidth=3;g.strokeRect(3,3,90,58);g.fillStyle='#17191b';g.font='700 38px "Barlow Condensed",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,48,35)});
const tuer=(A,t)=>A.get('tt'+t,96,160,g=>{g.fillStyle='#5d666b';g.fillRect(0,0,96,160);g.fillStyle='#4c5458';g.fillRect(0,0,96,5);g.fillRect(0,0,5,160);g.fillRect(91,0,5,160);g.fillStyle='#737c81';g.fillRect(9,10,78,1.5);g.fillStyle='#1c1f21';g.fillRect(76,82,10,5);g.fillRect(74,78,5,14);g.fillStyle='#f0c419';g.beginPath();g.moveTo(48,34);g.lineTo(64,62);g.lineTo(32,62);g.fill();g.fillStyle='#17191b';g.font='700 21px Barlow';g.textAlign='center';g.fillText('⚡',48,59);g.fillStyle='#e9ece9';g.fillRect(24,72,48,14);g.fillStyle='#17191b';g.font='600 11px Barlow';g.fillText(t,48,83)});
// Ein Teilstück von 2 m. T: Gleis G, i Beginn, A,B Lagen, ha,hb Helligkeit, wl,wr Wände, ol,or offene Seiten
export function tunnelTeil(welt,b,T){const{G,d,i,j,A,B,ha,hb,wl,wr,ol,or}=T,at=welt.atlas;const P=(o,q,y)=>[o.x+cos(o.h)*q,o.y+y,o.z+sin(o.h)*q];
  // Streifen zwischen zwei Längslinien, Normale quer/hoch
  const S=(m,q0,y0,q1,y1,n,f)=>{const M=b(m),nx=cos(A.h)*n[0],nz=sin(A.h)*n[0],k=M.i.length,a=M.v(...P(A,q0[0],y0),nx,n[1],nz,0,i/2,f.map(v=>v*ha));M.v(...P(A,q1[0],y1),nx,n[1],nz,.2,i/2,f.map(v=>v*ha));M.v(...P(B,q1[1],y1),nx,n[1],nz,.2,j/2,f.map(v=>v*hb));M.v(...P(B,q0[1],y0),nx,n[1],nz,0,j/2,f.map(v=>v*hb));M.i.push(a,a+1,a+2,a,a+2,a+3);M.richte(k)};
  const box=(m,q,y,w,h,l,f)=>{const p=P(A,q,y);b(m).box(p[0],p[1],p[2],w,h,l,A.h,f.map(v=>v*max(ha,.004)),{boden:1})};const hw=(w,m,e)=>[m*(w[i]-e),m*(w[j]-e)];
  const K=[[wl,ol,-1],[wr,or,1]];let geh=0;for(const[w,o,m]of K)if(!o[i]&&!o[j]){
    // Kabelpritschen in zwei Lagen, davor drei Kabel
    for(const y of[2.05,2.42]){S('ustahl',hw(w,m,.02),y,hw(w,m,.30),y,[0,1],[.55,.56,.57]);S('ustahl',hw(w,m,.30),y-.05,hw(w,m,.30),y+.02,[-m,0],[.75,.76,.78]);for(const e of[.07,.14,.215]){S('ukab',hw(w,m,e-.03),y+.055,hw(w,m,e+.03),y+.055,[0,1],[.6,.6,.58]);S('ukab',hw(w,m,e+.03),y+.005,hw(w,m,e+.03),y+.055,[-m,.2],[.6,.6,.58])}if(i%4<2)box('ustahl',m*(w[i]-.16),y-.10,.30,.05,.05,[.6,.6,.62])}
    // Funkkabel unter der Decke
    S('ukab',hw(w,m,.10),4.52,hw(w,m,.16),4.52,[0,-1],[.5,.5,.5]);S('ukab',hw(w,m,.16),4.52,hw(w,m,.16),4.57,[-m,0],[.6,.6,.6]);
    const seite=m===(or[i]?-1:1);
    if(seite&&w[i]>2.05&&w[j]>2.05){geh=m;// Notgehweg mit Handlauf
      S('ub',hw(w,m,0),.16,[m*1.50,m*1.50],.16,[0,1],[.80,.79,.76]);S('ub',[m*1.50,m*1.50],-.16,[m*1.50,m*1.50],.16,[-m,0],[.62,.61,.58]);S('uhell',[m*1.50,m*1.50],.163,[m*1.56,m*1.56],.163,[0,1],[.95,.93,.70]);S('uhell',hw(w,m,.06),1.13,hw(w,m,.10),1.13,[0,1],[.95,.88,.45]);S('uhell',hw(w,m,.10),1.09,hw(w,m,.10),1.13,[-m,0],[.95,.88,.45]);if(i%4<2)box('ustahl',m*(w[i]-.05),1.07,.10,.04,.05,[.6,.6,.6])}
    else if(!seite){S('urot',hw(w,m,.05),.56,hw(w,m,.17),.56,[0,1],[1,1,1]);S('urot',hw(w,m,.17),.44,hw(w,m,.17),.56,[-m,0],[1,1,1]);if(i%6<2)box('ustahl',m*(w[i]-.10),.38,.22,.05,.06,[.6,.6,.6]);if(i%80<2){box('urot',m*(w[i]-.14),.40,.26,.34,.30,[1,1,1]);box('ustahl',m*(w[i]-.32),.50,.10,.12,.12,[.9,.9,.9])}}
    // Leuchten: im Betrieb aus, helle Wanne
    if(i%12===6||i%12===7){box('uhell',m*(w[i]-.09),3.12,.13,.11,1.30,[.9,.9,.88]);box('ustahl',m*(w[i]-.05),3.22,.10,.04,1.34,[.6,.6,.62])}
    const h=A.h+(m>0?PI/2:-PI/2),r=[cos(h),sin(h)],vor=(e,y)=>{const p=P(A,m*(w[i]-e),y);return p};
    if(i%26<2&&T.aus){const p=vor(.13,1.62),[a,z]=T.aus;box('ustahl',m*(w[i]-.06),1.60,.10,.36,1.02,[.35,.36,.36]);const L=a!==null&&z!==null;const v=x=>5*round(x/5);welt.schildQ(b,p[0],p[1],p[2],h,.98,.33,flucht(at,m>0?v(a):v(z),m>0?v(z):v(a)),'uschild')}
    if(i%100<2){const p=vor(.05,2.92);welt.schildQ(b,p[0],p[1],p[2],h,.48,.32,tafel(at,(T.s/1000).toFixed(1).replace('.',',')),'uschild')}
    // Notruf mit blauem Licht, Tür zu einem Betriebsraum
    if((i+34)%150<2){box('urot',m*(w[i]-.13),1.25,.24,.52,.40,[1,1,1]);const p=vor(.13,1.98);b('uw').box(p[0],p[1],p[2],.12,.12,.12,A.h,[.05,.16,.85],{boden:1})}
    if((i+90)%180<2){const p=vor(.03,.16);welt.schildQ(b,p[0],p[1],p[2],h,1.05,2.05,tuer(at,'Technik'),'ut')}}
    else if(m>0&&d>0&&or[i]&&or[j]&&wr[i]>1.62&&wr[i]<3.4&&i%8<2){// Mittelstützen zwischen zwei Gleisen im gemeinsamen Raum
      const f=[.86,.85,.82];box('ub',m*wr[i],-.2,.34,5.2,.62,f);box('uhell',m*wr[i],.95,.36,.10,.64,[.95,.85,.20])}
  // Aufhängung der Fahrleitung
  if(i%10<2){box('ustahl',0,4.72,.05,.30,.05,[.7,.7,.72]);box('ustahl',0,4.68,.34,.045,.06,[.7,.7,.72]);box('ukab',0,4.74,.09,.12,.09,[.5,.3,.2])}
  // Unterzug an der Dehnfuge
  if(i%62<2)for(const q of[0])box('ub',(wr[i]-wl[i])/2,4.86,wl[i]+wr[i],.16,.5,[.7,.69,.66])}
