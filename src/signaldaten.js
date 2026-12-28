// Signalstandorte nach dem Stadtbahn-Wiki Bielefeld (stadtbahn-bi.wiki, Kategorie Signal, CC BY-SA 4.0, abgefragt am 26.12.2026).
// [Bezeichnung, Breite 52°/51° Minuten Sekunden, Länge 8° Minuten Sekunden, Signalbilder, Gleis (1 Richtung Senne, -1 Richtung Schildesche, 0 Zweig oder Wendegleis), gegen (1: gilt für Fahrten entgegen der Regelrichtung)]
export const WIKI=[
['KAT 11',52,2,58.06,32,37.90,'F0 F1',1,0],['KAT 12',52,2,55.54,32,38.54,'F0 F1',-1,0],
['POG 11',52,2,52.22,32,39.80,'So10',1,0],['POG 12',52,2,51.68,32,40.09,'So10',-1,0],
['DEC 11',52,2,48.95,32,38.80,'So10',1,0],['DEC 12',52,2,48.41,32,38.65,'So10',-1,0],
['HAM 11',52,2,44.41,32,38.22,'So10',1,0],['HAM 12',52,2,43.33,32,38.69,'So10',-1,0],
['MEI 11',52,2,40.45,32,38.54,'So10',1,0],['MEI 12',52,2,39.73,32,38.90,'Bü0 Bü1',-1,0],
['ENG 11',52,2,35.59,32,38.18,'So10',1,0],['ENG 12',52,2,35.20,32,38.54,'So10',-1,0],
['SUB A1',52,2,9.02,32,19.75,'H0 H1 H2 H3 H4',1,0],['SUB F2',52,2,9.02,32,20.00,'H0 H1 H2 H3 H4',-1,1],
['SUB E2',52,2,2.72,32,20.98,'H0 H1 H2 H3 H4',-1,0],['SUB S2',52,2,1.46,32,20.87,'H0 H1 H2 H3 H4',1,0],
['HBF S8',52,1,59.66,32,21.30,'H0 H1 H2 H3 H4',-1,0],['HBF S6',52,1,55.09,32,15.47,'H0 H1 H2 H3 H4',0,0],['HBF S4',52,1,49.66,32,5.75,'H0 H1 H2 H3 H4',-1,0],
['HBF E5',52,1,49.87,32,5.68,'H0 H1 H2 H3 H4',1,0],['HBF F5',52,1,45.77,32,5.03,'H0 H1 H2 H3 H4',1,1],['HBF A5',52,1,44.33,32,5.14,'H0 H1 H2 H3 H4',1,0],
['HBF A2',52,1,44.04,32,5.06,'H0 H1 H2 H3 H4',-1,0],['HBF F2',52,1,41.99,32,6.04,'H0 H1 H2 H3 H4',-1,1],['HBF E2',52,1,40.48,32,6.58,'H0 H1 H2 H3 H4',-1,0],
['HBF A1',52,1,42.02,32,5.50,'H0 H1 H2 H3 H4',0,0],['HBF A3',52,1,41.95,32,5.50,'H0 H1 H2 H3 H4',0,0],['HBF F1',52,1,44.36,32,4.67,'H0 H1 H2 H3 H4',0,1],['HBF F3',52,1,43.82,32,4.45,'H0 H1 H2 H3 H4',0,1],
['HBF S1',52,1,37.78,32,6.90,'H0 H1 H2 H3 H4',0,0],['HBF S3',52,1,35.29,32,6.72,'H0 H1 H2 H3 H4',0,0],
['JPL S2',52,1,33.24,32,6.79,'H0 H1 H2 H3 H4',-1,0],['JPL E1',52,1,28.38,32,3.62,'H0 H1 H2 H3 H4',1,0],['JPL F1',52,1,28.56,32,3.73,'H0 H1 H2 H3 H4',1,1],['JPL A2',52,1,28.24,32,4.24,'H0 H1 H2 H3 H4',-1,0],
['JPL A1',52,1,25.14,32,1.90,'H0 H1 H2 H3 H4',1,0],['JPL F2',52,1,24.13,32,2.22,'H0 H1 H2 H3 H4',-1,1],['JPL E2',52,1,21.58,32,1.75,'H0 H1 H2 H3 H4',-1,0],
['RTH E1',52,1,17.40,32,3.77,'H0 H1 H2 H3 H4',1,0],['RTH F1',52,1,14.88,32,4.27,'H0 H1 H2 H3 H4',1,1],['RTH A2',52,1,14.88,32,4.63,'H0 H1 H2 H3 H4 So1 So3 G4',-1,0],
['RTH A1',52,1,12.65,32,4.13,'F0 F1 F3 F5',1,0],['RTH F2',52,1,12.36,32,4.42,'F0 F1 F5',-1,1],['RTH E2',52,1,11.03,32,5.89,'F0 F2 F3 F5',0,0],
['LAG S1',52,1,10.24,32,3.01,'H0 H1 H2 H3 H4',1,0],['LAG K13',52,1,9.44,32,2.83,'H0 H1 H2 H3 H4',0,0],['LAG S12',52,1,9.30,32,2.98,'H0 H1 H2 H3 H4',-1,0],
['LAG S11',52,1,7.32,32,1.75,'H0 H1 H2 H3 H4',1,0],['LAG K23',52,1,6.96,32,1.97,'F0 F2 F5',0,0],['LAG S2',52,1,4.48,32,1.39,'H0 H1 H2 H3 H4',-1,0],
['BRW B1',51,59,13.45,30,57.17,'W11 W12 So12',1,0],['WAT 11',51,58,46.81,32,1.43,'H0 H1',1,0],['WAT 12',51,58,45.80,32,4.49,'H0 H1',-1,0]];
export const lage=([, g,m,s,lm,ls])=>[(8+lm/60+ls/3600-8.5335)*68504,-(g+m/60+s/3600-52.0235)*111320];

