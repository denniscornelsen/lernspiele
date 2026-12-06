/*
 * Daten-Zoo: Diagramme, Strichlisten, Wahrscheinlichkeit, Kombinieren (Spiel und Arbeitsblatt).
 * Tiere, Farben und Kombinieraufgaben stehen in inhalte/mathe/klasse-N/daten-zoo.json.
 */
(function () {
  "use strict";
  const K = window.Knobelkiste;
  function zz(r, von, bis) { return von + Math.floor(r() * (bis - von + 1)); }

  function diagrammSvg(namen, werte) {
    const max = 60, h = 200, breite = 70 * namen.length + 60;
    let svg = '<svg viewBox="0 0 ' + breite + ' 260" width="' + breite + '" role="img" aria-label="Säulendiagramm Lieblingstiere">';
    for (let v = 0; v <= max; v += 5) {
      const y = 220 - v / max * h;
      svg += '<line x1="45" y1="' + y + '" x2="' + (breite - 5) + '" y2="' + y + '" stroke="' + (v % 10 ? "#e0e0e0" : "#b0bec5") + '" stroke-width="1"/>';
      if (v % 10 === 0) svg += '<text x="38" y="' + (y + 5) + '" text-anchor="end" font-size="14" fill="#263238">' + v + "</text>";
    }
    namen.forEach(function (n, i) {
      const x = 60 + i * 70, hoehe = werte[i] / max * h;
      svg += '<rect x="' + x + '" y="' + (220 - hoehe) + '" width="44" height="' + hoehe + '" fill="#26a69a" stroke="#00695c" stroke-width="1.5"/>' +
        '<text x="' + (x + 22) + '" y="242" text-anchor="middle" font-size="13" fill="#263238">' + K.escape(n) + "</text>";
    });
    return svg + '<line x1="45" y1="220" x2="' + (breite - 5) + '" y2="220" stroke="#263238" stroke-width="2"/><line x1="45" y1="15" x2="45" y2="220" stroke="#263238" stroke-width="2"/></svg>';
  }

  function strichSvg(n) {
    const buendel = Math.floor(n / 5), rest = n % 5;
    const breite = buendel * 62 + rest * 12 + 20;
    let svg = '<svg viewBox="0 0 ' + breite + ' 70" width="' + breite + '" role="img" aria-label="Strichliste"><g stroke="#263238" stroke-width="3.5" stroke-linecap="round">';
    let x = 12;
    for (let b = 0; b < buendel; b++) {
      for (let i = 0; i < 4; i++) svg += '<line x1="' + (x + i * 11) + '" y1="12" x2="' + (x + i * 11) + '" y2="58"/>';
      svg += '<line x1="' + (x - 6) + '" y1="50" x2="' + (x + 39) + '" y2="20"/>';
      x += 62;
    }
    for (let i = 0; i < rest; i++) svg += '<line x1="' + (x + i * 12) + '" y1="12" x2="' + (x + i * 12) + '" y2="58"/>';
    return svg + "</g></svg>";
  }

  function saeckchenSvg(kugeln, farben) {
    let svg = '<svg viewBox="0 0 220 170" width="220" role="img" aria-label="Säckchen mit Kugeln">' +
      '<path d="M40 50 Q20 160 110 160 Q200 160 180 50 Z" fill="#d7ccc8" stroke="#5d4037" stroke-width="3"/><path d="M40 50 Q110 30 180 50" fill="none" stroke="#5d4037" stroke-width="3"/>';
    kugeln.forEach(function (f, i) {
      const x = 70 + (i % 4) * 27, y = 80 + Math.floor(i / 4) * 27;
      svg += '<circle cx="' + x + '" cy="' + y + '" r="11" fill="' + farben[f] + '" stroke="#263238" stroke-width="1.5"/>';
    });
    return svg + "</svg>";
  }

  const ARTEN = {
    diagramm: function (d, r, vorlage, fest) {
      let namen, werte;
      if (fest) { namen = fest.namen; werte = fest.werte; } else {
        namen = K.mischen(d.tiere, r).slice(0, 5);
        do { werte = namen.map(function () { return zz(r, 1, 12) * 5; }); } while (new Set(werte).size < 5);
      }
      const bild = diagrammSvg(namen, werte);
      const art = zz(r, 0, 3);
      const i = zz(r, 0, 4);
      let j = zz(r, 0, 4); if (j === i) j = (i + 1) % 5;
      if (art === 0) return { typ: "eingabe", bild: bild, frage: "Wie viele Kinder mögen die **" + namen[i] + "** am liebsten?", loesung: String(werte[i]) };
      if (art === 1) {
        const groesst = werte.indexOf(Math.max.apply(null, werte));
        return { typ: "auswahl", bild: bild, frage: "Welche Tiere sind am beliebtesten?", optionen: namen.slice(), loesung: namen[groesst] };
      }
      if (art === 2) {
        const hoch = werte[i] > werte[j] ? i : j, tief = hoch === i ? j : i;
        return { typ: "eingabe", bild: bild, frage: "Wie viele Kinder mehr mögen die **" + namen[hoch] + "** als die **" + namen[tief] + "**?", loesung: String(werte[hoch] - werte[tief]) };
      }
      return { typ: "eingabe", bild: bild, frage: "Wie viele Kinder wurden insgesamt gefragt?", loesung: String(werte.reduce(function (a, b) { return a + b; }, 0)) };
    },
    strichliste: function (d, r) {
      const n = zz(r, 6, 34);
      return { typ: "eingabe", bild: strichSvg(n), frage: "Welche Zahl zeigt die Strichliste?", loesung: String(n) };
    },
    wahrscheinlichkeit: function (d, r) {
      const farben = Object.keys(d.farben);
      const im = K.mischen(farben, r).slice(0, zz(r, 1, 3));
      const kugeln = [];
      im.forEach(function (f) { for (let k = zz(r, 1, 4); k > 0; k--) kugeln.push(f); });
      const bild = saeckchenSvg(K.mischen(kugeln, r), d.farben);
      if (im.length > 1 && r() < 0.3) {
        const anzahl = im.map(function (f) { return kugeln.filter(function (k) { return k === f; }).length; });
        const max = Math.max.apply(null, anzahl);
        if (anzahl.filter(function (a) { return a === max; }).length === 1) {
          return { typ: "auswahl", bild: bild, frage: "Welche Farbe ziehst du am wahrscheinlichsten?", optionen: im.slice(), loesung: im[anzahl.indexOf(max)],
            erklaerung: "Von der Farbe " + im[anzahl.indexOf(max)] + " liegen die meisten Kugeln im Säckchen." };
        }
      }
      const f = r() < 0.3 ? farben.filter(function (x) { return im.indexOf(x) < 0; })[0] || im[0] : im[zz(r, 0, im.length - 1)];
      const loesung = im.indexOf(f) < 0 ? "unmöglich" : im.length === 1 ? "sicher" : "möglich";
      return { typ: "auswahl", bild: bild, frage: "Du ziehst ohne hinzusehen eine Kugel. Eine **" + f + "e** Kugel ziehen ist …", optionen: ["sicher", "möglich", "unmöglich"],
        festeReihenfolge: true, loesung: loesung };
    },
    kombinieren: function (d, r, vorlage) {
      const v = vorlage || d.kombinieren[zz(r, 0, d.kombinieren.length - 1)];
      const werte = {};
      ["a", "b"].forEach(function (k) { if (v[k]) werte[k] = zz(r, v[k][0], v[k][1]); });
      return { typ: "eingabe", frage: v.text.replace(/\{([ab])\}/g, function (m, k) { return werte[k]; }), loesung: String(K.rechne(v.rechnung, werte)) };
    }
  };

  // einDiagramm: alle Fragen zu demselben Diagramm (fürs Arbeitsblatt)
  function aufgaben(stufe, d, anzahl, zufall, einDiagramm) {
    const r = zufall || Math.random;
    const vorlagen = K.mischen(d.kombinieren, r);
    let fest = null;
    if (einDiagramm && stufe.art === "diagramm") {
      const namen = K.mischen(d.tiere, r).slice(0, 5);
      let werte;
      do { werte = namen.map(function () { return zz(r, 1, 12) * 5; }); } while (new Set(werte).size < 5);
      fest = { namen: namen, werte: werte };
    }
    const liste = [], fragen = {};
    for (let i = 0; i < anzahl; i++) {
      let a, n = 0;
      do { a = ARTEN[stufe.art](d, r, vorlagen[i % vorlagen.length], fest); } while (fragen[a.frage + (fest ? "" : a.bild)] && n++ < 15);
      fragen[a.frage + (fest ? "" : a.bild)] = true;
      liste.push(a);
    }
    return liste;
  }

  window.Daten = { aufgaben: aufgaben };
})();
