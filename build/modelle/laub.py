# Laubbüschel aus den Blattbildern von ez-tree (MIT): neutral getönt, die Jahreszeitfarbe kommt im Spiel dazu
import numpy as np,io,base64,json
from PIL import Image
Q='/home/claude/quellen/npm/dgreenheck-ez-tree-1.1.0/package/src/lib/assets/';R=np.random.default_rng(5);Z=512
def lade(n):
    m=Image.open(Q+'leaves/%s_color.png'%n).convert('RGBA');return m
def neutral(m,k=.34):
    a=np.asarray(m,np.float32)/255;c,al=a[...,:3],a[...,3:];l=c@np.array([.3,.59,.11],np.float32);me=(l*al[...,0]).sum()/al.sum();mc=(c*al).sum((0,1))/al.sum();r=c/mc*me;n=l[...,None]*(1-k)+r*k;n=n/me*.62;return Image.fromarray((np.clip(np.concatenate([n,al],-1),0,1)*255).astype(np.uint8),'RGBA')
def buschel(m,n,g,r0,mitte=.0,ns=.55):
    B=Image.new('RGBA',(Z*2,Z*2),(0,0,0,0))
    for i in range(n):
        s=int(Z*2*g*(.8+R.random()*.35));t=m.resize((s,s),Image.LANCZOS);a=np.asarray(t,np.float32);f=(ns+(1-ns)*(i/n)**.8)*(.9+R.random()*.2);a[...,:3]*=f;t=Image.fromarray(np.clip(a,0,255).astype(np.uint8),'RGBA')
        # Zweigfuß in der Bildmitte unten
        P=Image.new('RGBA',(s*2,s*2),(0,0,0,0));P.paste(t,(s//2,0));w=i*137.5+R.random()*30;P=P.rotate(w,Image.BICUBIC);q=r0*Z*R.random();x=Z+np.sin(-np.radians(w))*-q;y=Z-np.cos(np.radians(w))*q;B.alpha_composite(P,(int(np.clip(x-s,-0,Z*2)),int(np.clip(y-s,0,Z*2)))) if x-s>=0 and y-s>=0 else B.alpha_composite(P.crop((max(0,int(s-x)),max(0,int(s-y)),s*2,s*2)),(max(0,int(x-s)),max(0,int(y-s))))
    return B.resize((Z,Z),Image.LANCZOS)
A=Image.new('RGBA',(1024,1024),(0,0,0,0))
A.paste(buschel(neutral(lade('oak')),17,.52,.30),(0,0));A.paste(buschel(neutral(lade('ash')),30,.50,.34),(Z,0));A.paste(buschel(neutral(lade('aspen'),.18),24,.50,.32),(0,Z))
p=lade('pine');a=np.asarray(p,np.float32);a[...,:3]*=np.array([.62,.72,.62]);p=Image.fromarray(np.clip(a,0,255).astype(np.uint8),'RGBA');t=Image.new('RGBA',(Z,Z),(0,0,0,0));
for i,(w,g,x,y) in enumerate([(38,.62,40,150),(-38,.62,170,150),(16,.75,60,70),(-14,.75,90,60),(0,.86,40,10)]):
    s=int(Z*g);q=p.resize((s,s),Image.LANCZOS);P=Image.new('RGBA',(s*2,s*2),(0,0,0,0));P.paste(q,(s//2,0));P=P.rotate(w,Image.BICUBIC);x=Z//2-s;y=Z-20-s;t.alpha_composite(P.crop((max(0,-x),max(0,-y),s*2,s*2)),(max(0,x),max(0,y)))
A.paste(t,(Z,Z))
# Randfarbe unter durchsichtige Pixel ziehen, damit kein dunkler Saum entsteht
from scipy.ndimage import distance_transform_edt as edt
def saum(A):
    a=np.asarray(A).copy();ix=edt(a[...,3]<90,return_distances=False,return_indices=True);a[...,:3]=a[...,:3][ix[0],ix[1]];return Image.fromarray(a,'RGBA')
A=saum(A)
# Kahle Zweige für den Winter
from PIL import ImageDraw
K=Image.new('RGBA',(1536,1536),(96,82,70,0));d=ImageDraw.Draw(K)
def ast(x,y,w,l,b,t):
    n=6
    for i in range(n):
        w+=(R.random()-.5)*.30;x2=x+np.sin(w)*l/n;y2=y-np.cos(w)*l/n;v=int(70+R.random()*50);d.line([x,y,x2,y2],fill=(v+18,v+6,v-6,255),width=max(2,int(b*(1-i/n*.5))));x,y=x2,y2
        if t and i>0:
            for s in((-1,1) if R.random()<.55 else (R.choice([-1,1]),)): ast(x,y,w+s*(.45+R.random()*.5),l*(.42+R.random()*.22),b*.5,t-1)
for i in range(9): ast(768,768,i*.698+R.random()*.3,560,11,3)
K=saum(K.resize((512,512),Image.LANCZOS))
def b(m,q,**k):
    f=io.BytesIO();m.save(f,'WEBP',quality=q,method=6,exact=True,**k);return base64.b64encode(f.getvalue()).decode()
def j(p,g):
    return b(Image.open(Q+p).convert('RGB').resize((g,g*2) if 0 else (g,g),Image.LANCZOS),80)
# Hecke: dichte Blattlage, kachelbar, mit Struktur
def hecke():
    B=np.zeros((512,512,3),np.float32)+np.array([.03,.05,.02]);Hh=np.zeros((512,512),np.float32);t=[np.asarray(lade(n).crop((180,80,840,800)),np.float32)/255 for n in('ash','ash','oak')]
    for i in range(420):
        a=t[i%3];s=int(90+R.random()*70);im=Image.fromarray((a*255).astype(np.uint8),'RGBA').resize((s,s),Image.LANCZOS).rotate(R.random()*360,Image.BICUBIC);q=np.asarray(im,np.float32)/255;x,y=(R.random(2)*512).astype(int);f=.30+.62*(i/420)**1.3;ix=(np.arange(s)+x)%512;iy=(np.arange(s)+y)%512;al=(q[...,3:]>.5)*1.;g=np.ix_(iy,ix);B[g]=B[g]*(1-al)+(q[...,:3]*.55+q[...,:3].mean(-1,keepdims=True)*.45)*np.array([.78,.80,.62])*f*al;Hh[g]=Hh[g]*(1-al[...,0])+(i/420*3+q[...,1]*.8)*al[...,0]
    dx=(np.roll(Hh,-1,1)-np.roll(Hh,1,1))*.8;dy=(np.roll(Hh,-1,0)-np.roll(Hh,1,0))*.8;l=np.sqrt(dx*dx+dy*dy+1);n=np.stack([-dx/l,dy/l,1/l],-1)*.5+.5;f=lambda a:Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8));return f(B),f(n)
hc,hn=hecke()
# Grasbüschel: Halme und ein paar Blätter
H=Image.new('RGBA',(1024,1024),(110,120,70,0));dh=ImageDraw.Draw(H)
for i in range(210):
    x=512+(R.random()-.5)*620;l=380+R.random()*620*(1-abs(x-512)/640);bz=(x-512)*.0011*l+(R.random()-.5)*190;v=.62+R.random()*.5;w=6+R.random()*9;c=tuple(int(q*v) for q in((150,165,96) if R.random()<.75 else (188,170,112)));P=[];P2=[]
    for k in range(9):
        t=k/8;X=x+bz*t*t;Y=1024-l*t*(1-.10*t);P.append((X-w*(1-t)*.5,Y));P2.append((X+w*(1-t)*.5,Y))
    dh.polygon(P+P2[::-1],fill=tuple(min(255,q) for q in c)+(255,))
H=saum(H.resize((256,256),Image.LANCZOS))
O={'halm':b(H,84),'hecke':b(hc,80),'hecken':b(hn,84),'laub':b(A,84),'zweig':b(K,84),'rinde':j('bark/oak_color_1k.jpg',512),'rinden':j('bark/oak_normal_1k.jpg',512)}
s='(window.MODELLE=window.MODELLE||{}).baum='+json.dumps(O,separators=(',',':'))+';';open('../../modelle/baum.js','w').write(s);print({k:len(v)//1365 for k,v in O.items()})
W=Image.new('RGB',(1536,1024),'#8fa6bd');W.paste(A,(0,0),A);W.paste(K,(1024,0),K);W.save('/tmp/s/t.jpg')
