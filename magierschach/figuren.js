/* Magierschach: Figurenwerte. Eigene Spielregel (Magierschach), keine GRW-Werte.
   Quelle: notes/SKIZZE_AR-Brettspiel_v7.md Abschnitt 6c und HANDOVER_2026-12-06_Magierschach_Godric.md.
   Feinschliff nur hier. Beide Seiten haben dieselben Zahlen, nur Name und Aussehen sind anders. */
(function (root) {
  var FIGUREN = {
    erdelementar: { art: 'nah',  lp: 10, v: 0, p: 5, schaden: 3, ini: 2, offizier: true,
      special: { key: 'steinschild', name: 'Steinschild', text: 'Panzerung +3 für diese Runde', wann: 'vorher', p: 3 } },
    drache:       { art: 'fern', lp: 4,  v: 1, p: 3, schaden: 3, ini: 4, offizier: true,
      special: { key: 'feueratem', name: 'Feueratem', text: 'Schaden +3, Panzerung des Ziels halbiert (aufgerundet)', wann: 'vorher', schaden: 3, panzerung: 0.5 } },
    bestie:       { art: 'nah',  lp: 11, v: 1, p: 2, schaden: 3, ini: 5, offizier: true,
      special: { key: 'sprung', name: 'Sprung', text: 'Ini +2 für diese Runde, wirkt nur gegen Nahkämpfer', wann: 'vorher', ini: 2 } },
    zauberer:     { art: 'fern', lp: 10, v: 1, p: 3, schaden: 3, ini: 6, offizier: false,
      special: { key: 'manaschild', name: 'Manaschild', text: 'Negiert einen ganzen Angriff, nachdem er getroffen hat', wann: 'nachher' } },
    /* Soldat (Duke Jera 13.12.: 7 je Seite in der ganzen Partie). Werte Vorschlag, schwach. Das „Wesen“: 0,6 hoch, ragt zu 50 % aus dem Bewuchs. */
    soldat:       { art: 'nah',  lp: 5,  v: 1, p: 3, schaden: 2, ini: 3, offizier: false,   /* 0.8.2 Schild V 1, P 3 (Gerhard Schröder 13.12.): etwa 25 % gegen frische Monster */
      special: { key: 'ansturm', name: 'Ansturm', text: 'Schaden +1 für diese Runde', wann: 'vorher', schaden: 1 } },
    /* Held (Duke Jera 13.12.): Ein Soldat, der einen Offizier besiegt, wird zum Helden, fast so gut wie ein Offizier. Werte Vorschlag. */
    held:         { art: 'nah',  lp: 9,  v: 1, p: 3, schaden: 3, ini: 4, offizier: false,
      special: { key: 'heldenmut', name: 'Heldenmut', text: 'Schaden +2 für diese Runde', wann: 'vorher', schaden: 2 } }
  };
  /* Züge in der ganzen Partie (Duke Jera 13.12.: Soldat 1 Feld, Drache 3 und bei Wald im Weg 2, Rest nach diesem Rahmen).
     Immer gerade oder schräg in einer Linie. boden: nicht durch Figuren, Wald und Berg beenden den Zug (außer „frei“). flug: über alles. */
  var ZUG = {
    soldat:       { weite: 1, art: 'boden', frei: ['wald', 'berg'], text: '1 Feld' },
    erdelementar: { weite: 2, art: 'boden', frei: ['berg'], text: 'bis 2 Felder, Berg hält ihn nicht auf' },
    bestie:       { weite: 3, art: 'boden', frei: ['wald'], text: 'bis 3 Felder, Wald hält sie nicht auf' },
    drache:       { weite: 3, art: 'flug', waldWeite: 2, text: 'fliegt bis 3 Felder, mit Wald auf dem Weg nur 2' },
    zauberer:     { weite: 2, art: 'flug', machtSprung: true, text: 'schwebt bis 2 Felder, vom Machtfeld auf jedes Machtfeld' },
    held:         { weite: 1, art: 'boden', frei: ['wald', 'berg'], text: '1 Feld (wie der Soldat)' }   /* Gerhard Schröder 13.12.: Zug wie bisher */
  };
  /* Aufstellung ganze Partie: [Zeile, Spalte, Figur]. Licht links (Spalte 0 hinten, 1 Soldaten), Finsternis gespiegelt rechts. */
  var HINTEN = ['erdelementar', 'drache', 'bestie', 'zauberer', 'bestie', 'drache', 'erdelementar'];
  function aufstellung(seite) {
    var hinten = seite === 'licht' ? 0 : 6, vorne = seite === 'licht' ? 1 : 5, l = [];
    for (var r = 0; r < 7; r++) { l.push([r, hinten, HINTEN[r]]); l.push([r, vorne, 'soldat']); }
    return l;
  }
  /* Kampfmodell M3 (Duke Jera 2026-12-13): Der Spieler des Ziels würfelt seinen Pool (AR-Spiele + Intuition) dagegen, Vergleichende Probe wie GRW S. 50.
     Nettotreffer = Angriffstreffer − Verteidigungstreffer − V. Grundschaden aller Figuren 3 statt 6, damit der Spieler mehr entscheidet als die Figur. */
  var REGEL = { verteidigungWurf: true };
  var OFFIZIERE = ['erdelementar', 'drache', 'bestie'];
  var NAMEN = {
    licht:      { erdelementar: 'Granitwächter',    drache: 'Sonnendrache',  bestie: 'Einhorn',     zauberer: 'Lichtmagier',    soldat: 'Lichtgardist', held: 'Lichtheld' },
    finsternis: { erdelementar: 'Feuerdämon',        drache: 'Schattenwyrm',  bestie: 'Höllenhund', zauberer: 'Schattenmagier', soldat: 'Schattengardist', held: 'Schattenheld' }
  };
  var SEITEN = { licht: 'Licht', finsternis: 'Finsternis' };

  /* Gelände (Duke Jera 2026-12-06/13): Rand Wald, Ecken Berge, einige Felder Büsche und Bäume, 5 Machtfelder (Lage vorläufig).
     Geländeboni: nur Boni, keine Mali (Duke Jera 2026-12-13). Eigene Spielregel Magierschach. Zahlen sind Vorschlag. */
  var GELAENDE = {
    berg:  { name: 'Berg' },
    wald:  { name: 'Wald' },
    busch: { name: 'Büsche und Bäume' },
    offen: { name: 'Offenes Feld' },
    macht: { name: 'Machtfeld' }
  };
  var BONI = {
    berg:  { erdelementar: { p: 1 } },   /* 0.4.3: +2 war mit Grundschaden 3 zu stark (Probespiele 13.12.) */
    wald:  { bestie: { v: 1 } },
    busch: { bestie: { ini: 2 } },
    offen: { drache: { schaden: 2 } },
    macht: { zauberer: { v: 1 } }
  };
  var WERTNAME = { p: 'Panzerung', v: 'Verteidigung', ini: 'Ini', schaden: 'Schaden' };
  var BRETT = (function () {
    var g = [], deko = { '1,1': 'baum', '2,5': 'baum', '4,1': 'baum', '5,5': 'baum', '1,4': 'busch', '5,2': 'busch', '2,2': 'busch', '4,4': 'busch' };
    var macht = { '3,3': 1, '1,3': 1, '5,3': 1, '3,1': 1, '3,5': 1 };
    for (var r = 0; r < 7; r++) for (var c = 0; c < 7; c++) {
      var rand = r === 0 || r === 6 || c === 0 || c === 6, ecke = (r === 0 || r === 6) && (c === 0 || c === 6), k = r + ',' + c;
      g.push({ r: r, c: c, typ: ecke ? 'berg' : rand ? 'wald' : macht[k] ? 'macht' : deko[k] ? 'busch' : 'offen', deko: deko[k] || '' });
    }
    return g;
  })();
  /* Startfelder (Duke Jera 2026-12-13): Vor dem Auslosen des Kampffelds steht jede Figur auf ihrem eigenen Feld, Licht links, Finsternis rechts.
     Danach ziehen beide über das Brett ins Kampffeld. [Zeile, Spalte] ab 0 oben links. */
  var START = {
    licht:      { erdelementar: [2, 1], zauberer: [3, 1], drache: [4, 1], bestie: [5, 1], soldat: [1, 1], held: [1, 1] },
    finsternis: { erdelementar: [2, 5], zauberer: [3, 5], drache: [4, 5], bestie: [5, 5], soldat: [1, 5], held: [1, 5] }
  };
  function bonus(typ, fig) { return (BONI[typ] && BONI[typ][fig]) || {}; }
  function bonusText(typ, fig) {
    var b = bonus(typ, fig), t = Object.keys(b).map(function (k) { return WERTNAME[k] + ' +' + b[k]; });
    return t.join(', ');
  }
  var o = { ZUG: ZUG, aufstellung: aufstellung, REGEL: REGEL, START: START, FIGUREN: FIGUREN, OFFIZIERE: OFFIZIERE, NAMEN: NAMEN, SEITEN: SEITEN, GELAENDE: GELAENDE, BONI: BONI, BRETT: BRETT, bonus: bonus, bonusText: bonusText };
  if (typeof module !== 'undefined' && module.exports) module.exports = o; else root.MS_FIGUREN = o;
})(this);
