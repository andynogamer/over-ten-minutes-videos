"""Genera subtitulos.srt desde tiempos.json."""
from __future__ import annotations

import argparse

from comun import cargar_json, escribir_srt, ruta_episodio


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--episodio", required=True)
    args = parser.parse_args()
    dir_ep = ruta_episodio(args.episodio)
    tiempos = cargar_json(dir_ep / "tiempos.json")
    escribir_srt(tiempos["grupos"], dir_ep / "subtitulos.srt")
    print(f"{len(tiempos['grupos'])} subtítulos en {dir_ep / 'subtitulos.srt'}")


if __name__ == "__main__":
    main()
