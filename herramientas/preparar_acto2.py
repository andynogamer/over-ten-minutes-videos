"""Prepara la animática del segundo acto con voz provisional y foley por cuadro."""
import argparse
import asyncio
import math

import numpy as np

from comun import RAIZ, guardar_json, escribir_wav
from editar_foley_acto1 import Plano
from preparar_g2 import (
    FPS, HZ, MUESTRAS_POR_CUADRO, marcar_cortes, preparar_dialogo, tomas, tomas_eleven, unir_voz,
)
from preparar_voz_episodio import leer_bloques
from subtitulos_revision import escribir_revision

SALIDA = RAIZ / "out/acto2"
# La calidad de la voz de revisión no altera el texto ni las marcas del plano.
MONTAJE = [
    ("El agua de lluvia", "montanas", "lluvia"),
    ("y se junta en el fondo", "cuenca", "tuberia"),
    ("Para llevarla fuera", "abreplano", "papel"),
    ("En 1607 comenzaron", "huehuetoca", "lapiz"),
    ("El proyecto que dirigió", "desvia", "lapiz"),
    ("Para darle salida", "tajo", "pala"),
    ("En un plano", "raya", "lapiz"),
    ("Para abrirlo hubo", "corte", "pala"),
    ("A las comunidades", "cuadrilla", "suela"),
    ("En la recreación", "llena", "grano"),
    ("Todavía le falta", "subida", "suela-2"),
    ("A su lado", "cruce", "suela"),
    ("La ciudad seguía", "nubes", "lluvia"),
    ("En 1629", "crecida", "lluvia"),
    ("Una canoa podía", "canoa", "remo"),
    ("El umbral", "umbral", "gota"),
    ("En los siglos", "planos", "papel"),
    ("En 1900", "canal1900", "tuberia"),
    ("El canal se conectaba", "tunel", "tuberia"),
    ("La entrada estaba", "pendiente", "regla"),
    ("Con esa pendiente", "gravedad", "tuberia"),
    ("Mientras se abrían", "dosobras", "bomba"),
    ("Un canal le da", "canal", "tuberia"),
    ("Un pozo baja", "pozo", "bomba"),
    ("Y si cambia", "suelo", "arcilla"),
]
PAN = {"lluvia": -.38, "tuberia": -.18, "bomba": .42, "lapiz": -.28, "pala": .40,
       "papel": -.50, "suela": -.27, "suela-2": -.17, "grano": .35, "remo": .48,
       "gota": .37, "regla": -.15, "arcilla": -.30}
SOSTENIDOS = {"lluvia", "tuberia", "bomba"}
CONTINUIDAD = {"cuenca", "canoa", "umbral", "canal1900", "tunel", "gravedad", "canal"}


