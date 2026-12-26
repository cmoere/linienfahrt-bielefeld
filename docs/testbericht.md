# Testbericht zu Version 1.9.0

Automatisch erzeugt mit `node test/alle.mjs` am 26.12.2026, 21:24:40. Rechner: 2 Kerne, ohne Grafikkarte, Linux. Der Test prüft Abläufe, keine Bildraten.

| Prüfung | Ergebnis | Einzelheiten | Dauer |
|---|---|---|---|
| Ganze Linie in beiden Richtungen mit beiden Zügen, Fahrgastwechsel, Fahrplan, Signale | bestanden | Senne m8d2 Note 1, Senne m8dmb4 Note 1, Schildesche m8d2 Note 1, Schildesche m8dmb4 Note 1 | 14 s |
| Alle Weichen, Fahrwege, Abstellgleise und Wendeschleifen | bestanden | 24 Einzelprüfungen | 8 s |
| Drehgestelle, Gelenke, Kupplungen, Bahnsteigspalt | bestanden | 21 Einzelprüfungen | 1 s |
| Betriebstag Montag bis Freitag mit allen Linien und Sieker | bestanden | mf 4-26.2 Uhr, höchstens 14 Züge, Verspätung Mitte 10 s, 90 % unter 53 s, max 295 s | 20 s |
| Betriebstag Samstag | bestanden | sa 5.5-26.2 Uhr, höchstens 13 Züge, Verspätung Mitte 14 s, 90 % unter 65 s, max 174 s | 20 s |
| Betriebstag Sonntag | bestanden | so 7.5-26.2 Uhr, höchstens 10 Züge, Verspätung Mitte 30 s, 90 % unter 106 s, max 177 s | 17 s |
| Betriebstag mit gesperrtem Tunnel | bestanden | mf 4.6-25.6 Uhr, höchstens 7 Züge, Verspätung Mitte 1 s, 90 % unter 34 s, max 304 s | 13 s |
| Betriebstag mit Sperrung ab Adenauerplatz | bestanden | mf 4.6-25.6 Uhr, höchstens 12 Züge, Verspätung Mitte 0 s, 90 % unter 32 s, max 173 s | 21 s |
| Spielstand mitten in der Fahrt mit neun Störungsarten, laden, weiterfahren | bestanden | 22 Einzelprüfungen | 284 s |
| Ersatzbusse in allen Betriebslagen | bestanden | 16 Einzelprüfungen | 19 s |
| Unfall, Notfall, Polizei, Blaulichtfahrten | bestanden | 16 Einzelprüfungen | 61 s |
| Geodatenimport | bestanden | 6 Einzelprüfungen | 4 s |
| Update-Suche, Prüfsumme, Abbruch | bestanden | 14 Einzelprüfungen | 0 s |
| Getrennte Teil-Updates, Beschädigung, offline | bestanden | 10 Einzelprüfungen | 0 s |
| 3D-Welt gegen den Lichtraum | bestanden |  | 23 s |
| Mitfahren als Fahrgast | bestanden | 12 Einzelprüfungen | 14 s |
| Leitstelle, Meldungen, Archiv, Szenarien | bestanden | 11 Einzelprüfungen | 89 s |
| Fotomodus, Bildwerte, Lautstärken | bestanden | 6 Einzelprüfungen | 42 s |
| Spielstände, Absturzschutz, Eingabegeräte, Untertitel, Handbuch | bestanden | 12 Einzelprüfungen | 19 s |
| Oberfläche und Fahrt im Browser | bestanden | 38 Einzelprüfungen | 171 s |
| Bedienteile, Türen, Spiegel, Fahrzeughalle | bestanden | 26 Einzelprüfungen | 314 s |
| Streckeneditor, Export und Import | bestanden | 14 Einzelprüfungen | 36 s |
| Ausbildung | bestanden | 8 Einzelprüfungen | 128 s |
| Wendestellen | bestanden | 32 Einzelprüfungen | 23 s |
| Betriebslagen, Stelltisch, Signaleditor | bestanden | 23 Einzelprüfungen | 538 s |
| Ablauf des Leistungstests | bestanden | 1 Einzelprüfungen | 218 s |

Alle Prüfungen bestanden.
