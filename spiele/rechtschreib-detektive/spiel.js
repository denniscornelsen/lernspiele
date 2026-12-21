/*
 * Rechtschreib-Detektive
 * Fälle aus inhalte/deutsch/klasse-N/rechtschreib-detektive.json.
 * Ablauf je Fall: (nur in der gemischten Akte) Werkzeug wählen → Probe ansehen → Buchstaben wählen.
 */
(async function () {
  "use strict";

  const K = window.Knobelkiste;
  const SPIEL_ID = "rechtschreib-detektive";
  const klasse = Number(K.parameter("klasse", "4"));
  const $ = function (id) { return document.getElementById(id); };

  $("start-link").href = "../../index.html#klasse-" + klasse;
  $("arbeitsblatt-link").href = "arbeitsblatt.html?klasse=" + klasse;

  let daten;
  try {
    daten = await K.ladeJSON("inhalte/deutsch/klasse-" + klasse + "/rechtschreib-detektive.json");
  } catch (e) {
    $("aktenwahl").classList.add("versteckt");
    $("fehlermeldung").textContent = "Für Klasse " + klasse + " gibt es dieses Spiel noch nicht.";
    $("fehlermeldung").classList.remove("versteckt");
    return;
  }
  const werkzeuge = daten.werkzeuge;

  function escape(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  // ---------- Aktenwahl ----------

  function aktenwahlZeigen() {
    zustand = null;
    $("fall").classList.add("versteckt");
    $("ergebnis").classList.add("versteckt");
    $("aktenwahl").classList.remove("versteckt");
    const el = $("akten");
    el.innerHTML = "";
    daten.akten.forEach(function (akte) {
      const k = document.createElement("button");
      k.type = "button";
      k.className = "kachel akten-kachel";
      const symbol = akte.gemischt ? "Alle Werkzeuge" : werkzeuge[akte.werkzeug].symbol;
      k.innerHTML = K.sterneHtml(K.sterneLesen(SPIEL_ID, klasse, akte.nummer)) +
        '<span class="symbol">' + escape(symbol) + "</span>" +
        '<span class="titel">Akte ' + akte.nummer + ": " + escape(akte.name) + "</span>" +
        '<span class="info">' + escape(akte.beschreibung) + "</span>";
      k.addEventListener("click", function () { akteStarten(akte); });
      el.appendChild(k);
    });
  }

  // ---------- Fälle ----------

  let zustand = null;

  function akteStarten(akte) {
    const liste = window.Faelle.sammeln(daten, akte.gemischt ? "gemischt" : akte.nummer);
    zustand = {
      akte: akte,
      faelle: window.Faelle.auswaehlen(liste, akte.proRunde || daten.proRunde, K.mischen),
      index: 0,
      fehlerGesamt: 0
    };
    zustand.protokoll = K.protokollRunde({ spiel: SPIEL_ID, klasse: klasse, stufe: akte.nummer, stufeName: akte.name });
    $("aktenwahl").classList.add("versteckt");
    $("ergebnis").classList.add("versteckt");
    $("fall").classList.remove("versteckt");
    fallZeigen();
  }

  function fallText(fall, gefuellt) {
    const teile = fall.text.split("_");
    const luecke = gefuellt
      ? '<span class="luecke voll">' + escape(fall.loesung) + "</span>"
      : '<span class="luecke">?</span>';
    return escape(teile[0]) + luecke + escape(teile[1] || "");
  }

  function hinweis(text, art) {
    const h = $("hinweis");
    h.className = "hinweis" + (art ? " " + art : "");
    h.textContent = text;
  }

  function fallZeigen() {
    const fall = zustand.faelle[zustand.index];
    zustand.fehlerWerkzeug = 0;
    zustand.fehlerBuchstabe = 0;
    $("stempel").classList.add("versteckt");
    $("hinweis").classList.add("versteckt");
    $("weiter").classList.add("versteckt");
    $("fortschritt").textContent = "Akte " + zustand.akte.nummer + ": " + zustand.akte.name;
    $("fall-nr").textContent = "Fall " + (zustand.index + 1) + " von " + zustand.faelle.length;
    $("fall-text").className = "fall-text" + (fall.text.length > 24 ? " satz" : "");
    $("fall-text").innerHTML = fallText(fall, false);
    zustand.protokoll.aufgabe("Welcher Buchstabe fehlt? " + fall.text, window.Faelle.ganzesWort(fall));

    if (zustand.akte.gemischt) {
      $("schritt-werkzeug").classList.remove("versteckt");
      $("schritt-probe").classList.add("versteckt");
      werkzeugeZeichnen(fall);
    } else {
      $("schritt-werkzeug").classList.add("versteckt");
      probeZeigen(fall);
    }
  }

  function werkzeugeZeichnen(fall) {
    const el = $("werkzeuge");
    el.innerHTML = "";
    Object.keys(werkzeuge).forEach(function (id) {
      const w = werkzeuge[id];
      const b = document.createElement("button");
      b.type = "button";
      b.className = "werkzeug";
      b.dataset.werkzeug = id;
      b.innerHTML = "<strong>" + escape(w.name) + "</strong><span>" + escape(w.frage) + "</span>";
      b.addEventListener("click", function () {
        if (id === fall.werkzeug) {
          b.classList.add("richtig");
          el.querySelectorAll(".werkzeug").forEach(function (x) { x.disabled = true; });
          $("hinweis").classList.add("versteckt");
          probeZeigen(fall);
          return;
        }
        zustand.protokoll.versuch("Werkzeug: " + w.name, false);
        zustand.fehlerWerkzeug++;
        zustand.fehlerGesamt++;
        b.classList.add("falsch");
        b.disabled = true;
        hinweis("Dieses Werkzeug passt hier nicht. Schau genau: Um welche Buchstaben geht es in der Lücke?");
      });
      el.appendChild(b);
    });
  }

  function probeZeigen(fall) {
    const w = werkzeuge[fall.werkzeug];
    $("schritt-probe").classList.remove("versteckt");
    $("probe").innerHTML = '<span class="werkzeug-name">Werkzeug: ' + escape(w.name) + "</span>" +
      '<span class="probe-text">' + escape(fall.probe) + "</span>" +
      '<span class="regel">' + escape(w.regel) + "</span>";
    const el = $("optionen");
    el.innerHTML = "";
    K.mischen(fall.optionen).forEach(function (o) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "option";
      b.dataset.buchstabe = o;
      b.textContent = o;
      b.addEventListener("click", function () { buchstabeGewaehlt(fall, o, b); });
      el.appendChild(b);
    });
    const erste = el.querySelector(".option");
    if (erste) erste.focus({ preventScroll: true });
  }

  function fallGeloest(fall, text, art) {
    $("fall-text").innerHTML = fallText(fall, true);
    $("optionen").querySelectorAll(".option").forEach(function (x) {
      x.disabled = true;
      if (x.dataset.buchstabe === fall.loesung) x.classList.add("richtig");
    });
    $("stempel").classList.remove("versteckt");
    hinweis(text, art || "gut");
    $("weiter").classList.remove("versteckt");
    $("weiter").textContent = zustand.index + 1 < zustand.faelle.length ? "Nächster Fall" : "Akte abschließen";
    $("weiter").focus({ preventScroll: true });
  }

  function buchstabeGewaehlt(fall, o, b) {
    zustand.protokoll.versuch(fall.text.replace("_", o), o === fall.loesung);
    if (o === fall.loesung) {
      const ok = zustand.fehlerBuchstabe === 0 && zustand.fehlerWerkzeug === 0;
      fallGeloest(fall, (ok ? "Fall gelöst! " : "Richtig! ") + "Es heißt: " + window.Faelle.ganzesWort(fall));
      return;
    }
    zustand.fehlerBuchstabe++;
    zustand.fehlerGesamt++;
    b.classList.add("falsch");
    b.disabled = true;
    if (zustand.fehlerBuchstabe === 1 && fall.optionen.length > 2) {
      hinweis("Noch nicht. Lies die Probe im blauen Kasten noch einmal.");
    } else {
      zustand.protokoll.aufgeloest();
      fallGeloest(fall, "Es heißt: " + window.Faelle.ganzesWort(fall) + ". " + werkzeuge[fall.werkzeug].regel, "erklaerung");
    }
  }

  $("weiter").addEventListener("click", function () {
    zustand.index++;
    if (zustand.index >= zustand.faelle.length) akteBeenden();
    else fallZeigen();
  });

  function akteBeenden() {
    const f = zustand.fehlerGesamt;
    const sterne = f === 0 ? 3 : f <= 2 ? 2 : 1;
    const vorher = K.sterneLesen(SPIEL_ID, klasse, zustand.akte.nummer);
    K.sterneSpeichern(SPIEL_ID, klasse, zustand.akte.nummer, sterne);
    zustand.protokoll.ende(sterne);
    $("fall").classList.add("versteckt");
    $("ergebnis").classList.remove("versteckt");
    $("ergebnis-sterne").innerHTML = K.sterneHtml(sterne);
    $("ergebnis-titel").textContent = sterne === 3 ? "Meisterdetektiv!" : sterne === 2 ? "Gute Spürnase!" : "Akte geschlossen!";
    let text = f === 0 ? "Alle Fälle ohne Fehler gelöst." : "Du hast alle Fälle gelöst. Fehlversuche: " + f + ".";
    if (vorher > 0 && sterne > vorher) text += " Neuer Rekord!";
    $("ergebnis-text").textContent = text;
    $("nochmal").focus();
  }

  $("nochmal").addEventListener("click", function () { akteStarten(zustand.akte); });
  $("andere").addEventListener("click", aktenwahlZeigen);
  $("zur-wahl").addEventListener("click", aktenwahlZeigen);

  aktenwahlZeigen();
})();
