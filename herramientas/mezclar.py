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
from pathlib import Path

import numpy as np
from scipy.ndimage import uniform_filter1d

from asmr import pista_asmr
from foley import pista_foley
from comun import (
    RAIZ, cargar_json, escribir_wav_estereo, leer_wav, ruta_episodio,
)


def codificar(pcm, salida, duracion, filtro=None):
    salida.parent.mkdir(parents=True, exist_ok=True)
    filtros = ["-af", filtro] if filtro else []
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", str(pcm), *filtros,
         "-ar", "48000", "-t", f"{duracion:.9f}", "-c:a", "aac", "-b:a", "192k", str(salida)],
        check=True,
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--episodio", required=True)
    parser.add_argument("--timeline", default="", help="timeline alternativo (pruebas)")
    parser.add_argument("--narracion", default="", help="WAV de narración alternativo")
    parser.add_argument("--salida", default="", help="ruta de salida .m4a")
    modo = parser.add_mutually_exclusive_group()
    modo.add_argument("--sin-asmr", action="store_true", help="sólo normaliza la voz")
    modo.add_argument("--solo-foley", action="store_true", help="exporta la pista de contactos sin narración")
    parser.add_argument("--objetivo", default="-16")
    args = parser.parse_args()

    dir_ep = ruta_episodio(args.episodio)
    public = RAIZ / "public" / "episodios" / args.episodio
    voz_path = Path(args.narracion) if args.narracion else public / "narracion.wav"
    tiempos_path = Path(args.timeline) if args.timeline else dir_ep / "tiempos.json"
    salida = Path(args.salida) if args.salida else public / "mezcla.m4a"
    if not tiempos_path.exists():
        raise SystemExit(f"Falta {tiempos_path}. Genera la línea de tiempo primero.")
    tiempos = cargar_json(tiempos_path)
    premezcla = salida.with_name(salida.stem + ".premezcla.wav") if args.salida else public / "premezcla.wav"
    if args.solo_foley:
        if "foley" not in tiempos or not args.salida:
            parser.error("--solo-foley requiere un timeline con foley y una --salida explícita.")
        duracion = tiempos["frames"] / tiempos["fps"]
        pista = pista_foley(tiempos, tiempos_path.parent, duracion, 48000)
        if np.max(np.abs(pista)) > 10 ** (-1.5 / 20):
            raise SystemExit("La suma de contactos supera el margen de pico de −1,5 dBFS.")
        escribir_wav_estereo(premezcla, pista, 48000)
        codificar(premezcla, salida, duracion)
        print(f"Foley: {salida} · {duracion:.2f}s")
        return

    if not voz_path.exists():
        raise SystemExit(f"Falta {voz_path}. Genera la narración primero.")

    voz, sr = leer_wav(voz_path)
    total = len(voz) / sr
    print(f"Narración: {total:.2f}s · {sr} Hz")

    # Envolvente de voz para que la cama baje sin desaparecer.
    bloque = max(1, round(0.05 * sr))
    rms = np.sqrt(uniform_filter1d(voz ** 2, bloque, mode="constant") + 1e-9)
    activo = uniform_filter1d((rms > 0.010).astype(np.float32),
                              max(1, round(0.30 * sr)), mode="constant")
    activo = np.clip(activo, 0, 1)
    ganancia_asmr = 1.02 - 0.40 * activo

    n = len(voz)
    mezcla_por_capas = "mezcla_foley" in tiempos
    if args.sin_asmr:
        asmr = np.zeros((n, 2), dtype=np.float32)
    elif "foley" in tiempos:
        asmr = pista_foley(tiempos, tiempos_path.parent, total, sr, activo if mezcla_por_capas else None)
        if mezcla_por_capas:
            ganancia_asmr.fill(1.0)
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

    voz_est = np.stack([voz, voz], axis=1).astype(np.float32)
    mezcla = voz_est * 0.95 + asmr * ganancia_asmr[:, None]
    pico = float(np.max(np.abs(mezcla))) or 1.0
    if pico > 0.98:
        mezcla *= 0.98 / pico
    detalle_duck = "nivel por capa" if mezcla_por_capas else f"{ganancia_asmr.min():.2f}–{ganancia_asmr.max():.2f}"
    print(f"Premezcla: {total:.2f}s · pico {pico:.3f} · ASMR {detalle_duck}")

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
    codificar(premezcla, salida, total, objetivo + parametros + ":linear=true")
    print(f"Mezcla: {salida}")


if __name__ == "__main__":
    main()
