# Dokumentation zu Version 1.9.0

## Neu

- Ersatzbusse fahren bei gesperrter Strecke wirklich: an jede Bahn angeschlossen, mit Halten, Fahrgästen, Zielschild und Haltestellenmasten, auf Karte, Anzeigern und in der Leitstelle
- Fahrten vom und zum Betriebshof Sieker nach den Tabellen von moBiel, über das Gleisdreieck am Landgericht
- Alle Umläufe beginnen und enden jetzt in Sieker, an allen drei Tagesarten geht der Fahrplan ohne Lücke auf
- Letzte Fahrt um 0.30 Uhr ab Senne bis Hauptbahnhof ergänzt
- Autos biegen an echten Einmündungen ein und ab, statt am Ende der Straße zu verschwinden
- Mehrere Spielstände mit Namen, Vorschau, Export und Import
- Ein Spielstand enthält jetzt auch Störungen, Meldungen, Funk und die genaue Lage aller anderen Züge
- Prüfsumme und Kopie je Spielstand, nach einem Abbruch bietet das Spiel die letzte Fahrt an
- Fehlerprotokoll und Fehlerbericht als Datei, es wird nichts verschickt
- Updates prüfen vorher den freien Speicherplatz
- Ladebildschirm mit den wirklichen Schritten und ihrer Dauer
- Joystick, Gamepad und externe Fahrhebel anlernen, Totzone, Kennlinie, Umkehrung, Steuerungsprofile und Hinweis auf doppelte Belegung
- Untertitel für Ansagen und Funk, größere Schrift, stärkere Kontraste, Blitze abschaltbar
- Handbuch im Spiel
- Eigene Tondateien für die Haltestellenansagen
- Diagnoseanzeige mit Bildrate, Speicher, Weichen, Signalen und Fahrstraßen (F5)
- Leistungstest an 17 Messstellen mit Empfehlung für die Grafikstufe
- Programm für Macs mit Apple-Chip

## Behobene Fehler

- Die Abfahrt um 7.56 Uhr ab Senne fuhr bis Schildesche. Laut Tabelle endet sie am Adenauerplatz und rückt nach Sieker ein
- Im Fahrgastmodus schlossen die Türen teils nach drei Sekunden, der Fahrer wartet jetzt
- Züge der Linie 1 tauchten morgens an den Endstationen auf und verschwanden dort nachts
- Bäume in der Nähe der Gleise ragten mit der Krone in den Fahrweg
- Bei Fehlern im Programm lief das Spiel still weiter, jetzt hält es an und sichert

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
- Hinter dem Rathaus sind die Gleise der Linien 3 und 4 auf rund 180 m geradeaus ergänzt. Auf der Karte ist der Weg der Linien 2, 3 und 4 zwischen den Halten vereinfacht gezeichnet. Der Halt Marktstraße liegt dort, wo die offenen Daten August-Schroeder-Straße nennen.
- Einsatzfahrzeuge und Uniformen sind eigene Gestaltungen ohne Wappen, Abläufe und Wartezeiten sind für das Spiel angenommen.
- Vom Führerstand des M8D gab es kein öffentliches Foto. Belegt sind GFK-Pult, Leuchttasten, Klimaanlage und Klappsitz, die Anordnung der Tasten und Instrumente ist angenommen.
- Lage der Drehgestelle, Achsstand, Raddurchmesser und Fußbodenhöhe sind geschätzt oder aus Fotos gemessen.
- Die Form der MB4-Wagenenden, die Geräte unter dem Boden und die Sitzaufteilung im M8D sind ergänzt.
- Leistungskurve, Bremswerte, Heizung und Beschlag sind angenähert.
- Die Klappstufen bleiben im Fahrbetrieb eingeklappt, weil die Linie 1 im Spiel nur Hochbahnsteige hat. In der Fahrzeughalle lassen sie sich ausklappen.
- Geräusche sind künstlich erzeugt, keine Aufnahmen echter Wagen. Ob sie dem Original gleichen, ist nicht geprüft. Ansagen spricht die Windows-Stimme.
- Funk, Leitstelle, Störungsmeldungen, Auslastung und Szenarien sind eine Simulation ohne Verbindung zu moBiel. Texte und Zahlen sind für das Spiel ausgedacht.
- Lage und Umriss von Kunsthalle, Marienkirche, Altem Rathaus, Theater, Bartholomäuskirche und Glückundseligkeit sind echt, Türme, Giebel, Farben und Fenster vereinfacht. Alle übrigen Häuser haben Fassaden aus dem Baukasten.
- Eisenbahn bei Brackwede: Lage vom Stadtplan auf etwa 3 m abgegriffen. Höhe, Zahl der Abstellgleise, Masten und Züge sind angenähert, ein Fahrplan der Eisenbahn ist nicht enthalten. Der Bahnhof Brackwede selbst fehlt.
- Stadtbusse im Straßenverkehr fahren ohne Linie und Fahrplan.
- Ersatzbusse: Takt, Fahrzeit, Zahl der Busse und Lage der Ersatzhaltestellen sind angenommen. In der 3D-Welt fahren sie neben der Bahn zwischen Landgericht und Brackwede Friedhof, sonst nur auf Karte und in der Leitstelle.
- Noch nicht enthalten: Import von GTFS-Fahrplänen, Fahrplaneditor, Fahrerdienste mit Ablösung, reiner Leitstellenmodus, fließende Wetterwechsel, Radfahrer, Rollstühle und Kinderwagen, signierte Update-Pakete.
- Die Linien 2, 3 und 4 fahren nur als andere Züge, fahrbar sind sie nicht. Fahrten, die es nur an Vorlesungstagen gibt, fehlen. Wagennummern sind errechnet.
- Fahrten vom und zum Betriebshof Sieker fährt nur die KI. Wohin der letzte Zug nach 0.52 Uhr ab Hauptbahnhof fährt, steht in keiner Tabelle, sein weiterer Weg ist angenommen.
- Originalaufnahmen der Bielefelder Ansagen sind nicht enthalten. Belegt ist nur, dass moBiel an Endhaltestellen, Jahnplatz und Hauptbahnhof eine männliche Computerstimme nutzt, der Wortlaut im Spiel ist angenommen.
- Die Mac-Fassung ist gebaut, aber auf keinem Mac gestartet worden. Sie ist nicht bei Apple beglaubigt.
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
| Lage der Halte der Linien 2, 3 und 4 | moBiel, Open Data Bielefeld, CC BY 4.0 | geprüft |
| Lage der Eisenbahngleise bei Brackwede | OpenStreetMap, ODbL, vom Stadtplan abgegriffen | auf etwa 3 m genau |
| Höhen und Farben der markanten Gebäude | OpenStreetMap, waymarking.com, mycityhunt.de | teilweise, Rest geschätzt |
| Männliche Stimme auf Bahnsteigen | Neue Westfälische, Februar 2025 | nur Stimme belegt, Wortlaut angenommen |
| Fahrten nach Sieker | moBiel, Tabellen der Linien 1 und 2, gültig ab 20.07.2026 | geprüft |
| Geräusche | für das Spiel erzeugt | nicht geprüft |
| Tunneltiefen, Ausstattung der übrigen Halte | keine Quelle | geschätzt |

## Aufbau

Formate und Zusammenhänge: [docs/technik.md](docs/technik.md). Bestandsaufnahme: [docs/status.md](docs/status.md). Ergebnisse der Prüfungen: [docs/testbericht.md](docs/testbericht.md).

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
