# Linienfahrt Bielefeld mit Unreal Engine 5

Dieser Ordner bereitet den Umzug vor. Ziel der ersten Stufe ist ein Prototyp: 1,4 km Linie 1 vom Landgericht über den Adenauerplatz bis hinter Bethel, fahrbar mit M8D + MB4 + M8D oder M8D + M8D, nur für Windows.

## Stand

| Teil | Stand |
|---|---|
| Gleise beider Richtungen, Weichen, Signale, Haltestellen, Häuser, Straßen, Gelände, Fahrplan als Dateien (`Content/Daten`) | fertig, aus dem Spiel ausgegeben |
| Rechenkern in C++ (`Source/Linienfahrt/Kern`): Fahrdynamik, Tempolimit, Bremsweg, Lage aller Wagenteile | geprüft: drei Fahrten von je 15 Minuten, auch durch den Tunnel, weichen auf rund 5 km höchstens 11 cm vom bisherigen Spiel ab (`Tests/pruefen.sh`) |
| Modelle beider Züge und die Umgebung des Prototyps als GLB mit Bildern | fertig, im Browser angesehen, noch nie in Unreal importiert |
| Unreal-Klassen für Strecke, Zug, Kamera (`Welt`, `Fahrzeug`, `Spiel`), Einstellungen, Einrichtungsskript | geschrieben, **noch nie gebaut**. Rechne mit Fehlermeldungen beim ersten Übersetzen |
| Signale, Stellwerk, Fahrgäste, Verkehr, Führerstandsgeräte, Anzeiger, Ton, Wetter, Menü, Updater in Unreal | noch nicht begonnen |

## Was du brauchst

- Windows 11 und eine Grafikkarte ab RTX 2060. Mit der GTX 1050 (2 GB) läuft das nicht brauchbar.
- Rund 150 GB freien Platz auf einer SSD und möglichst 32 GB Arbeitsspeicher (grobe Schätzung).
- Ein Epic-Konto, den Epic Games Launcher und Unreal Engine 5.8.
- Visual Studio 2022 mit „Spieleentwicklung mit C++“.

## Einrichten

1. Unreal Engine 5.8 im Epic Games Launcher installieren.
2. Diesen Ordner auf die SSD kopieren, am besten in einen kurzen Pfad wie `D:\Linienfahrt`.
3. Das ZIP mit den Modellen hineinentpacken. Danach gibt es `Modelle\Zug_m8dmb4_1.glb`, `Modelle\materialien.json` und so weiter.
4. Rechtsklick auf `Linienfahrt.uproject`, „Generate Visual Studio project files“.
5. `Linienfahrt.sln` öffnen, „Development Editor“ und „Win64“ wählen, übersetzen.
6. Das Projekt öffnen und unter „Tools“, „Execute Python Script“ die Datei `Werkzeuge/unreal_einrichten.py` ausführen. Sie importiert die Modelle, legt die Materialien an und baut das Level „Prototyp“.
7. „Play“ drücken.

Schick mir Fehlermeldungen aus Schritt 5 bis 7 als Text. Dann bessere ich nach.

## Steuerung im Prototyp

W und S bewegen den Fahrhebel, X stellt ihn auf null, F ist die Feststellbremse, T bedient die Türen, die Leertaste die Notbremse, L das Licht. 1 Führerstand, 2 Fahrgastraum, 3 Außenkamera, 0 freie Kamera. Die Maus dreht in jeder Ansicht, das Mausrad ändert den Abstand. K schaltet das Mitdrehen in Kurven ab.

## Zuerst prüfen

- Steht der Zug auf dem Gleis und schaut nach vorn? Wenn Modelle gekippt oder gespiegelt sind, dreht der glTF-Import die Achsen anders als angenommen. Die Stelle ist `Welt/LbUmrechnung.h`.
- Sind Hauswände farbig? Wenn alles weiß ist, fehlen die Materialien aus Schritt 6.

## Wann der Umzug weitergeht

Der Prototyp muss auf einer RTX 2060 in Full HD messbar flüssig laufen und sichtbar besser aussehen als das jetzige Spiel. Danach in dieser Reihenfolge: Signale und Zugsicherung, Fahrgäste und Verkehr, Führerstand und Trapeze-Geräte, Ton, übrige Strecke, Wetter, Menü und Updater. Bis dahin bleibt das bisherige Spiel die spielbare Fassung.

Bessere Bilder kommen nicht von der Engine allein. Fassaden, Bäume, Straßenflächen und Fahrzeuge brauchen neue Modelle und Oberflächen. Echte Hausformen liefern die 3D-Gebäudedaten des Landes NRW.

## Neu ausgeben

Im Ordner des Spiels, nach `npm install` und `npm run build`:

```
node unreal/Werkzeuge/export.mjs
node unreal/Werkzeuge/modelle.mjs 5000 6400
sh unreal/Tests/pruefen.sh
```

`modelle.mjs` nimmt Anfang und Ende in Metern auf dem Gleis nach Senne. Für 1,4 km entstehen rund 250 MB, darum liegt der Ordner `Modelle` nicht auf GitHub.

## Koordinaten

Der Rechenkern arbeitet in Metern: x nach Osten, z nach Süden, y als Höhe über dem Meer. Unreal arbeitet in Zentimetern: X nach Osten, Y nach Süden, Z nach oben. Nullpunkt ist 52,0235° Nord, 8,5335° Ost.

## Herkunft

Die Daten stammen aus denselben Quellen wie das Spiel, siehe README. Abgeleitete OpenStreetMap-Daten stehen unter der ODbL, Signalstandorte unter CC BY-SA 4.0. Bremswerte, Haftwerte und Widerstände sind angenommen. Fanprojekt ohne Verbindung zur moBiel GmbH oder zur Stadt Bielefeld.
