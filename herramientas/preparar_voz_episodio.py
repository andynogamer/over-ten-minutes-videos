"""Construye el guion de voz de ElevenLabs desde el texto aprobado."""
import re

from comun import RAIZ, guardar_json

SLUG = "la-ciudad-que-se-hunde"
GUIÓN = RAIZ / "src/episodios" / SLUG / "GUION.md"
TRABAJO = RAIZ / "out/elevenlabs" / SLUG
GUION_VOZ = TRABAJO / "guion-v3.json"
TOMAS = TRABAJO / GUION_VOZ.stem


def leer_bloques():
    guion = GUIÓN.read_text(encoding="utf-8")
    if "Guion v3" not in guion:
        raise ValueError("La voz corresponde a la versión v3 aprobada.")
    partes = re.split(r"^## \d+:\d+[^\n]* · (.+)$", guion.split("## Revisión G1", 1)[0], flags=re.M)
    return [(titulo, [l.strip() for l in bloque.splitlines()
                      if l.strip() and not l.startswith(("#", "*"))])
            for titulo, bloque in zip(partes[1::2], partes[2::2])]


def main():
    bloques = leer_bloques()
    if len(bloques) != 6:
        raise ValueError("Se esperaban los seis tramos del guion aprobado.")
    escenas = []
    for tramo, (_, parrafos) in enumerate(bloques, start=1):
        acto = max(1, tramo - 1)
        for i, texto in enumerate(parrafos, start=1):
            escenas.append({"id": f"v3-t{tramo:02}-p{i:02}", "capitulo": acto, "voz": texto})
    guardar_json(GUION_VOZ, {
        "slug": SLUG, "titulo": "La ciudad que se hunde", "fps": 30,
        "voz": {"idVoz": "l1zE9xgNpUTaQCZzpNJa", "modelo": "eleven_multilingual_v2",
                "idioma": "es", "estabilidad": 0.43, "estilo": 0.12},
        "escenas": escenas,
    })
    print(f"Guion de voz v3: {GUION_VOZ}")


if __name__ == "__main__":
    main()
