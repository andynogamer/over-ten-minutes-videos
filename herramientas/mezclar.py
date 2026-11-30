"""Mezcla narración, música y efectos de un episodio.

La música se sintetiza aquí mismo: no se usan librerías de terceros. El resultado
es una cama discreta que baja cuando habla el narrador. La voz debe existir antes.
"""
from __future__ import annotations

import argparse
import json
import math
import subprocess
import wave
from pathlib import Path

import numpy as np

from comun import RAIZ, cargar_json, escribir_wav, leer_wav, ruta_episodio


def suave(x, radio):
    if radio <= 1:
        return x
    kernel = np.ones(radio, dtype=np.float32) / radio
    return np.convolve(x, kernel, mode="same")


def nota(freq, dur, sr, amp=0.08, decaimiento=3.0):
    n = max(2, round(dur * sr))
    t = np.arange(n, dtype=np.float32) / sr
    env = (1 - np.exp(-t * 90)) * np.exp(-t * decaimiento)
    x = (np.sin(2 * np.pi * freq * t)
         + 0.28 * np.sin(2 * np.pi * freq * 2 * t)
         + 0.10 * np.sin(2 * np.pi * freq * 3 * t))
    return (x * env * amp).astype(np.float32)


def acorde(freqs, dur, sr, amp=0.035):
    n = max(2, round(dur * sr))
    t = np.arange(n, dtype=np.float32) / sr
    x = np.zeros(n, dtype=np.float32)
    for i, f in enumerate(freqs):
        det = 1 + (i - 1) * 0.0015
        x += np.sin(2 * np.pi * f * det * t + i * 0.7).astype(np.float32)
        x += 0.18 * np.sin(2 * np.pi * f * 2 * t).astype(np.float32)
    # Ataque y caída suaves; el crossfade lo hace la suma por tramos.
    env = np.minimum(1, t / 2.5) * np.minimum(1, (dur - t) / 2.5)
    return (x * env * amp / len(freqs)).astype(np.float32)


def musica(total, sr, capitulos):
    n = round(total * sr)
    pista = np.zeros(n, dtype=np.float32)

    # Progresión en re menor: Dm - Bb - Gm - A.
    progresion = [
        [146.83, 174.61, 220.00],
        [116.54, 146.83, 174.61],
        [98.00, 116.54, 146.83],
        [110.00, 138.59, 164.81],
    ]
    tramo = 16.0
    for i, inicio in enumerate(np.arange(0, total, tramo)):
        dur = min(tramo + 1.2, total - inicio + 1.2)
        if dur <= 0.2:
            continue
        a = acorde(progresion[i % 4], dur, sr)
        pos = round(inicio * sr)
        fin = min(n, pos + len(a))
        pista[pos:fin] += a[:fin - pos]

    # Drone muy bajo, con respiración lenta.
    t = np.arange(n, dtype=np.float32) / sr
    drone = (np.sin(2 * np.pi * 55 * t) + 0.5 * np.sin(2 * np.pi * 82.5 * t)) * 0.012
    drone *= 0.55 + 0.45 * np.sin(2 * np.pi * 0.035 * t)
    pista += drone.astype(np.float32)

    # Notas de piano espaciadas. Deterministas.
    rng = np.random.default_rng(2026)
    escala = [293.66, 349.23, 392.00, 440.00, 523.25, 587.33]
    t_nota = 4.0
    while t_nota < total - 2:
        f = escala[int(rng.integers(0, len(escala)))]
        amp = 0.030 + rng.random() * 0.018
        a = nota(f, 3.2, sr, amp, 2.4)
        pos = round(t_nota * sr)
        fin = min(n, pos + len(a))
        pista[pos:fin] += a[:fin - pos]
        t_nota += 6.5 + rng.random() * 4.0

    # Agua lejana: ruido filtrado y modulado.
    ruido = rng.standard_normal(n).astype(np.float32)
    agua = suave(ruido, 900) * 0.020
    agua *= 0.5 + 0.5 * np.sin(2 * np.pi * 0.07 * t)
    pista += agua

    # Golpes de capítulo.
    for cap in capitulos:
        inicio = float(cap.get("desde", 0)) / 30.0
        if inicio >= total:
            continue
        pos = round(inicio * sr)
        golpe = nota(55, 2.4, sr, 0.10, 1.6)
        fin = min(n, pos + len(golpe))
        pista[pos:fin] += golpe[:fin - pos]

    return np.clip(pista, -1, 1)


