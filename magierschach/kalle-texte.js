/* Magierschach: Kommentar von Kalle Hauer, Ork-Sportreporter von Kettwig.TV (Duke Jera 2026-12-13: Kettwig.TV, nicht DeMeKo).
   Figur aus dem Jetball (Nebenprojekte/jetball), kein Kanon. Ruhrpott-Ton: dat, wat, gezz, hömma, kumma, woll, gibbet. Anrede: Leute, Alter, Kumpel.
   Keine Shadowrun-Begriffe (Chummer, Omae, Glitch, Edge, Patzer, GRW).
   Platzhalter: {a} handelnde Figur, {z} Ziel, {s} Schaden, {sp} Spieler der handelnden Figur, {sieger} Siegerseite, {feld} Gelände, {bonus} Bonustext, {seite} Seite am Zug.
   Ein Satz je Ereignis wird zufällig gezogen. Hier frei ergänzen. Apostroph nur als ’ (nicht '), sonst bricht die Datei. */
(function (root) {
  var T = {
    namen: { kommentator: 'Kalle Hauer', sender: 'Kettwig.TV', liga: 'Magierschach live' },
    begruessung: [
      'Glück auf! Hier is Kettwig.TV, heute mit Magierschach. Licht gegen Finsternis, dat wird wat!',
      'Hömma, gezz wird gezaubert! Kettwig.TV is live am Brett.',
      'Woanders is auch Mist. Aber hier gibbet Magierschach!',
      'Guten Abend, Leute! Bier kalt, Würfel warm, Kettwig.TV is auf Sendung.',
      'Die DeMeKo zeigt heute Wiederholungen. Wir zeigen Magierschach, live und in Farbe!',
      'Wat ne Kulisse! Sieben mal sieben Felder voller Ärger. Kettwig.TV is dabei.',
      'Kumma, da stehen se alle. Gleich fliegen die Fetzen, Leute.'
    ],
    einzug: [
      'Gezz kommt et: {a} gegen {z}! Wat mutt, dat mutt.',
      'Kumma, {a} betritt dat Brett, drüben wartet {z}. Dat knallt gleich!',
      '{a} gegen {z}. Ich sach ma: Da bleibt kein Auge trocken, Leute.',
      'Ring frei für {a} und {z}! Kettwig.TV hat die besten Plätze.',
      '{a} schaut {z} tief in die Augen. Dat wird persönlich, Leute.',
      'Hömma, {a} gegen {z}, dat is wie Derby, nur mit Magie!'
    ],
    feld: [
      'Gekämpft wird auf {feld}. {bonus}',
      'Dat Feld is {feld}. {bonus}',
      'Gekämpft wird heute auf dem Feld {feld}, Leute! {bonus}',
      '{feld}, sacht der Zufall. {bonus}',
      'Ab auf {feld}! Und kumma: {bonus}'
    ],
    feldOhneBonus: [
      'Gekämpft wird auf {feld}. Da hat keiner wat davon, ehrlicher Kampf!',
      '{feld} heute. Kein Heimvorteil, nur Fäuste und Zauber.',
      '{feld}. Da hilft kein Gelände, da hilft nur Können, woll?'
    ],
    treffer: [
      'Drin dat Ding! {a} haut {z} {s} Punkte runter!',
      'Wumms! {s} Punkte weg bei {z}. Dat hat gesessen, Alter!',
      '{a} trifft! {z} wackelt wie’n Kiosk im Sturm. {s} Punkte!',
      'Volltreffer! {z} verliert {s} Punkte und guckt ganz verdattert.',
      'Dat tut weh! {a} langt zu, {s} Punkte runter bei {z}.',
      'Krawumm! {s} Punkte! Dat war sauber, {sp}!',
      '{a} erwischt {z} voll. {s} Punkte, da klingeln die Ohren.',
      'Treffer, Alter! {z} is {s} Punkte leichter.'
    ],
    kratzer: [
      '{a} trifft, aber {z} lacht nur. Kein Kratzer!',
      'Prallt ab! {z} is aus Beton, oder wat?',
      'Getroffen, aber nix passiert. {z} hat ne dicke Haut.',
      'Klong! Dat war nur Lack, {z} steht wie ne Eins.'
    ],
    daneben: [
      'Daneben! {z} macht ne Biege.',
      '{a} haut in die Luft. Dat war nix, Alter.',
      'Vorbei! {sp} guckt ganz bedröppelt.',
      '{z} duckt sich weg. Elegant wie ne Taube am Hauptbahnhof!',
      'Luftloch! {a} trifft nur die Atmosphäre.',
      'Knapp vorbei is auch daneben, sach ich immer.',
      '{z} liest {a} wie’n Buch. Ausgewichen!'
    ],
    patzer: [
      'Autsch! {a} stolpert über die eigenen Füße. Angriff futsch.',
      'Fehlschlag! {sp}, dat gibt blaue Flecken und Gelächter.',
      'Hoppla! {a} verheddert sich. Dat sah nich gut aus.',
      'Wat war dat denn? {sp} hat die Würfel wohl falsch rum gehalten.'
    ],
    kritpatzer: [
      'Nee, oder? {a} haut sich selbst eine rein! Zwei Punkte weg!',
      'Dat glaub ich nich! {a} trifft nur sich selbst. Die Halle tobt!',
      'Eigentor, Leute! {a} verletzt sich selbst. Dat kommt in den Jahresrückblick!',
      'Oh nee, {sp}! Dat war nen Satz mit X. {a} haut sich selber um.'
    ],
    special: {
      steinschild: ['{a} macht dicht! Steinschild, da kommt keiner durch.', 'Kumma, {a} wird zur Zechenmauer!', '{a} zieht die Steine hoch. Fester als jeder Förderturm!'],
      feueratem: ['Feuer frei! {a} grillt dat Brett!', 'Hömma, {a} speit Feuer. Da wird et warm anne Bude!', 'Flammen! {a} macht ne Grillparty, und {sp} bringt die Kohle.'],
      sprung: ['Hui! {a} springt wie’n Flummi!', '{a} setzt zum Sprung an, schneller als die Polizei erlaubt!', 'Hopp! {a} fliegt fast übers Brett.'],
      manaschild: ['Manaschild! {a} lässt den Treffer einfach verpuffen. Frechheit!', 'Abgeblockt! {a} sacht: heute nich, Kumpel.', 'Zack, Schild an! Bei {a} kommt heute nix durch.'],
      heldenmut: ['Heldenmut! {a} wächst über sich hinaus!', '{a} kämpft wie zehn Mann. Dat is ein Held, Leute!'],
      ansturm: ['Ansturm! {a} rennt los, als gäbs Freibier.', '{a} stürmt nach vorn, Kopf runter und durch!', 'Für die Truppe! {a} macht Druck.']
    },
    edge: ['{sp} geht aufs Ganze! Die Würfel glühen!', 'Gezz aber! {sp} ruft Fortuna an!', '{sp} holt dat Letzte raus. Dat is Einsatz!', 'Alles oder nix, sacht {sp}. Die Würfel brennen!'],
    aus: [
      'Aus die Maus! {z} zerfällt in Pixel, {a} bleibt stehen!',
      'Feierabend für {z}! {a} gewinnt den Kampf!',
      'Dat war’s für {z}. {a} lässt sich feiern!',
      '{z} geht zu Boden. Ruhe in Pixeln, Kumpel.',
      'K.o.! {a} steht, {z} liegt. So einfach is dat manchmal.'
    ],
    prozent: [
      'Drei Runden, keiner liegt. Nach Punkten gewinnt {a}. Knapp, aber gerecht!',
      'Die Punktrichter sagen: {a} hat mehr übrig. Sieg!',
      'Kein K.o., aber {a} hat die Nase vorn. Nach Punkten, Leute!'
    ],
    stechrunde: ['Gleichstand! Dat gibbet doch nich. Stechrunde!', 'Keiner gibt nach, woll? Stechrunde, Leute!', 'Unentschieden is nich! Noch eine Runde, Leute.'],
    finale: ['Gezz dat Finale: {a} gegen {z}! Kettwig.TV is live dabei!', 'Alles oder nix! {a} gegen {z}. Die DeMeKo guckt neidisch zu.', 'Dat große Finale! {a} gegen {z}, hier wird Geschichte geschrieben.'],
    /* ganze Partie (0.5) */
    amZug: [
      '{seite} is am Zug. Hömma, gezz überlegen!',
      'Und {seite} zieht. Wat machen die bloß?',
      '{seite} am Zug, Kettwig.TV guckt genau hin.',
      '{seite}, dat Brett gehört euch. Bloß nix überstürzen.',
      'Gezz {seite}. Ich hör förmlich dat Gehirn rattern.'
    ],
    zug: [
      '{a} zieht vor. Ganz ruhig, Kumpel.',
      '{a} wechselt dat Feld.',
      'Kumma, {a} sucht sich nen neuen Platz.',
      '{a} rückt nach. Dat is Taktik, Leute.',
      'Kleiner Schritt für {a}, großer Schritt für dat Spiel.',
      '{a} stellt sich in Position. Da is wat im Busch.'
    ],
    sprung: ['{a} springt von Machtfeld zu Machtfeld. Zack, weg is er!', 'Teleport! {a} is gezz woanders. Wie macht der dat bloß?'],
    angriff: [
      '{a} greift {z} an! Dat gibt Ärger, Leute!',
      'Attacke! {a} geht auf {z} los!',
      'Gezz knallt et: {a} gegen {z}!',
      '{a} hat {z} im Visier. Dat wird kein Kaffeeklatsch.',
      'Hömma, {a} will Stunk mit {z}!'
    ],
    befoerderung: [
      'Wat für ne Sensation! {a} haut {z} um und wird zum Helden!',
      'Vom Fußvolk zum Helden! {a} hat sich dat verdient, Leute!',
      'Dat gibbet doch nich! Ein einfacher Gardist legt {z} flach. Ab gezz is {a} ein Held!',
      'Hömma, dat is Ruhrpott-Geist: klein anfangen, groß rauskommen. {a} is gezz ein Held!'
    ],
    heilung: ['Dat Machtfeld heilt {a}. Frisch wie’n Pfund Mett!', '{a} tankt auf dem Machtfeld auf.', 'Kurz durchschnaufen: {a} heilt auf dem Machtfeld.'],
    hack: [
      'Moment ma, wer tuschelt da am Telefon? {sp} grinst so verdächtig.',
      'Hömma, bei {a} stimmt wat nich. Aber beweisen kann ich et nich!'
    ],
    hammer: [
      'Wat war dat denn? {z} verliert {s} Punkte, und keiner hat zugeschlagen!',
      '{z} sackt zusammen, einfach so. Leute, dat Brett spinnt!'
    ],
    disq: [
      'Betrug! Dat gibbet doch nich! Rote Karte, und {sieger} gewinnt die Partie!',
      'Erwischt, Leute! Mit dem Hacker anne Strippe. {sieger} holt den Sieg am grünen Tisch.'
    ],
    remis: [
      'Unentschieden! Zwei Magier, keiner gibt nach. Dat gibbet nur bei Kettwig.TV!',
      'Remis, Leute! Die Magier schütteln sich die Hände. Oder wollen se sich doch noch verhexen?',
      'Keiner hat gewonnen, keiner hat verloren. Dat war Magierschach auf Augenhöhe!',
      'Patt auf dem Brett! Beide Zauberer stehen noch, und wir sind fix und fertig.'
    ],
    partie: [
      '{sieger} gewinnt Magierschach! Glück auf und bis zum nächsten Mal bei Kettwig.TV!',
      'Sieg für {sieger}! Heute Abend gibbet Pommes für alle!',
      'Schluss, aus, vorbei! {sieger} holt den Pott. Kettwig.TV sacht tschüss!',
      '{sieger} gewinnt! Dat war Magierschach vom Feinsten, Leute.'
    ]
  };
  /* Farbe der Einblendung je Ereignis wie im Jetball: gut = grün, schlecht = rot */
  T.ton = { befoerderung: 'gut', treffer: 'gut', aus: 'gut', partie: 'gut', remis: 'gut', prozent: 'gut', patzer: 'schlecht', kritpatzer: 'schlecht' };
  if (typeof module !== 'undefined' && module.exports) module.exports = T; else root.MS_TEXTE = T;
})(this);
