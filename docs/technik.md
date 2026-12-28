# Technik

## Aufbau

Electron 37 zeigt eine einzelne Seite (`app/index.html`). Die 3D-Welt entsteht mit Three.js, der Ton mit Web Audio. `npm run build` bündelt `src/` mit esbuild zu fünf Teilen und beschreibt den Programmkern als sechsten: `game.js`, `strecke.js`, `fahrzeuge.js`, `fahrplan.js`, `modelle.js`.

Rechenlogik und Bild sind getrennt. `sim.js`, `sim1.js`, `stellwerk.js`, `ki.js`, `wege.js`, `korridor.js` und `zustand.js` laufen auch ohne Browser, darum lassen sich ganze Betriebstage in Sekunden prüfen.

## Neu in 2.8.0

- `src/nord.js`: Nordäste der Linien 2 bis 4. `mitNord(D, id)` setzt den Ast vor die Daten aus `daten2` und `daten34`. Achse und Gleise südlich des Abzweigs behalten ihre Kilometer, weggefallene Teile der Linie 1 liegen als Nebengleis `zweig` im Netz. `D.nord.y` nennt Schienenhöhen über NN für Stationen und Tunnelmund, dazwischen wird interpoliert.
- `src/tunnelhalt.js`: Baukasten für Tunnelstationen mit Mittel- oder Seitenbahnsteig, Aussehen je Station in `TSTIL`.
- `src/duerkopp.js`: Werkhalle, Brücke und Platz an der Endstelle Dürkopp Tor 6.
- `R.gleis2`: zweites Gleis in Stieghorst, `st.mb` kennzeichnet den Mittelbahnsteig am Stumpfgleis.
- `src/bild.js`: kurzer Schatten zur Sonne aus der Tiefe, Dunst mit Gegenlicht, örtlicher Kontrast und neue Farbkurve. `spiel.luft()` liefert Sonne und Dunst.
- `src/textures.js`, `Atlas`: Reihen nach Schildhöhe, 2048 × 4096. Ist die Tafel voll, wird nichts mehr überschrieben.
- `test/neu28.mjs` prüft Strecke, Stationen, Züge auf den neuen Ästen und das Bild bei jedem Wetter.

## Neu in 2.7.0

- `src/platz.js`: Baukasten für große Kreuzungen, der Adenauerplatz steht dort, das Landgericht in `src/platz_lg.js`, Flächen in `src/platzteile.js`. `R.platz.liste` nennt die Plätze einer Strecke.
- `src/strassenplan.js`: Querschnitt der Detmolder Straße je Abschnitt. `R.mehr[±1][i]` ist die zusätzliche Breite je Straßenseite, alles neben der Straße rückt danach aus.
- `src/verbund.js`: Häuser und Straßen rund um das Landgericht für beide Linien gleich.
- `src/schranken.js`: Schranken, Andreaskreuz, Lichtzeichen. `stand(anlage)` liefert Schrankenlage und Licht, geschaltet vom Stellwerk über `K.schranke`.
- `src/stadtbus.js`: Solobus, Gelenkbus aus Vorderwagen, Hinterwagen und Faltenbalg. Der Hinterwagen läuft in `src/game.js` als Nachläufer.
- `test/neu27.mjs` prüft Schranken, Fahrwege am Landgericht, Gelenkbus und die neuen Funktionen der Stadtbahn.

## Neu in 2.6.0

- `src/linie4.js`: Daten der Linien 3 und 4 hinter dem Rathaus und des Betriebshofs, erzeugt aus Stadtplan und Luftbild. `daten34(id,L1)` setzt sie an die Strecke der Linie 1 bis zum Rathaus.
- `src/trasse.js`: Brücken über die eigene Trasse der Linie 4. `R.bruecken`, `R.profil`, `R.boesch` und `R.drahtH(s)` in `src/route1.js`.
- `src/route1.js`: `R.stumpf` für Endstellen mit einem Gleis für beide Richtungen, `R.um(d,u,L)` für den Führerstandswechsel, `R.gegen(d,a,e)` für die Belegung des gemeinsamen Gleises im Stellwerk.
- `src/betriebshof.js`: Halle, Tore, abgestellte Züge, Rangierfahrt. `ausrueck(R,L)` in `src/wege.js` ist der Weg aus der Halle, seine Meter vor dem Streckenanfang sind negativ.
- `src/sim.js`: `T.tf` ist die Lage der Trittstufe einer Zugseite, `R.zi` sind die Ampeln hinter den Halten auf der Fahrbahn.
- `src/wagen.js`: `trittLage` bewegt Klappe, Bodenplatte und Stufe, `zielText` liefert Kennung, Ziel und Farbfeld.
- `test/linie34.mjs` fährt beide Linien hin und zurück, rückt aus und prüft Tor, Tritte, Türlicht und Ampel.

