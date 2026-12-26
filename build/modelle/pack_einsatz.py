# Einsatzkräfte: Figuren aus der Rocketbox-Bibliothek, Kleidung des Rettungsdienstes rot umgefärbt
import json,glob,base64,io,numpy as np
from PIL import Image,ImageDraw,ImageFont
import subprocess
SCHRIFT=subprocess.run(['fc-match','-f','%{file}','sans:bold'],capture_output=True,text=True).stdout
def text(A,t,x,y,w,h,vo,hi=None,dreh=180):
    k=Image.new('RGBA',(w,h),hi or (0,0,0,0));d=ImageDraw.Draw(k);g=h
    while g>6:
        f=ImageFont.truetype(SCHRIFT,g);b=d.textbbox((0,0),t,font=f)
        if b[2]-b[0]<w-6 and b[3]-b[1]<h-6:break
        g-=1
    d.text((w/2-(b[2]+b[0])/2,h/2-(b[3]+b[1])/2),t,font=f,fill=vo);k=k.rotate(dreh);A.paste(k,(x-w//2,y-h//2),k)
Q='/home/claude/quellen/rb/av/'
AV={'Police_Male_03':'pol','Police_Male_07':'pol','Fire_Male_05':'feu','Fire_Male_01':'feu','Medical_Female_01':'ret','Construction_Male_02':'ret'}
out=[]
for n,d in AV.items():
    o=json.load(open(f'roh/{n}.json'));A=Image.new('RGBA',(1536,1024),(24,24,26,255));fs=glob.glob(Q+n+'-*.png');pick=lambda k:next((f for f in fs if k in f),None)
    b=Image.open(pick('_body')).convert('RGB').resize((1024,1024),Image.LANCZOS);x=np.asarray(b).astype(float)/255;mx=x.max(2);mn=x.min(2);sat=(mx-mn)/np.maximum(mx,.01)
    if n=='Medical_Female_01':
        k=np.clip((mx-.45)/.2,0,1)*np.clip((.16-sat)/.06,0,1);l=x.mean(2)[...,None];x=x*(1-k[...,None])+np.concatenate([l*.86,l*.13,l*.10],2)*k[...,None]
    if n=='Construction_Male_02':
        k=np.clip((x[...,2]-x[...,0]-.06)/.10,0,1);l=(x[...,2]*1.25)[...,None];x=x*(1-k[...,None])+np.clip(np.concatenate([l*.98,l*.15,l*.11],2),0,1)*k[...,None]
    if d=='pol':
        k=np.clip((x[...,2]*1.12-x[...,0]+.02)/.05,0,1)[...,None];x=x*(1-k)+np.clip(x*np.array([.95,1.05,1.32])+np.array([.004,.008,.028]),0,1)*k
    A.paste(Image.fromarray((x*255).astype('uint8')),(0,0));A.paste(Image.open(pick('_head')).convert('RGB').resize((512,512),Image.LANCZOS),(1024,0))
    hel=pick('_helmet') or pick('_equipment');op=pick('_opacity')
    if hel: A.paste(Image.open(hel).convert('RGB').resize((512,512),Image.LANCZOS),(1024,512))
    elif op:
        m=Image.open(op).convert('RGBA').resize((512,512),Image.LANCZOS);y=np.asarray(m).astype(float);k=y[...,3:]/255;c=(y[...,:3]*k).sum((0,1))/max(1,k.sum());z=y[...,:3]*k+c*(1-k);A.paste(Image.fromarray(np.dstack([z,y[...,3]]).astype('uint8'),'RGBA'),(1024,512))
    if n=='Police_Male_03': text(A,'POLIZEI',512,222,150,58,(235,240,245,255),(20,27,52,255));text(A,'POLIZEI',624,685,52,26,(235,240,245,255),(22,29,54,255),0)
    if n=='Police_Male_03': text(A,'POLIZEI',623,580,56,28,(235,240,245,255),(26,33,60,255),0)
    if n=='Police_Male_07': text(A,'POLIZEI',513,298,140,56,(235,240,245,255),(24,31,62,255));text(A,'POLIZEI',556,594,72,30,(235,240,245,255),(24,31,62,255),0)
    if n=='Fire_Male_01': text(A,'FEUERWEHR',513,246,150,44,(225,228,225,255),(26,38,42,255))
    if n=='Fire_Male_05': text(A,'FEUERWEHR',512,248,150,44,(225,228,225,255),(26,33,52,255))
    if n=='Construction_Male_02': text(A,'RETTUNGSDIENST',512,215,300,64,(245,245,240,255))
    if n=='Medical_Female_01': text(A,'RETTUNGSDIENST',512,150,260,56,(245,245,240,255))
    A.paste((22,22,24,255),(1528,1016,1536,1024));f=io.BytesIO();A.save(f,'WEBP',quality=80,method=6,exact=True);t=f.getvalue();A.convert('RGB').resize((768,512)).save('/tmp/pv/'+n+'.jpg')
    out.append(dict(n=n,s='f' if 'Female' in n else 'm',kind=False,warm=False,dienst=d,par=o['par'],loc=o['loc'],inv=o['inv'],L=o['L'],tex=base64.b64encode(t).decode()))
an=[dict(k=a['k'],s=a['s'],N=a['N'],weg=round(a['weg'],2),q=a['q'],pos=a['pos']) for a in json.load(open('roh/_anim2.json'))]
s='{const L=window.MODELLE.leute;L.av.push(...'+json.dumps(out,separators=(',',':'))+');L.an.push(...'+json.dumps(an,separators=(',',':'))+')}'
open('/home/claude/spiel/modelle/zeinsatz.js','w').write(s);print(len(out),len(s)/1e6)
