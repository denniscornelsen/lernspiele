#!/usr/bin/env python3
"""Zeichnet die Figuren der Familie Knobelkiste als SVG.

Liest gemeinsam/maskottchen/familie.json und schreibt für jede Figur drei Bilder:
  <id>-denkt.svg     (Tipp nach einem Fehler)
  <id>-freut.svg     (richtig gelöst)
  <id>-erklaert.svg  (Erklärung / Lösung)
Aufruf aus dem Hauptordner:  python3 werkzeuge/maskottchen/zeichnen.py
"""
import json
import math
import os

HIER = os.path.dirname(os.path.abspath(__file__))
ORDNER = os.path.join(HIER, "..", "..", "gemeinsam", "maskottchen")
LINIE = "#4a2a14"
HAUT = "#f6c08a"
SW = f'stroke="{LINIE}" stroke-width="3" stroke-linecap="round"'


def stern(cx, cy, r):
    punkte = []
    for i in range(10):
        rr = r if i % 2 == 0 else r * 0.45
        a = -math.pi / 2 + i * math.pi / 5
        punkte.append(f"{cx + rr * math.cos(a):.1f},{cy + rr * math.sin(a):.1f}")
    return (f'  <polygon points="{" ".join(punkte)}" fill="#f2b705" stroke="{LINIE}" '
            f'stroke-width="1.5" stroke-linejoin="round"/>\n')


def arm(f, d, hx, hy):
    return (f'    <path d="{d}" fill="none" stroke="{LINIE}" stroke-width="8"/>\n'
            f'    <path d="{d}" fill="none" stroke="{f["koerperDunkel"]}" stroke-width="4"/>\n'
            f'    <circle cx="{hx}" cy="{hy}" r="6" fill="{HAUT}"/>\n')


def offene_augen(dx=0, dy=0):
    return (f'  <g stroke="{LINIE}" stroke-width="2.5">\n'
            '    <ellipse cx="47" cy="82" rx="9.5" ry="10.5" fill="#fff"/>\n'
            '    <ellipse cx="73" cy="82" rx="9.5" ry="10.5" fill="#fff"/>\n  </g>\n'
            f'  <circle cx="{47 + dx}" cy="{83 + dy}" r="5" fill="#2b2b33"/>\n'
            f'  <circle cx="{73 + dx}" cy="{83 + dy}" r="5" fill="#2b2b33"/>\n'
            f'  <circle cx="{48.8 + dx}" cy="{81 + dy}" r="1.8" fill="#fff"/>\n'
            f'  <circle cx="{74.8 + dx}" cy="{81 + dy}" r="1.8" fill="#fff"/>\n')