def efecto(tipo, sr):
    rng = np.random.default_rng(abs(hash(tipo)) % 2**32)
    if tipo in ("corte", "catedral"):
        n = round(1.8 * sr)
        t = np.arange(n) / sr
        ruido = suave(rng.standard_normal(n).astype(np.float32), 30)
        return (ruido * np.exp(-t * 2.2) * 0.055).astype(np.float32)
    if tipo in ("lago", "mapa1519"):
        n = round(1.2 * sr)
        t = np.arange(n) / sr
        ruido = suave(rng.standard_normal(n).astype(np.float32), 12)
        return (ruido * np.exp(-t * 3.0) * 0.035).astype(np.float32)
    return np.zeros(1, dtype=np.float32)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--episodio", required=True)
    parser.add_argument("--sin-musica", action="store_true")
    parser.add_argument("--objetivo", default="-16")
    args = parser.parse_args()

    dir_ep = ruta_episodio(args.episodio)
    public = RAIZ / "public" / "episodios" / args.episodio
    voz_path = public / "narracion.wav"
    if not voz_path.exists():
        raise SystemExit(f"Falta {voz_path}. Genera la narración primero.")
    voz, sr = leer_wav(voz_path)
    total = len(voz) / sr
    print(f"Narración: {total:.2f}s · {sr} Hz")

    tiempos_path = dir_ep / "tiempos.json"
    tiempos = cargar_json(tiempos_path) if tiempos_path.exists() else {}
    capitulos = tiempos.get("capitulos", [])
    escenas = tiempos.get("escenas", [])

    if args.sin_musica:
        musica_pista = np.zeros_like(voz)
    else:
        print("Sintetizando música…")
        musica_pista = musica(total, sr, capitulos)
        escribir_wav(public / "musica.wav", musica_pista, sr)

    # Efectos en los cambios de escena.
    sfx = np.zeros_like(voz)
    if not args.sin_musica:
        for e in escenas:
            inicio = round(float(e.get("desde", 0)) / 30.0 * sr)
            if inicio >= len(sfx):
                continue
            fx = efecto(e.get("tipo", ""), sr)
            fin = min(len(sfx), inicio + len(fx))
            sfx[inicio:fin] += fx[:fin - inicio]

    # Envolvente de voz para bajar la música.
    bloque = max(1, round(0.05 * sr))
    rms = np.sqrt(np.convolve(voz ** 2, np.ones(bloque) / bloque, mode="same") + 1e-9)
    activo = suave((rms > 0.012).astype(np.float32), max(1, round(0.35 * sr)))
    ganancia = 0.42 - 0.24 * np.clip(activo, 0, 1)
    mezcla = voz * 0.96 + musica_pista * ganancia + sfx
    pico = float(np.max(np.abs(mezcla))) or 1.0
    if pico > 0.98:
        mezcla *= 0.98 / pico
    escribir_wav(public / "premezcla.wav", mezcla, sr)
    print(f"Premezcla: {total:.2f}s · pico {pico:.3f}")

    # Loudness normalization de dos pasos.
    objetivo = f"loudnorm=I={args.objetivo}:TP=-1.5:LRA=8"
    analisis = subprocess.run(
        ["ffmpeg", "-hide_banner", "-i", str(public / "premezcla.wav"),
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
    salida = public / "mezcla.m4a"
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", str(public / "premezcla.wav"),
         "-af", objetivo + parametros + ":linear=true", "-ar", "48000",
         "-c:a", "aac", "-b:a", "192k", str(salida)],
        check=True,
    )
    print(f"Mezcla: {salida}")


if __name__ == "__main__":
    main()
