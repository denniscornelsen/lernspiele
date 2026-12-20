/*
 * Strom-Werkstatt: Stromkreise, Leiter, Magnete, Sicherheit (Spiel und Arbeitsblatt).
 * Materialien und Quizfragen stehen in inhalte/sachunterricht/klasse-N/strom-werkstatt.json.
 */
(function () {
  "use strict";
  const K = window.Knobelkiste;
  const D = 'stroke="#263238" stroke-width="4" fill="none" stroke-linecap="round"';

  // Stromkreis: Batterie links, Lampe oben, Schalter rechts, Draht unten (evtl. mit Lücke)
  function kreisSvg(schalterZu, luecke) {
    let s = '<svg viewBox="0 0 320 220" width="320" role="img" aria-label="Stromkreis mit Batterie, Lampe und Schalter">';
    // Drähte; luecke: 0 keine, 1 unten, 2 oben links, 3 rechts unten
    s += luecke === 2 ? '<path d="M60 95 L60 40 L80 40 M110 40 L140 40" ' + D + "/>" : '<path d="M60 95 L60 40 L140 40" ' + D + "/>";
    s += '<path d="M180 40 L260 40 L260 85" ' + D + "/>";
    s += luecke === 3 ? '<path d="M260 145 L260 150 M260 172 L260 180 L60 180" ' + D + "/>" :
      luecke === 1 ? '<path d="M260 145 L260 180 L180 180 M140 180 L60 180" ' + D + "/>" : '<path d="M260 145 L260 180 L60 180" ' + D + "/>";
    s += '<path d="M60 180 L60 125" ' + D + "/>";
    // Batterie
    s += '<rect x="30" y="95" width="60" height="30" rx="4" fill="#ffca28" stroke="#263238" stroke-width="3"/><text x="44" y="116" font-size="18" font-weight="700">+</text><text x="70" y="116" font-size="20" font-weight="700">−</text>';
    // Lampe
    s += '<circle cx="160" cy="40" r="20" fill="#fffde7" stroke="#263238" stroke-width="3"/><path d="M146 26 L174 54 M174 26 L146 54" stroke="#263238" stroke-width="2.5"/>';
    // Schalter
    s += '<circle cx="260" cy="85" r="5" fill="#263238"/><circle cx="260" cy="145" r="5" fill="#263238"/>';
    s += schalterZu ? '<path d="M260 145 L260 85" stroke="#d84315" stroke-width="5" stroke-linecap="round"/>' : '<path d="M260 145 L292 95" stroke="#d84315" stroke-width="5" stroke-linecap="round"/>';
    s += '<text x="96" y="115" font-size="13" fill="#455a64">Batterie</text><text x="140" y="80" font-size="13" fill="#455a64">Lampe</text><text x="200" y="120" font-size="13" fill="#455a64">Schalter</text>';
    return s + "</svg>";
  }

  function magnetSvg(links, rechts) {
    // links/rechts: "NS" = N links, S rechts
    function stab(x, pole) {
      const f = { N: "#e53935", S: "#43a047" };
      return '<rect x="' + x + '" y="30" width="60" height="40" fill="' + f[pole[0]] + '" stroke="#263238" stroke-width="3"/>' +
        '<rect x="' + (x + 60) + '" y="30" width="60" height="40" fill="' + f[pole[1]] + '" stroke="#263238" stroke-width="3"/>' +
        '<text x="' + (x + 30) + '" y="58" text-anchor="middle" font-size="22" font-weight="700" fill="#fff">' + pole[0] + "</text>" +
        '<text x="' + (x + 90) + '" y="58" text-anchor="middle" font-size="22" font-weight="700" fill="#fff">' + pole[1] + "</text>";
    }
    return '<svg viewBox="0 0 300 100" width="300" role="img" aria-label="Zwei Stabmagnete">' + stab(10, links) + stab(170, rechts) + "</svg>";
  }

  function zz(r, n) { return Math.floor(r() * n); }

  const ARTEN = {
    stromkreis: function (d, r) {
      const zu = r() < 0.6, luecke = r() < 0.6 ? 0 : 1 + zz(r, 3);
      const an = zu && !luecke;
      return { typ: "auswahl", bild: kreisSvg(zu, luecke), frage: "Leuchtet die Lampe?", optionen: ["Ja", "Nein"], festeReihenfolge: true, loesung: an ? "Ja" : "Nein",
        erklaerung: an ? "Ja, der Stromkreis ist geschlossen." : !zu ? "Nein, der Schalter ist offen. Der Stromkreis ist unterbrochen." : "Nein, ein Draht ist unterbrochen. Der Strom kann nicht fließen." };
    },
    leiter: function (d, r) {
      const ja = r() < 0.5;
      const liste = d.leiter[ja ? "ja" : "nein"];
      const ding = liste[zz(r, liste.length)];
      return { typ: "auswahl", frage: "Leitet " + ding + " den Strom?", optionen: ["Ja, ein Leiter.", "Nein, ein Nichtleiter."], festeReihenfolge: true,
        loesung: ja ? "Ja, ein Leiter." : "Nein, ein Nichtleiter." };
    },
    magnet: function (d, r) {
      if (d.magnetPole !== false && r() < 0.5) {
        const a = r() < 0.5 ? "NS" : "SN", b = r() < 0.5 ? "NS" : "SN";
        const zieht = a[1] !== b[0];
        return { typ: "auswahl", bild: magnetSvg(a, b), frage: "Was passiert, wenn du die Magnete zusammenschiebst?", optionen: ["Sie ziehen sich an.", "Sie stoßen sich ab."],
          festeReihenfolge: true, loesung: zieht ? "Sie ziehen sich an." : "Sie stoßen sich ab.",
          erklaerung: zieht ? "Hier treffen " + a[1] + " und " + b[0] + " aufeinander: ungleiche Pole ziehen sich an." : "Hier treffen zwei gleiche Pole (" + a[1] + ") aufeinander: Sie stoßen sich ab." };
      }
      const ja = r() < 0.5;
      const liste = d.magnet[ja ? "ja" : "nein"];
      const ding = liste[zz(r, liste.length)];
      return { typ: "auswahl", frage: "Wird " + ding + " vom Magneten angezogen?", optionen: ["Ja", "Nein"], festeReihenfolge: true, loesung: ja ? "Ja" : "Nein" };
    }
  };

  function aufgaben(stufe, d, anzahl, zufall) {
    if (stufe.art === "quiz") return K.quizAufgaben(stufe, d, anzahl, zufall);
    const r = zufall || Math.random;
    const liste = [], fragen = {};
    for (let i = 0; i < anzahl; i++) {
      let a, n = 0;
      do { a = ARTEN[stufe.art](d, r); } while (fragen[a.frage + (a.bild || "")] && n++ < 15);
      fragen[a.frage + (a.bild || "")] = true;
      liste.push(a);
    }
    return liste;
  }

  window.Strom = { aufgaben: aufgaben };
})();
