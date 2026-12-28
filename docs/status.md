# Bestandsaufnahme zu Version 2.8.0

Bewertet nach Tests und Sichtprüfung, nicht nach vorhandenem Code. Einzelne Ergebnisse stehen in [testbericht.md](testbericht.md).

**Fertig**: arbeitet und ist getestet. **Teilweise**: arbeitet, deckt die Anforderung aber nicht ganz ab. **Nicht belegt**: arbeitet, das Vorbild ist nicht nachgewiesen. **Fehlt**: nicht vorhanden.

## Phase 1 und 2: Strecke, Infrastruktur, Geodaten

| Anforderung | Stand | Bemerkung |
|---|---|---|
| Linie 1 in beiden Richtungen, 22 Haltestellen | Fertig | Gleislage aus OpenStreetMap |
| Linie 2 Beckhausstraße bis Sieker in beiden Richtungen, 10 Haltestellen | Teilweise | Gleise und Signale aus OpenStreetMap, Schleife Sieker aus dem Stadtplan abgelesen, Bahnsteigbreiten angenommen. Hinter der Beckhausstraße fehlt die Strecke nach Altenhagen |
| Bahnübergänge Elpke und Flensburger Straße mit Halbschranken | Fertig | Lage aus Stadtplan und Luftbild, Schranken an der Elpke nach Angabe von Corbin. Bauform, Zeiten und die Sicherung an der Flensburger Straße angenommen |
| Adenauerplatz und Kreuzung am Landgericht | Fertig | Fahrspuren, Inseln und Markierungen aus dem Luftbild 2025 nachgezeichnet, im Schatten liegende Teile ergänzt, Ampelstandorte teils geschätzt |
| Detmolder Straße Landgericht bis Sieker | Fertig | Spuren, Parkstreifen und Abbieger aus dem Luftbild, Fassaden angenommen |
| Solobus und Gelenkbus | Fertig | Maße üblicher Stadtbusse, eigene Form ohne Herstellerzeichen |
| Schienenbremse von Hand, Geschwindigkeit halten | Fertig | Geschwindigkeit halten ist eine Fahrhilfe im Spiel, für die echten Wagen nicht belegt |
| Linie 4 Bültmannshof bis Stieghorst, 16 Halte | Fertig bis Bültmannshof | Gleise, Häuser, Straßen aus Stadtplan und Luftbild. Höhen im Einschnitt, Brücken, Ausstattung der Halte angenommen |
| Linie 3 Nordpark bis Dürkopp Tor 6, 6 Halte | Fertig bis Nordpark | wie Linie 4 |
| Tunnelstationen Beckhausstraße, Wittekindstraße, Nordpark, Siegfriedplatz, Rudolf-Oetker-Halle | Fertig | Gleislage aus dem Stadtplan, Farben und Bauteile nach Fotos und Beschreibungen. Tiefe, Raumhöhe, Bahnsteiglänge und Treppen angenommen, Ausgänge enden im Verteiler |
| Stieghorst mit Mittelbahnsteig und zwei Gleisen | Teilweise | Gleis 2 ist gebaut und mit einem abgestellten Zug belegt, gefahren wird auf Gleis 1 |
| Umfeld Dürkopp Tor 6 mit Werkhalle, Brücke und Platz | Fertig | Grundrisse aus Karte und Luftbild, Höhen und Fassaden angenommen |
| Nordäste der Linien 2, 3 und 4 | Fehlt | Altenhagen, Babenhausen Süd, Lohmannshof |
| Betriebshof Sieker mit Gleisen, Hallen und selbsttätigen Toren | Fertig | Lage aus Stadtplan und Luftbild. Steuerung der Tore, Innenraum und Zugverteilung angenommen, Werkstatt und Waschanlage nicht nachgebaut |
| Ampeln hinter den Halten auf der Fahrbahn | Fertig | nach Angabe von Corbin, Standort, Bauform und Schaltzeiten angenommen |
| Trittstufen, rotes Türlicht, Zielanzeigen | Fertig | nach Videos und Bildern von Corbin, Maße geschätzt |
| Halte auf der Fahrbahn an August-Bebel-Straße und Teutoburger Straße | Fertig | Einstieg vom Straßenniveau laut Stadtbahn-Wiki, Standorte auf dem Gehweg angenommen. Lange Straße und Voltmannstraße der Linie 3 liegen außerhalb der gebauten Strecke und sind nur auf der Karte gekennzeichnet |
| Keine Masten, Signale oder Schilder auf Fahrbahnen | Fertig | beide Linien vollständig geprüft mit `test/strasse.mjs`, Standorte neben der Straße teils verschoben |
| Rasengleis Rathaus bis Gleisdreieck | Fertig | nach Angabe von Corbin |
| Ampeln, Fußgängerampeln, Wechselblinklicht zwischen den Haltestellen | Teilweise | Standorte aus OpenStreetMap, die Kreuzung direkt hinter dem Rathaus fehlt |
| Weichen, Abstellgleise, Wendeschleifen | Fertig | alle Fahrwege befahren |
| Bahnsteiglage, Länge, Türseite, gesperrte Türen | Fertig | Stadtbahn-Wiki und offene Daten |
| Geländehöhen, Steigungen | Teilweise | Raster 25 m, genauere Landesdaten nachladbar |
| Tunneltiefe, Rampen, Portale | Nicht belegt | geschätzt |
| Überhöhung | Nicht belegt | errechnet |
| Streckeneditor, Abschnittsprofile, Geodatenimport | Fertig | Import nur mit nachgebildetem Dienst getestet |
| Aufzüge, Automaten, Dächer der einzelnen Haltestellen | Teilweise | alle 22 nach Fotos und Tabellen des Stadtbahn-Wikis, Maße der Dächer geschätzt, Brackwede Friedhof ohne Vorlage. Aufzüge fehlen |
| Zugänge der Tunnelbahnhöfe bis auf die Straße, begehbar | Teilweise | oberirdisch nach Luftbild, unterirdisch angenommen |
| Autos und Fußgänger mit Start und Ziel | Fertig | alle 22 Haltestellen am Fußwegenetz, Ziele zufällig |
| Fassung mit Unreal Engine 5 | Fehlt | Daten, Rechenkern und Projektgerüst vorbereitet, noch nie in Unreal gebaut |

