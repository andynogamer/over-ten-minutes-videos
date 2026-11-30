"""Mezcla la narración con el diseño sonoro ASMR del episodio.

La voz va normal, al centro y al frente. El ASMR viene de los efectos: foley de
contacto, texturas de papel, piedra, agua y madera, paneo binaural y un campo
estéreo pensado para audífonos. La cama baja un poco cuando habla el narrador,
pero los golpes de contacto se mantienen.
"""
from __future__ import annotations

import argparse
import json
import subprocess
import wave
from pathlib import Path

import numpy as np

from asmr import pista_asmr
from comun import (
    RAIZ, cargar_json, escribir_wav_estereo, leer_wav, ruta_episodio,
)


def suave(x, radio):
    if radio <= 1:
        return x
    return np.convolve(x, np.ones(radio, dtype=np.float32) / radio, mode="same")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--episodio", required=True)
    parser.add_argument("--timeline", default="", help="timeline alternativo (pruebas)")
    parser.add_argument("--narracion", default="", help="WAV de narración alternativo")
    parser.add_argument("--salida", default="", help="ruta de salida .m4a")
    parser.add_argument("--sin-asmr", action="store_true", help="sólo normaliza la voz")
    parser.add_argument("--objetivo", default="-16")
    args = parser.parse_args()

    dir_ep = ruta_episodio(args.episodio)
    public = RAIZ / "public" / "episodios" / args.episodio
    voz_path = Path(args.narracion) if args.narracion else public / "narracion.wav"
    tiempos_path = Path(args.timeline) if args.timeline else dir_ep / "tiempos.json"
    salida = Path(args.salida) if args.salida else public / "mezcla.m4a"
    if not voz_path.exists():
        raise SystemExit(f"Falta {voz_path}. Genera la narración primero.")
    if not tiempos_path.exists():
        raise SystemExit(f"Falta {tiempos_path}. Genera la línea de tiempo primero.")

    voz, sr = leer_wav(voz_path)
    tiempos = cargar_json(tiempos_path)
    total = len(voz) / sr
    print(f"Narración: {total:.2f}s · {sr} Hz")

    n = len(voz)
    if args.sin_asmr:
        asmr = np.zeros((n, 2), dtype=np.float32)
    else:
        print("Diseñando ASMR: foley, texturas y paneo binaural…")
        asmr = pista_asmr(tiempos, total, sr)
        if asmr.shape[0] < n:
            asmr = np.pad(asmr, ((0, n - asmr.shape[0]), (0, 0)))
        else:
            asmr = asmr[:n]
        pico = float(np.max(np.abs(asmr))) or 1.0
        # El ASMR debe sentirse, no sólo existir: se lleva a un nivel de escucha
        # cómodo y luego se mezcla con la voz.
        asmr *= 0.78 / pico
        print(f"ASMR: {asmr.shape[0] / sr:.2f}s · pico normalizado 0.78")

    # Envolvente de voz para que la cama baje sin desaparecer.
    bloque = max(1, round(0.05 * sr))
    rms = np.sqrt(np.convolve(voz ** 2, np.ones(bloque) / bloque, mode="same") + 1e-9)
    activo = suave((rms > 0.010).astype(np.float32), max(1, round(0.30 * sr)))
    activo = np.clip(activo, 0, 1)
    ganancia_asmr = 1.02 - 0.40 * activo

    voz_est = np.stack([voz, voz], axis=1).astype(np.float32)
    mezcla = voz_est * 0.95 + asmr * ganancia_asmr[:, None]
    pico = float(np.max(np.abs(mezcla))) or 1.0
    if pico > 0.98:
        mezcla *= 0.98 / pico
    print(f"Premezcla: {total:.2f}s · pico {pico:.3f} · "
          f"ASMR {ganancia_asmr.min():.2f}–{ganancia_asmr.max():.2f}")

    premezcla = public / "premezcla.wav"
    escribir_wav_estereo(premezcla, mezcla, sr)

    # Loudness normalization de dos pasos, estéreo.
    objetivo = f"loudnorm=I={args.objetivo}:TP=-1.5:LRA=9"
    analisis = subprocess.run(
        ["ffmpeg", "-hide_banner", "-i", str(premezcla),
         "-af", objetivo + ":print_format=json", "-f", "null", "-"],
        capture_output=True, text=True, check=True,
    ).stderr
    med = json.loads(analisis[analisis.rfind("{"):analisis.rfind("}") + 1])
    parametros = "".join(
        ":" + a + "=" + med[b] for a, b in [
            ("measured_I", "input_i"), ("measured_TP", "input_tp"),
            ("measured_thresh", "input_thresh"), ("measured_LRA", "input_lra"),
            ("offset", "target_offset"),
        ]
    )
    salida.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", str(premezcla),
         "-af", objetivo + parametros + ":linear=true", "-ar", "48000",
         "-c:a", "aac", "-b:a", "192k", str(salida)],
        check=True,
    )
    print(f"Mezcla: {salida}")


if __name__ == "__main__":
    main()
