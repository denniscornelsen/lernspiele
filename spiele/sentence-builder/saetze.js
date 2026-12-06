/*
 * Sentence Builder: englische Sätze aus Wörtern bauen (Spiel und Arbeitsblatt).
 * Sätze und Dialoge stehen in inhalte/englisch/klasse-N/sentence-builder.json.
 */
(function () {
  "use strict";
  const K = window.Knobelkiste;

  // "I like bananas." → ["I", "like", "bananas", "."]; erstes Wort klein (außer I und Namen)
  function teile(satz, namen) {
    const zeichen = satz.slice(-1);
    const woerter = satz.slice(0, -1).split(" ");
    const erstes = woerter[0];
    const klein = erstes === "I" || erstes.indexOf("I'") === 0 || namen.indexOf(erstes) >= 0 ? erstes : erstes.charAt(0).toLowerCase() + erstes.slice(1);
    return { karten: [klein].concat(woerter.slice(1), [zeichen]), loesung: woerter.concat([zeichen]) };
  }

  function aufgaben(stufe, d, anzahl, zufall) {
    const r = zufall || Math.random;
    if (stufe.art === "dialog") {
      return K.quizAufgaben(stufe, d, anzahl, r).map(function (a) {
        return Object.assign({}, a, { frage: "**" + a.frage + "** Welche Antwort passt?", blattFrage: a.frage });
      });
    }
    return K.auswahl(stufe.saetze, anzahl, r).map(function (s) {
      const t = teile(s, d.namen || []);
      return { typ: "satzbau", satz: s, karten: K.mischen(t.karten, r), loesung: s, ziel: t.loesung };
    });
  }

  window.Saetze = { aufgaben: aufgaben };
})();