## Neu in 2.5.0

- `src/linie.js`, `LFB` und `lfb(id)`: Flächen- und Schriftfarbe je Linie an einer Stelle, für Menü, Schilder, Bildschirme und Karte. Die Leuchtfarben der Anzeiger stehen in `src/dfi.js` (`LF`).
- `src/wagen.js`: Zielanzeigen und Innenanzeige sind Punktraster aus `src/led.js` (vorn 120 × 24, Seite 96 × 16, innen 128 × 14). `setzZiel` wählt die größte Schrift, die passt.
- `src/route1.js`: Halte mit `st.fb` liegen auf der Fahrbahn. `p.q0(u)` liefert den Abstand des Bordsteins von der Gleismitte, `p.breite` die Tiefe des Gehwegs. `Q0(p,u)` in `src/haltestellen.js` gilt für alle Halte.
- `src/sim.js`, `verkehr`: Autos halten hinter jeder Bahn, die an einem solchen Halt steht.
- `src/world1.js`: `fahrbahn(x,z)` gibt an, wie weit ein Punkt in einer Fahrbahn liegt. `platzFuer` und `raus` suchen den nächsten freien Standort. `test/strasse.mjs` prüft alles, was in der Welt steht.
- `src/linie2.js`: Straßenraum, Bodenflächen und Dachfarben der Detmolder Straße aus dem Luftbild (`DACH2`).

## Neu in 2.4.0

- `src/linie2.js`: Daten der Linie 2 vom Gleisdreieck am Landgericht bis Sieker. `daten2(L1)` setzt sie mit dem gemeinsamen Teil der Linie 1 zu einer eigenen Strecke zusammen. `fahrLinie(id)` in `src/data.js` liefert die fahrbare Linie, `src/linie.js` merkt sich Kennung und Ziele für alle Texte.
- `src/fahrplan.js`, `planVon('2')`: Abfahrten der Linie 2 zwischen Beckhausstraße und Sieker aus denselben Tabellen wie bisher.
- `src/wege.js`: In der Welt der Linie 2 fährt die Linie 1 als Gast bis zum Gleisdreieck, die Linie 2 kommt vor dem Hauptbahnhof dazu und verlässt dahinter die Strecke.
- `src/signaldaten.js`: Zusatzlampen T, Fußgängerampeln, Wechselblinklicht. `src/signale3d.js` zeichnet sie, `src/stellwerk.js` schaltet sie.
- `src/route1.js`, `R.rasen`: Abschnitte mit Rasengleis.
- `src/sim1.js`, `tuer1`: Sperre der ersten Tür an kurzen Bahnsteigen.
- `src/haltestellen.js`, Bauart N: Halte ohne Hochbahnsteig. `HB(st)` gibt die Höhe der Wartefläche.
- Prüfungen `s`, `stellwerk` und `kollision` laufen mit `LINIE=2` auf der Linie 2, dazu `test/linie2.mjs`.

## Neu in 2.3.0

- `src/haltestellen.js`: `VORBILD` beschreibt jede oberirdische Haltestelle (Bauart, Dachfelder, Sitze, Laternen, Automat, Enden, Belag), `haltBau` zeichnet sie. `offen` und `treppe` sagen dem Fußwegenetz, wo man hinaufkommt.
- `src/grundstuecke.js`: teilt die Fläche zwischen Häusern und Straßen in Gärten, Höfe, Einfahrten und Wege, setzt Hecken, Zäune, Mauern und Stellplätze. Die Grenze liegt dort, wo zwei Häuser gleich weit entfernt sind.
- `src/wahrzeichen.js`, `UMFELD`: Aussehen einzelner Häuser neben Haltestellen, dazu der Schornstein an der Sudbrackstraße.
- `src/stadtnetz.js`: Übergänge ohne Anlage, an denen Fußgänger auf Züge achten.
- `test/stadt.mjs`: Obergrenze für den Zeichenaufwand an jeder Haltestelle.

## Neu in 2.2.0

- `src/stadtnetz.js`: `Strassennetz` (Kreuzungen und Einmündungen aus den Mittellinien), `Stadtverkehr` (Autos mit Start und Ziel, läuft in `sim.js` als `nv` mit), `Fussnetz` (Gehwege, Ecken, Überwege, Haustüren, Bahnsteige, Tunnelzugänge), `Fussgaenger`.
- `src/zugang.js`: `plan` legt Gänge, Treppen und Ausgänge der Tunnelbahnhöfe fest, `boden` liefert die begehbare Höhe, `bauHbf` und `bauJahnplatz` zeichnen sie.
- `src/tunnel.js`: Oberflächen und Einbauten der Tunnelröhre.
- `src/korridor.js`, `bogen`: folgt auf Wunsch dem wirklichen Verlauf der Seitenstraße.
- `src/world.js`, `obenAn`: blendet die Stadt aus, solange die Kamera unter der Erde ist.
- `test/stadt.mjs`: Verkehr, Fußwege, Zugänge, Kamera und Linien 2 bis 4.

