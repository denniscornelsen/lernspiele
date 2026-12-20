/*
 * ABC-Bücherei: Aufgaben aus inhalte/deutsch/klasse-N/abc-buecherei.json bauen.
 * Wird vom Spiel und vom Arbeitsblatt genutzt (gleiche Blatt-Nr. → gleiche Aufgaben).
 * Stufen-Arten: "nachbarn" (Buchstaben davor/danach), "erster" und "zweiter" (Wörter nach dem Abc),
 * "grundform" (Nachschlagen in der Grundform), "gemischt" (alles).
 */
(function () {
  "use strict";
  const K = window.Knobelkiste;
  const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

  function zahl(zufall, n) { return Math.floor((zufall || Math.random)() * n); }

  // Sortierschlüssel wie im Wörterbuch: ä wie a, ö wie o, ü wie u, ß wie ss
  function schluessel(w) {
    return w.toLowerCase().replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u").replace(/ß/g, "ss");
  }
  function sortiert(liste) {
    return liste.slice().sort(function (a, b) { return schluessel(a) < schluessel(b) ? -1 : schluessel(a) > schluessel(b) ? 1 : 0; });
  }

  function nachbarn(stufe, d, zufall) {
    const i = 1 + zahl(zufall, ABC.length - 2);
    const nach = zahl(zufall, 2) === 0;
    const b = ABC[i];
    const richtig = nach ? ABC[i + 1] : ABC[i - 1];
    const andere = nach ? ABC[i - 1] : ABC[i + 1];
    const weit = nach ? ABC[Math.min(ABC.length - 1, i + 2)] : ABC[Math.max(0, i - 2)];
    const optionen = [richtig, andere, weit === richtig || weit === andere ? ABC[(i + 5) % 26] : weit];
    return {
      frage: "Welcher Buchstabe kommt im Abc **" + (nach ? "nach" : "vor") + "** " + b + "?",
      optionen: ABC.split("").filter(function (x) { return optionen.indexOf(x) >= 0; }),
      festeReihenfolge: true,
      loesung: richtig,
      erklaerung: "Richtig ist " + richtig + ": … " + ABC.slice(Math.max(0, i - 2), i + 3).split("").join(" ") + " …",
      buchstabe: b, nach: nach
    };
  }

  // Drei Wörter mit verschiedenem ersten Buchstaben
  function erster(stufe, d, zufall) {
    const gewaehlt = [];
    K.mischen(d.woerter, zufall).forEach(function (w) {
      if (gewaehlt.length < 3 && !gewaehlt.some(function (g) { return schluessel(g)[0] === schluessel(w)[0]; })) gewaehlt.push(w);
    });
    const loesung = sortiert(gewaehlt)[0];
    return {
      frage: "Welches Wort steht im Wörterbuch **zuerst**?",
      optionen: gewaehlt, loesung: loesung,
      erklaerung: "Richtig ist „" + loesung + "“. Nach dem Abc: " + sortiert(gewaehlt).join(", ") + "."
    };
  }

  // Drei Wörter mit gleichem ersten, aber verschiedenem zweiten Buchstaben
  function zweiter(stufe, d, zufall) {
    const gruppen = {};
    d.woerter.forEach(function (w) { (gruppen[schluessel(w)[0]] = gruppen[schluessel(w)[0]] || []).push(w); });
    const passend = Object.keys(gruppen).filter(function (k) {
      const zweite = {};
      gruppen[k].forEach(function (w) { zweite[schluessel(w)[1]] = true; });
      return Object.keys(zweite).length >= 3;
    });
    const gruppe = gruppen[passend[zahl(zufall, passend.length)]];
    const gewaehlt = [];
    K.mischen(gruppe, zufall).forEach(function (w) {
      if (gewaehlt.length < 3 && !gewaehlt.some(function (g) { return schluessel(g)[1] === schluessel(w)[1]; })) gewaehlt.push(w);
    });
    const loesung = sortiert(gewaehlt)[0];
    return {
      frage: "Alle fangen gleich an. Welches Wort steht im Wörterbuch **zuerst**?",
      optionen: gewaehlt, loesung: loesung,
      erklaerung: "Richtig ist „" + loesung + "“. Schau auf den zweiten Buchstaben: " + sortiert(gewaehlt).join(", ") + "."
    };
  }

  function grundform(stufe, d, zufall) {
    const g = d.grundformen[zahl(zufall, d.grundformen.length)];
    return {
      frage: "Du suchst **" + g.wort + "** im Wörterbuch. Unter welchem Wort schlägst du nach?",
      blattFrage: g.wort + " → ☐",
      optionen: [g.grundform].concat(g.falsch), loesung: g.grundform,
      erklaerung: "Richtig ist „" + g.grundform + "“. Im Wörterbuch steht die Grundform."
    };
  }

  const ARTEN = { nachbarn: nachbarn, erster: erster, zweiter: zweiter, grundform: grundform };

  // Stufen ohne gleiche Aufgabe doppelt; "gemischt" nimmt reihum aus allen Arten
  function aufgaben(stufe, d, anzahl, zufall) {
    // "gemischt": alle Arten oder nur die bei stufe.arten genannten (Klasse 2 ohne Grundform)
    const arten = stufe.art === "gemischt" ? (stufe.arten || Object.keys(ARTEN)) : [stufe.art];
    const liste = [], gesehen = {};
    for (let versuch = 0; liste.length < anzahl && versuch < anzahl * 30; versuch++) {
      const art = arten[liste.length % arten.length];
      const a = ARTEN[art](stufe, d, zufall);
      a.art = art;
      const id = a.frage + "|" + a.optionen.join(",");
      if (gesehen[id]) continue;
      gesehen[id] = true;
      liste.push(a);
    }
    return stufe.art === "gemischt" ? K.mischen(liste, zufall) : liste;
  }

  window.Abc = { aufgaben: aufgaben, sortiert: sortiert, schluessel: schluessel, ABC: ABC, zahl: zahl };
})();
