/*
 * Rechen-Raupe: Plus, Minus, Zerlegen, Verdoppeln, Mengen und Zahlenmauern für Klasse 1 und 2.
 * Wird vom Spiel und vom Arbeitsblatt genutzt (gleiche Blatt-Nr. → gleiche Aufgaben).
 * Stufen stehen in inhalte/mathe/klasse-N/rechen-raupe.json. Arten:
 *   "plus", "minus"   mit a: [von, bis], b: [von, bis], max, uebergang: "ohne" | "mit" (sonst egal), zehner: true (nur glatte Zehner)
 *   "ergaenzen"       a + ? = ziel (ziel: Zahl oder [von, bis])
 *   "zerlegen"        Zahlenhaus: ziel = a + ?
 *   "verdoppeln"      Verdoppeln und Halbieren bis max
 *   "mengen"          Punkte im Zehner- oder Zwanzigerfeld zählen (max: 10 oder 20)
 *   "zahlenmauer"     Zahlenmauer mit drei Steinen unten (max: größte Zahl oben)
 *   "gemischt"        reihum aus stufe.teile (eigene Teil-Stufen) oder stufe.arten (Nummern anderer Stufen, z. B. [3, 4])
 */
(function () {
  "use strict";
  const K = window.Knobelkiste;

  function zz(r, von, bis) { return von + Math.floor(r() * (bis - von + 1)); }
  function bereich(r, b, standard) { b = b || standard; return Array.isArray(b) ? zz(r, b[0], b[1]) : b; }
  function runden10(n) { return Math.round(n / 10) * 10; }

  function passtUebergang(art, a, b, wunsch) {
    if (!wunsch) return true;
    const ueber = art === "plus" ? (a % 10) + (b % 10) >= 10 : (a % 10) < (b % 10);
    return wunsch === "mit" ? ueber : !ueber;
  }

  function plusMinus(art, st, r) {
    const max = st.max || 20;
    let a, b, n = 0;
    do {
      a = bereich(r, st.a, [0, max]);
      b = bereich(r, st.b, [0, max]);
      if (st.zehner) { a = runden10(a); b = runden10(b); }
      if (art === "minus" && b > a) { const t = a; a = b; b = t; }
      n++;
    } while (n < 200 && ((art === "plus" ? a + b > max : a - b < 0) || !passtUebergang(art, a, b, st.uebergang) || (st.ohneNull && (a === 0 || b === 0))));
    const ergebnis = art === "plus" ? a + b : a - b;
    const z = art === "plus" ? " + " : " − ";
    let tipp = st.tipp;
    if (st.uebergang === "mit") {
      const bisZehn = art === "plus" ? 10 - a % 10 : a % 10;
      tipp = art === "plus"
        ? "Rechne erst bis zum nächsten Zehner: " + a + " + " + bisZehn + " = " + (a + bisZehn) + ". Dann den Rest: " + (b - bisZehn) + "."
        : "Rechne erst bis zum Zehner zurück: " + a + " − " + bisZehn + " = " + (a - bisZehn) + ". Dann den Rest: " + (b - bisZehn) + ".";
    }
    return { typ: "eingabe", frage: "**" + a + z + b + "** = ?", blattFrage: a + z + b + " = ☐", loesung: String(ergebnis), tipp: tipp,
      sprechen: a + (art === "plus" ? " plus " : " minus ") + b + " ist gleich?",
      erklaerung: a + z + b + " = " + ergebnis + "." };
  }

  function ergaenzen(st, r) {
    const ziel = bereich(r, st.ziel, 10);
    const a = zz(r, st.zehner ? 1 : 0, st.zehner ? ziel / 10 - 1 : ziel - 1) * (st.zehner ? 10 : 1);
    return { typ: "eingabe", frage: "**" + a + " + ? = " + ziel + "**", blattFrage: a + " + ☐ = " + ziel, loesung: String(ziel - a),
      sprechen: a + " plus wie viel ist gleich " + ziel + "?", erklaerung: a + " + " + (ziel - a) + " = " + ziel + "." };
  }

  function hausSvg(ziel, links, rechts) {
    return '<svg viewBox="0 0 200 170" width="200" role="img" aria-label="Zahlenhaus">' +
      '<polygon points="20,70 100,10 180,70" fill="#ef9a9a" stroke="#263238" stroke-width="3" stroke-linejoin="round"/>' +
      '<text x="100" y="60" text-anchor="middle" font-size="30" font-weight="700" fill="#263238">' + ziel + "</text>" +
      '<rect x="30" y="70" width="70" height="50" fill="#fff" stroke="#263238" stroke-width="3"/><rect x="100" y="70" width="70" height="50" fill="#fff" stroke="#263238" stroke-width="3"/>' +
      '<text x="65" y="106" text-anchor="middle" font-size="28" font-weight="700" fill="#263238">' + links + "</text>" +
      '<text x="135" y="106" text-anchor="middle" font-size="28" font-weight="700" fill="#e53935">' + rechts + "</text>" +
      '<rect x="30" y="120" width="140" height="40" fill="#fff8e1" stroke="#263238" stroke-width="3"/></svg>';
  }

  function zerlegen(st, r) {
    const ziel = bereich(r, st.ziel, [5, 10]);
    const a = zz(r, 0, ziel);
    return { typ: "eingabe", bild: hausSvg(ziel, a, "?"), blattBild: false, frage: "Im Zahlenhaus wohnt die **" + ziel + "**. Welche Zahl fehlt?", blattFrage: ziel + " = " + a + " + ☐",
      loesung: String(ziel - a), tipp: "Wie viel fehlt von " + a + " bis " + ziel + "? Zähle weiter oder nimm die Finger.",
      erklaerung: a + " und " + (ziel - a) + " sind zusammen " + ziel + "." };
  }

  function verdoppeln(st, r) {
    const max = st.max || 20;
    const n = zz(r, 1, Math.floor(max / 2));
    if (r() < 0.5) {
      return { typ: "eingabe", frage: "Verdopple die **" + n + "**.", blattFrage: "Das Doppelte von " + n + " ist ☐", loesung: String(2 * n),
        erklaerung: "Verdoppeln heißt: zweimal die gleiche Zahl. " + n + " + " + n + " = " + 2 * n + "." };
    }
    return { typ: "eingabe", frage: "Halbiere die **" + 2 * n + "**.", blattFrage: "Die Hälfte von " + 2 * n + " ist ☐", loesung: String(n),
      erklaerung: "Halbieren heißt: in zwei gleiche Teile teilen. " + n + " + " + n + " = " + 2 * n + ", also ist die Hälfte " + n + "." };
  }

  // Punkte im Zehnerfeld (2 Reihen à 5) oder Zwanzigerfeld (2 Zehnerfelder)
  function feldSvg(n, max) {
    const felder = max > 10 ? 2 : 1;
    let svg = '<svg viewBox="0 0 ' + (felder * 230 + 10) + ' 110" width="' + (felder * 230 + 10) + '" role="img" aria-label="Punkte im Feld">';
    for (let f = 0; f < felder; f++) {
      const ox = 10 + f * 230;
      for (let i = 0; i < 10; i++) {
        const x = ox + (i % 5) * 42, y = 10 + Math.floor(i / 5) * 46;
        svg += '<rect x="' + x + '" y="' + y + '" width="42" height="46" fill="#fff" stroke="#263238" stroke-width="2"/>';
        if (f * 10 + i < n) svg += '<circle cx="' + (x + 21) + '" cy="' + (y + 23) + '" r="15" fill="' + (f === 0 ? "#e53935" : "#1e88e5") + '"/>';
      }
    }
    return svg + "</svg>";
  }

  function mengen(st, r) {
    const max = st.max || 10;
    const n = zz(r, 1, max);
    return { typ: "eingabe", bild: feldSvg(n, max), frage: "Wie viele Punkte siehst du?", blattFrage: "Das sind ☐ Punkte.", loesung: String(n),
      tipp: "Eine volle Reihe hat 5 Punkte, ein volles Feld 10. Zähle in Fünfern weiter.",
      erklaerung: "Es sind " + n + " Punkte." + (n >= 5 ? " Schau: " + (n >= 10 ? "ein volles Feld ist 10" : "eine volle Reihe ist 5") + "." : "") };
  }

  function mauerSvg(steine) {
    // steine: [unten0, unten1, unten2, mitte0, mitte1, oben] – null wird als ? gezeigt
    const pos = [[20, 110], [100, 110], [180, 110], [60, 65], [140, 65], [100, 20]];
    let svg = '<svg viewBox="0 0 280 160" width="280" role="img" aria-label="Zahlenmauer">';
    steine.forEach(function (s, i) {
      svg += '<rect x="' + pos[i][0] + '" y="' + pos[i][1] + '" width="80" height="45" fill="' + (s === null ? "#fff3c4" : "#ffccbc") + '" stroke="#bf360c" stroke-width="3"/>' +
        '<text x="' + (pos[i][0] + 40) + '" y="' + (pos[i][1] + 32) + '" text-anchor="middle" font-size="26" font-weight="700" fill="' + (s === null ? "#e53935" : "#263238") + '">' + (s === null ? "?" : s) + "</text>";
    });
    return svg + "</svg>";
  }

  function zahlenmauer(st, r) {
    const max = st.max || 20;
    let u, n = 0;
    do { u = [zz(r, 0, max / 2), zz(r, 0, max / 2), zz(r, 0, max / 2)]; n++; } while (u[0] + 2 * u[1] + u[2] > max && n < 100);
    const m = [u[0] + u[1], u[1] + u[2]];
    const alle = [u[0], u[1], u[2], m[0], m[1], m[0] + m[1]];
    // gesucht: oben (leicht) oder ein Stein in der Mitte (schwerer)
    const luecke = st.schwer && r() < 0.5 ? zz(r, 0, 2) : 5;
    const zeigen = alle.slice();
    let tipp = "Zwei Steine nebeneinander ergeben zusammen den Stein darüber.";
    if (luecke === 5) { zeigen[3] = null; zeigen[4] = null; zeigen[5] = null; }
    else {
      // ein unterer Stein fehlt, die Mitte darüber ist bekannt
      zeigen[luecke] = null; zeigen[5] = null;
      if (luecke === 0) zeigen[4] = null; else if (luecke === 2) zeigen[3] = null; else { zeigen[4] = null; }
      tipp = "Der Stein darüber ist die Summe. Rechne minus: Welche Zahl fehlt unten?";
    }
    // Nur der gesuchte Stein zeigt ein ?, die anderen leeren Steine bleiben leer
    const bild = mauerSvg(zeigen.map(function (z, i) { return z === null ? (i === luecke ? null : "") : z; }));
    const frage = luecke === 5 ? "Welche Zahl steht ganz oben in der Zahlenmauer?" : "Welche Zahl fehlt unten in der Zahlenmauer?";
    return { typ: "eingabe", bild: bild, frage: frage, blattFrage: luecke === 5 ? "Oben steht ☐" : "Unten fehlt ☐", loesung: String(alle[luecke]), tipp: tipp,
      erklaerung: "Unten: " + u.join(", ") + ". Mitte: " + m.join(", ") + ". Oben: " + alle[5] + "." };
  }

  const ARTEN = {
    plus: function (st, r) { return plusMinus("plus", st, r); },
    minus: function (st, r) { return plusMinus("minus", st, r); },
    ergaenzen: ergaenzen, zerlegen: zerlegen, verdoppeln: verdoppeln, mengen: mengen, zahlenmauer: zahlenmauer
  };

  function aufgaben(stufe, d, anzahl, zufall) {
    const r = zufall || Math.random;
    // gemischt: Aufgaben reihum aus den genannten Stufen
    // "teile": eigene Teil-Stufen (z. B. Plus und Minus mit Übergang), "arten": Nummern anderer Stufen
    function teile(st) {
      if (st.art !== "gemischt") return [st];
      if (st.teile) return st.teile;
      let liste = [];
      (st.arten || []).forEach(function (nr) {
        const x = d.stufen.find(function (s) { return s.nummer === nr; });
        if (x && x !== st) liste = liste.concat(teile(x));
      });
      return liste;
    }
    const quellen = teile(stufe);
    const liste = [], gesehen = {};
    for (let v = 0; liste.length < anzahl && v < anzahl * 30; v++) {
      const st = quellen[liste.length % quellen.length];
      const a = ARTEN[st.art](st, r);
      if (!a.tipp) a.tipp = st.tipp || stufe.tipp;
      const id = a.frage + "|" + (a.bild || "");
      if (gesehen[id] && v < anzahl * 20) continue;
      gesehen[id] = true;
      liste.push(a);
    }
    return stufe.art === "gemischt" ? K.mischen(liste, r) : liste;
  }

  window.Raupe = { aufgaben: aufgaben };
})();
