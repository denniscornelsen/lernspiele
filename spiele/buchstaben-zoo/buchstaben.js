/*
 * Buchstaben-Zoo: Anlaute, Silben, Reime, Lücken und erstes Lesen (Klasse 1 und 2).
 * Wird vom Spiel und vom Arbeitsblatt genutzt (gleiche Blatt-Nr. → gleiche Aufgaben).
 * Wörter mit Bild (Emoji) und Silben stehen in inhalte/deutsch/klasse-N/buchstaben-zoo.json:
 *   { "wort": "Banane", "bild": "🍌", "silben": "Ba-na-ne", "anlaut": "B" }   ("anlaut" nur, wenn es nicht der erste Buchstabe ist, z. B. "Sch")
 * Stufen-Arten: "anlaut", "silben", "trennen", "bildwort", "wortbild", "reim", "luecke", "gemischt" (mit "arten").
 */
(function () {
  "use strict";
  const K = window.Knobelkiste;
  const SELBSTLAUTE = "aeiou";

  function zahl(r, n) { return Math.floor(r() * n); }
  function eins(liste, r) { return liste[zahl(r, liste.length)]; }
  function anlaut(w) { return w.anlaut || w.wort.charAt(0).toUpperCase(); }
  function anzeigeLaut(l) { return l + " " + l.toLowerCase(); }
  function silben(w) { return (w.silben || w.wort).split("-"); }

  // Bild mit Lautsprecher: Das Wort kann angehört werden, ohne es lesen zu müssen
  function bild(w, mitTon) {
    return '<span class="bz-bild" aria-hidden="true">' + K.escape(w.bild) + "</span>" +
      (mitTon ? '<button type="button" class="bz-hoer knopf klein" data-wort="' + K.escape(w.wort) + '" aria-label="Wort anhören">🔊 Anhören</button>' : "");
  }
  function basis(w, mitTon) { return { bild: bild(w, mitTon), blattEmoji: w.bild, wort: w.wort, antwortenLeise: true }; }

  // Wörter ähnlich zum Zielwort (gleicher Anfang, gleiches Ende oder gleich lang) als Ablenker
  function aehnliche(w, d, r, anzahl) {
    const andere = d.woerter.filter(function (x) { return x.wort !== w.wort && x.bild !== w.bild; });
    function punkte(x) {
      let p = 0;
      if (x.wort.charAt(0) === w.wort.charAt(0)) p += 2;
      if (x.wort.slice(-2) === w.wort.slice(-2)) p += 2;
      if (Math.abs(x.wort.length - w.wort.length) <= 1) p += 1;
      return p + r();
    }
    return andere.sort(function (a, b) { return punkte(b) - punkte(a); }).slice(0, anzahl);
  }

  const ARTEN = {
    anlaut: function (st, d, r) {
      const erlaubt = st.anlaute;
      const pool = d.woerter.filter(function (w) { return !erlaubt || erlaubt.indexOf(anlaut(w)) >= 0; });
      const w = eins(pool, r);
      const alle = erlaubt || pool.map(anlaut).filter(function (l, i, l2) { return l2.indexOf(l) === i; });
      const falsch = K.mischen(alle.filter(function (l) { return l !== anlaut(w); }), r).slice(0, 2);
      return Object.assign(basis(w, true), {
        frage: "Womit fängt das Wort an?", sprechen: "Womit fängt " + w.wort + " an?",
        optionen: [anlaut(w)].concat(falsch).map(anzeigeLaut), loesung: anzeigeLaut(anlaut(w)),
        blattFrage: "Anfang: ☐", erklaerung: w.wort + " fängt mit " + anlaut(w) + " an."
      });
    },
    silben: function (st, d, r) {
      const w = eins(d.woerter.filter(function (x) { return x.silben; }), r);
      const n = silben(w).length;
      const max = Math.max(4, n);
      const optionen = [];
      for (let i = 1; i <= max; i++) optionen.push(String(i));
      return Object.assign(basis(w, true), {
        frage: "Wie viele Silben hat das Wort? Klatsche mit!", sprechen: "Wie viele Silben hat " + w.wort + "? Klatsche mit!",
        optionen: optionen, festeReihenfolge: true, loesung: String(n),
        blattFrage: "Silben: ☐", erklaerung: silben(w).join(" – ") + ": " + n + (n === 1 ? " Silbe." : " Silben.")
      });
    },
    trennen: function (st, d, r) {
      const w = eins(d.woerter.filter(function (x) { return silben(x).length >= 2; }), r);
      const richtig = silben(w).join("-");
      // falsche Trennungen: eine Grenze um einen Buchstaben verschieben
      const falsch = [];
      const grenzen = [];
      let pos = 0;
      silben(w).slice(0, -1).forEach(function (s) { pos += s.length; grenzen.push(pos); });
      grenzen.forEach(function (g, i) {
        [-1, 1].forEach(function (v) {
          const neu = grenzen.slice(); neu[i] = g + v;
          if (neu[i] <= 0 || neu[i] >= w.wort.length || neu.some(function (x, j) { return j !== i && x === neu[i]; })) return;
          neu.sort(function (a, b) { return a - b; });
          let t = "", alt = 0;
          neu.forEach(function (x) { t += w.wort.slice(alt, x) + "-"; alt = x; });
          t += w.wort.slice(alt);
          if (t !== richtig && falsch.indexOf(t) < 0) falsch.push(t);
        });
      });
      return Object.assign(basis(w, true), {
        frage: "Wie trennst du **" + w.wort + "** richtig?", sprechen: "Wie trennst du " + w.wort + " richtig?",
        optionen: [richtig].concat(K.mischen(falsch, r).slice(0, 2)), loesung: richtig,
        erklaerung: "Sprich langsam und klatsche: " + silben(w).join(" – ") + "."
      });
    },
    bildwort: function (st, d, r) {
      const w = eins(d.woerter, r);
      return Object.assign(basis(w, false), {
        frage: "Welches Wort passt zum Bild?",
        optionen: [w.wort].concat(aehnliche(w, d, r, 2).map(function (x) { return x.wort; })), loesung: w.wort,
        blattFrage: "Kreuze das passende Wort an.", erklaerung: "Das Bild zeigt: " + w.wort + "."
      });
    },
    wortbild: function (st, d, r) {
      const w = eins(d.woerter, r);
      const a = aehnliche(w, d, r, 2);
      return {
        frage: "Lies das Wort: **" + w.wort + "**. Welches Bild passt?", sprechen: "Lies das Wort. Welches Bild passt?",
        optionen: [w.bild].concat(a.map(function (x) { return x.bild; })), loesung: w.bild, antwortenLeise: true,
        blattFrage: "Lies: **" + w.wort + "**. Kreuze das Bild an.", erklaerung: "Das Wort heißt " + w.wort + "."
      };
    },
    reim: function (st, d, r) {
      const gruppe = eins(d.reime, r);
      const ziel = K.mischen(gruppe, r);
      const finde = function (t) { return d.woerter.find(function (x) { return x.wort === t; }); };
      const w = finde(ziel[0]), passt = finde(ziel[1]);
      const imReim = {};
      d.reime.forEach(function (g) { if (g.indexOf(w.wort) >= 0) g.forEach(function (x) { imReim[x] = true; }); });
      const falsch = K.mischen(d.woerter.filter(function (x) { return !imReim[x.wort] && x.wort.slice(-2) !== w.wort.slice(-2); }), r).slice(0, 2);
      function text(x) { return x.bild + " " + x.wort; }
      return Object.assign(basis(w, true), {
        frage: "Was reimt sich auf **" + w.wort + "**?",
        optionen: [text(passt)].concat(falsch.map(text)), loesung: text(passt), antwortenLeise: false,
        erklaerung: w.wort + " und " + passt.wort + " reimen sich. Sie klingen am Ende gleich."
      });
    },
    luecke: function (st, d, r) {
      // ein Selbstlaut fehlt (nicht in au, ei, eu, ie)
      let w, stelle, n = 0;
      do {
        w = eins(d.woerter, r);
        const t = w.wort.toLowerCase();
        const moeglich = [];
        for (let i = 0; i < t.length; i++) {
          if (SELBSTLAUTE.indexOf(t[i]) < 0) continue;
          if (SELBSTLAUTE.indexOf(t[i - 1] || "") >= 0 || SELBSTLAUTE.indexOf(t[i + 1] || "") >= 0) continue;
          moeglich.push(i);
        }
        stelle = moeglich.length ? eins(moeglich, r) : -1;
      } while (stelle < 0 && n++ < 50);
      const b = w.wort.charAt(stelle);
      const klein = b.toLowerCase();
      const falsch = K.mischen(SELBSTLAUTE.split("").filter(function (x) { return x !== klein; }), r).slice(0, 2);
      const gross = b !== klein;
      const zeige = function (x) { return gross ? x.toUpperCase() : x; };
      return Object.assign(basis(w, true), {
        frage: "Welcher Buchstabe fehlt? **" + w.wort.slice(0, stelle) + " _ " + w.wort.slice(stelle + 1) + "**",
        sprechen: "Welcher Buchstabe fehlt bei " + w.wort + "?",
        optionen: [zeige(klein)].concat(falsch.map(zeige)), loesung: zeige(klein),
        blattFrage: w.wort.slice(0, stelle) + "☐" + w.wort.slice(stelle + 1),
        erklaerung: "Es heißt " + w.wort + ". Es fehlt das " + b + "."
      });
    }
  };

  function aufgaben(stufe, d, anzahl, zufall) {
    const r = zufall || Math.random;
    const arten = stufe.art === "gemischt" ? (stufe.arten || ["anlaut", "silben", "reim", "luecke"]) : [stufe.art];
    const liste = [], gesehen = {};
    for (let v = 0; liste.length < anzahl && v < anzahl * 40; v++) {
      const art = arten[liste.length % arten.length];
      const a = ARTEN[art](stufe, d, r);
      a.typ = "auswahl";
      const id = art + "|" + (a.wort || a.frage);
      if (gesehen[id]) continue;
      gesehen[id] = true;
      liste.push(a);
    }
    return stufe.art === "gemischt" ? K.mischen(liste, r) : liste;
  }

  window.BuchstabenZoo = { aufgaben: aufgaben };
})();