// Überwege mit Fahrersignal, die im Straßendatensatz nur als Fußweg stehen
export const UEBERWEGE={KAT:'Kattenkamp',POG:'Am Poggenbrink',ENG:'Engersche Straße'};
// Abweichungen zwischen den Quellen und wie sie gelöst sind
export const HINWEISE={'HBF A5':'Wiki und OpenStreetMap liegen rund 80 m auseinander, übernommen ist die Lage am Bahnsteigende (OpenStreetMap)','SUB S2':'Gerade Nummer, die Koordinate liegt aber auf dem Gleis Richtung Senne. Nach Koordinate eingebaut','JEN S1':'Aus OpenStreetMap','RTH A1':'Wiki nennt F 5, OpenStreetMap F 4. Beide Bilder sind hinterlegt'};

// Zusatzlampe T (BOStrab A 1, Türen schließen) an Fahrsignalen: [Gleis, x, z] aus OpenStreetMap
export const TLAMPE=[[1,-592.81,679.70],[-1,-1091.62,1500.04],[-1,-2081.38,2724.95],[-1,-1254.73,3996.82]];
// Kreuzungen, an denen OpenStreetMap Fahrsignale oder Ampeln führt, der Straßendatensatz aber keine Anlage: Streckenmeter
export const KREUZLSA=[[5144,'Gleisdreieck Landgericht'],[9944,'Hauptstraße']];
// Fußgängerampeln über die Hauptstraße in Brackwede (OpenStreetMap: crossing=traffic_signals). Fahrsignale der Bahn sind dort angenommen
export const FUSSLSA=[[5469,'Fußgängerampel vor Adenauerplatz'],[8088,'Fußgängerampel Brackwede Bahnhof'],[9030,'Fußgängerampel Gaswerkstraße'],[9361,'Fußgängerampel Normannenstraße'],[10432,'Fußgängerampel Brackwede Friedhof']];
// Fußwege mit Licht, an denen kein Fahrsignal steht: gelbes Wechselblinklicht warnt vor der Bahn (Rathaus, Adenauerplatz). Bauform angenommen
export const WARNLICHT=[[4637,'Rathaus'],[5707,'Adenauerplatz']];
