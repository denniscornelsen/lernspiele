/*
 * Satzglieder-Zug: Aufgaben aus inhalte/deutsch/klasse-N/satzglieder-zug.json bauen.
 * Wird vom Spiel und vom Arbeitsblatt genutzt (gleiche Blatt-Nr. → gleiche Aufgaben).
 */
(function () {
  "use strict";
  const K = window.Knobelkiste;

  function gross(t) { return t.charAt(0).toUpperCase() + t.slice(1); }

  // Glieder als Satz: erstes Glied groß, Punkt am Ende
  function satzText(glieder) {
    return glieder.map(function (g, i) { return i === 0 ? gross(g.text) : g.text; }).join(" ") + ".";
  }

  // Umstellprobe: ein Satz, drei Umstellungen, nur eine ist richtig
  function umstellAufgabe(satz, zufall) {
    const p = satz.find(function (g) { return g.rolle === "P"; });
    const s = satz.find(function (g) { return g.rolle === "S"; });
    const andere = satz.filter(function (g) { return g !== p && g !== s; });
    const vorne = K.mischen(andere, zufall)[0];
    const rest = andere.filter(function (g) { return g !== vorne; });
    const richtig = satzText([vorne, p, s].concat(rest));
    // Falsch 1: Prädikat am Ende
    const falsch1 = satzText([vorne, s].concat(rest, [p]));
    // Falsch 2: ein Wort aus einem Satzglied allein nach vorne gezogen
    let falsch2;
    const lang = K.mischen(andere.concat([s]), zufall).find(function (g) { return g.text.indexOf(" ") > 0; });
    if (lang) {
      const woerter = lang.text.split(" ");
      const letztes = { text: woerter.pop() };
      const kurz = { text: woerter.join(" ") };
      const ohne = satz.filter(function (g) { return g !== p; }).map(function (g) { return g === lang ? kurz : g; });
      falsch2 = satzText([letztes, p].concat(ohne));
    } else {
      falsch2 = satzText([s, vorne, p].concat(rest));
    }
    return {
      typ: "auswahl",
      frage: "Stelle die Waggons um: " + satzText(satz) + " Welcher Satz ist richtig umgestellt?",
      blattFrage: satzText(satz),
      optionen: [richtig, falsch1, falsch2],
      loesung: richtig,
      tipp: "Satzglieder bleiben zusammen wie ein Waggon. Das Prädikat bleibt an zweiter Stelle.",
      erklaerung: "Richtig ist: " + richtig + " Das Prädikat steht an zweiter Stelle, jedes Satzglied bleibt ganz."
    };
  }

  function aufgaben(stufe, daten, anzahl, zufall) {
    if (stufe.umstellen) {
      return K.auswahl(daten.saetze, anzahl, zufall).map(function (s) { return umstellAufgabe(s, zufall); });
    }
    const liste = [];
    daten.saetze.forEach(function (satz) {
      stufe.rollen.forEach(function (r) {
        const g = satz.find(function (x) { return x.rolle === r; });
        if (g) liste.push({ typ: "waggon", satz: satz, rolle: r, loesung: satz.indexOf(g) === 0 ? gross(g.text) : g.text });
      });
    });
    // Jeden Satz möglichst nur einmal pro Runde
    const gemischt = K.mischen(liste, zufall);
    const gewaehlt = [];
    const benutzt = [];
    gemischt.forEach(function (a) {
      if (gewaehlt.length < anzahl && benutzt.indexOf(a.satz) < 0) { gewaehlt.push(a); benutzt.push(a.satz); }
    });
    gemischt.forEach(function (a) { if (gewaehlt.length < anzahl && gewaehlt.indexOf(a) < 0) gewaehlt.push(a); });
    return gewaehlt;
  }

  window.Zug = { aufgaben: aufgaben, satzText: satzText, gross: gross };
})();
