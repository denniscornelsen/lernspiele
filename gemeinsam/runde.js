/*
 * Knobelkiste – gemeinsamer Spielablauf für neue Spiele.
 *
 * Ein Spiel braucht nur eine kleine HTML-Seite mit
 *   <main class="seite" id="spiel" data-titel="..."></main>
 * und ruft Knobelkiste.starteSpiel({...}) auf. Der Ablauf (Stufenwahl, Aufgaben,
 * Hinweise, Sterne, Ergebnis) kommt von hier.
 *
 * Eingebaute Aufgabentypen (aufgabe.typ):
 *   "auswahl": { frage, optionen: [...], loesung: "richtige Option", tipp?, erklaerung? }
 *   "eingabe": { frage, loesung: "42", einheit?, tipp?, erklaerung? }
 * In "frage" wird [so] markiert und ** ** fett gesetzt. Eigene Typen über optionen.typen.
 * "bild" (optional, fertiges SVG/HTML aus dem Spielcode, nie aus Nutzereingaben) erscheint über der Frage.
 *
 * Regel für Fehler: erster Fehler → Tipp, zweiter Fehler → Lösung mit Erklärung.
 */
(function () {
  "use strict";
  const K = window.Knobelkiste;

  function escape(text) {
    const div = document.createElement("div");
    div.textContent = text == null ? "" : String(text);
    return div.innerHTML;
  }

  // [wort] → markiert, **wort** → fett
  function format(text) {
    return escape(text)
      .replace(/\[(.+?)\]/g, "<mark>$1</mark>")
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  }

  function normal(wert) {
    return String(wert).toLowerCase().replace(/\s+/g, "").replace(/\./g, "").replace(",", ".");
  }

  // Gleich, wenn der Text gleich ist oder beide dieselbe Zahl sind (3,5 = 3,50)
  function passt(eingabe, loesung) {
    const a = normal(eingabe), b = normal(loesung);
    if (a === b) return true;
    const zahl = /^-?\d+(\.\d+)?$/;
    return zahl.test(a) && zahl.test(b) && Number(a) === Number(b);
  }

  // Bild über der Frage: fertiges SVG/HTML oder einfach ein Emoji (z. B. "🦔" in Klasse 1 und 2)
  function bildHtml(a) {
    if (!a.bild) return "";
    const html = String(a.bild).charAt(0) === "<" ? a.bild : '<span class="r-emoji" aria-hidden="true">' + escape(a.bild) + "</span>";
    return '<div class="r-bild">' + html + "</div>";
  }

  // Text zum Vorlesen: ohne Emojis und ohne Formatierungszeichen
  function sprechText(text) {
    return String(text == null ? "" : text).replace(/\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}\u{1F3FB}-\u{1F3FF}\uFE0F\u200D\u20E3]/gu, "")
      .replace(/\*\*|[\[\]]/g, "").replace(/\s+/g, " ").trim();
  }

  // Was "Vorlesen" sagt: a.sprechen (falls gesetzt) oder der Fragetext.
  // In Klasse 1 und 2 werden bei Auswahlaufgaben auch die Antworten vorgelesen (außer a.antwortenLeise).
  function vorleseTexte(a, klasse, frageEl) {
    const texte = [sprechText(a.sprechen || (frageEl ? frageEl.textContent : a.frage))];
    if (klasse <= 2 && a.optionen && !a.antwortenLeise && (a.typ || "auswahl") === "auswahl") {
      a.optionen.forEach(function (o) { const t = sprechText(o); if (t) texte.push(t); });
    }
    return texte.filter(Boolean);
  }

  // Frage und Lösung als Text für "Meine Antworten".
  // Spiele mit eigenen Aufgabentypen können o.protokoll(a, daten) => { frage, loesung } angeben.
  function protokollText(a, o, daten) {
    const eigen = o.protokoll ? o.protokoll(a, daten) || {} : {};
    const f = document.querySelector("#r-inhalt .r-frage");
    let frage = eigen.frage || (f ? f.textContent : "") || a.frage || a.text || "";
    // Bild-Aufgaben (Emoji, z. B. Klasse 1): Bild mit aufschreiben, sonst fehlt die Hälfte der Frage
    if (!eigen.frage && a.bild && String(a.bild).charAt(0) !== "<") frage = a.bild + " " + frage;
    let loesung = eigen.loesung;
    if (loesung == null) {
      const l = [].concat(a.loesungText || a.loesung);
      // Eine Liste aus Zahlen ist eine Klick-Reihenfolge (z. B. Hör-Rallye), keine lesbare Lösung
      const nurNummern = Array.isArray(a.loesung) && !a.loesungText && a.loesung.every(function (x) { return typeof x === "number"; });
      loesung = nurNummern || l[0] == null || typeof l[0] === "object" ? "" : loesungAnzeige({ loesung: l[0] });
    }
    function sauber(t) { return String(t == null ? "" : t).replace(/\*\*|[\[\]]/g, "").replace(/\s+/g, " ").trim(); }
    return { frage: sauber(frage), loesung: sauber(loesung) };
  }

  // ---------- eingebaute Aufgabentypen ----------

  const TYPEN = {
    auswahl: function (a, el, api) {
      let html = bildHtml(a) + '<p class="r-frage">' + format(a.frage) + '</p><div class="r-optionen' +
        (a.optionen.length <= 2 ? " zwei" : "") + '">';
      const optionen = a.festeReihenfolge ? a.optionen : K.mischen(a.optionen);
      optionen.forEach(function (o) {
        const nurBild = /^[\p{Extended_Pictographic}\uFE0F\u200D\s]+$/u.test(String(o));
        html += '<button type="button" class="r-option' + (nurBild ? " r-bildoption" : "") + '" data-wert="' + escape(o) + '">' + format(o) + "</button>";
      });
      el.innerHTML = html + "</div>";
      const knoepfe = el.querySelectorAll(".r-option");
      function sperren() {
        knoepfe.forEach(function (b) {
          b.disabled = true;
          if (b.dataset.wert === String(a.loesung)) b.classList.add("richtig");
        });
      }
      knoepfe.forEach(function (b) {
        b.addEventListener("click", function () {
          api.antwort(b.dataset.wert);
          if (b.dataset.wert === String(a.loesung)) { sperren(); api.richtig(); return; }
          b.classList.add("falsch");
          b.disabled = true;
          if (api.falsch()) sperren();
        });
      });
      if (knoepfe[0]) knoepfe[0].focus({ preventScroll: true });
    },

    eingabe: function (a, el, api) {
      el.innerHTML = bildHtml(a) + '<p class="r-frage">' + format(a.frage) + "</p>" +
        '<form class="r-eingabe" autocomplete="off"><input type="text" inputmode="' + (a.text ? "text" : "decimal") +
        '" aria-label="Deine Antwort" spellcheck="false">' + (a.einheit ? '<span class="r-einheit">' + escape(a.einheit) + "</span>" : "") +
        '<button type="submit" class="knopf haupt">Prüfen</button></form>';
      const form = el.querySelector("form");
      const feld = form.querySelector("input");
      const loesungen = [].concat(a.loesung);
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (feld.disabled || !feld.value.trim()) return;
        api.antwort(feld.value.trim() + (a.einheit ? " " + a.einheit : ""));
        if (loesungen.some(function (l) { return passt(feld.value, l); })) {
          feld.classList.add("richtig");
          feld.disabled = true;
          api.richtig();
          return;
        }
        feld.classList.add("falsch");
        if (api.falsch()) {
          feld.value = [].concat(a.loesung)[0];
          feld.classList.remove("falsch");
          feld.classList.add("richtig");
          feld.disabled = true;
        } else {
          feld.select();
        }
      });
      feld.addEventListener("input", function () { feld.classList.remove("falsch"); });
      feld.focus({ preventScroll: true });
    }
  };

  // Hauptdatei laden, dazu optionale weitere Dateien (o.zusatz: { name: "datei.json" } → daten[name])
  function ladeAlles(o, fach, klasse, pfad) {
    return (o.datei ? K.ladeJSON(pfad) : Promise.resolve({})).then(function (d) {
      const namen = Object.keys(o.dateien || {});
      return Promise.all(namen.map(function (n) {
        return K.ladeJSON("inhalte/" + fach + "/klasse-" + klasse + "/" + o.dateien[n]);
      })).then(function (extra) {
        namen.forEach(function (n, i) { d[n] = extra[i]; });
        return d;
      });
    });
  }

  // ---------- Spielablauf ----------

  function starteSpiel(o) {
    const raum = document.getElementById("spiel");
    const klasse = Number(K.parameter("klasse", "4"));
    const fach = o.fach || "deutsch";
    const typen = Object.assign({}, TYPEN, o.typen || {});

    raum.innerHTML =
      '<header class="kopf"><a class="logo" href="../../index.html#klasse-' + klasse + '">← Knobelkiste</a>' +
      "<h1>" + escape(o.titel) + "</h1>" +
      (o.arbeitsblatt === false ? "" : '<a class="knopf klein" href="arbeitsblatt.html?klasse=' + klasse + '">Arbeitsblatt</a>') +
      '</header><div id="r-deko"></div>' +
      '<section id="r-wahl"><p class="r-anleitung">' + escape(o.anleitung || "") + '</p><div class="kacheln" id="r-stufen"></div></section>' +
      '<section id="r-aufgabe" class="versteckt"><div class="r-leiste"><span id="r-fortschritt"></span>' +
      '<button class="knopf klein versteckt" id="r-frag" type="button"><span>Frag <span data-figur="name">Kiki</span></span></button>' +
      '<button class="knopf klein versteckt" id="r-vorlesen" type="button">Vorlesen</button>' +
      '<button class="knopf klein" id="r-zurueck" type="button">Andere Stufe</button></div>' +
      '<div class="r-karte"><div id="r-inhalt"></div><div class="r-hinweis versteckt" id="r-hinweis" role="status" aria-live="polite"></div>' +
      '<p class="r-knoepfe"><button class="knopf haupt versteckt" id="r-weiter" type="button">Weiter</button></p></div></section>' +
      '<section id="r-ergebnis" class="versteckt"><div class="r-ergebnis"><div class="r-sterne" id="r-sterne"></div>' +
      '<h2 id="r-ergebnis-titel"></h2><p id="r-ergebnis-text"></p><p class="r-knoepfe mittig">' +
      '<button class="knopf haupt" id="r-nochmal" type="button">Nochmal</button>' +
      '<button class="knopf" id="r-andere" type="button">Andere Stufe</button></p>' +
      '<p class="r-antworten-link"><a href="../../antworten.html?klasse=' + klasse + '">Meine Antworten als PDF</a></p></div></section>' +
      '<p class="r-fehler versteckt" id="r-fehler"></p>';

    const $ = function (id) { return document.getElementById(id); };
    K.figurZeigen(klasse);
    let daten = null;
    let zustand = null;
    let deko = null;

    function zeigeNur(id) {
      ["r-wahl", "r-aufgabe", "r-ergebnis"].forEach(function (x) { $(x).classList.toggle("versteckt", x !== id); });
    }

    function hinweis(text, art) {
      const h = $("r-hinweis");
      h.className = "r-hinweis" + (art ? " " + art : "");
      h.textContent = text;
    }

    function wahlZeigen() {
      zustand = null;
      zeigeNur("r-wahl");
      const el = $("r-stufen");
      el.innerHTML = "";
      o.stufen(daten).forEach(function (stufe) {
        const k = document.createElement("button");
        k.type = "button";
        k.className = "kachel r-stufe";
        k.innerHTML = K.sterneHtml(K.sterneLesen(o.spielId, klasse, stufe.nummer)) +
          '<span class="titel">' + escape((o.stufenWort || "Stufe") + " " + stufe.nummer + ": " + stufe.name) + "</span>" +
          '<span class="info">' + escape(stufe.beschreibung || "") +
          (stufe.beispiel ? "<br><em>" + escape(stufe.beispiel) + "</em>" : "") + "</span>";
        k.addEventListener("click", function () { starten(stufe); });
        el.appendChild(k);
      });
      if (deko) deko(null);
    }

    function starten(stufe) {
      const anzahl = stufe.proRunde || daten.proRunde || o.anzahl || 8;
      zustand = { stufe: stufe, aufgaben: o.aufgabenFuer(stufe, daten, anzahl), index: 0, fehlerGesamt: 0, geloest: 0 };
      zustand.protokoll = K.protokollRunde({ spiel: o.spielId, klasse: klasse, stufe: stufe.nummer, stufeName: stufe.name });
      zeigeNur("r-aufgabe");
      aufgabeZeigen();
    }

    function aufgabeZeigen() {
      const a = zustand.aufgaben[zustand.index];
      zustand.fehler = 0;
      zustand.fertig = false;
      $("r-hinweis").classList.add("versteckt");
      $("r-weiter").classList.add("versteckt");
      $("r-frag").classList.toggle("versteckt", !(a.tipp || zustand.stufe.tipp));
      $("r-fortschritt").textContent = zustand.stufe.name + " · Aufgabe " + (zustand.index + 1) + " von " + zustand.aufgaben.length;
      const typ = typen[a.typ || o.standardTyp || "auswahl"];
      // Nur für automatische Tests (?test=1): Lösung an der Seite vermerken
      if (K.parameter("test", "") === "1") raum.dataset.loesung = JSON.stringify(a.loesung);
      zustand.antwort = null;
      typ(a, $("r-inhalt"), api, { daten: daten, stufe: zustand.stufe, klasse: klasse });
      const p = protokollText(a, o, daten);
      zustand.protokoll.aufgabe(p.frage, p.loesung);
      if (deko) deko(zustand);
    }

    function fertig(text, art) {
      zustand.fertig = true;
      $("r-frag").classList.add("versteckt");
      hinweis(text, art);
      $("r-weiter").classList.remove("versteckt");
      $("r-weiter").textContent = zustand.index + 1 < zustand.aufgaben.length ? "Weiter" : "Fertig";
      $("r-weiter").focus({ preventScroll: true });
    }

    const api = {
      // Antwort des Kindes merken (für "Meine Antworten"), vor richtig()/falsch() aufrufen
      antwort: function (wert) {
        if (zustand) zustand.antwort = wert;
      },
      richtig: function (text) {
        if (zustand.fertig) return;
        zustand.protokoll.versuch(zustand.antwort, true);
        zustand.antwort = null;
        zustand.geloest++;
        fertig(text || (zustand.fehler === 0 ? "Super, richtig!" : "Richtig!"), "gut");
        if (deko) deko(zustand, "richtig");
      },
      // Gibt true zurück, wenn jetzt die Lösung gezeigt wird (Aufgabe beendet)
      falsch: function (tipp, erklaerung) {
        if (zustand.fertig) return true;
        const a = zustand.aufgaben[zustand.index];
        zustand.protokoll.versuch(zustand.antwort, false);
        zustand.antwort = null;
        zustand.fehler++;
        zustand.fehlerGesamt++;
        if (zustand.fehler === 1) {
          hinweis("Noch nicht. " + (tipp || a.tipp || zustand.stufe.tipp || "Versuche es noch einmal."));
          return false;
        }
        const loesung = [].concat(a.loesung)[0];
        zustand.protokoll.aufgeloest();
        fertig((erklaerung || a.erklaerung || ("Richtig ist: " + loesung + ".")), "erklaerung");
        if (deko) deko(zustand, "aufgeloest");
        return true;
      },
      hinweis: hinweis,
      format: format,
      escape: escape
    };

    function beenden() {
      const f = zustand.fehlerGesamt;
      const sterne = f === 0 ? 3 : f <= 2 ? 2 : 1;
      const vorher = K.sterneLesen(o.spielId, klasse, zustand.stufe.nummer);
      K.sterneSpeichern(o.spielId, klasse, zustand.stufe.nummer, sterne);
      zustand.protokoll.ende(sterne);
      zeigeNur("r-ergebnis");
      $("r-sterne").innerHTML = K.sterneHtml(sterne);
      $("r-ergebnis-titel").textContent = sterne === 3 ? "Großartig!" : sterne === 2 ? "Sehr gut gemacht!" : "Geschafft!";
      let text = f === 0 ? "Alles beim ersten Versuch richtig." : "Du hast alle Aufgaben gelöst. Fehlversuche: " + f + ".";
      if (vorher > 0 && sterne > vorher) text += " Neuer Rekord!";
      $("r-ergebnis-text").textContent = text;
      $("r-nochmal").focus();
    }

    $("r-weiter").addEventListener("click", function () {
      zustand.index++;
      if (zustand.index >= zustand.aufgaben.length) beenden(); else aufgabeZeigen();
    });
    $("r-nochmal").addEventListener("click", function () { starten(zustand.stufe); });
    $("r-andere").addEventListener("click", wahlZeigen);
    $("r-zurueck").addEventListener("click", wahlZeigen);
    // Hilfe vom Maskottchen, ohne dass es als Fehler zählt
    $("r-frag").addEventListener("click", function () {
      if (!zustand || zustand.fertig) return;
      const a = zustand.aufgaben[zustand.index];
      const tipp = a.tipp || zustand.stufe.tipp;
      hinweis(tipp, "erklaerung");
      // Die Figur liest die Aufgabe noch einmal vor und sagt dann den Tipp
      const f = document.querySelector("#r-inhalt .r-frage");
      K.vorlesenFolge([sprechText(a.sprechen || (f ? f.textContent : "")), tipp]);
    });

    // Vorlesen: liest die Frage vor (nur wenn das Spiel es erlaubt)
    if (o.vorlesen) {
      K.vorlesenPruefen(function (ok) { $("r-vorlesen").classList.toggle("versteckt", !ok); });
      $("r-vorlesen").addEventListener("click", function () {
        const f = document.querySelector("#r-inhalt .r-frage");
        if (f && zustand) K.vorlesenFolge(vorleseTexte(zustand.aufgaben[zustand.index], klasse, f));
      });
    }

    const pfad = "inhalte/" + fach + "/klasse-" + klasse + "/" + o.datei;
    ladeAlles(o, fach, klasse, pfad).then(function (d) {
      daten = d;
      if (o.deko) deko = o.deko($("r-deko"), daten);
      wahlZeigen();
      // Nur für Werkzeuge (?test=1): alle Fragen einer Stufe erzeugen, z. B. um Sprachaufnahmen zu erstellen
      if (K.parameter("test", "") === "1") {
        window.__rundeFragen = function (stufeNr, runden) {
          const stufe = o.stufen(daten)[stufeNr];
          const texte = {}, felder = { text: {}, sagen: {}, englisch: {}, satz: {}, tipp: {}, erklaerung: {}, wort: {} };
          const antworten = {};
          if (typeof stufe.tipp === "string") felder.tipp[stufe.tipp] = true;
          for (let i = 0; i < runden; i++) {
            zustand = { stufe: stufe, aufgaben: o.aufgabenFuer(stufe, daten, 8), index: 0, fehlerGesamt: 0, geloest: 0 };
            zustand.aufgaben.forEach(function (a, j) {
              zustand.index = j;
              const typ = typen[a.typ || o.standardTyp || "auswahl"];
              typ(a, $("r-inhalt"), api, { daten: daten, stufe: stufe, klasse: klasse });
              const f = document.querySelector("#r-inhalt .r-frage");
              // Vorlesen: Frage (oder a.sprechen) und in Klasse 1 und 2 auch die Antworten
              if (f) vorleseTexte(a, klasse, f).forEach(function (t, i) { (i === 0 ? texte : antworten)[t] = true; });
              Object.keys(felder).forEach(function (k) { if (typeof a[k] === "string") felder[k][a[k]] = true; });
            });
          }
          const ergebnis = { fragen: Object.keys(texte), antworten: Object.keys(antworten) };
          Object.keys(felder).forEach(function (k) { ergebnis[k] = Object.keys(felder[k]); });
          return ergebnis;
        };
        window.__rundeStufen = function () { return o.stufen(daten).length; };
      }
    }).catch(function () {
      $("r-wahl").classList.add("versteckt");
      $("r-fehler").textContent = "Für Klasse " + klasse + " gibt es dieses Spiel noch nicht.";
      $("r-fehler").classList.remove("versteckt");
    });
  }

  // Ausgewogene Auswahl: aus einer Liste zufällig "anzahl" Aufgaben
  function auswahl(liste, anzahl, zufall) {
    return K.mischen(liste, zufall).slice(0, anzahl);
  }

  // Aufgaben einer Stufe aus der JSON-Datei; "gemischt": aus allen anderen Stufen
  function quizAufgaben(stufe, daten, anzahl, zufall) {
    let liste = stufe.aufgaben || [];
    if (stufe.gemischt) {
      liste = [];
      daten.stufen.forEach(function (s) { if (!s.gemischt && s.aufgaben) liste = liste.concat(s.aufgaben); });
    }
    return auswahl(liste, anzahl, zufall);
  }

  // ---------- Arbeitsblätter ----------

  /*
   * Knobelkiste.starteBlatt({ titel, datei, fach, auswahl: daten => [{wert, text}],
   *   zeichnen: (daten, wert, zufall, loesung, klasse) => html, mitNummer: true })
   * Die Seite braucht nur <div id="blatt-raum"></div>.
   */
  function starteBlatt(o) {
    const raum = document.getElementById("blatt-raum");
    const klasse = Number(K.parameter("klasse", "4"));
    const fach = o.fach || "deutsch";
    const mitNummer = o.mitNummer !== false;
    raum.innerHTML =
      '<div class="steuerung nicht-drucken"><a class="logo" href="index.html?klasse=' + klasse + '">← Zum Spiel</a>' +
      '<label>Thema <select id="b-wahl"></select></label>' +
      (mitNummer ? '<label>Blatt-Nr. <input id="b-nummer" type="number" min="1000" max="9999" inputmode="numeric"></label>' +
        '<button class="knopf klein" id="b-neu" type="button">Neues Blatt</button>' : "") +
      '<label class="schalter"><input id="b-loesung" type="checkbox"> Lösungen zeigen</label>' +
      '<button class="knopf haupt klein" id="b-drucken" type="button">Drucken</button></div>' +
      '<p class="tipp nicht-drucken">' + (mitNummer
        ? "Tipp: Die Blatt-Nr. steht oben rechts auf dem Blatt. Gebt sie später hier ein und schaltet „Lösungen zeigen“ an, dann erscheint genau das passende Lösungsblatt."
        : "Tipp: Mit „Lösungen zeigen“ erscheint das passende Lösungsblatt.") + "</p>" +
      '<article class="blatt" id="blatt"></article>';
    const $ = function (id) { return document.getElementById(id); };

    function neueNummer() { return 1000 + Math.floor(Math.random() * 9000); }

    const pfad = "inhalte/" + fach + "/klasse-" + klasse + "/" + o.datei;
    ladeAlles(o, fach, klasse, pfad).then(function (daten) {
      const liste = o.auswahl(daten);
      liste.forEach(function (x) {
        const opt = document.createElement("option");
        opt.value = x.wert;
        opt.textContent = x.text;
        $("b-wahl").appendChild(opt);
      });
      $("b-wahl").value = K.parameter("thema", String(liste[0].wert));
      if (!$("b-wahl").value) $("b-wahl").value = String(liste[0].wert);
      if (mitNummer) $("b-nummer").value = K.parameter("nr", String(neueNummer()));
      $("b-loesung").checked = K.parameter("loesung", "0") === "1";

      function zeichnen() {
        const nummer = mitNummer ? Math.max(1000, Math.min(9999, Number($("b-nummer").value) || 1000)) : 1000;
        const loesung = $("b-loesung").checked;
        const wert = $("b-wahl").value;
        const index = liste.findIndex(function (x) { return String(x.wert) === wert; });
        const zufall = K.zufallMitStartwert(nummer * 31 + index);
        history.replaceState(null, "", "?klasse=" + klasse + "&thema=" + encodeURIComponent(wert) +
          (mitNummer ? "&nr=" + nummer : "") + (loesung ? "&loesung=1" : ""));
        const fachName = { deutsch: "Deutsch", mathe: "Mathe", sachunterricht: "Sachunterricht", englisch: "Englisch" }[fach] || fach;
        $("blatt").innerHTML =
          '<header class="blatt-kopf"><div><h1>' + escape(o.titel) + "</h1>" +
          (loesung ? '<span class="loesung-stempel">Lösung</span>' : "") + "</div>" +
          '<div class="klein">Knobelkiste · ' + fachName + " Klasse " + klasse + "<br>" + escape(liste[index].text) +
          (mitNummer ? " · Blatt-Nr. " + nummer : "") + "</div></header>" +
          (loesung ? "" : '<div class="name-zeile"><span>Name:</span><span>Datum:</span></div>') +
          o.zeichnen(daten, wert, zufall, loesung, klasse);
      }

      if (mitNummer) {
        $("b-neu").addEventListener("click", function () {
          $("b-nummer").value = neueNummer();
          $("b-loesung").checked = false;
          zeichnen();
        });
        $("b-nummer").addEventListener("change", zeichnen);
      }
      $("b-wahl").addEventListener("change", zeichnen);
      $("b-loesung").addEventListener("change", zeichnen);
      $("b-drucken").addEventListener("click", function () { window.print(); });
      zeichnen();
    }).catch(function () {
      $("blatt").textContent = "Für Klasse " + klasse + " gibt es dieses Arbeitsblatt noch nicht.";
    });
  }

  // Standard-Darstellung von auswahl-/eingabe-Aufgaben auf dem Blatt
  // Lösung fürs Blatt: Zahlen gegliedert (345 678), Kommazahlen mit Komma
  function loesungAnzeige(a) {
    const l = String([].concat(a.loesungText || a.loesung)[0]);
    return /^-?\d+(\.\d+)?$/.test(l) ? zahlText(Number(l)) : l;
  }

  function blattAufgaben(aufgaben, loesung, ueberschrift, nr, spalten) {
    let html = '<section class="aufgabe"><h2><span class="nr">' + (nr || 1) + "</span>" + escape(ueberschrift) + '</h2><ol class="b-liste' +
      (spalten === 2 ? " zwei-spalten" : "") + '">';
    aufgaben.forEach(function (a) {
      html += "<li>" + (a.bild && a.blattBild !== false ? '<div class="b-bild">' + (String(a.bild).charAt(0) === "<" ? a.bild : '<span class="b-emoji">' + escape(a.bild) + "</span>") + "</div>" : "");
      // Lücke ☐ in blattFrage: Antwort wird direkt ins Kästchen geschrieben
      if (a.blattFrage && a.blattFrage.indexOf("☐") >= 0) {
        const teile = a.blattFrage.split("☐");
        html += "<div>" + format(teile[0]) + '<span class="b-luecke' + (/\d/.test(loesungAnzeige(a)) ? " breit" : "") + '">' + (loesung ? '<span class="loesung-text">' + escape(loesungAnzeige(a)) + "</span>" : "") +
          "</span>" + format(teile.slice(1).join("☐")) + "</div></li>";
        return;
      }
      html += "<div>" + format(a.blattFrage || a.frage) + "</div>";
      if ((a.typ || "auswahl") === "auswahl") {
        html += '<ul class="b-kaestchen">' + a.optionen.map(function (opt) {
          return "<li" + (loesung && String(opt) === String(a.loesung) ? ' class="angekreuzt"' : "") + ">" + format(opt) + "</li>";
        }).join("") + "</ul>";
      } else {
        html += '<span class="b-linie">' + (loesung ? '<span class="loesung-text">' + escape(loesungAnzeige(a)) + "</span>" : "") +
          "</span>" + (a.einheit ? " " + escape(a.einheit) : "");
      }
      html += "</li>";
    });
    return html + "</ol></section>";
  }

  /*
   * Arbeitsblatt direkt aus den Stufen eines Spiels:
   * Knobelkiste.starteStufenBlatt({ titel, datei, fach, erzeugen: (stufe, daten, anzahl, zufall) => aufgaben,
   *   anzahl: 10, spalten: 2, ueberschrift: stufe => text, regel: stufe => text, zusatz: (stufe, loesung, zufall) => html,
   *   darstellen: (aufgaben, loesung, stufe) => html (statt der Standardliste) })
   */
  function starteStufenBlatt(o) {
    starteBlatt({
      titel: o.titel, datei: o.datei, fach: o.fach, dateien: o.dateien,
      auswahl: function (d) { return d.stufen.map(function (s) { return { wert: s.nummer, text: s.name }; }); },
      zeichnen: function (d, wert, zufall, loesung) {
        const stufe = d.stufen.find(function (s) { return String(s.nummer) === wert; });
        const aufgaben = o.erzeugen(stufe, d, stufe.blattAnzahl || o.anzahl || 10, zufall).map(function (a) {
          return a.optionen && !a.festeReihenfolge ? Object.assign({}, a, { optionen: K.mischen(a.optionen, zufall) }) : a;
        });
        const regel = o.regel ? o.regel(stufe, d) : stufe.regel;
        const eigen = o.darstellen ? o.darstellen(aufgaben, loesung, stufe, d) : "";
        return (regel ? '<p class="regel">' + format(regel) + "</p>" : "") +
          (eigen || blattAufgaben(aufgaben, loesung, o.ueberschrift ? o.ueberschrift(stufe) : (stufe.blattText || "Löse die Aufgaben."), 1, stufe.blattSpalten || o.spalten || 2)) +
          (o.zusatz ? o.zusatz(stufe, loesung, zufall, d) || "" : "");
      }
    });
  }

  // Große Zahlen mit Leerzeichen gliedern: 345678 → 345 678 (ab 10 000)
  function zahlText(n) {
    const t = String(n);
    if (Math.abs(n) < 10000 || t.indexOf(".") >= 0) return t.replace(".", ",");
    return t.replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
  }

  // Kleiner Rechner für Inhalte wie "a*b+c" (ohne eval), z. B. Sachaufgaben
  function rechne(ausdruck, werte) {
    const t = ausdruck.replace(/\s+/g, "").match(/\d+|[a-z]|[-+*/()]/g);
    let i = 0;
    function faktor() {
      const x = t[i++];
      if (x === "(") { const v = summe(); i++; return v; }
      if (/\d/.test(x)) return Number(x);
      return werte[x];
    }
    function produkt() {
      let v = faktor();
      while (t[i] === "*" || t[i] === "/") { const op = t[i++]; const w = faktor(); v = op === "*" ? v * w : v / w; }
      return v;
    }
    function summe() {
      let v = produkt();
      while (t[i] === "+" || t[i] === "-") { const op = t[i++]; const w = produkt(); v = op === "+" ? v + w : v - w; }
      return v;
    }
    return summe();
  }

  K.starteSpiel = starteSpiel;
  K.rechne = rechne;
  K.starteStufenBlatt = starteStufenBlatt;
  K.zahlText = zahlText;
  K.starteBlatt = starteBlatt;
  K.blattAufgaben = blattAufgaben;
  K.auswahl = auswahl;
  K.quizAufgaben = quizAufgaben;
  K.format = format;
  K.escape = escape;
  K.passt = passt;
  K.sprechText = sprechText;
})();
