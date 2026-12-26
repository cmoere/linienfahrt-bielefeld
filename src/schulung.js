// Übungen: Startlage und nacheinander zu erfüllende Ziele. Alles Spielsimulation, kein Ersatz für eine Ausbildung.
const {abs}=Math;const kmh=f=>abs(f.v)*3.6;const sig=(f,id)=>f.stw.sig.find(q=>q.id===id);const steht=f=>abs(f.v)<.08;
const am=(f,n)=>f.amHalt&&f.halte[f.idx]?.name===n;
export const UEBUNGEN=[
{id:'bilder',t:'Signalbilder erkennen',x:'Acht Bilder, je drei Antworten. Hauptsignale, Fahrsignale, Weichensignale.',quiz:8},
{id:'halt',t:'Vor dem Halt zeigenden Signal anhalten',x:'Vom Landgericht Richtung Rathaus. Das Hauptsignal LAG S12 zeigt H 0.',o:{dir:-1,von:'Landgericht'},vor:f=>{sig(f,'LAG S12').st1=1},z:[
 {t:'Halte höchstens 25 m vor dem Signal LAG S12',ok:(f,m)=>{const d=sig(f,'LAG S12').u-f.uF;return steht(f)&&d>0&&d<25&&(m.t0=f.t)},f:f=>f.uF>sig(f,'LAG S12').u&&'Das Signal ist überfahren.'},
 {t:'Warte, bis das Signal Fahrt zeigt',tu:(f,m)=>{if(f.t-m.t0>6)sig(f,'LAG S12').st1=0},ok:f=>sig(f,'LAG S12').ph==='gruen'},
 {t:'Fahr bis zum Halt Rathaus',ok:f=>am(f,'Rathaus')}]},
{id:'tempo',t:'Geschwindigkeitssignale beachten',x:'Hinter Eggeweg liegt eine Langsamfahrstelle mit 20 km/h.',o:{dir:1,von:'Eggeweg'},vor:(f,m)=>{const u=f.uF+420;m.l=f.stw.langsam(f.dir,u,u+160,20,'Übung');f.lang=f.stw.la.filter(l=>l.d===f.dir)},z:[
 {t:'Fahr mit höchstens 20 km/h in die Langsamfahrstelle',ok:(f,m)=>f.uF>m.l.a&&kmh(f)<22.5,f:(f,m)=>f.uF>m.l.a+2&&kmh(f)>=22.5&&'Zu schnell in die Langsamfahrstelle.'},
 {t:'Bleib unter 20 km/h, bis der ganze Zug vorbei ist',ok:(f,m)=>f.uF-f.F.L>m.l.e,f:(f,m)=>f.uF-f.F.L<m.l.e&&kmh(f)>23.5&&'Zu früh beschleunigt, der Zugschluss war noch in der Langsamfahrstelle.'},
 {t:'Beschleunige wieder über 35 km/h',ok:f=>kmh(f)>35}]},
{id:'tunnel',t:'Tunneleinfahrt mit Zugsicherung',x:'Vom Rathaus in den Tunnel. Die Zugsicherung überwacht Tempo und Bremsweg.',o:{dir:-1,von:'Rathaus'},z:[
 {t:'Schließ die Türen und warte auf H 1 oder H 2 am Signal RTH A2',ok:f=>!f.T.ziel&&f.offen<.02&&sig(f,'RTH A2').ph==='gruen'},
 {t:'Fahr ohne Zwangsbremsung bis Jahnplatz',ok:f=>am(f,'Jahnplatz'),f:f=>f.zwang&&'Die Zugsicherung hat eingegriffen.'}]},
{id:'gast',t:'Fahrgastwechsel',x:'Von Bethel zur Friedrich-List-Straße.',o:{dir:1,von:'Bethel'},z:[
 {t:'Halte höchstens 1 m neben der Haltetafel Friedrich-List-Straße',ok:f=>am(f,'Friedrich-List-Straße')&&abs(f.uF-f.halte[f.idx].u)<=1,f:f=>am(f,'Friedrich-List-Straße')&&f.T.ziel&&abs(f.uF-f.halte[f.idx].u)>1&&'Mehr als 1 m neben der Haltetafel.'},
 {t:'Gib die Türen auf der Bahnsteigseite frei',ok:f=>f.T.ziel===1&&f.amHalt},
 {t:'Warte, bis alle ein- und ausgestiegen sind, dann schließ die Türen',ok:f=>{const h=f.halte[f.idx];return h&&f.T.ziel===0&&f.offen<.02&&h.warten<=2&&!(h.aus>0)},f:f=>{const h=f.halte[f.idx];return f.T.ziel===0&&f.offen<.02&&h&&(h.warten>2||h.aus>0)&&'Es standen noch Fahrgäste an den Türen.'}},
 {t:'Fahr ab',ok:f=>!f.amHalt&&kmh(f)>8}]},
{id:'strasse',t:'Fahrstraßen am Niederwall',x:'Vom Rathaus zum Landgericht liegen drei Signale und fünf Weichen. Das Stellwerk stellt die Fahrstraße, sobald die Türen schließen.',o:{dir:1,von:'Rathaus'},z:[
 {t:'Schließ die Türen und warte auf F 1 am Signal RTH A1',ok:f=>sig(f,'RTH A1').ph==='gruen'&&!f.T.ziel},
 {t:'Fahr an LAG S1 bei H 1 oder H 2 vorbei',ok:f=>f.uF>sig(f,'LAG S1').u,f:f=>f.zwang&&'Zwangsbremsung.'},
 {t:'Halte am Bahnsteig Landgericht',ok:f=>am(f,'Landgericht'),f:f=>f.zwang&&'Zwangsbremsung.'}]},
{id:'weiche',t:'Weiche und Abstellgleis',x:'Leerfahrt hinter der Brackweder Kirche in das Abstellgleis Jenaer Straße.',o:{dir:1,von:'Normannenstraße',bis:'Brackwede Kirche',wendeId:'JEN'},z:[
 {t:'Lass an der Brackweder Kirche alle aussteigen und schließ die Türen',ok:f=>f.idx>0&&f.halte[f.idx]?.name==='Brackwede Kirche'&&f.halte[f.idx].ang&&!f.T.ziel&&f.offen<.02},
 {t:'Das Signal JEN S1 zeigt F 2. Fahr mit höchstens 15 km/h über die Weiche 123',ok:f=>f.G!==f.G0&&f.uF>9925&&kmh(f)<18,f:f=>f.G!==f.G0&&kmh(f)>19&&'Zu schnell im Abzweig.'},
 {t:'Halte an der Wendestelle im Abstellgleis',ok:f=>f.halte[f.idx]?.betr&&f.amHalt||f.dir<0}]},
{id:'schleife',t:'Wendeschleife Senne',x:'Vom Sennefriedhof zur Endstation, durch die Schleife und an den Abfahrtsbahnsteig.',o:{dir:1,von:'Sennefriedhof'},weiter:1,z:[
 {t:'Halte an der Endstation Senne und lass alle aussteigen',ok:f=>am(f,'Senne')&&f.halte[f.idx].ang||f.dir<0},
 {t:'Fahr durch die Schleife an den Abfahrtsbahnsteig',ok:f=>f.dir<0&&f.amHalt}]},
{id:'stoerung',t:'Störung am Signal',x:'Ein Hauptsignal bleibt auf Halt. Die Leitstelle lässt die Vorbeifahrt zu.',o:{dir:-1,von:'Rathaus'},vor:(f,m)=>{const q=sig(f,'JPL E2');m.s={art:'signal',name:'Signalstörung',akt:0,ok:0,sig:q};f.st.push(m.s)},z:[
 {t:'Halte vor dem Signal JPL E2',ok:(f,m)=>steht(f)&&m.s.akt&&m.s.sig.u-f.uF<40&&f.uF<m.s.sig.u,f:(f,m)=>m.s.sig.vorbei&&!m.s.ok&&'Das Signal ist überfahren.'},
 {t:'Ruf die Leitstelle und melde das Signal',ok:(f,m)=>m.s.ok},
 {t:'Fahr bei H 4 auf Sicht mit höchstens 30 km/h bis Jahnplatz',ok:f=>am(f,'Jahnplatz'),f:(f,m)=>f.uF>m.s.sig.u&&f.uF<m.s.sig.u+170&&kmh(f)>34&&'Schneller als 30 km/h auf Ersatzsignal.'}]}];
