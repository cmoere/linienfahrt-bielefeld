# Testbericht zu Version 2.7.0

Automatisch erzeugt mit `node test/alle.mjs`, zuletzt am 28.12.2026, 20:27:49. Rechner: 2 Kerne, ohne Grafikkarte, Linux. Der Test prüft Abläufe, keine Bildraten.

| Prüfung | Ergebnis | Einzelheiten | Dauer |
|---|---|---|---|
| Ganze Linie in beiden Richtungen mit beiden Zügen, Fahrgastwechsel, Fahrplan, Signale | bestanden | Senne m8d2 Note 1, Senne m8dmb4 Note 1, Schildesche m8d2 Note 1, Schildesche m8dmb4 Note 1 | 16 s |
| Linie 2 in beiden Richtungen mit beiden Zügen | bestanden | Sieker m8d2 Note 1, Sieker m8dmb4 Note 1, Altenhagen m8d2 Note 1, Altenhagen m8dmb4 Note 1 | 8 s |
| Linie 3 in beiden Richtungen mit beiden Zügen | bestanden | Dürkopp Tor 6 m8d2 Note 1, Dürkopp Tor 6 m8dmb4 Note 1, Babenhausen Süd m8d2 Note 1, Babenhausen Süd m8dmb4 Note 1 | 2 s |
| Linie 4 in beiden Richtungen mit beiden Zügen | bestanden | Stieghorst m8d2 Note 1, Stieghorst m8dmb4 Note 1, Lohmannshof m8d2 Note 1, Lohmannshof m8dmb4 Note 1 | 6 s |
| Linien 3 und 4 im Menü, Fahrt, Wende am Stumpfgleis, Betriebshof mit Tor, Trittstufen, Türlicht, Ampel am Halt | bestanden | 26 Einzelprüfungen | 47 s |
| Signale, Ampeln, Schilder, Masten, Bäume und Zäune aller vier Linien: nichts steht auf einer Fahrbahn | bestanden | 16 Einzelprüfungen | 50 s |
| Bahnübergänge mit Schranken, Fahrwege der Autos am Landgericht, Gelenkbus, Schienenbremse, Geschwindigkeit halten | bestanden | 16 Einzelprüfungen | 36 s |
| Linie 2 im Menü und in der Fahrt, Taste A, erste Tür, Lampe T, Wechselblinklicht | bestanden | 14 Einzelprüfungen | 55 s |
| Alle Weichen, Fahrwege, Abstellgleise und Wendeschleifen | bestanden | 24 Einzelprüfungen | 8 s |
| Drehgestelle, Gelenke, Kupplungen, Bahnsteigspalt | bestanden | 21 Einzelprüfungen | 1 s |
| Betriebstag Montag bis Freitag mit allen Linien und Sieker | bestanden | mf 4-26.2 Uhr, höchstens 14 Züge, Verspätung Mitte 11 s, 90 % unter 53 s, max 299 s | 23 s |
| Betriebstag Samstag | bestanden | sa 5.5-26.2 Uhr, höchstens 13 Züge, Verspätung Mitte 16 s, 90 % unter 71 s, max 177 s | 26 s |
| Betriebstag Sonntag | bestanden | so 7.5-26.2 Uhr, höchstens 10 Züge, Verspätung Mitte 32 s, 90 % unter 108 s, max 194 s | 18 s |
| Betriebstag mit gesperrtem Tunnel | bestanden | mf 4.6-25.6 Uhr, höchstens 7 Züge, Verspätung Mitte 3 s, 90 % unter 38 s, max 304 s | 14 s |
| Betriebstag mit Sperrung ab Adenauerplatz | bestanden | mf 4.6-25.6 Uhr, höchstens 12 Züge, Verspätung Mitte 0 s, 90 % unter 32 s, max 173 s | 21 s |
| Betriebstag Montag bis Freitag auf der Linie 2 | bestanden | mf 4-26.2 Uhr, höchstens 11 Züge, Verspätung Mitte 4 s, 90 % unter 49 s, max 118 s | 11 s |
| Betriebstag Samstag auf der Linie 2 | bestanden | sa 5.5-26.2 Uhr, höchstens 10 Züge, Verspätung Mitte 3 s, 90 % unter 49 s, max 115 s | 11 s |
| Betriebstag Sonntag auf der Linie 2 | bestanden | so 7.5-26.2 Uhr, höchstens 7 Züge, Verspätung Mitte 10 s, 90 % unter 49 s, max 106 s | 8 s |
| Betriebstag Montag bis Freitag auf der Linie 3 | bestanden | mf 4-26.2 Uhr, höchstens 8 Züge, Verspätung Mitte 0 s, 90 % unter 22 s, max 71 s | 6 s |
| Betriebstag Samstag auf der Linie 3 | bestanden | sa 5.5-26.2 Uhr, höchstens 8 Züge, Verspätung Mitte 0 s, 90 % unter 18 s, max 86 s | 6 s |
| Betriebstag Sonntag auf der Linie 3 | bestanden | so 7.5-26.2 Uhr, höchstens 5 Züge, Verspätung Mitte 0 s, 90 % unter 12 s, max 25 s | 4 s |
| Betriebstag Montag bis Freitag auf der Linie 4 | bestanden | mf 4-26.2 Uhr, höchstens 11 Züge, Verspätung Mitte 0 s, 90 % unter 32 s, max 205 s | 10 s |
| Betriebstag Samstag auf der Linie 4 | bestanden | sa 5.5-26.2 Uhr, höchstens 8 Züge, Verspätung Mitte 0 s, 90 % unter 31 s, max 62 s | 9 s |
| Betriebstag Sonntag auf der Linie 4 | bestanden | so 7.5-26.2 Uhr, höchstens 7 Züge, Verspätung Mitte 0 s, 90 % unter 31 s, max 69 s | 7 s |
| Spielstand mitten in der Fahrt mit neun Störungsarten, laden, weiterfahren | bestanden | 24 Einzelprüfungen | 288 s |
| Ersatzbusse in allen Betriebslagen | bestanden | 16 Einzelprüfungen | 20 s |
| Unfall, Notfall, Polizei, Blaulichtfahrten | bestanden | 16 Einzelprüfungen | 60 s |
| Geodatenimport | bestanden | 6 Einzelprüfungen | 3 s |
| Update-Suche, Prüfsumme, Abbruch | bestanden | 14 Einzelprüfungen | 0 s |
| Updates in Teilen samt Programm, Beschädigung, offline | bestanden | 16 Einzelprüfungen | 0 s |
| 3D-Welt gegen den Lichtraum | bestanden |  | 34 s |
| 3D-Welt der Linie 2 gegen den Lichtraum | bestanden |  | 23 s |
| 3D-Welt der Linie 3 gegen den Lichtraum | bestanden |  | 15 s |
| 3D-Welt der Linie 4 gegen den Lichtraum | bestanden |  | 26 s |
| Mitfahren als Fahrgast | bestanden | 14 Einzelprüfungen | 32 s |
| Aufstehen, umhergehen, Aufnahmen, Lichter, Links | bestanden | 33 Einzelprüfungen | 33 s |
| Autos und Fußgänger mit Start und Ziel, Zugänge zu Fuß, Kamera, Linien 2 bis 4 | bestanden | 22 Einzelprüfungen | 94 s |
| Leitstelle, Meldungen, Archiv, Szenarien | bestanden | 11 Einzelprüfungen | 62 s |
| Fotomodus, Bildwerte, Lautstärken | bestanden | 6 Einzelprüfungen | 38 s |
| Spielstände, Absturzschutz, Eingabegeräte, Untertitel, Handbuch | bestanden | 12 Einzelprüfungen | 25 s |
| Oberfläche und Fahrt im Browser | bestanden | 38 Einzelprüfungen | 245 s |
| Bedienteile, Türen, Spiegel, Fahrzeughalle | bestanden | 26 Einzelprüfungen | 324 s |
| Streckeneditor, Export und Import | bestanden | 14 Einzelprüfungen | 41 s |
| Ausbildung | bestanden | 8 Einzelprüfungen | 145 s |
| Wendestellen | bestanden | 32 Einzelprüfungen | 18 s |
| Betriebslagen, Stelltisch, Signaleditor | bestanden | 23 Einzelprüfungen | 584 s |
| Bordrechner, Blinker, Klingel, Klang, Nebenstraßen | bestanden | 25 Einzelprüfungen | 20 s |
| Haltestellenanzeiger, Meldungen, Fahrerterminal, Geräte im Zug, Drucker | bestanden | 45 Einzelprüfungen | 56 s |
| Ablauf des Leistungstests | bestanden | 1 Einzelprüfungen | 282 s |

Alle Prüfungen bestanden.
