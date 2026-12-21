# Knobelkiste

Lernspiele für die Grundschule, direkt im Browser. Ohne Installation, ohne Anmeldung, ohne Werbung.
Gedacht für die Hausaufgabenhilfe der Arche Bielefeld. Alle vier Klassen (Kernlehrplan NRW) sind da:
Klasse 3 und 4 mit Deutsch, Mathe, Sachunterricht und Englisch, Klasse 1 und 2 mit Deutsch, Mathe und Sachunterricht
(Englisch beginnt in NRW erst in Klasse 3).
Die Klassen nutzen dieselben Spiele mit eigenen Inhalten. Für Klasse 1 und 2 gibt es zusätzlich Buchstaben-Zoo und Rechen-Raupe.
In Klasse 1 und 2 liest „Vorlesen“ auch die Antworten vor, und viele Aufgaben haben Bilder, damit Kinder sie ohne Lesen lösen können.

## Spiele

| Spiel | Fach | Bereich | Klassen | Arbeitsblatt |
| --- | --- | --- | --- | --- |
| Wortarten-Fabrik | Deutsch | Sprache untersuchen | 2, 3, 4 | ja, mit Lösungsblatt |
| Buchstaben-Zoo | Deutsch | Lesen (Anlaute, Silben, Reime, erstes Lesen) | 1, 2 | ja, mit Lösungsblatt |
| Lese-Expedition | Deutsch | Lesen | 2, 3, 4 | ja, mit Lösungsblatt |
| Geschichten-Werkstatt | Deutsch | Schreiben | 2, 3, 4 | ja, mit Lösungsblatt |
| Rechtschreib-Detektive | Deutsch | Schreiben (Rechtschreibung) | 2, 3, 4 | ja, mit Lösungsblatt |
| Zeitmaschine | Deutsch | Sprache untersuchen (Zeitformen) | 3, 4 | ja, mit Lösungsblatt |
| Satzglieder-Zug | Deutsch | Sprache untersuchen (Satzglieder) | 3, 4 | ja, mit Lösungsblatt |
| Wortfamilien-Garten | Deutsch | Schreiben (Wortbausteine) | 3, 4 | ja, mit Lösungsblatt |
| Hör-Rallye | Deutsch | Sprechen und Zuhören | 1, 2, 3, 4 | ja, Partnerblatt mit Lösungsblatt |
| ABC-Bücherei | Deutsch | Lesen (Nachschlagen im Wörterbuch) | 1, 2, 3 | ja, mit Lösungsblatt |
| Zahlen-Tresor | Mathe | Zahlen und Operationen (bis 20, 100, 1 000 und 1 Million) | 1, 2, 3, 4 | ja, mit Lösungsblatt |
| Rechen-Raupe | Mathe | Zahlen und Operationen (Plus, Minus, Zahlenhaus, Zahlenmauern) | 1, 2 | ja, mit Lösungsblatt |
| Rechen-Labor | Mathe | Zahlen und Operationen (schriftlich rechnen) | 3, 4 | ja, Rechenkästchen mit Lösungsblatt |
| Einmaleins-Rakete | Mathe | Zahlen und Operationen (Einmaleins, Teilen mit Rest) | 2, 3 | ja, mit Lösungsblatt |
| Formen-Baustelle | Mathe | Raum und Form | 1, 2, 3, 4 | ja, mit Lösungsblatt |
| Größen-Markt | Mathe | Größen und Messen | 1, 2, 3, 4 | ja, mit Lösungsblatt |
| Daten-Zoo | Mathe | Daten, Häufigkeiten und Wahrscheinlichkeiten | 1, 2, 3, 4 | ja, mit Lösungsblatt |
| Forscher-Station | Sachunterricht | Natur und Leben | 1, 2, 3, 4 | ja, mit Lösungsblatt |
| Strom-Werkstatt | Sachunterricht | Technik und Arbeit | 1, 2, 3, 4 | ja, mit Lösungsblatt |
| Karten-Kompass | Sachunterricht | Raum, Umwelt und Mobilität | 1, 2, 3, 4 | ja, mit Lösungsblatt |
| Kinder-Rat | Sachunterricht | Mensch und Gemeinschaft | 1, 2, 3, 4 | ja, mit Lösungsblatt |
| Zeitleiste | Sachunterricht | Zeit und Kultur | 1, 2, 3, 4 | ja, mit Lösungsblatt |
| Listen & Click | Englisch | Hören | 3, 4 | ja, Partnerblatt mit Lösungsblatt |
| Word Wizard | Englisch | Wörter | 3, 4 | ja, mit Lösungsblatt |
| Sentence Builder | Englisch | Sätze und Dialoge | 3, 4 | ja, mit Lösungsblatt |