## Phase 3 und 4: Fahrbetrieb und Fahrzeuge

| Anforderung | Stand | Bemerkung |
|---|---|---|
| M8D + M8D und M8D + MB4 + M8D, keine anderen Züge | Fertig | gilt für Spieler, KI und Spielstände |
| Fahrphysik mit Gewicht, Neigung, Wetter, MB4 ohne Antrieb | Fertig | Kennwerte angenähert |
| Drehgestelle folgen einzeln dem Gleis | Fertig | |
| Außenmodelle, Innenräume | Teilweise | nach Datenblatt und Fotos, einzelne Maße geschätzt |
| Führerstand | Nicht belegt | alle Bedienteile wirken, Anordnung angenommen |
| Bisheriger Bordrechner mit acht Seiten | Nicht belegt | alles wirkt, Aufbau frei gestaltet |
| Türen einzeln, Störung, Einklemmschutz, Anfahrsperre | Fertig | |
| Klappstufen im Fahrbetrieb | Fertig | fahren an August-Bebel-Straße und Teutoburger Straße aus |
| Erste Tür an kurzen Bahnsteigen sperren | Fertig | von Hand oder von selbst, Bedienung im echten Zug nicht belegt |

## Phase 5: Signale und Sicherung

| Anforderung | Stand | Bemerkung |
|---|---|---|
| Stellwerk, Fahrstraßen, Gleisbelegung | Fertig | ganze Betriebstage ohne Konflikt |
| Signalstandorte | Teilweise | 68 belegt, übrige errechnet und gekennzeichnet |
| Zugsicherung, Ampelphasen | Nicht belegt | vereinfacht |

## Phase 6: Stadt

| Anforderung | Stand | Bemerkung |
|---|---|---|
| Grundrisse, Straßen, Grünflächen | Fertig | Daten der Stadt Bielefeld |
| Nebenstraßen mit Rand, Gehweg, Markierung | Fertig | 72 km, Ausstattung angenommen |
| Fassaden | Teilweise | acht markante Gebäude eigen, übrige aus dem Baukasten |
| Eisenbahn bei Brackwede | Teilweise | Gleise und Züge, Bahnhof fehlt |
| Vier Jahreszeiten, Tag und Nacht | Fertig | |
| Radfahrer | Fehlt | |

## Phase 7: Fahrplan und Betrieb

