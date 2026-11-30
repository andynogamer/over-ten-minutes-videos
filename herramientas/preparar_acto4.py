"""Sincroniza el cuarto acto con las tomas locales de Alberto."""
import math

import numpy as np

from comun import RAIZ, guardar_json
from editar_foley_acto1 import Plano
from preparar_g2 import FPS, MUESTRAS_POR_CUADRO, marcar_cortes, preparar_dialogo, tomas_eleven, unir_voz
from preparar_voz_episodio import leer_bloques
from subtitulos_revision import escribir_revision

SALIDA = RAIZ / "out/g4-acto4"
MONTAJE = [
    ("En la Catedral", "entrada"),
    ("Retiraron pequeñas cantidades", "excavacion"),
    ("para provocar descensos", "asiento"),
    ("Si un lado de un arco", "arco"),
    ("dejando que baje", "corrige"),
    ("El reto", "estructura"),
    ("El trabajo se mide", "nivel"),
    ("Una marca dice", "marca"),
    ("Las otras dicen", "respuesta"),
    ("Así se puede corregir", "referencias"),
    ("En un viaducto", "viaducto"),
    ("Basta con que uno", "apoyos"),
    ("Una cifra promedio", "promedio"),
    ("Por eso hay estudios", "vecinos"),
    ("Con esas diferencias", "localiza"),
    ("Con las mediciones en tierra", "campo"),
    ("Un colector por gravedad", "gravedad"),
    ("Si un tramo intermedio", "depresion"),
    ("Parte del agua", "acumula"),
    ("y para salir", "umbral"),
    ("Si el desnivel crece", "bombeo"),
    ("Para saber dónde intervenir", "perfil"),
    ("En una casa", "puerta"),
    ("Para saber si el movimiento sigue", "lapiz"),
    ("en fechas distintas", "fechas"),
    ("La ciudad tiene que", "inspeccion"),
    ("Puede reparar un tramo", "repara"),
    ("Y mientras vigila", "abasto"),
]


def editar_sonido(p):
    k, s, t = p.apoyos
    if p.id in {"entrada", "gravedad", "depresion", "acumula", "umbral", "bombeo", "perfil", "abasto"}:
        cerca = p.id in {"acumula", "umbral", "bombeo"}
        p.colocar("tuberia", 0, -.27, -19 if cerca else -25, "agua dentro del colector o del pozo",
                  llegada=.18, duracion=min(p.largo/FPS, 7.8), offset=.64, entrada=.14,
                  salida=.31, capa="materia")
    if p.id in {"acumula", "umbral"}:
        for i, cuadro in enumerate((k, s, t)):
            p.colocar("gota", cuadro, -.34+.31*i, -22, "gota y onda en el agua retenida", llegada=.09)
    if p.id in {"excavacion", "asiento"}:
        for i, cuadro in enumerate((k, s, t)):
            p.colocar("grano", cuadro, -.20+.19*i, -19, "tierra retirada en una pasada",
                      llegada=.12, duracion=.62)
        p.colocar("metal", k, .3, -22, "herramienta pasa por la boca del conducto", duracion=.32)
    if p.id in {"asiento", "corrige", "estructura", "depresion", "apoyos", "respuesta", "repara"}:
        p.colocar("arcilla-2", k, .27, -20, "asiento gradual del terreno",
                  llegada=-.18, entrada=.07, duracion=1.29, capa="materia")
    if p.id in {"arco", "corrige", "apoyos", "depresion", "repara", "puerta"}:
        p.colocar("crujido", s, -.28, -17, "roce o esfuerzo del material", llegada=.17, duracion=.74)
    if p.id == "viaducto":
        p.colocar("metro-acto4", p.f(.08), -.36, -16, "el tren atraviesa el viaducto",
                  llegada=.36, duracion=6.4, entrada=.57, salida=.68, capa="materia")
    if p.id in {"nivel", "marca", "referencias", "viaducto", "localiza", "campo", "perfil", "inspeccion"}:
        p.colocar("regla", k, -.26, -18, "apoyo de la regla de nivel", llegada=.12, duracion=.67)
        p.colocar("metal", t, .28, -24, "tope del instrumento", duracion=.31)
    if p.id in {"marca", "referencias", "promedio", "vecinos", "localiza", "perfil", "lapiz", "fechas", "abasto"}:
        p.colocar("lapiz", s, -.23, -19, "grafito en papel o en la madera", llegada=.21, duracion=.89)
    if p.id in {"promedio", "vecinos", "fechas", "abasto"}:
        p.colocar("papel", k, -.38, -20, "hoja del registro al desplazarse", llegada=.26, duracion=.91)
    if p.id in {"campo", "inspeccion", "repara"}:
        for i, cuadro in enumerate((p.f(.14), p.f(.26), p.f(.37))):
            p.colocar("suela-2" if i % 2 else "suela", cuadro, -.44+.37*i, -20, "paso del equipo")
    if p.id in {"nivel", "repara"}:
        p.colocar("piedra", s, .21, -18, "apoyo en losa o contra la banqueta", llegada=-.13, duracion=.71)
    if p.id in {"bombeo", "abasto"}:
        p.colocar("bomba", k, .25, -22, "arranque de bomba", llegada=.09, duracion=3.9,
                  entrada=.15, salida=.46, capa="entorno")
    if p.id == "puerta":
        p.colocar("metal", k, .23, -23, "pestillo de la puerta", duracion=.32)
        p.colocar("puerta-acto4", s-p.s(.13), .22, -18, "madera que roza contra el marco",
                  llegada=.08, offset=.13, duracion=.62)
        p.colocar("puerta-acto4", t+p.s(.43), .19, -17, "cierre después del rebote",
                  llegada=.05, offset=.82, duracion=.45)


def main():
    SALIDA.mkdir(parents=True, exist_ok=True)
    _, textos = leer_bloques()[4]
    pista, palabras = unir_voz(tomas_eleven(textos, capitulo=4), textos, eleven=True, intro_segundos=0)
    cuadros = math.ceil(len(pista) / MUESTRAS_POR_CUADRO)
    if cuadros > 240 * FPS:
        raise ValueError("El capítulo excede cuatro minutos.")
    cortes = marcar_cortes(palabras, [(frase, nombre, None) for frase, nombre in MONTAJE], 0) + [cuadros]
    escenas, foley = [], []
    for i, (_, nombre) in enumerate(MONTAJE):
        desde, hasta = cortes[i:i+2]
        escena = {"id": nombre, "desde": desde, "hasta": hasta,
                  "contactos": [round((hasta-desde)*u) for u in (.31, .53, .76)]}
        escenas.append(escena)
        editar_sonido(Plano(escena, FPS, foley, SALIDA))
        print(f"{nombre:13} {desde/FPS:6.2f}–{hasta/FPS:6.2f} s")
    guardar_json(SALIDA / "tiempos.json", {
        "fps": FPS, "ancho": 1920, "alto": 1080, "frames": cuadros, "escenas": escenas,
        "foley": sorted(foley, key=lambda e: e["cuadro"]),
        "mezcla_foley": {"contacto": .82, "materia": .72, "entorno": .49},
    })
    guardar_json(SALIDA / "palabras.json", palabras)
    preparar_dialogo(np.pad(pista, (0, cuadros*MUESTRAS_POR_CUADRO-len(pista))), SALIDA)
    escribir_revision(palabras, SALIDA / "cuarto-acto")
    print(f"Acto 4: {cuadros/FPS:.2f} s · {len(foley)} eventos de foley")


if __name__ == "__main__":
    main()
