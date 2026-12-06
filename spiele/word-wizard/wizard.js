/*
 * Word Wizard: englische Wörter üben (Spiel und Arbeitsblatt).
 * Die Wörter stehen in inhalte/englisch/klasse-N/woerter.json, die Stufen in word-wizard.json.
 */
(function () {
  "use strict";
  const K = window.Knobelkiste;

  function aufgaben(stufe, d, anzahl, zufall) {
    const r = zufall || Math.random;
    let woerter = [];
    stufe.themen.forEach(function (t) { woerter = woerter.concat(d.woerter.themen[t].woerter); });
    const gewaehlt = K.mischen(woerter, r).slice(0, anzahl);
    return gewaehlt.map(function (w, i) {
      const andere = K.mischen(woerter.filter(function (x) { return x !== w; }), r).slice(0, 2);
      if (stufe.art === "schreiben") {
        return { typ: "eingabe", text: true, frage: "Wie heißt das auf Englisch? **" + w[1] + "**", blattFrage: w[1] + " = ☐", loesung: w[0], englisch: w[0], hoerenNachher: true };
      }
      if ((i + Math.floor(r() * 2)) % 2 === 0) {
        return { typ: "auswahl", frage: "Was heißt **" + w[0] + "** auf Deutsch?", optionen: [w[1]].concat(andere.map(function (x) { return x[1]; })), loesung: w[1], englisch: w[0],
          tipp: "Hör dir das Wort an und denk an die Bilder aus dem Englischunterricht." };
      }
      return { typ: "auswahl", frage: "Was heißt **" + w[1] + "** auf Englisch?", optionen: [w[0]].concat(andere.map(function (x) { return x[0]; })), loesung: w[0], englisch: w[0], hoerenNachher: true,
        tipp: "Sprich die Wörter leise auf Englisch." };
    });
  }

  window.Wizard = { aufgaben: aufgaben };
})();
