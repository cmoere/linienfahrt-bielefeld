// Umfeld der Endstelle Dürkopp Tor 6: Werkhalle nördlich des Gleises mit Sheddach, Verbindungsbrücke über dem Gleis, gepflasterter Platz, Wege in den Park.
// Grundrisse und Lage aus Stadtplan und Luftbild der Stadt Bielefeld (CC BY 4.0). Angenommen: Höhen, Fassaden, Farben, Beläge und Beleuchtung
import {W} from './geo.js';
const {sin,cos,abs,min,max,floor,round,hypot,atan2,PI}=Math;
export const HALLE='i'+[[527.1,388.1],[608.8,387.6],[609.0,414.3],[527.2,414.8]].map(q=>q.map(v=>round(v*10)).join(',')).join(' ');export const HALLE_ID=350000;
const S0=5042;// ab hier Platz statt Straße
export function*duerkopp(Wt,c,b){const R=Wt.R,CH=100,DS=2;const G=R.gl[1],c0=u=>max(0,min(Wt.nC-1,floor(G.S(u)/CH)));if(R.linie!=='3'&&R.linie!=='4')return;
  const q=R.nah(568,415,760);if(q&&max(0,min(Wt.nC-1,floor(q.i*DS/CH)))===c){const h=Wt.pol.flat().find(h=>h.i===HALLE_ID);if(h){yield;const y0=h.y,yT=h.y+h.H,ZG=[.80,.66,.56],ST=[.86,.84,.78];
      const wand=(m,x0,z0,x1,z1,a,e,cl,uv=.3)=>{const l=hypot(x1-x0,z1-z0);b(m).quad([x0,a,z0],[x1,a,z1],[x1,e,z1],[x0,e,z0],[0,0],[l*uv,0],[l*uv,(e-a)*uv],[0,(e-a)*uv],cl);b(m).quad([x1,a,z1],[x0,a,z0],[x0,e,z0],[x1,e,z1],[0,0],[l*uv,0],[l*uv,(e-a)*uv],[0,(e-a)*uv],cl)};
      const ka=(m,x,y,z,w,hh,l,cl)=>b(m).box(x,y,z,w,hh,l,0,cl,{boden:1});
      // Fassade zum Gleis und zum Vorplatz: Ziegelpfeiler, hohe Industriefenster mit Sprossen, Sockel und Gesims aus Putz
      const sued=z=>z,LX=81.8,n=14,f=LX/n;const zS=x=>414.8-(x-527.2)*.5/81.8;wand('ziegel',527.2,414.86,609,414.36,y0-.6,yT,ZG);wand('ziegel',527.02,414.8,527.02,388.1,y0-.6,yT,ZG);wand('ziegel',609.12,387.6,609.12,414.3,y0-.6,yT,ZG);
      for(let i=0;i<=n;i++){const x=527.2+i*f;ka('ziegel',x,y0-.4,zS(x)+.12,.62,h.H+.5,.34,ZG.map(v=>v*.93))}ka('beton',568.1,y0-.5,414.70,82.2,1.15,.34,ST);ka('beton',568.1,yT-.12,414.74,82.5,.34,.52,ST);
      const fen=(x,z,quer)=>{const w=3.9,hf=min(4.4,h.H-2.3),yb=y0+1.35;const p=(m,a,yy,t,ww,hh,cl)=>quer?ka(m,x+t,yy,z+a,.06,hh,ww,cl):ka(m,x+a,yy,z+t,ww,hh,.06,cl);p('fensterd2',0,yb,.02,w,hf,[.42,.50,.55]);for(let k=0;k<=5;k++)p('metall',-w/2+k*w/5,yb,.07,.07,hf,[.20,.24,.25]);for(let k=0;k<=5;k++)p('metall',0,yb+k*hf/5-.03,.075,w,.06,[.20,.24,.25]);p('beton',0,yb+hf,.09,w+.4,.24,ST);p('beton',0,yb-.14,.12,w+.3,.13,ST)};
      for(let i=0;i<n;i++){const x=527.2+(i+.5)*f;if(i===3||i===9){ka('metall',x,y0-.1,zS(x)+.05,3.3,3.5,.10,[.30,.36,.38]);for(const e of[-.82,.82])ka('fensterd2',x+e,y0+.9,zS(x)+.12,1.2,1.7,.06,[.42,.5,.55]);ka('beton',x,y0+3.4,zS(x)+.08,3.8,.26,.24,ST)}else fen(x,zS(x)+.06,0)}
      for(let i=0;i<5;i++)fen(609.18,391+i*5.1,1);
      // Sheddach: vier Reihen in Längsrichtung, senkrechte Glasflächen nach Norden, dahinter geneigte Dachflächen
      const N=4,zN=387.9,zR=414.4,d=(zR-zN)/N,H=2.7;for(let i=0;i<N;i++){yield;const a=zN+i*d,e=a+d;wand('fensterd',527.2,a+.1,608.9,a+.1,yT,yT+H,[.62,.70,.75],.33);for(let x=527.2;x<609;x+=2.72)ka('metall',x,yT,a+.05,.08,H,.08,[.62,.64,.65]);
        const A=[527.0,yT+H,a],B=[609.1,yT+H,a],C=[609.1,yT+.05,e],D=[527.0,yT+.05,e];b('dachgrau').quad(D,C,B,A,[0,0],[24,0],[24,2.2],[0,2.2],[1.05,1.04,1.0]);b('dachgrau').quad(A,B,C,D,[0,0],[24,0],[24,2.2],[0,2.2],[.5,.5,.49]);
        // Oberlichtband in der Dachfläche, im Luftbild hell
        for(let k=0;k<9;k++){const x0=531+k*8.7,x1=x0+6.6,y=t=>yT+H-(H-.05)*t+.09;const z=t=>a+d*t;b('glas2').quad([x0,y(.62),z(.62)],[x1,y(.62),z(.62)],[x1,y(.32),z(.32)],[x0,y(.32),z(.32)],[0,0],[1,0],[1,1],[0,1],[.92,.96,.97])}
        for(const[x,s]of[[527.02,-1],[609.12,1]]){b('ziegel').tri([x,yT,a],[x,yT,e],[x,yT+H,a],[0,0],[2,0],[0,1],ZG);b('ziegel').tri([x,yT,e],[x,yT,a],[x,yT+H,a],[2,0],[0,0],[0,1],ZG)}}
      // Verbindungsbrücke zum Gebäude südlich des Platzes
      {const x=550.6,za=414.6,ze=434.4,l=ze-za,m=(za+ze)/2,y=max(y0+6.7,yT-3.1),w=2.7;ka('beton',x,y,m,w,.35,l,[.70,.69,.66]);ka('beton',x,y+2.75,m,w+.3,.25,l,[.62,.62,.60]);for(const s of[-1,1]){ka('fensterd2',x+s*(w/2-.05),y+.35,m,.07,2.4,l,[.42,.52,.58]);for(let z=za;z<=ze+.1;z+=l/8)ka('metall',x+s*w/2,y+.2,z,.10,2.7,.10,[.24,.27,.29]);ka('metall',x+s*w/2,y+1.35,m,.09,.08,l,[.24,.27,.29])}for(const s of[-1,1])ka('metall',x+s*.95,y0-.4,430.6,.26,y-y0+.4,.26,[.24,.27,.29])}}}
  // Platz: Belag beidseits des Gleises, Rasenkante, Wege, Bänke, Fahrradbügel, Leuchten
  if(R.linie!=='3')return;const hs=x=>R.boden(x[0],x[1]);const s1=R.JE+2;for(let s=max(S0,c*CH);s<min(s1,c*CH+CH);s+=DS){const p=(s,v)=>{const o=R.at(s,v);return[o.x,max(R.v(R.G,s)+.022,v>6.2?hs([o.x,o.z])+.05:-1e9),o.z]};const e=s+DS;for(const[a,z,k,t]of[[-5.6,-1.35,'platten',[.92,.90,.86]],[1.35,5.4,'platten',[.92,.90,.86]],[5.4,9.6,'platten',[.98,.95,.90]]])b(k).quad(p(s,a),p(s,z),p(e,z),p(e,a),[a/2.4,s/2.4],[z/2.4,s/2.4],[z/2.4,e/2.4],[a/2.4,e/2.4],t);
    if(round((s-S0)/DS)%9===4&&s<s1-6){const o=R.at(s,8.7),y=R.v(R.G,s);b('metall').zyl(o.x,y,o.z,.07,.055,4.3,10,[.22,.24,.26]);b('metall').zyl(o.x,y+4.3,o.z,.30,.30,.10,14,[.22,.24,.26]);b('lampe').zyl(o.x,y+4.18,o.z,.24,.24,.11,14,W)}
    if(round((s-S0)/DS)%9===7&&s<s1-6){const o=R.at(s,9.0),y=R.v(R.G,s);b('matt').box(o.x,y+.42,o.z,.46,.07,2.1,o.h,[.52,.36,.22]);for(const k of[-.8,.8])b('metall').box(o.x+sin(o.h)*k,y,o.z-cos(o.h)*k,.40,.42,.08,o.h,[.25,.27,.28],{boden:1})}}
  yield;{const s=R.JE-1;if(max(0,min(Wt.nC-1,floor(s/CH)))===c){// Prellbock am Ende des Gleises
    const o=G.at(G.n-3),y=o.y;b('metall').box(o.x,y+.62,o.z,2.0,.36,.24,o.h,[.76,.10,.08]);b('weiss').box(o.x-sin(o.h)*.13,y+.70,o.z+cos(o.h)*.13,.5,.20,.02,o.h,W);for(const k of[-.6,.6])b('metall').box(o.x+cos(o.h)*k,y-.05,o.z+sin(o.h)*k,.16,.95,.8,o.h,[.28,.28,.30])}}
}
export const gleisende=(R,b)=>{const G=R.gl[1],o=G.at(G.n-3),y=o.y;b('metall').box(o.x,y+.35,o.z,1.9,.35,.3,o.h,[.75,.10,.08]);for(const k of[-.6,.6])b('metall').box(o.x+cos(o.h)*k,y-.05,o.z+sin(o.h)*k,.14,.75,.7,o.h,[.3,.3,.32])};
