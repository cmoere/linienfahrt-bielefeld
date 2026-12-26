# Dokumentation zu Version 1.7.0

## Neu

- U-Bahnhof Hauptbahnhof nach Fotos nachgebaut: Schachbrettboden, Kacheln, Deckenlamellen, Zwischengeschoss, Treppen und Rolltreppen
- U-Bahnhof Jahnplatz mit Gewölbe, roten Rundstützen, Lichtkanal, gelbem Leuchtenband und Uhr, die die Spielzeit zeigt
- Haltestelle Rathaus mit Glasdächern auf Stahlträgern und Sandsteinwand
- Anzeiger an den Haltestellen zeigen die nächsten Abfahrten mit Linie, Ziel und Minuten
- Führerstand mit Fahrplanhalter, Funkgerät, Lüfter, Sicherungskasten und Feuerlöscher, Rückwand in Grau
- Innenräume mit gewölbten Sitzschalen, neuen Stoffen, Entwertern, Halteschlaufen im MB4 und Aushängen
- Linien 3 und 4 fahren auf ganzer Länge nach Fahrplan auf Karte und in der Leitstelle, hinter dem Rathaus sind ihre Züge weiter zu sehen
- Einsätze: Verkehrsunfall im Gleis, medizinischer Notfall im Zug und Polizeieinsatz am Halt, mit Funk, Wartezeit und Freigabe
- Streifenwagen, Rettungswagen, Notarztwagen und Löschfahrzeug mit Blaulicht und Martinshorn, dazu Polizisten, Rettungskräfte und Feuerwehrleute
- Autos bilden eine Gasse, der Querverkehr wartet, wenn ein Einsatzfahrzeug kommt
- Fahrgäste sehen dem Zug entgegen und treten von der Kante zurück, Passanten bleiben bei Einsätzen stehen
- Neue Auswahl „Einsätze“ im Menü: keine, selten, normal, oft

## Behobene Fehler

- Am Jahnplatz standen an den Enden offene Tunnelröhren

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
- Hauptbahnhof, Jahnplatz und Rathaus sind nach Fotos nachgebaut. Maße, Lage der Treppen und Einbauten sind geschätzt.
- Hinter dem Rathaus sind die Gleise der Linien 3 und 4 auf rund 180 m geradeaus ergänzt. Auf der Karte ist ihr Weg zwischen den Halten vereinfacht gezeichnet. Der Halt Marktstraße liegt dort, wo die offenen Daten August-Schroeder-Straße nennen.
- Einsatzfahrzeuge und Uniformen sind eigene Gestaltungen ohne Wappen, Abläufe und Wartezeiten sind für das Spiel angenommen.
- Vom Führerstand des M8D gab es kein öffentliches Foto. Belegt sind GFK-Pult, Leuchttasten, Klimaanlage und Klappsitz, die Anordnung der Tasten und Instrumente ist angenommen.
- Lage der Drehgestelle, Achsstand, Raddurchmesser und Fußbodenhöhe sind geschätzt oder aus Fotos gemessen.
- Die Form der MB4-Wagenenden, die Geräte unter dem Boden und die Sitzaufteilung im M8D sind ergänzt.
- Leistungskurve, Bremswerte, Heizung und Beschlag sind angenähert.
- Die Klappstufen bleiben im Fahrbetrieb eingeklappt, weil die Linie 1 im Spiel nur Hochbahnsteige hat. In der Fahrzeughalle lassen sie sich ausklappen.
- Die Linien 2, 3 und 4 fahren nur als andere Züge, fahrbar sind sie nicht. Fahrten, die es nur an Vorlesungstagen gibt, fehlen. Wagennummern sind errechnet.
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
| Aussehen von Hauptbahnhof, Jahnplatz, Rathaus und Innenräumen | Fotos bei Wikimedia Commons, nachgebaut, nicht übernommen | Maße geschätzt |
| Lage der Halte der Linien 3 und 4 | moBiel, Open Data Bielefeld, CC BY 4.0 | geprüft |
| Tunneltiefen, Ausstattung der übrigen Halte | keine Quelle | geschätzt |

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
