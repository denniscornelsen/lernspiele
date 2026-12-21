/*
 * Knobelkiste – gemeinsame Bausteine für alle Spiele.
 * Wird von jeder Seite als <script src=".../gemeinsam/app.js"></script> geladen
 * und stellt alles unter window.Knobelkiste bereit.
 */
(function () {
  "use strict";

  // Basis-Adresse der Sammlung (Ordner über "gemeinsam/"), damit Pfade
  // unabhängig davon funktionieren, wie tief eine Seite im Ordnerbaum liegt.
  const skript = document.currentScript;
  const BASE = new URL("../", skript.src).href;

  const SPEICHER_PREFIX = "knobelkiste.";

  function speicherLesen(schluessel, standard) {
    try {
      const wert = localStorage.getItem(SPEICHER_PREFIX + schluessel);
      return wert === null ? standard : JSON.parse(wert);
    } catch (e) {
      return standard;
    }
  }

  function speicherSchreiben(schluessel, wert) {
    try {
      localStorage.setItem(SPEICHER_PREFIX + schluessel, JSON.stringify(wert));
    } catch (e) {
      /* Speichern nicht möglich (z. B. privates Fenster) – Spiel läuft trotzdem. */
    }
  }

  // ---------- Daten laden ----------

  async function ladeJSON(pfad) {
    const antwort = await fetch(new URL(pfad, BASE));
    if (!antwort.ok) throw new Error("Konnte " + pfad + " nicht laden (" + antwort.status + ")");
    return antwort.json();
  }

  function parameter(name, standard) {
    const wert = new URLSearchParams(location.search).get(name);
    return wert === null ? standard : wert;
  }

  // ---------- Zufall ----------

  // Zufallszahlen mit Startwert, damit ein Arbeitsblatt mit derselben
  // Nummer immer gleich aussieht (wichtig für das Lösungsblatt).
  function zufallMitStartwert(startwert) {
    let a = startwert >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function mischen(liste, zufall) {
    const r = zufall || Math.random;
    const kopie = liste.slice();
    for (let i = kopie.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [kopie[i], kopie[j]] = [kopie[j], kopie[i]];
    }
    return kopie;
  }

  // ---------- Sterne ----------

  function sterneSchluessel(spiel, klasse, stufe) {
    return "sterne." + spiel + ".k" + klasse + ".s" + stufe;
  }

  function sterneLesen(spiel, klasse, stufe) {
    return speicherLesen(sterneSchluessel(spiel, klasse, stufe), 0);
  }

  function sterneSpeichern(spiel, klasse, stufe, anzahl) {
    const bisher = sterneLesen(spiel, klasse, stufe);
    if (anzahl > bisher) speicherSchreiben(sterneSchluessel(spiel, klasse, stufe), anzahl);
  }

  function sterneHtml(anzahl, maximal) {
    const max = maximal || 3;
    let html = '<span class="sterne" aria-label="' + anzahl + " von " + max + ' Sternen">';
    for (let i = 0; i < max; i++) {
      html += i < anzahl ? "★" : '<span class="leer">★</span>';
    }
    return html + "</span>";
  }

  // ---------- Antworten mitschreiben (für "Meine Antworten" / PDF für Lehrkräfte) ----------
  // Jede gespielte Runde wird nur auf diesem Gerät gespeichert (localStorage "antworten"):
  // { id, spiel, klasse, stufe, stufeName, start, ende, sterne, aufgaben: [{ frage, loesung, versuche: [{ antwort, richtig }], aufgeloest }] }
  // Gespeichert wird nach jedem Schritt, damit auch abgebrochene Runden in der Liste stehen.

  const PROTOKOLL_MAX = 300;

  function protokollLesen() {
    const liste = speicherLesen("antworten", []);
    return Array.isArray(liste) ? liste : [];
  }

  function protokollLeeren() {
    speicherSchreiben("antworten", []);
  }

  function kurz(text, max) {
    const t = String(text == null ? "" : text).replace(/\s+/g, " ").trim();
    return t.length > (max || 400) ? t.slice(0, (max || 400) - 1) + "…" : t;
  }

  // Startet eine Runde. info: { spiel, klasse, stufe, stufeName }
  function protokollRunde(info) {
    const runde = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      spiel: info.spiel,
      klasse: Number(info.klasse),
      stufe: info.stufe,
      stufeName: kurz(info.stufeName || "", 80),
      start: new Date().toISOString(),
      ende: null,
      sterne: null,
      aufgaben: []
    };
    function sichern() {
      const liste = protokollLesen().filter(function (r) { return r.id !== runde.id; });
      // Leere, abgebrochene Runden nicht aufheben
      if (runde.aufgaben.length || runde.ende) liste.push(runde);
      speicherSchreiben("antworten", liste.slice(-PROTOKOLL_MAX));
    }
    function aktuelle() { return runde.aufgaben[runde.aufgaben.length - 1]; }
    return {
      // Neue Aufgabe: Fragetext und richtige Lösung (als Text)
      aufgabe: function (frage, loesung) {
        runde.aufgaben.push({ frage: kurz(frage), loesung: kurz(loesung == null ? "" : loesung, 600), versuche: [], aufgeloest: false });
        sichern();
      },
      // Ein Versuch des Kindes; antwort darf fehlen (dann nur richtig/falsch)
      versuch: function (antwort, richtig) {
        const a = aktuelle();
        if (!a) return;
        a.versuche.push({ antwort: antwort == null ? null : kurz(antwort, 600), richtig: !!richtig });
        sichern();
      },
      // Nach dem zweiten Fehler wurde die Lösung gezeigt
      aufgeloest: function () {
        const a = aktuelle();
        if (a) { a.aufgeloest = true; sichern(); }
      },
      // Runde fertig gespielt
      ende: function (sterne) {
        runde.ende = new Date().toISOString();
        runde.sterne = sterne;
        sichern();
      }
    };
  }

  // ---------- Farben der Wortarten (je Schule verschieden, daher einstellbar) ----------

  const FARBPALETTE = [
    { name: "Blau", wert: "#2f6fd6" },
    { name: "Rot", wert: "#d33a2c" },
    { name: "Grün", wert: "#2e8b3e" },
    { name: "Gelb", wert: "#e0a800" },
    { name: "Orange", wert: "#e07a2f" },
    { name: "Lila", wert: "#8a4fbf" },
    { name: "Braun", wert: "#8b5a2b" },
    { name: "Grau", wert: "#6b6b75" },
    { name: "Pink", wert: "#d6458f" },
    { name: "Türkis", wert: "#169c9c" }
  ];

  function farbenLesen(standard) {
    return Object.assign({}, standard, speicherLesen("farben", {}));
  }

  function farbeSpeichern(wortart, farbe) {
    const farben = speicherLesen("farben", {});
    farben[wortart] = farbe;
    speicherSchreiben("farben", farben);
  }

  function farbenZuruecksetzen() {
    speicherSchreiben("farben", {});
  }

  function farbName(wert) {
    const eintrag = FARBPALETTE.find(function (f) { return f.wert === wert; });
    return eintrag ? eintrag.name : "";
  }

  // Baut einen Einstellungsdialog für die Farben der übergebenen Wortarten.
  // wortarten: { nomen: { name: "Nomen", farbe: "#..." }, ... }
  function farbDialog(wortarten, beiAenderung) {
    const dialog = document.createElement("dialog");
    dialog.className = "einstellungen";
    document.body.appendChild(dialog);

    function zeichnen() {
      const farben = farbenLesen(standardFarben(wortarten));
      let html = "<h2>Farben der Wortarten</h2>" +
        "<p>Stellt die Farben so ein, wie ihr sie in der Schule benutzt.</p>";
      Object.keys(wortarten).forEach(function (id) {
        html += "<div><strong>" + wortarten[id].name + "</strong></div>" +
          '<div class="farbwahl" role="group" aria-label="Farbe für ' + wortarten[id].name + '">';
        FARBPALETTE.forEach(function (f) {
          html += '<button type="button" data-wortart="' + id + '" data-farbe="' + f.wert + '"' +
            ' aria-pressed="' + (farben[id] === f.wert) + '" title="' + f.name + '"' +
            ' aria-label="' + f.name + '" style="background:' + f.wert + '"></button>';
        });
        html += "</div>";
      });
      html += '<p><button type="button" class="knopf klein" data-aktion="zuruecksetzen">Zurücksetzen</button> ' +
        '<button type="button" class="knopf haupt" data-aktion="schliessen">Fertig</button></p>';
      dialog.innerHTML = html;
    }

    dialog.addEventListener("click", function (e) {
      const ziel = e.target.closest("button");
      if (!ziel) return;
      if (ziel.dataset.farbe) {
        farbeSpeichern(ziel.dataset.wortart, ziel.dataset.farbe);
      } else if (ziel.dataset.aktion === "zuruecksetzen") {
        farbenZuruecksetzen();
      } else if (ziel.dataset.aktion === "schliessen") {
        dialog.close();
        return;
      }
      zeichnen();
      if (beiAenderung) beiAenderung();
    });

    return {
      oeffnen: function () { zeichnen(); dialog.showModal(); }
    };
  }

  function standardFarben(wortarten) {
    const ergebnis = {};
    Object.keys(wortarten).forEach(function (id) { ergebnis[id] = wortarten[id].farbe; });
    return ergebnis;
  }

  // ---------- Vorlesen ----------
  // Zuerst mitgelieferte Aufnahmen (audio/, natürliche Piper-Stimmen, überall gleich).
  // Klasse 1 und 2 hören eigene, langsamere Aufnahmen (audio/de-langsam/).
  // Gibt es für einen Satz keine Aufnahme (z. B. Zufallszahlen), wird er aus Bausteinen
  // (Zahlen, Rechenzeichen, Wortgruppen) zusammengesetzt. Erst wenn auch das fehlt,
  // spricht die Stimme des Browsers – die klingt je nach Computer sehr unterschiedlich.

  // Prüfsumme cyrb53 über "sprache|text" – gleiche Rechnung wie werkzeuge/stimmen/erzeugen.py
  function kennung(sprache, text) {
    const s = sprache + "|" + text;
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < s.length; i++) {
      const ch = s.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
    h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507);
    h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  }

  // Emojis (Bilder im Text, z. B. "🏠 Haus") werden nicht mitgesprochen
  const EMOJI = /\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}\u{1F3FB}-\u{1F3FF}\uFE0F\u200D\u20E3]/gu;
  function textNormal(text) {
    let t = String(text == null ? "" : text);
    if (t.search(EMOJI) >= 0) t = t.replace(EMOJI, "").replace(/\s+([.,!?:])/g, "$1");
    return t.replace(/\s+/g, " ").trim();
  }

  // Langsam und deutlich für Klasse 1 und 2
  const LANGSAM_BIS_KLASSE = 2;
  function langsam() { return figurKlasse <= LANGSAM_BIS_KLASSE; }

  // Verzeichnis der Aufnahmen: { de: Set, en: Set, "de-langsam": Set }
  let aufnahmen = null;
  const aufnahmenBereit = fetch(BASE + "audio/index.json").then(function (r) {
    return r.ok ? r.json() : null;
  }).then(function (j) {
    if (!j) return null;
    aufnahmen = { de: new Set(j.de || []), en: new Set(j.en || []), "de-langsam": new Set(j["de-langsam"] || []) };
    setTimeout(function () { aufnahmenVorladen(j); }, 4000);
    return aufnahmen;
  }).catch(function () { return null; });

  function aufnahmeIn(ordner, sprache, text) {
    if (!aufnahmen || !aufnahmen[ordner]) return null;
    const id = kennung(sprache, text);
    return aufnahmen[ordner].has(id) ? BASE + "audio/" + ordner + "/" + id + ".ogg" : null;
  }

  // Adresse der Aufnahme (Klasse 1 und 2: zuerst die langsame) oder null
  function aufnahmeAdresse(sprache, text) {
    sprache = sprache || "de";
    text = textNormal(text);
    return (sprache === "de" && langsam() && aufnahmeIn("de-langsam", sprache, text)) || aufnahmeIn(sprache, sprache, text);
  }

  // Bausteine eines Satzes: Zahlen, Rechenzeichen und Wörter in „…“ einzeln, Wortgruppen dazwischen
  // (bis zum nächsten Komma) am Stück.
  // Gleiche Regel wie in werkzeuge/stimmen/texte-sammeln.js.
  const ZEICHEN = { "+": "plus", "−": "minus", "-": "minus", "=": "gleich", "<": "kleiner als", ">": "größer als", "·": "mal", "€": "Euro" };
  function bausteine(satz) {
    const teile = [];
    textNormal(satz).split(/(\d+(?:[.,]\d+)*|(?<=^|\s)[+−\-=<>·?€](?=\s|$)|[„“]|,\s|(?<=:)\s)/).forEach(function (t) {
      t = t.trim();
      if (ZEICHEN[t]) teile.push(ZEICHEN[t]);
      else if (/^\d/.test(t)) teile.push(t);
      else { t = t.replace(/^[\s,.;:!?…]+/, "").replace(/[.,;]+$/, "").trim(); if (/\p{L}/u.test(t)) teile.push(t); }
    });
    return teile;
  }

  // Alle Aufnahmen im Hintergrund für den Offline-Betrieb speichern (nur einmal pro Sitzung)
  function aufnahmenVorladen(j) {
    if (!("caches" in window) || !navigator.onLine) return;
    try { if (sessionStorage.getItem(SPEICHER_PREFIX + "audioGeladen" + (langsam() ? "Langsam" : ""))) return; } catch (e) { /* weiter */ }
    // Klasse 1 und 2 brauchen nur die langsamen Aufnahmen, die anderen Klassen nur die normalen.
    // Schon gespeicherte Aufnahmen der anderen Gruppe bleiben erhalten (ein Laptop für mehrere Klassen).
    const ordner = ["de", "en", "de-langsam"];
    const laden = langsam() ? ["de-langsam"] : ["de", "en"];
    const adressen = [], gewollt = new Set();
    ordner.forEach(function (o) {
      (j[o] || []).forEach(function (id) {
        const a = new URL(BASE + "audio/" + o + "/" + id + ".ogg", location.href).href;
        gewollt.add(a);
        if (laden.indexOf(o) >= 0) adressen.push(a);
      });
    });
    caches.open("knobelkiste-audio").then(function (cache) {
      return cache.keys().then(function (vorhanden) {
        const da = new Set(vorhanden.map(function (r) { return r.url; }));
        vorhanden.forEach(function (r) { if (!gewollt.has(r.url)) cache.delete(r); });
        const fehlt = adressen.filter(function (a) { return !da.has(a); });
        function naechste() {
          const a = fehlt.shift();
          if (!a) return Promise.resolve();
          return fetch(a).then(function (r) { if (r.ok) return cache.put(a, r); }).catch(function () {}).then(naechste);
        }
        return Promise.all([naechste(), naechste(), naechste()]);
      });
    }).then(function () {
      try { sessionStorage.setItem(SPEICHER_PREFIX + "audioGeladen" + (langsam() ? "Langsam" : ""), "1"); } catch (e) { /* egal */ }
    }).catch(function () {});
  }

  // Stimmen des Browsers je Sprache ("de" oder "en"), werden beim ersten Bedarf gesucht
  const stimmenCache = {};

  function stimmeSuchen(sprache) {
    sprache = sprache || "de";
    if (!("speechSynthesis" in window)) return null;
    // Natürlich klingende Stimmen (Microsoft "Natural", Apple) vor einfachen wie eSpeak; Online-Stimmen nur, wenn es keine andere gibt
    const stimmen = speechSynthesis.getVoices().filter(function (s) { return s.lang && s.lang.toLowerCase().replace("_", "-").indexOf(sprache) === 0; });
    const bevorzugt = { de: ["de-DE"], en: ["en-GB", "en-US"] }[sprache] || [];
    function punkte(s) {
      const name = s.name || "";
      let p = 0;
      const l = bevorzugt.indexOf(s.lang.replace("_", "-"));
      if (l >= 0) p += 10 - l;
      if (/natural|online|neural|premium|enhanced|google|siri|anna|helena|katja|hedda/i.test(name)) p += 20;
      if (/espeak|festival|mbrola|pico/i.test(name)) p -= 20;
      // Stimmen auf dem Gerät vor Online-Stimmen (Chrome/Edge): sonst geht der Text an Google bzw. Microsoft
      if (s.localService === false) p -= 100;
      return p;
    }
    const stimme = stimmen.slice().sort(function (a, b) { return punkte(b) - punkte(a); })[0] || null;
    stimmenCache[sprache] = stimme;
    return stimme;
  }

  function browserStimmeVorhanden(beiVerfuegbar, sprache) {
    if (!("speechSynthesis" in window)) { beiVerfuegbar(false); return; }
    if (stimmeSuchen(sprache)) { beiVerfuegbar(true); return; }
    let erledigt = false;
    speechSynthesis.addEventListener("voiceschanged", function () {
      if (erledigt) return;
      if (stimmeSuchen(sprache)) { erledigt = true; beiVerfuegbar(true); }
    });
    setTimeout(function () {
      if (!erledigt) { erledigt = true; beiVerfuegbar(!!stimmeSuchen(sprache)); }
    }, 1500);
  }

  // Ruft beiVerfuegbar(true/false) auf, sobald klar ist, ob vorgelesen werden kann (Standard: Deutsch).
  // Mit Aufnahmen geht das auch auf Computern ohne eigene Stimme.
  function vorlesenPruefen(beiVerfuegbar, sprache) {
    sprache = sprache || "de";
    aufnahmenBereit.then(function (a) {
      if (a && a[sprache] && a[sprache].size) beiVerfuegbar(true);
      else browserStimmeVorhanden(beiVerfuegbar, sprache);
    });
  }

  let laufendeAufnahme = null;

  function anhalten() {
    if (laufendeAufnahme) { laufendeAufnahme.pause(); laufendeAufnahme = null; }
    if ("speechSynthesis" in window) speechSynthesis.cancel();
  }

  function browserVorlesen(text, sprache, danach) {
    if (!("speechSynthesis" in window)) { if (danach) danach(); return; }
    const aeusserung = new SpeechSynthesisUtterance(text);
    aeusserung.lang = sprache === "en" ? "en-GB" : "de-DE";
    const stimme = stimmenCache[sprache] || stimmeSuchen(sprache);
    if (stimme) aeusserung.voice = stimme;
    aeusserung.rate = langsam() ? 0.75 : sprache === "en" ? 0.85 : 0.9;
    if (danach) aeusserung.onend = function () { danach(); };
    speechSynthesis.speak(aeusserung);
  }

  // Längere Hinweise werden in Sätze geteilt, damit Tipps aus Satz-Aufnahmen zusammengesetzt werden können
  // ("Noch nicht." + Tipp). Gleiche Regel wie in werkzeuge/stimmen/texte-sammeln.js.
  function saetze(text) {
    return textNormal(text).split(/(?<=[.!?])\s+(?=[A-ZÄÖÜ„"])/).filter(Boolean);
  }

  function aufnahmenAbspielen(adressen, sprache, ersatzText, danach) {
    const adresse = adressen.shift();
    if (!adresse) { if (danach) danach(); return; }
    const ton = new Audio(adresse);
    // Fehlt in Klasse 1 und 2 eine langsame Aufnahme, wird die normale etwas langsamer abgespielt
    if (langsam() && adresse.indexOf("/audio/de/") >= 0) {
      ton.preservesPitch = true;
      ton.playbackRate = 0.85;
    }
    laufendeAufnahme = ton;
    ton.addEventListener("ended", function () {
      if (laufendeAufnahme === ton) aufnahmenAbspielen(adressen, sprache, ersatzText, danach);
    });
    ton.play().catch(function () {
      if (laufendeAufnahme === ton) { laufendeAufnahme = null; browserVorlesen(ersatzText, sprache, danach); }
    });
  }

  // Liest einen Text vor. Mit danach() lassen sich mehrere Texte nacheinander sprechen.
  function vorlesen(text, sprache, danach) {
    sprache = sprache || "de";
    text = textNormal(text);
    anhalten();
    let adressen = [aufnahmeAdresse(sprache, text)];
    if (!adressen[0]) {
      // Satz für Satz, und Sätze ohne Aufnahme aus Bausteinen
      adressen = [];
      const ok = saetze(text).every(function (satz) {
        const a = aufnahmeAdresse(sprache, satz);
        if (a) { adressen.push(a); return true; }
        if (sprache !== "de") return false;
        const teile = bausteine(satz).map(function (t) { return aufnahmeAdresse(sprache, t); });
        if (!teile.length || teile.indexOf(null) >= 0) return false;
        adressen = adressen.concat(teile);
        return true;
      });
      if (!ok || !adressen.length) { browserVorlesen(text, sprache, danach); return; }
    }
    aufnahmenAbspielen(adressen, sprache, text, danach);
  }

  // Mehrere Texte nacheinander vorlesen
  function vorlesenFolge(texte, sprache) {
    const liste = texte.filter(Boolean);
    function naechster() { const t = liste.shift(); if (t) vorlesen(t, sprache, naechster); }
    naechster();
  }

  // ---------- Maskottchen (Familie Knobelkiste) ----------
  // Pro Klasse eine eigene Figur. Namen, Klassen und Farben stehen in
  // gemeinsam/maskottchen/familie.json; hier wird nur ausgewählt und angezeigt.
  // Im Text zeigt <span data-figur="name"></span> den Namen (oder "vollerName").

  let figurKlasse = Number(parameter("klasse", "4"));
  const familieBereit = ladeJSON("gemeinsam/maskottchen/familie.json").catch(function () { return null; });

  function figurFuer(familie, klasse) {
    if (!familie) return { id: "kiki", name: "Kiki", vollerName: "Kiki Knobelkiste" };
    const ids = Object.keys(familie.figuren);
    const id = ids.find(function (i) { return familie.figuren[i].klassen.indexOf(klasse) >= 0; }) || familie.standard;
    return Object.assign({ id: id }, familie.figuren[id]);
  }

  function figurZeigen(klasse) {
    if (klasse) figurKlasse = Number(klasse);
    // Links zu "Meine Antworten" bekommen die Klasse mit (für den Zurück-Link)
    document.querySelectorAll("a[data-antworten]").forEach(function (a) {
      a.href = BASE + "antworten.html?klasse=" + figurKlasse;
    });
    return familieBereit.then(function (familie) {
      const f = figurFuer(familie, figurKlasse);
      const wurzel = document.documentElement.style;
      ["denkt", "freut", "erklaert"].forEach(function (pose) {
        wurzel.setProperty("--figur-" + pose, 'url("' + BASE + "gemeinsam/maskottchen/" + f.id + "-" + pose + '.svg")');
      });
      document.querySelectorAll("[data-figur]").forEach(function (el) {
        el.textContent = f[el.dataset.figur] || f.name;
      });
      document.querySelectorAll("img[data-figur-bild]").forEach(function (img) {
        img.src = BASE + "gemeinsam/maskottchen/" + f.id + "-" + img.dataset.figurBild + ".svg";
        img.alt = f.vollerName;
      });
      return f;
    });
  }

  // Die Figur spricht: Antippen einer Sprechblase liest den Hinweis vor.
  document.addEventListener("click", function (e) {
    const blase = e.target.closest && e.target.closest(".hinweis, .r-hinweis, .kiki-blase");
    if (blase && !document.documentElement.classList.contains("ohne-stimme")) vorlesen(blase.textContent);
  });
  vorlesenPruefen(function (ok) { document.documentElement.classList.toggle("ohne-stimme", !ok); });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { figurZeigen(); });
  } else {
    figurZeigen();
  }

  // ---------- Impressum und Datenschutz ----------
  // Jede Seite bekommt unten die Links (Infos für Erwachsene, Impressum, Datenschutz), außer sie hat schon eigene (data-rechtliches).

  function rechtlichesEinfuegen() {
    if (document.querySelector("[data-rechtliches]")) return;
    const fuss = document.createElement("footer");
    fuss.className = "rechtliches nicht-drucken";
    fuss.setAttribute("data-rechtliches", "");
    fuss.innerHTML = '<a href="' + BASE + 'willkommen.html">Infos für Erwachsene</a> · <a href="' + BASE + 'impressum.html">Impressum</a> · <a href="' + BASE + 'datenschutz.html">Datenschutz</a>';
    document.body.appendChild(fuss);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", rechtlichesEinfuegen);
  } else {
    rechtlichesEinfuegen();
  }

  // ---------- Offline-Betrieb ----------

  if ("serviceWorker" in navigator && location.protocol === "https:") {
    navigator.serviceWorker.register(BASE + "sw.js", { scope: BASE }).catch(function () {});
  }

  window.Knobelkiste = {
    BASE: BASE,
    ladeJSON: ladeJSON,
    parameter: parameter,
    zufallMitStartwert: zufallMitStartwert,
    mischen: mischen,
    sterneLesen: sterneLesen,
    sterneSpeichern: sterneSpeichern,
    sterneHtml: sterneHtml,
    protokollRunde: protokollRunde,
    protokollLesen: protokollLesen,
    protokollLeeren: protokollLeeren,
    textNormal: textNormal,
    farbenLesen: farbenLesen,
    farbName: farbName,
    standardFarben: standardFarben,
    farbDialog: farbDialog,
    vorlesenPruefen: vorlesenPruefen,
    vorlesen: vorlesen,
    vorlesenFolge: vorlesenFolge,
    anhalten: anhalten,
    aufnahmeAdresse: aufnahmeAdresse,
    figurZeigen: figurZeigen
  };
})();
