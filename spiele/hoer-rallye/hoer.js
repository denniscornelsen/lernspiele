/*
 * Hör-Rallye: Aufträge und Spielfelder bauen (Spiel und Arbeitsblatt).
 * Farben, Formen und Stufen stehen in inhalte/deutsch/klasse-N/hoer-rallye.json,
 * die Grammatik (den roten Kreis, das rote Herz, dem roten Kreis) steckt hier.
 */
(function () {
  "use strict";
  const K = window.Knobelkiste;

  const PFADE = {
    kreis: '<circle cx="50" cy="50" r="40"/>',
    quadrat: '<rect x="13" y="13" width="74" height="74" rx="4"/>',
    dreieck: '<polygon points="50,8 93,88 7,88"/>',
    stern: '<polygon points="50,5 61,38 96,38 68,59 79,93 50,72 21,93 32,59 4,38 39,38"/>',
    herz: '<path d="M50 90 C 22 68 6 50 6 31 C 6 16 18 7 31 7 C 40 7 46 12 50 20 C 54 12 60 7 69 7 C 82 7 94 16 94 31 C 94 50 78 68 50 90 Z"/>'
  };
  const ORDNUNG = ["erst", "zweit", "dritt"];

  function svg(form, fuellung, rand) {
    return '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="' + fuellung + '" stroke="' + (rand || "#37474f") +
      '" stroke-width="4" stroke-linejoin="round">' + PFADE[form] + "</g></svg>";
  }

  // "den zweiten roten Kreis", "das rote Herz", "dem grünen Quadrat"
  function benennen(d, form, farbe, fall, ordnung) {
    const f = d.formen[form];
    const m = f.geschlecht === "m";
    const artikel = fall === "dativ" ? "dem" : m ? "den" : "das";
    const endung = fall === "dativ" || m ? "en" : "e";
    let text = artikel + " ";
    if (ordnung != null) text += ORDNUNG[ordnung] + endung + " ";
    if (farbe) text += d.farbWoerter[farbe] + endung + " ";
    return text + f.name;
  }

  function zahl(zufall, n) { return Math.floor(zufall() * n); }
  function zufallsFeld(d, n, zufall) {
    const formen = Object.keys(d.formen), farben = Object.keys(d.farben);
    const feld = [];
    for (let i = 0; i < n; i++) feld.push({ form: formen[zahl(zufall, formen.length)], farbe: farben[zahl(zufall, farben.length)] });
    return feld;
  }
  function gleich(a, b) { return a.form === b.form && a.farbe === b.farbe; }
  // Sorgt dafür, dass die geschützten Formen (Indizes) im Feld nur einmal vorkommen
  function einmalig(d, feld, geschuetzt, zufall) {
    const farben = Object.keys(d.farben), formen = Object.keys(d.formen);
    geschuetzt = [].concat(geschuetzt);
    feld.forEach(function (x, j) {
      if (geschuetzt.indexOf(j) >= 0) return;
      let schutz = 0;
      while (geschuetzt.some(function (i) { return gleich(x, feld[i]); })) {
        x.farbe = farben[zahl(zufall, farben.length)];
        if (++schutz > 10) x.form = formen[zahl(zufall, formen.length)];
      }
    });
  }

  const ARTEN = {
    "farbe-form": function (d, zufall) {
      const feld = zufallsFeld(d, 8, zufall);
      const z = zahl(zufall, 8);
      einmalig(d, feld, z, zufall);
      // Ablenkung: gleiche Form in anderer Farbe
      const a = (z + 1 + zahl(zufall, 7)) % 8;
      feld[a].form = feld[z].form;
      einmalig(d, feld, z, zufall);
      return { spalten: 4, feld: feld, loesung: [z], text: "Klicke auf " + benennen(d, feld[z].form, feld[z].farbe) + "." };
    },
    zaehlen: function (d, zufall) {
      const feld = zufallsFeld(d, 7, zufall);
      const ziel = { form: feld[0].form, farbe: feld[0].farbe };
      const plaetze = K.mischen([0, 1, 2, 3, 4, 5, 6], zufall).slice(0, 3).sort();
      feld.forEach(function (x, i) {
        if (plaetze.indexOf(i) >= 0) { x.form = ziel.form; x.farbe = ziel.farbe; }
      });
      const farben = Object.keys(d.farben);
      feld.forEach(function (x, i) {
        let schutz = 0;
        while (plaetze.indexOf(i) < 0 && gleich(x, ziel) && schutz++ < 20) x.farbe = farben[zahl(zufall, farben.length)];
      });
      const k = zahl(zufall, 3);
      return { spalten: 7, feld: feld, loesung: [plaetze[k]], text: "Klicke auf " + benennen(d, ziel.form, ziel.farbe, "akk", k) + " von links." };
    },
    lage: function (d, zufall) {
      const feld = zufallsFeld(d, 10, zufall);
      const spalten = 5;
      const ref = zahl(zufall, 10);
      einmalig(d, feld, ref, zufall);
      const zeile = Math.floor(ref / spalten), spalte = ref % spalten;
      const moeglich = [];
      if (zeile === 1) moeglich.push(["über", ref - spalten]);
      if (zeile === 0) moeglich.push(["unter", ref + spalten]);
      if (spalte > 0) moeglich.push(["links neben", ref - 1]);
      if (spalte < spalten - 1) moeglich.push(["rechts neben", ref + 1]);
      const w = moeglich[zahl(zufall, moeglich.length)];
      return { spalten: spalten, feld: feld, loesung: [w[1]], referenz: ref,
        text: "Klicke auf die Form direkt " + w[0] + " " + benennen(d, feld[ref].form, feld[ref].farbe, "dativ") + "." };
    },
    zwei: function (d, zufall) {
      const feld = zufallsFeld(d, 8, zufall);
      const paar = K.mischen([0, 1, 2, 3, 4, 5, 6, 7], zufall).slice(0, 2);
      if (gleich(feld[paar[0]], feld[paar[1]])) feld[paar[1]].form = feld[paar[0]].form === "kreis" ? "herz" : "kreis";
      einmalig(d, feld, paar, zufall);
      return { spalten: 4, feld: feld, loesung: paar,
        text: "Klicke zuerst auf " + benennen(d, feld[paar[0]].form, feld[paar[0]].farbe) + " und dann auf " +
          benennen(d, feld[paar[1]].form, feld[paar[1]].farbe) + "." };
    }
  };

  function aufgaben(stufe, d, anzahl, zufall) {
    const r = zufall || Math.random;
    const liste = [];
    for (let i = 0; i < anzahl; i++) liste.push(Object.assign({ typ: "hoeren" }, ARTEN[stufe.art](d, r)));
    return liste;
  }

  window.Hoer = { aufgaben: aufgaben, svg: svg, benennen: benennen, zufallsFeld: zufallsFeld, PFADE: PFADE };
})();
