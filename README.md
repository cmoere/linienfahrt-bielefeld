# Linienfahrt Bielefeld

Inoffizieller Stadtbahn-Fahrsimulator für Windows 10 und 11 (64 Bit). Du fährst die Linie 1 zwischen Schildesche und Senne, 22 Haltestellen, die Linie 2 zwischen Beckhausstraße und Sieker, 10 Haltestellen, die Linie 3 zwischen Nordpark und Dürkopp Tor 6, 6 Haltestellen, oder die Linie 4 zwischen Bültmannshof und Stieghorst, 16 Haltestellen. Stand Dezember 2026.

## Installieren

1. Unter [Releases](https://github.com/cmoere/linienfahrt-bielefeld/releases/latest) die Setup-Datei laden.
2. Doppelklick. Administratorrechte sind nicht nötig.
3. Windows warnt beim ersten Start, weil das Programm nicht signiert ist: „Weitere Informationen“, dann „Trotzdem ausführen“.

Neue Versionen findet das Spiel selbst: im Menü unter „Updates“ und auf Wunsch bei jedem Start. „Installieren“ lädt alles auf einmal: Programm, Spielmechanik, Strecke, Fahrzeuge, Fahrplan und Modelle. Die Teile kommen aus dem Ordner `pakete`, geprüft über die Prüfsummen in `version.json`. Das Setup brauchst du nur noch, wenn sich der Unterbau (Electron) ändert. Von Version 1.9.0 aus kommt der Spielinhalt sofort über „Updates“, das Programm selbst erst nach dem Setup ab 1.10.0.

## Was drin ist

- Beide Richtungsgleise der Linie 1 mit eigener Lage, Höhe und eigenem Tempo, 35 Weichen, Abstell- und Verbindungsgleise, beide Wendeschleifen
- Linie 2 von der Beckhausstraße über Hauptbahnhof und das Gleisdreieck am Landgericht bis zur Wendeschleife Sieker, mit Fahrplan nach Tabelle. Hinter der Beckhausstraße endet die gebaute Strecke
- Bahnübergänge Elpke und Flensburger Straße mit Halbschranken, Lichtzeichen und Läutewerk
- Adenauerplatz, Kreuzung am Landgericht und Detmolder Straße mit Fahrspuren, Inseln und Markierungen nach Luftbild
- Solobusse und Gelenkbusse im Straßenverkehr
- Linie 4 bis Stieghorst mit Einschnitt und fünf Brücken, Linie 3 bis Dürkopp Tor 6, beide mit Wende am Stumpfgleis. Im Norden endet die Linie 4 am Bültmannshof und die Linie 3 am Nordpark
- Tunnelstationen Beckhausstraße, Wittekindstraße, Nordpark, Siegfriedplatz und Rudolf-Oetker-Halle, jede mit eigenen Farben und Bauteilen
- Betriebshof Sieker mit Hallen, Abstellgleisen und Toren, die von selbst öffnen. Ausrücken aus der Halle auf die Linie 2
- Halte auf der Fahrbahn an August-Bebel-Straße und Teutoburger Straße: Warten auf dem Gehweg, Einstieg über ausfahrende Trittstufen, eine Ampel hält die Autos zurück
- Rasengleis zwischen Rathaus und Gleisdreieck, Fußgängerampeln, Zusatzlampe T, gelbe Wechselblinker an Überwegen
- Tunnel mit Hauptbahnhof auf zwei Ebenen und Jahnplatz, kurzer Tunnel in Schildesche, Einschnitt mit Brücke in Heidegärten
- 22 Haltestellen mit eigener Bahnsteiglänge und Türseite, erste Tür an kurzen Bahnsteigen selbst sperrbar. Dächer, Sitze, Laternen und Automaten je Haltestelle nach dem Stadtbahn-Wiki, Maße geschätzt
- Zwei Züge: M8D + MB4 + M8D und M8D + M8D, der hintere M8D gedreht
- Alle Züge der Linie 1 fahren nach dem Fahrplan des gewählten Tages, gültig ab 20.07.2026
- Virtuelles Stellwerk mit Gleisabschnitten, Fahrstraßen, Weichenlauf und Belegung über die ganze Zuglänge, sichtbar und bedienbar als Stelltisch
- 68 belegte Signale an ihrem Standort, Zugsicherung im Tunnel, Ampeln mit Anmeldung, Langsamfahrstellen, elf Störungen und Funk zur Leitstelle
- Vom Fahrersitz aufstehen (Taste Y), durch den Zug gehen, aussteigen und draußen umhergehen
- Autos und Fußgänger mit eigenem Start und Ziel, Überwege nur bei Freigabe
- Zugänge von Hauptbahnhof und Jahnplatz bis auf die Straße, begehbar
- Mitfahren als Fahrgast: warten, einsteigen, Platz suchen, Haltewunsch, aussteigen
- Sonderansagen für Fahrgäste, Meldungen der Leitstelle nur im Führerstand, Störungsarchiv, Zugverfolgung und Szenarien
- Eigenes Logo und eigene Ansagen vom Rechner oder über Links, einzulesen in den Einstellungen
- Markante Gebäude der Innenstadt, Eisenbahn bei Brackwede, Stadtbusse im Verkehr
- 72 km Nebenstraßen mit Bordstein, Gehweg, Mittelstrichen, Laternen und geparkten Autos
- Fahrerterminal mit Touchscreen und Anmeldung, wahlweise der bisherige Bordrechner, am Gerät oder groß mit F8
- 36 Haltestellenanzeiger mit LED-Matrix, Laufschrift und Prognose aus der Lage der Züge, Bildschirme und Außenanzeigen am Zug
- Leitstelle mit Fernsteuerung, Meldungseditor, Vorschau aller Anzeigen und Geräteeditor
- Fahrscheindrucker und Fahrscheinautomat, nur gespielt, ohne gültige Tickets
- Fotomodus und fünf Grafikstufen, Hall im Tunnel, Lautstärke je Geräuschgruppe
- Ersatzbusse bei gesperrter Strecke, Fahrten vom und zum Betriebshof Sieker nach Tabelle
- Mehrere Spielstände mit Prüfsumme und Kopie, Fehlerbericht, Leistungstest, Diagnose, Handbuch
- Gamepad, Joystick und Fahrhebel mit Profilen, Untertitel, eigene Ansagen
- Einsätze mit Polizei, Rettungsdienst und Feuerwehr: Unfall im Gleis, Notfall im Zug, Polizeieinsatz am Halt, Durchfahrten mit Blaulicht und Martinshorn. Häufigkeit im Menü wählbar
- Hauptbahnhof, Jahnplatz und Rathaus nach Fotos nachgebaut
- Acht Wendestellen und acht Betriebslagen neben dem Regelbetrieb, Züge der Linien 2 bis 4 nach ihrem echten Fahrplan im gemeinsamen Abschnitt, Linien 2, 3 und 4 auf Karte und Leitstelle auf ganzer Länge
- Signallexikon, Infrastrukturliste mit Quelle und Datenstand, neun Übungen und abschaltbare Fahrhilfen. Spielsimulation, kein Ersatz für eine Ausbildung
- M8D und MB4 mit beweglichen Drehgestellen, Faltenbälgen, Stromabnehmern, Innenräumen und einem Führerstand, in dem jede Taste wirkt
- Fahrzeughalle mit Galerie, Zugbildung nach Wagennummern und Fahrzeugeditor
- Dienst mit mehreren Fahrten: Wendeschleife, Pause, nächste planmäßige Abfahrt
- Entwicklungsmodus mit Streckeneditor, Profil aller 42 Abschnitte, Kollisionsprüfung und Geodatenimport
- Streckenkarte, Gleisplan, Fahrzeuglexikon, zehn Ansichten, freie Tastenbelegung, Fahrt fortsetzen
- 42 verschiedene Fahrgäste und Passanten mit eigenen Bewegungen, Autos, Bäume mit Blättern, Fassaden mit Tiefe, weiche Schatten und Lichtschein
- Tag und Nacht nach Datum, vier Jahreszeiten, Regen, Gewitter, Nebel und Schnee

Was geschätzt oder nicht belegt ist, steht in [DOKUMENTATION.md](DOKUMENTATION.md).

## Leistung

Die Grafik braucht eine eigene oder aktuelle eingebaute Grafikkarte. Das Spiel passt die innere Auflösung an deine Grafikkarte an. Ruckelt es trotzdem, stell in den Einstellungen eine niedrigere Stufe ein.

## Steuerung

| Taste | Wirkung |
|---|---|
| W / S oder Pfeil hoch / runter | Fahrhebel vor und zurück |
| A | Fahrhebel auf null |
| K | Erste Tür an kurzen Bahnsteigen sperren, gestörte Tür sperren |
| X | Warnblinker |
| E / Q | Türen rechts / links freigeben |
| T | Türen schließen |
| Umschalt | Totmann quittieren |
| Leertaste | Gefahrbremsung |
| V | Nächste Weiche umstellen |
| P | Leitstelle rufen |
| M | Karte und Gleisplan |
| D | Fernlicht |
| F6 | Stromabnehmer heben und senken |
| F4 | Fotomodus |
| F5 | Diagnose |
| H | Haltewunsch beim Mitfahren |
| F2 | Bedienhinweise am Pult |
| 1 bis 0, C | Ansichten |

Alle Tasten stehen im Spiel unter „Steuerung“ und lassen sich dort ändern.

## Selbst bauen

```
npm install
npm run build
npx electron .
```

Alles auf einmal prüfen: `node test/alle.mjs`, das Ergebnis steht in `docs/testbericht.md`. Einzeln: `node test/s.mjs` (ganze Strecke, beide Richtungen, beide Züge), `node test/linie2.mjs` (Linie 2, Zusatzsignale, Türsperre), `node test/neu28.mjs` (Nordäste und Stationen), `node test/neu27.mjs` (Bahnübergänge, Kreuzungen, Gelenkbus), `node test/linie34.mjs` (Linien 3 und 4, Betriebshof), `node test/strasse.mjs` (nichts steht auf der Fahrbahn), `node test/weg.mjs` (Weichen und Wendeschleifen), `node test/stellwerk.mjs` (ganzer Betriebstag ohne Konflikt), `node test/wenden.mjs` (Wendestellen), `node test/betrieb.mjs` (Betriebslagen, Stelltisch, Signaleditor), `node test/uebung.mjs` (Ausbildung), `node test/zug.mjs` (Gelenke, Kupplungen, Bahnsteigspalt), `node test/mit.mjs` (Mitfahren), `node test/stadt.mjs` (Verkehr, Fußwege, Zugänge, Kamera), `node test/leit.mjs` (Leitstelle und Szenarien), `node test/foto.mjs` (Fotomodus und Bildwerte), `node test/fahrzeug.mjs` (Bedienteile, Türen, Halle), `node test/kollision.mjs` (3D-Welt gegen den Lichtraum, braucht Chrome), `node test/entwicklung.mjs` (Editor), `node test/geo.mjs` (Geodatenimport), `node test/update.mjs` und `node test/pakete.mjs` (Updates).

Höhen des Landes NRW laden: im Spiel unter Einstellungen den Entwicklungsmodus einschalten, dann „Geodaten“, oder `node app/geoimport.js <Ordner>`.

Setup: `npx electron-builder --win dir --x64`, danach `makensis -INPUTCHARSET UTF8 build/setup.nsi`.

## Unreal Engine 5

Der Ordner [unreal](unreal/) bereitet eine Fassung mit Unreal Engine 5 vor: Strecke, Häuser und Fahrplan als Daten, Fahrphysik in C++ und ein Projektgerüst. Der Rechenkern ist gegen das Spiel geprüft, das Projekt selbst wurde noch nicht in Unreal gebaut. Einstieg: [unreal/ANLEITUNG.md](unreal/ANLEITUNG.md).

## Datenquellen

- Karte: Stadt Bielefeld, Amt für Geoinformation und Kataster, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), und © [OpenStreetMap-Mitwirkende](https://www.openstreetmap.org/copyright), ODbL. Für das Spiel in Flächenklassen, Grundrisse und Gleisachsen umgewandelt (`src/linie1.js`, `src/linie2.js`). Diese abgeleiteten Daten stehen unter der [ODbL](https://opendatacommons.org/licenses/odbl/).
- Gleise, Weichen, Signale, Tempo, Geschosse, Bäume und Zäune: © OpenStreetMap-Mitwirkende, ODbL, Stand 26.12.2026
- Optional nachladbar: Gelände- und Oberflächenhöhen DGM1 und DOM1, Land NRW, [Datenlizenz Deutschland Zero 2.0](https://www.govdata.de/dl-de/zero-2-0)
- Geländehöhen: EU-DEM v1.1, erzeugt mit Mitteln der Europäischen Union, Copernicus Land Monitoring Service, bezogen über Open Topo Data
- Bahnsteiglage und Türsperrung: Angaben aus stadtbahn-bi.wiki
- Signalstandorte, Signalnamen und Signalbilder: [Stadtbahn-Wiki Bielefeld](https://stadtbahn-bi.wiki), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), auf die Gleislage umgerechnet. Die Daten in `src/signaldaten.js` und `docs/signale-linie-1.csv` stehen unter derselben Lizenz.
- Bedeutung der Signale: BOStrab, Anlage 4
- Bauart und Ausstattung der Haltestellen: [Stadtbahn-Wiki Bielefeld](https://stadtbahn-bi.wiki), CC BY-SA 4.0, ohne Übernahme der Fotos
- Haltestellen: moBiel GmbH und Stadt Bielefeld, Open Data, CC BY 4.0
- Fahrpläne der Linien 1 bis 4 und Fahrzeugdaten: moBiel GmbH, gültig ab 20.07.2026
- Menschen und Bewegungen: [Microsoft Rocketbox Avatar Library](https://github.com/microsoft/Microsoft-Rocketbox), MIT-Lizenz, © 2020 Microsoft
- Blätter, Rinde, Gras und Erde: [ez-tree](https://github.com/dgreenheck/ez-tree), MIT-Lizenz, © 2024 Daniel Greenheck
- Fahrspuren am Adenauerplatz, Dachfarben und befestigte Flächen: aus den Luftbildern 2025 im Online-Stadtplan der Stadt Bielefeld abgeleitet
- Aufnahmen aus [ESC-50](https://github.com/karolpiczak/ESC-50), nur Einzelclips mit CC0 oder [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), geschnitten und gefiltert. CC0: felix.blume, Ryding, JohnsonBrandEditing, mlsulli, RutgerMuller, fastson, yzhamua, cognito perceptu. CC BY: caquet (Inside Train Wagon), soundmary (footsteps in long grass), ducksingel (Birds of Tiengemeten), TheSoundcatcher (Wind in small Forrest)
- Alle übrigen Oberflächen, Häuser und Autos sind für das Spiel erzeugt. Lizenztexte: `app/lizenzen.txt`

Fanprojekt ohne Verbindung zur moBiel GmbH oder zur Stadt Bielefeld.
