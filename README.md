# Gerds Minigames

Kleine Browser-Spiele aus der Welt von Blackrock 2036. Alle laufen ohne Installation im Browser, auf dem iPhone auch als Web-App (Safari: „Teilen“ > „Zum Home-Bildschirm“).

**Spielen:** https://kopfkinok3.github.io/gerds-minigames/

| Spiel | Ordner | Stand |
|---|---|---|
| Magierschach | [`magierschach/`](magierschach/) | Version 0.11.1 |
| Jetball | `jetball/` | kommt |
| Matrix-Biker | `matrix-biker/` | kommt |

## Magierschach

Licht gegen Finsternis auf einem 7×7-Brett mit Bergen, Wald und Machtfeldern. Die Würfel kommen vom Spieler, der eine Figur führt, die Figur bringt Lebenspunkte, Verteidigung, Panzerung, Schaden und ein Special mit. Demo mit drei Kämpfen oder ganze Partie, 3D-Brett, Kommentar von Kalle Hauer (Kettwig.TV). Läuft nach dem ersten Laden auch offline.

Optional lässt sich ein Roster als JSON laden, dann kommen die Spielerwerte daraus. Ohne Roster spielt man mit frei eingegebenen Werten.

## Lizenzen

- **Code:** MIT, siehe [`LICENSE`](LICENSE).
- **3D-Figuren in Magierschach:** CC BY 4.0, auf Grundlage von Modellen von Sketchfab, angepasst. Namensnennung und Änderungen in [`magierschach/CREDITS.md`](magierschach/CREDITS.md) und im Spiel unter „Credits“. Die MIT-Lizenz gilt nicht für diese Figuren.
- **three.js** (in `magierschach/arena3d.js` gebündelt): MIT, Copyright © 2010-2026 three.js authors, https://github.com/mrdoob/three.js