## Neu in 2.1.0

- `src/gang.js`: Aufstehen und Umhergehen. `hoehe` liefert den Boden an jeder Stelle, `schub` hält dich aus Zügen und Autos heraus.
- `src/toene.js`: Aufnahmen als Opus, in `audio.js` abgespielt über `auf_` (einzeln), `band_` (Schleife), `echt`, `vorbei` und `kreuz`.
- `src/raumglas.js`: Scheibe, deren Shader Decke, Boden, Sitze und Köpfe dahinter berechnet. Für andere Bahnen und Busse.
- `src/platz.js`: Adenauerplatz als Flächen und Linien in Metern. `src/daecher.js`: Farbe und Form je Dach.
- `src/game.js`, `kreuzung`: Schnittpunkte des Fahrwegs mit allen anderen Gleisen.
- `app/kern.js`, `link-laden`: lädt Bild oder Ton von einer eingegebenen https-Adresse, höchstens 12 MB, geprüft am Dateianfang.

## Neu in 2.0.0

- `src/fassade3d.js`: Sockel, Dachkante, Rinne, Fallrohr, Haustür und Balkone aus den Grundrissen, Wandfarben je Bauart.
- `src/wald.js`: Wald als zur Kamera gedrehte Flächen, je 650 m ein Netz. Ab 60 m an steilen grünen Hängen, sonst ab 150 m neben dem Gleis.
- `src/strassenbild.js`: Pfeile, Linien vor Ampeln, Räder, Poller, Abfallbehälter, Mülltonnen, Hecken, Uhr.
- `src/game.js`, `fed`: Wagenkasten und Kopf als gedämpfte Federn mit festem Rechenschritt.
- `src/audio.js`: Wagenkasten (`kast`), Schweißnähte (`naht`), Stimmen (`leise`), Kurvengeräusch aus drei engen Rauschbändern (`quR`).
- `src/seiten9.js`: `logoSeite`, Dateiauswahl je Ansage.

## Neu in 1.13.0

- `src/autos.js`: Front und Heck als gewölbte Fläche (`stirn`), Scheibenmaterial `scheibe`, Bodenschatten `autoFleck`.
- `src/packen.js`, `ebenen`: Kleinteile und Innenraum liegen auf Ebene 1. Die Außenspiegel zeigen nur Ebene 0.
- `src/game.js`, `blick`: bewertet Kamerastellen nach dem freien Winkel zu Stämmen, Kronen, Masten und Laternen.
- `Regler`: Ziel 45 Bilder je Sekunde, Stufen 100 bis 70 Prozent, Rücknahme ohne Nutzen.
- Diagnose (F5) zeigt zusätzlich die Prozessorzeit je Bild.

## Neu in 1.12.0

- `src/viele.js`: gemeinsamer Bestand für Bäume und geparkte Autos, nah genau, fern vereinfacht, ganz fern ohne Schatten.
- `src/sparlicht.js`: Punktlichter und Schattenabfrage nur für Bildpunkte, die sie erreichen.
- `src/packen.js`: feste Kleinteile mit gleichem Material werden zu einem Körper zusammengefasst.
- `src/bild.js`, Klasse `Regler`: misst die Zeit der Grafikkarte (oder die Bildzeit) und stellt die innere Auflösung in Stufen ein. Beim Leistungstest ist der Regler aus.
- Schattenkarte 4096 (Hoch) und 3072 (Mittel), jedes zweite Bild neu.
- Winterbäume entstehen in `src/baeume.js` (`kahlBaum`), das Zweigbild zeichnet `zweigBild` in `src/textures.js`.

## Neu in 1.11.0

| Datei | Inhalt |
|---|---|
| `src/led.js` | Punktschrift, Matrix, Laufband, Shader für einzeln sichtbare LED |
| `src/prognose.js` | Abfahrten je Halt aus Zuglage, Umlauf und Fahrplan |
| `src/meldungen.js` | Meldungen, Prioritäten, Zeitsteuerung, Vorlagen, Textprüfung |
| `src/dfi.js`, `src/dfi3d.js` | Gerätetypen, Standorte, Bildaufbau, Störungen, Tests, Modelle in der Stadt |
| `src/fgi.js` | gemeinsame Datenbasis, Dienste im Zug, Verteilung auf alle Kanäle |
| `src/terminal.js`, `src/mfd.js` | Fahrerterminal, Bildschirme im Fahrgastraum |
| `src/leitdfi.js` | Seiten der Leitstelle und Geräteeditor |
| `src/tarif.js`, `src/drucker.js` | Preise, Fahrscheindrucker, Automat |

