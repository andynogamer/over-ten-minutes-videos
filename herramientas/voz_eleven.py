"""Voz definitiva con ElevenLabs, con compuerta de confirmación y caché.

Uso responsable:
  1. python herramientas/voz_eleven.py --episodio la-ciudad-que-se-hunde
     (sólo muestra el plan y los créditos estimados; no llama a la API)
  2. Cuando la persona lo apruebe, se genera una escena de muestra:
     python herramientas/voz_eleven.py --episodio ... --escena frio-01 --confirmar
  3. Si la muestra gusta, se generan capítulos completos, nunca todo de golpe:
     python herramientas/voz_eleven.py --episodio ... --capitulo 1 --confirmar

La clave se lee de ELEVENLABS_API_KEY, de .env o de elevenlabs.local.ini.
"""
from __future__ import annotations

import argparse
import base64
import configparser
import hashlib
import io
import json
import os
import re
import sqlite3
import sys
import wave
from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import quote
from urllib.request import Request, urlopen

from comun import (
    RAIZ, cargar_json, construir_tiempos, convertir_a_wav, duracion_wav,
    escribir_srt, escribir_wav, guardar_json, leer_wav, ruta_episodio, silencio,
)

API = "https://api.elevenlabs.io"
FORMATO = "wav_24000"
VOZ_POR_DEFECTO = "l1zE9xgNpUTaQCZzpNJa"
MODELO_POR_DEFECTO = "eleven_multilingual_v2"


def leer_env(ruta: Path) -> dict:
    datos = {}
    if not ruta.exists():
        return datos
    for linea in ruta.read_text(encoding="utf8", errors="replace").splitlines():
        linea = linea.strip()
        if not linea or linea.startswith("#") or "=" not in linea:
            continue
        k, v = linea.split("=", 1)
        datos[k.strip()] = v.strip().strip('"').strip("'")
    return datos


def cargar_ajustes() -> dict:
    ajustes = {"api_key": os.getenv("ELEVENLABS_API_KEY", "").strip()}
    env = leer_env(RAIZ / ".env")
    if not ajustes["api_key"]:
        ajustes["api_key"] = env.get("ELEVENLABS_API_KEY", "").strip()
    ini = RAIZ / "elevenlabs.local.ini"
    cfg = configparser.ConfigParser(interpolation=None)
    if ini.exists():
        cfg.read(ini, encoding="utf-8-sig")
        if not ajustes["api_key"]:
            ajustes["api_key"] = cfg.get("cuenta", "api_key", fallback="").strip()
        ajustes["voz_id"] = cfg.get("ajustes", "voz_id", fallback="").strip()
        ajustes["modelo"] = cfg.get("ajustes", "modelo", fallback="").strip()
        ajustes["estabilidad"] = cfg.get("ajustes", "estabilidad", fallback="").strip()
    ajustes["env"] = env
    ajustes["ini"] = ini
    return ajustes


def consultar(ruta: str, clave: str, datos=None):
    cuerpo = json.dumps(datos).encode() if datos is not None else None
    solicitud = Request(API + ruta, data=cuerpo, headers={
        "xi-api-key": clave, "Content-Type": "application/json",
    })
    try:
        with urlopen(solicitud, timeout=120) as respuesta:
            return json.load(respuesta)
    except HTTPError as error:
        detalle = error.read().decode(errors="replace")
        raise ValueError(f"ElevenLabs respondió HTTP {error.code}: {detalle[:500]}") from error


def palabras_desde_alineacion(texto: str, alineacion: dict) -> list[dict]:
    if not alineacion:
        raise ValueError("La respuesta no trae alineación de caracteres; no se pueden calcular subtítulos.")
    letras = "".join(alineacion["characters"])
    inicios = alineacion["character_start_times_seconds"]
    fines = alineacion["character_end_times_seconds"]
    if not (len(letras) == len(inicios) == len(fines)):
        raise ValueError("La alineación de ElevenLabs está incompleta.")
    pos = letras.find(texto)
    if pos < 0:
        # Algunos modelos añaden un espacio o un prefijo de dirección.
        limpio = texto.strip()
        pos = letras.find(limpio)
        if pos < 0:
            raise ValueError("El texto alineado no coincide con la escena. Revisa signos y espacios.")
        texto = limpio
    marcas = []
    for m in re.finditer(r"\S+", texto):
        i, j = m.span()
        k = pos + i
        while k < pos + j and not texto[k - pos].isalnum():
            k += 1
        marcas.append({
            "a": round(inicios[k], 4),
            "d": round(max(0.06, fines[pos + j - 1] - inicios[k]), 4),
            "t": m.group(0),
        })
    return marcas


