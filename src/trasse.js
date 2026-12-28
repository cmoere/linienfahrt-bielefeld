// Eigene Trasse der Linie 4 zwischen Sieker Mitte und Stieghorst: Straßen- und Fußgängerbrücken über dem Einschnitt.
// Lage und Richtung der Brücken aus Stadtplan und Luftbild der Stadt Bielefeld, Bauart und Höhe sind angenommen
import {W} from './geo.js';import {clamp} from './route.js';
const {sin,cos,abs,min,max,floor,PI}=Math;
// Halbe Stützweite entlang der Straße bis zur Böschungskante
export const spann=(R,k)=>{const i=R.ix(k.s),w=abs(sin(k.h-R.H[i]));return min(54,(R.tz[i]+.7+R.br[i]*.92)/max(.42,w)+.8)};
export function*trasse(Wt,c,b){const R=Wt.R;if(!R.bruecken)return;for(const k of R.bruecken){if(floor(k.s/100)!==c)continue;yield;const f=[sin(k.h),-cos(k.h)],r=[cos(k.h),sin(k.h)],L=spann(R,k),i=R.ix(k.s),steg=k.b<2.5,P=(u,q)=>[k.x+f[0]*u+r[0]*q,k.z+f[1]*u+r[1]*q],yt=k.y,dk=steg?.34:.72;
    const kasten=(m,u,q,y,w,h,l,col,o={boden:1})=>{const p=P(u,q);b(m).box(p[0],y,p[1],w,h,l,k.h,col,o)};
    kasten('beton',0,0,yt-dk,2*k.b+.5,dk,2*L,[.86,.85,.82]);
    // Belag, Gehwege und Bordsteine
    if(steg)kasten('platten',0,0,yt,2*k.b,.03,2*L,[.95,.94,.92],{});else{kasten('asphalt',0,0,yt,2*k.b-3.4,.035,2*L,W,{});for(const m of[1,-1]){kasten('platten',0,m*(k.b-.85),yt,1.7,.15,2*L,[.96,.95,.92],{});kasten('beton',0,m*(k.b-1.72),yt,.12,.16,2*L,[.95,.94,.9],{})}for(let u=-L+2;u<L-2;u+=6)kasten('weiss',u,0,yt+.037,.12,.004,3,W,{})}
    // Widerlager und Pfeiler neben dem Lichtraum
    /* Pfeiler parallel zum Gleis, auch unter schrägen Brücken */const S=sin(k.h-R.H[i]),C=cos(k.h-R.H[i]),yb=R.Y[i]-.6,st=(m,q,w,l,col)=>{const u=(m*(R.tz[i]+1.25)-q*C)/(abs(S)<.2?.2*(S<0?-1:1):S);if(abs(u)>L-1.2)return;const p=P(u,q),g=R.nahG(p[0],p[1],true,1);if(g&&g.d<2.0)return;kasten('beton',u,q,yb,w,yt-dk-yb,l,col)};for(const m of[1,-1]){if(steg)st(m,0,.9,.5,[.82,.81,.78]);else for(let q=-k.b+1;q<=k.b-1;q+=2.6)st(m,q,.6,.6,[.80,.79,.76]);kasten('beton',m*(L-.4),0,yt-2.6,2*k.b+.5,2.6,.8,[.78,.77,.74])}
    // Geländer
    for(const m of[1,-1]){const q=m*(k.b+.12);for(const h of[.55,1.05])kasten('metall',0,q,yt+h,.05,.05,2*L,[.30,.40,.44]);for(let u=-L;u<=L+.01;u+=L/Math.max(4,Math.round(L/1.7)))kasten('metall',u,q,yt,.05,1.05,.05,[.30,.40,.44])}
    if(k.name&&!steg)for(const m of[1,-1]){const u=m>0?.01:-.01;const p=P(0,m*(k.b+.27));Wt.schildQ(b,p[0],yt-dk+.12,p[1],k.h+(m>0?PI/2:-PI/2)+u,2.6,.42,Wt.atlas.get('br'+k.name,512,84,(g,w,h)=>{g.fillStyle='#f3f3ee';g.fillRect(0,0,512,84);g.fillStyle='#1c1d1f';g.font='600 54px Barlow,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(k.name,256,46)}),'schild')}}}
