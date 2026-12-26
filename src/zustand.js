// Vollständiger Zustand einer Fahrt für den Spielstand: Zug, Störungen, Meldungen, Funk, Langsamfahrstellen, Lage und Verspätung aller anderen Züge
const {abs,round,max}=Math;const r1=v=>v==null?v:round(v*100)/100;
const kf=f=>f.id||f.d+':'+(f.sk||'')+(f.ab0??f.ab);
export function packen(f){const S=f.stw,bt=f.bt,ST=[];for(const s of f.st){if(s.ok&&s.ab||s.art==='fahrgast'&&s.akt)continue;const o={art:s.art,akt:s.akt,ok:s.ok,ab:s.ab,halt:s.halt,tuer:s.tuer,u:r1(s.u),b:r1(s.b),t:r1(s.t),d:r1(s.d),z0:s.z0,spu:s.spu,me:s.me?f.meld.indexOf(s.me):-1};if(s.w)o.w=s.w.ref.nr;if(s.sig)o.sig=s.sig.id;if(s.q)o.q=s.q.id;if(s.l)o.l=r1(s.l.a);ST.push(o)}
  const v={};if(bt)for(const q of[...bt.F,...(bt._an||[])])if(q.v>1)v[kf(q)]=round(q.v);
  return{f:2,v:r1(f.v),st:ST,meld:f.meld.slice(-40),funk:f.funk.slice(-30),lf:f._lf||0,la:S.la.filter(l=>!f.R.la?.includes(l)).map(l=>({d:l.d,a:r1(l.a),e:r1(l.e),v:l.v,grund:l.grund})),ver:v,ki:S.ki.filter(z=>!z.G&&!z.weg_).map(z=>[kf(z.f),r1(z.u),r1(z.v),z.i,z.halt?1:0,r1(z.a)]),ers:f.o.ersatz?f.o.ersatz.F.filter(e=>e.v>1||e.fertig).map(e=>[e.id,round(e.v),e.fertig?1:0]):null}}
// Vor dem Setzen der übrigen Züge: Verspätungen. Danach: genaue Lage, Störungen, Meldungen
export function auspacken(f,q){if(!q||q.f!==2)return;const S=f.stw,bt=f.bt;if(bt){if(S.andere)S.andere();for(const z of[...bt.F,...(bt._an||[])])z.v=q.ver[kf(z)]||0}
  if(q.ers&&f.o.ersatz)for(const[id,v,fe]of q.ers){const e=f.o.ersatz.F.find(e=>e.id===id);if(e){e.v=v;e.fertig=!!fe}}
  for(const s of f.st)if(s.l)S.langsamWeg(s.l);S.la=[...(f.R.la||[]),...q.la];f.kiUp(0,true);
  for(const[k,u,v,i,h,a]of q.ki){const z=S.ki.find(z=>kf(z.f)===k&&!z.G);if(!z||abs(z.u-u)>700)continue;z.u=u;z.v=v;z.a=a||0;z.i=i;z.halt=!!h;z.tz=z.tuer=h?1:0;z.tH=f.zeit-(h?12:0)}S.sammle();f.ki=S.ki;
  f.meld=q.meld;f.funk=q.funk;f._lf=q.lf;f.lang=S.la.filter(l=>l.d===f.dir);f.st=[];if(f.eins)f.eins.lagen=[];
  for(const o of q.st){const s={...o,name:f.stName(o.art)};delete s.w;delete s.sig;delete s.q;delete s.l;if(o.me>=0)s.me=f.meld[o.me];else delete s.me;s.t0=f.t;if(o.w!==undefined&&!(s.w=f.wei.find(w=>w.ref.nr===o.w)))continue;if(o.sig!==undefined&&!(s.sig=f.sig.find(x=>x.id===o.sig)))continue;if(o.q!==undefined&&!(s.q=f.sig.find(x=>x.id===o.q)))continue;if(o.l!==undefined&&!(s.l=S.la.find(l=>abs(l.a-o.l)<.1&&l.d===f.dir)))continue;
    if(s.akt&&!s.ok){if(s.art==='weiche')s.w.st='gestoert';if(s.art==='signal')s.sig.st1=1;if(s.art==='strom'){f.strom=0;S.dunkel={d:f.dir,u:f.uF}}if(s.art==='ampel'&&s.q.anl)s.q.anl.aus=1;if(s.art==='freimeldung'){s.fr={d:f.dir,a:s.sig.u+5,e:s.sig.bis-5};(S.falsch=S.falsch||[]).push(s.fr)}if(s.art==='vorzug'){s.akt=0;s.t=1;delete s.me}}f.st.push(s)}
  if(q.v>1.2&&!f.amHalt){f.v=q.v;f.feder=false}}
