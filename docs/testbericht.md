# Testbericht zu Version 2.2.0

Automatisch erzeugt mit `node test/alle.mjs` am 27.12.2026, 21:19:14. Rechner: 2 Kerne, ohne Grafikkarte, Linux. Der Test prüft Abläufe, keine Bildraten.

| Prüfung | Ergebnis | Einzelheiten | Dauer |
|---|---|---|---|
| Ganze Linie in beiden Richtungen mit beiden Zügen, Fahrgastwechsel, Fahrplan, Signale | bestanden | Senne m8d2 Note 1, Senne m8dmb4 Note 1, Schildesche m8d2 Note 1, Schildesche m8dmb4 Note 1 | 48 s |
| Alle Weichen, Fahrwege, Abstellgleise und Wendeschleifen | bestanden | 24 Einzelprüfungen | 32 s |
| Drehgestelle, Gelenke, Kupplungen, Bahnsteigspalt | bestanden | 21 Einzelprüfungen | 1 s |
| Betriebstag Montag bis Freitag mit allen Linien und Sieker | bestanden | mf 4-26.2 Uhr, höchstens 14 Züge, Verspätung Mitte 9 s, 90 % unter 51 s, max 295 s | 25 s |
| Betriebstag Samstag | bestanden | sa 5.5-26.2 Uhr, höchstens 13 Züge, Verspätung Mitte 14 s, 90 % unter 66 s, max 176 s | 22 s |
| Betriebstag Sonntag | bestanden | so 7.5-26.2 Uhr, höchstens 10 Züge, Verspätung Mitte 31 s, 90 % unter 107 s, max 177 s | 18 s |
| Betriebstag mit gesperrtem Tunnel | bestanden | mf 4.6-25.6 Uhr, höchstens 7 Züge, Verspätung Mitte 3 s, 90 % unter 35 s, max 304 s | 13 s |
| Betriebstag mit Sperrung ab Adenauerplatz | bestanden | mf 4.6-25.6 Uhr, höchstens 12 Züge, Verspätung Mitte 0 s, 90 % unter 32 s, max 173 s | 19 s |
| Spielstand mitten in der Fahrt mit neun Störungsarten, laden, weiterfahren | bestanden | 22 Einzelprüfungen | 338 s |
| Ersatzbusse in allen Betriebslagen | bestanden | 16 Einzelprüfungen | 24 s |
| Unfall, Notfall, Polizei, Blaulichtfahrten | bestanden | 16 Einzelprüfungen | 72 s |
| Geodatenimport | bestanden | 6 Einzelprüfungen | 3 s |
| Update-Suche, Prüfsumme, Abbruch | bestanden | 14 Einzelprüfungen | 0 s |
| Updates in Teilen samt Programm, Beschädigung, offline | bestanden | 16 Einzelprüfungen | 1 s |
| 3D-Welt gegen den Lichtraum | bestanden |  | 36 s |
| Mitfahren als Fahrgast | bestanden | 14 Einzelprüfungen | 33 s |
| Aufstehen, umhergehen, Aufnahmen, Lichter, Links | bestanden | 33 Einzelprüfungen | 30 s |
| Autos und Fußgänger mit Start und Ziel, Zugänge zu Fuß, Kamera, Linien 2 bis 4 | bestanden | 20 Einzelprüfungen | 31 s |
| Leitstelle, Meldungen, Archiv, Szenarien | bestanden | 11 Einzelprüfungen | 51 s |
| Fotomodus, Bildwerte, Lautstärken | bestanden | 6 Einzelprüfungen | 40 s |
| Spielstände, Absturzschutz, Eingabegeräte, Untertitel, Handbuch | bestanden | 12 Einzelprüfungen | 25 s |
| Oberfläche und Fahrt im Browser | bestanden | 38 Einzelprüfungen | 247 s |
| Bedienteile, Türen, Spiegel, Fahrzeughalle | bestanden | 26 Einzelprüfungen | 320 s |
| Streckeneditor, Export und Import | bestanden | 14 Einzelprüfungen | 42 s |
| Ausbildung | bestanden | 8 Einzelprüfungen | 154 s |
| Wendestellen | bestanden | 32 Einzelprüfungen | 21 s |
| Betriebslagen, Stelltisch, Signaleditor | bestanden | 23 Einzelprüfungen | 581 s |
| Bordrechner, Blinker, Klingel, Klang, Nebenstraßen | bestanden | 24 Einzelprüfungen | 19 s |
| Haltestellenanzeiger, Meldungen, Fahrerterminal, Geräte im Zug, Drucker | bestanden | 45 Einzelprüfungen | 59 s |
| Ablauf des Leistungstests | bestanden | 1 Einzelprüfungen | 319 s |

Alle Prüfungen bestanden.
