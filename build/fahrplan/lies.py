# Liest die moBiel-Fahrplantabellen der Linien 2, 3 und 4 (PDF, gültig ab 20.07.2026) und schreibt die Fahrten im gemeinsamen Abschnitt
import subprocess,re,json,sys,glob
D='/mnt/user-data/uploads/';F={'2N':glob.glob(D+'*l2_1_2.pdf')[0],'2S':glob.glob(D+'*l2_2.pdf')[0],'3N':glob.glob(D+'*l3_1.pdf')[0],'3S':glob.glob(D+'*l3_2.pdf')[0],'4N':glob.glob(D+'*l4_1.pdf')[0],'4S':glob.glob(D+'*l4_2.pdf')[0]}
HA={'2':['Landgericht','Rathaus','Jahnplatz','Hauptbahnhof'],'3':['Rathaus','Jahnplatz','Hauptbahnhof'],'4':['Rathaus','Jahnplatz','Hauptbahnhof']}
m=lambda s:(lambda h,q:(h+24 if h<4 else h)*60+q)(*map(int,s.split('.')))
AUS={t:{} for t in('mf','sa','so')};pr={};LAUF={}
for k,f in F.items():
    txt=subprocess.run(['pdftotext','-layout',f,'-'],capture_output=True,text=True).stdout.replace('Tor 6','Tor s');Z=txt.replace('\f','\n').split('\n');bl=[];cur=None
    for z in Z:
        if re.search(r'Montag - Freitag|Samstag|Sonn- und Feiertag',z) and not re.search(r'\d\.\d\d',z): cur={'kopf':z,'z':[],'mk':''};bl.append(cur);continue
        if cur is None:continue
        if not cur['z'] and re.search(r'\b(S?\d[A-E]|S|U)\b',z) and not re.search(r'\d\.\d\d',z): cur['mk']=z;continue
        a=re.match(r'\s*([A-ZÄÖÜa-zäöüß][^\d]*?)(?:,? ?(?:Gl\.|Gleis) ?\d)?\s*\.*\s*(?=\d?\d\.\d\d|Alle|\d\d Min)',z)
        if a and re.search(r'\d?\d\.\d\d',z): cur['z'].append((a.group(1).strip(' .,'),z))
    tag=None
    for b in bl:
        T=[('mf' if 'Mo' in x else 'sa' if 'Sam' in x else 'so') for x in re.findall(r'Montag - Freitag|Samstag|Sonn- und Feiertag',b['kopf'])]
        # Spalten über die Rathauszeile; Zellen anderer Zeilen über die Lage zuordnen
        cell=lambda z:[((x.start()+x.end())/2,x.group()) for x in re.finditer(r'(?<![\d.])\d?\d\.\d\d(?!\d)',z)]
        R=next(z for n,z in b['z'] if n.startswith('Rathaus'));S=cell(R)
        ab={};ZU={}
        for n,z in b['z']:
            b2=n;C=cell(z);n=n.split(',')[0]
            # Fahrzeit zum Rathaus ist je Halt fast gleich: Median aus eindeutigen Paaren, dann Lage und Zeit gemeinsam werten
            d=sorted(m(t)-m(S[j][1]) for x,t in C for j in [min(range(len(S)),key=lambda i:abs(S[i][0]-x))] if abs(S[j][0]-x)<2.6)
            if not d: d=sorted(m(t)-m(q[1]) for (x,t),q in zip(C,S))
            md=d[len(d)//2]
            P=sorted((abs(m(t)-m(S[j][1])-md)*20+abs(S[j][0]-x),j,i,x,t) for j in range(len(S)) for i,(x,t) in enumerate(C) if abs(m(t)-m(S[j][1])-md)<=2 and abs(S[j][0]-x)<20);js,cs=set(),set()
            for _,j,i,x,t in P:
                if j in js or i in cs: continue
                js.add(j);cs.add(i);ab.setdefault(n,{})[j]=m(t);ZU.setdefault(b2,[]).append((x,j))
        # Taktangaben zwischen zwei Spalten
        takt={}
        for n,z in b['z']:
            for x in re.finditer(r'(\d\d) Min',z):
                c=(x.start()+x.end())/2;l=[(q,j) for q,j in ZU.get(n,[]) if q<c]
                if l: takt.setdefault(max(l)[1],set()).add(int(x.group(1)))
        mk={}
        for x in re.finditer(r'S?\d[A-E]|\bS\b|\bU\b',b['mk']):
            c=(x.start()+x.end())/2;j=min(range(len(S)),key=lambda i:abs(S[i][0]-c));
            if abs(S[j][0]-c)<4.5:mk[j]=x.group()
        ti=0;vor=-1;sp=[]
        for j in range(len(S)):
            t=m(S[j][1])
            if t<vor-200: ti+=1
            vor=t;sp.append(T[ti])
        if ti!=len(T)-1: print('Achtung',k,T,ti,b['kopf'].strip())
        L=k[0];ziele={'2N':'Altenhagen','2S':'Sieker','3N':'Babenhausen Süd','3S':'Dürkopp Tor 6','4N':'Lohmannshof','4S':'Stieghorst'}
        g=lambda h,j:ab.get(h,{}).get(j)
        fahr={}
        for j in range(len(S)):
            H=HA[L] if k[1]=='N' else HA[L][::-1];t=[g(h,j) for h in H]
            if None in t: continue
            e=mk.get(j,'');li=L;zi=ziele[k];pf=k
            if L=='2' and g('Beckhausstraße',j) is None: continue      # fährt als Linie 1 weiter
            if L=='4' and g('Siegfriedplatz',j) is None: continue      # steht als Linie 3 in deren Tabelle
            if k=='4S' and g('Lutherkirche',j) is None: zi='Sieker Mitte'
            if k=='4N' and g('Lohmannshof',j) is None: zi='Universität'
            if k=='3S' and g('Dürkopp Tor s',j) is None:
                if e.endswith('4C'): li,zi='4','Stieghorst'
                elif e.endswith('4E'): li,zi='4','Sieker Mitte'
                else: zi='Rathaus'
            if L in'234':
                for h in ab:
                    if j in ab[h]: LAUF.setdefault(k[1]+li+'|'+zi,{}).setdefault(h.replace('Tor s','Tor 6'),[]).append(ab[h][j]-ab['Rathaus'][j])
            fahr[j]=(sp[j],li,zi,'S' if e.startswith('S') else 'U' if e=='U' else '',t)
        for j,(tg,li,zi,s,t) in fahr.items(): AUS[tg].setdefault(k,{})[(t[0],li)]=(li,zi,s,t)
        J=sorted(fahr)
        for a,v in takt.items():
            n=a+1
            if a not in fahr or n not in fahr or sp[a]!=sp[n]: print('Takt übersprungen',k,sp[a],S[a][1],S[n][1] if n<len(S) else '',v);continue
            if len(v)!=1: print('Takt doppelt',k,v)
            d=min(v);A,B=fahr[a],fahr[n];x=A[4][0]+d
            while x<B[4][0]-1: AUS[sp[a]][k].setdefault((x,A[1]),(A[1],A[2],A[3],[q+x-A[4][0] for q in A[4]]));x+=d
            if (B[4][0]-A[4][0])%d: print('Takt geht nicht auf',k,sp[a],S[a][1],S[n][1],d)
pat=[];zz=[];O={}
for t in AUS:
    O[t]={}
    for k in AUS[t]:
        l=[]
        for li,zi,s,q in sorted(AUS[t][k].values(),key=lambda v:v[3][0]):
            p=[x-q[0] for x in q]
            if p not in pat: pat.append(p)
            z=li+'|'+zi
            if z not in zz: zz.append(z)
            l.append([q[0],pat.index(p),zz.index(z)]+([1] if s=='S' else [2] if s=='U' else []))
        O[t][k]=l;print(t,k,len(l),'%d.%02d'%divmod(l[0][0],60),'%d.%02d'%divmod(l[-1][0],60))
# Fahrzeit aller Halte der Linien 3 und 4 zum Rathaus: Median über alle gelesenen Fahrten
lauf={k:sorted(([h,sorted(v)[len(v)//2]] for h,v in H.items() if len(v)>=max(1,.2*len(H['Rathaus']))),key=lambda q:q[1]) for k,H in LAUF.items()}
open('../../src/andereplan.js','w').write('// Linien 2, 3 und 4 zwischen Landgericht und Hauptbahnhof, aus den Fahrplantabellen von moBiel, gültig ab 20.07.2026. Erzeugt mit build/fahrplan/lies.py\n// Je Fahrt: Minute am ersten Halt, Zeitmuster, Linie und Ziel, 1 = nur an Schultagen, 2 = nur an Vorlesungstagen\nexport const ANDERE='+json.dumps({'muster':pat,'ziele':zz,'lauf':lauf,**O},ensure_ascii=False,separators=(',',':'))+';\n')
print(pat,zz)
for k in lauf: print(k,lauf[k])
