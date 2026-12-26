# Linienfahrt Bielefeld

Inoffizieller Stadtbahn-Fahrsimulator für Windows 10 und 11 (64 Bit). Du fährst die Linie 1 zwischen Schildesche und Senne, 22 Haltestellen auf 11,2 Kilometern.

## Installieren

1. Unter [Releases](https://github.com/cmoere/linienfahrt-bielefeld/releases/latest) die Setup-Datei laden.
2. Doppelklick. Administratorrechte sind nicht nötig.
3. Windows warnt beim ersten Start, weil das Programm nicht signiert ist: „Weitere Informationen“, dann „Trotzdem ausführen“.

Neue Versionen findet das Spiel selbst: im Menü unter „Updates“ und auf Wunsch bei jedem Start.

## Was drin ist

- Gleisverlauf, Wendeschleifen, Straßen, Grünflächen und über 6.000 Hausgrundrisse entlang der Strecke aus amtlichen Kartendaten
- Tunnel mit Hauptbahnhof und Jahnplatz, Seiten- und Mittelbahnsteige, Türen links oder rechts
- M8D einzeln, M8D im Doppelzug und M8D + MB4 + M8D mit den technischen Daten der echten Wagen
- Abfahrten und Fahrzeiten nach dem Fahrplan der Linie 1, gültig ab 20.07.2026
- Tag und Nacht, drei Jahreszeiten, Regen, Nebel und Schnee

Nachempfunden sind Fassaden, Gebäudehöhen, Geländehöhen, Signalstandorte, Tempolimits und die Lackierung der Wagen.

## Steuerung

| Taste | Wirkung |
|---|---|
| W / S | Fahrhebel vor und zurück |
| X | Fahrhebel auf null |
| E / Q | Türen rechts / links freigeben |
| T | Türen schließen |
| Umschalt | Totmann quittieren |
| Leertaste | Gefahrbremsung |
| G | Klingel |
| C | Ansicht wechseln |

Alle Tasten stehen im Spiel unter „Steuerung“.

## Selbst bauen

```
npm install
npm run build
npx electron .
```

Setup: `npx electron-builder --win dir --x64`, danach `makensis -INPUTCHARSET UTF8 build/setup.nsi`.

## Datenquellen

- Karte: Stadt Bielefeld, Amt für Geoinformation und Kataster, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), und © [OpenStreetMap-Mitwirkende](https://www.openstreetmap.org/copyright), ODbL. Für das Spiel in Flächenklassen, Grundrisse und Gleisachsen umgewandelt (`src/linie1.js`). Diese abgeleiteten Daten stehen unter der [ODbL](https://opendatacommons.org/licenses/odbl/).
- Haltestellen: moBiel GmbH und Stadt Bielefeld, Open Data, CC BY 4.0
- Fahrplan und Fahrzeugdaten: moBiel GmbH

Fanprojekt ohne Verbindung zur moBiel GmbH oder zur Stadt Bielefeld.