def firma(texto: str, voz: str, modelo: str, ajustes_voz: dict, idioma: str) -> str:
    material = json.dumps([texto, voz, modelo, ajustes_voz, idioma], sort_keys=True, ensure_ascii=False)
    return hashlib.sha256(material.encode("utf8")).hexdigest()


def escenas_objetivo(guion: dict, args) -> list[dict]:
    escenas = guion["escenas"]
    if args.escena:
        elegidas = set(args.escena)
        desconocidas = elegidas.difference(e["id"] for e in escenas)
        if desconocidas:
            raise ValueError("Escenas desconocidas: " + ", ".join(sorted(desconocidas)))
        escenas = [e for e in escenas if e["id"] in elegidas]
    if args.capitulo is not None:
        escenas = [e for e in escenas if int(e.get("capitulo", 0)) == args.capitulo]
    return [e for e in escenas if e.get("voz", "").strip()]


def plan(guion: dict, escenas: list[dict], ajustes: dict) -> tuple[int, int]:
    total = 0
    print(f"{'ESCENA':30} {'CAP':>3} {'CARACTERES':>11}")
    for e in escenas:
        n = len(e["voz"].strip())
        total += n
        print(f"{e['id']:30} {int(e.get('capitulo', 0)):3} {n:11,}")
    print(f"{'TOTAL':30} {'':>3} {total:11,}")
    print(f"\nCréditos estimados: ~{total:,} (1 carácter = 1 crédito en el modelo {ajustes.get('modelo') or MODELO_POR_DEFECTO}).")
    print("El costo real depende de tu plan. Revisa la sección de facturación de ElevenLabs.")
    return total, len(escenas)


def estado(guion: dict, dir_ep: Path) -> None:
    ruta = dir_ep / "palabras.json"
    if not ruta.exists():
        print("Todavía no hay palabras.json. No se ha generado voz para este episodio.")
        return
    datos = cargar_json(ruta).get("escenas", {})
    print(f"{'ESCENA':30} {'ESTADO':12} {'PALABRAS':>9}")
    for e in guion["escenas"]:
        if not e.get("voz", "").strip():
            print(f"{e['id']:30} {'sin voz':12} {0:9}")
            continue
        marcas = datos.get(e["id"], {}).get("palabras", [])
        print(f"{e['id']:30} {'generada' if marcas else 'pendiente':12} {len(marcas):9}")


