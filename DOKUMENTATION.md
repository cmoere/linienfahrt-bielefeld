# Dokumentation zu Version 1.5.0

## Neu

- Virtuelles Stellwerk für die ganze Linie: Gleisabschnitte, Belegung über die volle Zuglänge, Fahrstraßen mit Verriegelung und Auflösung hinter dem Zug
- 68 belegte Signale an ihrem Standort, 53 davon nach dem Stadtbahn-Wiki Bielefeld, der Rest nach OpenStreetMap: Hauptsignale H 0 bis H 4, Fahrsignale, Weichen- und Überwegsignale
- Eigene Signalmodelle für Tunnel, Rampe und Straße, mit Mastschild, Namensschild und Schaltkasten
- Weichen mit sieben Zuständen und sichtbar laufenden Zungen
- Zugsicherung im Tunnel und am Niederwall: Bremskurve, Warnung, Zwangsbremsung
- Bremswege nach Masse, Fahrgästen, Neigung und Wetter
- Ampeln mit Anmeldung, Räumzeit und Autostau, an manchen Kreuzungen musst du warten
- Züge der Linien 2, 3 und 4 im gemeinsamen Abschnitt, alle Züge halten sich an Signale, Weichen und Tempo
- Acht Wendestellen und acht Betriebslagen mit Pendelbetrieb, Kurzwenden und Ersatzverkehr
- Neue Störungen: Freimeldung, Ampel, Gleisschaden, gesperrter Bahnsteig
- Stellwerksansicht im Menü und während der Fahrt mit Eingriffen in den laufenden Betrieb
- Signallexikon, Liste aller Signale und Weichen mit Quelle und Datenstand, Ausgabe als CSV und JSON
- Ausbildung mit neun Übungen, als Spielsimulation
- Fahrhilfen: nächstes Signal, Tempo, Bremspunkt, Weiche, Halt, einzeln abschaltbar
- Streckeneditor: Signale setzen, verschieben, Bilder ändern, Langsamfahrstellen, Test im Stellwerk
- Deutlich mehr Fahrgäste an den Halten und Passanten am Straßenrand, Fahrgastwechsel auch bei den anderen Zügen

## Behobene Fehler

- Einige Weichen waren mit falscher Befahrungsrichtung und falschem Abzweig hinterlegt
- Signale standen teils vor statt hinter dem Bahnsteigende
- Tempo stieg schon an, bevor der ganze Zug aus der Langsamfahrstelle war

## Offen oder nicht belegt

- Tunneltiefen, Rampenneigungen und Portalhöhen sind geschätzt. Nur die Ebenen am Hauptbahnhof (−2 und −3) sind belegt.
- Geländehöhen haben ein Raster von 25 m und können einige Meter abweichen.
- Dächer, Bänke, Masten und Farben der Haltestellen sind angenähert, Lage und Länge der Bahnsteige nicht.
- Zuordnung von Schotter und straßenbündigem Gleis ist aus Karten abgeleitet, nicht vor Ort geprüft.
- Tempo ohne Angabe in OpenStreetMap ist ergänzt, enge Bögen sind rechnerisch begrenzt.
- Signale ohne Eintrag im Stadtbahn-Wiki oder in OpenStreetMap sind aus der Lage der Kreuzung errechnet und in der Liste so gekennzeichnet.
- Weichen ohne belegtes Signal haben im Spiel einen Lageanzeiger. Ob dort einer steht, ist offen.
- Ampelphasen, Räumzeiten, Bremskurven und die Überwachung der Zugsicherung sind vereinfacht und angenommen. Einzelheiten der echten Anlage sind nicht öffentlich.
- H 3 und F 5 sind im Lexikon erklärt, werden im Spiel aber nicht geschaltet.
- Das Aussehen des Überwegsignals So 10 ist angenommen.
- Welche Wendestellen moBiel bei welcher Störung nutzt, ist nicht belegt. Belegt sind Jenaer Straße, Brackwede Bahnhof, Niederwall und die Schleife Kattenkamp.
- Wagennummern, Umläufe und Zugbildung der anderen Züge sind errechnet, nicht aus dem echten Dienstplan.
- Überhöhung in Kurven ist errechnet, eine Quelle dafür fehlt.
- Der Import der Landesdaten ist nur mit einem nachgebildeten Dienst getestet.
- Vom Führerstand des M8D gab es kein öffentliches Foto. Belegt sind GFK-Pult, Leuchttasten, Klimaanlage und Klappsitz, die Anordnung der Tasten und Instrumente ist angenommen.
- Lage der Drehgestelle, Achsstand, Raddurchmesser und Fußbodenhöhe sind geschätzt oder aus Fotos gemessen.
- Die Form der MB4-Wagenenden, die Geräte unter dem Boden und die Sitzaufteilung im M8D sind ergänzt.
- Leistungskurve, Bremswerte, Heizung und Beschlag sind angenähert.
- Die Klappstufen bleiben im Fahrbetrieb eingeklappt, weil die Linie 1 im Spiel nur Hochbahnsteige hat. In der Fahrzeughalle lassen sie sich ausklappen.
- Die Linien 2, 3 und 4 fahren nur als andere Züge im gemeinsamen Abschnitt. Ihre Zeiten sind angenommen, fahrbar sind sie nicht.
- Das Spiel ist noch nicht auf einem Windows-Rechner mit echter Grafikkarte getestet.

