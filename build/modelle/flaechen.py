# Erzeugt Oberflächen mit Farbe und Struktur (Normalen) als WebP und schreibt modelle/flaechen.js
import numpy as np,io,base64,json,sys,os
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter as gf
N=1024;R=np.random.default_rng(7);yy,xx=np.mgrid[0:N,0:N].astype(np.float32)
W=lambda a,s:gf(a,s,mode='wrap')
def rausch(stufen=(4,8,16,32,64,128,256),ab=.6,s=0):
    r=np.random.default_rng(100+s);o=np.zeros((N,N),np.float32);a=1
    for k in stufen:
        g=r.random((k,k)).astype(np.float32);g=np.tile(g,(3,3));m=np.asarray(Image.fromarray(g).resize((N*3,N*3),Image.BICUBIC))[N:2*N,N:2*N];o+=a*(m-.5);a*=ab
    return o/np.abs(o).max()
def vor(n,s,k=2,dehn=1):
    r=np.random.default_rng(s);p=r.random((n,2))*N;q=np.stack([xx.ravel(),yy.ravel()],1);d,i=cKDTree(p,boxsize=N).query(q%N,k=k,workers=2);return p,d.reshape(N,N,k),i.reshape(N,N,k)
def normal(h,st):
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))*st;dy=(np.roll(h,-1,0)-np.roll(h,1,0))*st;l=np.sqrt(dx*dx+dy*dy+1);return np.stack([-dx/l,dy/l,1/l],-1)*.5+.5
def ao(h,s,k): return np.clip(1-k*np.clip(W(h,s)-h,0,None),.25,1)
def farbe(*c): return np.array(c,np.float32)/255
def bild(c): return Image.fromarray((np.clip(c,0,1)*255+.5).astype(np.uint8))
OUT={}
def raus(n,c,nm,q=80,g=N):
    d={}
    for k,a,qq in(('c',c,q),('n',nm,86)):
        if a is None:continue
        m=bild(a);m=m if g==N else m.resize((g,g),Image.LANCZOS);f=io.BytesIO();m.save(f,'WEBP',quality=qq,method=6);d[k]=base64.b64encode(f.getvalue()).decode()
    OUT[n]=d;m=bild(np.concatenate([c,nm if nm is not None else c],1));m.save('/tmp/fl_%s.jpg'%n);print(n,{k:len(v)//1365 for k,v in d.items()},'kB')
def steine(n,s,tief=1.,kipp=.5):
    p,d,i=vor(n,s);r=np.random.default_rng(s+1);kx=(r.random(n)-.5)*kipp;ky=(r.random(n)-.5)*kipp;ho=r.random(n);id=i[...,0];dx=(xx-p[id,0]+N/2)%N-N/2;dy=(yy-p[id,1]+N/2)%N-N/2;sz=np.sqrt(N*N/n);rand=np.clip((d[...,1]-d[...,0])/(sz*.34),0,1);h=(rand**.55)*(.55+.45*ho[id])+(dx*kx[id]+dy*ky[id])/sz*rand;return h*tief,rand,id,r
def asphalt(ton,s,name,riss=5):
    h,ra,id,r=steine(70000,s,1,.4);he=r.random(70000);k=rausch(s=s);f=rausch((3,5,9),.7,s+3);g=W(rausch((256,512),.8,s+5),.6)
    v=ton*(1+.16*f+.05*k)+(he[id]-.5)*.085*(ra>.4)+(he[id]>.975)*.075-(1-ra)*.02
    c=np.stack([v*1.0,v*1.0,v*1.012],-1);H=h*.32+g*.25
    rr=np.random.default_rng(s+9);from PIL import ImageDraw;m=Image.new('L',(N,N),0);dr=ImageDraw.Draw(m)
    for _ in range(riss):
        x,y=rr.random(2)*N;a=rr.random()*6.28
        for _ in range(70):
            a+=(rr.random()-.5)*.9;x2=x+np.cos(a)*9;y2=y+np.sin(a)*9
            for ox in(-N,0,N):
                for oy in(-N,0,N): dr.line([x+ox,y+oy,x2+ox,y2+oy],fill=255,width=2)
            x,y=x2,y2
    q=W(np.asarray(m,np.float32)/255,.8);c*=(1-.55*q)[...,None];H-=q*1.5
    if name: raus(name,c,normal(H,1.1))
    return c,H
asphalt(.36,3,'asphalt')
# Gleis im Asphalt: Rillen neben den Schienen, geflickter Streifen
c,H=asphalt(.39,14,None,3);u=xx/N*512
for x in(158,354):
    for a,b in((x-14,x-8),(x+8,x+14)):
        t=np.clip(1-np.abs(u-(a+b)/2)/4.2,0,1);c*=(1-.82*np.minimum(1,t*1.6))[...,None];H-=t*3
    t=np.exp(-((u-x)/26)**2);c*=(1-.22*t)[...,None];c+=(t*np.clip(rausch(s=77),0,1)*.05)[...,None]*farbe(150,95,60)
raus('gleisasph',c,normal(H,1.0))
# Schotter mit Betonschwellen: 2,6 m quer und längs, vier Schwellen
h1,ra,id,r=steine(2300,21,1.6,1.1);h2,rb,ie,r2=steine(3400,22,1.2,1.0);oben=h1>h2*.92+.12;h=np.where(oben,h1,h2*.8-.15);col=np.where(oben,r.random(2300)[id],r2.random(3400)[ie]);wa=np.where(oben,r.random(2300)[id],r2.random(3400)[ie]);rand=np.where(oben,ra,rb)
v=.20+.30*col+.05*rausch(s=30)+.03*rausch((256,512),.8,31);v=v*1.22;c=np.stack([v*(1.01+.07*wa),v*(1.0+.02*wa),v*(.985-.05*wa)],-1);H=h*7
S=np.zeros((N,N),np.float32)
for k in range(4):
    y0=(k*128+38)*2;b=np.minimum(np.minimum(xx-152,872-xx),np.minimum(yy-y0,y0+96-yy));S=np.maximum(S,np.clip(b/9,0,1))
bedeckt=(h>1.12)&(S<1);t=np.where(bedeckt,S*.35,S);g=.52+.05*rausch(s=40)+.03*rausch((256,512),.9,41);sc=np.stack([g*1.0,g*.985,g*.95],-1);schm=np.clip(rausch(s=42)*1.3,0,1);sc*=1-.25*schm[...,None]
c=c*(1-t[...,None])+sc*t[...,None];H=H*(1-t)+(13+rausch(s=43)*.3)*t
for x in(148,340):
    kl=np.zeros((N,N),np.float32)
    for k in range(4):
        y0=(k*128+38)*2;kl=np.maximum(kl,np.clip(np.minimum(np.minimum(xx-(x-4)*2,(x+28)*2-xx),np.minimum(yy-y0-22,y0+74-yy))/4,0,1))
    c=c*(1-kl[...,None])+farbe(78,58,46)*(.8+.4*rausch(s=44)[...,None])*kl[...,None];H+=kl*2.5
    ro=np.exp(-((u-(x+12))/34)**2);c=c*(1-.42*ro[...,None])+c*farbe(255,190,140)*.95*.42*ro[...,None]*1.0
a=ao(H,5,.11)*ao(H,2,.10);raus('schotter',c*a[...,None]*1.12,normal(H,.42),82)
def pflaster(n,nx,ny,ver,f,ton,ab,s,g=2.2,name=None,hub=2.,rau=.35):
    w,hh=N/nx,N/ny;r=np.random.default_rng(s);j=np.floor(yy/hh).astype(int)%ny;xs=(xx+(j%2)*w*ver)%N;i=np.floor(xs/w).astype(int)%nx;dx=np.minimum(xs%w,w-xs%w);dy=np.minimum(yy%hh,hh-yy%hh);b=np.clip((np.minimum(dx,dy)-f)/g,0,1);rr=r.random((ny,nx))[j,i];r2=r.random((ny,nx))[j,i];r3=r.random((ny,nx))[j,i]
    k=rausch(s=s+1);k2=rausch((128,256,512),.9,s+2);H=b**.6*hub+(r2-.5)*.35*b*hub+((xs%w)/w-.5)*(r3-.5)*b*.8+k2*rau
    return b,rr,r2,k,k2,H
b,rr,r2,k,k2,H=pflaster(0,8,8,.5,2.2,0,0,50,2.5,hub=1.6,rau=.3);v=.52*(1+(rr-.5)*.14+.07*k+.06*k2);c=np.stack([v,v*.985,v*.95],-1);fu=np.stack([.24+.05*k,.23+.05*k,.20+.05*k],-1);c=fu*(1-b[...,None])+c*b[...,None];fl=np.clip(rausch((3,6,12,24),.7,55)-.15,0,1);c*=(1-.35*fl)[...,None];raus('platten',c,normal(H,.9))
b,rr,r2,k,k2,H=pflaster(0,26,26,.5,1.4,0,0,60,3.5,hub=2.6,rau=.35);v=.44*(1+(rr-.5)*.42+.08*k+.10*k2);c=np.stack([v*(1.02+.05*r2),v*.985,v*(.95-.03*r2)],-1);fu=np.stack([.20+.04*k,.19+.05*k,.15+.04*k],-1);c=(fu*(1-b[...,None])+c*b[...,None])*ao(H,3,.12)[...,None];raus('pflaster',c,normal(H,.8))
b,rr,r2,k,k2,H=pflaster(0,6,6,0,1.6,0,0,70,1.8,hub=1.,rau=.22);v=.56*(1+(rr-.5)*.08+.05*k+.07*k2);c=np.stack([v,v,v*.985],-1);fu=np.full((N,N,3),.27,np.float32);c=fu*(1-b[...,None])+c*b[...,None];fl=np.clip(rausch((4,9,20,40),.7,75)-.2,0,1);c*=(1-.30*fl)[...,None]
rk=np.random.default_rng(3)
for _ in range(46):
    x,y=rk.random(2)*N;q=rk.random()*3+2;d=((xx-x+N/2)%N-N/2)**2+((yy-y+N/2)%N-N/2)**2;c*=(1-.32*np.exp(-d/(q*q)))[...,None]
raus('steig',c,normal(H,.8))
# Beton mit Schalungsbrettern, Ankerlöchern, Wasserläufern
k=rausch(s=80);k2=rausch((128,256,512),.8,81);br=(xx/N*8).astype(int);r=np.random.default_rng(82);v=.58*(1+.07*k+.05*k2+(r.random(8)[br]-.5)*.05);H=k2*.5+k*.8;fu=np.minimum(xx%128,128-xx%128);H-=np.clip(1-fu/2,0,1)*1.4;v*=1-.10*np.clip(1-fu/2,0,1);ra=np.minimum(np.minimum(xx,N-xx),np.minimum(yy,N-yy));H-=np.clip(1-ra/3,0,1)*4;v*=1-.35*np.clip(1-ra/3,0,1)
for x in(180,844):
    for y in(180,844):
        d=np.hypot(xx-x,yy-y);t=np.clip((11-d)/3,0,1);H-=t*6;v*=1-.5*t
po,d,i=vor(900,83);t=np.clip((2.2-d[...,0])/1.5,0,1)*(np.random.default_rng(4).random(900)[i[...,0]]>.55);H-=t*2;v*=1-.35*t
sp=np.repeat(W(np.random.default_rng(85).random((N,N)).astype(np.float32),(0,3))[:1],N,0);sp=(sp-sp.mean())/sp.std();lf=np.clip(sp-.8,0,2)*np.clip(1-yy/N*1.1,0,1)**1.5*(.7+.5*k);c=np.stack([v*(1-.18*lf),v*.985*(1-.19*lf),v*.95*(1-.22*lf)],-1);raus('beton',c,normal(H,.55))
# Wandfliesen der Tunnelhalte
b,rr,r2,k,k2,H=pflaster(0,4,8,.5,3,0,0,90,3,hub=1.6,rau=.05);v=.90*(1+(rr-.5)*.07+.02*k);c=np.stack([v*.985,v,v*.985],-1);c=np.full((N,N,3),.44,np.float32)*(1-b[...,None])+c*b[...,None];fl=np.clip(rausch((4,8,16,32),.7,95)-.25,0,1);c*=(1-.22*fl)[...,None];raus('fliesen',c,normal(H,.8),80,512)
# Dachpfannen in Grau, wird im Spiel eingefärbt
nx,ny=12,16;w,hh=N/nx,N/ny;r=np.random.default_rng(99);j=np.floor(yy/hh).astype(int);i=np.floor(xx/w).astype(int);a=(xx%w)/w;q=(yy%hh)/hh;p=np.where(a<.68,np.sin(a/.68*np.pi)**.8,.12+.0*a);H=p*9+q*7+rausch((128,256),.8,100)*.8;rr=r.random((ny,nx))[j,i];k=rausch(s=101);v=.62*(1+(rr-.5)*.30+.12*k+.08*rausch((128,256,512),.8,102))*(.70+.30*p)*(1-.55*np.clip((q-.90)/.1,0,1)*0-.45*np.clip((.10-q)/.1,0,1));mo=np.clip(rausch((6,12,24,48),.7,104)-.35,0,1);c=np.stack([v*(1-.35*mo),v*(1-.18*mo),v*(1-.42*mo)],-1);raus('dach',c,normal(H,.45),80,512)
# Kiesdach
h,ra,id,r=steine(9000,110,1.2,.8);z=r.random(9000)[id];v=.36+.30*z+.06*rausch(s=111);c=np.stack([v*1.02,v,v*.95],-1)*(.5+.5*ra)[...,None];raus('kies',c,normal(h*3,.6),78,512)
# Ziegelmauer: 8 Steine zu 26 cm, 32 Schichten; Läuferverband
def ziegel(name,f1,f2,s,mo):
    nx,ny=8,26;b,rr,r2,k,k2,H=pflaster(0,nx,ny,.5,2.6,0,0,s,2.4,hub=2.4,rau=.7);t=rr[...,None];c=f1*(1-t)+f2*t;c=c*(1+.10*k+.12*k2)[...,None];dk=(r2>.94)[...,None];c=np.where(dk,c*.74,c);fu=mo*(1+.10*k2+.06*k)[...,None];c=fu*(1-b[...,None])+c*b[...,None];raus(name,c*ao(H,2,.10)[...,None],normal(H,.7),80)
ziegel('ziegel',farbe(150,74,54),farbe(122,56,44),120,farbe(168,160,148))
ziegel('klinker',farbe(212,196,168),farbe(192,172,142),130,farbe(150,144,134))
# Putz: Grau um 1, wird mit der Fassadenfarbe malgenommen
k=rausch(s=140);k2=rausch((256,512),.9,141);h,ra,id,r=steine(30000,142,1,.3);H=k2*.8+h*.7;v=.90*(1+.035*k+.03*k2);c=np.stack([v,v,v],-1);raus('putz',c,normal(H,.6),78,512)
# Gras aus dem Foto der ez-tree-Vorlage (MIT), aufgehellt; Waldboden mit Laub
Q='/home/claude/quellen/npm/dgreenheck-ez-tree-1.1.0/package/src/app/public/'
g=np.asarray(Image.open(Q+'grass.jpg').convert('RGB'),np.float32)/255;l=g.mean(-1);hm=W(l,1);k=rausch(s=150);f=rausch((5,9,17),.7,151);c=g/g.mean((0,1))*farbe(112,120,84)*(1+.10*f)[...,None];tr=np.clip(rausch((8,16,32,64),.7,152)-.3,0,1)[...,None];c=c*(1-.5*tr)+l[...,None]/l.mean()*farbe(150,140,96)*.5*tr
# einzelne Halme
from PIL import ImageDraw
m=Image.new('L',(N,N),0);dr=ImageDraw.Draw(m);r=np.random.default_rng(153)
for _ in range(9000):
    x,y=r.random(2)*N;a=r.random()*6.28;L=6+r.random()*12;v=int(90+r.random()*165)
    for ox in(-N,0,N): dr.line([x+ox,y,x+ox+np.cos(a)*L,y+np.sin(a)*L],fill=v,width=1)
ha=np.asarray(m,np.float32)/255;c=c*(1+.34*(ha-.18))[...,None];raus('gras',c,normal(hm*6+ha*.9,.7),80)
d0=np.asarray(Image.open(Q+'dirt_color.jpg').convert('RGB'),np.float32)/255;dn=np.asarray(Image.open(Q+'dirt_normal.jpg').convert('RGB'),np.float32)/255;raus('erde',d0*1.25,dn,80)
os.makedirs('../../modelle',exist_ok=True);s='(window.MODELLE=window.MODELLE||{}).fl='+json.dumps(OUT,separators=(',',':'))+';';open('../../modelle/flaechen.js','w').write(s);print(round(len(s)/1e6,1),'MB')
