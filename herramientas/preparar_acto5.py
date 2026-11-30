"""Monta el acto de cierre a partir de las tomas locales de Alberto."""
import math

import numpy as np

from comun import RAIZ, guardar_json
from editar_foley_acto1 import Plano
from preparar_g2 import FPS, MUESTRAS_POR_CUADRO, marcar_cortes, preparar_dialogo, tomas_eleven, unir_voz
from preparar_voz_episodio import leer_bloques
from subtitulos_revision import escribir_revision

SALIDA = RAIZ / "out/g4-acto5"
PANTALLA_FINAL = 20 * FPS
REVELADO_LAGO = 3 * FPS
MONTAJE = [
    ("En el balance de Conagua", "balance"),
    ("unos quinientos trece", "recarga"),
    ("El volumen anual", "extraccion"),
    ("ronda los novecientos", "volumen"),
    ("En ese balance", "comparacion"),
    ("Una cuadrilla", "cuadrilla"),
    ("y aprovechar agua", "fuga"),
    ("Ese ahorro ayuda", "valvula"),
    ("Para saber si ocurrió", "medicion"),
    ("y cuánta dejó", "bombeo"),
    ("Y donde el terreno", "revision"),
    ("En algunas zonas", "houston"),
    ("donde bajó el bombeo", "pozos"),
    ("y parte del abasto", "superficial"),
    ("En la Ciudad de México", "opciones"),
    ("La altura que ya perdió", "altura"),
    ("o se calcula", "pendiente"),
    ("Frente a la Catedral", "plaza"),
    ("la mujer cruza", "paso"),
    ("Debajo de ese escalón", "arcilla"),
    ("El pozo que surte", "casa"),
    ("y el drenaje", "drenaje"),
    ("En esta ciudad", "enlace"),
    ("la pendiente que necesita", "salida"),
]


def editar_sonido(p):
    k, s, t = p.apoyos
    if p.id in {"balance", "recarga", "extraccion", "volumen", "comparacion", "houston", "superficial", "opciones", "lago"}:
        p.colocar("papel", k, -.28, -20, "recipiente o silueta de papel sobre su apoyo",
                  llegada=.19, duracion=.72)
    if p.id in {"recarga", "volumen", "fuga", "valvula", "medicion", "superficial", "casa", "drenaje", "enlace", "salida"}:
        p.colocar("tuberia", 0, -.24, -22, "agua que entra a la maqueta o pasa por la conducción",
                  llegada=.18, duracion=min(p.largo/FPS, 9.3), offset=.32, entrada=.16, salida=.4, capa="materia")
    if p.id in {"recarga", "volumen", "fuga", "superficial", "drenaje", "salida"}:
        p.colocar("gota", s, -.28, -21, "gota en la superficie", llegada=.11)
        p.colocar("gota", t, .24, -25, "onda junto al borde", llegada=.04)
    if p.id in {"cuadrilla", "revision", "plaza", "paso"}:
        apoyos = (k, s, t) if p.id != "paso" else (s,)
        for i, cuadro in enumerate(apoyos):
            p.colocar("suela" if i % 2 else "suela-2", cuadro, -.30+i*.25,
                      -14 if p.id == "paso" else -20, "suela apoyada sobre la losa", llegada=.14)
    if p.id in {"fuga", "valvula", "medicion", "bombeo", "revision", "pozos", "opciones"}:
        p.colocar("metal", k, .29, -20, "abrazadera, maneral o medidor al hacer contacto",
                  llegada=.12, duracion=.52)
    if p.id in {"bombeo", "pozos", "casa", "enlace"}:
        p.colocar("bomba", 0, .29, -23, "motor del pozo", llegada=.07, duracion=4.4,
                  entrada=.17, salida=.57, capa="entorno")
    if p.id in {"revision", "altura", "pendiente", "cuadrilla"}:
        p.colocar("regla", k, -.33, -18, "regla o herramienta apoyada", llegada=.17, duracion=.81)
    if p.id in {"paso", "arcilla", "altura", "enlace"}:
        p.colocar("grano", s+p.s(.10), .26, -21, "granos en la junta o en la arcilla",
                  llegada=.15, duracion=.74)
    if p.id in {"arcilla", "altura", "enlace"}:
        p.colocar("arcilla-2", k, -.20, -20, "suelo húmedo que cede", llegada=.21,
                  duracion=1.35, entrada=.07, salida=.32, capa="materia")
    if p.id in {"plaza", "paso"}:
        p.colocar("paloma", 0, .40, -25, "aves en la plaza", llegada=.34, duracion=3,
                  entrada=.23, salida=.47, capa="entorno")
    if p.id in {"lago", "final"}:
        inicios = (0,) if p.id == "lago" else (0, 7, 14)
        for i, segundo in enumerate(inicios):
            p.colocar("lago", p.s(segundo), (-1)**i*.24, -24 if p.id == "lago" else -26-i,
                      "oleaje de la recreación del lago", llegada=(-1)**(i+1)*.21,
                      duracion=min(9.8, p.largo/FPS-segundo), offset=.8+i,
                      entrada=.45 if i == 0 else 1.65, salida=1.65 if p.id == "final" else .49,
                      capa="materia")
        if p.id == "lago":
            p.colocar("juncos", s, .36, -26, "junco junto a la orilla", llegada=.08, duracion=.98)


def main():
    SALIDA.mkdir(parents=True, exist_ok=True)
    _, textos = leer_bloques()[5]
    pista, palabras = unir_voz(tomas_eleven(textos, capitulo=5), textos, eleven=True, intro_segundos=0)
    fin_voz = math.ceil(len(pista) / MUESTRAS_POR_CUADRO)
    fin_lago = fin_voz + REVELADO_LAGO
    fin = fin_lago + PANTALLA_FINAL
    if fin > 240 * FPS:
        raise ValueError("El capítulo excede cuatro minutos.")
    ids = [nombre for _, nombre in MONTAJE] + ["lago", "final"]
    cortes = marcar_cortes(palabras, [(frase, nombre, None) for frase, nombre in MONTAJE], 0)
    cortes.extend([fin_voz, fin_lago, fin])
    escenas, foley = [], []
    for (a, b), nombre in zip(zip(cortes, cortes[1:]), ids, strict=True):
        escena = {"id": nombre, "desde": a, "hasta": b,
                  "contactos": [round((b-a)*u) for u in (.29, .53, .78)]}
        escenas.append(escena)
        editar_sonido(Plano(escena, FPS, foley, SALIDA))
        print(f"{nombre:13} {a/FPS:6.2f}–{b/FPS:6.2f} s")
    guardar_json(SALIDA / "tiempos.json", {
        "fps": FPS, "ancho": 1920, "alto": 1080, "frames": fin, "escenas": escenas,
        "foley": sorted(foley, key=lambda e: e["cuadro"]),
        "mezcla_foley": {"contacto": .82, "materia": .72, "entorno": .49},
    })
    guardar_json(SALIDA / "palabras.json", palabras)
    preparar_dialogo(np.pad(pista, (0, fin*MUESTRAS_POR_CUADRO-len(pista))), SALIDA)
    escribir_revision(palabras, SALIDA / "quinto-acto")
    print(f"Acto 5: {fin/FPS:.2f} s · {len(foley)} efectos")


if __name__ == "__main__":
    main()
