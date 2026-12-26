import json,glob,base64,os,io
from PIL import Image
Q='/home/claude/quellen/rb/av/';names=[l.strip().split('/')[-1] for l in open('/tmp/wahl.txt')]
warm={'Female_Adult_01','Female_Adult_08','Female_Adult_13','Female_Adult_17','Female_Adult_04','Male_Adult_01','Male_Adult_09','Male_Adult_11','Male_Adult_16'}
out=[];tot=0
for n in names:
    o=json.load(open(f'roh/{n}.json'));A=Image.new('RGBA',(1536,1024),(128,110,95,0))
    fs=glob.glob(Q+n+'-*.png');pick=lambda k:next((f for f in fs if k in f),None)
    b=Image.open(pick('_body')).convert('RGB').resize((1024,1024),Image.LANCZOS);A.paste(b,(0,0));A.paste(Image.new('L',(1024,1024),255),(0,0)) if 0 else None
    a=A.getchannel('A');a.paste(255,(0,0,1024,1024));a.paste(255,(1024,0,1536,512));
    h=Image.open(pick('_head')).convert('RGB').resize((512,512),Image.LANCZOS);A.paste(h,(1024,0))
    op=pick('_opacity')
    if op:
        m=Image.open(op).convert('RGBA').resize((512,512),Image.LANCZOS);r=m.convert('RGB');
        # Haarfarbe unter durchsichtigen Rändern auffüllen
        import numpy as np;x=np.asarray(m).astype(float);k=x[...,3:]/255;c=(x[...,:3]*k).sum((0,1))/max(1,k.sum());y=x[...,:3]*k+c*(1-k);A.paste(Image.fromarray(y.astype('uint8')),(1024,512));a.paste(m.getchannel('A'),(1024,512))
    else: a.paste(255,(1024,512,1536,1024))
    A.putalpha(a);f=io.BytesIO();A.save(f,'WEBP',quality=80,method=6,exact=True);t=f.getvalue();tot+=len(t)
    out.append(dict(n=n,s='f' if 'Female' in n else 'm',kind='Child' in n,warm=n in warm,par=o['par'],loc=o['loc'],inv=o['inv'],L=o['L'],tex=base64.b64encode(t).decode()))
an=json.load(open('roh/_anim.json'));an=[dict(k=a['k'],s=a['s'],N=a['N'],weg=round(a['weg'],2),q=a['q'],pos=a['pos']) for a in an]
s='(window.MODELLE=window.MODELLE||{}).leute='+json.dumps(dict(av=out,an=an),separators=(',',':'))+';'
open('/home/claude/spiel/modelle/leute.js','w').write(s);print(len(out),tot/1e6,len(s)/1e6)
