"""Prepara el montaje de G2 v2 con voz de párrafo, cortes por palabra y foley por cuadro."""
from __future__ import annotations

import argparse
import asyncio
import math
import os
from pathlib import Path
import subprocess
import re
import unicodedata

import numpy as np

from comun import RAIZ, agrupar_en_frases, cargar_json, convertir_a_wav, escribir_srt, escribir_wav, guardar_json, leer_wav
from preparar_voz_episodio import GUION_VOZ, TOMAS, leer_bloques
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
    return [parrafo for _, parrafos in leer_bloques()[:2] for parrafo in parrafos]


def tomas_eleven(textos, capitulo=1):
    guion = cargar_json(GUION_VOZ)
    escenas = [e for e in guion["escenas"] if e["capitulo"] == capitulo][:len(textos)]
    if [e["voz"] for e in escenas] != textos:
        raise ValueError("El lote de voz no corresponde al guion aprobado.")
    marcas = cargar_json(TOMAS / "palabras.json")["escenas"]
    faltan = [e["id"] for e in escenas if e["id"] not in marcas]
    if faltan:
        raise ValueError("Faltan tomas de ElevenLabs: " + ", ".join(faltan))
    tomas = []
    for e in escenas:
        id_toma = e["id"]
        wav = TOMAS / "voz" / (id_toma + ".wav")
        pcm, hz = leer_wav(wav)
        if hz != HZ or not marcas[id_toma]["palabras"]:
            raise ValueError(f"Toma sin audio a 48 kHz o sin marcas: {id_toma}")
        tomas.append((pcm, marcas[id_toma]["palabras"]))
    return tomas


def preparar_dialogo(pista, salida):
    cruda = salida / "narracion-cruda.wav"
    escribir_wav(cruda, pista, HZ)
    subprocess.run([
        "ffmpeg", "-v", "error", "-y", "-i", str(cruda),
        "-af", "highpass=f=70,acompressor=threshold=0.18:ratio=1.5:attack=15:release=95",
        "-c:a", "pcm_s16le", str(salida / "narracion.wav"),
    ], check=True)


async def tomas(textos, salida):
    conexiones = asyncio.Semaphore(3)

    async def tomar(indice, texto):
        mp3 = salida / f"voz-{indice:02}.mp3"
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


def unir_voz(audio, textos, eleven=False, intro_segundos=2):
    """Acorta esperas del sintetizador procurando dejar completas las terminaciones."""
    cursor = round(HZ * intro_segundos)
    partes = [np.zeros(cursor, dtype=np.float32)]
    marcas = []
    pausa_parrafo = .50 if eleven else .56
    umbral_pausa = .85 if eleven else .63
    for indice, ((pcm, palabras), texto) in enumerate(zip(audio, textos)):
        originales = texto.split()
        if len(originales) == len(palabras):
            for palabra, original in zip(palabras, originales):
                palabra["t"] = original

        inicio = 0
        for anterior, siguiente in zip(palabras, palabras[1:]):
            termina = anterior["a"] + anterior["d"]
            hueco = siguiente["a"] - termina
            if hueco <= umbral_pausa:
                continue
            guarda = .68 if eleven else .57 if anterior["t"].endswith("?") else .49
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


def marcar_cortes(palabras, montaje, primer_cuadro=2 * FPS):
    claves = [normaliza(p["t"]) for p in palabras]
    inicio = 0
    cortes = [primer_cuadro]
    for frase, plano, _ in montaje[1:]:
        ancla = [normaliza(t) for t in frase.split()]
        try:
            i = next(i for i in range(inicio + 1, len(claves))
                     if claves[i:i + len(ancla)] == ancla)
        except StopIteration as error:
            raise ValueError(f"No se encontró en la voz el inicio de {plano}: {frase}") from error
        cortes.append(round(palabras[i]["a"] * FPS) - 2)
        inicio = i
    return cortes


def contacto(nombre, cuadro, inicio, final, pico, fin, salida):
    return {
        "archivo": Path(os.path.relpath(RECURSOS[nombre], salida)).as_posix(),
        "cuadro": cuadro, "fin": fin, "paneo": inicio, "paneo_final": final, "pico_dbfs": pico,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--elevenlabs", action="store_true", help="monta tomas locales ya generadas")
    parser.add_argument("--muestra", action="store_true", help="monta sólo la primera toma de ElevenLabs")
    args = parser.parse_args()
    if args.muestra and not args.elevenlabs:
        parser.error("--muestra requiere --elevenlabs")
    salida = RAIZ / "out/g4-acto1" if args.elevenlabs else SALIDA
    if args.muestra:
        salida /= "muestra"
    salida.mkdir(parents=True, exist_ok=True)
    textos = narracion()
    montaje = MONTAJE
    if args.muestra:
        textos = textos[:1]
        montaje = MONTAJE[:5]  # Los cinco planos que corresponden al primer párrafo.
    audio = tomas_eleven(textos) if args.elevenlabs else asyncio.run(tomas(textos, salida))
    pista, palabras = unir_voz(audio, textos, eleven=args.elevenlabs)
    cuadros = math.ceil(len(pista) / MUESTRAS_POR_CUADRO)
    cortes = marcar_cortes(palabras, montaje) + [cuadros]
    escenas = [{"id": "auriculares", "desde": 0, "hasta": 60, "contactos": [18]}]
    foley = [contacto("papel", 18, -.65, .48, -14, 60, salida)]
    for i, (_, id_plano, efectos) in enumerate(montaje):
        desde, hasta = cortes[i:i + 2]
        contactos = []
        for nombre, u, izq, der, nivel in efectos:
            cuadro = max(desde, min(hasta - 12, desde + round((hasta - desde) * u)))
            contactos.append(cuadro - desde)
            foley.append(contacto(nombre, cuadro, izq, der, nivel, hasta, salida))
        escenas.append({"id": id_plano, "desde": desde, "hasta": hasta, "contactos": contactos})
        print(f"{id_plano:13} {desde / FPS:6.2f}–{hasta / FPS:6.2f} s")
    muestra = next((e["hasta"] for e in escenas if e["id"] == "doscalles"), cuadros)
    if cuadros > 240 * FPS or (not args.elevenlabs and not 30 <= muestra / FPS <= 60):
        raise ValueError("Duración fuera del tramo aprobado.")
    grupos = [{"a": grupo[0]["a"], "b": grupo[-1]["a"] + grupo[-1]["d"],
               "texto": " ".join(p["t"] for p in grupo)}
              for grupo in agrupar_en_frases(palabras, maximo=83)]
    guardar_json(salida / "tiempos.json", {
        "fps": FPS, "ancho": 1920, "alto": 1080, "frames": cuadros, "frames_muestra": muestra,
        "escenas": escenas, "foley": foley,
    })
    pista = np.pad(pista, (0, cuadros * MUESTRAS_POR_CUADRO - len(pista)))
    if args.elevenlabs:
        preparar_dialogo(pista, salida)
    else:
        escribir_wav(salida / "narracion.wav", pista, HZ)
        escribir_srt([g for g in grupos if g["b"] <= muestra / FPS], salida / "prueba-visual.srt")
    escribir_srt(grupos, salida / ("muestra.srt" if args.muestra else "primer-acto.srt"))
    print(f"Montaje: {cuadros / FPS:.2f} s. Archivos: {salida}")


if __name__ == "__main__":
    main()
