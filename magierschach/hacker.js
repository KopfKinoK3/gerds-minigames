/* Magierschach: Hacker-Kumpel anrufen (0.14.0, Duke Jera 25.12.2026, SKIZZE-HACKER-ANRUF.md). Rechenkern ohne Anzeige, Browser und Node.
   Liest den Code aus Matrix Noir: "PFAD Wort1 AR Wort2 PROGRAMME Wort3", z. B. "04 Spürnase 3 Leisetreter 42 Hexer".
   Format abgeschrieben aus matrix-run-handy/wireframe/vorlage.html (deckerLaden, deckerWorte). Eigene Spielregel, alle Zahlen sind Spielregel. */
(function (root) {
  var SPIELNUMMER = '01';   /* Magierschach 01, Jetball 02, Matrix-Biker 03, Matrix Noir 04 */
  var SPIELWUERFEL = 8;     /* so viele Würfel hält das Spiel dagegen */
  var HAMMER = 3, FLUESTERN = 2;
  /* Wort -> Werte. Reihenfolge wie WORT1 bis WORT3 in Matrix Noir. */
  var WORT1 = [['Dietrich', 5, 4, 3], ['Spürnase', 4, 5, 3], ['Dickschädel', 4, 3, 5]];   /* Logik, Intuition, Willenskraft */
  var WORT2 = [['Leisetreter', 6], ['Raufbold', 5], ['Bücherwurm', 4]];          /* Hacken */
  var WORT3 = [['Grünschnabel', 0], ['Tastenfuchs', 2], ['Glückskind', 0], ['Hexer', 2], ['Sonntagskind', 0], ['Legende', 2]];   /* gelernt: +2 Würfel. Glück je Paar 2, 3, 4 */
  /* Programme als eine Zahl, gemischte Basis. Neue nur hinten anhängen, dann bleiben alte Codes gültig. */
  var PROGZAHL = [['schmoeker', 2], ['toolbox', 3], ['tarnkappe', 3], ['ausnutzen', 3], ['krypta', 2], ['hammer', 2]];

  function glatt(x) { return String(x || '').normalize('NFC').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss'); }
  function finde(liste, x) { for (var i = 0; i < liste.length; i++) if (glatt(liste[i][0]) === x) return i; return -1; }

  /* Text -> Kumpel oder null */
  function lesen(text) {
    var t = glatt(text).split(/[^a-z0-9]+/).filter(Boolean); if (t.length !== 6) return null;
    var a = finde(WORT1, t[1]), b = finde(WORT2, t[3]), c = finde(WORT3, t[5]);
    var max = PROGZAHL.reduce(function (m, p) { return m * p[1]; }, 1);
    if (a < 0 || b < 0 || c < 0 || !/^(\d\d)+$/.test(t[0]) || !/^[234]$/.test(t[2]) || !/^\d+$/.test(t[4]) || +t[4] >= max) return null;
    var n = +t[4], progs = {}; PROGZAHL.forEach(function (p) { progs[p[0]] = n % p[1]; n = Math.floor(n / p[1]); });
    return { pfad: t[0], wort1: WORT1[a][0], ar: +t[2], wort2: WORT2[b][0], progzahl: +t[4], wort3: WORT3[c][0],
      logik: WORT1[a][1], intuition: WORT1[a][2], wille: WORT1[a][3], glueck: 2 + Math.floor(c / 2), hacken: WORT2[b][1], gelernt: WORT3[c][1], progs: progs };
  }
  /* Kumpel -> Code, die eigene Spielnummer angehängt, falls sie fehlt */
  function code(h) {
    var pfad = h.pfad.match(/../g) || []; if (pfad.indexOf(SPIELNUMMER) < 0) pfad.push(SPIELNUMMER);
    return [pfad.join(''), h.wort1, h.ar, h.wort2, h.progzahl, h.wort3].join(' ');
  }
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
    if (h.progs.ausnutzen) l.push({ key: 'ausnutzen', name: 'Ausnutzen', mal: h.progs.ausnutzen, text: 'In diesem Kampf darfst Du ' + (h.progs.ausnutzen > 1 ? 'zweimal' : 'einmal') + ' einen eigenen Angriff neu würfeln' });
    if (h.progs.hammer) l.push({ key: 'hammer', name: 'Hammer', text: 'Die gegnerische Figur verliert ' + HAMMER + ' LP, mindestens 1 bleibt ihr' });
    if (!l.length) l.push({ key: 'fluestern', name: 'Flüstern', text: FLUESTERN + ' Würfel mehr auf Deinen nächsten Angriff in diesem Kampf' });
    return l;
  }
  function hammerLp(lp) { return Math.max(1, lp - HAMMER); }

  var o = { SPIELNUMMER: SPIELNUMMER, SPIELWUERFEL: SPIELWUERFEL, HAMMER: HAMMER, FLUESTERN: FLUESTERN, lesen: lesen, code: code, wuerfel: wuerfel, chance: chance, hack: hack, tricks: tricks, spieler: spieler, hammerLp: hammerLp };
  if (typeof module !== 'undefined' && module.exports) module.exports = o; else root.MS_HACKER = o;
})(this);
