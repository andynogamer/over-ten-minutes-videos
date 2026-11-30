"""Voz provisional con Edge TTS y construcción de la línea de tiempo.

Genera una toma por escena, conserva las marcas de palabra y arma una pista
continua. La voz definitiva se genera después con voz_eleven.py: el resto del
flujo no cambia porque ambos escriben el mismo palabras.json.
"""
from __future__ import annotations

import argparse
import asyncio
import shutil
import subprocess
import sys
from pathlib import Path

from comun import (
    RAIZ, cargar_json, construir_tiempos, convertir_a_wav, duracion_wav,
    escribir_srt, escribir_wav, guardar_json, leer_wav, ruta_episodio, silencio,
)

try:
    import edge_tts
except ImportError:  # pragma: no cover
    edge_tts = None


async def sintetizar(texto: str, voz: str, rate: str, pitch: str, mp3: Path) -> list[dict]:
    comunicador = edge_tts.Communicate(texto, voz, rate=rate, pitch=pitch, boundary="WordBoundary")
    palabras: list[dict] = []
    mp3.parent.mkdir(parents=True, exist_ok=True)
    with mp3.open("wb") as salida:
        async for trozo in comunicador.stream():
            if trozo["type"] == "audio":
                salida.write(trozo["data"])
            elif trozo["type"] == "WordBoundary":
                palabras.append({
                    "a": round(trozo["offset"] / 10_000_000, 4),
                    "d": round(trozo["duration"] / 10_000_000, 4),
                    "t": trozo["text"],
                })
    return palabras


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--episodio", required=True)
    parser.add_argument("--voz", default="")
    parser.add_argument("--rate", default="")
    parser.add_argument("--pitch", default="")
    parser.add_argument("--capitulo", type=int, help="genera sólo las escenas de este capítulo")
    parser.add_argument("--solo-plan", action="store_true")
    parser.add_argument("--confirmar", action="store_true",
                        help="obligatorio para sintetizar; sin esto sólo se muestra el plan")
    args = parser.parse_args()

    if edge_tts is None:
        sys.exit("Falta edge-tts. Instala con: python -m pip install edge-tts")

    slug = args.episodio
    dir_ep = ruta_episodio(slug)
    guion = cargar_json(dir_ep / "guion.json")
    config = guion.get("voz", {})
    voz = args.voz or config.get("nombre", "es-MX-JorgeNeural")
    rate = args.rate or config.get("rate", "-8%")
    pitch = args.pitch or config.get("pitch", "-2Hz")
    fps = int(guion.get("fps", 30))
    pausa_inicial = float(guion.get("pausaInicial", 0.6))
    cola = float(guion.get("cola", 0.7))
    salida_wav = RAIZ / "public" / "episodios" / slug / "narracion.wav"
    trabajo = RAIZ / "out" / "voz" / slug
    trabajo.mkdir(parents=True, exist_ok=True)

    print(f"Voz: {voz} · rate {rate} · pitch {pitch}")
    total_palabras = 0
    for escena in guion["escenas"]:
        texto = escena.get("voz", "").strip()
        total_palabras += len(texto.split())
    print(f"{len(guion['escenas'])} escenas · {total_palabras} palabras")

    if args.capitulo is not None:
        guion["escenas"] = [e for e in guion["escenas"]
                            if int(e.get("capitulo", 0)) == args.capitulo]
        print(f"Filtrado al capítulo {args.capitulo}: {len(guion['escenas'])} escenas")

    if args.solo_plan:
        for escena in guion["escenas"]:
            texto = escena.get("voz", "").strip()
            silencio_escena = float(escena.get("silencio", 0))
            print(f"{escena['id']:28} {len(texto.split()):4} palabras  "
                  f"{'silencio ' + str(silencio_escena) + 's' if not texto else ''}")
        return

    if not args.confirmar:
        print("\nNo se sintetizó audio. Edge TTS es gratuito, pero la regla del proyecto "
              "exige confirmación antes de generar cualquier voz.")
        print("Repite el comando con --confirmar (idealmente con --capitulo N).")
        return

    escenas_todas = guion["escenas"]
    objetivo = escenas_todas
    if args.capitulo is not None:
        objetivo = [e for e in escenas_todas if int(e.get("capitulo", 0)) == args.capitulo]

    marcas_path = dir_ep / "palabras.json"
    marcas = cargar_json(marcas_path).get("escenas", {}) if marcas_path.exists() else {}
    cursor = pausa_inicial
    hz = 48000

    for escena in objetivo:
        texto = escena.get("voz", "").strip()
        if not texto:
            segundos = float(escena.get("silencio", 2.0))
            marcas[escena["id"]] = {"palabras": [], "duracion": segundos}
            print(f"{escena['id']:28} silencio {segundos:.2f}s")
            continue

        mp3 = trabajo / f"{escena['id']}.mp3"
        wav = trabajo / f"{escena['id']}.wav"
        print(f"{escena['id']:28} sintetizando {len(texto.split())} palabras…")
        palabras = asyncio.run(sintetizar(texto, voz, rate, pitch, mp3))
        convertir_a_wav(mp3, wav, hz)
        datos, _ = leer_wav(wav)
        dur = len(datos) / hz
        pausa = float(escena.get("pausa", guion.get("pausaEscena", 0.45)))
        marcas[escena["id"]] = {
            "inicio": round(cursor, 4),
            "fin": round(cursor + dur + pausa, 4),
            "palabras": palabras,
            "duracion": round(dur, 4),
        }
        cursor += dur + pausa
        print(f"{escena['id']:28} {dur:.2f}s + pausa {pausa:.2f}s")

    faltan = [e["id"] for e in escenas_todas if e.get("voz", "").strip()
              and not marcas.get(e["id"], {}).get("palabras")]
    guardar_json(marcas_path, {
        "voz": voz, "rate": rate, "pitch": pitch, "fps": fps,
        "duracion": 0, "escenas": marcas,
    })
    if args.capitulo is not None or faltan:
        print(f"\nMarcas guardadas para {len(objetivo)} escena(s).")
        if faltan:
            print(f"Faltan {len(faltan)} escenas de voz: {', '.join(faltan)}")
        print("Todavía no se arma la pista completa ni se reemplaza tiempos.json.")
        print("Genera el resto por capítulos antes del render con voz.")
        return

    # Todas las escenas tienen voz: arma la pista continua.
    duracion = cursor + cola
    partes = [silencio(pausa_inicial, hz)]
    for escena in escenas_todas:
        texto = escena.get("voz", "").strip()
        if not texto:
            segundos = float(escena.get("silencio", 2.0))
            marcas[escena["id"]] = {
                "inicio": round(cursor, 4), "fin": round(cursor + segundos, 4),
                "palabras": [], "duracion": segundos,
            }
            partes.append(silencio(segundos, hz))
            cursor += segundos
            continue
        datos, _ = leer_wav(trabajo / f"{escena['id']}.wav")
        pausa = float(escena.get("pausa", guion.get("pausaEscena", 0.45)))
        marcas[escena["id"]]["inicio"] = round(cursor, 4)
        marcas[escena["id"]]["fin"] = round(cursor + len(datos) / hz + pausa, 4)
        partes.append(datos.astype("float32"))
        partes.append(silencio(pausa, hz))
        cursor += len(datos) / hz + pausa
    partes.append(silencio(cola, hz))

    import numpy as np
    pista = np.concatenate(partes)
    escribir_wav(salida_wav, pista, hz)
    print(f"Pista: {salida_wav} · {len(pista) / hz:.2f}s")

    guardar_json(marcas_path, {
        "voz": voz, "rate": rate, "pitch": pitch, "fps": fps,
        "duracion": round(len(pista) / hz, 4), "escenas": marcas,
    })

    tiempos = construir_tiempos(slug, marcas, len(pista) / hz, fps)
    guardar_json(dir_ep / "tiempos.json", tiempos)
    escribir_srt(tiempos["grupos"], dir_ep / "subtitulos.srt")
    print(f"Timeline: {tiempos['frames']} cuadros · {tiempos['frames'] / fps:.2f}s · "
          f"{len(tiempos['grupos'])} subtítulos")


if __name__ == "__main__":
    main()
