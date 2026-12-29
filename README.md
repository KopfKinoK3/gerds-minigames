# Gerds Minigames

Kleine Browser-Spiele aus der Welt von Blackrock 2036. Alle laufen ohne Installation im Browser, auf dem iPhone auch als Web-App (Safari: „Teilen“ > „Zum Home-Bildschirm“).

**Spielen:** https://kopfkinok3.github.io/gerds-minigames/

| Spiel | Ordner | Stand |
|---|---|---|
| Matrix Noir | [`matrix-noir/`](matrix-noir/) | Erstfassung |
| Magierschach | [`magierschach/`](magierschach/) | Version 0.15.0 |
| Jetball | [`jetball/`](jetball/) | Version 0.8.1 |
| Matrix-Biker | [`matrix-biker/`](matrix-biker/) | Solo-Fassung 0.13.6 |

## Matrix Noir

Interaktives LitRPG eBook fürs Handy, hochkant: Du bist Hacker, hast fünfeinhalb Stunden in Echtzeit, recherchierst, hackst und würfelst. Am Ende gibt es einen Hacker-Code, mit dem Du in Magierschach und Jetball einen Kumpel anrufen kannst. Eine einzige HTML-Datei.

## Magierschach

Licht gegen Finsternis auf einem 7×7-Brett mit Bergen, Wald und Machtfeldern. Die Würfel kommen vom Spieler, der eine Figur führt, die Figur bringt Lebenspunkte, Verteidigung, Panzerung, Schaden und ein Special mit. Demo mit drei Kämpfen oder ganze Partie, 3D-Brett, Kommentar von Kalle Hauer (Kettwig.TV). Läuft nach dem ersten Laden auch offline.

Optional lässt sich ein Roster als JSON laden, dann kommen die Spielerwerte daraus. Ohne Roster spielt man mit frei eingegebenen Werten.

## Jetball

Ballsport auf Jetskis im Hafenbecken Gelsenkirchen: Hafenhaie gegen Docker, drei Chukker, kommentiert von Kalle Hauer (Kettwig.TV). Du fährst immer den aus Deinem Team, der den Ball hat. Kommt ein Gegner zu nah oder stehst Du vor dem Tor, läuft die Zeit langsam und Du wählst eine von drei Optionen, dann wird gewürfelt (W6-Pool, 5 und 6 sind Erfolge). Du spielst für die Hafenhaie oder die Docker. Einmal pro Partie kannst Du Deinen Schrauber-Kumpel anrufen, der sich mit seinem Hacker-Code aus Matrix Noir ins Spiel hackt. Wird er erwischt, wirst Du disqualifiziert. Kalles Kommentare lassen sich in den Optionen abschalten. Eine einzige HTML-Datei, läuft auf dem Handy und am Rechner.

## Matrix-Biker

Mit dem Lichtbike durch die Matrix, ein rotes Ice sitzt Dir im Nacken. Zehn Runden lang kommt je ein Hindernis, Du wählst eine von drei Optionen: fahren, abwarten oder hacken. Gewürfelt wird mit dem W6-Pool, 5 und 6 sind Erfolge. Holt Dich das Ice ein, greift es an. An der Ziellinie kannst Du aussteigen oder die CPU knacken; Erfahrung und Euro steigern in der Werkstatt Fertigkeiten und Cyberdeck. Eine einzige HTML-Datei, selbst gezeichnet ohne Bibliothek, für das Handy hochkant.

## Lizenzen

- **Code:** MIT, siehe [`LICENSE`](LICENSE).
- **Matrix Noir, Texte und Bilder:** © Gerhard Schröder. Die MIT-Lizenz gilt nicht dafür.
- **3D-Figuren in Magierschach:** CC BY 4.0, auf Grundlage von Modellen von Sketchfab, angepasst. Namensnennung und Änderungen in [`magierschach/CREDITS.md`](magierschach/CREDITS.md) und im Spiel unter „Credits“. Die MIT-Lizenz gilt nicht für diese Figuren.
- **Jetball, Grafik-Engine:** Kai Heddergott.
- **Jetball, Hafenkarte:** auf Grundlage von OpenStreetMap-Daten, © OpenStreetMap-Mitwirkende, Lizenz ODbL (https://www.openstreetmap.org/copyright). Die MIT-Lizenz gilt nicht für diese Kartendaten.
- **Jetball, Bilder** (Kalle Hauer, Nixphone 37): Gerhard Schröder. Credits in [`jetball/CREDITS.md`](jetball/CREDITS.md) und im Spiel unter „Optionen“.
- **three.js** (in `magierschach/arena3d.js` gebündelt): MIT, Copyright © 2010-2026 three.js authors, https://github.com/mrdoob/three.js
- **Matrix-Biker:** Code und Grafik komplett eigen (MIT), keine fremden Teile.
