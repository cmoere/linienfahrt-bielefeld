# Dokumentation zu Version 1.6.0

## Neu

- Fahrgäste und Passanten neu: 42 verschiedene Menschen mit Gesicht, Kleidung und echten Bewegungen, sie gehen, warten, tippen am Telefon, reden und sitzen
- Im Wagen sitzen und stehen so viele Fahrgäste, wie an Bord sind
- Neue Bildberechnung mit weichen Schatten in Ecken, Lichtschein, Filmfarben und feinerer Kantenglättung
- Bäume und Büsche mit echten Blättern, Rinde und leichtem Wind, Farben je nach Jahreszeit, im Winter mit kahlen Zweigen
- Autos mit runder Karosserie, Scheiben, Felgen, Kennzeichen, Scheinwerfern und Bremslicht
- Fassaden mit Mauerwerk, Putz, tiefen Fensterlaibungen, Vorhängen und Schaufenstern
- Asphalt, Schotter, Pflaster, Platten, Beton und Dächer mit fühlbarer Struktur
- Straßenlaternen und Bahnsteigleuchten beleuchten nachts Menschen, Wagen und Boden
- Hänge des Teutoburger Waldes mit Baumkronen, Hecken und Grasbüschel mit Blättern und Halmen
- Züge der Linien 2, 3 und 4 fahren zwischen Landgericht und Hauptbahnhof nach dem echten Fahrplan von moBiel, mit Ziel und Fahrten an Schultagen

## Behobene Fehler

- Längssitze ragten durch die Seitenwand
- Regentropfen und Beschlag auf der Frontscheibe leuchteten nachts zu hell
- Mehrere Fahrten nacheinander belegten immer mehr Grafikspeicher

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
- Die Linien 2, 3 und 4 fahren nur als andere Züge im gemeinsamen Abschnitt, fahrbar sind sie nicht. Fahrten, die es nur an Vorlesungstagen gibt, fehlen. Wagennummern sind errechnet.
- Züge, die laut Tabelle als Linie 1 von oder nach Sieker ein- und ausrücken, fehlen.
- Gesichter, Kleidung und Automodelle sind frei gewählt. Fassaden, Läden und Bäume zeigen nicht die echten Gebäude und Pflanzen am Standort.
- Die neue Grafik braucht mehr Leistung. Auf schwächeren Rechnern hilft die niedrige Stufe in den Einstellungen.
- Das Spiel ist noch nicht auf einem Windows-Rechner mit echter Grafikkarte getestet.

## Herkunft der Daten

| Daten | Quelle | Stand |
|---|---|---|
| Signalstandorte, Signalnamen, Signalbilder | Stadtbahn-Wiki Bielefeld (stadtbahn-bi.wiki), CC BY-SA 4.0 | geprüft auf Lage am Gleis |
| Bedeutung der Signale | BOStrab, Anlage 4 (gesetze-im-internet.de) | geprüft |
| Phasen, Bremskurven | keine Quelle | angenommen |
| Fahrpläne der Linien 2, 3 und 4 | moBiel, gültig ab 20.07.2026 | geprüft |
| Menschen und Bewegungen | Microsoft Rocketbox Avatar Library, MIT-Lizenz | übernommen |
| Blätter, Rinde, Gras, Erde | ez-tree von Daniel Greenheck, MIT-Lizenz | übernommen |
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
| `src/people.js`, `src/baeume.js`, `src/autos.js` | Menschen, Bäume, Autos |
| `src/bild.js`, `src/textures.js` | Bildberechnung, Oberflächen |
| `modelle/`, `build/modelle/` | Figuren und Bilder, Werkzeuge dafür |
| `src/andereplan.js`, `build/fahrplan/` | Fahrpläne der Linien 2 bis 4 |
| `src/fahrzeugdaten.js` | Maße, Daten und Belegstand von M8D und MB4 |
| `src/wagen.js`, `src/fzmat.js` | Modelle und Materialien |
| `src/fuehrerstand.js`, `src/anlagen.js` | Pult, Schalter, Bordanlagen |
| `src/halle.js` | Galerie, Zugbildung, Fahrzeugeditor |
| `src/pruefung.js` | Automatische Streckenprüfung |
| `version.json` | Neueste Version für die Update-Suche |
