"""Construye tiempos.json y subtitulos.srt a partir de palabras.json."""
from __future__ import annotations

import argparse
from pathlib import Path

from comun import cargar_json, construir_tiempos, escribir_srt, guardar_json, ruta_episodio


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--episodio", required=True)
    args = parser.parse_args()

    dir_ep = ruta_episodio(args.episodio)
    guion = cargar_json(dir_ep / "guion.json")
    marcas = cargar_json(dir_ep / "palabras.json")
    if not marcas.get("escenas"):
        raise SystemExit("palabras.json no tiene escenas. Genera la voz primero.")
    duracion = float(marcas.get("duracion", 0))
    if duracion <= 0:
        raise SystemExit("palabras.json no tiene duración. Vuelve a generar la pista.")
    tiempos = construir_tiempos(args.episodio, marcas["escenas"], duracion, int(guion.get("fps", 30)))
    guardar_json(dir_ep / "tiempos.json", tiempos)
    escribir_srt(tiempos["grupos"], dir_ep / "subtitulos.srt")
    print(f"{tiempos['frames']} cuadros · {duracion:.2f}s · {len(tiempos['grupos'])} subtítulos")


if __name__ == "__main__":
    main()
