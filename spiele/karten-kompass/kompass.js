/*
 * Karten-Kompass: Himmelsrichtungen, Karten, Verkehrszeichen, Rad, Müll (Spiel und Arbeitsblatt).
 * Orte, Schilder, Müll und Quizfragen stehen in inhalte/sachunterricht/klasse-N/karten-kompass.json.
 */
(function () {
  "use strict";
  const K = window.Knobelkiste;
  function zz(r, n) { return Math.floor(r() * n); }
  const RICHTUNGEN = ["Norden", "Osten", "Süden", "Westen"];
  const ACHT = ["Norden", "Nordosten", "Osten", "Südosten", "Süden", "Südwesten", "Westen", "Nordwesten"];
  const ADJ = { Norden: "nördlich", Osten: "östlich", Süden: "südlich", Westen: "westlich" };

  function kompassSvg(winkel) {
    let s = '<svg viewBox="0 0 200 200" width="200" role="img" aria-label="Kompass mit Pfeil">' +
      '<circle cx="100" cy="100" r="80" fill="#fff" stroke="#263238" stroke-width="3"/>' +
      '<text x="100" y="36" text-anchor="middle" font-size="20" font-weight="700" fill="#c62828">N</text>';
    [0, 90, 180, 270].forEach(function (w) {
      s += '<line x1="100" y1="22" x2="100" y2="40" stroke="#263238" stroke-width="3" transform="rotate(' + w + ' 100 100)"/>';
    });
    s += '<g transform="rotate(' + winkel + ' 100 100)"><path d="M100 48 L114 100 L100 92 L86 100 Z" fill="#1e88e5"/><line x1="100" y1="92" x2="100" y2="140" stroke="#1e88e5" stroke-width="6"/></g>';
    return s + '<circle cx="100" cy="100" r="6" fill="#263238"/></svg>';
  }

  function karteSvg(plan, orte) {
    const g = 64;
    let s = '<svg viewBox="0 0 ' + (5 * g + 50) + " " + (5 * g + 10) + '" width="' + (5 * g + 50) + '" role="img" aria-label="Karte">';
    s += '<rect x="2" y="2" width="' + 5 * g + '" height="' + 5 * g + '" fill="#f1f8e9" stroke="#263238" stroke-width="2"/>';
    for (let i = 1; i < 5; i++) {
      s += '<line x1="' + (2 + i * g) + '" y1="2" x2="' + (2 + i * g) + '" y2="' + (2 + 5 * g) + '" stroke="#cfd8dc"/>';
      s += '<line x1="2" y1="' + (2 + i * g) + '" x2="' + (2 + 5 * g) + '" y2="' + (2 + i * g) + '" stroke="#cfd8dc"/>';
    }
    Object.keys(plan).forEach(function (k) {
      const p = k.split(",").map(Number), x = 2 + p[0] * g, y = 2 + p[1] * g;
      s += '<rect x="' + (x + 4) + '" y="' + (y + 10) + '" width="' + (g - 8) + '" height="' + (g - 26) + '" rx="6" fill="#ffe082" stroke="#6d4c41" stroke-width="2"/>' +
        '<text x="' + (x + g / 2) + '" y="' + (y + g / 2 + 2) + '" text-anchor="middle" font-size="10" font-weight="700" fill="#3e2723">' + K.escape(plan[k]) + "</text>";
    });
    // Nordpfeil
    const nx = 5 * g + 26;
    s += '<path d="M' + nx + ' 14 L' + (nx + 10) + ' 40 L' + nx + ' 34 L' + (nx - 10) + ' 40 Z" fill="#c62828"/><text x="' + nx + ' " y="58" text-anchor="middle" font-size="16" font-weight="700" fill="#c62828">N</text>';
    return s + "</svg>";
  }

  // Einfaches Strichmännchen für Verkehrszeichen (x, y = Kopf)
  function mensch(x, y, farbe, g) {
    const k = function (n) { return (n * g).toFixed(1); };
    return '<g stroke="' + farbe + '" stroke-width="' + k(6) + '" stroke-linecap="round" fill="none">' +
      '<circle cx="' + x + '" cy="' + y + '" r="' + k(6) + '" fill="' + farbe + '" stroke="none"/>' +
      '<path d="M' + x + " " + (y + 9 * g) + " L" + x + " " + (y + 30 * g) + " M" + (x - 10 * g) + " " + (y + 18 * g) + " L" + (x + 10 * g) + " " + (y + 18 * g) +
      " M" + x + " " + (y + 30 * g) + " L" + (x - 8 * g) + " " + (y + 46 * g) + " M" + x + " " + (y + 30 * g) + " L" + (x + 8 * g) + " " + (y + 46 * g) + '"/></g>';
  }

  function zeichenSvg(id) {
    let s = '<svg viewBox="0 0 120 120" width="120" role="img" aria-label="Verkehrszeichen">';
    if (id === "stopp") {
      s += '<polygon points="38,8 82,8 112,38 112,82 82,112 38,112 8,82 8,38" fill="#d32f2f" stroke="#fff" stroke-width="4"/><text x="60" y="70" text-anchor="middle" font-size="28" font-weight="700" fill="#fff" font-family="sans-serif">STOP</text>';
    } else if (id === "vorfahrt-achten") {
      s += '<polygon points="8,14 112,14 60,108" fill="#d32f2f"/><polygon points="26,24 94,24 60,86" fill="#fff"/>';
    } else if (id === "vorfahrtstrasse") {
      s += '<polygon points="60,6 114,60 60,114 6,60" fill="#fff" stroke="#263238" stroke-width="2"/><polygon points="60,22 98,60 60,98 22,60" fill="#fbc02d"/>';
    } else if (id === "einbahn") {
      s += '<rect x="4" y="34" width="112" height="52" fill="#1565c0" rx="4"/><path d="M18 60 L84 60 M72 46 L96 60 L72 74 Z" stroke="#fff" stroke-width="10" fill="#fff"/>';
    } else if (id === "einfahrt-verboten") {
      s += '<circle cx="60" cy="60" r="54" fill="#d32f2f"/><rect x="20" y="51" width="80" height="18" fill="#fff"/>';
    } else if (id === "fussgaengerueberweg") {
      // Zebrastreifen: blaues Quadrat, weißes Dreieck, Mensch auf Streifen
      s += '<rect x="6" y="6" width="108" height="108" rx="6" fill="#1565c0"/><polygon points="60,16 106,98 14,98" fill="#fff"/>' +
        '<path d="M30 92 H90" stroke="#263238" stroke-width="5" stroke-dasharray="8 6"/>' + mensch(60, 50, "#263238", 1);
    } else if (id === "gehweg") {
      s += '<circle cx="60" cy="60" r="54" fill="#1565c0" stroke="#fff" stroke-width="4"/>' + mensch(48, 30, "#fff", 1.1) + mensch(76, 48, "#fff", 0.75);
    } else if (id === "radweg") {
      s += '<circle cx="60" cy="60" r="54" fill="#1565c0" stroke="#fff" stroke-width="4"/>' +
        '<g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"><circle cx="36" cy="72" r="14"/><circle cx="84" cy="72" r="14"/>' +
        '<path d="M36 72 L52 48 L74 48 L84 72 M52 48 L62 72 L74 48 M48 40 H58 M74 48 L72 38 H80"/></g>';
    } else if (id === "achtung-kinder") {
      s += '<polygon points="60,6 116,108 4,108" fill="#fff" stroke="#d32f2f" stroke-width="10" stroke-linejoin="round"/>' + mensch(48, 46, "#263238", 0.8) + mensch(72, 52, "#263238", 0.65);
    } else if (id === "spielstrasse") {
      s += '<rect x="4" y="16" width="112" height="88" rx="6" fill="#1565c0"/><rect x="10" y="22" width="100" height="76" rx="4" fill="none" stroke="#fff" stroke-width="2"/>' +
        mensch(36, 34, "#fff", 0.8) + '<circle cx="62" cy="82" r="7" fill="#fff"/><path d="M76 72 H104 L100 62 H82 Z" fill="#fff"/><circle cx="84" cy="76" r="4" fill="#fff"/><circle cx="98" cy="76" r="4" fill="#fff"/>';
    } else {
      s += '<circle cx="60" cy="60" r="50" fill="#fff" stroke="#d32f2f" stroke-width="12"/>';
    }
    return s + "</svg>";
  }

  const ARTEN = {
    richtung: function (d, r) {
      const i = zz(r, 8);
      const optionen = [i].concat(K.mischen([0, 1, 2, 3, 4, 5, 6, 7].filter(function (x) { return x !== i; }), r).slice(0, 3)).sort(function (a, b) { return a - b; });
      return { typ: "auswahl", bild: kompassSvg(i * 45), frage: "In welche Himmelsrichtung zeigt der blaue Pfeil?", optionen: optionen.map(function (x) { return ACHT[x]; }),
        festeReihenfolge: true, loesung: ACHT[i] };
    },
    karte: function (d, r, fest) {
      const k = fest || neueKarte(d, r);
      const orte = k.orte, plan = k.plan, lage = k.lage;
      // Ein Paar in derselben Reihe oder Spalte suchen
      const paare = [];
      orte.forEach(function (a) { orte.forEach(function (b) {
        if (a === b) return;
        const pa = lage[a], pb = lage[b];
        if (pa[0] === pb[0]) paare.push([a, b, pb[1] < pa[1] ? "Norden" : "Süden"]);
        if (pa[1] === pb[1]) paare.push([a, b, pb[0] > pa[0] ? "Osten" : "Westen"]);
      }); });
      if (!paare.length) return ARTEN.karte(d, r, fest ? null : undefined);
      const p = paare[zz(r, paare.length)];
      return { typ: "auswahl", bild: karteSvg(plan, orte), frage: "In welcher Himmelsrichtung liegt " + artikel(p[1]) + " von " + dativ(p[0]) + " aus?",
        optionen: RICHTUNGEN.slice(), festeReihenfolge: true, loesung: p[2],
        erklaerung: "Richtig ist " + p[2] + ": " + artikel(p[1]).replace(/^./, function (c) { return c.toUpperCase(); }) + " liegt " + ADJ[p[2]] + " " + genitiv(p[0]) + "." };
    },
    zeichen: function (d, r) {
      const ids = Object.keys(d.zeichen);
      const id = ids[zz(r, ids.length)];
      const andere = K.mischen(ids.filter(function (x) { return x !== id; }), r).slice(0, 2);
      return { typ: "auswahl", bild: zeichenSvg(id), frage: "Was bedeutet dieses Verkehrszeichen?",
        optionen: [id].concat(andere).map(function (x) { return d.zeichen[x]; }), loesung: d.zeichen[id] };
    },
    muell: function (d, r) {
      const tonnen = Object.keys(d.muell);
      const t = tonnen[zz(r, tonnen.length)];
      const ding = d.muell[t][zz(r, d.muell[t].length)];
      return { typ: "auswahl", frage: "Wohin gehört " + ding + "?", optionen: tonnen.slice(), festeReihenfolge: true, loesung: t };
    }
  };

  function neueKarte(d, r) {
    const orte = K.mischen(d.orte, r).slice(0, 7);
    const felder = K.mischen((function () { const f = []; for (let x = 0; x < 5; x++) for (let y = 0; y < 5; y++) f.push([x, y]); return f; })(), r);
    const plan = {}, lage = {};
    orte.forEach(function (o, i) { plan[felder[i].join(",")] = o; lage[o] = felder[i]; });
    return { orte: orte, plan: plan, lage: lage };
  }

  // Artikel für Orte: der Bahnhof, die Schule, das Rathaus …
  const GENUS = { Schule: "f", Kirche: "f", Bahnhof: "m", Park: "m", Rathaus: "n", "Bäckerei": "f", Spielplatz: "m", Schwimmbad: "n", "Bücherei": "f", Feuerwehr: "f" };
  function artikel(o) { return ({ m: "der ", f: "die ", n: "das " })[GENUS[o] || "n"] + o; }
  function dativ(o) { return ({ m: "dem ", f: "der ", n: "dem " })[GENUS[o] || "n"] + o; }
  const GEN_ENDE = { Bahnhof: "s", Park: "s", Spielplatz: "es", Rathaus: "es", Schwimmbad: "s" };
  function genitiv(o) { return ({ m: "des ", f: "der ", n: "des " })[GENUS[o] || "n"] + o + (GEN_ENDE[o] || ""); }

  // eineKarte: alle Kartenfragen zu derselben Karte (fürs Arbeitsblatt)
  function aufgaben(stufe, d, anzahl, zufall, eineKarte) {
    if (stufe.art === "quiz") return K.quizAufgaben(stufe, d, anzahl, zufall);
    const r = zufall || Math.random;
    let fest = null;
    if (eineKarte && stufe.art === "karte") {
      do { fest = neueKarte(d, r); } while (!paareDa(fest));
    }
    const liste = [], fragen = {};
    for (let i = 0; i < anzahl; i++) {
      let a, n = 0;
      do { a = ARTEN[stufe.art](d, r, fest); } while (fragen[a.frage + (a.bild || "")] && n++ < 15);
      fragen[a.frage + (a.bild || "")] = true;
      liste.push(a);
    }
    return liste;
  }

  function paareDa(k) {
    let n = 0;
    k.orte.forEach(function (a) { k.orte.forEach(function (b) { if (a !== b && (k.lage[a][0] === k.lage[b][0] || k.lage[a][1] === k.lage[b][1])) n++; }); });
    return n >= 8;
  }

  window.Kompass = { aufgaben: aufgaben };
})();
