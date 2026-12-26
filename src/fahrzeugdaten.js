// Fahrzeugdaten M8D und MB4. Eigenes Paket, damit Maße ohne das ganze Programm aktualisiert werden können
// Herkunft je Angabe: b = Datenblatt oder Fachquelle, r = aus Fotos ausgemessen, n = nicht belegt, sinnvoll angenommen
export const FZG={
  m8d2:{name:'M8D + M8D',info:'53,78 m, 126 Sitz- und 182 Stehplätze',art:'bahn',typ:'M8D',zug:['M8D','M8Dr'],leer:68,kw:760,L:53.78,B:2.3,P:380/42,a:1.12,vmax:70,cap:308,tueren:6},
  m8dmb4:{name:'M8D + MB4 + M8D',info:'68,02 m, 152 Sitz- und 237 Stehplätze',art:'bahn',typ:'M8D',zug:['M8D','MB4','M8Dr'],leer:84.1,kw:760,L:68.02,B:2.3,P:760/104,a:.95,vmax:70,cap:389,tueren:9}};
// Daten je Wagen für Galerie und Zugkonfigurator
export const WAGEN={
  M8D:{name:'Stadtbahnwagen M8D',nr:[560,595],laenge:26.89,leer:34,sitz:63,steh:91,kw:380,bau:n=>n<580?(n===575?1995:1994):n<593?1998:1999},
  MB4:{name:'Beiwagen MB4',nr:[511,515],laenge:14.24,leer:16.1,sitz:26,steh:55,kw:0,bau:()=>1999}};
// Baumaße in Metern. Längs ab Wagenanfang (Bugspitze), Höhen über Schienenoberkante
export const MASSE={
  M8D:{laenge:26.89,kasten:[10,5.39,10],fuge:.4,breite:2.3,bug:.77,verj:1.6,rake:1,dreh:[2.6,10.2,15.99,23.59],achs:1.8,rad:.66,
    h:{unten:.35,blau:.74,fu:1.67,fo:2.86,s0:2.95,s1:3.11,kante:3.32,dach:3.42,first:3.47,boden:.9},
    tuer:[5.9,13.095,20.29],tuerw:[1.3,1.3,1.3],
    fenster:[[[1.92,3.28],[3.52,4.88],[6.86,8.26]],[[.34,1.66],[3.73,5.05]],[[1.74,3.14],[5.12,6.48],[6.72,8.08]]],
    pan:{fuss:7.0,l1:1.76,l2:2.24,v:.48},kupplung:.58,licht:{y:.99,innen:.40,aussen:.62,r:.075},auge:[0,2.2,1.42],spiegel:[1.23,2.40,.34],reihe:.79},
  MB4:{laenge:14.24,kasten:[13.54],fuge:0,breite:2.3,bug:.93,verj:1.05,rake:.12,dreh:[3.75,9.79],achs:1.8,rad:.66,
    h:{unten:.35,blau:.74,fu:1.67,fo:2.86,s0:2.95,s1:3.11,kante:3.32,dach:3.42,first:3.47,boden:.9},
    tuer:[1.6,6.77,11.94],tuerw:[.8,1.3,.8],
    fenster:[[[2.43,3.91],[4.18,5.68],[7.86,9.36],[9.63,11.11]]],
    pan:{fuss:3.4,l1:1.76,l2:2.24,v:.48},kupplung:.58,licht:null,auge:[0,2.45,6.0],reihe:.5}};
// Farbgebungen: nur, was auf Fotos des Vorbilds belegt ist
export const LACKE={
  led:{name:'Regelfarben, LED-Anzeigen (ab etwa 2011)',anzeige:'led'},
  rollband:{name:'Regelfarben, Rollbandanzeigen (bis etwa 2011)',anzeige:'rollband'}};
export const FARBEN={weiss:'#eceeec',blau:'#1f5d93',orange:'#dc5524',tuer:'#d84c1c',band:'#383d49',dach:'#4a4f54',aggregat:'#3c4146'};
// Belegstand der einzelnen Angaben für Lexikon und Galerie: [Wagen, Angabe, Wert, Stand, Quelle]
export const ANGABEN=[
  ['M8D','Länge über Kupplung','26,89 m','b','moBiel; Wikipedia nennt 27,19 m'],['M8D','Breite und Höhe','2,30 m, 3,62 m','b','moBiel'],['M8D','Leermasse','34 t','b','moBiel'],['M8D','Antrieb','4 × 95 kW, Drehstrom, wassergekühlt','b','moBiel'],['M8D','Plätze','63 Sitz-, 91 Stehplätze','b','moBiel'],["M8D","Achsfolge","Bo'2'2'Bo'",'b','stadtbahn-bi.wiki'],['M8D','Türen je Seite','3 Doppeltüren, 1,30 m lichte Weite','b','Fotos, stadtbahn-bi.wiki'],['M8D','Führerstände','vorn voll, hinten nur zum Rangieren','b','moBiel, stadtbahn-bi.wiki'],['M8D','Pult','GFK mit Leuchttasten, früher Folientastatur','b','stadtbahn-bi.wiki'],['M8D','Anordnung der Tasten und Instrumente','nach üblichem Aufbau','n','kein Foto gefunden'],['M8D','Fenster, Türen, Farbkanten','aus Seitenfotos gemessen','r','Wikimedia Commons, Wagen 580, 588, 591'],['M8D','Stirnwand, Scheibenneigung, Lampen','aus Fotos gemessen','r','Wikimedia Commons, Wagen 572, 574, 588'],['M8D','Heckform und Heckleuchten','aus Fotos','r','Wikimedia Commons, Jahnplatz 2024'],['M8D','Lage der Drehgestelle','2,60 m hinter dem Bug','n','geschätzt, auf Fotos verdeckt'],['M8D','Achsstand und Raddurchmesser','1,80 m, 0,66 m','n','geschätzt'],['M8D','Fußbodenhöhe','0,90 m','r','aus Türhöhe gemessen'],['M8D','Dachaufbauten','aus Fotos','r','Wikimedia Commons, Wagen 562, 580'],['M8D','Sitzaufteilung','zu 63 Plätzen ergänzt','r','Innenfotos 2012, Zahl von moBiel'],['M8D','Kupplung','hinten BSI, vorn Hilfskupplung hinter der Schürze','b','stadtbahn-bi.wiki'],
  ['MB4','Länge über Kupplung','14,24 m','b','moBiel'],['MB4','Leermasse','16,1 t','b','moBiel'],['MB4','Plätze','26 Sitz- (davon 4 Klappsitze), 55 Stehplätze','b','moBiel, stadtbahn-bi.wiki'],["MB4","Achsfolge","2'2', ohne Antrieb",'b','stadtbahn-bi.wiki'],['MB4','Stromabnehmer','eigener, für Bordstrom und Heizung','b','moBiel'],['MB4','Türen je Seite','1 Doppeltür, 2 schmale Türen','b','stadtbahn-bi.wiki'],['MB4','Fenster, Türen, Stromabnehmer','aus Seitenfoto gemessen','r','Wikimedia Commons, Wagen 512'],['MB4','Lage der Drehgestelle','3,75 m vom Wagenende','r','aus Seitenfoto, ungenau'],['MB4','Wagenenden','leicht verjüngt','n','auf Fotos nicht sicher erkennbar'],['MB4','Längssitze','22 fest, 4 klappbar','b','stadtbahn-bi.wiki']];
// Für ältere Spielversionen bis 1.3.0
export const TUEREN={M8D:[4.1,8.55,18.34,22.79],MB4:[1.95,7.12,12.29]};
