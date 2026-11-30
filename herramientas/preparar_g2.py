"""Prepara el montaje de G2 v2 con voz de párrafo, cortes por palabra y foley por cuadro."""
from __future__ import annotations

import asyncio
import math
import os
from pathlib import Path
import re
import unicodedata

import numpy as np

from comun import RAIZ, agrupar_en_frases, cargar_json, convertir_a_wav, escribir_srt, escribir_wav, guardar_json, leer_wav
from voz_edge import sintetizar

EPISODIO = RAIZ / "src/episodios/la-ciudad-que-se-hunde"
SALIDA = RAIZ / "out/g2-v2"
FPS = 30
HZ = 48000
MUESTRAS_POR_CUADRO = HZ // FPS
VOZ = "es-MX-JorgeNeural"

# Frase que dispara el corte, plano, contactos (toma, avance local, izquierda/derecha, llegada, pico).
MONTAJE = [
    ("Una mujer cruza", "plaza", [("suela", .24, -.48, -.26, -18), ("suela2", .62, -.25, -.04, -18)]),
    ("Va a dar", "mirada", [("suela", .36, -.24, -.12, -20)]),
    ("Levanta la punta", "losa", [("suela2", .65, .20, .48, -12)]),
    ("En una plaza", "contraplano", [("suela", .40, .24, .42, -19)]),
    ("Por qué una parte", "regla", [("madera", .49, -.22, .05, -12)]),
    ("La pista está", "llave", [("madera", .36, .41, .26, -17)]),
    ("Debajo de las calles", "estratos", []),
    ("Al bombear", "bomba", []),
    ("y la arcilla se comprime", "poro", []),
    ("La superficie pierde", "niveles", []),
    ("Según el terreno", "doscalles", []),
    ("En la plaza basta", "salida", [("suela2", .40, -.04, .22, -18)]),
    ("Cuando el mismo", "fachada", []),
    ("puede torcer el marco", "arco", []),
    ("Y para entender", "mesa", [("papel", .30, -.56, .28, -15)]),
    ("todavía se podía llegar", "orilla", [("remo", .43, .39, .17, -16)]),
    ("Las montañas", "valle", []),
    ("Al norte estaban", "norte", []),
    ("Al sur", "sur", []),
    ("Hacia el este", "este", []),
    ("Sobre una isla", "isla", []),
    ("Las calzadas", "calzadas", []),
    ("Los canales llevaban", "canal", [("remo", .46, -.44, -.21, -16)]),
    ("Había rutas", "calleagua", [("remo", .66, .13, .34, -19)]),
    ("Eso cambiaba", "embarcadero", [("madera", .65, .39, .22, -19)]),
    ("Al desembarcar", "cesto", [("madera", .58, .35, .19, -16)]),
    ("Si hacía el recorrido", "regreso", [("remo", .25, -.30, -.16, -17), ("remo", .72, .18, .33, -20)]),
    ("Eran chinampas", "huerta", []),
    ("Para levantar una", "chinampa", []),
    ("La tierra quedaba", "raíces", []),
    ("Por ahí llegaba", "cosecha", [("madera", .68, .35, .22, -16)]),
    ("Era posible cargar", "cargacanoa", [("madera", .48, -.35, -.13, -17)]),
    ("Texcoco tenía", "mezcla", []),
    ("El albarradón", "dique", []),
    ("Para beber", "ruta", []),
    ("Un acueducto", "acueducto", []),
    ("Una canoa podía", "aguavista", [("remo", .56, .42, .15, -17)]),
    ("En el sitio de", "sitio", []),
    ("Con eso pudieron", "corteagua", [("roce", .47, -.21, .02, -17)]),
    ("La ciudad colonial", "colonia", []),
    ("A quienes la gobernaban", "cuenca", []),
    ("Cuando llovía", "inundacion", []),
    ("Las autoridades empezaron", "nortesalida", [("papel", .40, -.28, .23, -17)]),
]
RECURSOS = {
    "papel": RAIZ / "pruebas/materiales/foley/papel.flac",
    "roce": RAIZ / "pruebas/materiales/foley/piedra.flac",
    **{nombre: EPISODIO / "g2/foley" / archivo for nombre, archivo in {
        "suela": "suela.flac", "suela2": "suela-2.flac", "madera": "regla.flac", "remo": "remo.flac",
    }.items()},
}


def narracion():
    guion = (EPISODIO / "GUION.md").read_text(encoding="utf-8")
    if "Guion v3" not in guion:
        raise ValueError("El montaje corresponde al guion v3 aprobado.")
    pasaje = guion.split("## 0:00", 1)[1].split("## 3:35", 1)[0]
    return [linea.strip() for linea in pasaje.splitlines()[1:]
            if linea.strip() and not linea.startswith(("#", "*"))]


async def tomas(textos):
    conexiones = asyncio.Semaphore(3)

    async def tomar(indice, texto):
        mp3 = SALIDA / f"voz-{indice:02}.mp3"
        palabras_path = mp3.with_suffix(".json")
        wav = mp3.with_suffix(".wav")
        if mp3.is_file() and palabras_path.is_file():
            cache = cargar_json(palabras_path)
            if cache["texto"] == texto and cache["voz"] == VOZ and cache["rate"] == "-2%":
                palabras = cache["palabras"]
                convertir_a_wav(mp3, wav, HZ)
                return leer_wav(wav)[0], palabras
        async with conexiones:
            palabras = await sintetizar(texto, VOZ, "-2%", "+0Hz", mp3)
        if not palabras:
            raise ValueError(f"Edge no devolvió marcas para el párrafo {indice + 1}.")
        guardar_json(palabras_path, {"texto": texto, "voz": VOZ, "rate": "-2%", "palabras": palabras})
        convertir_a_wav(mp3, wav, HZ)
        return leer_wav(wav)[0], palabras

    return await asyncio.gather(*(tomar(i, texto) for i, texto in enumerate(textos)))


