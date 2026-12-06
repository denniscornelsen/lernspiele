/* Hilfen für Spiel und Arbeitsblatt: Fälle sammeln und Wörter zusammensetzen. */
window.Faelle = {
  // Alle Fälle mit ihrem Werkzeug; nummer = Aktennummer oder "gemischt"
  sammeln: function (daten, nummer) {
    const liste = [];
    daten.akten.forEach(function (akte) {
      if (akte.gemischt) return;
      if (nummer !== "gemischt" && akte.nummer !== nummer) return;
      akte.faelle.forEach(function (f) { liste.push(Object.assign({ werkzeug: akte.werkzeug }, f)); });
    });
    return liste;
  },
  // Ausgewogen mischen: möglichst gleich viele Fälle je Werkzeug
  auswaehlen: function (liste, anzahl, mischen, zufall) {
    const nachWerkzeug = {};
    mischen(liste, zufall).forEach(function (f) { (nachWerkzeug[f.werkzeug] = nachWerkzeug[f.werkzeug] || []).push(f); });
    const auswahl = [];
    for (let runde = 0; auswahl.length < anzahl && runde < 50; runde++) {
      Object.keys(nachWerkzeug).forEach(function (w) {
        if (auswahl.length < anzahl && nachWerkzeug[w][runde]) auswahl.push(nachWerkzeug[w][runde]);
      });
    }
    return mischen(auswahl, zufall);
  },
  ganzesWort: function (fall) { return fall.text.replace("_", fall.loesung); }
};
