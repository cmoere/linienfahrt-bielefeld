// Fahrzeugdaten M8D und MB4 (Maße, Masse, Leistung, Plätze: moBiel). Eigenes Paket
export const FZG={
  // Daten: moBiel, Fahrzeugdaten StadtBahn-Wagen M8D und MB4
  m8d2:{name:'M8D + M8D',info:'53,78 m, 126 Sitz- und 182 Stehplätze',art:'bahn',typ:'M8D',zug:['M8D','M8Dr'],leer:68,kw:760,L:53.78,B:2.3,P:380/42,a:1.12,vmax:70,cap:308,tueren:8},
  m8dmb4:{name:'M8D + MB4 + M8D',info:'68,02 m, 152 Sitz- und 237 Stehplätze',art:'bahn',typ:'M8D',zug:['M8D','MB4','M8Dr'],leer:84.1,kw:760,L:68.02,B:2.3,P:760/104,a:.95,vmax:70,cap:389,tueren:11}};
// Türmitten je Wagen ab Zugspitze in Metern
export const TUEREN={M8D:[4.1,8.55,18.34,22.79],MB4:[1.95,7.12,12.29]};