def unir_voz(audio, textos):
    """Acorta esperas del sintetizador procurando dejar completas las terminaciones."""
    partes = [np.zeros(HZ * 2, dtype=np.float32)]
    marcas = []
    cursor = HZ * 2
    pausa_parrafo = .56
    for indice, ((pcm, palabras), texto) in enumerate(zip(audio, textos)):
        originales = texto.split()
        if len(originales) == len(palabras):
            for palabra, original in zip(palabras, originales):
                palabra["t"] = original

        inicio = 0
        for anterior, siguiente in zip(palabras, palabras[1:]):
            termina = anterior["a"] + anterior["d"]
            hueco = siguiente["a"] - termina
            if hueco <= .63:
                continue
            guarda = .57 if anterior["t"].endswith("?") else .49
            # Corta en el centro del hueco, conservando margen en ambas orillas.
            hasta = round((termina + guarda * .64) * HZ)
            desde = round((siguiente["a"] - guarda * .36) * HZ)
            partes.append(pcm[inicio:hasta])
            marcas.extend({**p, "a": (cursor - inicio) / HZ + p["a"]} for p in palabras
                          if inicio <= round(p["a"] * HZ) < hasta)
            cursor += hasta - inicio
            inicio = desde

        cola = round((palabras[-1]["a"] + palabras[-1]["d"] + .15) * HZ)
        cola = min(len(pcm), cola)
        partes.append(pcm[inicio:cola])
        marcas.extend({**p, "a": (cursor - inicio) / HZ + p["a"]} for p in palabras
                      if round(p["a"] * HZ) >= inicio)
        cursor += cola - inicio
        n = round((pausa_parrafo if indice + 1 < len(audio) else 1.0) * HZ)
        partes.append(np.zeros(n, dtype=np.float32))
        cursor += n
    return np.concatenate(partes), marcas


def normaliza(texto):
    letras = unicodedata.normalize("NFD", texto.lower())
    return "".join(x for x in letras if x.isalnum())


def marcar_cortes(palabras):
    claves = [normaliza(p["t"]) for p in palabras]
    inicio = 0
    cortes = [0, 2 * FPS]
    for frase, plano, _ in MONTAJE[1:]:
        ancla = [normaliza(t) for t in frase.split()]
        try:
            i = next(i for i in range(inicio + 1, len(claves))
                     if claves[i:i + len(ancla)] == ancla)
        except StopIteration as error:
            raise ValueError(f"No se encontró en la voz el inicio de {plano}: {frase}") from error
        cortes.append(round(palabras[i]["a"] * FPS) - 2)
        inicio = i
    return cortes


def contacto(nombre, cuadro, inicio, final, pico, fin):
    return {
        "archivo": Path(os.path.relpath(RECURSOS[nombre], SALIDA)).as_posix(),
        "cuadro": cuadro, "fin": fin, "paneo": inicio, "paneo_final": final, "pico_dbfs": pico,
    }


def main():
    SALIDA.mkdir(parents=True, exist_ok=True)
    textos = narracion()
    pista, palabras = unir_voz(asyncio.run(tomas(textos)), textos)
    cuadros = math.ceil(len(pista) / MUESTRAS_POR_CUADRO)
    cortes = marcar_cortes(palabras) + [cuadros]
    escenas = [{"id": "auriculares", "desde": 0, "hasta": 60, "contactos": [18]}]
    foley = [contacto("papel", 18, -.65, .48, -14, 60)]
    for i, (_, id_plano, efectos) in enumerate(MONTAJE, start=1):
        desde, hasta = cortes[i:i + 2]
        contactos = []
        for nombre, u, izq, der, nivel in efectos:
            cuadro = min(hasta - 12, desde + round((hasta - desde) * u))
            contactos.append(cuadro - desde)
            foley.append(contacto(nombre, cuadro, izq, der, nivel, hasta))
        escenas.append({"id": id_plano, "desde": desde, "hasta": hasta, "contactos": contactos})
        print(f"{id_plano:13} {desde / FPS:6.2f}–{hasta / FPS:6.2f} s")
    muestra = next(e["hasta"] for e in escenas if e["id"] == "doscalles")
    if not (30 <= muestra / FPS <= 60 and cuadros < 240 * FPS):
        raise ValueError("Duración fuera del tramo aprobado para G2.")
    grupos = [{"a": grupo[0]["a"], "b": grupo[-1]["a"] + grupo[-1]["d"],
               "texto": " ".join(p["t"] for p in grupo)}
              for grupo in agrupar_en_frases(palabras, maximo=83)]
    guardar_json(SALIDA / "tiempos.json", {
        "fps": FPS, "ancho": 1920, "alto": 1080, "frames": cuadros, "frames_muestra": muestra,
        "escenas": escenas, "foley": foley,
    })
    escribir_wav(SALIDA / "narracion.wav", np.pad(pista, (0, cuadros * MUESTRAS_POR_CUADRO - len(pista))), HZ)
    escribir_srt(grupos, SALIDA / "primer-acto.srt")
    escribir_srt([g for g in grupos if g["b"] <= muestra / FPS], SALIDA / "prueba-visual.srt")
    print(f"Muestra: {muestra / FPS:.2f} s. Primer acto: {cuadros / FPS:.2f} s.")


if __name__ == "__main__":
    main()
