"""Genera los capítulos de YouTube a partir de tiempos.json."""
from __future__ import annotations

import argparse

from comun import cargar_json, ruta_episodio


def marca(segundos: float) -> str:
    h = int(segundos // 3600)
    m = int((segundos % 3600) // 60)
    s = int(segundos % 60)
    return f"{h}:{m:02d}:{s:02d}" if h else f"{m}:{s:02d}"


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--episodio", required=True)
    args = parser.parse_args()
    tiempos = cargar_json(ruta_episodio(args.episodio) / "tiempos.json")
    print("Capítulos para la descripción:\n")
    for cap in tiempos["capitulos"]:
        print(f"{marca(cap['desde'] / tiempos['fps'])} {cap['titulo']}")
    if len(tiempos["capitulos"]) < 3:
        print("\nAviso: YouTube exige al menos 3 capítulos, el primero en 0:00.")


if __name__ == "__main__":
    main()
