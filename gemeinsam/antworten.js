/*
 * Knobelkiste – "Meine Antworten".
 * Zeigt die Runden, die auf diesem Gerät gespielt wurden (gemeinsam/app.js schreibt sie mit),
 * und erstellt daraus ein PDF für die Lehrkraft. Alles bleibt auf dem Gerät.
 *
 * Bewertung je Aufgabe:
 *   beim ersten Versuch richtig = 2 Punkte, später richtig = 1 Punkt, Lösung gezeigt = 0 Punkte.
 * Sterne wie in den Spielen: 3 = kein Fehlversuch, 2 = 1–2 Fehlversuche, 1 = mehr.
 */
(async function () {
  "use strict";
  const K = window.Knobelkiste;
  const $ = function (id) { return document.getElementById(id); };
  const klasse = Number(K.parameter("klasse", "0")) || null;

  if (klasse) {
    $("zurueck").href = "index.html#klasse-" + klasse;
    K.figurZeigen(klasse);
  }

  let katalog = { spiele: [], faecher: {} };
  try { katalog = await K.ladeJSON("katalog.json"); } catch (e) { /* Titel fehlen dann, Rest geht */ }

  const NAME_SCHLUESSEL = "knobelkiste.antwortenName";

  // ---------- Daten aufbereiten ----------

  function spielInfo(id) {
    const s = katalog.spiele.find(function (x) { return x.id === id; }) || {};
    const fach = katalog.faecher[s.fach] || {};
    return { titel: s.titel || id, fachId: s.fach || "", fach: fach.name || "", farbe: fach.farbe || "#888" };
  }

  // Ergebnis einer Aufgabe: "sofort", "spaeter" oder "loesung"
  function ergebnis(a) {
    const erster = a.versuche.findIndex(function (v) { return v.richtig; });
    if (a.aufgeloest || erster < 0) return "loesung";
    return erster === 0 ? "sofort" : "spaeter";
  }
  const PUNKTE = { sofort: 2, spaeter: 1, loesung: 0 };
  const ERGEBNIS_TEXT = { sofort: "sofort richtig", spaeter: "später richtig", loesung: "Lösung gezeigt" };

  function auswerten(r) {
    const aufgaben = r.aufgaben.filter(function (a) { return a.versuche.length || a.aufgeloest; });
    const z = { sofort: 0, spaeter: 0, loesung: 0 };
    aufgaben.forEach(function (a) { a.ergebnis = ergebnis(a); z[a.ergebnis]++; });
    const punkte = z.sofort * 2 + z.spaeter;
    const max = aufgaben.length * 2;
    return Object.assign({}, r, spielInfo(r.spiel), {
      liste: aufgaben, anzahl: aufgaben.length, zaehler: z, punkte: punkte, max: max,
      prozent: max ? Math.round(punkte / max * 100) : 0
    });
  }

  function imZeitraum(r, zeitraum) {
    if (zeitraum === "alle") return true;
    const d = new Date(r.start);
    const jetzt = new Date();
    if (zeitraum === "heute") return d.toDateString() === jetzt.toDateString();
    return jetzt - d < 7 * 24 * 3600 * 1000;
  }

  function auswahl() {
    const zeitraum = $("an-zeitraum").value;
    const fach = $("an-fach").value;
    const runden = K.protokollLesen()
      .filter(function (r) { return imZeitraum(r, zeitraum); })
      .map(auswerten)
      .filter(function (r) { return r.anzahl > 0 && (!fach || r.fachId === fach); });
    const summe = { runden: runden.length, anzahl: 0, sofort: 0, spaeter: 0, loesung: 0, punkte: 0, max: 0 };
    runden.forEach(function (r) {
      summe.anzahl += r.anzahl; summe.punkte += r.punkte; summe.max += r.max;
      ["sofort", "spaeter", "loesung"].forEach(function (k) { summe[k] += r.zaehler[k]; });
    });
    summe.prozent = summe.max ? Math.round(summe.punkte / summe.max * 100) : 0;
    return { runden: runden, summe: summe, zeitraum: zeitraum, fach: fach };
  }

  // ---------- Text-Helfer ----------

  function zwei(n) { return (n < 10 ? "0" : "") + n; }
  function datum(iso) { const d = new Date(iso); return zwei(d.getDate()) + "." + zwei(d.getMonth() + 1) + "." + d.getFullYear(); }
  function uhrzeit(iso) { const d = new Date(iso); return zwei(d.getHours()) + ":" + zwei(d.getMinutes()); }

  function zeitraumText(z) {
    const heute = datum(new Date().toISOString());
    if (z === "heute") return "Heute, " + heute;
    if (z === "woche") return datum(new Date(Date.now() - 6 * 24 * 3600 * 1000).toISOString()) + " bis " + heute;
    return "Alle gespeicherten Runden";
  }

  function sterneText(n) { return n ? n + " von 3" : "–"; }

  function stufeText(r) {
    return (r.stufe != null ? r.stufe + ": " : "") + (r.stufeName || "");
  }

  function versuchText(v) {
    return v.antwort == null || v.antwort === "" ? (v.richtig ? "(richtig)" : "(falsch)") : v.antwort;
  }

  const LEGENDE = "So ist die Auswertung gemacht: Jede Aufgabe gibt 2 Punkte, wenn sie beim ersten Versuch richtig war, " +
    "1 Punkt, wenn sie nach einem Fehlversuch (mit Tipp) richtig war, und 0 Punkte, wenn die Lösung gezeigt wurde. " +
    "Sterne wie im Spiel: 3 = ohne Fehlversuch, 2 = 1 bis 2 Fehlversuche, 1 = mehr als 2 Fehlversuche.";

  // ---------- Anzeige auf der Seite ----------

  function esc(text) {
    const div = document.createElement("div");
    div.textContent = text == null ? "" : String(text);
    return div.innerHTML.replace(/"/g, "&quot;");
  }

  function zeichnen() {
    const d = auswahl();
    const name = $("an-name").value.trim();
    const s = d.summe;
    let html = '<header class="an-kopf"><h2>Meine Antworten</h2><p>Name: <b>' + (name ? esc(name) : "________________") + "</b><br>" +
      "Zeitraum: " + esc(zeitraumText(d.zeitraum)) + (d.fach ? " · Fach: " + esc(katalog.faecher[d.fach].name) : "") + "</p></header>";

    if (!d.runden.length) {
      html += '<p class="an-leer">' + (K.protokollLesen().length
        ? "In diesem Zeitraum gibt es noch keine Antworten. Wähle oben einen anderen Zeitraum oder spiel eine Runde."
        : "Hier ist noch nichts. Spiel eine Runde in einem Spiel, dann stehen deine Antworten hier.") + "</p>";
      $("an-bericht").innerHTML = html;
      $("an-pdf").disabled = true;
      $("an-drucken").disabled = true;
      return;
    }
    $("an-pdf").disabled = false;
    $("an-drucken").disabled = false;

    html += '<div class="an-summe"><div><span class="zahl">' + s.anzahl + "</span> Aufgaben in " + s.runden + (s.runden === 1 ? " Runde" : " Runden") + "</div>" +
      '<div><span class="zahl gut">' + s.sofort + "</span> sofort richtig</div>" +
      '<div><span class="zahl">' + s.spaeter + "</span> später richtig</div>" +
      '<div><span class="zahl schlecht">' + s.loesung + "</span> Lösung gezeigt</div>" +
      '<div><span class="zahl">' + s.prozent + " %</span> der Punkte (" + s.punkte + " von " + s.max + ")</div></div>";

    html += '<h3>Übersicht</h3><div class="an-tabelle-rahmen"><table class="an-tabelle"><thead><tr><th>Wann</th><th>Fach</th><th>Spiel</th><th>Stufe</th>' +
      '<th class="z">Aufgaben</th><th class="z">sofort richtig</th><th class="z">später richtig</th><th class="z">Lösung gezeigt</th><th>Sterne</th><th class="z">Punkte</th></tr></thead><tbody>';
    d.runden.forEach(function (r, i) {
      html += "<tr><td>" + datum(r.start) + "<br>" + uhrzeit(r.start) + "</td>" +
        '<td><span class="an-fach" style="--fachfarbe:' + esc(r.farbe) + '">' + esc(r.fach) + "</span></td>" +
        '<td><a href="#runde-' + i + '">' + esc(r.titel) + "</a><br><small>Klasse " + r.klasse + "</small></td><td>" + esc(stufeText(r)) + "</td>" +
        '<td class="z">' + r.anzahl + '</td><td class="z">' + r.zaehler.sofort + '</td><td class="z">' + r.zaehler.spaeter + '</td><td class="z">' + r.zaehler.loesung + "</td>" +
        "<td>" + (r.ende ? K.sterneHtml(r.sterne) : "<small>nicht beendet</small>") + '</td><td class="z">' + r.punkte + "/" + r.max + "<br><small>" + r.prozent + " %</small></td></tr>";
    });
    html += "</tbody></table></div>";
    html += '<p class="an-legende">' + esc(LEGENDE) + "</p>";

    html += "<h3>Alle Aufgaben</h3>";
    d.runden.forEach(function (r, i) {
      html += '<section class="an-runde" id="runde-' + i + '"><h4>' + esc(r.titel) + " · " + esc(stufeText(r)) + "</h4>" +
        '<p class="an-runde-info">' + esc(r.fach) + ", Klasse " + r.klasse + " · " + datum(r.start) + ", " + uhrzeit(r.start) + " Uhr · " +
        (r.ende ? K.sterneHtml(r.sterne) : "nicht beendet") + " · " + r.punkte + " von " + r.max + " Punkten</p>" +
        '<table class="an-tabelle an-details"><thead><tr><th class="z">Nr.</th><th>Aufgabe</th><th>Antwort</th><th>Lösung</th><th>Ergebnis</th></tr></thead><tbody>';
      r.liste.forEach(function (a, n) {
        html += '<tr><td class="z">' + (n + 1) + "</td><td>" + esc(a.frage) + "</td><td>" +
          a.versuche.map(function (v) { return '<span class="an-versuch ' + (v.richtig ? "gut" : "schlecht") + '">' + (v.richtig ? "✓ " : "✗ ") + esc(versuchText(v)) + "</span>"; }).join("") +
          "</td><td>" + esc(a.loesung) + '</td><td class="an-erg ' + a.ergebnis + '">' + ERGEBNIS_TEXT[a.ergebnis] + "</td></tr>";
      });
      html += "</tbody></table></section>";
    });
    html += '<section class="an-notiz"><b>Bewertung / Notiz der Lehrkraft:</b><div class="linie"></div><div class="linie"></div></section>';
    $("an-bericht").innerHTML = html;
  }

  // ---------- PDF ----------

  let jspdfLaden = null;
  function ladeJsPDF() {
    if (window.jspdf) return Promise.resolve(window.jspdf);
    if (!jspdfLaden) {
      jspdfLaden = new Promise(function (ok, fehler) {
        const s = document.createElement("script");
        s.src = K.BASE + "gemeinsam/jspdf/jspdf.umd.min.js";
        s.onload = function () { ok(window.jspdf); };
        s.onerror = function () { jspdfLaden = null; fehler(new Error("jsPDF nicht geladen")); };
        document.head.appendChild(s);
      });
    }
    return jspdfLaden;
  }

  // Zeichen, die die eingebaute PDF-Schrift (Helvetica, WinAnsi) kann. Alles andere (Emojis, ★, →)
  // wird als kleines Bild gezeichnet, damit z. B. Bild-Antworten aus Klasse 1 im PDF zu sehen sind.
  const WINANSI = /^[\x20-\x7E\xA0-\xFF€‚ƒ„…†‡‰Š‹ŒŽ‘’“”•–—™š›œžŸ]$/;
  function graphemes(text) {
    if (window.Intl && Intl.Segmenter) return Array.from(new Intl.Segmenter("de", { granularity: "grapheme" }).segment(text), function (s) { return s.segment; });
    return Array.from(text);
  }

  const bildCache = {};
  function zeichenBild(z, farbe) {
    const key = z + "|" + farbe;
    if (!bildCache[key]) {
      const c = document.createElement("canvas");
      c.width = c.height = 96;
      const g = c.getContext("2d");
      g.fillStyle = farbe;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.font = '76px "Noto Color Emoji", "Apple Color Emoji", "Segoe UI Emoji", Andika, sans-serif';
      g.fillText(z, 48, 54);
      bildCache[key] = c.toDataURL("image/png");
    }
    return bildCache[key];
  }

  function pdfErstellen(jspdf, d, name) {
    const doc = new jspdf.jsPDF({ unit: "mm", format: "a4" });
    const RAND = 14, BREITE = 182, UNTEN = 284;
    const PT = 0.3528; // 1 pt in mm
    let y = RAND;

    function farbeSetzen(hex) {
      const n = parseInt(hex.slice(1), 16);
      doc.setTextColor((n >> 16) & 255, (n >> 8) & 255, n & 255);
    }

    // Text in Stücke (Wörter, Leerzeichen, Bild-Zeichen) teilen und auf Zeilen verteilen
    function zeilen(text, breite, groesse, fett) {
      doc.setFont("helvetica", fett ? "bold" : "normal");
      doc.setFontSize(groesse);
      const bildBreite = groesse * PT * 1.05;
      const stuecke = [];
      String(text).split(/(\s+)/).forEach(function (wort) {
        if (!wort) return;
        if (/^\s+$/.test(wort)) { stuecke.push({ leer: true, b: doc.getTextWidth(" ") }); return; }
        let puffer = "";
        const teil = [];
        graphemes(wort).forEach(function (z) {
          if (WINANSI.test(z)) { puffer += z; return; }
          if (/^[\uFE0F\u200D]$/.test(z)) return;
          if (puffer) { teil.push({ t: puffer, b: doc.getTextWidth(puffer) }); puffer = ""; }
          teil.push({ bild: z, b: bildBreite });
        });
        if (puffer) teil.push({ t: puffer, b: doc.getTextWidth(puffer) });
        stuecke.push({ teile: teil, b: teil.reduce(function (s, x) { return s + x.b; }, 0) });
      });
      const ergebnis = [];
      let zeile = [], x = 0;
      stuecke.forEach(function (s) {
        if (s.leer) { if (zeile.length) { zeile.push(s); x += s.b; } return; }
        if (x + s.b > breite && zeile.length) {
          while (zeile.length && zeile[zeile.length - 1].leer) zeile.pop();
          ergebnis.push(zeile); zeile = []; x = 0;
        }
        // Sehr lange Wörter hart umbrechen
        if (s.b > breite) {
          s.teile.forEach(function (t) {
            if (t.bild) { if (x + t.b > breite) { ergebnis.push(zeile); zeile = []; x = 0; } zeile.push({ teile: [t], b: t.b }); x += t.b; return; }
            graphemes(t.t).forEach(function (z) {
              const b = doc.getTextWidth(z);
              if (x + b > breite) { ergebnis.push(zeile); zeile = []; x = 0; }
              zeile.push({ teile: [{ t: z, b: b }], b: b }); x += b;
            });
          });
          return;
        }
        zeile.push(s); x += s.b;
      });
      if (zeile.length) ergebnis.push(zeile);
      return { zeilen: ergebnis.length ? ergebnis : [[]], groesse: groesse, fett: fett, hoehe: groesse * PT * 1.25 };
    }

    // Zeichnet vorbereitete Zeilen ab (x, yOben)
    function textZeichnen(z, x, yOben, farbe) {
      doc.setFont("helvetica", z.fett ? "bold" : "normal");
      doc.setFontSize(z.groesse);
      farbeSetzen(farbe || "#2b2b33");
      z.zeilen.forEach(function (zeile, i) {
        const grund = yOben + i * z.hoehe + z.groesse * PT * 0.95;
        let px = x;
        zeile.forEach(function (s) {
          if (s.leer) { px += s.b; return; }
          s.teile.forEach(function (t) {
            if (t.bild) {
              const g = z.groesse * PT * 1.05;
              doc.addImage(zeichenBild(t.bild, farbe || "#2b2b33"), "PNG", px, grund - g * 0.82, g, g);
            } else {
              doc.text(t.t, px, grund);
            }
            px += t.b;
          });
        });
      });
      return z.zeilen.length * z.hoehe;
    }

    function absatz(text, groesse, opt) {
      opt = opt || {};
      const z = zeilen(text, opt.breite || BREITE, groesse, opt.fett);
      if (y + z.zeilen.length * z.hoehe > UNTEN) { doc.addPage(); y = RAND; }
      y += textZeichnen(z, opt.x || RAND, y, opt.farbe);
      y += opt.abstand == null ? 1.5 : opt.abstand;
    }

    // Tabelle: spalten [{ titel, breite, rechts? }], zeilen: [[zelle, ...]]; zelle = Text oder [{ text, farbe }]
    function tabelle(spalten, zeilenDaten, groesse) {
      const PAD = 1.4;
      function kopf() {
        const teile = spalten.map(function (s) { return zeilen(s.titel, s.breite - 2 * PAD, groesse, true); });
        const h = Math.max.apply(null, teile.map(function (t) { return t.zeilen.length * t.hoehe; })) + 2 * PAD;
        doc.setFillColor(253, 240, 222);
        doc.rect(RAND, y, BREITE, h, "F");
        let x = RAND;
        teile.forEach(function (t, i) { textZeichnen(t, x + PAD, y + PAD); x += spalten[i].breite; });
        y += h;
      }
      kopf();
      zeilenDaten.forEach(function (zeile, nr) {
        const zellen = zeile.map(function (zelle, i) {
          const absaetze = Array.isArray(zelle) ? zelle : [{ text: zelle }];
          return absaetze.map(function (a) {
            return { z: zeilen(a.text == null ? "" : a.text, spalten[i].breite - 2 * PAD, groesse, a.fett), farbe: a.farbe };
          });
        });
        const h = Math.max.apply(null, zellen.map(function (abs) {
          return abs.reduce(function (s, a) { return s + a.z.zeilen.length * a.z.hoehe; }, 0);
        })) + 2 * PAD;
        if (y + h > UNTEN) { doc.addPage(); y = RAND; kopf(); }
        if (nr % 2 === 1) { doc.setFillColor(250, 247, 240); doc.rect(RAND, y, BREITE, h, "F"); }
        let x = RAND;
        zellen.forEach(function (abs, i) {
          let yy = y + PAD;
          abs.forEach(function (a) { yy += textZeichnen(a.z, x + PAD, yy, a.farbe); });
          x += spalten[i].breite;
        });
        doc.setDrawColor(227, 214, 189);
        doc.setLineWidth(0.2);
        doc.line(RAND, y + h, RAND + BREITE, y + h);
        y += h;
      });
    }

    const s = d.summe;
    const GRUEN = "#2e7d4f", ROT = "#b03a2e", LEISE = "#5d5d6b";

    // Kopf
    absatz("Knobelkiste · Meine Antworten", 18, { fett: true, farbe: "#b85a17", abstand: 3 });
    absatz("Name: " + (name || "______________________________"), 12, { fett: true });
    absatz("Zeitraum: " + zeitraumText(d.zeitraum) + (d.fach ? " · Fach: " + katalog.faecher[d.fach].name : ""), 10);
    absatz("Erstellt am " + datum(new Date().toISOString()) + " um " + uhrzeit(new Date().toISOString()) + " Uhr", 10, { farbe: LEISE, abstand: 4 });

    // Zusammenfassung
    absatz("Zusammenfassung", 13, { fett: true });
    absatz(s.anzahl + " Aufgaben in " + s.runden + (s.runden === 1 ? " Runde" : " Runden") + ":  " +
      s.sofort + " sofort richtig,  " + s.spaeter + " später richtig,  " + s.loesung + " Lösung gezeigt.", 10.5);
    absatz("Punkte: " + s.punkte + " von " + s.max + " (" + s.prozent + " %)", 12, { fett: true, abstand: 1 });
    absatz(LEGENDE, 8.5, { farbe: LEISE, abstand: 5 });

    // Übersicht
    absatz("Übersicht der Runden", 13, { fett: true });
    tabelle([
      { titel: "Wann", breite: 20 }, { titel: "Fach", breite: 19 }, { titel: "Spiel", breite: 30 }, { titel: "Stufe", breite: 29 },
      { titel: "Aufg.", breite: 11 }, { titel: "sofort", breite: 13 }, { titel: "später", breite: 13 }, { titel: "Lösung", breite: 15 },
      { titel: "Sterne", breite: 14 }, { titel: "Punkte", breite: 18 }
    ], d.runden.map(function (r) {
      return [
        datum(r.start).slice(0, 6) + " " + uhrzeit(r.start), r.fach, r.titel + " (Kl. " + r.klasse + ")", stufeText(r),
        String(r.anzahl), [{ text: String(r.zaehler.sofort), farbe: GRUEN }], String(r.zaehler.spaeter), [{ text: String(r.zaehler.loesung), farbe: r.zaehler.loesung ? ROT : null }],
        r.ende ? sterneText(r.sterne) : [{ text: "nicht beendet", farbe: LEISE }],
        r.punkte + "/" + r.max + " " + r.prozent + " %"
      ];
    }), 8.5);
    y += 4;

    // Notiz der Lehrkraft
    if (y + 26 > UNTEN) { doc.addPage(); y = RAND; }
    absatz("Bewertung / Notiz der Lehrkraft:", 10.5, { fett: true, abstand: 8 });
    doc.setDrawColor(150, 150, 150);
    doc.setLineWidth(0.3);
    doc.line(RAND, y, RAND + BREITE, y); y += 8;
    doc.line(RAND, y, RAND + BREITE, y); y += 8;

    // Alle Aufgaben, Runde für Runde
    doc.addPage(); y = RAND;
    absatz("Alle Aufgaben", 15, { fett: true, abstand: 3 });
    d.runden.forEach(function (r) {
      if (y + 30 > UNTEN) { doc.addPage(); y = RAND; }
      absatz(r.titel + " · " + stufeText(r), 11.5, { fett: true, abstand: 0.5 });
      absatz(r.fach + ", Klasse " + r.klasse + " · " + datum(r.start) + ", " + uhrzeit(r.start) + " Uhr · " +
        (r.ende ? "Sterne: " + sterneText(r.sterne) : "nicht beendet") + " · " + r.punkte + " von " + r.max + " Punkten", 9, { farbe: LEISE });
      tabelle([
        { titel: "Nr.", breite: 8 }, { titel: "Aufgabe", breite: 64 }, { titel: "Antwort", breite: 50 },
        { titel: "Lösung", breite: 40 }, { titel: "Ergebnis", breite: 20 }
      ], r.liste.map(function (a, n) {
        return [
          String(n + 1), a.frage,
          a.versuche.length ? a.versuche.map(function (v) { return { text: (v.richtig ? "richtig: " : "falsch: ") + versuchText(v), farbe: v.richtig ? GRUEN : ROT }; }) : "–",
          a.loesung || "–",
          [{ text: ERGEBNIS_TEXT[a.ergebnis], farbe: a.ergebnis === "sofort" ? GRUEN : a.ergebnis === "loesung" ? ROT : null }]
        ];
      }), 8.5);
      y += 6;
    });

    // Fußzeile auf jeder Seite
    const seiten = doc.getNumberOfPages();
    for (let i = 1; i <= seiten; i++) {
      doc.setPage(i);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      farbeSetzen(LEISE);
      doc.text("Knobelkiste · " + (name || "ohne Namen") + " · " + zeitraumText(d.zeitraum), RAND, 292);
      doc.text("Seite " + i + " von " + seiten, RAND + BREITE, 292, { align: "right" });
    }
    return doc;
  }

  function dateiName(name) {
    const n = (name || "").replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/Ä/g, "Ae").replace(/Ö/g, "Oe").replace(/Ü/g, "Ue").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/ß/g, "ss").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const d = new Date();
    return "Antworten-" + (n ? n + "-" : "") + d.getFullYear() + "-" + zwei(d.getMonth() + 1) + "-" + zwei(d.getDate()) + ".pdf";
  }

  $("an-pdf").addEventListener("click", function () {
    const knopf = this;
    const alt = knopf.textContent;
    knopf.disabled = true;
    knopf.textContent = "PDF wird erstellt …";
    ladeJsPDF().then(function (jspdf) {
      const name = $("an-name").value.trim();
      pdfErstellen(jspdf, auswahl(), name).save(dateiName(name));
    }).catch(function () {
      // Ohne Bibliothek (z. B. offline ohne Speicher): Druckansicht, dort "Als PDF speichern" wählen
      window.print();
    }).then(function () {
      knopf.disabled = false;
      knopf.textContent = alt;
    });
  });

  $("an-drucken").addEventListener("click", function () { window.print(); });

  // ---------- Bedienung ----------

  Object.keys(katalog.faecher).forEach(function (id) {
    const o = document.createElement("option");
    o.value = id;
    o.textContent = katalog.faecher[id].name;
    $("an-fach").appendChild(o);
  });

  try { $("an-name").value = localStorage.getItem(NAME_SCHLUESSEL) || ""; } catch (e) { /* egal */ }
  $("an-name").addEventListener("input", function () {
    try { localStorage.setItem(NAME_SCHLUESSEL, this.value); } catch (e) { /* egal */ }
    zeichnen();
  });
  $("an-zeitraum").addEventListener("change", zeichnen);
  $("an-fach").addEventListener("change", zeichnen);

  // Wenn heute nichts gespielt wurde, gleich alles zeigen
  const alle = K.protokollLesen();
  if (alle.length && !alle.some(function (r) { return imZeitraum(r, "heute"); })) $("an-zeitraum").value = "alle";

  $("an-leeren").addEventListener("click", function () {
    $("an-leeren-frage").classList.add("versteckt");
    $("an-leeren-sicher").classList.remove("versteckt");
    $("an-leeren-nein").focus();
  });
  $("an-leeren-nein").addEventListener("click", function () {
    $("an-leeren-sicher").classList.add("versteckt");
    $("an-leeren-frage").classList.remove("versteckt");
  });
  $("an-leeren-ja").addEventListener("click", function () {
    K.protokollLeeren();
    $("an-name").value = "";
    try { localStorage.removeItem(NAME_SCHLUESSEL); } catch (e) { /* egal */ }
    $("an-leeren-sicher").classList.add("versteckt");
    $("an-leeren-frage").classList.remove("versteckt");
    zeichnen();
  });

  zeichnen();
  // Bibliothek schon im Hintergrund holen, damit das PDF sofort kommt
  setTimeout(function () { ladeJsPDF().catch(function () {}); }, 1500);
})();
