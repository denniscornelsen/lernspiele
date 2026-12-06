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
  ["zahlen-tresor", "fragen", "de"], ["zeitleiste", "fragen", "de"], ["abc-buecherei", "fragen", "de"], ["hoer-rallye", "text", "de", "alle"],
  ["listen-and-click", "sagen", "en"], ["word-wizard", "englisch", "en"], ["sentence-builder", "satz", "en"]
];
const RUNDEN = 300;      // Runden pro Durchgang
const MAX_DURCHGAENGE = 12; // kommt danach immer noch Neues dazu, sind es Zufallszahlen: keine Aufnahmen
const MAX_TEXTE = 300;      // Stufen mit mehr verschiedenen Texten bekommen keine Aufnahmen (zu groß)

function normal(text) { return String(text).replace(/\s+/g, " ").trim(); }

function lies(datei) {
  try { return JSON.parse(fs.readFileSync(path.join(WURZEL, datei), "utf8")); } catch (e) { return null; }
}

(async () => {
  const texte = { de: new Set(), en: new Set() };
  const ohne = [];
  const browser = await chromium.launch();
  const seite = await browser.newPage();

  for (const klasse of KLASSEN) {
    // Ältere Spiele: Texte direkt aus den Inhaltsdateien
    const wortarten = lies("inhalte/deutsch/klasse-" + klasse + "/wortarten.json");
    if (wortarten) wortarten.stufen.forEach(function (s) {
      (s.saetze || []).forEach(function (x) { texte.de.add(normal(x.satz.replace(/[\[\]]/g, ""))); });
      Object.values(s.woerter || {}).forEach(function (l) { l.forEach(function (w) { texte.de.add(normal(w)); }); });
    });
    const lese = lies("inhalte/deutsch/klasse-" + klasse + "/lese-expedition.json");
    if (lese) lese.stationen.forEach(function (st) {
      (st.fragen || []).forEach(function (f) {
        const t = f.typ === "richtigfalsch" ? "Stimmt das? „" + f.aussage + "“" : f.typ === "finden" ? f.auftrag : f.frage;
        if (t) texte.de.add(normal(t));
      });
    });

    for (const [spiel, feld, sprache, alle] of RUNDE_SPIELE) {
      await seite.goto(BASIS + "spiele/" + spiel + "/?klasse=" + klasse + "&test=1");
      const da = await seite.waitForFunction(() => window.__rundeStufen || document.querySelector(".r-fehler:not(.versteckt)"), null, { timeout: 15000 }).catch(() => null);
      if (!da || !(await seite.evaluate(() => !!window.__rundeStufen))) continue;
      const n = await seite.evaluate(() => __rundeStufen());
      for (let s = 0; s < n; s++) {
        const gefunden = new Set();
        let fertig = false;
        for (let d = 0; d < MAX_DURCHGAENGE && !fertig; d++) {
          const liste = await seite.evaluate(([s, f, r]) => __rundeFragen(s, r)[f], [s, feld, RUNDEN]);
          const vorher = gefunden.size;
          liste.forEach(function (t) { gefunden.add(normal(t)); });
          fertig = d > 0 && gefunden.size === vorher;
        }
        if (gefunden.size > MAX_TEXTE && alle !== "alle") fertig = false;
        if (fertig) gefunden.forEach(function (t) { texte[sprache].add(t); });
        else ohne.push(spiel + " Klasse " + klasse + " Stufe " + (s + 1) + " (" + gefunden.size + "+ Texte)");
      }
    }
  }
  await browser.close();

  const ergebnis = {
    hinweis: "Automatisch erzeugt mit texte-sammeln.js. Nicht von Hand ändern.",
    ohneAufnahmen: ohne,
    de: [...texte.de].filter(Boolean).sort(),
    en: [...texte.en].filter(Boolean).sort()
  };
  fs.writeFileSync(path.join(__dirname, "texte.json"), JSON.stringify(ergebnis, null, 1) + "\n");
  console.log("Deutsch:", ergebnis.de.length, "Englisch:", ergebnis.en.length);
  console.log("Ohne Aufnahmen (Zufallszahlen, Browser-Stimme):", ohne.join("; ") || "keine");
})().catch(function (e) { console.error(e); process.exit(1); });
