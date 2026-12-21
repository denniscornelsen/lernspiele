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

  // ---------- Klasse 1 und 2: Geld zählen, Uhr lesen, mit dem Lineal messen ----------

  function geldStueck(wert, x, y) {
    const t = wert >= 100 ? wert / 100 + " €" : wert + " ct";
    if (wert >= 500) {
      const farbe = { 500: "#b0bec5", 1000: "#ef9a9a", 2000: "#90caf9", 5000: "#ffcc80" }[wert] || "#c5e1a5";
      return '<g><rect x="' + x + '" y="' + (y - 34) + '" width="120" height="68" rx="6" fill="' + farbe + '" stroke="#37474f" stroke-width="2.5"/>' +
        '<rect x="' + (x + 8) + '" y="' + (y - 26) + '" width="104" height="52" rx="4" fill="none" stroke="#fff" stroke-width="2" opacity="0.8"/>' +
        '<text x="' + (x + 60) + '" y="' + (y + 10) + '" text-anchor="middle" font-size="28" font-weight="700" fill="#263238">' + t + "</text></g>";
    }
    const r = { 1: 16, 2: 18, 5: 21, 10: 20, 20: 22, 50: 25, 100: 24, 200: 27 }[wert];
    const kupfer = wert <= 5, euro = wert >= 100;
    const innen = euro ? (wert === 100 ? "#e0e0e0" : "#f9d64a") : kupfer ? "#d88b4a" : "#f2c94c";
    const aussen = euro ? (wert === 100 ? "#f2c94c" : "#e0e0e0") : innen;
    return '<g><circle cx="' + (x + r) + '" cy="' + y + '" r="' + r + '" fill="' + aussen + '" stroke="#5d4037" stroke-width="2"/>' +
      (euro ? '<circle cx="' + (x + r) + '" cy="' + y + '" r="' + (r - 6) + '" fill="' + innen + '" stroke="#5d4037" stroke-width="1"/>' : "") +
      '<text x="' + (x + r) + '" y="' + (y + 5) + '" text-anchor="middle" font-size="' + (t.length > 4 ? 11 : 13) + '" font-weight="700" fill="#3e2723">' + t + "</text></g>";
  }
  function geldBild(werte) {
    let x = 6, svg = "";
    werte.forEach(function (w) {
      svg += geldStueck(w, x, 45);
      x += w >= 500 ? 128 : 2 * ({ 1: 16, 2: 18, 5: 21, 10: 20, 20: 22, 50: 25, 100: 24, 200: 27 }[w]) + 8;
    });
    return '<svg viewBox="0 0 ' + (x + 4) + ' 90" width="' + Math.round((x + 4) * 1.6) + '" role="img" aria-label="Geld">' + svg + "</svg>";
  }

  function geld(st, r) {
    const sorten = st.geld, euro = st.einheit === "€";
    let werte, summe, n = 0;
    do {
      werte = [];
      const k = zz(r, st.anzahl ? st.anzahl[0] : 2, st.anzahl ? st.anzahl[1] : 4);
      for (let i = 0; i < k; i++) werte.push(sorten[zz(r, 0, sorten.length - 1)]);
      summe = werte.reduce(function (a, b) { return a + b; }, 0);
    } while (summe > st.bis && n++ < 50);
    werte.sort(function (a, b) { return b - a; });
    const loesung = euro ? summe / 100 : summe;
    return { typ: "eingabe", bild: geldBild(werte), frage: "Wie viel Geld ist das?", blattFrage: "Das sind ☐ " + st.einheit + ".", loesung: String(loesung), einheit: st.einheit,
      erklaerung: "Zähle vom größten zum kleinsten: " + werte.map(function (w) { return euro ? w / 100 : w; }).join(" + ") + " = " + loesung + " " + st.einheit + "." };
  }

  const ZAHLWORT = ["zwölf", "eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf"];
  function uhrText(h, m) { return m === 0 ? h + " Uhr" : h + ":" + (m < 10 ? "0" : "") + m + " Uhr"; }
  function uhrWorte(h, m) {
    const nach = ZAHLWORT[h % 12 + 1 > 12 ? 1 : h % 12 + 1];
    if (m === 0) return ZAHLWORT[h % 12] === "eins" ? "ein Uhr" : ZAHLWORT[h % 12] + " Uhr";
    if (m === 30) return "halb " + nach;
    if (m === 15) return "Viertel nach " + ZAHLWORT[h % 12];
    if (m === 45) return "Viertel vor " + nach;
    return "";
  }
  function uhrBild(h, m) {
    let svg = '<svg viewBox="0 0 200 200" width="200" role="img" aria-label="Uhr"><circle cx="100" cy="100" r="92" fill="#fff" stroke="#263238" stroke-width="6"/>';
    for (let i = 0; i < 60; i++) {
      const a = i * 6 * Math.PI / 180, lang = i % 5 === 0;
      svg += '<line x1="' + (100 + Math.sin(a) * (lang ? 76 : 82)).toFixed(1) + '" y1="' + (100 - Math.cos(a) * (lang ? 76 : 82)).toFixed(1) +
        '" x2="' + (100 + Math.sin(a) * 87).toFixed(1) + '" y2="' + (100 - Math.cos(a) * 87).toFixed(1) + '" stroke="#263238" stroke-width="' + (lang ? 3 : 1.2) + '"/>';
    }
    for (let z = 1; z <= 12; z++) {
      const a = z * 30 * Math.PI / 180;
      svg += '<text x="' + (100 + Math.sin(a) * 62).toFixed(1) + '" y="' + (108 - Math.cos(a) * 62).toFixed(1) + '" text-anchor="middle" font-size="22" font-weight="700" fill="#263238">' + z + "</text>";
    }
    const ah = ((h % 12) + m / 60) * 30 * Math.PI / 180, am = m * 6 * Math.PI / 180;
    svg += '<line x1="100" y1="100" x2="' + (100 + Math.sin(ah) * 44).toFixed(1) + '" y2="' + (100 - Math.cos(ah) * 44).toFixed(1) + '" stroke="#1565c0" stroke-width="9" stroke-linecap="round"/>';
    svg += '<line x1="100" y1="100" x2="' + (100 + Math.sin(am) * 72).toFixed(1) + '" y2="' + (100 - Math.cos(am) * 72).toFixed(1) + '" stroke="#e53935" stroke-width="5" stroke-linecap="round"/>';
    return svg + '<circle cx="100" cy="100" r="6" fill="#263238"/></svg>';
  }

  function uhrLesen(st, r) {
    const minuten = st.minuten || [0];
    const h = zz(r, 1, 12), m = minuten[zz(r, 0, minuten.length - 1)];
    const richtig = uhrText(h, m);
    const kandidaten = [];
    const hn = h % 12 + 1, hv = h === 1 ? 12 : h - 1;
    if (m === 30) kandidaten.push(uhrText(hn, 30));
    if (m !== 0 && m % 5 === 0 && h * 5 % 60 !== m) kandidaten.push(uhrText(m / 5 === 0 ? 12 : m / 5, h * 5 % 60)); // Zeiger vertauscht
    kandidaten.push(uhrText(hn, m), uhrText(hv, m));
    minuten.forEach(function (x) { if (x !== m) kandidaten.push(uhrText(h, x)); });
    const falsch = K.mischen(kandidaten.filter(function (k, i, l) { return k !== richtig && l.indexOf(k) === i; }), r).slice(0, 2);
    const worte = uhrWorte(h, m);
    return { typ: "auswahl", bild: uhrBild(h, m), frage: "Wie spät ist es?", optionen: [richtig].concat(falsch), loesung: richtig,
      blattFrage: "Wie spät ist es? Kreuze an.",
      erklaerung: "Der kurze blaue Zeiger zeigt die Stunde, der lange rote Zeiger die Minuten. Es ist " + richtig + (worte && worte !== richtig ? " (" + worte + ")" : "") + "." };
  }

  function lineal(st, r) {
    const bis = st.bis || 15;
    const start = st.verschoben && r() < 0.5 ? zz(r, 1, 4) : 0;
    const laenge = zz(r, 2, bis - start);
    const cm = 36, x0 = 20;
    const dinge = st.dinge || [["der Stift", "#ffb300"], ["das Band", "#e53935"], ["der Strohhalm", "#43a047"], ["der Nagel", "#78909c"]];
    const ding = dinge[zz(r, 0, dinge.length - 1)];
    let svg = '<svg viewBox="0 0 ' + (bis * cm + 2 * x0) + ' 120" width="' + (bis * cm + 2 * x0) + '" role="img" aria-label="Lineal">';
    svg += '<rect x="' + (x0 + start * cm) + '" y="14" width="' + laenge * cm + '" height="22" rx="8" fill="' + ding[1] + '" stroke="#263238" stroke-width="2"/>';
    svg += '<rect x="' + (x0 - 12) + '" y="50" width="' + (bis * cm + 24) + '" height="62" rx="6" fill="#fff8e1" stroke="#8d6e63" stroke-width="2"/>';
    for (let i = 0; i <= bis * 10; i++) {
      const x = x0 + i * cm / 10, lang = i % 10 === 0, mitte = i % 5 === 0;
      svg += '<line x1="' + x + '" y1="50" x2="' + x + '" y2="' + (50 + (lang ? 22 : mitte ? 15 : 9)) + '" stroke="#5d4037" stroke-width="' + (lang ? 2 : 1) + '"/>';
      if (lang) svg += '<text x="' + x + '" y="98" text-anchor="middle" font-size="18" font-weight="700" fill="#3e2723">' + i / 10 + "</text>";
    }
    svg += '<line x1="' + (x0 + start * cm) + '" y1="36" x2="' + (x0 + start * cm) + '" y2="50" stroke="#90a4ae" stroke-dasharray="3 3"/>' +
      '<line x1="' + (x0 + (start + laenge) * cm) + '" y1="36" x2="' + (x0 + (start + laenge) * cm) + '" y2="50" stroke="#90a4ae" stroke-dasharray="3 3"/>';
    const gross = ding[0].charAt(0).toUpperCase() + ding[0].slice(1);
    return { typ: "eingabe", bild: svg + "</svg>", frage: "Wie lang ist " + ding[0] + "?", blattFrage: gross + " ist ☐ cm lang.", loesung: String(laenge), einheit: "cm",
      erklaerung: gross + (start ? " beginnt bei " + start + " und endet bei " + (start + laenge) + ". " + (start + laenge) + " − " + start + " = " + laenge + " cm." :
        " beginnt bei 0 und endet bei " + laenge + ". Es sind " + laenge + " cm.") };
  }

  const KLEIN = { geld: geld, uhr: uhrLesen, lineal: lineal };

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
        if (KLEIN[stufe.art]) a = KLEIN[stufe.art](stufe, r);
        else if (stufe.art === "umrechnen") a = umrechnen(stufe, r);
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
