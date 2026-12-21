/*
 * Knobelkiste – Offline-Speicher.
 * Holt immer zuerst die neueste Version aus dem Netz und merkt sie sich.
 * Nur wenn das WLAN weg ist oder zu langsam antwortet (4 Sekunden),
 * wird die gespeicherte Version gezeigt.
 * Bei neuen Dateien: VERSION erhöhen und Datei in DATEIEN eintragen.
 *
 * Sprachaufnahmen (audio/<sprache>/<prüfsumme>.ogg, Klasse 1 und 2 auch audio/de-langsam/) ändern sich nie, ihr Name hängt am Text.
 * Sie liegen in einem eigenen Speicher, der bei neuen Versionen erhalten bleibt
 * (gemeinsam/app.js lädt sie im Hintergrund vor), und kommen zuerst aus dem Speicher.
 */
const VERSION = "knobelkiste-v23";
const AUDIO = "knobelkiste-audio";
const DATEIEN = [
  "./",
  "index.html",
  "antworten.html",
  "impressum.html",
  "willkommen.html",
  "datenschutz.html",
  "gemeinsam/antworten.js",
  "gemeinsam/antworten.css",
  "gemeinsam/jspdf/jspdf.umd.min.js",
  "katalog.json",
  "audio/index.json",
  "gemeinsam/stil.css",
  "gemeinsam/app.js",
  "gemeinsam/icon.svg",
  "gemeinsam/maskottchen/familie.json",
  "gemeinsam/maskottchen/lautsprecher.svg",
  "gemeinsam/maskottchen/kiki-denkt.svg",
  "gemeinsam/maskottchen/kiki-freut.svg",
  "gemeinsam/maskottchen/kiki-erklaert.svg",
  "gemeinsam/maskottchen/kalle-denkt.svg",
  "gemeinsam/maskottchen/kalle-freut.svg",
  "gemeinsam/maskottchen/kalle-erklaert.svg",
  "gemeinsam/runde.js",
  "gemeinsam/runde.css",
  "gemeinsam/blatt.css",
  "gemeinsam/schrift/andika-400.woff2",
  "gemeinsam/schrift/andika-700.woff2",
  "spiele/wortarten-fabrik/index.html",
  "spiele/wortarten-fabrik/spiel.css",
  "spiele/wortarten-fabrik/spiel.js",
  "spiele/wortarten-fabrik/arbeitsblatt.html",
  "spiele/wortarten-fabrik/arbeitsblatt.css",
  "spiele/wortarten-fabrik/arbeitsblatt.js",
  "spiele/lese-expedition/index.html",
  "spiele/lese-expedition/spiel.css",
  "spiele/lese-expedition/spiel.js",
  "spiele/lese-expedition/text.js",
  "spiele/lese-expedition/arbeitsblatt.html",
  "spiele/lese-expedition/arbeitsblatt.css",
  "spiele/lese-expedition/arbeitsblatt.js",
  "spiele/geschichten-werkstatt/index.html",
  "spiele/geschichten-werkstatt/spiel.css",
  "spiele/geschichten-werkstatt/spiel.js",
  "spiele/geschichten-werkstatt/arbeitsblatt.html",
  "spiele/geschichten-werkstatt/arbeitsblatt.css",
  "spiele/geschichten-werkstatt/arbeitsblatt.js",
  "spiele/rechtschreib-detektive/index.html",
  "spiele/rechtschreib-detektive/spiel.css",
  "spiele/rechtschreib-detektive/spiel.js",
  "spiele/rechtschreib-detektive/faelle.js",
  "spiele/rechtschreib-detektive/arbeitsblatt.html",
  "spiele/rechtschreib-detektive/arbeitsblatt.css",
  "spiele/rechtschreib-detektive/arbeitsblatt.js",
  "inhalte/deutsch/klasse-4/rechtschreib-detektive.json",
  "inhalte/deutsch/klasse-4/wortarten.json",
  "inhalte/deutsch/klasse-4/geschichten-werkstatt.json",
  "inhalte/deutsch/klasse-4/lese-expedition.json",
  "spiele/zeitmaschine/index.html",
  "spiele/zeitmaschine/arbeitsblatt.html",
  "spiele/satzglieder-zug/index.html",
  "spiele/satzglieder-zug/zug.js",
  "spiele/satzglieder-zug/arbeitsblatt.html",
  "spiele/wortfamilien-garten/index.html",
  "spiele/wortfamilien-garten/arbeitsblatt.html",
  "inhalte/deutsch/klasse-4/zeitmaschine.json",
  "inhalte/deutsch/klasse-4/satzglieder-zug.json",
  "inhalte/deutsch/klasse-4/wortfamilien-garten.json",
  "spiele/hoer-rallye/index.html",
  "spiele/hoer-rallye/hoer.js",
  "spiele/hoer-rallye/arbeitsblatt.html",
  "inhalte/deutsch/klasse-4/hoer-rallye.json",
  "spiele/zahlen-tresor/arbeitsblatt.html",
  "spiele/zahlen-tresor/index.html",
  "spiele/zahlen-tresor/tresor.js",
  "inhalte/mathe/klasse-4/zahlen-tresor.json",
  "spiele/rechen-labor/arbeitsblatt.html",
  "spiele/rechen-labor/index.html",
  "spiele/rechen-labor/rechnen.js",
  "inhalte/mathe/klasse-4/rechen-labor.json",
  "spiele/formen-baustelle/arbeitsblatt.html",
  "spiele/formen-baustelle/formen.js",
  "spiele/formen-baustelle/index.html",
  "inhalte/mathe/klasse-4/formen-baustelle.json",
  "spiele/groessen-markt/arbeitsblatt.html",
  "spiele/groessen-markt/groessen.js",
  "spiele/groessen-markt/index.html",
  "inhalte/mathe/klasse-4/groessen-markt.json",
  "spiele/daten-zoo/arbeitsblatt.html",
  "spiele/daten-zoo/daten.js",
  "spiele/daten-zoo/index.html",
  "inhalte/mathe/klasse-4/daten-zoo.json",
  "spiele/forscher-station/arbeitsblatt.html",
  "spiele/forscher-station/index.html",
  "inhalte/sachunterricht/klasse-4/forscher-station.json",
  "spiele/strom-werkstatt/arbeitsblatt.html",
  "spiele/strom-werkstatt/index.html",
  "spiele/strom-werkstatt/strom.js",
  "inhalte/sachunterricht/klasse-4/strom-werkstatt.json",
  "spiele/karten-kompass/arbeitsblatt.html",
  "spiele/karten-kompass/index.html",
  "spiele/karten-kompass/kompass.js",
  "inhalte/sachunterricht/klasse-4/karten-kompass.json",
  "spiele/kinder-rat/arbeitsblatt.html",
  "spiele/kinder-rat/index.html",
  "inhalte/sachunterricht/klasse-4/kinder-rat.json",
  "spiele/zeitleiste/arbeitsblatt.html",
  "spiele/zeitleiste/index.html",
  "inhalte/sachunterricht/klasse-4/zeitleiste.json",
  "spiele/listen-and-click/arbeitsblatt.html",
  "spiele/listen-and-click/hoeren.js",
  "spiele/listen-and-click/index.html",
  "inhalte/englisch/klasse-4/listen-and-click.json",
  "spiele/word-wizard/arbeitsblatt.html",
  "spiele/word-wizard/index.html",
  "spiele/word-wizard/wizard.js",
  "inhalte/englisch/klasse-4/word-wizard.json",
  "spiele/sentence-builder/arbeitsblatt.html",
  "spiele/sentence-builder/index.html",
  "spiele/sentence-builder/saetze.js",
  "inhalte/englisch/klasse-4/sentence-builder.json",
  "inhalte/englisch/klasse-4/woerter.json",
  "spiele/abc-buecherei/index.html",
  "spiele/abc-buecherei/arbeitsblatt.html",
  "spiele/abc-buecherei/abc.js",
  "inhalte/deutsch/klasse-3/wortarten.json",
  "inhalte/deutsch/klasse-3/lese-expedition.json",
  "inhalte/deutsch/klasse-3/geschichten-werkstatt.json",
  "inhalte/deutsch/klasse-3/rechtschreib-detektive.json",
  "inhalte/deutsch/klasse-3/zeitmaschine.json",
  "inhalte/deutsch/klasse-3/satzglieder-zug.json",
  "inhalte/deutsch/klasse-3/wortfamilien-garten.json",
  "inhalte/deutsch/klasse-3/hoer-rallye.json",
  "inhalte/deutsch/klasse-3/abc-buecherei.json",
  "spiele/einmaleins-rakete/index.html",
  "spiele/einmaleins-rakete/arbeitsblatt.html",
  "spiele/einmaleins-rakete/mal.js",
  "inhalte/mathe/klasse-3/zahlen-tresor.json",
  "inhalte/mathe/klasse-3/rechen-labor.json",
  "inhalte/mathe/klasse-3/einmaleins-rakete.json",
  "inhalte/mathe/klasse-3/formen-baustelle.json",
  "inhalte/mathe/klasse-3/groessen-markt.json",
  "inhalte/mathe/klasse-3/daten-zoo.json",
  "inhalte/sachunterricht/klasse-3/forscher-station.json",
  "inhalte/sachunterricht/klasse-3/strom-werkstatt.json",
  "inhalte/sachunterricht/klasse-3/karten-kompass.json",
  "inhalte/sachunterricht/klasse-3/kinder-rat.json",
  "inhalte/sachunterricht/klasse-3/zeitleiste.json",
  "inhalte/englisch/klasse-3/listen-and-click.json",
  "inhalte/englisch/klasse-3/word-wizard.json",
  "inhalte/englisch/klasse-3/sentence-builder.json",
  "inhalte/englisch/klasse-3/woerter.json",
  "gemeinsam/maskottchen/kira-denkt.svg",
  "gemeinsam/maskottchen/kira-erklaert.svg",
  "gemeinsam/maskottchen/kira-freut.svg",
  "gemeinsam/maskottchen/kuno-denkt.svg",
  "gemeinsam/maskottchen/kuno-erklaert.svg",
  "gemeinsam/maskottchen/kuno-freut.svg",
  "spiele/buchstaben-zoo/arbeitsblatt.html",
  "spiele/buchstaben-zoo/buchstaben.js",
  "spiele/buchstaben-zoo/index.html",
  "spiele/rechen-raupe/arbeitsblatt.html",
  "spiele/rechen-raupe/index.html",
  "spiele/rechen-raupe/raupe.js",
  "inhalte/deutsch/klasse-1/abc-buecherei.json",
  "inhalte/deutsch/klasse-1/buchstaben-zoo.json",
  "inhalte/deutsch/klasse-1/hoer-rallye.json",
  "inhalte/deutsch/klasse-2/abc-buecherei.json",
  "inhalte/deutsch/klasse-2/buchstaben-zoo.json",
  "inhalte/deutsch/klasse-2/geschichten-werkstatt.json",
  "inhalte/deutsch/klasse-2/hoer-rallye.json",
  "inhalte/deutsch/klasse-2/lese-expedition.json",
  "inhalte/deutsch/klasse-2/rechtschreib-detektive.json",
  "inhalte/deutsch/klasse-2/wortarten.json",
  "inhalte/mathe/klasse-1/daten-zoo.json",
  "inhalte/mathe/klasse-1/formen-baustelle.json",
  "inhalte/mathe/klasse-1/groessen-markt.json",
  "inhalte/mathe/klasse-1/rechen-raupe.json",
  "inhalte/mathe/klasse-1/zahlen-tresor.json",
  "inhalte/mathe/klasse-2/daten-zoo.json",
  "inhalte/mathe/klasse-2/einmaleins-rakete.json",
  "inhalte/mathe/klasse-2/formen-baustelle.json",
  "inhalte/mathe/klasse-2/groessen-markt.json",
  "inhalte/mathe/klasse-2/rechen-raupe.json",
  "inhalte/mathe/klasse-2/zahlen-tresor.json",
  "inhalte/sachunterricht/klasse-1/forscher-station.json",
  "inhalte/sachunterricht/klasse-1/karten-kompass.json",
  "inhalte/sachunterricht/klasse-1/kinder-rat.json",
  "inhalte/sachunterricht/klasse-1/strom-werkstatt.json",
  "inhalte/sachunterricht/klasse-1/zeitleiste.json",
  "inhalte/sachunterricht/klasse-2/forscher-station.json",
  "inhalte/sachunterricht/klasse-2/karten-kompass.json",
  "inhalte/sachunterricht/klasse-2/kinder-rat.json",
  "inhalte/sachunterricht/klasse-2/strom-werkstatt.json",
  "inhalte/sachunterricht/klasse-2/zeitleiste.json"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(VERSION).then(function (cache) {
      // cache: "reload" umgeht den Browser-Cache, damit wirklich die neuen Dateien gespeichert werden
      return cache.addAll(DATEIEN.map(function (d) { return new Request(d, { cache: "reload" }); }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (namen) {
      return Promise.all(namen.filter(function (n) { return n !== VERSION && n !== AUDIO; }).map(function (n) { return caches.delete(n); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET" || new URL(event.request.url).origin !== location.origin) return;
  if (/\/audio\/[a-z-]+\/[0-9a-z]+\.ogg$/.test(new URL(event.request.url).pathname)) {
    event.respondWith(
      caches.open(AUDIO).then(function (cache) {
        return cache.match(event.request, { ignoreSearch: true }).then(function (gespeichert) {
          return gespeichert || fetch(event.request).then(function (antwort) {
            if (antwort.ok && antwort.status === 200) cache.put(event.request, antwort.clone());
            return antwort;
          });
        });
      })
    );
    return;
  }
  event.respondWith(
    caches.open(VERSION).then(function (cache) {
      const ausDemSpeicher = function () {
        // Ordner-Adressen (".../wortarten-fabrik/") sind als ".../index.html" gespeichert
        const url = new URL(event.request.url);
        const schluessel = url.pathname.endsWith("/") ? url.origin + url.pathname + "index.html" : event.request;
        return cache.match(schluessel, { ignoreSearch: true }).then(function (gespeichert) {
          return gespeichert || Response.error();
        });
      };
      const netz = fetch(event.request, { cache: "no-cache" }).then(function (antwort) {
        if (antwort.ok) cache.put(event.request, antwort.clone());
        return antwort;
      });
      const zuLangsam = new Promise(function (_, abbruch) { setTimeout(abbruch, 4000); });
      return Promise.race([netz, zuLangsam]).catch(ausDemSpeicher);
    })
  );
});
