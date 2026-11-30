"""Subtítulos incrustados para revisión y SRT separado, con marcas de palabra reales."""
import re

from comun import RAIZ, escribir_srt

ESTILO = """[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Revision,Segoe UI,46,&H00EBFBFF,&H00EBFBFF,&H002C2917,&H002C2917,-1,0,0,0,100,100,0,0,1,3.6,0,2,290,290,71,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""


def agrupar(palabras):
    grupos = []
    actual = []
    for palabra in palabras:
        anterior = actual[-1] if actual else None
        texto = " ".join(p["t"] for p in actual)
        pausa = anterior and palabra["a"] - anterior["a"] - anterior["d"]
        punto = anterior and re.search(r"[.!?…]$", anterior["t"])
        corte = (anterior and (punto or pausa > .42 or len(actual) >= 9
                  or (len(texto) + len(palabra["t"]) > 49 and len(actual) >= 4)))
        # Evita que queden artículos, conjunciones y preposiciones al final
        # cuando una lectura continua admite una palabra más.
        if corte and not punto and pausa <= .42 and anterior["t"].lower() in {
                "con", "de", "en", "la", "las", "los", "un", "una", "y", "que", "el"} and len(actual) < 11:
            corte = False
        if corte:
            grupos.append(actual)
            actual = []
        actual.append(palabra)
    if actual:
        grupos.append(actual)

    salida = []
    for i, bloque in enumerate(grupos):
        inicio = bloque[0]["a"]
        natural = bloque[-1]["a"] + bloque[-1]["d"]
        fin = max(inicio + .7, natural + .09)
        if i + 1 < len(grupos):
            fin = min(fin, grupos[i + 1][0]["a"])
        salida.append({"a": inicio, "b": fin, "texto": " ".join(p["t"] for p in bloque)})
    return salida


def marca_ass(segundos):
    cs = round(segundos*100)
    h, cs = divmod(cs, 360000)
    m, cs = divmod(cs, 6000)
    s, cs = divmod(cs, 100)
    return f"{h}:{m:02d}:{s:02d}.{cs:02d}"


def escribir_revision(palabras, base):
    bloques = agrupar(palabras)
    eventos = []
    for g in bloques:
        texto = g["texto"].replace("{", "(").replace("}", ")").replace(chr(92), "/")
        eventos.append(f"Dialogue: 0,{marca_ass(g['a'])},{marca_ass(g['b'])},Revision,,0,0,0,,{texto}")
    base.with_suffix(".ass").write_text(ESTILO+"\n".join(eventos)+"\n", encoding="utf-8")
    escribir_srt(bloques, base.with_suffix(".srt"))
    return len(bloques)


def acto1():
    from preparar_g2 import narracion, tomas_eleven, unir_voz
    texto = narracion()
    _, palabras = unir_voz(tomas_eleven(texto), texto, eleven=True)
    salida = RAIZ / "out/g4-acto1/primer-acto-subtitulado"
    n = escribir_revision(palabras,salida)
    print(f"{n} subtítulos para {salida}")


if __name__ == "__main__":
    acto1()
