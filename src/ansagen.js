// Texte für Fahrgastansagen, Fahrgastmeldungen und Archiv. Alles entsteht aus der laufenden Simulation, keine echten Meldungen von moBiel
import {LN} from './linie.js';import {sprich} from './sim.js';
const {round,max,abs,floor}=Math;
export const UMSTIEG={Hauptbahnhof:'Umstieg zu den Linien 2, 3 und 4 sowie zum Regional- und Fernverkehr.',Jahnplatz:'Umstieg zu den Linien 2, 3 und 4 und zum Busverkehr.',Rathaus:'Umstieg zu den Linien 2, 3 und 4.',Landgericht:'Umstieg zur Linie 2.','Brackwede Bahnhof':'Umstieg zum Regionalverkehr und zum Busverkehr.'};
export const halteText=(n,letzte,sev,t1)=>`Nächster Halt: ${sprich(n)}.${UMSTIEG[n]?' '+UMSTIEG[n]:''}${t1?' Die erste Tür öffnet dort nicht. Bitte nutzen Sie die übrigen Türen.':''}${letzte?sev?` Diese Bahn endet hier. Bitte alle aussteigen. Bis ${sprich(sev[1])} fahren Ersatzbusse. Die Haltestellen werden von den Bussen anbedient.`:' Endstation. Bitte alle aussteigen.':''}`;
// Fahrgastmeldung zum Ersatzverkehr
export const sevMeldung=(sev,min)=>({titel:`Linie ${LN.id} – Ersatzverkehr mit Bussen`,text:`Die Strecke zwischen ${sev[0]} und ${sev[1]} ist gesperrt. Die Haltestellen in diesem Abschnitt werden nicht von der StadtBahn anbedient. Es fahren Ersatzbusse mit Anschluss an jede Bahn, die Fahrt dauert etwa ${min} Minuten.`});
const min=s=>{const m=max(1,round(s/60));return m===1?'eine Minute':`${m} Minuten`};
// je Störung: d Durchsage beim Beginn, e beim Ende, u Ursache, a Auswirkung, m Maßnahme
export const TEXTE={
  weiche:{u:'einer Weichenstörung',a:'Die Bahn wartet auf die Weiterfahrt.',m:'Weiche wird von Hand gestellt',d:'Sehr geehrte Fahrgäste, wegen einer Weichenstörung verzögert sich die Weiterfahrt um wenige Minuten. Wir bitten um Ihr Verständnis.',e:'Die Weichenstörung ist behoben. Wir setzen die Fahrt fort.'},
  signal:{u:'einer Signalstörung',a:'Die Bahn wartet vor dem Signal.',m:'Weiterfahrt auf Ersatzsignal',d:'Sehr geehrte Fahrgäste, wegen einer Signalstörung verzögert sich die Weiterfahrt um wenige Minuten. Wir bitten um Ihr Verständnis.',e:'Die Weiterfahrt ist freigegeben. Vielen Dank für Ihre Geduld.'},
  freimeldung:{u:'einer Störung an der Signaltechnik',a:'Die Bahn wartet vor dem Signal.',m:'Weiterfahrt auf Sicht',d:'Sehr geehrte Fahrgäste, wegen einer Störung an der Signaltechnik verzögert sich die Weiterfahrt. Wir bitten um Ihr Verständnis.',e:'Die Weiterfahrt ist freigegeben. Vielen Dank für Ihre Geduld.'},
  tuer:{u:'einer Türstörung',a:'Eine Tür bleibt gesperrt.',m:'Tür gesperrt',d:'Sehr geehrte Fahrgäste, eine Tür ist gestört. Bitte nutzen Sie die übrigen Türen.',e:'Die Fahrt geht gleich weiter. Eine Tür bleibt gesperrt, bitte nutzen Sie die übrigen Türen.'},
  langsam:{u:'Bauarbeiten am Gleis',a:'Die Bahnen fahren in diesem Abschnitt langsamer.',m:'Langsamfahrstelle 20 km/h',d:'Wegen Bauarbeiten fahren wir in diesem Abschnitt langsamer.'},
  gleis:{u:'eines Gleisschadens',a:'Die Bahnen fahren in diesem Abschnitt sehr langsam.',m:'Langsamfahrstelle 10 km/h',d:'Sehr geehrte Fahrgäste, wegen eines Gleisschadens fahren wir in diesem Abschnitt sehr langsam.'},
  strom:{u:'eines Stromausfalls',a:'Der StadtBahn-Verkehr ist unterbrochen.',m:'Fahrspannung wird wieder eingeschaltet',d:'Sehr geehrte Fahrgäste, wegen eines Stromausfalls können wir zurzeit nicht weiterfahren. Bitte bleiben Sie im Wagen.',e:'Der Strom ist wieder da. Wir setzen die Fahrt fort.'},
  vorzug:{u:'einer Fahrzeugstörung an einer vorausfahrenden Bahn',a:'Nachfolgende Bahnen warten.',m:'Störung am Fahrzeug wird behoben',d:'Sehr geehrte Fahrgäste, vor uns steht eine Bahn mit einer Fahrzeugstörung. Die Weiterfahrt verzögert sich.',e:'Die Strecke ist wieder frei. Wir setzen die Fahrt fort.'},
  fahrgast:{u:'einer blockierten Tür',a:'Die Abfahrt verzögert sich.',m:'Türen erneut geschlossen',d:'Bitte geben Sie die Türen frei, damit wir abfahren können.'},
  ampel:{u:'einer ausgefallenen Ampel',a:'Die Bahnen fahren vorsichtig über die Kreuzung.',m:'Fahrt auf Sicht',d:null},
  bahnsteig:{u:'eines gesperrten Bahnsteigs',a:'Die Haltestelle wird nicht anbedient.',m:'Durchfahrt ohne Halt',d:(s,f)=>`Sehr geehrte Fahrgäste, die Haltestelle ${sprich(f.halte[s.halt].name)} wird heute nicht anbedient, der Bahnsteig ist gesperrt. Bitte steigen Sie an der nächsten Haltestelle aus.`},
  unfall:{u:'eines Verkehrsunfalls',a:'Der StadtBahn-Verkehr ist unterbrochen.',m:'Polizei, Feuerwehr und Rettungsdienst räumen die Unfallstelle',d:'Sehr geehrte Fahrgäste, wegen eines Verkehrsunfalls ist die Strecke vor uns gesperrt. Die Weiterfahrt verzögert sich. Bitte bleiben Sie im Wagen.',e:'Die Unfallstelle ist geräumt. Wir setzen die Fahrt langsam fort.'},
  notfall:{u:'eines Rettungseinsatzes',a:'Die Bahn hält länger als geplant.',m:'Rettungsdienst versorgt einen Fahrgast',d:'Sehr geehrte Fahrgäste, wegen eines medizinischen Notfalls hält diese Bahn am nächsten Halt länger. Bitte machen Sie den Rettungskräften Platz.',e:'Der Rettungseinsatz ist beendet. Wir setzen die Fahrt fort. Vielen Dank für Ihr Verständnis.'},
  polizei:{u:'eines Polizeieinsatzes',a:'Die Bahn hält länger als geplant.',m:'Polizei ist im Zug',d:'Sehr geehrte Fahrgäste, wegen eines Polizeieinsatzes verzögert sich die Weiterfahrt am nächsten Halt.',e:'Der Polizeieinsatz ist beendet. Wir setzen die Fahrt fort.'}};
