"""Monta el tercer acto con voz local de Alberto y foley por cuadro."""
import math

import numpy as np

from comun import RAIZ, guardar_json
from editar_foley_acto1 import Plano
from preparar_g2 import (
    FPS, MUESTRAS_POR_CUADRO, marcar_cortes, preparar_dialogo, tomas_eleven, unir_voz,
)
from preparar_voz_episodio import leer_bloques
from subtitulos_revision import escribir_revision

SALIDA = RAIZ / "out/g4-acto3"
MONTAJE = [
    ("Debajo de la calle", "calle"),
    ("Cuando hay un peso", "carga"),
    ("La presión del agua", "presion"),
    ("Ese reparto cambia", "pozo"),
    ("Al bajar la presión", "caida"),
    ("El agua se mueve", "fluye"),
    ("A medida que", "contacto"),
    ("Se aprietan", "compacta"),
    ("En la maqueta", "peso"),
    ("Y aun así", "marca"),
    ("Si la presión se estabiliza", "estabiliza"),
    ("la arcilla todavía", "retardo"),
    ("Durante ese tiempo", "desciende"),
    ("También hay un límite", "juntos"),
    ("Al subir de nuevo", "rebote"),
    ("La mayor parte", "perdida"),
    ("Una calle que", "obra"),
    ("Ahora la maqueta", "parejos"),
    ("Debajo de uno", "delgada"),
    ("Debajo del otro", "gruesa"),
    ("Si ambas", "proporcion"),
    ("La regla muestra", "regla"),
    ("pero el que está", "diferencia"),
    ("En la ciudad", "capas"),
    ("Con radar", "radar"),
    ("En mediciones", "mapa"),
    ("se registraron tasas", "tasa"),
    ("Para saber", "pavimento"),
    ("Si un lado", "grieta"),
    ("Una tubería", "tuberia"),
]


def editar_sonido(p):
    contacto, segundo = p.apoyos
    if p.id in {"calle", "pozo", "caida", "estabiliza", "fluye", "retardo", "tuberia"}:
        duracion = min(4.6, (p.hasta - p.desde) / FPS)
        toma = "bomba" if p.id in {"pozo", "caida", "estabiliza"} else "tuberia"
        p.colocar(toma, 0, .23, -23 if toma == "bomba" else -27, "agua o motor de la sección",
                  llegada=.07, offset=.19, duracion=duracion, entrada=.18, salida=.43, capa="entorno")
    if p.id in {"pozo", "estabiliza", "rebote"}:
        p.colocar("metal", contacto, .28, -20, "palanca o dial en su tope",
                  llegada=.12, duracion=.34)
    if p.id in {"presion", "caida", "fluye", "rebote", "retardo"}:
        for i, cuadro in enumerate((contacto, segundo)):
            p.colocar("gota", cuadro, -.25 + .47*i, -24, "agua que cruza los poros",
                      llegada=.10, salida=.18)
    if p.id in {"carga", "contacto", "compacta", "marca", "desciende", "juntos", "perdida",
                "proporcion", "diferencia", "grieta", "tuberia", "capas"}:
        p.colocar("arcilla-2", contacto, -.27, -19, "arcilla que se acomoda bajo carga",
                  llegada=.19, offset=.19, duracion=1.43, entrada=.06, salida=.26, capa="materia")
        p.colocar("grano", segundo, .30, -22, "granalla que se desplaza al ceder la capa",
                  llegada=.11, duracion=.66)
    if p.id in {"carga", "parejos", "diferencia", "grieta", "obra"}:
        p.colocar("piedra", contacto, -.16, -18, "asiento, losa o muestra contra su apoyo",
                  llegada=.13, duracion=.74)
    if p.id in {"peso", "delgada", "gruesa", "regla", "tasa", "pavimento"}:
        toma = "lapiz" if p.id in {"tasa", "pavimento"} else "regla"
        p.colocar(toma, contacto, -.19, -19, "marca sobre papel o regla al asentarse",
                  llegada=.14, duracion=.81)
    if p.id in {"mapa", "capas", "calle", "peso"}:
        p.colocar("papel", contacto, -.36, -21, "hoja o recorte en movimiento",
                  llegada=.30, duracion=.86)
    if p.id in {"obra", "grieta", "tuberia"}:
        p.colocar("crujido", segundo, -.20, -16, "pavimento o junta de tubería bajo tensión",
                  llegada=.20, duracion=.77)
    if p.id == "obra":
        for i, proporcion in enumerate((.19, .33, .52)):
            p.colocar("suela" if i % 2 else "suela-2", p.f(proporcion),
                      -.39 + .33*i, -20, "paso del trabajador sobre la banqueta")
    if p.id == "tuberia":
        p.colocar("metal", segundo, .24, -19, "junta metálica flexionada",
                  llegada=.09, duracion=.75)


def main():
    SALIDA.mkdir(parents=True, exist_ok=True)
    _, textos = leer_bloques()[3]
    pista, palabras = unir_voz(tomas_eleven(textos, capitulo=3), textos, eleven=True, intro_segundos=0)
    cuadros = math.ceil(len(pista) / MUESTRAS_POR_CUADRO)
    if cuadros > 240 * FPS:
        raise ValueError("El capítulo excede cuatro minutos.")
    cortes = marcar_cortes(palabras, [(frase, nombre, None) for frase, nombre in MONTAJE],
                          primer_cuadro=0) + [cuadros]
    escenas = []
    foley = []
    for i, (_, nombre) in enumerate(MONTAJE):
        desde, hasta = cortes[i:i+2]
        duracion = hasta - desde
        escena = {"id": nombre, "desde": desde, "hasta": hasta,
                  "contactos": [round(duracion * u) for u in (.38, .67)]}
        escenas.append(escena)
        editar_sonido(Plano(escena, FPS, foley, SALIDA))
        print(f"{nombre:13} {desde/FPS:6.2f}–{hasta/FPS:6.2f} s")
    guardar_json(SALIDA / "tiempos.json", {
        "fps": FPS, "ancho": 1920, "alto": 1080, "frames": cuadros, "escenas": escenas,
        "foley": sorted(foley, key=lambda evento: evento["cuadro"]),
        "mezcla_foley": {"contacto": .82, "materia": .72, "entorno": .49},
    })
    guardar_json(SALIDA / "palabras.json", palabras)
    preparar_dialogo(np.pad(pista, (0, cuadros * MUESTRAS_POR_CUADRO - len(pista))), SALIDA)
    escribir_revision(palabras, SALIDA / "tercer-acto")
    print(f"Acto 3: {cuadros/FPS:.2f} s · {len(foley)} efectos")


if __name__ == "__main__":
    main()
