"""Pista de contactos editados por cuadro con grabaciones locales."""

from pathlib import Path
import subprocess

import numpy as np

from asmr import paneo_binaural


def pista_foley(tiempos, directorio, duracion, sr):
    fps = tiempos["fps"]
    pista = np.zeros((round(duracion * sr), 2), dtype=np.float32)
    grabaciones = {}
    for evento in tiempos["foley"]:
        cuadro = evento["cuadro"]
        fin = evento.get("fin", tiempos["frames"])
        paneo = evento["paneo"]
        destino = evento.get("paneo_final", paneo)
        nivel = evento["pico_dbfs"]
        if not (0 <= cuadro < fin <= tiempos["frames"] and -1 <= paneo <= 1
                and -1 <= destino <= 1 and np.isfinite(nivel) and nivel <= 0):
            raise ValueError(f"Contacto fuera de rango: {evento}")
        archivo = Path(directorio) / evento["archivo"]
        if archivo not in grabaciones:
            pcm = subprocess.check_output([
                "ffmpeg", "-v", "error", "-i", str(archivo),
                "-ac", "1", "-ar", str(sr), "-f", "f32le", "-",
            ])
            grabaciones[archivo] = np.frombuffer(pcm, dtype="<f4")

        inicio = round(cuadro * sr / fps)
        limite = min(len(pista), round(fin * sr / fps))
        if inicio >= limite:
            continue
        fuente = grabaciones[archivo][:limite - inicio]
        if len(fuente) == 0:
            raise ValueError(f"Grabación vacía: {archivo}")
        directo = paneo_binaural(fuente, paneo, sr)
        if paneo != destino:
            llegada = paneo_binaural(fuente, destino, sr)
            progreso = np.linspace(0, 1, len(fuente), dtype=np.float32)[:, None]
            directo += (llegada - directo) * progreso

        cola = min(len(directo), round(0.018 * sr))
        directo[-cola:] *= np.linspace(1, 0, cola, dtype=np.float32)[:, None]
        pico = np.max(np.abs(directo))
        if pico == 0:
            raise ValueError(f"Grabación silenciosa: {archivo}")
        pista[inicio:inicio + len(directo)] += directo * (10 ** (nivel / 20) / pico)
    return pista
