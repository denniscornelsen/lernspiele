/*
 * Arbeitsblatt zu den Rechtschreib-Detektiven: Lückenwörter mit Probe.
 * Gleiche Blatt-Nr. ergibt immer dasselbe Blatt.
 */
(async function () {
  "use strict";

  const K = window.Knobelkiste;
  const $ = function (id) { return document.getElementById(id); };
  const klasse = Number(K.parameter("klasse", "4"));
  $("zurueck-link").href = "index.html?klasse=" + klasse;

  let daten;
  try {
    daten = await K.ladeJSON("inhalte/deutsch/klasse-" + klasse + "/rechtschreib-detektive.json");
  } catch (e) {
    $("blatt").textContent = "Für Klasse " + klasse + " gibt es dieses Arbeitsblatt noch nicht.";
    return;
  }
  const werkzeuge = daten.werkzeuge;

  function escape(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  daten.akten.forEach(function (a) {
    const opt = document.createElement("option");
    opt.value = a.nummer;
    opt.textContent = a.nummer + ". " + a.name;
    $("akte").appendChild(opt);
  });

  function neueNummer() { return 1000 + Math.floor(Math.random() * 9000); }
  $("akte").value = K.parameter("akte", "1");
  if (!$("akte").value) $("akte").value = "1";
  $("nummer").value = K.parameter("nr", String(neueNummer()));
  $("loesung").checked = K.parameter("loesung", "0") === "1";

  function loesungsText(text, loesung) {
    return loesung ? '<span class="loesung-text">' + escape(text) + "</span>" : "";
  }

  function zeichnen() {
    const nummer = Math.max(1000, Math.min(9999, Number($("nummer").value) || 1000));
    const loesung = $("loesung").checked;
    const akte = daten.akten.find(function (a) { return a.nummer === Number($("akte").value); });
    const zufall = K.zufallMitStartwert(nummer * 10 + akte.nummer);
    history.replaceState(null, "", "?klasse=" + klasse + "&akte=" + akte.nummer + "&nr=" + nummer + (loesung ? "&loesung=1" : ""));

    const liste = window.Faelle.sammeln(daten, akte.gemischt ? "gemischt" : akte.nummer);
    const faelle = window.Faelle.auswaehlen(liste, daten.arbeitsblatt.anzahl, K.mischen, zufall);

    // Werkzeug-Kasten: bei einer Akte nur das eine Werkzeug, gemischt alle
    const ids = akte.gemischt ? Object.keys(werkzeuge) : [akte.werkzeug];
    let kasten = '<div class="werkzeug-liste' + (ids.length === 1 ? " eins" : "") + '">';
    ids.forEach(function (id) {
      kasten += "<div><strong>" + escape(werkzeuge[id].name) + " (" + escape(werkzeuge[id].symbol) + ")</strong>" +
        escape(werkzeuge[id].regel) + "</div>";
    });
    kasten += "</div>";

    const mitWerkzeugSpalte = !!akte.gemischt;
    let tabelle = '<table class="faelle-tabelle"><thead><tr><th class="nr">Nr.</th><th>Wort mit Lücke</th>' +
      (mitWerkzeugSpalte ? "<th>Werkzeug</th>" : "") + "<th>So habe ich geprüft</th><th>Richtig geschrieben</th></tr></thead><tbody>";
    faelle.forEach(function (f, i) {
      const satz = f.text.length > 24 ? ' class="satz"' : "";
      tabelle += '<tr><td class="nr">' + (i + 1) + "</td><td" + satz + ">" + escape(f.text.replace("_", "__")) + "</td>" +
        (mitWerkzeugSpalte ? "<td>" + loesungsText(werkzeuge[f.werkzeug].name, loesung) + "</td>" : "") +
        "<td>" + loesungsText(f.beweis, loesung) + "</td><td" + satz + ">" + loesungsText(window.Faelle.ganzesWort(f), loesung) + "</td></tr>";
    });
    tabelle += "</tbody></table>";

    $("blatt").innerHTML =
      '<header class="blatt-kopf"><div><h1>Rechtschreib-Detektive</h1>' +
      (loesung ? '<span class="loesung-stempel">Lösung</span>' : "") + "</div>" +
      '<div class="klein">Knobelkiste · Deutsch Klasse ' + klasse + "<br>Akte " + akte.nummer + ": " + escape(akte.name) +
      " · Blatt-Nr. " + nummer + "</div></header>" +
      (loesung ? "" : '<div class="name-zeile"><span>Name:</span><span>Datum:</span></div>') +
      '<section class="aufgabe"><h2><span class="nr">1</span>Finde den fehlenden Buchstaben. Schreibe auf, wie du geprüft hast, und schreibe das Wort richtig.</h2>' +
      kasten + tabelle + "</section>";
  }

  $("neu").addEventListener("click", function () {
    $("nummer").value = neueNummer();
    $("loesung").checked = false;
    zeichnen();
  });
  $("akte").addEventListener("change", zeichnen);
  $("nummer").addEventListener("change", zeichnen);
  $("loesung").addEventListener("change", zeichnen);
  $("drucken").addEventListener("click", function () { window.print(); });
  zeichnen();
})();
