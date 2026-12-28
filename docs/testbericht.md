# Testbericht zu Version 2.5.0

Automatisch erzeugt mit `node test/alle.mjs` am 28.12.2026, 05:52:32. Rechner: 2 Kerne, ohne Grafikkarte, Linux. Der Test prüft Abläufe, keine Bildraten.

| Prüfung | Ergebnis | Einzelheiten | Dauer |
|---|---|---|---|
| Ganze Linie in beiden Richtungen mit beiden Zügen, Fahrgastwechsel, Fahrplan, Signale | bestanden | Senne m8d2 Note 1, Senne m8dmb4 Note 1, Schildesche m8d2 Note 1, Schildesche m8dmb4 Note 1 | 16 s |
| Linie 2 in beiden Richtungen mit beiden Zügen | bestanden | Sieker m8d2 Note 1, Sieker m8dmb4 Note 1, Altenhagen m8d2 Note 1, Altenhagen m8dmb4 Note 1 | 6 s |
| Signale, Ampeln, Schilder, Masten, Bäume und Zäune beider Linien: nichts steht auf einer Fahrbahn | bestanden | 8 Einzelprüfungen | 24 s |
| Linie 2 im Menü und in der Fahrt, Taste A, erste Tür, Lampe T, Wechselblinklicht | bestanden | 14 Einzelprüfungen | 49 s |
| Alle Weichen, Fahrwege, Abstellgleise und Wendeschleifen | bestanden | 24 Einzelprüfungen | 12 s |
| Drehgestelle, Gelenke, Kupplungen, Bahnsteigspalt | bestanden | 21 Einzelprüfungen | 1 s |
| Betriebstag Montag bis Freitag mit allen Linien und Sieker | bestanden | mf 4-26.2 Uhr, höchstens 14 Züge, Verspätung Mitte 12 s, 90 % unter 53 s, max 292 s | 21 s |
| Betriebstag Samstag | bestanden | sa 5.5-26.2 Uhr, höchstens 13 Züge, Verspätung Mitte 17 s, 90 % unter 70 s, max 174 s | 18 s |
| Betriebstag Sonntag | bestanden | so 7.5-26.2 Uhr, höchstens 10 Züge, Verspätung Mitte 31 s, 90 % unter 109 s, max 179 s | 17 s |
| Betriebstag mit gesperrtem Tunnel | bestanden | mf 4.6-25.6 Uhr, höchstens 7 Züge, Verspätung Mitte 3 s, 90 % unter 37 s, max 304 s | 11 s |
| Betriebstag mit Sperrung ab Adenauerplatz | bestanden | mf 4.6-25.6 Uhr, höchstens 12 Züge, Verspätung Mitte 0 s, 90 % unter 30 s, max 174 s | 16 s |
| Betriebstag Montag bis Freitag auf der Linie 2 | bestanden | mf 4-26.2 Uhr, höchstens 11 Züge, Verspätung Mitte 2 s, 90 % unter 49 s, max 108 s | 10 s |
| Betriebstag Samstag auf der Linie 2 | bestanden | sa 5.5-26.2 Uhr, höchstens 10 Züge, Verspätung Mitte 3 s, 90 % unter 49 s, max 117 s | 9 s |
| Betriebstag Sonntag auf der Linie 2 | bestanden | so 7.5-26.2 Uhr, höchstens 7 Züge, Verspätung Mitte 11 s, 90 % unter 50 s, max 98 s | 7 s |
| Spielstand mitten in der Fahrt mit neun Störungsarten, laden, weiterfahren | bestanden | 24 Einzelprüfungen | 264 s |
| Ersatzbusse in allen Betriebslagen | bestanden | 16 Einzelprüfungen | 18 s |
| Unfall, Notfall, Polizei, Blaulichtfahrten | bestanden | 16 Einzelprüfungen | 59 s |
| Geodatenimport | bestanden | 6 Einzelprüfungen | 3 s |
| Update-Suche, Prüfsumme, Abbruch | bestanden | 14 Einzelprüfungen | 0 s |
| Updates in Teilen samt Programm, Beschädigung, offline | bestanden | 16 Einzelprüfungen | 0 s |
| 3D-Welt gegen den Lichtraum | bestanden |  | 30 s |
| 3D-Welt der Linie 2 gegen den Lichtraum | bestanden |  | 18 s |
| Mitfahren als Fahrgast | bestanden | 14 Einzelprüfungen | 30 s |
| Aufstehen, umhergehen, Aufnahmen, Lichter, Links | bestanden | 33 Einzelprüfungen | 28 s |
| Autos und Fußgänger mit Start und Ziel, Zugänge zu Fuß, Kamera, Linien 2 bis 4 | bestanden | 21 Einzelprüfungen | 79 s |
| Leitstelle, Meldungen, Archiv, Szenarien | bestanden | 11 Einzelprüfungen | 44 s |
| Fotomodus, Bildwerte, Lautstärken | bestanden | 6 Einzelprüfungen | 35 s |
| Spielstände, Absturzschutz, Eingabegeräte, Untertitel, Handbuch | bestanden | 12 Einzelprüfungen | 24 s |
| Oberfläche und Fahrt im Browser | bestanden | 38 Einzelprüfungen | 212 s |
| Bedienteile, Türen, Spiegel, Fahrzeughalle | bestanden | 26 Einzelprüfungen | 259 s |
| Streckeneditor, Export und Import | bestanden | 14 Einzelprüfungen | 37 s |
| Ausbildung | bestanden | 8 Einzelprüfungen | 134 s |
| Wendestellen | bestanden | 32 Einzelprüfungen | 25 s |
| Betriebslagen, Stelltisch, Signaleditor | bestanden | 23 Einzelprüfungen | 557 s |
| Bordrechner, Blinker, Klingel, Klang, Nebenstraßen | bestanden | 25 Einzelprüfungen | 17 s |
| Haltestellenanzeiger, Meldungen, Fahrerterminal, Geräte im Zug, Drucker | bestanden | im zweiten Lauf, siehe unten | 12 s |
| Ablauf des Leistungstests | bestanden | 1 Einzelprüfungen | 256 s |

Alles bestanden. Die Prüfung der Haltestellenanzeiger brach im ersten Lauf ab, weil sie die Zielanzeige am Zug noch auf die alte Art auslas. Sie liest jetzt die einzelnen Leuchtpunkte und besteht. Danach wurde nur noch die Streckenkamera geändert, sie hält jetzt Abstand zu Masten. Dazu liefen Oberfläche und Fahrt, Fotomodus, Linie 2, freie Fahrbahnen, Anzeiger, Updates und Straßenverkehr erneut. In einem von fünf Läufen des Straßenverkehrs standen an der Normannenstraße zwei Autos länger zu dicht beieinander, in den vier anderen nicht.
