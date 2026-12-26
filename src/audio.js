import {sprich} from './sim.js';
export class Ton{
  constructor(){this.vol=.8;this.spr=true;this.on=false}
  start(){if(this.c){this.c.resume();return}const c=this.c=new (window.AudioContext||window.webkitAudioContext)();this.m=c.createGain();this.m.gain.value=this.vol;const k=c.createDynamicsCompressor();this.m.connect(k);k.connect(c.destination);
    const n=c.createBuffer(1,c.sampleRate*3,c.sampleRate),d=n.getChannelData(0);let b=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;b=(b+.02*w)/1.02;d[i]=w*.5+b*1.6}this.nb=n}
  setVol(v){this.vol=v;if(this.m)this.m.gain.value=v}
  rausch(f,q,typ='bandpass'){const c=this.c,s=c.createBufferSource();s.buffer=this.nb;s.loop=true;s.loopStart=0;const fi=c.createBiquadFilter();fi.type=typ;fi.frequency.value=f;fi.Q.value=q;const g=c.createGain();g.gain.value=0;s.connect(fi);fi.connect(g);g.connect(this.b);s.start(0,Math.random()*2);this.q.push(s);return{f:fi,g}}
  osz(typ,f,lp){const c=this.c,o=c.createOscillator();o.type=typ;o.frequency.value=f;const g=c.createGain();g.gain.value=0;let n=o;if(lp){const fi=c.createBiquadFilter();fi.type='lowpass';fi.frequency.value=lp;o.connect(fi);n=fi;g.lp=fi}n.connect(g);g.connect(this.b);o.start();this.q.push(o);return{o,g,lp:g.lp}}
  fahrt(art,motor){if(!this.c)return;this.ende();this.q=[];this.b=this.c.createGain();this.b.gain.value=1;this.b.connect(this.m);this.art=art;this.motor=motor;
    this.roll=this.rausch(180,.6);this.roll2=this.rausch(900,.5);this.wind=this.rausch(500,.3);this.regen=this.rausch(3800,.4);this.br=this.rausch(2400,2);this.stadt=this.rausch(260,.4);
    if(art==='bahn'){this.w1=this.osz('triangle',300);this.w2=this.osz('sine',600);this.w3=this.osz('sawtooth',100,700);this.qu=this.osz('sawtooth',2150,3200);this.luf=this.rausch(320,.8)}
    else if(motor==='diesel'){this.d1=this.osz('sawtooth',30,260);this.d2=this.osz('square',60,340);this.dn=this.rausch(700,.7)}else{this.w1=this.osz('triangle',300);this.w2=this.osz('sine',600);this.luf=this.rausch(300,.8)}
    this.klick=0;this.gg=1;this.rpm=600}
  ende(){if(this.q){for(const s of this.q)try{s.stop()}catch(e){}this.b.disconnect();this.q=null;this.ho=null}if(window.speechSynthesis)speechSynthesis.cancel()}
  pause(p){if(this.b)this.b.gain.value=p?0:1;if(p&&window.speechSynthesis)speechSynthesis.cancel()}
  update(f,o,dt){if(!this.q)return;const t=this.c.currentTime,v=Math.abs(f.v),S=(p,x,k=.08)=>p.setTargetAtTime(x,t,k);const inn=o.innen?1:0,tun=o.tunnel;const kr=f.kraft;
    S(this.wind.g.gain,Math.min(.10,v*v*.00016)*(1-inn*.4));S(this.regen.g.gain,o.regen*(1-tun)*(inn?.05:.035));S(this.stadt.g.gain,(1-tun)*(inn?.02:.06));
    if(this.art==='bahn'){const ob={S:[1.15,1.5,150],E:[.9,.7,120],R:[1,1,120],Q:[1.1,1.1,130],T:[1.75,1.9,135]}[o.oberbau]||[1,1,120];S(this.roll.g.gain,Math.min(.6,v*.022*ob[0]),.25);S(this.roll.f.frequency,ob[2]+v*16);S(this.roll2.g.gain,Math.min(.16,v*.004*ob[1]),.25);S(this.luf.g.gain,.008+.011*(f.lueft??1)+(v<.1?.010:0));S(this.luf.f.frequency,260+70*(f.lueft??1));
      const last=Math.min(1,Math.abs(kr)/1.2);const fr=v*41+45,mod=v<3.3?430:v<7?430+ (v-3.3)*70:688;S(this.w1.o.frequency,fr*2,.03);S(this.w2.o.frequency,mod,.05);S(this.w3.o.frequency,fr,.03);const a=v>.05||kr>.05?1:0;S(this.w1.g.gain,a*(.012+.05*last)*Math.min(1,v/4));S(this.w2.g.gain,a*.028*last*(v<9?1:.25));S(this.w3.g.gain,a*.03*last);
      const k=Math.abs(o.K);S(this.qu.g.gain,k>1/75&&v>2?Math.min(.030,(k-1/75)*2.2+.006)*(.6+.4*Math.sin(t*3.1)):0,.2);S(this.qu.o.frequency,2050+160*Math.sin(t*1.7));
      this.klick+=v*dt;if(this.klick>(o.oberbau==='R'?36:120)&&v>1){this.klick=0;if(1){this.tick(90,.06*Math.min(1,v/8));setTimeout(()=>this.q&&this.tick(85,.05*Math.min(1,v/8)),1800/Math.max(3,v))}}}
    else{S(this.roll.g.gain,Math.min(.28,v*.015));S(this.roll.f.frequency,150+v*14);S(this.roll2.g.gain,Math.min(.07,v*.0035)*(1+o.regen));
      if(this.d1){const g=[0,3.2,6.2,10.5,16.5,30];while(this.gg<5&&v>g[this.gg]*(.8+.25*f.gas))this.gg++;while(this.gg>1&&v<g[this.gg-1]*.68)this.gg--;const z=Math.max(620,700+1250*(v/g[this.gg])**1*1.0);const soll=v<.4?620+f.gas*500:Math.min(2150,z*(.85+.15*f.gas));this.rpm+=(soll-this.rpm)*Math.min(1,dt*4);const hz=this.rpm/60*3;S(this.d1.o.frequency,hz,.04);S(this.d2.o.frequency,hz/2,.04);const l=.35+.65*f.gas;S(this.d1.g.gain,.13*l*(inn?.7:1));S(this.d2.g.gain,.06*l);S(this.d1.lp.frequency,180+500*l+this.rpm*.12);S(this.dn.g.gain,.05*l*(this.rpm/1500));S(this.dn.f.frequency,300+this.rpm*.45)}
      else{const last=Math.min(1,Math.abs(kr)/1.3);S(this.w1.o.frequency,60+v*62,.03);S(this.w2.o.frequency,120+v*124,.03);S(this.w1.g.gain,(.006+.045*last)*Math.min(1,v/2));S(this.w2.g.gain,.016*last*Math.min(1,v/2));S(this.luf.g.gain,.02)}}
    S(this.br.g.gain,kr<-.6&&v>.2&&v<4.5?.010*(4.5-v)/4.5:0)}
  huell(f,typ,a,d,v,t0=0,f2=null,lp=null){if(!this.c)return;const c=this.c,t=c.currentTime+t0,o=c.createOscillator(),g=c.createGain();o.type=typ;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+a+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);let n=o;if(lp){const q=c.createBiquadFilter();q.type='lowpass';q.frequency.value=lp;o.connect(q);n=q}n.connect(g);g.connect(this.m);o.start(t);o.stop(t+a+d+.05)}
  zisch(f,d,v,t0=0,q=.7){if(!this.c)return;const c=this.c,t=c.currentTime+t0,s=c.createBufferSource();s.buffer=this.nb;s.loop=true;const b=c.createBiquadFilter();b.type='bandpass';b.frequency.value=f;b.Q.value=q;const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b);b.connect(g);g.connect(this.m);s.start(t,Math.random()*2);s.stop(t+d+.05)}
  weichenschlag(v,innen){if(!this.q)return;const k=Math.min(1,v/9)*(innen?.10:.07);this.tick(70,k);setTimeout(()=>this.q&&this.tick(78,k*.8),1000*1.8/Math.max(2,v))}
  tick(f,v){this.huell(f,'sine',.002,.09,v*2);this.zisch(500,.05,v)}
  // Martinshorn: zwei Töne im Wechsel, Lautstärke nach Entfernung, Tonhöhe nach Annäherung
  horn(l,ph,dop,innen){if(!this.q||!this.c)return;if(!this.ho){if(l<=0)return;this.ho=[this.osz('sawtooth',435,1500),this.osz('square',870,1900)]}const t=this.c.currentTime,f=(Math.floor(ph/.72)%2?580:435)*dop,a=(ph%5.76)<5.5?1:.0;this.ho[0].o.frequency.setTargetAtTime(f,t,.012);this.ho[1].o.frequency.setTargetAtTime(f*2.01,t,.012);for(const h of this.ho)h.lp.frequency.setTargetAtTime(innen?900:2300,t,.05);this.ho[0].g.gain.setTargetAtTime(l*.13*a*(innen?.55:1),t,.04);this.ho[1].g.gain.setTargetAtTime(l*.035*a*(innen?.4:1),t,.04)}
  spiel(n){if(!this.c)return;const H=(...a)=>this.huell(...a);switch(n){
    case'weiche':this.zisch(900,.12,.10);H(140,'sawtooth',.02,1.6,.03,.05,120,500);break;case'weiche2':H(95,'sine',.002,.12,.22);this.zisch(700,.08,.14);break;case'funk':H(1320,'sine',.005,.09,.07);H(1760,'sine',.005,.12,.07,.12);this.zisch(2600,.25,.04,.2);break;
    case'klingel':for(const t of[0,.17])for(const[f,v,d]of[[1180,.16,.9],[2410,.10,.6],[3190,.07,.4],[4480,.04,.25]])H(f,'sine',.002,d,v,t);break;
    case'hupe':for(const f of[370,466])H(f,'sawtooth',.02,.5,.14,0,null,1800);break;
    case'tuerauf':this.zisch(1800,.5,.12);H(220,'triangle',.05,1.1,.03,.1,190);H(880,'sine',.01,.25,.06);H(1175,'sine',.01,.35,.06,.14);break;
    case'tuerzu':for(let i=0;i<5;i++)H(1560,'square',.005,.12,.035,i*.25,null,3500);this.zisch(1500,.6,.10,1.4);break;
    case'tuerdicht':H(120,'sine',.002,.12,.25);this.zisch(700,.12,.15);break;
    case'wasch':this.zisch(3600,1.1,.07);H(95,'sawtooth',.02,1.4,.02,0,null,400);break;case'panto':this.zisch(1400,.5,.10);H(82,'sawtooth',.05,2.3,.035,.1,112,420);this.tick(140,.12);break;case'luft':this.zisch(2600,.7,.16);break;case'sand':this.zisch(3200,1.6,.06);break;case'relais':H(1900,'square',.001,.03,.03);break;
    case'blink':H(1500,'square',.001,.018,.035);break;case'blink2':H(1150,'square',.001,.018,.03);break;
    case'wunsch':H(988,'sine',.005,.5,.12);H(1318,'sine',.005,.4,.05);break;
    case'totmann':for(let i=0;i<12;i++)H(740,'square',.01,.16,.07,i*.3,null,2500);break;
    case'bord':H(70,'sine',.002,.22,.5);this.zisch(300,.25,.3);break;case'unfall':this.zisch(420,.9,.7);H(60,'sine',.002,.4,.8);this.zisch(3500,.5,.25,.05);break;
    case'warn':H(520,'sine',.01,.18,.09);break;case'fehler':H(392,'triangle',.01,.2,.14);H(294,'triangle',.01,.35,.14,.18);break;case'gut':H(784,'sine',.01,.18,.07);H(1046,'sine',.01,.3,.07,.12);break;
    case'gong':H(659,'sine',.005,.7,.13);H(523,'sine',.005,1,.13,.28);break}}
  sage(text){this.spiel('gong');if(!this.spr||!window.speechSynthesis||this.vol<.01)return;const go=()=>{const V=speechSynthesis.getVoices().filter(v=>/^de/i.test(v.lang));if(!V.length)return;const u=new SpeechSynthesisUtterance(text);u.lang='de-DE';u.voice=V.find(v=>/katja|hedda|natural|female/i.test(v.name))||V[0];u.rate=.96;u.volume=this.vol;speechSynthesis.cancel();speechSynthesis.speak(u)};setTimeout(go,900)}
}
