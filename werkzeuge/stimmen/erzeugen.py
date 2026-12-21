#!/usr/bin/env python3
"""
Erzeugt die Sprachaufnahmen der Knobelkiste aus texte.json (siehe texte-sammeln.js).

Stimmen (Piper, frei nutzbar):
  Deutsch:  Thorsten (de_DE-thorsten-high), Datensatz CC0
  Englisch: Cori (en_GB-cori-high), Aufnahmen von LibriVox, gemeinfrei
  Klasse 1 und 2 bekommen eigene, langsamere Aufnahmen (Ordner audio/de-langsam/, gleiche Stimme,
  mehr Zeit pro Laut und Pausen zwischen Sätzen), damit sie gut zu verstehen sind.

Aufruf:  pip install piper-tts   (ffmpeg muss installiert sein)
         python3 werkzeuge/stimmen/erzeugen.py
Erzeugt nur fehlende Dateien, löscht nicht mehr gebrauchte und schreibt audio/index.json.
Der Dateiname ist eine Prüfsumme aus Sprache und Text (gleiche Rechnung wie in gemeinsam/app.js).
"""
import json, os, subprocess, sys, tarfile, tempfile, urllib.request, wave
from concurrent.futures import ProcessPoolExecutor

HIER = os.path.dirname(os.path.abspath(__file__))
WURZEL = os.path.dirname(os.path.dirname(HIER))
AUDIO = os.path.join(WURZEL, "audio")
MODELLE = os.path.join(HIER, "modelle")  # wird nicht eingecheckt
QUELLE = "https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-{}.tar.bz2"

# Schlüssel = Ordner in audio/ und Liste in texte.json; "sprache" geht in die Prüfsumme ein
STIMMEN = {
    "de": {"sprache": "de", "modell": "de_DE-thorsten-high", "tempo": 1.1, "pause": 0.0,
           "name": "Thorsten (Piper, CC0)"},
    "en": {"sprache": "en", "modell": "en_GB-cori-high", "tempo": 1.15, "pause": 0.0,
           "name": "Cori (Piper, LibriVox, gemeinfrei)"},
    "de-langsam": {"sprache": "de", "modell": "de_DE-thorsten-high", "tempo": 1.5, "pause": 0.35,
                   "name": "Thorsten langsam für Klasse 1 und 2 (Piper, CC0)"},
}
BITRATE = "32k"


def kennung(sprache, text):
    """cyrb53-Prüfsumme über "sprache|text" (UTF-16 wie JavaScript), als Base-36-Text."""
    s = (sprache + "|" + text).encode("utf-16-le")
    m = 0xFFFFFFFF
    h1, h2 = 0xDEADBEEF, 0x41C6CE57
    for i in range(0, len(s), 2):
        ch = s[i] | (s[i + 1] << 8)
        h1 = ((h1 ^ ch) * 2654435761) & m
        h2 = ((h2 ^ ch) * 1597334677) & m
    h1 = ((h1 ^ (h1 >> 16)) * 2246822507) & m
    h1 ^= ((h2 ^ (h2 >> 13)) * 3266489909) & m
    h2 = ((h2 ^ (h2 >> 16)) * 2246822507) & m
    h2 ^= ((h1 ^ (h1 >> 13)) * 3266489909) & m
    zahl = 4294967296 * (2097151 & h2) + h1
    ziffern = "0123456789abcdefghijklmnopqrstuvwxyz"
    t = ""
    while True:
        zahl, r = divmod(zahl, 36)
        t = ziffern[r] + t
        if zahl == 0:
            return t


def modell_pfad(modell):
    ordner = os.path.join(MODELLE, "vits-piper-" + modell)
    if not os.path.exists(os.path.join(ordner, modell + ".onnx")):
        os.makedirs(MODELLE, exist_ok=True)
        print("Lade Stimme", modell, "...")
        datei = os.path.join(MODELLE, modell + ".tar.bz2")
        urllib.request.urlretrieve(QUELLE.format(modell), datei)
        with tarfile.open(datei) as t:
            t.extractall(MODELLE, filter="data")
        os.remove(datei)
    return os.path.join(ordner, modell + ".onnx")


_stimme = {}


def sprich(auftrag):
    ordner, text, ziel = auftrag
    from piper import PiperVoice, SynthesisConfig
    cfg = STIMMEN[ordner]
    if cfg["modell"] not in _stimme:
        pfad = modell_pfad(cfg["modell"])
        _stimme[cfg["modell"]] = PiperVoice.load(pfad, config_path=pfad + ".json")
    with tempfile.NamedTemporaryFile(suffix=".wav") as tmp:
        with wave.open(tmp.name, "wb") as w:
            _stimme[cfg["modell"]].synthesize_wav(text, w, syn_config=SynthesisConfig(
                length_scale=cfg["tempo"], sentence_silence=cfg["pause"]))
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", tmp.name, "-ac", "1",
                        "-af", "silenceremove=start_periods=1:start_threshold=-50dB,apad=pad_dur=0.15",
                        "-c:a", "libopus", "-b:a", BITRATE, ziel + ".tmp.ogg"], check=True)
    os.replace(ziel + ".tmp.ogg", ziel)  # erst fertige Dateien, falls abgebrochen wird
    return ziel


def main():
    texte = json.load(open(os.path.join(HIER, "texte.json"), encoding="utf-8"))
    for sprache in STIMMEN:
        modell_pfad(STIMMEN[sprache]["modell"])  # vorab laden, nicht in jedem Prozess
    index = {"hinweis": "Automatisch erzeugt mit werkzeuge/stimmen/erzeugen.py",
             "stimmen": {s: STIMMEN[s]["name"] for s in STIMMEN}}
    auftraege = []
    for name in STIMMEN:
        sprache = STIMMEN[name]["sprache"]
        ordner = os.path.join(AUDIO, name)
        os.makedirs(ordner, exist_ok=True)
        ids = {}
        for text in texte.get(name, []):
            k = kennung(sprache, text)
            if k in ids and ids[k] != text:
                sys.exit("Prüfsummen-Kollision: " + text + " / " + ids[k])
            ids[k] = text
            ziel = os.path.join(ordner, k + ".ogg")
            if not os.path.exists(ziel):
                auftraege.append((name, text, ziel))
        for datei in os.listdir(ordner):
            if datei.endswith(".ogg") and datei[:-4] not in ids:
                os.remove(os.path.join(ordner, datei))
                print("gelöscht:", name, datei)
        index[name] = sorted(ids)
    print(len(auftraege), "neue Aufnahmen ...")
    with ProcessPoolExecutor(max_workers=max(1, (os.cpu_count() or 2) // 2)) as pool:
        for i, _ in enumerate(pool.map(sprich, auftraege, chunksize=8)):
            if (i + 1) % 100 == 0:
                print(i + 1)
    with open(os.path.join(AUDIO, "index.json"), "w", encoding="utf-8") as f:
        json.dump(index, f, ensure_ascii=False, separators=(",", ":"))
        f.write("\n")
    print("fertig:", {s: len(index[s]) for s in STIMMEN})


if __name__ == "__main__":
    main()