def figur(f, augen, mund, arme, extra=""):
    merkmal = f.get("merkmal")
    deckel_extra = f'      <circle cx="60" cy="38" r="5" fill="#fff"/>\n' if merkmal == "knopf" else ""
    unter_deckel = ""
    gesicht_extra = ""
    if merkmal == "bueschel":
        # Haarbüschel, das unter dem Deckel hervorschaut, und Sommersprossen
        unter_deckel = (f'    <path d="M54 40 Q48 22 60 16 Q70 13 67 24 M64 40 Q68 28 76 26" '
                        f'fill="none" stroke="{LINIE}" stroke-width="7"/>\n'
                        f'    <path d="M54 40 Q48 22 60 16 Q70 13 67 24 M64 40 Q68 28 76 26" '
                        f'fill="none" stroke="#8b5a2b" stroke-width="3.5"/>\n')
        gesicht_extra = "".join(f'  <circle cx="{x}" cy="{y}" r="1.5" fill="#7a3e1d"/>\n'
                                for x, y in [(33, 93), (38, 98), (43, 94), (77, 94), (82, 98), (87, 93)])
    if merkmal == "schleife":
        # Schleife oben auf dem Deckel
        unter_deckel = ""
        gesicht_extra = (f'  <g transform="rotate(-9 60 44)" stroke="{LINIE}" stroke-width="2.5" stroke-linejoin="round">\n'
                         '    <path d="M60 28 L44 18 Q40 28 44 36 Z" fill="#ff5d8f"/>\n'
                         '    <path d="M60 28 L76 18 Q80 28 76 36 Z" fill="#ff5d8f"/>\n'
                         '    <circle cx="60" cy="28" r="5" fill="#ff8fab"/>\n  </g>\n')
    if merkmal == "spross":
        # kleiner Spross mit zwei Blättern: die Jüngste der Familie
        unter_deckel = (f'    <path d="M60 34 Q58 22 61 12" fill="none" stroke="{LINIE}" stroke-width="7"/>\n'
                        f'    <path d="M60 34 Q58 22 61 12" fill="none" stroke="#4caf50" stroke-width="3.5"/>\n'
                        f'    <path d="M61 14 Q48 2 40 12 Q50 20 61 14 Z" fill="#7bd17f"/>\n'
                        f'    <path d="M61 14 Q72 0 82 9 Q72 19 61 14 Z" fill="#7bd17f"/>\n')
    wangen = ('  <ellipse cx="38" cy="96" rx="6" ry="3.5" fill="#f4a3a0" opacity="0.85"/>\n'
              '  <ellipse cx="82" cy="96" rx="6" ry="3.5" fill="#f4a3a0" opacity="0.85"/>\n')
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 130">
  <!-- {f["vollerName"]} aus der Familie Knobelkiste. Eigene Figur, erzeugt mit werkzeuge/maskottchen/zeichnen.py -->
  <g stroke="{LINIE}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
    <ellipse cx="45" cy="120" rx="10" ry="5" fill="{f["koerperDunkel"]}"/>
    <ellipse cx="75" cy="120" rx="10" ry="5" fill="{f["koerperDunkel"]}"/>
{arme}{unter_deckel}    <rect x="24" y="52" width="72" height="64" rx="15" fill="{f["koerper"]}"/>
    <path d="M27 66 H93" fill="none" stroke="{f["koerperDunkel"]}" stroke-width="4"/>
    <g transform="rotate(-9 60 44)">
      <path d="M18 54 L31 30 H89 L102 54 Z" fill="{f["deckel"]}"/>
{deckel_extra}    </g>
  </g>
{wangen}{gesicht_extra}{augen}{mund}{extra}</svg>
'''


def denkt(f):
    return figur(f, offene_augen(2, -3),
                 f'  <path d="M53 104 Q57 101 61 104 Q65 107 68 103" fill="none" {SW}/>\n',
                 arm(f, "M26 90 Q14 96 13 107", 13, 108) + arm(f, "M94 86 Q109 80 106 62", 106, 60),
                 '  <text x="104" y="30" font-family="Andika, sans-serif" font-size="30" font-weight="700" '
                 'fill="#2f6fd6" text-anchor="middle">?</text>\n')


def freut(f):
    return figur(f,
                 f'  <path d="M39 84 Q47 74 55 84" fill="none" {SW}/>\n  <path d="M65 84 Q73 74 81 84" fill="none" {SW}/>\n',
                 f'  <path d="M50 98 Q60 114 70 98 Z" fill="#8a2b1c" {SW} stroke-linejoin="round"/>\n'
                 '  <path d="M55 106 Q60 103 65 106 Q60 110 55 106" fill="#e8706a"/>\n',
                 arm(f, "M26 82 Q12 72 12 56", 12, 54) + arm(f, "M94 82 Q108 72 108 56", 108, 54),
                 stern(14, 30, 9) + stern(106, 26, 8) + stern(94, 8, 5))


def erklaert(f):
    finger = (f'    <path d="M110 57 L111 48" fill="none" stroke="{LINIE}" stroke-width="7"/>\n'
              f'    <path d="M110 57 L111 48" fill="none" stroke="{HAUT}" stroke-width="3.5"/>\n')
    birne = (f'  <g stroke="{LINIE}" stroke-width="2.5" stroke-linejoin="round">\n'
             '    <circle cx="22" cy="24" r="11" fill="#ffe066"/>\n'
             '    <rect x="17" y="34" width="10" height="7" rx="2" fill="#c9c9d1"/>\n  </g>\n'
             '  <path d="M22 7 V2 M9 13 L5 10 M35 13 L39 10" stroke="#f2b705" stroke-width="3" stroke-linecap="round"/>\n')
    return figur(f, offene_augen(2, 0),
                 f'  <path d="M52 100 Q60 111 68 100 Z" fill="#8a2b1c" {SW} stroke-linejoin="round"/>\n',
                 arm(f, "M26 90 Q14 96 13 107", 13, 108) + arm(f, "M94 84 Q108 80 110 64", 110, 62) + finger,
                 birne)


def main():
    with open(os.path.join(ORDNER, "familie.json"), encoding="utf-8") as d:
        familie = json.load(d)
    for fid, f in familie["figuren"].items():
        for pose, zeichne in (("denkt", denkt), ("freut", freut), ("erklaert", erklaert)):
            pfad = os.path.join(ORDNER, f"{fid}-{pose}.svg")
            with open(pfad, "w", encoding="utf-8") as d:
                d.write(zeichne(f))
            print("geschrieben:", os.path.relpath(pfad))


if __name__ == "__main__":
    main()
