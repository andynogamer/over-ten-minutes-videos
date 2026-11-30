"""Utilidades compartidas por las herramientas de voz, tiempos y publicación."""
from __future__ import annotations

import json
import math
import re
import subprocess
import wave
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
FPS_POR_DEFECTO = 30


def ruta_episodio(slug: str) -> Path:
    return RAIZ / "src" / "episodios" / slug


def cargar_json(ruta: Path):
    return json.loads(Path(ruta).read_text(encoding="utf-8-sig"))


def guardar_json(ruta: Path, datos) -> None:
    ruta = Path(ruta)
    ruta.parent.mkdir(parents=True, exist_ok=True)
    ruta.write_text(json.dumps(datos, ensure_ascii=False, indent=2) + "\n", encoding="utf8")


def leer_wav(ruta: Path):
    import numpy as np

    with wave.open(str(ruta), "rb") as w:
        if w.getsampwidth() != 2:
            raise ValueError("El WAV debe ser PCM de 16 bits.")
        canales = w.getnchannels()
        hz = w.getframerate()
        datos = np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(np.float32) / 32768.0
    if canales > 1:
        datos = datos.reshape(-1, canales).mean(axis=1)
    return datos, hz


def escribir_wav(ruta: Path, datos, hz: int) -> None:
    import numpy as np

    ruta = Path(ruta)
    ruta.parent.mkdir(parents=True, exist_ok=True)
    pcm = np.clip(datos, -1.0, 1.0)
    with wave.open(str(ruta), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(hz)
        w.writeframes((pcm * 32767).astype("<i2").tobytes())


def escribir_wav_estereo(ruta: Path, datos, hz: int) -> None:
    import numpy as np

    ruta = Path(ruta)
    ruta.parent.mkdir(parents=True, exist_ok=True)
    pcm = np.clip(datos, -1.0, 1.0)
    if pcm.ndim != 2 or pcm.shape[1] != 2:
        raise ValueError("Se esperaba un arreglo estéreo (n, 2).")
    with wave.open(str(ruta), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(hz)
        w.writeframes((pcm * 32767).astype("<i2").tobytes())


def silencio(segundos: float, hz: int):
    import numpy as np

    return np.zeros(max(1, round(segundos * hz)), dtype=np.float32)


def convertir_a_wav(mp3: Path, wav: Path, hz: int = 48000) -> None:
    wav.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", str(mp3), "-ar", str(hz), "-ac", "1",
         "-c:a", "pcm_s16le", str(wav)],
        check=True,
    )


def duracion_wav(ruta: Path) -> float:
    with wave.open(str(ruta), "rb") as w:
        return w.getnframes() / w.getframerate()


def tokens(texto: str) -> list[str]:
    return re.findall(r"\S+", texto)


def agrupar_en_frases(palabras: list[dict], maximo: int = 84) -> list[list[dict]]:
    """Agrupa palabras en renglones de subtítulo sin cortar ideas a la mitad."""
    grupos: list[list[dict]] = []
    actual: list[dict] = []
    for palabra in palabras:
        prueba = " ".join([p["t"] for p in actual] + [palabra["t"]])
        if actual and (len(prueba) > maximo or re.search(r"[.!?…]$", actual[-1]["t"] or "")):
            grupos.append(actual)
            actual = []
        actual.append(palabra)
    if actual:
        grupos.append(actual)
    return grupos


def construir_tiempos(slug: str, palabras_por_escena: dict, duracion: float, fps: int | None = None) -> dict:
    """Convierte las marcas de voz en la línea de tiempo que consume Remotion."""
    guion = cargar_json(ruta_episodio(slug) / "guion.json")
    fps = fps or int(guion.get("fps", FPS_POR_DEFECTO))
    escenas_guion = guion["escenas"]
    escenas = []
    grupos = []

    for escena in escenas_guion:
        marcas = palabras_por_escena.get(escena["id"], {})
        inicio = float(marcas.get("inicio", 0.0))
        fin = float(marcas.get("fin", inicio))
        desde = round(inicio * fps)
        hasta = round(fin * fps)
        escenas.append({
            "id": escena["id"],
            "tipo": escena["tipo"],
            "desde": desde,
            "hasta": hasta,
            "capitulo": escena.get("capitulo", 0),
            "fuente": escena.get("fuente", ""),
            "props": escena.get("props", {}),
        })

        palabras = marcas.get("palabras", [])
        if not palabras:
            continue
        originales = tokens(escena.get("voz", ""))
        if len(originales) == len(palabras):
            for p, original in zip(palabras, originales):
                p["t"] = original
        for grupo in agrupar_en_frases(palabras):
            texto = " ".join(p["t"] for p in grupo).strip()
            if not texto:
                continue
            grupos.append({
                "texto": texto,
                "a": round(grupo[0]["a"] + inicio, 4),
                "b": round(grupo[-1]["a"] + grupo[-1].get("d", 0.18) + inicio + 0.04, 4),
                "palabras": [
                    {"a": round(p["a"] + inicio, 4), "t": p["t"]} for p in grupo
                ],
            })

    # Cierra los huecos entre escenas: cada una empieza donde termina la anterior.
    for i in range(1, len(escenas)):
        escenas[i]["desde"] = escenas[i - 1]["hasta"]
    frames = max(1, math.ceil(duracion * fps))
    escenas[-1]["hasta"] = frames

    capitulos = []
    for cap in guion.get("capitulos", []):
        escena = next((e for e in escenas if e["id"] == cap.get("desdeEscena")), None)
        if escena:
            capitulos.append({
                "numero": cap["numero"],
                "titulo": cap["titulo"],
                "desde": escena["desde"],
            })
    for i, cap in enumerate(capitulos):
        cap["hasta"] = capitulos[i + 1]["desde"] if i + 1 < len(capitulos) else frames

    return {
        "titulo": guion.get("titulo", ""),
        "slug": slug,
        "serie": guion.get("serie", ""),
        "temporada": guion.get("temporada", ""),
        "fps": fps,
        "ancho": int(guion.get("ancho", 1920)),
        "alto": int(guion.get("alto", 1080)),
        "frames": frames,
        "duracion": round(duracion, 3),
        "escenas": escenas,
        "grupos": grupos,
        "capitulos": capitulos,
    }


def escribir_srt(grupos: list[dict], ruta: Path) -> None:
    def marca(segundos: float) -> str:
        h = int(segundos // 3600)
        m = int((segundos % 3600) // 60)
        s = int(segundos % 60)
        ms = int(round((segundos - int(segundos)) * 1000))
        if ms == 1000:
            s += 1
            ms = 0
        return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"

    lineas = []
    for i, g in enumerate(grupos, 1):
        lineas.append(str(i))
        lineas.append(f"{marca(g['a'])} --> {marca(max(g['a'] + 0.4, g['b']))}")
        lineas.append(g["texto"])
        lineas.append("")
    Path(ruta).write_text("\n".join(lineas), encoding="utf8")
