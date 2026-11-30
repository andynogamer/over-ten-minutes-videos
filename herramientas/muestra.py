"""Genera una muestra de una sola escena con intro de audífonos y cola de título.

No llama a la API: usa la toma ya existente en public/episodios/<slug>/voz/.
Sirve para escuchar el ASMR y la voz antes de generar un capítulo completo.
"""
from __future__ import annotations

import argparse
from pathlib import Path

import numpy as np

from comun import (
    RAIZ, agrupar_en_frases, cargar_json, escribir_wav, guardar_json, leer_wav,
    ruta_episodio,
)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--episodio", required=True)
    parser.add_argument("--escena", default="frio-01")
    parser.add_argument("--intro", type=float, default=3.0)
    parser.add_argument("--cola", type=float, default=2.5)
    args = parser.parse_args()

    dir_ep = ruta_episodio(args.episodio)
    public = RAIZ / "public" / "episodios" / args.episodio
    guion = cargar_json(dir_ep / "guion.json")
    escena = next((e for e in guion["escenas"] if e["id"] == args.escena), None)
    if not escena:
        raise SystemExit(f"No existe la escena {args.escena}.")
    palabras_data = cargar_json(dir_ep / "palabras.json")["escenas"][args.escena]
    voz_path = public / "voz" / f"{args.escena}.wav"
    voz, sr = leer_wav(voz_path)
    dur_voz = len(voz) / sr
    intro = float(args.intro)
    cola = float(args.cola)
    fps = int(guion.get("fps", 30))

    frames_intro = round(intro * fps)
    frames_voz = round(dur_voz * fps)
    frames_cola = round(cola * fps)
    frames = frames_intro + frames_voz + frames_cola

    escenas = [
        {"id": "muestra-intro", "tipo": "auriculares", "desde": 0,
         "hasta": frames_intro, "capitulo": 0, "fuente": "", "props": {}},
        {"id": args.escena, "tipo": escena["tipo"], "desde": frames_intro,
         "hasta": frames_intro + frames_voz, "capitulo": 0,
         "fuente": escena.get("fuente", ""), "props": escena.get("props", {})},
        {"id": "muestra-titulo", "tipo": "titulo", "desde": frames_intro + frames_voz,
         "hasta": frames, "capitulo": 0, "fuente": "", "props": {}},
    ]

    grupos = []
    for grupo in agrupar_en_frases(palabras_data["palabras"]):
        texto = " ".join(p["t"] for p in grupo).strip()
        if not texto:
            continue
        grupos.append({
            "texto": texto,
            "a": round(grupo[0]["a"] + intro, 3),
            "b": round(grupo[-1]["a"] + grupo[-1].get("d", 0.18) + intro + 0.04, 3),
            "palabras": [{"a": round(p["a"] + intro, 3), "t": p["t"]} for p in grupo],
        })

    tiempos = {
        "titulo": guion.get("titulo", ""),
        "slug": args.episodio,
        "fps": fps, "ancho": 1920, "alto": 1080,
        "frames": frames, "duracion": round(frames / fps, 3),
        "escenas": escenas, "grupos": grupos,
        "capitulos": [{"numero": 0, "titulo": "Apertura", "desde": 0, "hasta": frames}],
        "_nota": "Muestra de una escena con intro de audífonos. No es el episodio completo.",
    }
    guardar_json(RAIZ / "out" / "tiempos-muestra.json", tiempos)

    pista = np.concatenate([
        np.zeros(round(intro * sr), dtype=np.float32),
        voz.astype(np.float32),
        np.zeros(round(cola * sr), dtype=np.float32),
    ])
    escribir_wav(RAIZ / "out" / "narracion-muestra.wav", pista, sr)
    print(f"Voz: {dur_voz:.2f}s · total {frames / fps:.2f}s · {len(grupos)} subtítulos")
    print(RAIZ / "out" / "tiempos-muestra.json")
    print(RAIZ / "out" / "narracion-muestra.wav")


if __name__ == "__main__":
    main()
