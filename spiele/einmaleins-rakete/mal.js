/*
 * Einmaleins-Rakete: Aufgaben zum Einmaleins, Teilen mit Rest und Malnehmen mit größeren Zahlen.
 * Wird vom Spiel und vom Arbeitsblatt genutzt (gleiche Blatt-Nr. → gleiche Aufgaben).
 * Stufen stehen in inhalte/mathe/klasse-N/einmaleins-rakete.json. Arten:
 *   "mal", "geteilt", "luecke" (Einmaleins mit den Reihen aus "reihen"),
 *   "rest" (Teilen mit Rest), "zehner" (4 · 30, 240 : 6), "halbschriftlich" (23 · 4), "gemischt".
 */
(function () {
  "use strict";
  const K = window.Knobelkiste;

  function zz(r, von, bis) { return von + Math.floor(r() * (bis - von + 1)); }
  function reihe(stufe, r) { const l = stufe.reihen || [2, 3, 4, 5, 6, 7, 8, 9]; return l[zz(r, 0, l.length - 1)]; }

  const ARTEN = {
    mal: function (stufe, r) {
      const a = reihe(stufe, r), b = zz(r, 1, 10);
      const links = r() < 0.5;
      const x = links ? a : b, y = links ? b : a;
      return { typ: "eingabe", frage: "**" + x + " · " + y + "** = ?", blattFrage: x + " · " + y + " = ☐", loesung: String(a * b),
        erklaerung: x + " · " + y + " = " + a * b + "." };
    },
    geteilt: function (stufe, r) {
      const a = reihe(stufe, r), b = zz(r, 1, 10);
      return { typ: "eingabe", frage: "**" + a * b + " : " + a + "** = ?", blattFrage: a * b + " : " + a + " = ☐", loesung: String(b),
        erklaerung: a * b + " : " + a + " = " + b + ", denn " + b + " · " + a + " = " + a * b + "." };
    },
    luecke: function (stufe, r) {
      const a = reihe(stufe, r), b = zz(r, 2, 10);
      return { typ: "eingabe", frage: "**" + a + " · ? = " + a * b + "**", blattFrage: a + " · ☐ = " + a * b, loesung: String(b),
        erklaerung: a + " · " + b + " = " + a * b + "." };
    },
    rest: function (stufe, r) {
      const a = reihe(stufe, r);
      let n;
      do { n = zz(r, a + 1, a * 10 + a - 1); } while (n % a === 0);
      const q = Math.floor(n / a), rest = n % a;
      const richtig = q + " R " + rest;
      const falsch = [(q - 1) + " R " + (rest + a), q + " R " + (rest === a - 1 ? rest - 1 : rest + 1), (q + 1) + " R " + rest]
        .filter(function (f, i, l) { return f !== richtig && l.indexOf(f) === i && !/^0 R|^-/.test(f); });
      return { typ: "auswahl", frage: "**" + n + " : " + a + "** = ?", blattFrage: n + " : " + a + " = ☐", optionen: [richtig].concat(K.mischen(falsch, r).slice(0, 2)),
        loesung: richtig, festeReihenfolge: false,
        erklaerung: n + " : " + a + " = " + q + " Rest " + rest + ", denn " + q + " · " + a + " = " + q * a + " und es bleiben " + rest + " übrig. Der Rest ist immer kleiner als " + a + "." };
    },
    zehner: function (stufe, r) {
      const a = reihe(stufe, r), b = zz(r, 2, 9) * 10;
      if (r() < 0.5) {
        return { typ: "eingabe", frage: "**" + a + " · " + b + "** = ?", blattFrage: a + " · " + b + " = ☐", loesung: String(a * b),
          erklaerung: a + " · " + b / 10 + " = " + a * b / 10 + ", also ist " + a + " · " + b + " = " + a * b + "." };
      }
      return { typ: "eingabe", frage: "**" + a * b + " : " + a + "** = ?", blattFrage: a * b + " : " + a + " = ☐", loesung: String(b),
        erklaerung: a * b / 10 + " : " + a + " = " + b / 10 + ", also ist " + a * b + " : " + a + " = " + b + "." };
    },
    halbschriftlich: function (stufe, r) {
      const a = zz(r, 2, 9);
      let z;
      do { z = zz(r, 12, 49); } while (z % 10 === 0);
      const zehner = z - z % 10, einer = z % 10;
      return { typ: "eingabe", frage: "**" + z + " · " + a + "** = ?", blattFrage: z + " · " + a + " = ☐", loesung: String(z * a),
        tipp: "Zerlege: " + z + " = " + zehner + " + " + einer + ". Rechne erst " + zehner + " · " + a + ", dann " + einer + " · " + a + ", und addiere.",
        erklaerung: z + " · " + a + " = " + zehner + " · " + a + " + " + einer + " · " + a + " = " + zehner * a + " + " + einer * a + " = " + z * a + "." };
    }
  };

  function aufgaben(stufe, d, anzahl, zufall) {
    const r = zufall || Math.random;
    const arten = stufe.art === "gemischt" ? (stufe.arten || ["mal", "geteilt", "rest", "zehner", "halbschriftlich"]) : [stufe.art];
    const liste = [], gesehen = {};
    for (let v = 0; liste.length < anzahl && v < anzahl * 30; v++) {
      const art = arten[liste.length % arten.length];
      const a = ARTEN[art](stufe, r);
      if (gesehen[a.frage]) continue;
      gesehen[a.frage] = true;
      liste.push(a);
    }
    return stufe.art === "gemischt" ? K.mischen(liste, r) : liste;
  }

  window.Einmaleins = { aufgaben: aufgaben };
})();