Alle Anzeigen lesen aus `Fgi`. Eigene Anzeiger stehen unter `dfikonf`, Dauermeldungen unter `dfimeld` im Speicher des Programms, die übrigen Meldungen im Spielstand.

## Neu in 1.10.0

| Datei | Inhalt |
|---|---|
| `app/main.js` | Starter: nimmt den Programmkern aus einem geladenen Update oder die eingebaute Fassung |
| `app/kern.js` | Fenster, Updates, Sicherungen, bis 1.9.0 in `main.js` |
| `src/updates.js` | Update-Seite mit einer Suche und einem Knopf |
| `src/strassen.js` | Nebenstraßen: Abstandsfeld für den Boden, Laternen, geparkte Autos |
| `src/bordrechner.js` | acht Seiten, Tasten, Zeichnung am Gerät und groß |

## Neu in 1.9.0

| Datei | Inhalt |
|---|---|
| `src/korridor.js` | Straße neben der Bahn, Ein- und Abbiegen, Ersatzbusse mit Umläufen |
| `src/ersatz.js` | Masten, Fahrgäste und Zielschilder des Ersatzverkehrs |
| `src/zustand.js` | Zustand einer Fahrt packen und wiederherstellen |
| `src/spielstand.js` | Speicherplätze, Prüfsumme, Kopie |
| `src/fehler.js` | Fehlerprotokoll und Fehlerbericht |
| `src/eingabe.js` | Gamepad, Joystick, Fahrhebel |
| `src/eigenton.js` | eigene Tondateien |
| `src/messung.js` | Diagnose und Leistungstest |
| `src/seiten9.js`, `src/handbuch.js` | die Seiten dazu |

## Datenformate

- **Fahrplan** (`plandaten.js`): `PLAN[richtung][tagesart]` ist eine Liste aus `[Minute am ersten Halt, Minutenmuster, 'S' für Schultage]`. Richtung 1 führt nach Senne, −1 nach Schildesche. Tagesarten: `mf`, `sa`, `so`. Nach Mitternacht zählen die Minuten über 1440 weiter. `PLAN.sieker` enthält je Fahrt `[Richtung, Minute, Art, Muster, 'S']`.
- **Strecke** (`linie1.js`): Achse, Gleise, Weichen, Signale, Bahnsteige und Grundrisse in Metern. x zeigt nach Osten, z nach Süden, Bezugspunkt 52,0235° N, 8,5335° O. `u` ist der Weg auf dem Richtungsgleis, `s` der Streckenmeter.
- **Signale** (`signaldaten.js`): Name, Richtung, Lage, Bilder und Herkunft.
- **Spielstand**: `{s: Prüfsumme, d: Text}` im lokalen Speicher unter `sp_…`. Im Text stehen Auftrag, Zug, Halte, Störungen, Meldungen, Langsamfahrstellen und die Lage aller Züge. `_alt` ist die letzte gute Fassung, `_neu` ein noch nicht bestätigter Schreibvorgang. Format 3.
- **Updates** (`version.json`): je Teil Version, Dateien, Größe und SHA-256. `schnitt` steigt, wenn Teile nicht mehr zusammenpassen, dann ist ein ganzes Setup nötig. `rahmen` steigt bei neuem Electron oder neuem Starter, auch dann braucht es das Setup. `programm` steht neben `teile`, weil Programme bis 1.9.0 es dort nicht kennen. Geladene Teile liegen im Nutzerordner unter `pakete`, startet der Kern zweimal nicht richtig, gilt wieder die eingebaute Fassung.
- **Nebenstraßen** (`linie1.js`, `strassen`): je Straße `[halbe Breite, x, z, dx, dz, …]` in Dezimetern.

## Fahrstraßen

Ein Signal fordert eine Fahrstraße an. Das Stellwerk prüft Weichen, Belegung und andere Fahrstraßen, stellt die Weichen, verriegelt sie und gibt erst dann das Signal frei. Hinter dem Zugschluss löst sich die Fahrstraße auf. `kontrolle()` meldet jeden Widerspruch.

## Erweitern

Eine weitere Linie braucht Streckendaten im selben Format, einen Fahrplan und einen Eintrag in `data.js`. Ein weiterer Wagen braucht Maße in `masse.js`, Daten in `fahrzeugdaten.js` und ein Modell in `wagen.js`. Fahrbar sind die Linie 1 ganz und die Linien 2 bis 4 auf den in `data.js` genannten Abschnitten, mit M8D und MB4.
