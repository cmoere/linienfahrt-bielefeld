# Dokumentation zu Version 1.3.0

## Neu

- Tunnel ohne Dauerlicht: nur Bahnhöfe, Tunnelmünder und dein Scheinwerfer sind hell
- Prüfung der ganzen 3D-Welt gegen den Platzbedarf des ausschwenkenden Dreiwagenzugs
- Wagen mit beweglichen Kupplungen, Faltenbälgen und Stromabnehmern, dazu Wanken und Überhöhung
- Dienst mit mehreren Fahrten: Wendeschleife, Pause, nächste planmäßige Fahrt
- Geparkte Autos, Schaltkästen, Verkehrszeichen, Gullys, Kanaldeckel, Asphaltflicken und Bewuchs am Gleis
- Profil und Datenstatus für alle 42 Abschnitte, Ausgabe als CSV und JSON
- Entwicklungsmodus mit Streckeneditor, Rückgängig, Export und Import
- Import der Höhen des Landes NRW und Gleisvergleich mit OpenStreetMap
- Eigene Versionen für Spielmechanik, Strecke, Fahrzeuge und Fahrplan mit kleinen Teil-Updates

## Behobene Fehler

- Häuser, Bäume, Mauern, Bahnsteigdächer, Schilder und Masten ragten in den Fahrweg
- Am Hauptbahnhof schnitt die Decke der unteren Ebene das obere Gleis
- Bahnsteigkanten in Kurven standen im Weg ausschwenkender Wagen
- Gleis und Tunnel lagen in Schildesche stellenweise auf zwei Höhen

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
