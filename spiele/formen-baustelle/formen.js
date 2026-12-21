/*
 * Formen-Baustelle: Geometrie-Aufgaben mit Bildern (Spiel und Arbeitsblatt).
 * Körperdaten und Stufen stehen in inhalte/mathe/klasse-N/formen-baustelle.json.
 */
(function () {
  "use strict";
  const K = window.Knobelkiste;
  const S = 'stroke="#263238" stroke-width="3" stroke-linejoin="round"';
  const V = 'stroke="#263238" stroke-width="2" stroke-dasharray="6 5" fill="none"';

  const BILDER = {
    wuerfel: '<polygon points="30,60 110,60 110,140 30,140" fill="#ffcc80" ' + S + '/><polygon points="30,60 70,30 150,30 110,60" fill="#ffe0b2" ' + S + '/>' +
      '<polygon points="110,60 150,30 150,110 110,140" fill="#ffb74d" ' + S + '/><path d="M30 140 L70 110 L150 110 M70 110 L70 30" ' + V + "/>",
    quader: '<polygon points="20,70 140,70 140,140 20,140" fill="#90caf9" ' + S + '/><polygon points="20,70 55,40 175,40 140,70" fill="#bbdefb" ' + S + '/>' +
      '<polygon points="140,70 175,40 175,110 140,140" fill="#64b5f6" ' + S + '/><path d="M20 140 L55 110 L175 110 M55 110 L55 40" ' + V + "/>",
    pyramide: '<polygon points="25,130 115,130 95,20" fill="#fff59d" ' + S + '/><polygon points="115,130 165,100 95,20" fill="#fff176" ' + S + '/>' +
      '<path d="M25 130 L75 100 L165 100 M75 100 L95 20" ' + V + "/>",
    zylinder: '<path d="M40 40 L40 130 A55 16 0 0 0 150 130 L150 40" fill="#a5d6a7" ' + S + '/><ellipse cx="95" cy="40" rx="55" ry="16" fill="#c8e6c9" ' + S + '/>' +
      '<path d="M40 130 A55 16 0 0 1 150 130" ' + V + "/>",
    kegel: '<path d="M35 130 L95 20 L155 130 A60 16 0 0 1 35 130" fill="#f48fb1" ' + S + '/><path d="M35 130 A60 16 0 0 1 155 130" ' + V + "/>",
    kugel: '<circle cx="95" cy="80" r="60" fill="#ce93d8" ' + S + '/><path d="M35 80 A60 18 0 0 0 155 80" fill="none" stroke="#263238" stroke-width="2"/><path d="M35 80 A60 18 0 0 1 155 80" ' + V + "/>"
  };

  function koerperBild(id) { return '<svg viewBox="0 0 190 160" width="190" role="img" aria-label="Körper">' + BILDER[id] + "</svg>"; }

  function zz(r, von, bis) { return von + Math.floor(r() * (bis - von + 1)); }

  // Kästchengitter mit gefüllten Zellen (Liste "x,y")
  function gitter(zellen, breite, hoehe, achse) {
    const g = 28;
    let svg = '<svg viewBox="0 0 ' + (breite * g + 4) + " " + (hoehe * g + 4) + '" width="' + (breite * g + 4) + '" role="img" aria-label="Figur im Kästchengitter"><g transform="translate(2,2)">';
    for (let x = 0; x <= breite; x++) svg += '<line x1="' + x * g + '" y1="0" x2="' + x * g + '" y2="' + hoehe * g + '" stroke="#cfd8dc" stroke-width="1"/>';
    for (let y = 0; y <= hoehe; y++) svg += '<line x1="0" y1="' + y * g + '" x2="' + breite * g + '" y2="' + y * g + '" stroke="#cfd8dc" stroke-width="1"/>';
    zellen.forEach(function (z) {
      const p = z.split(",");
      svg += '<rect x="' + p[0] * g + '" y="' + p[1] * g + '" width="' + g + '" height="' + g + '" fill="#4fc3f7" stroke="#0277bd" stroke-width="1.5"/>';
    });
    if (achse) svg += '<line x1="' + breite * g / 2 + '" y1="-2" x2="' + breite * g / 2 + '" y2="' + (hoehe * g + 2) + '" stroke="#e53935" stroke-width="3" stroke-dasharray="8 5"/>';
    return svg + "</g></svg>";
  }

  // Rechteck oder L-Form
  function figur(r) {
    const w = zz(r, 3, 8), h = zz(r, 2, 5);
    const zellen = [];
    let ausW = 0, ausH = 0;
    if (r() < 0.5) { ausW = zz(r, 1, w - 2); ausH = zz(r, 1, h - 1); }
    for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) {
      if (x >= w - ausW && y < ausH) continue;
      zellen.push((x + 1) + "," + (y + 1));
    }
    return zellen;
  }
  function umfang(zellen) {
    const set = {};
    zellen.forEach(function (z) { set[z] = true; });
    let u = 0;
    zellen.forEach(function (z) {
      const p = z.split(",").map(Number);
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { if (!set[(p[0] + d[0]) + "," + (p[1] + d[1])]) u++; });
    });
    return u;
  }

  // Würfelnetze: gültige und ungültige Sechslinge
  const NETZE_JA = [
    "0,1 1,1 2,1 3,1 0,0 0,2", "0,1 1,1 2,1 3,1 0,0 1,2", "0,1 1,1 2,1 3,1 0,0 2,2", "0,1 1,1 2,1 3,1 0,0 3,2",
    "0,1 1,1 2,1 3,1 1,0 1,2", "0,1 1,1 2,1 3,1 1,0 2,2",
    "0,0 1,0 1,1 2,1 3,1 1,2", "0,0 1,0 1,1 2,1 3,1 2,2", "0,0 1,0 1,1 2,1 3,1 3,2",
    "0,0 1,0 1,1 2,1 2,2 3,2", "0,0 1,0 2,0 2,1 3,1 4,1"
  ];
  const NETZE_NEIN = [
    "0,0 1,0 2,0 3,0 4,0 5,0", "0,0 1,0 2,0 3,0 4,0 1,1", "0,0 1,0 2,0 3,0 4,0 0,1",
    "0,1 1,1 2,1 3,1 0,0 1,0", "0,2 1,2 2,2 3,2 0,1 0,0", "0,0 1,0 2,0 0,1 1,1 2,1",
    "0,1 1,1 2,1 3,1 1,0 2,0", "0,0 1,0 1,1 2,1 2,0 3,1"
  ];
  function drehen(netz, r) {
    let z = netz.split(" ").map(function (s) { return s.split(",").map(Number); });
    const n = zz(r, 0, 3);
    for (let i = 0; i < n; i++) z = z.map(function (p) { return [-p[1], p[0]]; });
    if (r() < 0.5) z = z.map(function (p) { return [-p[0], p[1]]; });
    const mx = Math.min.apply(null, z.map(function (p) { return p[0]; })), my = Math.min.apply(null, z.map(function (p) { return p[1]; }));
    z = z.map(function (p) { return [p[0] - mx, p[1] - my]; });
    return {
      zellen: z.map(function (p) { return p[0] + "," + p[1]; }),
      breite: Math.max.apply(null, z.map(function (p) { return p[0]; })) + 1,
      hoehe: Math.max.apply(null, z.map(function (p) { return p[1]; })) + 1
    };
  }

  // Ebene Figuren (Klasse 1 und 2): Kreis, Dreieck, Viereck, Rechteck, Quadrat
  const FARBEN = ["#ef5350", "#42a5f5", "#66bb6a", "#ffca28", "#ab47bc", "#ff7043"];
  function form(id, x, y, g, farbe, drehung) {
    const t = drehung ? ' transform="rotate(' + drehung + " " + x + " " + y + ')"' : "";
    const st = ' fill="' + farbe + '" stroke="#263238" stroke-width="3" stroke-linejoin="round"' + t;
    if (id === "kreis") return '<circle cx="' + x + '" cy="' + y + '" r="' + g * 0.5 + '"' + st + "/>";
    if (id === "dreieck") return '<polygon points="' + x + "," + (y - g * 0.5) + " " + (x + g * 0.55) + "," + (y + g * 0.45) + " " + (x - g * 0.55) + "," + (y + g * 0.45) + '"' + st + "/>";
    if (id === "quadrat") return '<rect x="' + (x - g * 0.45) + '" y="' + (y - g * 0.45) + '" width="' + g * 0.9 + '" height="' + g * 0.9 + '"' + st + "/>";
    if (id === "rechteck") return '<rect x="' + (x - g * 0.6) + '" y="' + (y - g * 0.32) + '" width="' + g * 1.2 + '" height="' + g * 0.64 + '"' + st + "/>";
    return "";
  }
  function formBild(id, r) {
    return '<svg viewBox="0 0 200 160" width="200" role="img" aria-label="Form">' + form(id, 100, 80, 110, FARBEN[zz(r, 0, FARBEN.length - 1)], id === "kreis" ? 0 : [0, 0, 15, -20][zz(r, 0, 3)]) + "</svg>";
  }

  const ARTEN = {
    flaechenform: function (d, r) {
      const ids = Object.keys(d.formen);
      const id = ids[zz(r, 0, ids.length - 1)];
      const andere = K.mischen(ids.filter(function (x) { return x !== id; }), r).slice(0, 2);
      return { typ: "auswahl", bild: formBild(id, r), frage: "Wie heißt diese Form?", optionen: [id].concat(andere).map(function (x) { return d.formen[x].name; }),
        loesung: d.formen[id].name, erklaerung: d.formen[id].merkmal || ("Das ist ein " + d.formen[id].name + ".") };
    },
    zaehlen: function (d, r) {
      // Viele Formen durcheinander: Wie viele Dreiecke?
      const ids = Object.keys(d.formen);
      const ziel = ids[zz(r, 0, ids.length - 1)];
      const n = zz(r, 2, d.zaehlenBis || 6);
      const liste = [];
      for (let i = 0; i < n; i++) liste.push(ziel);
      for (let i = zz(r, 3, 6); i > 0; i--) liste.push(K.mischen(ids.filter(function (x) { return x !== ziel; }), r)[0]);
      const gemischt = K.mischen(liste, r);
      let svg = '<svg viewBox="0 0 470 180" width="470" role="img" aria-label="Viele Formen">';
      gemischt.forEach(function (id, i) {
        svg += form(id, 45 + (i % 6) * 76, 45 + Math.floor(i / 6) * 88 + (i % 2) * 6, 52, FARBEN[zz(r, 0, FARBEN.length - 1)], 0);
      });
      return { typ: "eingabe", bild: svg + "</svg>", frage: "Wie viele **" + d.formen[ziel].mehrzahl + "** siehst du?", loesung: String(n),
        erklaerung: "Es sind " + n + " " + d.formen[ziel].mehrzahl + "." };
    },
    muster: function (d, r) {
      // Muster fortsetzen: ABAB, AAB, ABC, ABB …
      const zeichen = K.mischen(d.muster || ["🔴", "🔵", "🟢", "🟨", "⭐", "🔷"], r);
      const bauplaene = d.musterArten || ["AB", "AAB", "ABC", "ABB"];
      const plan = bauplaene[zz(r, 0, bauplaene.length - 1)];
      const folge = [];
      const laenge = plan.length * 2 + zz(r, 1, plan.length);
      for (let i = 0; i < laenge; i++) folge.push(zeichen[plan.charCodeAt(i % plan.length) - 65]);
      const loesung = zeichen[plan.charCodeAt(laenge % plan.length) - 65];
      const NAMEN = { "🔴": "der rote Kreis", "🔵": "der blaue Kreis", "🟢": "der grüne Kreis", "🟨": "das gelbe Quadrat", "⭐": "der Stern", "🔷": "die blaue Raute" };
      const optionen = [loesung].concat(zeichen.filter(function (x) { return x !== loesung; }).slice(0, 2));
      return { typ: "auswahl", bild: '<span class="f-muster">' + folge.join(" ") + ' <b>?</b></span>', frage: "Was kommt als Nächstes?", optionen: optionen,
        loesung: loesung, antwortenLeise: true, blattFrage: "Was kommt als Nächstes? Kreuze an.", erklaerung: "Das Muster wiederholt sich. Als Nächstes kommt " + (NAMEN[loesung] || "") + " " + loesung + "." };
    },
    koerper: function (d, r) {
      const ids = Object.keys(d.koerper);
      const mitZahlen = ids.some(function (id) { return d.koerper[id].ecken != null || d.koerper[id].kanten != null || d.koerper[id].flaechen != null; });
      if (!mitZahlen || r() < 0.45) {
        const id = ids[zz(r, 0, ids.length - 1)];
        const andere = K.mischen(ids.filter(function (x) { return x !== id; }), r).slice(0, 2);
        return { typ: "auswahl", bild: koerperBild(id), frage: "Wie heißt dieser Körper?", optionen: [id].concat(andere).map(function (x) { return d.koerper[x].name; }),
          loesung: d.koerper[id].name };
      }
      const moeglich = [];
      ids.forEach(function (id) { ["ecken", "kanten", "flaechen"].forEach(function (e) { if (d.koerper[id][e] != null) moeglich.push([id, e]); }); });
      const w = moeglich[zz(r, 0, moeglich.length - 1)];
      const wort = { ecken: "Ecken", kanten: "Kanten", flaechen: "Flächen" }[w[1]];
      const art = { wuerfel: "ein", quader: "ein", zylinder: "ein", pyramide: "eine" }[w[0]];
      return { typ: "eingabe", bild: koerperBild(w[0]), frage: "Wie viele " + wort + " hat " + art + " " + d.koerper[w[0]].name + "?", loesung: String(d.koerper[w[0]][w[1]]) };
    },
    flaeche: function (d, r) {
      const z = figur(r);
      return { typ: "eingabe", bild: gitter(z, 10, 7), frage: "Wie viele Kästchen groß ist die blaue Fläche?", loesung: String(z.length), einheit: "Kästchen" };
    },
    umfang: function (d, r) {
      const z = figur(r);
      return { typ: "eingabe", bild: gitter(z, 10, 7), frage: "Wie lang ist der Umfang der blauen Figur?", loesung: String(umfang(z)), einheit: "Kästchenlängen" };
    },
    symmetrie: function (d, r) {
      const zellen = [];
      for (let y = 0; y < 6; y++) for (let x = 0; x < 3; x++) if (r() < 0.45) { zellen.push(x + "," + y); zellen.push((5 - x) + "," + y); }
      if (zellen.length < 4) zellen.push("2,2", "3,2", "1,3", "4,3");
      const sym = r() < 0.5;
      if (!sym) {
        // ein Kästchen auf einer Seite ändern
        const x = zz(r, 3, 5), y = zz(r, 0, 5), k = x + "," + y;
        const i = zellen.indexOf(k);
        if (i >= 0) zellen.splice(i, 1); else zellen.push(k);
      }
      return { typ: "auswahl", bild: gitter(zellen, 6, 6, true), frage: "Ist die Figur achsensymmetrisch zur roten Achse?", optionen: ["Ja", "Nein"], festeReihenfolge: true,
        loesung: sym ? "Ja" : "Nein", erklaerung: sym ? "Ja, beide Hälften sind Spiegelbilder." : "Nein, auf der rechten Seite passt ein Kästchen nicht zum Spiegelbild." };
    },
    netz: function (d, r) {
      const ja = r() < 0.55;
      const liste = ja ? NETZE_JA : NETZE_NEIN;
      const n = drehen(liste[zz(r, 0, liste.length - 1)], r);
      return { typ: "auswahl", bild: gitter(n.zellen, n.breite, n.hoehe), frage: "Kann man aus diesem Netz einen Würfel falten?", optionen: ["Ja", "Nein"], festeReihenfolge: true,
        loesung: ja ? "Ja" : "Nein" };
    }
  };

  function aufgaben(stufe, d, anzahl, zufall) {
    const r = zufall || Math.random;
    const liste = [];
    const fragen = {};
    for (let i = 0; i < anzahl; i++) {
      let a, n = 0;
      do { a = ARTEN[stufe.art](d, r); } while (stufe.art === "koerper" && fragen[a.frage + a.loesung] && n++ < 10);
      fragen[a.frage + a.loesung] = true;
      liste.push(a);
    }
    return liste;
  }

  window.Formen = { aufgaben: aufgaben };
})();
