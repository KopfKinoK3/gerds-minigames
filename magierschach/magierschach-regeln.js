/* Magierschach: Rechenkern (ohne Anzeige). Läuft im Browser und in Node (sim.js).
   GRW-Teile: W6, 5 und 6 sind Treffer (S. 47), Patzer = mehr als die Hälfte Einsen (S. 47), Kritischer Patzer = Patzer ohne Treffer (S. 48),
   Geistiges Limit (LOG x 2 + INT + WIL) / 3 aufgerundet (S. 49), Edge „Die Grenzen sprengen“: Edge-Würfel dazu, 6er explodieren, kein Limit (S. 58),
   Verletzungsmodifikator -1 je 3 Kästchen (S. 172).
   Eigene Spielregel Magierschach (Duke Jera 2026-12-06, SKIZZE v7 Abschnitt 6c): Verteidigung, Panzerung, Schaden, LP, Reihenfolge, 3 Runden,
   Stechrunde, Specials, Patzerfolgen. Ersatzpool Intuition - 1 ohne AR-Spiele: Hausregel.
   Zustand besteht nur aus einfachen Objekten (JSON), damit „Zurück“ per Kopie geht. */
(function (root) {
  var MF = (typeof module !== 'undefined' && module.exports) ? require('./figuren.js') : root.MS_FIGUREN;
  var FIG = MF.FIGUREN;

  function w6(rng) { return Math.floor(rng() * 6) + 1; }

  /* Eigene Begriffe Magierschach (Duke Jera über Godric, 14.12.): sichtbare Namen, die internen Roster-Schlüssel bleiben.
     Das Spiel nutzt davon: int, log, wil (Limit, Pool), rea, int, ges (Reihenfolge), edg (Fortuna-Würfel). Ungenutzt: kon, sta, cha, mag. */
  var ATTR_NAMEN = {
    kon: { kurz: 'LEB', name: 'Lebenskraft' },
    ges: { kurz: 'FIN', name: 'Fingerfertigkeit' },
    rea: { kurz: 'GEI', name: 'Geistesgegenwart' },
    sta: { kurz: 'KRA', name: 'Kraft' },
    wil: { kurz: 'STA', name: 'Standhaftigkeit' },
    log: { kurz: 'GEL', name: 'Gelehrsamkeit' },
    int: { kurz: 'SEH', name: 'Sehergabe' },
    cha: { kurz: 'AUS', name: 'Ausstrahlung' },
    edg: { kurz: 'FOR', name: 'Fortuna' },
    mag: { kurz: 'ARK', name: 'Arkana' }
  };
  /* Wurfergebnisse: nur der Name ist neu, die Schwelle bleibt (mehr als die Hälfte Einsen). */
  var ERGEBNIS_NAMEN = { patzer: 'Fehlschlag', kritpatzer: 'Katastrophe' };
  function ak(k) { return ATTR_NAMEN[k].kurz; }
  function limitGeistig(log, int, wil) { return Math.ceil((log * 2 + int + wil) / 3); }

  /* Ein Wurf. pool = Würfel, limit = Geistiges Limit, edgeWert = Edge-Attribut (nur wenn Grenzen sprengen, sonst 0). */
  function wurf(pool, limit, edgeWert, rng) {
    pool = Math.max(0, pool | 0); edgeWert = Math.max(0, edgeWert | 0);
    var basis = [], extra = [], i;
    for (i = 0; i < pool; i++) basis.push(w6(rng));
    var edgeW = [];
    for (i = 0; i < edgeWert; i++) edgeW.push(w6(rng));
    if (edgeWert > 0) {   /* Grenzen sprengen: alle 6er explodieren, auch die Nachwürfe */
      var offen = basis.concat(edgeW).filter(function (x) { return x === 6; }).length;
      while (offen > 0) { var x = w6(rng); extra.push(x); offen += (x === 6 ? 1 : 0) - 1; }
    }
    var alle = basis.concat(edgeW, extra);
    var roh = alle.filter(function (x) { return x >= 5; }).length;
    var einsen = alle.filter(function (x) { return x === 1; }).length;
    var anzahl = alle.length;
    var treffer = edgeWert > 0 ? roh : Math.min(roh, limit);
    var patzer = anzahl > 0 && einsen * 2 > anzahl;
    return { basis: basis, edge: edgeW, extra: extra, roh: roh, treffer: treffer, gekappt: roh - treffer,
      einsen: einsen, anzahl: anzahl, patzer: patzer, kritisch: patzer && roh === 0, limit: limit, edgeGenutzt: edgeWert > 0 };
  }

  /* Kämpfer anlegen. spieler: { name, pool, limit, rea, int, ges, edgeWert, nsc } */
  function kaempfer(seite, figKey, spieler, lp) {   /* lp: aktueller Stand (ganze Partie, Schaden bleibt) */
    var f = FIG[figKey];
    return { seite: seite, fig: figKey, name: MF.NAMEN[seite][figKey], lp: lp != null ? lp : f.lp, lpMax: f.lp, specialGenutzt: false, spieler: spieler };
  }
  /* feld: { r, c, typ } aus MF.BRETT. Ohne Feld gibt es keine Geländeboni. */
  function neuerKampf(a, b, feld) { return { a: a, b: b, feld: feld || null, runde: 0, stech: false, sieger: null, ende: null, runden: [] }; }
  /* Wert einer Figur inklusive Geländebonus des Kampffelds (Geländeboni: eigene Spielregel, nur Boni). */
  function wert(k, x, key) { return FIG[x.fig][key] + ((k.feld ? MF.bonus(k.feld.typ, x.fig)[key] : 0) || 0); }
  function anderer(s) { return s === 'a' ? 'b' : 'a'; }

  /* Wer schlägt zuerst zu? ansagen: { a: { special, edge }, b: {...} } */
  function reihenfolge(k, ans, rng) {
    var A = k.a, B = k.b, fa = FIG[A.fig], fb = FIG[B.fig];
    if (fa.art !== fb.art) return { erster: fa.art === 'fern' ? 'a' : 'b', grund: 'Fernkampf vor Nahkampf' };
    /* Specials allgemein aus figuren.js: ini wirkt nur gegen Nahkämpfer (Sprung) */
    var ia = wert(k, A, 'ini') + (ans.a.special && fa.special.ini && fb.art === 'nah' ? fa.special.ini : 0);
    var ib = wert(k, B, 'ini') + (ans.b.special && fb.special.ini && fa.art === 'nah' ? fb.special.ini : 0);
    if (ia !== ib) return { erster: ia > ib ? 'a' : 'b', grund: 'Initiative ' + ia + ' gegen ' + ib };
    var schritte = ['rea', 'int', 'ges'].map(function (x) { return [x, ATTR_NAMEN[x].name]; });
    for (var i = 0; i < schritte.length; i++) {
      var x = A.spieler[schritte[i][0]] || 0, y = B.spieler[schritte[i][0]] || 0;
      if (x !== y) return { erster: x > y ? 'a' : 'b', grund: 'Gleiche Ini, höhere ' + schritte[i][1] + ' der Spieler (' + x + ' gegen ' + y + ')' };
    }
    return { erster: rng() < 0.5 ? 'a' : 'b', grund: 'Völliger Gleichstand, das Tool hat gelost' };
  }

  /* Ein Angriff, noch ohne Schaden anzuwenden (wegen Manaschild). */
  function angriff(k, von, ans, rng) {
    var at = k[von], zi = k[anderer(von)], fa = FIG[at.fig], fz = FIG[zi.fig];
    var aAns = ans[von], zAns = ans[anderer(von)];
    var w = wurf(at.spieler.pool + (aAns.bonus || 0), at.spieler.limit,   /* bonus: Flüstern des Hacker-Kumpels (0.14.0) */
      aAns.edge ? at.spieler.edgeWert : 0, rng);
    var e = { von: von, ziel: anderer(von), wurf: w, netto: 0, schaden: 0, selbst: 0, ergebnis: '', feueratem: false, steinschild: false, manaschildMoeglich: false, manaschild: false };
    if (w.patzer) {
      e.ergebnis = w.kritisch ? 'kritpatzer' : 'patzer';
      if (w.kritisch) e.selbst = 2;
      return e;
    }
    e.verteidigung = wert(k, zi, 'v'); e.vFigur = e.verteidigung;
    if ((k.regel || MF.REGEL || {}).verteidigungWurf) {   /* M3 (Duke Jera 2026-12-13): der Spieler des Ziels würfelt seinen Pool dagegen, Vergleichende Probe wie GRW S. 50. Ohne Edge, Patzer ohne Folge. */
      e.verteidigungWurf = wurf(zi.spieler.pool, zi.spieler.limit, 0, rng);
      e.verteidigung += e.verteidigungWurf.treffer;
    }
    e.netto = w.treffer - e.verteidigung;
    if (e.netto <= 0) { e.ergebnis = 'daneben'; e.netto = 0; return e; }
    var p = wert(k, zi, 'p');
    if (zAns.special && fz.special.p) { p += fz.special.p; e.steinschild = true; }
    e.grundschaden = wert(k, at, 'schaden');
    var sch = e.grundschaden + e.netto;
    if (aAns.special && fa.special.schaden) { sch += fa.special.schaden; e.specialSchaden = fa.special.schaden; }
    if (aAns.special && fa.special.panzerung != null) { p = Math.ceil(p * fa.special.panzerung); e.feueratem = true; }
    e.panzerung = p;
    e.schaden = Math.max(0, sch - p);
    e.ergebnis = 'treffer';
    if (fz.special.key === 'manaschild' && !zi.specialGenutzt && e.schaden > 0) e.manaschildMoeglich = true;
    return e;
  }

  function anwenden(k, e, manaschild) {
    var at = k[e.von], zi = k[e.ziel];
    if (manaschild && e.manaschildMoeglich) { e.manaschild = true; zi.specialGenutzt = true; e.schadenNegiert = e.schaden; e.schaden = 0; }
    zi.lp = Math.max(0, zi.lp - e.schaden);
    at.lp = Math.max(0, at.lp - e.selbst);
    if (zi.lp <= 0) { k.sieger = e.von; k.ende = 'ko'; }
    else if (at.lp <= 0) { k.sieger = e.ziel; k.ende = 'ko'; }
    return e;
  }

  /* Rundenanfang: Specials (vorher) verbrauchen und Edge prüfen. */
  function rundeStart(k, ans) {
    ['a', 'b'].forEach(function (s) {
      var x = k[s];
      if (ans[s].special && (x.specialGenutzt || FIG[x.fig].special.wann !== 'vorher')) ans[s].special = false;
      if (ans[s].special) x.specialGenutzt = true;
    });
  }

  /* Rundenende: Zähler, nach 3 Runden Prozentvergleich, sonst Stechrunde. */
  var STECH_MAX_MAGIER = 3;
  function vorbei(k) { return !!(k.sieger || k.remis); }
  function rundeEnde(k) {
    k.runde++;
    if (vorbei(k)) return;
    if (k.runde >= 3) {
      var x = k.a.lp * k.b.lpMax, y = k.b.lp * k.a.lpMax;
      if (x !== y) { k.sieger = x > y ? 'a' : 'b'; k.ende = 'prozent'; }
      /* Duke Jera 15.12.: Zauberer gegen Zauberer höchstens 3 Stechrunden, danach unentschieden (Demo und ganze Partie) */
      else if (k.a.fig === 'zauberer' && k.b.fig === 'zauberer' && k.runde >= 3 + STECH_MAX_MAGIER) { k.remis = true; k.stech = false; k.ende = 'remis'; }
      else k.stech = true;
    }
  }

  /* Ganze Runde ohne Anzeige (für sim.js). schild(k, e) entscheidet über Manaschild, Standard: immer. */
  function runde(k, ans, rng, schild) {
    ans = { a: Object.assign({}, ans.a), b: Object.assign({}, ans.b) };
    rundeStart(k, ans);
    var r = reihenfolge(k, ans, rng), liste = [r.erster, anderer(r.erster)], ev = [];
    for (var i = 0; i < 2 && !vorbei(k); i++) {
      var e = angriff(k, liste[i], ans, rng);
      anwenden(k, e, e.manaschildMoeglich ? (schild ? schild(k, e) : true) : false);
      ev.push(e);
    }
    rundeEnde(k);
    return { reihenfolge: r, angriffe: ev };
  }

  function mischen(arr, rng) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function auslosen(rng) { return { licht: mischen(MF.OFFIZIERE, rng), finsternis: mischen(MF.OFFIZIERE, rng) }; }

  /* Dritter Kampf nach zwei Offizierskämpfen. sieger1/2 = 'licht' | 'finsternis'. */
  function finale(los, sieger1, sieger2) {
    if (sieger1 === sieger2) {
      var verl = sieger1 === 'licht' ? 'finsternis' : 'licht';
      var f = {}; f[sieger1] = 'zauberer'; f[verl] = los[verl][2];
      return { licht: f.licht, finsternis: f.finsternis, grund: MF.SEITEN[sieger1] + ' hat beide Kämpfe gewonnen: Zauberer gegen den dritten Offizier' };
    }
    return { licht: 'zauberer', finsternis: 'zauberer', grund: 'Es steht 1:1: Zauberer gegen Zauberer' };
  }

  /* Spielerwerte aus einer Roster-Figur. opt: { spez, fertigkeit ('' = automatisch, '#ersatz' oder Fertigkeitsname), wunden } */
  var ATT = ['kon', 'ges', 'rea', 'sta', 'wil', 'log', 'int', 'cha'];
  function modSum(c, t) { return (c.mods || []).reduce(function (s, m) { return s + (m && m.target === t ? (parseInt(m.val, 10) || 0) : 0); }, 0); }
  function grund(n) { return String(n || '').split(' (')[0].trim(); }
  function hobbyListe(c) {
    return (c.skills || []).filter(function (s) { return s && +s.rating > 0 && (grund(s.name) === 'AR-Spiele' || /Hobby/i.test(s.name)); })
      .map(function (s) { return { name: s.name, rating: +s.rating, spez: s.spez || '', attr: s.attr }; });
  }
  function spielerAusRoster(c, opt) {
    opt = opt || {};
    var a = {}; ATT.forEach(function (k) { var v = (c.attr && +c.attr[k]) || 0; a[k] = v ? v + modSum(c, 'attr-' + k) : 0; });
    var hob = hobbyListe(c), ar = hob.filter(function (s) { return grund(s.name) === 'AR-Spiele'; })[0];
    var wahl = opt.fertigkeit || '', fert = null, notiz = [];
    if (wahl === '#ersatz') fert = null;
    else if (wahl) fert = hob.filter(function (s) { return s.name === wahl; })[0] || null;
    else fert = ar || null;
    var pool, hausregel = false;
    if (fert) { pool = fert.rating + a.int; notiz.push(fert.name + ' ' + fert.rating + ' + ' + ak('int') + ' ' + a.int); if (grund(fert.name) !== 'AR-Spiele') { hausregel = true; notiz.push('anderes Hobbywissen: SL-Entscheid'); } }
    else { pool = a.int - 1; hausregel = true; notiz.push('ohne AR-Spiele: ' + ak('int') + ' ' + a.int + ' - 1 (Hausregel)'); }
    var spezRoster = !!(fert && /magierschach/i.test(fert.spez || ''));
    var spez = opt.spez == null ? spezRoster : !!opt.spez;
    if (spez && fert) { pool += 2; notiz.push('Spezialisierung Magierschach +2'); }
    else if (spez && !fert) { notiz.push('Spezialisierung nur mit Fertigkeit, nicht gezählt'); spez = false; }
    var wund = Math.floor((+c.dmgP || 0) / 3) + Math.floor((+c.dmgS || 0) / 3);
    if (opt.wunden !== false && wund) { pool -= wund; notiz.push('Wunden -' + wund); }
    var limit = limitGeistig(a.log, a.int, a.wil) + modSum(c, 'limS');
    return { name: c.name || '?', nsc: false, pool: Math.max(0, pool), limit: limit, rea: a.rea, int: a.int, ges: a.ges,
      edgeWert: +c.edge || 0, edgeAkt: c.aktedge != null ? (+c.aktedge || 0) : (+c.edge || 0),
      fertigkeit: fert ? fert.name : '', fertStufe: fert ? fert.rating : 0, spez: spez, spezRoster: spezRoster, hausregel: hausregel, wunden: wund, notiz: notiz.join(', '), hobby: hob };
  }

  var o = { w6: w6, limitGeistig: limitGeistig, wurf: wurf, kaempfer: kaempfer, neuerKampf: neuerKampf, anderer: anderer, reihenfolge: reihenfolge,
    angriff: angriff, anwenden: anwenden, rundeStart: rundeStart, rundeEnde: rundeEnde, runde: runde, auslosen: auslosen, mischen: mischen,
    finale: finale, vorbei: vorbei, STECH_MAX_MAGIER: STECH_MAX_MAGIER, wert: wert, ATTR_NAMEN: ATTR_NAMEN, ERGEBNIS_NAMEN: ERGEBNIS_NAMEN, spielerAusRoster: spielerAusRoster, hobbyListe: hobbyListe };
  if (typeof module !== 'undefined' && module.exports) module.exports = o; else root.MS_REGELN = o;
})(this);
