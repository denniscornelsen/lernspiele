/*
 * Größen-Markt: Umrechnen, Zeitspannen und Sachaufgaben (Spiel und Arbeitsblatt).
 * Einheiten und Sachaufgaben stehen in inhalte/mathe/klasse-N/groessen-markt.json.
 * Einheiten: [groß, klein, Faktor, Kommaschreibweise erlaubt?].
 * In "rechnung" sind + - * / und Klammern erlaubt, dazu die Platzhalter a, b, c.
 */
(function () {
  "use strict";
  const K = window.Knobelkiste;
  const Z = function (n) { return K.zahlText(n); };

  function zz(r, von, bis, schritt) {
    schritt = schritt || 1;
    return von + schritt * Math.floor(r() * (Math.floor((bis - von) / schritt) + 1));
  }

  function komma(wert, faktor) {
    const stellen = String(faktor).length - 1;
    return (wert / faktor).toFixed(stellen).replace(".", ",");
  }

  function umrechnen(st, r) {
    const e = st.einheiten[Math.floor(r() * st.einheiten.length)];
    const gross = e[0], klein = e[1], f = e[2];
    const art = Math.floor(r() * (st.komma && e[3] ? 4 : 3));
    if (art === 0) {
      const n = zz(r, 2, 12);
      return { typ: "eingabe", frage: Z(n) + " " + gross + " = ? " + klein, blattFrage: Z(n) + " " + gross + " = ☐ " + klein, loesung: String(n * f), einheit: klein };
    }
    if (art === 1) {
      const n = zz(r, 1, 9), m = zz(r, 1, f - 1, f >= 100 ? (f >= 1000 ? 50 : 5) : 1);
      return { typ: "eingabe", frage: n + " " + gross + " " + m + " " + klein + " = ? " + klein, blattFrage: n + " " + gross + " " + m + " " + klein + " = ☐ " + klein,
        loesung: String(n * f + m), einheit: klein };
    }
    if (art === 2) {
      const n = zz(r, 2, 15);
      return { typ: "eingabe", frage: Z(n * f) + " " + klein + " = ? " + gross, blattFrage: Z(n * f) + " " + klein + " = ☐ " + gross, loesung: String(n), einheit: gross };
    }
    // Kommaschreibweise
    let w;
    do { w = zz(r, f, 9 * f, f >= 1000 ? 50 : 5); } while (w % f === 0);
    if (r() < 0.5) {
      return { typ: "eingabe", frage: komma(w, f) + " " + gross + " = ? " + klein, blattFrage: komma(w, f) + " " + gross + " = ☐ " + klein, loesung: String(w), einheit: klein };
    }
    return { typ: "eingabe", frage: Z(w) + " " + klein + " = ? " + gross + " (mit Komma)", blattFrage: Z(w) + " " + klein + " = ☐ " + gross,
      loesung: komma(w, f), einheit: gross };
  }

  function uhr(min) { const h = Math.floor(min / 60), m = min % 60; return h + ":" + (m < 10 ? "0" : "") + m + " Uhr"; }

  function zeit(st, r) {
    if (r() < 0.5) {
      const x = umrechnen({ einheiten: st.einheiten, komma: false }, r);
      return x;
    }
    const start = zz(r, 7 * 60, 16 * 60, 5);
    const dauer = zz(r, st.dauer ? st.dauer[0] : 25, st.dauer ? st.dauer[1] : 150, 5); // Klasse 3: kürzere Zeitspannen
    return { typ: "eingabe", frage: "Von " + uhr(start) + " bis " + uhr(start + dauer) + ". Wie viele Minuten sind das?",
      blattFrage: "Von " + uhr(start) + " bis " + uhr(start + dauer) + " sind es ☐ min.", loesung: String(dauer), einheit: "min" };
  }

  function sachaufgabe(d, r, vorlage) {
    const v = vorlage || d.sachaufgaben[Math.floor(r() * d.sachaufgaben.length)];
    const werte = {};
    ["a", "b", "c"].forEach(function (k) { if (v[k]) werte[k] = zz(r, v[k][0], v[k][1], v[k][2]); });
    // Bei Teilaufgaben wird die Ausgangszahl so gewählt, dass es aufgeht
    const anzeige = Object.assign({}, werte);
    if (v.vorher) anzeige.a = K.rechne(v.vorher, werte);
    const text = v.text.replace(/\{([abc])\}/g, function (m, k) { return Z(anzeige[k]); });
    const ergebnis = K.rechne(v.rechnung, werte);
    return { typ: "eingabe", frage: text, loesung: String(ergebnis), einheit: v.einheit, sach: true };
  }

  function aufgaben(stufe, d, anzahl, zufall) {
    const r = zufall || Math.random;
    const liste = [];
    const vorlagen = K.mischen(d.sachaufgaben || [], r);
    const fragen = {};
    for (let i = 0; i < anzahl; i++) {
      let a, versuche = 0;
      do {
        if (stufe.art === "umrechnen") a = umrechnen(stufe, r);
        else if (stufe.art === "zeit") a = zeit(stufe, r);
        else a = sachaufgabe(d, r, vorlagen[i % vorlagen.length]);
      } while (fragen[a.frage] && versuche++ < 10);
      fragen[a.frage] = true;
      liste.push(a);
    }
    return liste;
  }

  window.Groessen = { aufgaben: aufgaben };
})();
