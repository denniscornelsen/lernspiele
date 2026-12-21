/*
 * Sammelt alle Texte, die die Knobelkiste vorliest, und schreibt sie nach texte.json.
 * Danach erzeugt erzeugen.py daraus die Sprachaufnahmen in audio/.
 *
 * Aufruf (im Ordner über "lernspiele" einen Webserver starten, z. B. python3 -m http.server 8765):
 *   node werkzeuge/stimmen/texte-sammeln.js http://localhost:8765/lernspiele/
 * Braucht Node.js mit Playwright (Chromium).
 */
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const BASIS = process.argv[2] || "http://localhost:8765/lernspiele/";
const WURZEL = path.join(__dirname, "..", "..");
const KLASSEN = [1, 2, 3, 4];

// Spiele mit gemeinsam/runde.js: welches Feld wird vorgelesen, in welcher Sprache?
// "fragen" = der Fragetext (Knopf "Vorlesen"), sonst ein Feld der Aufgabe.
// "alle": Hörspiele bekommen immer Aufnahmen, auch wenn es viele Texte sind.
const RUNDE_SPIELE = [
  ["daten-zoo", "fragen", "de"], ["formen-baustelle", "fragen", "de"], ["forscher-station", "fragen", "de"],
  ["groessen-markt", "fragen", "de"], ["karten-kompass", "fragen", "de"], ["kinder-rat", "fragen", "de"],
  ["satzglieder-zug", "fragen", "de"], ["strom-werkstatt", "fragen", "de"], ["wortfamilien-garten", "fragen", "de"],
  ["zahlen-tresor", "fragen", "de"], ["zeitleiste", "fragen", "de"], ["zeitmaschine", "fragen", "de"], ["abc-buecherei", "fragen", "de"],
  ["buchstaben-zoo", "fragen", "de", "alle"], ["rechen-raupe", "fragen", "de"], ["hoer-rallye", "text", "de", "alle"],
  ["listen-and-click", "sagen", "en"], ["word-wizard", "englisch", "en"], ["sentence-builder", "satz", "en"]
];
// Ältere Spiele ohne runde.js (ihre Texte werden oben direkt aus den Inhalten gelesen)
const OHNE_RUNDE = ["wortarten-fabrik", "lese-expedition", "geschichten-werkstatt", "rechtschreib-detektive"];
const RUNDEN = 300;      // Runden pro Durchgang
const MAX_DURCHGAENGE = 12; // kommt danach immer noch Neues dazu, sind es Zufallszahlen: keine Aufnahmen
const MAX_TEXTE = 300;      // Stufen mit mehr verschiedenen Texten bekommen keine Aufnahmen (zu groß)

// Gleiche Regel wie textNormal() in gemeinsam/app.js: Emojis werden nicht mitgesprochen
const EMOJI = /\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}\u{1F3FB}-\u{1F3FF}\uFE0F\u200D\u20E3]/gu;
function normal(text) {
  let t = String(text);
  if (t.search(EMOJI) >= 0) t = t.replace(EMOJI, "").replace(/\s+([.,!?:])/g, "$1");
  return t.replace(/\s+/g, " ").trim();
}