## Meine Antworten (PDF für Lehrkräfte)

Jede gespielte Runde wird auf dem Gerät mitgeschrieben: Aufgabe, jede Antwort des Kindes, richtige Lösung und ob die Aufgabe
sofort, später oder gar nicht (Lösung gezeigt) richtig war. Unter `antworten.html` (Knopf „Meine Antworten (PDF)“ auf der Klassenseite
und am Ende jeder Runde) trägt das Kind seinen Namen ein und lädt alles als PDF herunter. Das PDF enthält eine Übersicht mit Punkten
(2 = sofort richtig, 1 = später richtig, 0 = Lösung gezeigt) und eine Liste aller Aufgaben mit den Antworten.
Nichts wird verschickt. Bei geteilten Laptops vor dem nächsten Kind „Liste leeren“ drücken.
Das PDF erstellt [jsPDF](https://github.com/parallax/jsPDF) (MIT-Lizenz, `gemeinsam/jspdf/`).
Neue Spiele mit `starteSpiel` schreiben automatisch mit; eigene Aufgabentypen rufen `api.antwort(wert)` vor `api.richtig()`/`api.falsch()` auf.

## So ist das Projekt aufgebaut

```
index.html                 Startseite: Klasse wählen, dann Spiel
willkommen.html            Willkommensseite (beim ersten Besuch), Infos für Erwachsene, Browser-Empfehlung
impressum.html             Impressum (Angaben nach § 5 DDG)
datenschutz.html           Datenschutzerklärung (was die Seite speichert und überträgt)
katalog.json               Liste aller Spiele (Klasse, Fach, Bereich)
sw.js                      Offline-Speicher, damit die Spiele auch bei schwachem WLAN laufen
gemeinsam/                 Design, Schrift (Andika), Sterne, Vorlesen, Farbeinstellungen, Maskottchen
  runde.js                 gemeinsamer Spielablauf und Arbeitsblatt-Rahmen für neue Spiele
spiele/<spiel>/            Spielcode und Arbeitsblatt, gleich für alle Klassen
inhalte/<fach>/klasse-N/   Wörter, Sätze und Stufen für eine Klasse
audio/                     Sprachaufnahmen zum Vorlesen (automatisch erzeugt)
werkzeuge/stimmen/         Werkzeuge, die die Sprachaufnahmen erzeugen
```

Spielcode und Inhalte sind getrennt. Für eine neue Klasse reicht meist eine neue Datei unter
`inhalte/deutsch/klasse-N/` und ein Eintrag der Klasse bei `klassen` in `katalog.json`.

## Maskottchen: Familie Knobelkiste

Hinweise, Tipps und Erklärungen erscheinen in allen Spielen als Sprechblase einer Figur. Jede Klasse hat ihre eigene Figur:
**Kiki Knobelkiste** (Klasse 4, orange), ihr kleiner Bruder **Kalle Knobelkiste** (Klasse 3, türkis),
die Schwester **Kira Knobelkiste** (Klasse 2, lila mit Schleife) und der Jüngste, **Kuno Knobelkiste** (Klasse 1, blau mit Spross).
Klassen ohne eigene Figur bekommen die Figur bei `standard`.

- Namen, Klassen und Farben stehen in `gemeinsam/maskottchen/familie.json`. Für einen neuen Namen reicht eine Änderung dort.
- Neue Figur: Eintrag in `familie.json` ergänzen, dann `python3 werkzeuge/maskottchen/zeichnen.py`
  ausführen. Es entstehen je drei Bilder: `denkt` (Tipp nach einem Fehler), `freut` (richtig) und `erklaert` (Erklärung).
  Die neuen Bilder in `sw.js` bei `DATEIEN` eintragen.
- Die Sprechblase hängt an jedem Kasten mit der Klasse `hinweis` oder `r-hinweis` (Aussehen in `gemeinsam/stil.css`).
  Spiele mit `gemeinsam/runde.js` haben zusätzlich den Knopf „Frag Kiki“, der den Tipp zeigt, ohne dass es als Fehler zählt.
- `<span data-figur="name"></span>` zeigt im Text den Namen der passenden Figur, `data-figur="vollerName"` den vollen Namen.

## Wörter ändern oder ergänzen

Die Wörter der Wortarten-Fabrik stehen in `inhalte/deutsch/klasse-4/wortarten.json`.

- Einzelne Wörter: einfach in die passende Liste schreiben, zum Beispiel bei `"nomen": [...]`.
- Sätze (Stufe 3): Das gesuchte Wort steht in eckigen Klammern, zum Beispiel
  `{ "satz": "Das [Laufen] macht mir Spaß.", "wortart": "nomen" }`.
- Die Standardfarben der Wortarten stehen bei `"farbe"`. Im Spiel kann man sie über den Knopf „Farben“
  an die Farben der eigenen Schule anpassen.

Die Texte der Lese-Expedition stehen in `inhalte/deutsch/klasse-4/lese-expedition.json`. Jede Station hat
einen Text (Absätze), Fragen und eine Schreibaufgabe fürs Arbeitsblatt. Fragetypen: `auswahl`
(Nummer der richtigen Antwort bei `richtig`, gezählt ab 0), `richtigfalsch` (`true` oder `false`) und `finden`
(bei `loesung` ein Stück aus dem gesuchten Satz). `absatz` gibt an, in welchem Absatz die Antwort steht (gezählt ab 0).

Die Aufgaben der Geschichten-Werkstatt stehen in `inhalte/deutsch/klasse-4/geschichten-werkstatt.json`.
Geschichten ordnen: die Sätze in der richtigen Reihenfolge eintragen. Wörtliche Rede: die gesuchten Satzzeichen in
geschweiften Klammern, z. B. `Mia sagt{:} {„}Hallo{.}{“}`. Treffende Wörter: das langweilige Wort in eckigen Klammern,
bei `optionen` steht das richtige Wort immer zuerst (im Spiel wird gemischt).

Die Fälle der Rechtschreib-Detektive stehen in `inhalte/deutsch/klasse-4/rechtschreib-detektive.json`, nach Akten
(Werkzeugen) sortiert. Die Lücke ist ein `_`, zum Beispiel `{ "text": "der Hun_", "optionen": ["d", "t"], "loesung": "d",
"probe": "die Hun▢e", "beweis": "die Hunde" }`. `probe` sieht das Kind im Spiel als Hilfe, `beweis` steht auf dem Lösungsblatt.
Die Akte „gemischt“ nimmt automatisch Fälle aus allen anderen Akten.

### Spiele mit dem gemeinsamen Ablauf (Zeitmaschine, Satzglieder-Zug, Wortfamilien-Garten)

Diese Spiele nutzen `gemeinsam/runde.js`. Ihre Inhalte haben Stufen mit Aufgaben. Eine Auswahl-Aufgabe sieht so aus:
`{ "frage": "Welches Wort gehört zur Wortfamilie **fahren**?", "optionen": ["Fahrrad", "Farbe", "fallen"], "loesung": "Fahrrad", "tipp": "..." }`.
In `frage` wird `**so**` fett und `[so]` farbig markiert. `tipp` erscheint nach dem ersten Fehler, nach dem zweiten Fehler die Lösung.

- Zeitmaschine (`zeitmaschine.json`): `ziel` ist die Zeitform, die oben in der Zeitanzeige leuchtet.
- Satzglieder-Zug (`satzglieder-zug.json`): Bei `saetze` steht jeder Satz als Liste von Satzgliedern mit `rolle`
  (S Subjekt, P Prädikat, A Akkusativobjekt, D Dativobjekt, Z Zeit oder Ort). Das erste Satzglied klein schreiben
  (außer Namen), das Spiel macht es selbst groß. Die Umstellprobe entsteht automatisch aus diesen Sätzen.
- Wortfamilien-Garten (`wortfamilien-garten.json`): nur Auswahl-Aufgaben.
- Hör-Rallye (`hoer-rallye.json`): Farben, Formen (mit `geschlecht` m oder n für den richtigen Artikel) und Etappen.
  Die Aufträge baut das Spiel selbst. Es liest sie mit der Vorlesestimme des Browsers vor. Gibt es keine deutsche
  Stimme, steht der Auftrag als Text da. Das Arbeitsblatt ist für zwei Kinder: eins liest die Ansagekarte vor, eins malt.

### Klasse 3

Die Inhalte für Klasse 3 liegen in `inhalte/<fach>/klasse-3/`. Die Spiele sind dieselben wie in Klasse 4, nur mit
leichteren Wörtern, kürzeren Texten und weniger Stufen. Einige Texte, die in Klasse 4 fest im Spiel standen, kann eine
Klasse jetzt selbst festlegen:

- Zeitmaschine: `zeiten` (welche Zeitformen oben leuchten, Klasse 3 ohne Futur) und `blatt` (`regel`, `schreibaufgabe`, `schreibLoesung`).
- Satzglieder-Zug: `blatt` (`regel`, `bestimmen`, `umstellSatz`, `umstellLoesung`). Satzglieder, nach denen nicht gefragt
  wird, haben die Rolle `X`.
- Wortfamilien-Garten: `regel` je Stufe und `blattSammeln` (`wort`, `loesung`).
- Geschichten-Werkstatt: `symbol` und `blattAufgabe` (`text`, `loesung`) je Raum. So gibt es in Klasse 3 einen Raum
  „Satzzeichen am Ende“ (Punkt, Fragezeichen, Ausrufezeichen), der wie die wörtliche Rede funktioniert.
- ABC-Bücherei (nur Klasse 3, `abc-buecherei.json`): `woerter` ist die Liste zum Sortieren, `grundformen` die Wörter zum
  Nachschlagen (`wort`, `grundform`, `falsch`). Die Aufgaben zum Abc baut das Spiel selbst.

### Mathe

Die Mathe-Aufgaben werden vom Spiel erzeugt (jedes Mal neue Zahlen). In `inhalte/mathe/klasse-4/*.json` stehen die
Stufen mit Tipps und Merksätzen und, wo nötig, die Einstellungen: zum Beispiel `stellen` (wie viele Ziffern) im
Rechen-Labor, `max` im Zahlen-Tresor, Einheiten im Größen-Markt. Für Klasse 3 reicht oft eine Kopie mit kleineren Zahlen.
Sachaufgaben (Größen-Markt) und Kombinieraufgaben (Daten-Zoo) sind Vorlagen: `{a}` und `{b}` werden durch Zufallszahlen
aus dem Bereich `[von, bis, Schritt]` ersetzt, `rechnung` ist die Rechnung dazu, zum Beispiel `"a*b+c"`.

Klasse 3 (`inhalte/mathe/klasse-3/`): Zahlen-Tresor mit `max` 1000, `nachbarn` (Nachbarzehner und -hunderter) und
`rundenBis` (höchste Rundungsstelle). Rechen-Labor mit `max` je Stufe (alle Zahlen bis 1 000) und `arten` beim Überschlagen.
Größen-Markt mit `dauer` (Länge der Zeitspannen in Minuten). Neu ist die Einmaleins-Rakete (`einmaleins-rakete.json`):
Arten `mal`, `geteilt`, `luecke` (mit den Reihen aus `reihen`), `rest`, `zehner`, `halbschriftlich` und `gemischt`.

### Sachunterricht

Die Fragen stehen in `inhalte/sachunterricht/klasse-4/*.json`, je Stufe bei `aufgaben` (Auswahl-Aufgaben wie oben).
`regel` ist der Merksatz oben auf dem Arbeitsblatt, `blattAufgabe` eine Schreibaufgabe darunter. Eine Stufe mit
`"gemischt": true` nimmt Fragen aus allen anderen Stufen. Strom-Werkstatt und Karten-Kompass erzeugen einen Teil der
Aufgaben selbst (Stromkreise, Magnete, Karten, Kompass) aus Listen in ihrer JSON-Datei, z. B. Leiter, Müll oder Orte.

### Englisch

Alle englischen Wörter stehen in `inhalte/englisch/klasse-4/woerter.json` (nach Themen, jeweils `["englisch", "deutsch"]`,
dazu die Farben). Word Wizard und Listen & Click nutzen diese Datei. Die Sätze des Sentence Builders stehen in
`sentence-builder.json` (einfach als ganzer Satz mit Punkt oder Fragezeichen). Vorgelesen wird mit einer englischen Stimme
des Browsers. Gibt es keine, erscheint der Text.

Klasse 3 (`inhalte/englisch/klasse-3/`): weniger Wörter und ein Thema „Toys“. Listen & Click kennt dafür `von` und `bis`
(Zahlenbereich, Klasse 3: 1 bis 20) und `minuten` (Klasse 3 nur volle und halbe Stunden: `[0, 30]`).

Neue Dateien bitte in `sw.js` bei `DATEIEN` eintragen und die Zahl bei `VERSION` um eins erhöhen. Änderungen erscheinen online sofort beim nächsten Laden; der Offline-Speicher wird nur genutzt, wenn das WLAN weg ist.

## Vorlesen und Stimmen

Alles, was die Spiele vorlesen, ist als Aufnahme mitgeliefert (`audio/de/`, `audio/en/`), damit es auf
jedem Computer gleich klingt und auch offline geht. Die Aufnahmen sind mit den freien Piper-Stimmen
erzeugt: Deutsch „Thorsten“ (Datensatz CC0), Englisch „Cori“ (LibriVox-Aufnahmen, gemeinfrei).
Klasse 1 und 2 hören eigene, langsamere Aufnahmen mit kleinen Pausen zwischen den Sätzen
(`audio/de-langsam/`, gleiche Stimme, Einstellungen in `erzeugen.py`).

Aufgaben mit Zufallszahlen (Zahlen-Tresor, Rechen-Raupe, Teile vom Größen-Markt) haben zu viele
verschiedene Sätze für eigene Aufnahmen. Sie werden aus Bausteinen zusammengesetzt: Zahlen (0 bis 1000,
langsam 0 bis 100), Rechenzeichen („plus“, „minus“, „gleich“ …) und die Wortgruppen dazwischen, z. B.
„57“ + „minus“ + „3“ + „ist gleich?“. Erst wenn auch ein Baustein fehlt (etwa sehr große Zahlen in
Klasse 4), spricht die Stimme des Browsers. Die klingt je nach Computer sehr unterschiedlich; es wird
die natürlichste vorhandene deutsche Stimme genommen.

**Nach dem Ändern von Wörtern, Fragen oder Sätzen** die Aufnahmen neu erzeugen:

```
pip install piper-tts                                       # einmalig, dazu ffmpeg
python3 -m http.server 8765 --directory ..                  # im Ordner lernspiele, eigenes Fenster
node werkzeuge/stimmen/texte-sammeln.js http://localhost:8765/lernspiele/
python3 werkzeuge/stimmen/erzeugen.py
```

`texte-sammeln.js` (Node.js mit Playwright) schreibt alle vorgelesenen Texte nach
`werkzeuge/stimmen/texte.json`. `erzeugen.py` lädt beim ersten Mal die Stimmen herunter, erzeugt nur
fehlende Aufnahmen, löscht nicht mehr gebrauchte und schreibt `audio/index.json`. Ohne neue Aufnahmen
funktioniert alles weiter, neue Texte werden dann von der Browser-Stimme gesprochen.

## Arbeitsblätter

Jedes Spiel hat ein Arbeitsblatt (Knopf „Arbeitsblatt“). Jedes Blatt hat eine Blatt-Nr.
Gibt man diese Nummer später wieder ein und schaltet „Lösungen zeigen“ an, erscheint das passende Lösungsblatt.
Gedruckt wird über den Knopf „Drucken“ (DIN A4, auch als PDF speicherbar).

## Online

Die Knobelkiste läuft unter **https://knobelkiste.vediki.de** (Hetzner-Server vediki.de, Caddy liefert den Ordner
`/srv/www/knobelkiste` aus). Der Server holt sich alle 10 Minuten den neuesten Stand von `main`
(systemd-Timer `knobelkiste-update.timer`, `git pull --ff-only`). Was hier gemergt wird, ist also spätestens
10 Minuten später online.

GitHub Pages wird nicht mehr genutzt.

## Lokal ausprobieren

Die Seiten laden ihre Daten nach, deshalb braucht man einen kleinen Webserver:

```
python3 -m http.server 8000
```

Dann im Browser http://localhost:8000 öffnen.

## Lizenzen

Die Schrift Andika steht unter der SIL Open Font License (siehe `gemeinsam/schrift/OFL.txt`).
Die Sprachaufnahmen sind mit Piper erzeugt: Stimme „Thorsten“ (Thorsten-Voice, CC0) und
Stimme „Cori“ (Aufnahmen von LibriVox, gemeinfrei).