def editar_sonido(e, toma, eventos, salida):
    p = Plano(e, FPS, eventos, salida)
    if toma == "intro":
        p.colocar("papel", e["contactos"][0], -.66, -14, "tira de papel", llegada=.49)
        return
    pan = PAN[toma]
    f = p.apoyos[0]
    if p.id == "dosobras":
        p.colocar("tuberia", 0, -.32, -17, "flujo del canal antes del corte",
                  duracion=f/FPS, entrada=.14, salida=.28, capa="materia")
    if toma in SOSTENIDOS:
        p.colocar(toma, f if p.id=="dosobras" else 0, pan, -18 if toma != "lluvia" else -22, "fuente de agua o bomba en cuadro",
                  llegada=pan*.38, offset=.17 if p.id in {"montanas","tunel","pozo"} else .62,
                  entrada=.18, salida=.30, capa="materia")
    else:
        p.colocar(toma, f, pan, -13 if toma in {"pala","remo","regla"} else -17, "contacto visible",
                  llegada=pan*.34, duracion=.78 if toma in {"pala","lapiz"} else None)
    if p.id in CONTINUIDAD:
        p.colocar("lago", 0,-.23,-25,"agua junto al borde",llegada=.21,
                 offset=(p.desde/FPS)%3.2,entrada=.23,salida=.30,capa="entorno")
    if toma == "pala":
        p.colocar("grano", f+p.s(.20), .25,-17,"tierra y piedra que ceden",llegada=.09)
    if p.id in {"cuadrilla","subida","cruce"}:
        for i, cuadro in enumerate(p.apoyos[1:]):
            p.colocar("suela-2" if i%2==0 else "suela",cuadro,.10+i*.19,-19,"paso sobre tierra",llegada=.32+i*.13)
        p.colocar("juncos",f+p.s(.12),-.11,-24,"cesta de fibras al andar",duracion=.8,offset=1.02)
    if p.id == "llena":
        p.colocar("pala", f-p.s(.30),.44,-17,"pala se vacía en el cesto",duracion=.44,offset=1.24)
        p.colocar("crujido", f+p.s(.16),.11,-20,"tejido bajo la carga",duracion=.58)
    if p.id in {"crecida","umbral"}:
        for i,k in enumerate((.10,.28,.57,.81)):
            p.colocar("gota",p.f(k),(-1)**i*.5,-24,"gota a distinta distancia",salida=.1)
    if p.id in {"canoa","umbral"}:
        p.colocar("crujido",f-p.s(.16 if p.id=="canoa" else 0),.27,-18,"madera mojada bajo el peso",duracion=.66)
    if p.id == "suelo":
        p.colocar("piedra",f+p.s(.18),.12,-16,"la superficie baja sobre la capa blanda",llegada=-.09)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--elevenlabs", action="store_true", help="monta las tomas locales ya autorizadas")
    args = parser.parse_args()
    salida = RAIZ / "out/g4-acto2" if args.elevenlabs else SALIDA
    salida.mkdir(parents=True, exist_ok=True)
    _, textos = leer_bloques()[2]
    audio = tomas_eleven(textos, capitulo=2) if args.elevenlabs else asyncio.run(tomas(textos, salida))
    pista, palabras = unir_voz(audio, textos, eleven=args.elevenlabs)
    cuadros = math.ceil(len(pista) / MUESTRAS_POR_CUADRO)
    if cuadros > 240 * FPS:
        raise ValueError("La animática excede el tramo de revisión.")
    cortes = marcar_cortes(palabras, MONTAJE) + [cuadros]
    escenas = [{"id":"auriculares", "desde":0, "hasta":60, "contactos":[18]}]
    foley = []
    editar_sonido(escenas[0], "intro", foley, salida)
    for i, (_,id,toma) in enumerate(MONTAJE,start=1):
        desde,hasta = cortes[i:i+2]
        proporciones = (.21,.51,.81) if id in {"cuadrilla","subida","cruce"} else (.46,)
        e = {"id":id,"desde":desde,"hasta":hasta,
             "contactos":[max(0,min(hasta-desde-9,round((hasta-desde)*u))) for u in proporciones]}
        escenas.append(e)
        editar_sonido(e,toma,foley,salida)
        print(f"{id:13} {desde/FPS:6.2f}–{hasta/FPS:6.2f} s")
    guardar_json(salida/"tiempos.json",{
        "fps":FPS,"ancho":1920,"alto":1080,"frames":cuadros,"escenas":escenas,
        "foley":sorted(foley,key=lambda e:e["cuadro"]),
        "mezcla_foley":{"contacto":.82,"materia":.72,"entorno":.49},
    })
    pista = np.pad(pista,(0,cuadros*MUESTRAS_POR_CUADRO-len(pista)))
    if args.elevenlabs:
        preparar_dialogo(pista, salida)
    else:
        escribir_wav(salida/"narracion.wav", pista, HZ)
    escribir_revision(palabras,salida/"segundo-acto")
    print(f"Animática: {cuadros/FPS:.2f} s · {len(foley)} efectos")


if __name__ == "__main__":
    main()