// Ort einer Störung: Halt oder Abschnitt zwischen zwei Halten
export function ortVon(s,f){if(s.halt!==undefined&&f.halte[s.halt]&&!['langsam','gleis'].includes(s.art))return f.halte[s.halt].name;const u=s.u??s.w?.u??s.sig?.u??s.q?.u??f.uF,H=f.halte.filter(h=>!h.betr);let i=H.findIndex(h=>h.u>u);if(i<0)i=H.length-1;return i<1?H[0].name:`${H[i-1].name} bis ${H[i].name}`}
const abschnitt=o=>/ bis /.test(o)?`zwischen ${o.replace(' bis ',' und ')}`:`im Bereich der Haltestelle ${o}`;
// Fahrgastmeldung aus dem Zustand der Störung
export function meldung(s,f,ende){const T=TEXTE[s.art];if(!T)return null;const o=ortVon(s,f),ri=f.fgZiel,sp=max(0,f.delay);
  if(ende)return{titel:`Linie ${LN.id} – Störung beendet`,text:`Die Störung ${abschnitt(o)} in Richtung ${ri} ist beendet.${sp>60?` Es kann noch zu Verspätungen von etwa ${min(sp)} kommen.`:' Die Bahnen fahren wieder nach Plan.'}`};
  const a=s.art==='bahnsteig'?`Die Haltestelle ${o} wird in Richtung ${ri} nicht anbedient.`:T.a;
  return{titel:`Linie ${LN.id} – ${{unfall:'Verkehrsunfall',notfall:'Rettungseinsatz',polizei:'Polizeieinsatz',langsam:'Bauarbeiten',bahnsteig:'Haltestelle nicht anbedient'}[s.art]||'Betriebsstörung'}`,text:`Wegen ${T.u} ${s.art==='bahnsteig'?'gilt eine Änderung. ':`kommt es ${abschnitt(o)} in Richtung ${ri} zu Verspätungen. `}${a}`}}
export const durchsage=(s,f,ende)=>{const T=TEXTE[s.art],t=T&&(ende?T.e:T.d);return typeof t==='function'?t(s,f):t||null};
export function spaetAnsage(sek){return`Diese Bahn hat zurzeit etwa ${min(sek)} Verspätung. Wir bitten um Entschuldigung.`}
// Archiveintrag beim Ende einer Störung
export function eintrag(s,f){const T=TEXTE[s.art];return{datum:f.o.datum||'',art:s.name,ort:ortVon(s,f),ri:f.fgZiel,wagen:(f.nr||[]).join(' + '),von:round(s.z0??f.zeit),bis:round(f.zeit),dauer:max(0,round(f.zeit-(s.z0??f.zeit))),mass:T?T.m:'',spaet:round(max(0,f.delay))}}
// Hinweise der Leitstelle zur Fahrplanlage, nur im Führerraum
export function lageFunk(f){const d=f.delay,m=round(abs(d)/60),h=f.halte[f.idx];if(!h)return null;if(d>150&&(!f._lf||d>f._lf+120)){f._lf=d;return{t:`Wagen ${f.nr[0]}, du bist ${min(d)} zu spät. ${f.vorzug&&f.vorzug.heck-f.uF<500?'Der Zug vor dir ist auch verspätet, bitte Abstand halten.':'Bitte zügig abfertigen.'}`,d}}
  if(!f.amHalt&&f.idx>1&&d<-55&&f.t-(f._le2||-999)>260){f._le2=f.t;return{t:`Wagen ${f.nr[0]}, du bist ${min(-d)} zu früh. Bitte an der Haltestelle ${h.name} die Abfahrtszeit abwarten.`,d}}
  if(f._lf&&d<45){f._lf=0;return{t:`Wagen ${f.nr[0]}, du bist wieder im Plan. Danke.`,d}}return null}