// Hinweise der Figur (Familie Knobelkiste) werden in Sätze geteilt, damit "Noch nicht." + Tipp
// aus Aufnahmen zusammengesetzt werden kann. Gleiche Regel wie saetze() in gemeinsam/app.js.
function saetze(text) { return normal(text).split(/(?<=[.!?])\s+(?=[A-ZÄÖÜ„"])/).filter(Boolean); }
// Bausteine: Gibt es für einen Satz keine Aufnahme (Zufallszahlen), wird er aus Zahlen, Rechenzeichen
// und den Wortgruppen dazwischen zusammengesetzt. Gleiche Regel wie bausteine() in gemeinsam/app.js.
const ZEICHEN = { "+": "plus", "−": "minus", "-": "minus", "=": "gleich", "<": "kleiner als", ">": "größer als", "·": "mal", "€": "Euro" };
function bausteine(satz) {
  const teile = [];
  normal(satz).split(/(\d+(?:[.,]\d+)*|(?<=^|\s)[+−\-=<>·?€](?=\s|$)|[„“]|,\s|(?<=:)\s)/).forEach(function (t) {
    t = t.trim();
    if (ZEICHEN[t]) teile.push(ZEICHEN[t]);
    else if (/^\d/.test(t)) teile.push(t);
    else { t = t.replace(/^[\s,.;:!?…]+/, "").replace(/[.,;]+$/, "").trim(); if (/\p{L}/u.test(t)) teile.push(t); }
  });
  return teile;
}
function bausteineDazu(menge, text) {
  saetze(text).forEach(function (satz) { bausteine(satz).forEach(function (t) { menge.add(t); }); });
}
// Zahlen gibt es immer als Baustein (Klasse 1 und 2 langsam bis 100)
const ZAHLEN_BIS = 1000, ZAHLEN_LANGSAM_BIS = 100;
// Klasse 1 und 2 hören eine langsamere Stimme (eigene Aufnahmen in audio/de-langsam/)
const LANGSAM_BIS_KLASSE = 2;

function hinweisDazu(menge, text) {
  if (!text) return;
  menge.add(normal(text));
  saetze(text).forEach(function (t) { menge.add(t); });
}
// Feste Sätze, die die Figur in vielen Spielen sagt
const FESTE_HINWEISE = ["Noch nicht.", "Super, richtig!", "Richtig!", "Versuche es noch einmal."];

// Bausteine einer Stufe ohne Zahlen; sind es zu viele verschiedene, lohnt es sich nicht
function bausteinMenge(texte) {
  const menge = new Set();
  texte.forEach(function (t) { bausteineDazu(menge, t); });
  // Ganze Zahlen bis ZAHLEN_BIS gibt es immer, größere nicht (zu viele); Kommazahlen nur wenige
  const ergebnis = [...menge].filter(function (t) { return !/^\d+(\.\d+)*$/.test(t); });
  const woerter = ergebnis.filter(function (t) { return !/^\d/.test(t); });
  return woerter.length <= MAX_TEXTE && ergebnis.length - woerter.length <= MAX_TEXTE ? new Set(ergebnis) : new Set();
}

function lies(datei) {
  try { return JSON.parse(fs.readFileSync(path.join(WURZEL, datei), "utf8")); } catch (e) { return null; }
}

(async () => {
  const texte = { de: new Set(), en: new Set(), "de-langsam": new Set() };
  const ohne = [];
  FESTE_HINWEISE.forEach(function (t) { texte.de.add(t); texte["de-langsam"].add(t); });
  for (let z = 0; z <= ZAHLEN_BIS; z++) {
    texte.de.add(String(z));
    if (z <= ZAHLEN_LANGSAM_BIS) texte["de-langsam"].add(String(z));
  }
  Object.values(ZEICHEN).forEach(function (t) { texte.de.add(t); texte["de-langsam"].add(t); });
  const browser = await chromium.launch();
  const seite = await browser.newPage();

  for (const klasse of KLASSEN) {
    // Texte dieser Klasse (danach in die Gesamtliste, Klasse 1 und 2 auch in die langsame)
    const texteK = { de: new Set(), en: new Set() };
    // Ältere Spiele: Texte direkt aus den Inhaltsdateien
    const wortarten = lies("inhalte/deutsch/klasse-" + klasse + "/wortarten.json");
    if (wortarten) wortarten.stufen.forEach(function (s) {
      (s.saetze || []).forEach(function (x) { texteK.de.add(normal(x.satz.replace(/[\[\]]/g, ""))); });
      Object.values(s.woerter || {}).forEach(function (l) { l.forEach(function (w) { texteK.de.add(normal(w)); }); });
    });
    const lese = lies("inhalte/deutsch/klasse-" + klasse + "/lese-expedition.json");
    if (lese) lese.stationen.forEach(function (st) {
      (st.fragen || []).forEach(function (f) {
        hinweisDazu(texteK.de, f.erklaerung);
        const t = f.typ === "richtigfalsch" ? "Stimmt das? „" + f.aussage + "“" : f.typ === "finden" ? f.auftrag : f.frage;
        if (t) texteK.de.add(normal(t));
      });
    });

    if (wortarten && wortarten.wortarten) Object.values(wortarten.wortarten).forEach(function (w) {
      hinweisDazu(texteK.de, w.tipp && "Noch nicht. " + w.tipp);
      hinweisDazu(texteK.de, w.erklaerung);
    });
    const werkstatt = lies("inhalte/deutsch/klasse-" + klasse + "/geschichten-werkstatt.json");
    if (werkstatt) JSON.stringify(werkstatt).replace(/"tipp":"((?:[^"\\]|\\.)*)"/g, function (_, t) { hinweisDazu(texteK.de, JSON.parse('"' + t + '"')); });

    // Alle Spiele mit runde.js: Fragen nur für die Liste oben, Tipps der Figur für alle
    const katalog = lies("katalog.json");
    const alleSpiele = RUNDE_SPIELE.slice();
    katalog.spiele.forEach(function (sp) {
      if (OHNE_RUNDE.indexOf(sp.id) >= 0) return;
      if (!alleSpiele.some(function (x) { return x[0] === sp.id; })) alleSpiele.push([sp.id, null, "de"]);
    });
    for (const [spiel, feld, sprache, alle] of alleSpiele) {
      await seite.goto(BASIS + "spiele/" + spiel + "/?klasse=" + klasse + "&test=1");
      const da = await seite.waitForFunction(() => window.__rundeStufen || document.querySelector(".r-fehler:not(.versteckt)"), null, { timeout: 15000 }).catch(() => null);
      if (!da || !(await seite.evaluate(() => !!window.__rundeStufen))) continue;
      const n = await seite.evaluate(() => __rundeStufen());
      for (let s = 0; s < n; s++) {
        const gefunden = new Set();
        // Tipps (meist fest) und Erklärungen (oft mit Zufallswörtern) getrennt prüfen,
        // damit feste Tipps auch dann Aufnahmen bekommen, wenn die Erklärungen zu viele sind
        const hinweise = new Set(), erklaerungen = new Set();
        let fertig = false, hinweiseFertig = false, erklaerungenFertig = false;
        for (let d = 0; d < MAX_DURCHGAENGE && !(fertig && hinweiseFertig && erklaerungenFertig); d++) {
          const runde = await seite.evaluate(([s, r]) => __rundeFragen(s, r), [s, RUNDEN]);
          const vorher = gefunden.size, vorherH = hinweise.size, vorherE = erklaerungen.size;
          // "fragen": dazu die Antworten (Klasse 1 und 2) und Wörter zum Anhören (Buchstaben-Zoo)
          (feld ? runde[feld] : []).concat(feld === "fragen" ? (runde.antworten || []).concat(runde.wort || []) : [])
            .forEach(function (t) { gefunden.add(normal(t)); });
          runde.tipp.forEach(function (t) { hinweisDazu(hinweise, "Noch nicht. " + t); hinweisDazu(hinweise, t); });
          runde.erklaerung.forEach(function (t) { hinweisDazu(erklaerungen, t); });
          fertig = d > 0 && gefunden.size === vorher;
          hinweiseFertig = d > 0 && hinweise.size === vorherH;
          erklaerungenFertig = d > 0 && erklaerungen.size === vorherE;
        }
        // Tipps und Erklärungen der Figur (nur feste Texte, keine Zufallszahlen)
        [[hinweise, hinweiseFertig], [erklaerungen, erklaerungenFertig]].forEach(function ([menge, ok]) {
          if (ok && menge.size <= MAX_TEXTE) menge.forEach(function (t) { texteK.de.add(t); });
          else bausteinMenge(menge).forEach(function (t) { texteK.de.add(t); });
        });
        if (gefunden.size > MAX_TEXTE && alle !== "alle") fertig = false;
        if (!feld) continue;
        if (fertig) gefunden.forEach(function (t) { texteK[sprache].add(t); });
        else ohne.push(spiel + " Klasse " + klasse + " Stufe " + (s + 1) + " (" + gefunden.size + "+ Texte)");
        // Ohne eigene Aufnahme: Bausteine, aus denen sich die Sätze zusammensetzen lassen
        if (sprache === "de" && !fertig) bausteinMenge(gefunden).forEach(function (t) { texteK.de.add(t); });
      }
    }
    texteK.de.forEach(function (t) { texte.de.add(t); if (klasse <= LANGSAM_BIS_KLASSE) texte["de-langsam"].add(t); });
    texteK.en.forEach(function (t) { texte.en.add(t); });
  }
  await browser.close();

  const ergebnis = {
    hinweis: "Automatisch erzeugt mit texte-sammeln.js. Nicht von Hand ändern.",
    ohneAufnahmen: ohne,
    de: [...texte.de].filter(Boolean).sort(),
    en: [...texte.en].filter(Boolean).sort(),
    "de-langsam": [...texte["de-langsam"]].filter(Boolean).sort()
  };
  fs.writeFileSync(path.join(__dirname, "texte.json"), JSON.stringify(ergebnis, null, 1) + "\n");
  console.log("Deutsch:", ergebnis.de.length, "Englisch:", ergebnis.en.length, "Deutsch langsam:", ergebnis["de-langsam"].length);
  console.log("Ohne Aufnahmen (Zufallszahlen, Browser-Stimme):", ohne.join("; ") || "keine");
})().catch(function (e) { console.error(e); process.exit(1); });