def generar_una(escena: dict, voz: str, modelo: str, ajustes_voz: dict, idioma: str,
                clave: str, cache: sqlite3.Connection, dir_voz: Path) -> tuple[int, bool]:
    texto = escena["voz"].strip()
    datos = {"text": texto, "model_id": modelo}
    if idioma:
        datos["language_code"] = idioma
    if ajustes_voz:
        datos["voice_settings"] = ajustes_voz
    sig = firma(texto, voz, modelo, ajustes_voz, idioma)

    fila = cache.execute("SELECT wav, marcas FROM tomas WHERE firma=?", (sig,)).fetchone()
    if fila:
        audio, marcas = fila[0], json.loads(fila[1])
        reutilizada = True
    else:
        ruta = f"/v1/text-to-speech/{quote(voz, safe='')}/with-timestamps?output_format={FORMATO}"
        respuesta = consultar(ruta, clave, datos)
        audio = base64.b64decode(respuesta["audio_base64"], validate=True)
        marcas = palabras_desde_alineacion(texto, respuesta.get("alignment"))
        with cache:
            cache.execute("INSERT OR REPLACE INTO tomas VALUES (?, ?, ?)",
                          (sig, audio, json.dumps(marcas, ensure_ascii=False)))
        reutilizada = False

    with wave.open(io.BytesIO(audio)) as wav:
        if (wav.getnchannels(), wav.getsampwidth(), wav.getframerate()) != (1, 2, 24000):
            raise ValueError("Se esperaba un WAV mono de 24 kHz y 16 bits.")
        if not wav.getnframes():
            raise ValueError("La toma llegó vacía.")
    destino = dir_voz / f"{escena['id']}.wav"
    destino.parent.mkdir(parents=True, exist_ok=True)
    base = dir_voz / f"{escena['id']}-24k.wav"
    base.write_bytes(audio)
    convertir_a_wav(base, destino, 48000)
    base.unlink(missing_ok=True)
    return len(marcas), reutilizada


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--episodio", required=True)
    parser.add_argument("--guion", type=Path, help="guion de voz alternativo, con lotes y marcas en out/")
    parser.add_argument("--escena", action="append", help="genera sólo esta escena (se puede repetir)")
    parser.add_argument("--capitulo", type=int, help="genera sólo las escenas de este capítulo")
    parser.add_argument("--confirmar", action="store_true",
                        help="obligatorio para llamar a la API; sin esto sólo se muestra el plan")
    parser.add_argument("--estado", action="store_true", help="muestra qué escenas ya tienen voz")
    parser.add_argument("--cuenta", action="store_true", help="consulta plan y créditos disponibles")
    args = parser.parse_args()

    slug = args.episodio
    dir_ep = ruta_episodio(slug)
    guion = cargar_json(args.guion or dir_ep / "guion.json")
    ajustes = cargar_ajustes()
    config = guion.get("voz", {})
    voz = config.get("idVoz") or config.get("id") or ajustes.get("voz_id") or VOZ_POR_DEFECTO
    modelo = config.get("modelo") or ajustes.get("modelo") or MODELO_POR_DEFECTO
    estabilidad = float(config.get("estabilidad", ajustes.get("estabilidad") or 0.5))
    idioma = config.get("idioma", "es")
    ajustes_voz = {
        "stability": estabilidad, "similarity_boost": 0.75,
        "style": float(config.get("estilo", 0.0)), "use_speaker_boost": True,
    }
    trabajo = RAIZ / "out" / "elevenlabs" / slug
    lote = trabajo / args.guion.stem if args.guion else None

    if args.estado:
        estado(guion, lote or dir_ep)
        return

    if args.cuenta:
        if not ajustes["api_key"]:
            print("Falta la clave de ElevenLabs.", file=sys.stderr)
            print(f"Colócala en {RAIZ / 'elevenlabs.local.ini'} o en {RAIZ / '.env'}.", file=sys.stderr)
            sys.exit(2)
        datos = consultar("/v1/user/subscription", ajustes["api_key"])
        usados = datos.get("character_count", 0)
        limite = datos.get("character_limit", 0)
        print(f"Plan: {datos.get('tier', '?')} · usados {usados:,} / {limite:,} · "
              f"disponibles {max(0, limite - usados):,}")
        return

    escenas = escenas_objetivo(guion, args)
    if not escenas:
        print("No hay escenas con voz para los filtros indicados.")
        return
    total, n = plan(guion, escenas, {"modelo": modelo})
    print(f"\nVoz: {voz} · modelo: {modelo} · estabilidad: {estabilidad} · estilo: {ajustes_voz['style']} · idioma: {idioma}")
    print(f"Escenas a generar: {n}")

    if not args.confirmar:
        print("\nNo se llamó a la API. Para generar, repite el comando con --confirmar.")
        print("Recomendación: primero una escena de muestra (--escena <id> --confirmar), "
              "escúchala y sólo después genera un capítulo completo.")
        return

    if not ajustes["api_key"]:
        print("\nFalta la clave de ElevenLabs.", file=sys.stderr)
        print(f"Colócala en {RAIZ / 'elevenlabs.local.ini'} (sección [cuenta], api_key) "
              f"o en {RAIZ / '.env'} como ELEVENLABS_API_KEY.", file=sys.stderr)
        print("El archivo de ejemplo es elevenlabs.example.ini.", file=sys.stderr)
        sys.exit(2)

    if not (args.escena or args.capitulo is not None):
        print("\nPor seguridad, --confirmar exige limitar la generación con --escena o --capitulo.",
              file=sys.stderr)
        print("No se genera el episodio completo de una sola vez.", file=sys.stderr)
        sys.exit(2)

    dir_voz = lote / "voz" if lote else RAIZ / "public" / "episodios" / slug / "voz"
    cache_path = trabajo / "cache.sqlite"
    cache_path.parent.mkdir(parents=True, exist_ok=True)
    with sqlite3.connect(cache_path) as cache:
        cache.execute("CREATE TABLE IF NOT EXISTS tomas (firma TEXT PRIMARY KEY, wav BLOB, marcas TEXT)")
        for e in escenas:
            print(f"Generando {e['id']} ({len(e['voz'])} caracteres)…", flush=True)
            n_palabras, reutilizada = generar_una(
                e, voz, modelo, ajustes_voz, idioma, ajustes["api_key"], cache, dir_voz,
            )
            print(f"  {'reutilizada de caché' if reutilizada else 'generada'} · {n_palabras} palabras")

    # Conserva las marcas de todas las escenas ya generadas.
    marcas_path = (lote or dir_ep) / "palabras.json"
    marcas = cargar_json(marcas_path) if marcas_path.exists() else {"escenas": {}}
    marcas.setdefault("escenas", {})
    for e in escenas:
        wav = dir_voz / f"{e['id']}.wav"
        datos, hz = leer_wav(wav)
        # Recalcula las marcas desde la caché para no depender del WAV.
        with sqlite3.connect(cache_path) as cache:
            fila = cache.execute(
                "SELECT marcas FROM tomas WHERE firma=?",
                (firma(e["voz"].strip(), voz, modelo, ajustes_voz, idioma),),
            ).fetchone()
        palabras = json.loads(fila[0]) if fila else []
        marcas["escenas"][e["id"]] = {"palabras": palabras, "duracion": round(len(datos) / hz, 4)}
    marcas.update({"voz": voz, "modelo": modelo, "estabilidad": estabilidad, "idioma": idioma})
    guardar_json(marcas_path, marcas)
    if lote:
        print(f"Voz y marcas para montar el lote: {lote}")
        return

    faltan = [e["id"] for e in guion["escenas"] if e.get("voz", "").strip()
              and not marcas["escenas"].get(e["id"], {}).get("palabras")]
    if faltan:
        print(f"\nFaltan {len(faltan)} escenas por generar: {', '.join(faltan)}")
        print("Todavía no se arma la pista continua. Genera el resto por capítulos.")
        return

    # Todas las escenas tienen voz: arma la pista y la línea de tiempo.
    hz = 48000
    cursor = float(guion.get("pausaInicial", 0.6))
    partes = [silencio(cursor, hz)]
    for e in guion["escenas"]:
        texto = e.get("voz", "").strip()
        if not texto:
            segundos = float(e.get("silencio", 2.0))
            marcas["escenas"][e["id"]] = {"inicio": round(cursor, 4),
                                          "fin": round(cursor + segundos, 4), "palabras": []}
            partes.append(silencio(segundos, hz))
            cursor += segundos
            continue
        datos, _ = leer_wav(dir_voz / f"{e['id']}.wav")
        pausa = float(e.get("pausa", guion.get("pausaEscena", 0.45)))
        marcas["escenas"][e["id"]].update({
            "inicio": round(cursor, 4),
            "fin": round(cursor + len(datos) / hz + pausa, 4),
        })
        partes.append(datos.astype("float32"))
        partes.append(silencio(pausa, hz))
        cursor += len(datos) / hz + pausa
    cola = float(guion.get("cola", 0.7))
    partes.append(silencio(cola, hz))
    import numpy as np
    pista = np.concatenate(partes)
    salida = RAIZ / "public" / "episodios" / slug / "narracion.wav"
    escribir_wav(salida, pista, hz)
    duracion = len(pista) / hz
    marcas["duracion"] = round(duracion, 4)
    guardar_json(marcas_path, marcas)
    tiempos = construir_tiempos(slug, marcas["escenas"], duracion, int(guion.get("fps", 30)))
    guardar_json(dir_ep / "tiempos.json", tiempos)
    escribir_srt(tiempos["grupos"], dir_ep / "subtitulos.srt")
    print(f"\nPista completa: {duracion:.2f}s · {tiempos['frames']} cuadros · "
          f"{len(tiempos['grupos'])} subtítulos")


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, KeyError, wave.Error) as error:
        sys.exit(str(error))
