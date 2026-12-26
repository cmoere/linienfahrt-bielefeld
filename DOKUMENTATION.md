# Dokumentation zu Version 1.2.0

## Neu

- Beide Richtungsgleise mit eigener Lage, eigener Höhe und eigenem Tempo nach OpenStreetMap, dazu Weichen, Abstell- und Verbindungsgleise
- Wendeschleifen Schildesche und Senne vollständig durchfahrbar, danach beginnt die Rückfahrt
- Hauptbahnhof mit Gleis 3 und 4 auf zwei Ebenen, eigene Tunnelröhren, Tunnel unter der Martin-Niemöller-Gesamtschule
- Heidegärten im Einschnitt mit Fußgängerbrücke und Treppen
- Geländehöhen aus dem Höhenmodell EU-DEM
- Bahnsteige mit eigener Länge, Breite und Türseite; an drei kurzen Bahnsteigen bleibt beim Dreiwagenzug eine Tür gesperrt
- Züge nur noch als M8D + M8D und M8D + MB4 + M8D, der hintere M8D fährt gedreht
- Beiwagen MB4 mit drei Türen je Seite und Längssitzen
- Alle Züge der Linie 1 fahren nach dem Fahrplan des gewählten Tages mit Umläufen und Wagennummern
- Weichen stellen, Fahrstraßensignale, Blocksignale mit Zugfolge, Zugsicherung
- Sieben Störungen mit Folgen für die Fahrt und Funk zur Leitstelle
- Fahrphysik mit Zugmasse, Fahrgästen, Neigung, Bogenwiderstand und Oberbau
- Streckenkarte und Gleisplan mit fahrenden Zügen, kleine Karte, Fahrzeuglexikon, Prüfmodus
- Zehn Ansichten, freie Tastenbelegung, Führerstand mit der Maus bedienbar
- Fahrt fortsetzen nach dem Beenden
- Update-Seite mit Veröffentlichungsdatum, letzter Suche und Sicherung der Spielstände

## Behobene Fehler

- Bahnsteigseite in Kattenkamp, Brackwede Bahnhof und Schildesche war falsch
- Eckige Gleisbögen und Rasengleis an Stellen ohne Nachweis entfernt
- M8D ließ sich als Einzelwagen fahren
- Signale im Tunnel schalteten zufällig statt nach Zugfolge

## Offen oder nicht belegt

- Tunneltiefen, Rampenneigungen und Portalhöhen sind geschätzt. Nur die Ebenen am Hauptbahnhof (−2 und −3) sind belegt.
- Geländehöhen haben ein Raster von 25 m und können einige Meter abweichen.
- Dächer, Bänke, Masten und Farben der Haltestellen sind angenähert, Lage und Länge der Bahnsteige nicht.
- Zuordnung von Schotter und straßenbündigem Gleis ist aus Karten abgeleitet, nicht vor Ort geprüft.
- Tempo ohne Angabe in OpenStreetMap ist ergänzt, enge Bögen sind rechnerisch begrenzt.
- Blocksignale stehen nur dort, wo OpenStreetMap sie enthält. Weitere Signale im Tunnel fehlen.
- Wagennummern, Umläufe und Zugbildung der anderen Züge sind errechnet, nicht aus dem echten Dienstplan.
- Führerstand, Leistungskurve und Bremswerte sind angenähert.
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
| `src/vehicles.js` | M8D und MB4 |
| `src/pruefung.js` | Automatische Streckenprüfung |
| `version.json` | Neueste Version für die Update-Suche |
