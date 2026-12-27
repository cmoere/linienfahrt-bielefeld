// WestfalenTarif, Auszug für Bielefeld. Preise laut mobiel.de und Preistabelle, Stand 1.1.2026, FahrradTagesTicket24 seit 1.8.2025.
// Vor 2026 sind nur die unten genannten Preise belegt, alles andere wird dann nicht verkauft.
export const STUFEN=[['KBI','Kurzstrecke Bielefeld'],['BI','Stadt Bielefeld'],['2T','Preisstufe 2T'],['3T','Preisstufe 3T'],['4T','Preisstufe 4T'],['5T','Preisstufe 5T'],['6T','Preisstufe 6T'],['7T','Preisstufe 7T']];
export const PRODUKTE=[{id:'einzel',n:'EinzelTicket',u:'Erwachsene',g:'e',d:90},{id:'kind',n:'EinzelTicket Kind',u:'6 bis 14 Jahre',g:'e',d:90},{id:'tag1',n:'TagesTicket24',u:'1 Person, 24 Stunden',g:'e',d:1440},{id:'tag5',n:'TagesTicket24',u:'bis 5 Personen, 24 Stunden',g:'e',d:1440},{id:'woche',n:'7 TageTicket',u:'7 Tage',g:'z',d:10080},{id:'rad',n:'FahrradTagesTicket24',u:'1 Fahrrad, 24 Stunden',g:'e',d:1440},{id:'anschluss',n:'AnschlussTicket',u:'je Fahrt',g:'e',d:90,fest:1},{id:'gruppe',n:'GruppenTicket',u:'je Erwachsenem oder bis zu 2 Kindern',g:'e',d:90,fest:1}];
const P26={einzel:{KBI:200,BI:360,'2T':480,'3T':630,'4T':900,'5T':1100,'6T':1480,'7T':1700},kind:{KBI:120,BI:190,'2T':260,'3T':340,'4T':470,'5T':590,'6T':710,'7T':740},tag1:{BI:670,'2T':850,'3T':1130,'4T':1560,'5T':1980,'6T':2550,'7T':2980},tag5:{BI:1700,'2T':1900,'3T':2520,'4T':3290,'5T':3720,'6T':4080,'7T':4140},woche:{BI:2880,'2T':3680,'3T':4790,'4T':5730,'5T':6860,'6T':8950,'7T':10140},rad:{BI:170,'2T':350,'3T':350,'4T':350,'5T':350,'6T':350,'7T':350},anschluss:{BI:290},gruppe:{BI:190}};
const P25={einzel:{BI:350},kind:{KBI:120,BI:190},rad:{BI:170}};
export const tarif=datum=>datum>='2026-01-01'?{P:P26,n:'Tarif ab 1.1.2026',hin:datum>='2027-01-01'?'Preise für 2027 sind noch nicht hinterlegt, es gilt der Stand 2026.':''}:{P:P25,n:'Tarif bis 31.12.2025',hin:'Für diesen Zeitraum sind nur wenige Preise belegt. Andere Tickets verkauft das Gerät dann nicht.'};
export const preis=(datum,id,st)=>tarif(datum).P[id]?.[st]??null;
// Servicegebühr für den Kauf im Bus: 20 Cent, für Zeittickets 2 Euro. Am Automaten keine
export const gebuehr=(art,p)=>art==='bus'?(p.g==='z'?200:p.fest||p.id==='rad'?0:20):0;
export const euro=c=>(c/100).toFixed(2).replace('.',',')+' €';
