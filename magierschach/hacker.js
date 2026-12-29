/* Magierschach: Hacker-Kumpel anrufen (0.14.0, Duke Jera 25.12.2026, SKIZZE-HACKER-ANRUF.md). Rechenkern ohne Anzeige, Browser und Node.
   Gelesen wird der Code nur vom gemeinsamen Modul hackercode.js (0.15.0), neue Form "0000-Wort-0000-Wort-0000" und alte Form
   "04 Spürnase 3 Leisetreter 42 Hexer". Eigene Spielregel, alle Zahlen sind Spielregel. */
(function (root) {
  var HC = typeof module !== 'undefined' && module.exports ? require('./hackercode.js') : root.HACKERCODE;
  var SPIELNUMMER = '01';   /* im Pfad alter Codes: Magierschach 01, Jetball 02, Matrix-Biker 03, Matrix Noir 04 */
  var EREIGNIS = 3;         /* erste Ziffer der Anhänge und der Nummer für Matrix Noir: 3 = Magierschach */
  var SPIELWUERFEL = 8;     /* so viele Würfel hält das Spiel dagegen */
  var HAMMER = 3, FLUESTERN = 2;
  /* Nummer aus dem Code -> Name und Werte */
  var WORT1 = [['Dietrich', 5, 4, 3], ['Spürnase', 4, 5, 3], ['Dickschädel', 4, 3, 5]];   /* a1: Logik, Intuition, Willenskraft */
  var WORT2 = [['Leisetreter', 6], ['Raufbold', 5], ['Bücherwurm', 4]];                   /* a2: Hacken */

  /* Eingabe in einheitlicher Schreibweise: Wörter wie in der Liste (ue wird ü), neue Codes mit Bindestrich, alte mit Leerzeichen */
  function glatt(x) { return x.normalize('NFC').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss'); }
  var SCHREIBUNG = {};
  HC.WOERTER.concat(WORT1.map(function (w) { return w[0]; }), WORT2.map(function (w) { return w[0]; }), ['Grünschnabel', 'Tastenfuchs', 'Glückskind', 'Hexer', 'Sonntagskind', 'Legende'])
    .forEach(function (w) { SCHREIBUNG[glatt(w)] = w; });
  function teile(text) { return glatt(String(text || '')).split(/[^a-z0-9]+/).filter(Boolean).map(function (w) { return SCHREIBUNG[w] || w; }); }

  /* Text -> Kumpel oder null */
  function lesen(text) {
    var c = HC.lesen(text); if (!c) return null;
    return { alt: c.alt, text: teile(text).join(c.alt ? ' ' : '-'), wort1: WORT1[c.a1][0], wort2: WORT2[c.a2][0], ar: c.ar,
      logik: WORT1[c.a1][1], intuition: WORT1[c.a1][2], wille: WORT1[c.a1][3], glueck: c.glueck, hacken: WORT2[c.a2][1], gelernt: c.gelernt ? 2 : 0,
      gespielt: !!c.spiele.magierschach, progs: c.progs };
  }
  /* Code nach einem beendeten Kampf: neue Form bekommt den Anhang 3x, vorhandene Anhänge bleiben, alte Form bekommt 01 in den Pfad */
  function code(h) {
    var t = h.text.split(h.alt ? ' ' : '-');
    if (h.alt) { if (t[0].match(/../g).indexOf(SPIELNUMMER) < 0) t[0] += SPIELNUMMER; return t.join(' '); }
    var a = HC.anhang(t.slice(0, 5).join('-'), EREIGNIS); if (t.indexOf(a, 5) < 0) t.push(a);
    return t.join('-');
  }
  /* Derselbe Hacker, egal ob mit oder ohne Anhänge */
  function gleich(x, y) {
    function kern(c) { var h = lesen(c); if (!h) return ''; var t = h.text.toLowerCase().split(h.alt ? ' ' : '-'); return h.alt ? t.slice(1).join(' ') : t.slice(0, 5).join('-'); }
    return kern(x) === kern(y);
  }
  /* Nummer für Matrix Noir zur mitgegebenen Zufallszahl */
  function nummer(nr) { return HC.anhang(nr, EREIGNIS); }
  function wuerfel(h) { return h.hacken + h.logik + h.gelernt + 2 * h.progs.tarnkappe; }

  /* Genaue Chance, mit n Würfeln mehr Treffer zu haben als m Würfel (Treffer bei 5 und 6) */
  function chance(n, m) {
    function vert(k) { var p = [1]; for (var i = 0; i < k; i++) { var q = []; for (var j = 0; j <= p.length; j++) q[j] = (p[j] || 0) * 2 / 3 + (j ? p[j - 1] / 3 : 0); p = q; } return p; }
    var a = vert(n), b = vert(m == null ? SPIELWUERFEL : m), summe = 0, unter = 0;
    for (var i = 0; i < a.length; i++) { summe += a[i] * unter; unter += b[i] || 0; }
    return summe;
  }
  function werfen(n, rng) { var w = []; for (var i = 0; i < n; i++) w.push(Math.floor(rng() * 6) + 1); return w; }
  function treffer(w) { return w.filter(function (x) { return x >= 5; }).length; }
  function hack(h, rng) {
    var ich = werfen(wuerfel(h), rng), spiel = werfen(SPIELWUERFEL, rng), t = treffer(ich), g = treffer(spiel);
    return { ich: ich, spiel: spiel, treffer: t, gegen: g, ok: t > g };
  }
  /* Derselbe Code als Spieler am Brett, Alternative zum Roster (Duke Jera 25.12.): Pool = AR-Spiele + Intuition, Limit wie sonst, Fortuna = Glück.
     Reaktion und Geschicklichkeit stehen nicht im Code, darum 4 wie bei einem NSC (zählen nur bei gleicher Initiative). */
  function spieler(h, R) {
    return { name: h.wort1, nsc: false, hacker: true, pool: h.ar + h.intuition, limit: R.limitGeistig(h.logik, h.intuition, h.wille), rea: 4, int: h.intuition, ges: 4,
      edgeWert: h.glueck, edgeAkt: h.glueck, fertigkeit: 'AR-Spiele', fertStufe: h.ar, spez: false, spezRoster: false, hausregel: false, wunden: 0, hobby: [],
      notiz: 'Werte aus dem Hacker-Code' };
  }

  /* Welche Tricks kann er? Ohne Ausnutzen und Hammer bleibt nur das Flüstern. */
  function tricks(h) {
    var l = [];
    if (h.progs.ausnutzen) l.push({ key: 'ausnutzen', name: 'Ausnutzen', mal: h.progs.ausnutzen, text: 'In diesem Kampf darfst Du ' + ['', 'einmal', 'zweimal', 'dreimal'][h.progs.ausnutzen] + ' einen eigenen Angriff neu würfeln' });
    if (h.progs.hammer) l.push({ key: 'hammer', name: 'Hammer', text: 'Die gegnerische Figur verliert ' + HAMMER + ' LP, mindestens 1 bleibt ihr' });
    if (!l.length) l.push({ key: 'fluestern', name: 'Flüstern', text: FLUESTERN + ' Würfel mehr auf Deinen nächsten Angriff in diesem Kampf' });
    return l;
  }
  function hammerLp(lp) { return Math.max(1, lp - HAMMER); }

  var o = { SPIELNUMMER: SPIELNUMMER, SPIELWUERFEL: SPIELWUERFEL, HAMMER: HAMMER, FLUESTERN: FLUESTERN, lesen: lesen, code: code, gleich: gleich, nummer: nummer, wuerfel: wuerfel, chance: chance, hack: hack, tricks: tricks, spieler: spieler, hammerLp: hammerLp };
  if (typeof module !== 'undefined' && module.exports) module.exports = o; else root.MS_HACKER = o;
})(this);
