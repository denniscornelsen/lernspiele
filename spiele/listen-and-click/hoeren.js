/*
 * Listen & Click: Englisch hören und das Richtige anklicken (Spiel und Arbeitsblatt).
 * Farben und Wörter aus inhalte/englisch/klasse-N/woerter.json, Stufen in listen-and-click.json.
 */
(function () {
  "use strict";
  const K = window.Knobelkiste;
  const EINER = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve",
    "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
  const ZEHNER = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

  function zahlWort(n) {
    if (n === 100) return "one hundred";
    if (n < 20) return EINER[n];
    return ZEHNER[Math.floor(n / 10)] + (n % 10 ? "-" + EINER[n % 10] : "");
  }
  function zz(r, von, bis) { return von + Math.floor(r() * (bis - von + 1)); }

  function uhrText(h, m) { return h + ":" + (m < 10 ? "0" : "") + m; }
  function uhrWort(h, m) {
    if (m === 0) return "It's " + EINER[h] + " o'clock.";
    if (m === 30) return "It's half past " + EINER[h] + ".";
    if (m === 15) return "It's quarter past " + EINER[h] + ".";
    return "It's quarter to " + EINER[h % 12 + 1] + ".";
  }

  const ARTEN = {
    farbe: function (d, r) {
      const f = K.mischen(d.woerter.farben, r).slice(0, 6);
      return { typ: "hoeren", sagen: f[0][0], optionen: K.mischen(f, r).map(function (x) { return x[0]; }), loesung: f[0][0],
        farben: f.reduce(function (o, x) { o[x[0]] = x[2]; return o; }, {}), deutsch: f[0][1] };
    },
    // Zahlenbereich je Stufe (von, bis), sonst 11 bis 99 wie in Klasse 4
    zahl: function (d, r, stufe) {
      const n = zz(r, stufe.von || 11, stufe.bis || 99);
      const verwechsel = [Number(String(n).split("").reverse().join("")) || n + 1, n < 20 ? (n - 10) * 10 : n % 10 === 0 && n < 100 ? n / 10 + 10 : n + 10, n - 1];
      const optionen = [n];
      verwechsel.concat([n + 2, n - 2]).forEach(function (x) { if (x > 0 && x <= 100 && optionen.indexOf(x) < 0 && optionen.length < 4) optionen.push(x); });
      return { typ: "hoeren", sagen: zahlWort(n), optionen: K.mischen(optionen.map(String), r), loesung: String(n) };
    },
    wort: function (d, r) {
      const themen = Object.keys(d.woerter.themen);
      const t = d.woerter.themen[themen[zz(r, 0, themen.length - 1)]].woerter;
      const w = K.mischen(t, r).slice(0, 4);
      return { typ: "hoeren", sagen: w[0][0], optionen: K.mischen(w.map(function (x) { return x[1]; }), r), loesung: w[0][1] };
    },
    // Minuten je Stufe, z. B. Klasse 3 nur o'clock und half past: "minuten": [0, 30]
    uhr: function (d, r, stufe) {
      const minuten = stufe.minuten || [0, 15, 30, 45];
      const h = zz(r, 1, 11), m = minuten[zz(r, 0, minuten.length - 1)];
      const optionen = [uhrText(h, m)];
      [[h, (m + 30) % 60], [h + 1, m], [h, (m + 15) % 60], [h - 1 || 12, m]].forEach(function (x) {
        const t = uhrText(x[0], x[1]);
        if (optionen.indexOf(t) < 0 && optionen.length < 4) optionen.push(t);
      });
      return { typ: "hoeren", sagen: uhrWort(h, m), optionen: K.mischen(optionen, r), loesung: uhrText(h, m) };
    }
  };

  function aufgaben(stufe, d, anzahl, zufall) {
    const r = zufall || Math.random;
    const liste = [], schon = {};
    for (let i = 0; i < anzahl; i++) {
      let a, n = 0;
      do { a = ARTEN[stufe.art](d, r, stufe); } while (schon[a.sagen] && n++ < 15);
      schon[a.sagen] = true;
      liste.push(a);
    }
    return liste;
  }

  window.Hoeren = { aufgaben: aufgaben, zahlWort: zahlWort };
})();
