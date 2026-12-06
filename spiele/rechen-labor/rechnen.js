/*
 * Rechen-Labor: schriftliche Rechenaufgaben erzeugen und als Rechenkästchen zeigen.
 * Stufen (Art, Stellenzahl) stehen in inhalte/mathe/klasse-N/rechen-labor.json.
 */
(function () {
  "use strict";
  const K = window.Knobelkiste;

  function zahl(r, stellen) {
    const min = Math.pow(10, stellen - 1);
    return min + Math.floor(r() * (9 * min));
  }
  function stellenwahl(r, st) { return st[0] + Math.floor(r() * (st[1] - st[0] + 1)); }

  const ZEICHEN = { plus: "+", minus: "−", mal1: "·", mal2: "·", geteilt: ":" };

  const ARTEN = {
    plus: function (st, r) {
      const a = zahl(r, stellenwahl(r, st)), b = zahl(r, stellenwahl(r, st));
      return { a: a, b: b, op: "plus", ergebnis: a + b };
    },
    minus: function (st, r) {
      let a = zahl(r, stellenwahl(r, st)), b = zahl(r, stellenwahl(r, st));
      if (a < b) { const x = a; a = b; b = x; }
      if (a === b) a += 1111;
      return { a: a, b: b, op: "minus", ergebnis: a - b };
    },
    mal1: function (st, r) {
      const a = zahl(r, stellenwahl(r, st)), b = 2 + Math.floor(r() * 8);
      return { a: a, b: b, op: "mal1", ergebnis: a * b };
    },
    mal2: function (st, r) {
      const a = zahl(r, stellenwahl(r, st));
      let b;
      do { b = 11 + Math.floor(r() * 89); } while (b % 10 === 0);
      return { a: a, b: b, op: "mal2", ergebnis: a * b, teile: [a * Math.floor(b / 10), a * (b % 10)] };
    },
    geteilt: function (st, r) {
      const b = 2 + Math.floor(r() * 8);
      let q;
      do { q = zahl(r, stellenwahl(r, st)); } while (String(q * b).length > st[1]);
      return { a: q * b, b: b, op: "geteilt", ergebnis: q };
    }
  };

  // Eine Rechnung erzeugen; mit "max" (z. B. Klasse 3: bis 1 000) so lange neu, bis alle Zahlen passen
  function rechnung(art, stufe, r) {
    let x;
    for (let i = 0; i < 50; i++) {
      x = ARTEN[art](stufe.stellen, r);
      if (!stufe.max || Math.max(x.a, x.ergebnis) <= stufe.max) break;
    }
    return x;
  }

  function ueberschlag(stufe, r) {
    const arten = stufe.arten || ["plus", "minus", "mal1"];
    const art = arten[Math.floor(r() * arten.length)];
    const x = rechnung(art, stufe, r);
    const e = x.ergebnis;
    const p = Math.pow(10, String(e).length - 2);
    const falsch = K.mischen([e * 10, Math.round(e / 10), e + 3 * p, Math.max(1, e - 3 * p)], r)
      .filter(function (f) { return f !== e && f > 0; }).slice(0, 2);
    return {
      typ: "auswahl",
      frage: "Überschlage: **" + K.zahlText(x.a) + " " + ZEICHEN[art] + " " + K.zahlText(x.b) + "**. Welches Ergebnis kann stimmen?",
      optionen: [e].concat(falsch).map(K.zahlText), loesung: K.zahlText(e),
      erklaerung: "Richtig ist " + K.zahlText(e) + ". Runde die Zahlen und rechne im Kopf, dann siehst du: Das passt."
    };
  }

  function aufgaben(stufe, d, anzahl, zufall) {
    const r = zufall || Math.random;
    const liste = [];
    for (let i = 0; i < anzahl; i++) {
      if (stufe.art === "ueberschlag") { liste.push(ueberschlag(stufe, r)); continue; }
      const x = rechnung(stufe.art, stufe, r);
      liste.push(Object.assign(x, {
        typ: stufe.art === "geteilt" ? "eingabe" : "schriftlich",
        frage: K.zahlText(x.a) + " " + ZEICHEN[x.op] + " " + K.zahlText(x.b) + " = ?",
        loesung: String(x.ergebnis)
      }));
    }
    return liste;
  }

  // ---------- Rechenkästchen fürs Arbeitsblatt ----------
  // Eine Tabellenzeile, Text rechtsbündig; rot = Lösungsziffern
  function zeile(text, breite, klasse, rot) {
    const t = String(text);
    let html = "<tr" + (klasse ? ' class="' + klasse + '"' : "") + ">";
    for (let i = 0; i < breite; i++) {
      const z = t[i - (breite - t.length)];
      const inhalt = z == null || z === " " ? "" : K.escape(z);
      html += "<td>" + (rot && inhalt ? '<span class="loesung-text">' + inhalt + "</span>" : inhalt) + "</td>";
    }
    return html + "</tr>";
  }

  function kaestchen(a, loesung) {
    let html = '<table class="kaestchen">';
    if (a.op === "geteilt") {
      const text = a.a + ":" + a.b + "=";
      const breite = Math.max(11, text.length + String(a.ergebnis).length + 1);
      html += "<tr>";
      for (let i = 0; i < breite; i++) {
        const z = text[i];
        const lz = loesung && i >= text.length ? String(a.ergebnis)[i - text.length] : null;
        html += "<td>" + (z != null ? K.escape(z) : lz != null ? '<span class="loesung-text">' + lz + "</span>" : "") + "</td>";
      }
      html += "</tr>";
      for (let k = 0; k < 5; k++) html += zeile("", breite);
      return html + "</table>";
    }
    const e = String(a.ergebnis);
    if (a.op === "mal1" || a.op === "mal2") {
      const kopf = a.a + "·" + a.b;
      const breite = Math.max(kopf.length, e.length) + 1;
      html += zeile(kopf, breite);
      if (a.op === "mal2") html += zeile(loesung ? a.teile[0] + " " : "", breite, "teil oben", true) + zeile(loesung ? a.teile[1] : "", breite, "teil", true);
      else html += zeile("", breite);
      return html + zeile("", breite, "uebertrag") + zeile(loesung ? e : "", breite, "ergebnis", true) + "</table>";
    }
    const breite = Math.max(String(a.a).length, String(a.b).length + 1, e.length) + 1;
    html += zeile(a.a, breite) + zeile(ZEICHEN[a.op] + " ".repeat(breite - String(a.b).length - 1) + a.b, breite);
    return html + zeile("", breite, "uebertrag") + zeile(loesung ? e : "", breite, "ergebnis", true) + "</table>";
  }

  window.Rechnen = { aufgaben: aufgaben, kaestchen: kaestchen, ZEICHEN: ZEICHEN };
})();
