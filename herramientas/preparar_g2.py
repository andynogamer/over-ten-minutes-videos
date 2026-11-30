"""Prepara la voz provisional, el montaje y los subtítulos de G2."""
import asyncio
import os
from pathlib import Path

import numpy as np

from comun import RAIZ, agrupar_en_frases, convertir_a_wav, escribir_srt, escribir_wav, guardar_json, leer_wav
from voz_edge import sintetizar

EPISODIO = RAIZ / "src/episodios/la-ciudad-que-se-hunde"
SALIDA = RAIZ / "out/g2"
FPS = 30
HZ = 48000
VOZ = "es-MX-JorgeNeural"

# Cada inicio corresponde a una frase del texto aprobado. Los contactos se ubican
# en segundos del plano y los mismos cuadros se usan al dibujar el gesto.
PLAN = [
    ("plaza", "Una mujer cruza la plaza", 0.25, [("suela", 1.22, -0.55, -0.36, -20), ("suela-2", 2.33, -0.38, -0.21, -20)]),
    ("losa", "Va a dar un paso más", 1.00, [("suela-2", 5.03, 0.20, 0.41, -12)]),
    ("junta", "En una plaza que parece", 0.95, []),
    ("pozo", "La pista está en los pozos", 0.36, []),
    ("presion", "Al bombear del subsuelo", 0.82, [("regla", 7.30, -0.24, 0.02, -13)]),
    ("arco", "En la plaza basta", 0.50, []),
    ("orilla", "Y para entender por qué", 1.18, []),
    ("mapa", "Las montañas del Valle", 0.35, []),
    ("isla", "Sobre una isla de ese sistema", 0.46, []),
    ("canoa", "Al desembarcar", 0.44, [("remo", 3.20, -0.34, -0.18, -16), ("remo", 9.40, 0.06, 0.25, -18)]),
    ("chinampa", "Eran chinampas", 0.50, []),
    ("cesto", "Por ahí llegaba", 0.92, [("regla", 5.20, 0.47, 0.28, -16)]),
    ("dique", "Texcoco tenía agua salobre", 0.39, []),
    ("acueducto", "Para beber, la ciudad", 0.49, [("remo", 7.30, 0.41, 0.24, -18)]),
    ("sitio", "En el sitio de 1521", 0.63, []),
    ("cuenca", "La ciudad colonial se levantó", 1.30, []),
]


def narracion():
    guion = (EPISODIO / "GUION.md").read_text(encoding="utf-8")
    if "Guion v3" not in guion:
        raise ValueError("El montaje corresponde al guion v3 aprobado.")
    pasaje = guion.split("## 0:00", 1)[1].split("## 3:35", 1)[0]
    texto = " ".join(linea.strip() for linea in pasaje.splitlines()[1:]
                     if linea.strip() and not linea.startswith(("#", "*")))
    marcas = [texto.index(inicio) for _, inicio, _, _ in PLAN] + [len(texto)]
    if marcas[0] != 0 or marcas != sorted(set(marcas)):
        raise ValueError("Las entradas del montaje no corresponden al orden del guion.")
    return [texto[marcas[i]:marcas[i + 1]].strip() for i in range(len(PLAN))]


async def tomas(textos):
    conexiones = asyncio.Semaphore(4)

    async def tomar(id_plano, texto):
        mp3 = SALIDA / (id_plano + ".mp3")
        wav = mp3.with_suffix(".wav")
        async with conexiones:
            palabras = await sintetizar(texto, VOZ, "-7%", "+0Hz", mp3)
        convertir_a_wav(mp3, wav, HZ)
        datos, _ = leer_wav(wav)
        if not palabras:
            raise ValueError(f"Edge no devolvió marcas de palabra para {id_plano}.")
        return datos, palabras

    return await asyncio.gather(*(tomar(plano[0], texto) for plano, texto in zip(PLAN, textos)))


def contacto(archivo, cuadro, inicio, final, nivel, hasta):
    return {
        "archivo": Path(os.path.relpath(archivo, SALIDA)).as_posix(),
        "cuadro": cuadro, "fin": hasta, "paneo": inicio, "paneo_final": final,
        "pico_dbfs": nivel,
    }


def main():
    SALIDA.mkdir(parents=True, exist_ok=True)
    textos = narracion()
    audio = asyncio.run(tomas(textos))
    cuadros = 2 * FPS
    partes = [np.zeros(2 * HZ, dtype=np.float32)]
    escenas = [{"id": "auriculares", "desde": 0, "hasta": cuadros, "contactos": [18]}]
    papel = RAIZ / "pruebas/materiales/foley/papel.flac"
    foley = [contacto(papel, 18, -0.65, 0.48, -14, cuadros)]
    grupos = []
    muestra = 0

    for (id_plano, _, pausa, efectos), texto, (datos, palabras) in zip(PLAN, textos, audio):
        originales = texto.split()
        if len(originales) == len(palabras):
            for palabra, original in zip(palabras, originales):
                palabra["t"] = original
        for grupo in agrupar_en_frases(palabras, maximo=76):
            grupos.append({
                "a": cuadros / FPS + grupo[0]["a"],
                "b": cuadros / FPS + grupo[-1]["a"] + grupo[-1]["d"],
                "texto": " ".join(p["t"] for p in grupo),
            })
        duracion = len(datos) / HZ
        largo = int(np.ceil((duracion + pausa) * FPS))
        largo = max(largo, *(round(dt * FPS) + 18 for _, dt, *_ in efectos)) if efectos else largo
        hasta = cuadros + largo
        partes.append(np.pad(datos, (0, largo * (HZ // FPS) - len(datos))))
        contactos = []
        for archivo, dt, inicio, final, nivel in efectos:
            local = round(dt * FPS)
            contactos.append(local)
            recurso = EPISODIO / "g2/foley" / f"{archivo}.flac"
            foley.append(contacto(recurso, cuadros + local, inicio, final, nivel, hasta))
        escenas.append({"id": id_plano, "desde": cuadros, "hasta": hasta, "contactos": contactos})
        print(f"{id_plano:12} {cuadros / FPS:6.2f}–{hasta / FPS:6.2f} s")
        cuadros = hasta
        if id_plano == "presion":
            muestra = hasta

    tiempos = {
        "fps": FPS, "ancho": 1920, "alto": 1080, "frames": cuadros,
        "frames_muestra": muestra, "escenas": escenas, "foley": foley,
    }
    guardar_json(SALIDA / "tiempos.json", tiempos)
    escribir_wav(SALIDA / "narracion.wav", np.concatenate(partes), HZ)
    escribir_srt(grupos, SALIDA / "primer-acto.srt")
    escribir_srt([g for g in grupos if g["b"] <= muestra / FPS], SALIDA / "prueba-visual.srt")
    print(f"Muestra: {muestra / FPS:.2f} s. Primer acto: {cuadros / FPS:.2f} s.")


if __name__ == "__main__":
    main()
