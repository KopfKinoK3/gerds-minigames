/* Magierschach: ganze Partie (Ausbaustufe 2, Duke Jera 2026-12-13). Rechenkern ohne Anzeige, läuft im Browser und in Node.
   Eigene Spielregel Magierschach: je Seite 7 Soldaten, 6 Offiziere, 1 Zauberer. Licht beginnt, ein Zug je Runde.
   Züge nach MF.ZUG (gerade oder schräg in einer Linie). Wer auf ein gegnerisches Feld zieht, löst dort einen Kampf aus.
   Der Verlierer verlässt das Brett, der Sieger behält seinen Schaden. Machtfeld heilt 2 LP zu Beginn des eigenen Zugs.
   Gewonnen hat, wer den gegnerischen Zauberer besiegt. */
(function (root) {
  var MF = (typeof module !== 'undefined' && module.exports) ? require('./figuren.js') : root.MS_FIGUREN;
  var RICHTUNGEN = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1]];
  var HEILUNG = 2;

  function typAn(r, c) { return MF.BRETT[r * 7 + c].typ; }
  function imBrett(r, c) { return r >= 0 && r < 7 && c >= 0 && c < 7; }
  function anderer(seite) { return seite === 'licht' ? 'finsternis' : 'licht'; }

  function neuesSpiel() {
    var figuren = [];
    ['licht', 'finsternis'].forEach(function (seite) {
      MF.aufstellung(seite).forEach(function (a, i) {
        var f = MF.FIGUREN[a[2]];
        figuren.push({ id: seite.charAt(0) + i, seite: seite, fig: a[2], r: a[0], c: a[1], lp: f.lp, lpMax: f.lp, aus: false });
      });
    });
    return { v: 1, figuren: figuren, amZug: 'licht', zug: 1, phase: 'zug', auswahl: null, kampf: null, sieger: null };
  }
  function figur(sp, id) { return sp.figuren.filter(function (f) { return f.id === id; })[0] || null; }
  function figurAn(sp, r, c) { return sp.figuren.filter(function (f) { return !f.aus && f.r === r && f.c === c; })[0] || null; }

  /* Erlaubte Zielfelder einer Figur: [{ r, c, angriff, sprung }] */
  function zielFelder(sp, id) {
    var f = figur(sp, id); if (!f || f.aus) return [];
    var z = MF.ZUG[f.fig], aus = [], gesehen = {};
    function dazu(r, c, angriff, sprung) { var k = r + ',' + c; if (gesehen[k]) return; gesehen[k] = 1; aus.push({ r: r, c: c, angriff: !!angriff, sprung: !!sprung }); }
    RICHTUNGEN.forEach(function (d) {
      var waldAufDemWeg = false;
      for (var s = 1; s <= z.weite; s++) {
        var r = f.r + d[0] * s, c = f.c + d[1] * s;
        if (!imBrett(r, c)) break;
        var typ = typAn(r, c);
        if (typ === 'wald') waldAufDemWeg = true;
        if (z.waldWeite && waldAufDemWeg && s > z.waldWeite) break;   /* Drache: Wald auf dem Weg, dann nur 2 */
        var da = figurAn(sp, r, c);
        if (da) {
          if (da.seite !== f.seite) dazu(r, c, true);
          if (z.art === 'boden') break;   /* am Boden nicht durch Figuren hindurch */
          continue;                        /* Flieger: drüber weg, aber nicht auf eigene Figuren */
        }
        dazu(r, c, false);
        if (z.art === 'boden' && (typ === 'wald' || typ === 'berg') && (z.frei || []).indexOf(typ) < 0) break;   /* Gelände beendet den Zug */
      }
    });
    if (z.machtSprung && typAn(f.r, f.c) === 'macht') {   /* Zauberer: vom Machtfeld auf jedes andere Machtfeld */
      MF.BRETT.forEach(function (b) {
        if (b.typ !== 'macht' || (b.r === f.r && b.c === f.c)) return;
        var da = figurAn(sp, b.r, b.c);
        if (!da) dazu(b.r, b.c, false, true); else if (da.seite !== f.seite) dazu(b.r, b.c, true, true);
      });
    }
    return aus;
  }

  /* Zug ausführen. Ergebnis: { art: 'zug', geheilt } oder { art: 'kampf', angreifer, verteidiger, r, c } oder { art: 'ungueltig' } */
  function ziehen(sp, id, r, c) {
    var f = figur(sp, id);
    if (!f || f.aus || f.seite !== sp.amZug || sp.phase !== 'zug') return { art: 'ungueltig' };
    var ziel = zielFelder(sp, id).filter(function (z) { return z.r === r && z.c === c; })[0];
    if (!ziel) return { art: 'ungueltig' };
    var von = { r: f.r, c: f.c };
    if (ziel.angriff) {
      var v = figurAn(sp, r, c);
      sp.phase = 'kampf'; sp.auswahl = null;
      sp.kampf = { angreifer: f.id, verteidiger: v.id, r: r, c: c, von: von };
      return { art: 'kampf', angreifer: f.id, verteidiger: v.id, r: r, c: c, von: von };
    }
    f.r = r; f.c = c; sp.auswahl = null;
    return { art: 'zug', von: von, sprung: ziel.sprung, geheilt: weiter(sp) };
  }

  /* Nach einem Kampf: Ergebnis aufs Brett. sieger = Figur-ID, lp = { id: lp } */
  function kampfErgebnis(sp, siegerId, lp) {
    var K = sp.kampf, a = figur(sp, K.angreifer), v = figur(sp, K.verteidiger);
    Object.keys(lp).forEach(function (id) { var x = figur(sp, id); if (x) x.lp = Math.max(0, lp[id]); });
    var verlierer = siegerId === a.id ? v : a, sieger = siegerId === a.id ? a : v;
    verlierer.aus = true;
    if (sieger === a) { a.r = K.r; a.c = K.c; }
    sp.kampf = null;
    if (verlierer.fig === 'zauberer') { sp.sieger = sieger.seite; sp.phase = 'ende'; return { ende: true, sieger: sieger.seite, verlierer: verlierer.id, geheilt: [] }; }
    /* Beförderung (Duke Jera 13.12.): Soldat besiegt einen Offizier -> Held, die zusätzlichen LP kommen obendrauf, Schaden bleibt */
    var befoerdert = false;
    if (sieger.fig === 'soldat' && MF.FIGUREN[verlierer.fig] && MF.FIGUREN[verlierer.fig].offizier && MF.FIGUREN.held) {
      var plus = MF.FIGUREN.held.lp - sieger.lpMax;
      sieger.fig = 'held'; sieger.lpMax = MF.FIGUREN.held.lp; sieger.lp = Math.min(sieger.lpMax, sieger.lp + plus); befoerdert = true;
    }
    sp.phase = 'zug';
    return { ende: false, sieger: sieger.id, verlierer: verlierer.id, befoerdert: befoerdert, geheilt: weiter(sp) };
  }

  /* Unentschieden im Duell der Zauberer (Duke Jera 15.12.): beide bleiben stehen, die Partie endet ohne Sieger */
  function kampfRemis(sp, lp) {
    Object.keys(lp || {}).forEach(function (id) { var x = figur(sp, id); if (x) x.lp = Math.max(0, lp[id]); });
    sp.kampf = null; sp.sieger = null; sp.remis = true; sp.phase = 'ende';
    return { ende: true, remis: true, geheilt: [] };
  }

  /* Hacker-Kumpel erwischt (Duke Jera 25.12.): die anrufende Seite ist disqualifiziert, die Gegenseite gewinnt */
  function disqualifiziert(sp, seite) { sp.kampf = null; sp.auswahl = null; sp.phase = 'ende'; sp.sieger = anderer(seite); return { ende: true, sieger: sp.sieger }; }

  /* Seitenwechsel, dann heilen die Figuren der neuen Seite auf Machtfeldern */
  function weiter(sp) {
    sp.amZug = anderer(sp.amZug);
    if (sp.amZug === 'licht') sp.zug++;
    var geheilt = [];
    sp.figuren.forEach(function (f) {
      if (!f.aus && f.seite === sp.amZug && typAn(f.r, f.c) === 'macht' && f.lp < f.lpMax) {
        var vor = f.lp; f.lp = Math.min(f.lpMax, f.lp + HEILUNG); geheilt.push({ id: f.id, um: f.lp - vor });
      }
    });
    return geheilt;
  }
  /* Kein Zug möglich: Seite passt (sonst hinge die Partie) */
  function kannZiehen(sp) { return sp.figuren.some(function (f) { return !f.aus && f.seite === sp.amZug && zielFelder(sp, f.id).length; }); }
  function passen(sp) { if (sp.phase !== 'zug' || kannZiehen(sp)) return null; sp.auswahl = null; return weiter(sp); }
  function zahl(sp, seite) { return sp.figuren.filter(function (f) { return !f.aus && f.seite === seite; }).length; }

  var o = { neuesSpiel: neuesSpiel, figur: figur, figurAn: figurAn, zielFelder: zielFelder, ziehen: ziehen, kampfErgebnis: kampfErgebnis, kampfRemis: kampfRemis, disqualifiziert: disqualifiziert, kannZiehen: kannZiehen, passen: passen, typAn: typAn, zahl: zahl, anderer: anderer, HEILUNG: HEILUNG };
  if (typeof module !== 'undefined' && module.exports) module.exports = o; else root.MS_PARTIE = o;
})(this);