| Anforderung | Stand | Bemerkung |
|---|---|---|
| Fahrplan Linie 1 mit Umläufen, Sieker | Fertig | Umläufe errechnet, gehen an allen Tagesarten auf |
| Linien 2 bis 4 als KI | Fertig | außerhalb der Innenstadt nur auf der Karte |
| Ferien und Schultage | Teilweise | Schultagfahrten sind enthalten, werden aber nicht nach Ferien getrennt |
| Störungen, Einsätze, Wenden, Pendelverkehr | Fertig | |
| Ersatzbusse | Fertig | Takt und Fahrzeit angenommen, 3D nur an der Straße neben der Bahn |
| Leitstelle: Übersicht, Meldungen, Archiv, Verfolgung | Fertig | |
| Leitstelle als eigene Spielart, Eingriffe in fremde Züge | Fehlt | |
| Fahrerdienst mit mehreren Fahrten | Teilweise | ohne Ablösung und Dienstplan |
| GTFS-Import, Fahrplaneditor | Fehlt | |
| Rollstühle, Kinderwagen, Fahrräder im Zug | Fehlt | |

## Phase 8: Grafik und Ton

| Anforderung | Stand | Bemerkung |
|---|---|---|
| Licht, Schatten, Wetter, Fotomodus, Grafikstufen | Fertig | |
| Fließende Wetterwechsel während der Fahrt | Fehlt | |
| Raumklang, Hall, einzelne Regler | Fertig | |
| Originalgeräusche und Originalansagen | Fehlt | künstlich erzeugt, eigene Dateien für Ansagen und Geräusche einlesbar |

## Phase 9: Qualität

| Anforderung | Stand | Bemerkung |
|---|---|---|
| Spielstände, Kopie, Wiederherstellung | Fertig | |
| Fehlerprotokoll, Bericht, Diagnose, Leistungstest | Fertig | |
| Steuerung, Profile, Untertitel, Handbuch | Fertig | Gamepad mit nachgebildetem Gerät getestet |
| Alles über „Updates“ suchen und installieren | Fertig | sechs Teile samt Programm, nur Electron braucht das Setup |
| Signierte Updates | Fehlt | braucht einen Schlüssel, den nur der Herausgeber hat |
| Windows-Rechner mit Grafikkarte | Nicht belegt | noch nicht ausprobiert |
| Mac mit Apple-Chip | Nicht belegt | gebaut und signiert, noch nicht gestartet |

## Phase 10.1: Fahrgastinformation, Terminal, Fahrscheine

| Anforderung | Stand | Bemerkung |
|---|---|---|
| Anzeiger mit LED-Matrix, Laufschrift, Wechsel- und Vollbildern | Fertig | Maße nach Produktblatt SmartInfo G4 |
| Standorte der Anzeiger an der Linie 1 | Nicht belegt | Tunnelbahnhöfe und drei Monitore belegt, übrige ergänzt und gekennzeichnet, abschaltbar |
| Prognose aus Zugpositionen, Ausfall, geändertes Ziel, SEV | Fertig | Busse außer Ersatzbussen fehlen, dafür liegt kein Fahrplan vor |
| Meldungen mit Priorität, Zeitsteuerung, Kanälen, Vorschlag, Freigabe | Fertig | |
| Vorlesetaste, Ansagen auf dem Bahnsteig | Fertig | Wortlaut angenommen |
| Fahrerterminal mit Anmeldung, Nachrichten, Sprechwunsch | Nicht belegt | Gerät nach Trapeze IPT, Einbau im M8D angenommen |
| Bildschirme im Fahrgastraum | Nicht belegt | Gerät belegt, Bildaufbau und Einbauort angenommen |
| Außenanzeigen mit Wechseltext | Fertig | am Zugende bleibt die Anzeige dunkel |
| Fahrscheindrucker und Automat | Nicht belegt | eigene Entwürfe, Preise 2026 belegt |
| Datendienste im Zug | Teilweise | an IBIS-IP angelehnt, kein Netzwerkprotokoll |
| Leitstelle: Fernsteuerung, Editor, Vorschau, App, Geräteeditor | Fertig | |
| Gerätestörungen, Verhalten ohne Verbindung, Testbilder | Fertig | |

## Abnahme für die stabile Fassung

Vor Version 2.0.0 fehlen: ein Lauf auf einem Windows-Rechner mit Grafikkarte, ein Lauf auf einem Mac, der Leistungstest auf echter Hardware und die Behebung dessen, was dabei auffällt.
