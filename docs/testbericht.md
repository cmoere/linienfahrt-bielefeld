# Testbericht zu Version 2.8.0

Automatisch erzeugt mit `node test/alle.mjs`, zuletzt am 29.12.2026, 00:11:55. Rechner: 2 Kerne, ohne Grafikkarte, Linux. Der Test prüft Abläufe, keine Bildraten.

| Prüfung | Ergebnis | Einzelheiten | Dauer |
|---|---|---|---|
| Ganze Linie in beiden Richtungen mit beiden Zügen, Fahrgastwechsel, Fahrplan, Signale | bestanden | Senne m8d2 Note 1, Senne m8dmb4 Note 1, Schildesche m8d2 Note 1, Schildesche m8dmb4 Note 1 | 15 s |
| Linie 2 in beiden Richtungen mit beiden Zügen | bestanden | Sieker m8d2 Note 1, Sieker m8dmb4 Note 1, Altenhagen m8d2 Note 1, Altenhagen m8dmb4 Note 1 | 7 s |
| Linie 3 in beiden Richtungen mit beiden Zügen | bestanden | Dürkopp Tor 6 m8d2 Note 1, Dürkopp Tor 6 m8dmb4 Note 1, Babenhausen Süd m8d2 Note 1, Babenhausen Süd m8dmb4 Note 1 | 3 s |
| Linie 4 in beiden Richtungen mit beiden Zügen | bestanden | Stieghorst m8d2 Note 1, Stieghorst m8dmb4 Note 1, Lohmannshof m8d2 Note 1, Lohmannshof m8dmb4 Note 1 | 8 s |
| Linien 3 und 4 im Menü, Fahrt, Wende am Stumpfgleis, Betriebshof mit Tor, Trittstufen, Türlicht, Ampel am Halt | bestanden | 26 Einzelprüfungen | 49 s |
| Signale, Ampeln, Schilder, Masten, Bäume und Zäune aller vier Linien: nichts steht auf einer Fahrbahn | bestanden | 16 Einzelprüfungen | 46 s |
| Nordäste der Linien 2, 3 und 4, neue Tunnelstationen, Stieghorst mit zwei Gleisen, Dürkopp Tor 6, Bild bei jedem Wetter | bestanden | 25 Einzelprüfungen | 120 s |
| Bahnübergänge mit Schranken, Fahrwege der Autos am Landgericht, Gelenkbus, Schienenbremse, Geschwindigkeit halten | bestanden | 16 Einzelprüfungen | 37 s |
| Linie 2 im Menü und in der Fahrt, Taste A, erste Tür, Lampe T, Wechselblinklicht | bestanden | 14 Einzelprüfungen | 54 s |
| Alle Weichen, Fahrwege, Abstellgleise und Wendeschleifen | bestanden | 24 Einzelprüfungen | 9 s |
| Drehgestelle, Gelenke, Kupplungen, Bahnsteigspalt | bestanden | 21 Einzelprüfungen | 1 s |
| Betriebstag Montag bis Freitag mit allen Linien und Sieker | bestanden | mf 4-26.2 Uhr, höchstens 14 Züge, Verspätung Mitte 11 s, 90 % unter 53 s, max 299 s | 21 s |
| Betriebstag Samstag | bestanden | sa 5.5-26.2 Uhr, höchstens 13 Züge, Verspätung Mitte 16 s, 90 % unter 71 s, max 177 s | 19 s |
| Betriebstag Sonntag | bestanden | so 7.5-26.2 Uhr, höchstens 10 Züge, Verspätung Mitte 32 s, 90 % unter 108 s, max 194 s | 15 s |
| Betriebstag mit gesperrtem Tunnel | bestanden | mf 4.6-25.6 Uhr, höchstens 7 Züge, Verspätung Mitte 3 s, 90 % unter 38 s, max 304 s | 14 s |
| Betriebstag mit Sperrung ab Adenauerplatz | bestanden | mf 4.6-25.6 Uhr, höchstens 12 Züge, Verspätung Mitte 0 s, 90 % unter 32 s, max 173 s | 22 s |
| Betriebstag Montag bis Freitag auf der Linie 2 | bestanden | mf 4-26.2 Uhr, höchstens 11 Züge, Verspätung Mitte 25 s, 90 % unter 58 s, max 120 s | 10 s |
| Betriebstag Samstag auf der Linie 2 | bestanden | sa 5.5-26.2 Uhr, höchstens 10 Züge, Verspätung Mitte 23 s, 90 % unter 57 s, max 118 s | 8 s |
| Betriebstag Sonntag auf der Linie 2 | bestanden | so 7.5-26.2 Uhr, höchstens 7 Züge, Verspätung Mitte 21 s, 90 % unter 55 s, max 118 s | 6 s |
| Betriebstag Montag bis Freitag auf der Linie 3 | bestanden | mf 4-26.2 Uhr, höchstens 10 Züge, Verspätung Mitte 12 s, 90 % unter 79 s, max 163 s | 6 s |
| Betriebstag Samstag auf der Linie 3 | bestanden | sa 5.5-26.2 Uhr, höchstens 10 Züge, Verspätung Mitte 13 s, 90 % unter 82 s, max 164 s | 5 s |
| Betriebstag Sonntag auf der Linie 3 | bestanden | so 7.5-26.2 Uhr, höchstens 5 Züge, Verspätung Mitte 11 s, 90 % unter 81 s, max 106 s | 4 s |
| Betriebstag Montag bis Freitag auf der Linie 4 | bestanden | mf 4-26.2 Uhr, höchstens 14 Züge, Verspätung Mitte 0 s, 90 % unter 32 s, max 100 s | 13 s |
| Betriebstag Samstag auf der Linie 4 | bestanden | sa 5.5-26.2 Uhr, höchstens 10 Züge, Verspätung Mitte 0 s, 90 % unter 31 s, max 62 s | 12 s |
| Betriebstag Sonntag auf der Linie 4 | bestanden | so 7.5-26.2 Uhr, höchstens 8 Züge, Verspätung Mitte 0 s, 90 % unter 31 s, max 65 s | 8 s |
| Spielstand mitten in der Fahrt mit neun Störungsarten, laden, weiterfahren | bestanden | 24 Einzelprüfungen | 253 s |
| Ersatzbusse in allen Betriebslagen | bestanden | 16 Einzelprüfungen | 18 s |
| Unfall, Notfall, Polizei, Blaulichtfahrten | bestanden | 16 Einzelprüfungen | 49 s |
| Geodatenimport | bestanden | 6 Einzelprüfungen | 3 s |
| Update-Suche, Prüfsumme, Abbruch | bestanden | 14 Einzelprüfungen | 0 s |
| Updates in Teilen samt Programm, Beschädigung, offline | bestanden | 16 Einzelprüfungen | 0 s |
| 3D-Welt gegen den Lichtraum | bestanden |  | 32 s |
| 3D-Welt der Linie 2 gegen den Lichtraum | bestanden |  | 23 s |
| 3D-Welt der Linie 3 gegen den Lichtraum | bestanden |  | 16 s |
| 3D-Welt der Linie 4 gegen den Lichtraum | bestanden |  | 28 s |
| Mitfahren als Fahrgast | bestanden | 14 Einzelprüfungen | 32 s |
| Aufstehen, umhergehen, Aufnahmen, Lichter, Links | bestanden | 33 Einzelprüfungen | 30 s |
| Autos und Fußgänger mit Start und Ziel, Zugänge zu Fuß, Kamera, Linien 2 bis 4 | bestanden | 22 Einzelprüfungen | 91 s |
| Leitstelle, Meldungen, Archiv, Szenarien | bestanden | 11 Einzelprüfungen | 74 s |
| Fotomodus, Bildwerte, Lautstärken | bestanden | 6 Einzelprüfungen | 38 s |
| Spielstände, Absturzschutz, Eingabegeräte, Untertitel, Handbuch | bestanden | 12 Einzelprüfungen | 26 s |
| Oberfläche und Fahrt im Browser | bestanden | 38 Einzelprüfungen | 234 s |
| Bedienteile, Türen, Spiegel, Fahrzeughalle | bestanden | 26 Einzelprüfungen | 268 s |
| Streckeneditor, Export und Import | bestanden | 14 Einzelprüfungen | 39 s |
| Ausbildung | bestanden | 8 Einzelprüfungen | 145 s |
| Wendestellen | bestanden | 32 Einzelprüfungen | 16 s |
| Betriebslagen, Stelltisch, Signaleditor | bestanden | 23 Einzelprüfungen | 553 s |
| Bordrechner, Blinker, Klingel, Klang, Nebenstraßen | bestanden | 25 Einzelprüfungen | 19 s |
| Haltestellenanzeiger, Meldungen, Fahrerterminal, Geräte im Zug, Drucker | bestanden | 45 Einzelprüfungen | 55 s |
| Ablauf des Leistungstests | bestanden | 1 Einzelprüfungen | 273 s |

Alle Prüfungen bestanden.
