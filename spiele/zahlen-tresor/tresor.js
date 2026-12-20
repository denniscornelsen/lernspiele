/*
 * Zahlen-Tresor: Aufgaben zum Zahlenraum bis 1 Million (Spiel und Arbeitsblatt).
 * Die Aufgaben werden erzeugt; Stufen und Texte stehen in inhalte/mathe/klasse-N/zahlen-tresor.json.
 */
(function () {
  "use strict";
  const K = window.Knobelkiste;
  const Z = function (n) { return K.zahlText(n); };

  function zufallsZahl(r, min, max) { return min + Math.floor(r() * (max - min + 1)); }
  function stellenAnzahl(d) { return String(d.max - 1).length; }
  // Kleinste Zahl für Vergleiche und Nachbarn (Klasse 1: ab 0, sonst ab der ersten mehrstelligen Zahl)
  function untergrenze(d) { return d.min != null ? d.min : Math.pow(10, stellenAnzahl(d) - 1); }

  const ARTEN = {
    stellenwert: function (d, r) {
      const st = stellenAnzahl(d);
      let n, pos, ziffer;
      do {
        n = zufallsZahl(r, Math.pow(10, st - 1), Math.min(Math.pow(10, st), d.max) - 1);
        pos = zufallsZahl(r, 0, st - 1);
        ziffer = Math.floor(n / Math.pow(10, pos)) % 10;
      } while (ziffer === 0 || String(n).split(String(ziffer)).length !== 2);
      if (r() < 0.5) {
        return { typ: "eingabe", frage: "Welche Ziffer steht in **" + Z(n) + "** an der " + d.stellen[pos] + "stelle?", loesung: String(ziffer) };
      }
      const wert = ziffer * Math.pow(10, pos);
      const optionen = [wert].concat([wert * 10, wert / 10].filter(function (x) { return x >= 1 && x < Math.max(d.max, 100); })).map(Z);
      if (optionen.length < 3) optionen.push(Z(wert * 100));
      return { typ: "auswahl", frage: "Welchen Wert hat die Ziffer **" + ziffer + "** in **" + Z(n) + "**?", optionen: optionen, loesung: Z(wert) };
    },
    zusammensetzen: function (d, r) {
      const st = stellenAnzahl(d);
      let ziffern, n;
      do { // Klasse 1: höchstens bis 20
        ziffern = [];
        for (let i = 0; i < st; i++) ziffern.push(i === st - 1 ? zufallsZahl(r, 1, 9) : (r() < 0.3 ? 0 : zufallsZahl(r, 1, 9)));
        n = 0;
        ziffern.forEach(function (z, i) { n += z * Math.pow(10, i); });
      } while (n >= d.max);
      const teile = [];
      for (let i = st - 1; i >= 0; i--) {
        if (ziffern[i] === 0) continue;
        teile.push(r() < 0.5 ? ziffern[i] + " " + d.kuerzel[i] : Z(ziffern[i] * Math.pow(10, i)));
      }
      return { typ: "eingabe", frage: "Welche Zahl ist das? " + teile.join(" + "), loesung: String(n) };
    },
    nachbarn: function (d, r) {
      const st = stellenAnzahl(d);
      // Nachbarzahlen: Klasse 4 Tausender/Zehntausender, kleinere Klassen z. B. Zehner/Hunderter (d.nachbarn)
      // Klasse 1: "nachbarn": [] → nur Vorgänger und Nachfolger
      const stufen = d.nachbarn || [1000, 10000];
      const art = zufallsZahl(r, 0, 1 + stufen.length);
      const uebergang = stufen[0] || 10;
      let n = zufallsZahl(r, Math.max(d.min != null ? d.min + 1 : 1, Math.pow(10, st - 2)), d.max - 2);
      if (r() < 0.4) n = Math.round(n / uebergang) * uebergang + (r() < 0.5 ? 0 : -1); // Übergänge üben
      if (n < 1) n = 1;
      if (n > d.max - 2) n = d.max - 2;
      if (art === 0) return { typ: "eingabe", frage: "Wie heißt der **Vorgänger** von " + Z(n) + "?", loesung: String(n - 1) };
      if (art === 1) return { typ: "eingabe", frage: "Wie heißt der **Nachfolger** von " + Z(n) + "?", loesung: String(n + 1) };
      const schritt = art === 2 ? stufen[0] : stufen[1];
      let m = n;
      while (m % schritt === 0) m += zufallsZahl(r, 1, schritt - 1);
      if (m >= d.max) m -= schritt;
      const unten = Math.floor(m / schritt) * schritt;
      const wort = d.stellen[Math.round(Math.log10(schritt))];
      return { typ: "eingabe", frage: "Nachbar" + wort.toLowerCase() + " von " + Z(m) + ": " + Z(unten) + " und …?", loesung: String(unten + schritt),
        blattFrage: "Nachbar" + wort.toLowerCase() + " von " + Z(m) + ": " + Z(unten) + " und" };
    },
    runden: function (d, r) {
      const st = stellenAnzahl(d);
      const n = zufallsZahl(r, Math.pow(10, st - 1), d.max - 1);
      const pos = zufallsZahl(r, 1, d.rundenBis || st - 2); // höchste Rundungsstelle (Klasse 3: Hunderter)
      const p = Math.pow(10, pos);
      return { typ: "eingabe", frage: "Runde **" + Z(n) + "** auf " + d.stellen[pos] + ".", loesung: String(Math.round(n / p) * p),
        erklaerung: "Die Ziffer rechts neben der " + d.stellen[pos] + "stelle ist " + (Math.floor(n / (p / 10)) % 10) + ". Gerundet: " + Z(Math.round(n / p) * p) + "." };
    },
    vergleichen: function (d, r) {
      const st = stellenAnzahl(d);
      const a = zufallsZahl(r, untergrenze(d), d.max - 1);
      let b;
      const art = r();
      if (art < 0.1) b = a;
      else if (art < 0.55 && a >= 10) {
        // zwei Ziffern tauschen
        const t = String(a).split("");
        const i = zufallsZahl(r, 0, t.length - 2);
        const x = t[i]; t[i] = t[i + 1]; t[i + 1] = x;
        b = Number(t.join(""));
        if (b < Math.pow(10, st - 1)) b = a + 1000;
      } else b = a + (r() < 0.5 ? -1 : 1) * Math.pow(10, zufallsZahl(r, 0, Math.max(0, st - 2))) * zufallsZahl(r, 1, d.max <= 20 ? 5 : 9);
      if (b >= d.max) b = a - 1;
      if (b < untergrenze(d)) b = a + 1;
      const zeichen = a < b ? "<" : a > b ? ">" : "=";
      return { typ: "auswahl", frage: "**" + Z(a) + "**   ?   **" + Z(b) + "**", optionen: ["<", ">", "="], festeReihenfolge: true, loesung: zeichen,
        blattFrage: Z(a) + " ☐ " + Z(b) };
    },
    zahlenstrahl: function (d, r) {
      // Schrittweiten: in Klasse 4 1 000 bis 100 000, bis 1 000 dann 1, 10 und 100
      const schritte = [1, 10, 100, 1000, 10000, 100000].filter(function (s) { return s * 10 <= d.max && s * 1000 >= d.max; });
      const schritt = schritte[zufallsZahl(r, 0, schritte.length - 1)];
      const start = schritt * 10 >= d.max - 1 ? 0 : zufallsZahl(r, 0, Math.floor(d.max / schritt / 10) - 1) * schritt * 10;
      let k;
      do { k = zufallsZahl(r, 1, 9); } while (k === 5);
      const loesung = start + k * schritt;
      // SVG: 10 Schritte, beschriftet am Anfang, in der Mitte und am Ende
      let svg = '<svg viewBox="0 0 640 110" width="640" role="img" aria-label="Zahlenstrahl">' +
        '<line x1="40" y1="60" x2="600" y2="60" stroke="#263238" stroke-width="3"/>';
      for (let i = 0; i <= 10; i++) {
        const x = 60 + i * 52;
        const lang = i === 0 || i === 5 || i === 10;
        svg += '<line x1="' + x + '" y1="' + (lang ? 44 : 50) + '" x2="' + x + '" y2="' + (lang ? 76 : 70) + '" stroke="#263238" stroke-width="' + (lang ? 3 : 2) + '"/>';
        if (lang) svg += '<text x="' + x + '" y="100" text-anchor="middle" font-size="17" font-weight="700" fill="#263238">' + Z(start + i * schritt) + "</text>";
      }
      const px = 60 + k * 52;
      svg += '<path d="M' + px + ' 40 L' + (px - 9) + ' 22 L' + (px - 3) + ' 22 L' + (px - 3) + ' 4 L' + (px + 3) + ' 4 L' + (px + 3) + ' 22 L' + (px + 9) + ' 22 Z" fill="#e53935"/></svg>';
      return { typ: "eingabe", bild: svg, frage: "Welche Zahl zeigt der rote Pfeil?", blattFrage: "Der Pfeil zeigt auf ☐", loesung: String(loesung),
        erklaerung: "Ein Schritt ist " + Z(schritt) + " groß. Der Pfeil zeigt auf " + Z(loesung) + "." };
    }
  };

  function aufgaben(stufe, d, anzahl, zufall) {
    const r = zufall || Math.random;
    const liste = [];
    for (let i = 0; i < anzahl; i++) liste.push(ARTEN[stufe.art](d, r));
    return liste;
  }

  window.Tresor = { aufgaben: aufgaben };
})();
