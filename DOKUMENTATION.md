# Dokumentation zu Version 1.4.0

## Neu

- M8D und MB4 von Grund auf neu gebaut, nach Datenblatt und ausgemessenen Fotos der Wagen 512, 562, 572, 574, 580, 588 und 591
- Drehgestelle richten sich am Gleis aus, Faltenbälge und Kupplungen folgen beiden Wagenenden
- Eigener Stromabnehmer am MB4, alle Stromabnehmer heben, senken und folgen dem Fahrdraht
- Neuer Führerstand: 31 Bedienteile, alle anklickbar und mit Wirkung, dazu Tacho, Spannung, Strom, Meldeleuchten und Bordrechner
- Zwei Außenspiegel mit echtem Spiegelbild in drei Gütestufen, Sitzhöhe, Sitzlage und Blickfeld einstellbar
- Türen öffnen einzeln, wo jemand ein- oder aussteigen will, mit Taster, Warnlicht und Schwenkschiebebewegung
- Innenräume beider Wagen mit 63 und 26 Sitzen, begehbar vom Bug bis zum Heck
- Regentropfen, Wischerfeld, Waschanlage, Beschlag, Heizung und Lüftung
- Zielanzeige für Linie, Betriebsfahrt und Sonderfahrt, als LED-Matrix oder Rollband
- Fahrzeughalle mit Galerie, Zugbildung nach Wagennummern, eigener Logodatei und Fahrzeugeditor

## Behobene Fehler

- Der M8D hatte vier statt drei Doppeltüren je Seite
- Dem MB4 fehlte der Stromabnehmer
- Das Leuchtenband im Wagen saß an den Seiten statt in der Mitte
- Haltestangen waren gelb statt aus Edelstahl

## Offen oder nicht belegt

- Tunneltiefen, Rampenneigungen und Portalhöhen sind geschätzt. Nur die Ebenen am Hauptbahnhof (−2 und −3) sind belegt.
- Geländehöhen haben ein Raster von 25 m und können einige Meter abweichen.
- Dächer, Bänke, Masten und Farben der Haltestellen sind angenähert, Lage und Länge der Bahnsteige nicht.
- Zuordnung von Schotter und straßenbündigem Gleis ist aus Karten abgeleitet, nicht vor Ort geprüft.
- Tempo ohne Angabe in OpenStreetMap ist ergänzt, enge Bögen sind rechnerisch begrenzt.
- Blocksignale stehen nur dort, wo OpenStreetMap sie enthält. Weitere Signale im Tunnel fehlen.
- Wagennummern, Umläufe und Zugbildung der anderen Züge sind errechnet, nicht aus dem echten Dienstplan.
- Überhöhung in Kurven ist errechnet, eine Quelle dafür fehlt.
- Der Import der Landesdaten ist nur mit einem nachgebildeten Dienst getestet.
- Vom Führerstand des M8D gab es kein öffentliches Foto. Belegt sind GFK-Pult, Leuchttasten, Klimaanlage und Klappsitz, die Anordnung der Tasten und Instrumente ist angenommen.
- Lage der Drehgestelle, Achsstand, Raddurchmesser und Fußbodenhöhe sind geschätzt oder aus Fotos gemessen.
- Die Form der MB4-Wagenenden, die Geräte unter dem Boden und die Sitzaufteilung im M8D sind ergänzt.
- Leistungskurve, Bremswerte, Heizung und Beschlag sind angenähert.
- Die Klappstufen bleiben im Fahrbetrieb eingeklappt, weil die Linie 1 im Spiel nur Hochbahnsteige hat. In der Fahrzeughalle lassen sie sich ausklappen.
- Die Linien 2, 3 und 4 fahren nicht, ihre Gleise sind nur an den Abzweigen zu sehen.
- Auf einem echten Windows-Rechner ist diese Version noch nicht getestet.

## Herkunft der Daten

| Daten | Quelle | Stand |
|---|---|---|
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
| `src/ki.js` | Züge nach Fahrplan, Umläufe |
| `src/world.js`, `src/world1.js` | Landschaft, Haltestellen, Tunnel, Brücken |
| `src/fahrzeugdaten.js` | Maße, Daten und Belegstand von M8D und MB4 |
| `src/wagen.js`, `src/fzmat.js` | Modelle und Materialien |
| `src/fuehrerstand.js`, `src/anlagen.js` | Pult, Schalter, Bordanlagen |
| `src/halle.js` | Galerie, Zugbildung, Fahrzeugeditor |
| `src/pruefung.js` | Automatische Streckenprüfung |
| `version.json` | Neueste Version für die Update-Suche |