## Herkunft der Daten

| Daten | Quelle | Stand |
|---|---|---|
| Signalstandorte, Signalnamen, Signalbilder | Stadtbahn-Wiki Bielefeld (stadtbahn-bi.wiki), CC BY-SA 4.0 | geprüft auf Lage am Gleis |
| Bedeutung der Signale | BOStrab, Anlage 4 (gesetze-im-internet.de) | geprüft |
| Phasen, Bremskurven, Zeiten der Linien 2 bis 4 | keine Quelle | angenommen |
| Gleise, Weichen, Signale, Tempo | OpenStreetMap, ODbL, Stand 26.12.2026 | geprüft |
| Straßen, Grundrisse, Grünflächen | Stadt Bielefeld, CC BY 4.0 | geprüft |
| Geschosse, Dächer, Bäume, Zäune | OpenStreetMap, ODbL | teilweise vorhanden |
| Geländehöhen | EU-DEM v1.1, Copernicus | auf einige Meter genau |
| Fahrplan | moBiel, gültig ab 20.07.2026 | geprüft |
| Maße, Masse, Leistung, Plätze | moBiel, Fahrzeugdaten | geprüft |
| Ausstattung von M8D und MB4 | stadtbahn-bi.wiki | geprüft |
| Form, Fenster, Türen, Farben | Fotos bei Wikimedia Commons, ausgemessen, nicht übernommen | auf einige Zentimeter genau |
| Bahnsteiglage, Türsperrung | stadtbahn-bi.wiki | geprüft |
| Tunneltiefen, Ausstattung der Halte | keine Quelle | geschätzt |

## Aufbau

| Datei | Inhalt |
|---|---|
| `src/linie1.js` | Streckendatenbank |
| `src/route1.js` | Gleise, Höhen, Tunnel, Tempo, Weichen, Signale |
| `src/sim.js`, `src/sim1.js` | Fahrphysik, Zugsicherung, Störungen, Leitstelle |
| `src/stellwerk.js`, `src/wege.js` | Fahrstraßen, Weichen, Belegung, Ampeln, Wendestellen |
| `src/signaldaten.js`, `src/infra.js` | Signalregister, Quellen, Datenstand |
| `src/signale3d.js` | Signalmodelle, Weichenzungen |
| `src/leitstand.js`, `src/stellbild.js`, `src/lexikon.js`, `src/schulung.js` | Stelltisch, Signallexikon, Ausbildung, Fahrhilfen |
| `src/ki.js` | Züge nach Fahrplan, Umläufe |
| `src/world.js`, `src/world1.js` | Landschaft, Haltestellen, Tunnel, Brücken |
| `src/fahrzeugdaten.js` | Maße, Daten und Belegstand von M8D und MB4 |
| `src/wagen.js`, `src/fzmat.js` | Modelle und Materialien |
| `src/fuehrerstand.js`, `src/anlagen.js` | Pult, Schalter, Bordanlagen |
| `src/halle.js` | Galerie, Zugbildung, Fahrzeugeditor |
| `src/pruefung.js` | Automatische Streckenprüfung |
| `version.json` | Neueste Version für die Update-Suche |
