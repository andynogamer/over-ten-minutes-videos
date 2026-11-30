"""Pista de contactos editados por cuadro con grabaciones locales."""

from pathlib import Path
import subprocess

import numpy as np

from asmr import paneo_binaural


def pista_foley(tiempos, directorio, duracion, sr, actividad_voz=None):
    fps = tiempos["fps"]
    pista = np.zeros((round(duracion * sr), 2), dtype=np.float32)
    grabaciones = {}
    reduccion = tiempos.get("mezcla_foley", {})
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
        offset = round(evento.get("offset_s", 0) * sr)
        if offset < 0:
            raise ValueError(f"Inicio de toma negativo: {evento}")
        fuente = grabaciones[archivo][offset:offset + limite - inicio]
        if len(fuente) == 0:
            raise ValueError(f"Grabación vacía: {archivo}")
        directo = paneo_binaural(fuente, paneo, sr)
        if paneo != destino:
            llegada = paneo_binaural(fuente, destino, sr)
            progreso = np.linspace(0, 1, len(fuente), dtype=np.float32)[:, None]
            directo += (llegada - directo) * progreso

        for nombre, defecto, direccion in (("entrada_s", 0, 1), ("salida_s", .018, -1)):
            duracion_fade = evento.get(nombre, defecto)
            if duracion_fade < 0:
                raise ValueError(f"Fade negativo: {evento}")
            n = min(len(directo), round(duracion_fade * sr))
            if n:
                rampa = np.linspace(0, 1, n, dtype=np.float32)[:, None]
                if direccion == 1:
                    directo[:n] *= rampa
                else:
                    directo[-n:] *= rampa[::-1]
        pico = np.max(np.abs(directo))
        if pico == 0:
            raise ValueError(f"Grabación silenciosa: {archivo}")
        directo *= 10 ** (nivel / 20) / pico
        fin_efectivo = inicio + len(directo)
        if actividad_voz is not None:
            capa = evento.get("capa", "contacto")
            factor = reduccion.get(capa, .78)
            directo *= 1 - (1 - factor) * actividad_voz[inicio:fin_efectivo, None]
        pista[inicio:fin_efectivo] += directo
    return pista
