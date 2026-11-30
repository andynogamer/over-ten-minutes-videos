"""Ensambla las revisiones aprobadas de La ciudad que se hunde."""
import subprocess

import numpy as np

from comun import RAIZ, cargar_json, escribir_srt, escribir_wav, guardar_json, leer_wav
from preparar_g2 import FPS, HZ, MUESTRAS_POR_CUADRO, narracion, normaliza, tomas_eleven, unir_voz
from preparar_voz_episodio import leer_bloques

SALIDA = RAIZ / "out/master"
ACTOS = ("primer-acto-subtitulado", "segundo-acto", "tercer-acto", "cuarto-acto", "quinto-acto")
TITULOS = ("La grieta", "La salida del valle", "Lo que cede", "Una ciudad que se tuerce", "Qué se puede cambiar")
CORTE_FINAL = 110 * FPS
FUNDIDO_DESDE = CORTE_FINAL - 42
FUNDIDO_CUADROS = 30
FPS_VIDEO = f"{FPS}/1"


def leer_srt(ruta):
    def segundos(marca):
        h, m, s = marca.replace(",", ".").split(":")
        return int(h)*3600 + int(m)*60 + float(s)

    for bloque in ruta.read_text(encoding="utf-8-sig").strip().split("\n\n"):
        _, intervalo, *lineas = bloque.splitlines()
        a, b = map(segundos, intervalo.split(" --> "))
        yield {"a": a, "b": b, "texto": "\n".join(lineas)}


def unir_metadata(directorios, tiempos, limites):
    textos = narracion()
    _, primeras = unir_voz(tomas_eleven(textos), textos, eleven=True)
    _, texto_acto2 = leer_bloques()[2]
    _, segundas = unir_voz(tomas_eleven(texto_acto2, capitulo=2), texto_acto2, eleven=True, intro_segundos=0)
    tiempos_totales = {"fps": FPS, "ancho": 1920, "alto": 1080, "frames": sum(limites),
                       "escenas": [], "capitulos": []}
    pistas, subtitulos, palabras = [], [], []
    desde = 0
    for i, (directorio, tiempo, limite) in enumerate(zip(directorios, tiempos, limites, strict=True)):
        toma = (primeras, segundas)[i] if i < 2 else cargar_json(directorio / "palabras.json")
        anterior = desde / FPS
        final = limite / FPS
        tiempos_totales["capitulos"].append({"desde": desde, "titulo": TITULOS[i]})
        for escena in tiempo["escenas"]:
            if escena["desde"] < limite:
                tiempos_totales["escenas"].append({**escena, "id": f"{i+1}-{escena['id']}",
                                                  "desde": desde + escena["desde"],
                                                  "hasta": desde + min(limite, escena["hasta"])})
        for bloque in leer_srt(directorio / f"{ACTOS[i]}.srt"):
            if bloque["a"] < final:
                subtitulos.append({**bloque, "a": anterior + bloque["a"], "b": anterior + min(final, bloque["b"])})
        palabras.extend({**p, "a": anterior+p["a"]} for p in toma if p["a"] < final)
        audio, hz = leer_wav(directorio / "narracion.wav")
        if hz != HZ:
            raise ValueError("La narración debe estar a 48 kHz.")
        n = limite * MUESTRAS_POR_CUADRO
        pistas.append(np.pad(audio[:n], (0, max(0, n-len(audio)))))
        desde += limite
    ancla = ["las", "montanas", "del", "valle", "de", "mexico"]
    claves = [normaliza(p["t"]) for p in primeras]
    comienzo = next(p["a"] for i, p in enumerate(primeras) if claves[i:i+len(ancla)] == ancla)
    tiempos_totales["capitulos"].insert(1, {"desde": round(comienzo * FPS), "titulo": "Ciudad entre canales"})
    guardar_json(SALIDA / "tiempos.json", tiempos_totales)
    guardar_json(SALIDA / "palabras.json", palabras)
    escribir_srt(subtitulos, SALIDA / "subtitulos.srt")
    escribir_wav(SALIDA / "narracion.wav", np.concatenate(pistas), HZ)
    marcas = []
    for cap in tiempos_totales["capitulos"]:
        minutos, segundos = divmod(cap["desde"] // FPS, 60)
        marcas.append(f"{minutos:02}:{segundos:02} {cap['titulo']}")
    (SALIDA / "capitulos.txt").write_text("\n".join(marcas)+"\n", encoding="utf-8")
    print("\n".join(marcas), flush=True)


def ensamblar(directorios, limites):
    cmd = ["ffmpeg", "-hide_banner", "-v", "error", "-y"]
    filtros, entradas = [], []
    for i, (d, limite) in enumerate(zip(directorios, limites, strict=True)):
        cmd += ["-threads", "3", "-i", str(d / f"{ACTOS[i]}.mp4")]
        video = f"[{i}:v]trim=end_frame={limite},setpts=PTS-STARTPTS,setsar=1"
        audio = f"[{i}:a]apad,atrim=end_sample={limite*MUESTRAS_POR_CUADRO},asetpts=N/SR/TB"
        if i == len(limites)-1:
            video += f",fade=t=out:s={FUNDIDO_DESDE}:n={FUNDIDO_CUADROS}"
            audio += f",afade=t=out:ss={FUNDIDO_DESDE*MUESTRAS_POR_CUADRO}:ns={FUNDIDO_CUADROS*MUESTRAS_POR_CUADRO}"
        filtros.extend((f"{video}[v{i}]", f"{audio}[a{i}]"))
        entradas.append(f"[v{i}][a{i}]")
    filtros.append("".join(entradas)+f"concat=n={len(limites)}:v=1:a=1[v][a]")
    master = SALIDA / "la-ciudad-que-se-hunde.mp4"
    parcial = master.with_suffix(".tmp.mp4")
    cmd += ["-filter_complex_threads", "3", "-filter_complex", ";".join(filtros), "-map", "[v]", "-map", "[a]",
            "-r", FPS_VIDEO, "-c:v", "libx264", "-threads", "6", "-preset", "veryfast", "-crf", "17",
            "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
            "-c:a", "aac", "-ar", str(HZ), "-b:a", "320k", "-movflags", "+faststart", str(parcial)]
    subprocess.run(cmd, check=True)
    parcial.replace(master)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(master), "-vn", "-c:a", "copy",
                    str(SALIDA / "mezcla.m4a")], check=True)


def main():
    SALIDA.mkdir(parents=True, exist_ok=True)
    directorios = [RAIZ / "out" / f"g4-acto{i}" for i in range(1, len(ACTOS)+1)]
    tiempos = [cargar_json(d / ("tiempos-sonido-v2.json" if i == 0 else "tiempos.json"))
               for i, d in enumerate(directorios)]
    limites = [t["frames"] for t in tiempos]
    if not tiempos[-1]["escenas"][-1]["desde"] < CORTE_FINAL <= limites[-1]:
        raise ValueError("El recorte debe quedar dentro de la pantalla final.")
    limites[-1] = CORTE_FINAL
    unir_metadata(directorios, tiempos, limites)
    ensamblar(directorios, limites)


if __name__ == "__main__":
    main()
