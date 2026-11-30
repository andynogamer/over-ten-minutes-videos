"""Edición de la banda de efectos del primer acto sobre el montaje de Alberto."""
import math
import os

from comun import RAIZ, cargar_json, guardar_json
from preparar_voz_episodio import SLUG

SALIDA = RAIZ / "out/g4-acto1"
ORIGEN = SALIDA / "tiempos.json"
DESTINO = SALIDA / "tiempos-sonido-v2.json"
RECURSOS = RAIZ / "src/episodios" / SLUG / "g2/foley"
MATERIALES = RAIZ / "pruebas/materiales/foley"
UBICACIONES = {
    "papel": MATERIALES / "papel.flac",
    "piedra": MATERIALES / "piedra.flac",
    "gota": MATERIALES / "gota.flac",
}
PLANOS_PLAZA = {"plaza", "mirada", "contraplano", "salida", "fachada"}
PLANOS_CON_AGUA = {
    "orilla", "canal", "calleagua", "embarcadero", "cesto", "regreso",
    "huerta", "chinampa", "raíces", "cosecha", "cargacanoa", "aguavista",
    "colonia", "cuenca", "inundacion",
}
GOLPES_CESTO = {"embarcadero", "cesto", "cosecha", "cargacanoa"}


class Plano:
    def __init__(self, escena, fps, eventos, salida=SALIDA):
        self.id = escena["id"]
        self.desde = escena["desde"]
        self.hasta = escena["hasta"]
        self.fps = fps
        self.largo = self.hasta - self.desde
        self.apoyos = escena["contactos"]
        self.eventos = eventos
        self.directorio = salida

    def f(self, avance):
        return round(self.largo * avance)

    def s(self, segundos):
        return round(self.fps * segundos)

    def colocar(self, toma, cuadro, paneo, nivel, motivo, *, llegada=None, duracion=None,
                offset=0, entrada=.006, salida=.028, capa="contacto"):
        cuadro = max(0, cuadro)
        if cuadro >= self.largo - 2:
            return
        archivo = UBICACIONES.get(toma, RECURSOS / (toma + ".flac"))
        fin = self.hasta if duracion is None else min(self.hasta, self.desde + cuadro + self.s(duracion))
        self.eventos.append({
            "plano": self.id, "motivo": motivo,
            "archivo": os.path.relpath(archivo, self.directorio).replace(os.sep, "/"),
            "cuadro": self.desde + cuadro, "fin": fin,
            "paneo": paneo, "paneo_final": paneo if llegada is None else llegada,
            "pico_dbfs": nivel, "offset_s": offset, "entrada_s": entrada,
            "salida_s": salida, "capa": capa,
        })


def picotazos(plano):
    # Misma fase que el descenso del pico en plaza.mjs. Se omiten los del borde
    # que quedan fuera de cuadro y se espacian los más cercanos entre sí.
    ultimo = -plano.s(.25)
    for f in range(1, plano.largo - plano.s(.12)):
        t, anterior = f / plano.fps, (f - 1) / plano.fps
        u = f / plano.largo
        suave = u * u * (3 - 2 * u)
        for ave in range(6):
            x = 633 + ave * 31 + 9 * math.sin(t * .95 + ave * 2.4)
            zoom = 1.5 + .16 * suave if plano.id == "mirada" else 1.045 + .045 * suave
            centro = 405 if plano.id == "mirada" else 480
            if plano.id == "fachada":
                zoom = 1.18 + .10 * suave
            px = 480 + zoom * (x - centro)
            if px > 952 or f - ultimo < plano.s(.23):
                continue
            fase = ave * 2
            if math.sin(anterior * 3.5 + fase) < .92 <= math.sin(t * 3.5 + fase):
                pan = min(.67, (px - 480) / 480)
                variante = (f + ave) % 3
                toma = "pico-a" if variante == 0 else "pico-b"
                primer_termino = ave < 2 and variante != 2
                nivel = (-17 if primer_termino else -22) - variante * 1.05
                plano.colocar(toma, f, pan, nivel, "pico con grano sobre losa")
                ultimo = f


def plaza(p):
    id = p.id
    picotazos(p)
    if id in {"plaza", "contraplano", "salida", "fachada"}:
        p.colocar("paloma", p.f(.09), .48, -19.5 if id=="plaza" else -25, "arrullo de palomas a la derecha",
                  offset=.46 if id in {"contraplano","fachada"} else 0, entrada=.09, salida=.20, capa="materia")
    if id != "fachada":
        if id == "mirada":
            f = p.apoyos[0]
            pasos = (p.s(.27), f)
        else:
            periodo = max(18, p.apoyos[1] - p.apoyos[0]) if len(p.apoyos) > 1 else 30
            pasos = range(periodo, p.largo - p.s(.15), periodo)
        pan0, pan1 = ((.21,.62) if id in {"contraplano","salida"} else (-.51,-.17))
        for i,f in enumerate(pasos):
            pos = pan0 + (pan1-pan0)*f/p.largo
            p.colocar("suela-2" if i%2 else "suela", f, pos, -17 if id!="mirada" else -19,
                      "paso de la mujer", llegada=pos+.065)
            if i%2==0:
                p.colocar("bolsa", f+p.s(.13), pos+.10, -21, "la bolsa de papel acompaña el paso",
                          llegada=pos+.18, entrada=.024)
    for i, fraccion in enumerate((.16,.38,.67,.84)):
        pos = -.37 if i%2==0 else .53
        if p.id == "mirada" and pos>0:
            continue
        p.colocar("suela" if i%2 else "suela-2", p.f(fraccion), pos, -29,
                  "pisadas de los transeúntes al fondo", llegada=pos+.08, capa="entorno")


def losa_y_regla(p):
    f = p.apoyos[0]
    if p.id == "losa":
        p.colocar("piedra", f-p.s(.17), -.04, -23, "punta de la suela roza el canto", llegada=.28, duracion=.16)
        p.colocar("suela-2", f, .23, -12, "suela cae sobre la losa alta", llegada=.41)
        p.colocar("grano", f+p.s(.02), .39, -20, "polvo y grano al apoyar", duracion=.33)
    else:
        p.colocar("regla", f, -.21, -11.5, "madera de la regla toca la piedra", llegada=.08)
        p.colocar("piedra", f+p.s(.055), -.15, -16, "la regla raspa el canto y se asienta",
                  llegada=.18, duracion=.34)
        p.colocar("grano", f+p.s(.15), .03, -23, "partículas que se desplazan debajo de la regla",
                  llegada=.18, duracion=.37)


def subsuelo(p):
    id = p.id
    if id == "llave":
        f = p.apoyos[0]
        p.colocar("metal", f-p.s(.34), .50, -11.5, "giro de la válvula", llegada=.33, entrada=.03, duracion=.78)
        p.colocar("pico-a", f+p.s(.31), .37, -16, "tope metálico de la válvula")
        p.colocar("bomba", f, .14, -15, "enciende el motor en la caseta", llegada=.24,
                  entrada=.16, salida=.30, capa="materia")
    elif id in {"estratos","bomba"}:
        potente = id == "bomba"
        p.colocar("bomba", 0, .52, -16 if potente else -21, "motor del pozo",
                  llegada=.37, offset=0 if potente else .52, entrada=.12, salida=.22, capa="materia")
        p.colocar("tuberia", p.f(.06), .62, -14.5 if potente else -20, "agua circulando dentro del tubo",
                  llegada=.38, offset=3.18 if potente else .90, entrada=.19, salida=.29, capa="materia")
        if potente:
            p.colocar("metal", p.f(.38), .59, -24, "vibración breve del tubo", entrada=.05, duracion=.32)
    elif id == "poro":
        p.colocar("tuberia", 0, .36, -24, "persiste brevemente el agua del pozo", duracion=1.6,
                  offset=4.14, entrada=.07, salida=.43, capa="materia")
        p.colocar("arcilla", p.f(.20), -.37, -11.8, "empieza a apretarse la arcilla húmeda",
                  llegada=.02, entrada=.13, salida=.26)
        p.colocar("arcilla-2", p.f(.49), .08, -11.5, "compresión y agua entre los granos",
                  llegada=.39, entrada=.09, salida=.25)
        p.colocar("grano", p.f(.64), -.13, -17, "granos se recolocan al cerrarse los poros", llegada=.25)
    elif id == "niveles":
        p.colocar("piedra", p.f(.16), -.28, -15, "asienta el bloque y baja la superficie",
                  llegada=.20, entrada=.055)
        p.colocar("arcilla-2", p.f(.23), .23, -20, "termina de ceder la capa", entrada=.09, salida=.23)
        p.colocar("grano", p.f(.53), -.16, -18, "fricción granular de la superficie", llegada=.12)
    else:
        p.colocar("tuberia", 0, .49, -24, "agua en el tubo del modelo", offset=4.25,
                  duracion=2.4, entrada=.11, salida=.39, capa="materia")
        p.colocar("grano", p.f(.08), -.02, -24, "último asiento de los bloques", salida=.13)


def agua(p):
    id = p.id
    quieta = id in {"huerta", "chinampa", "raíces", "cosecha", "cuenca"}
    recorrido = -.47 if id in {"regreso", "calleagua", "embarcadero", "cargacanoa"} else -.25
    fase = (p.desde / p.fps) % 3.7
    p.colocar("lago", 0, recorrido, -27 if quieta else -22, "agua visible junto al casco o la orilla",
              llegada=.19, offset=fase, entrada=.25, salida=.33, capa="entorno")
    if id in {"orilla","canal","calleagua","regreso","aguavista"}:
        for i, f in enumerate(p.apoyos):
            pos = -.42 + .70 * (f / p.largo)
            nivel = -12.5 if id in {"orilla","canal","regreso"} else -15
            p.colocar("remo", f, pos, nivel, "palada al tocar el agua", llegada=pos+.20)
            p.colocar("tuberia", f+p.s(.14), pos+.16, -23, "agua que escurre de la pala",
                      duracion=.49, offset=2.25+i*.68, entrada=.045, salida=.10)
            p.colocar("crujido", f-p.s(.23), pos-.14, -22, "madera del casco al cargar el remo",
                      duracion=.53, entrada=.035)
    if id in GOLPES_CESTO:
        f = p.apoyos[0]
        pos = .43 if id in {"embarcadero","cargacanoa"} else .52
        p.colocar("juncos", f-p.s(.36), pos+.07, -19, "fibras del cesto al bajar", llegada=pos,
                  offset=.71, duracion=.43, entrada=.03, salida=.08)
        p.colocar("regla", f, pos, -14, "el cesto se apoya", llegada=pos-.16)
        p.colocar("crujido", f+p.s(.055), pos-.05, -18, "cede la madera o el tejido al recibir el peso",
                  llegada=pos-.21, duracion=.55)
    if id in {"orilla","regreso","huerta","chinampa","raíces","cosecha","cesto","colonia","cuenca","inundacion"}:
        p.colocar("juncos", p.f(.36), .68 if id in {"orilla","regreso","huerta","cosecha","cesto"} else -.54,
                  -24, "vegetación de la orilla movida por el viento", offset=1.18,
                  duracion=1.5, entrada=.13, salida=.27, capa="entorno")
    if id == "inundacion":
        p.colocar("lluvia", 0, -.50, -19, "lluvia sobre la superficie al subir el agua",
                  llegada=.38, entrada=.24, salida=.46, capa="entorno")
        p.colocar("tuberia", p.f(.35), .46, -19, "agua entrando a la calle", offset=.80,
                  llegada=.12, entrada=.24, salida=.28, capa="materia")
        for f, pan in [(p.f(.16),-.40),(p.f(.27),.33),(p.f(.52),-.15),(p.f(.70),.49)]:
            p.colocar("gota", f, pan, -23, "gota en primer término", salida=.095)


def sobre_mesa(p):
    id = p.id
    if id in {"mesa","nortesalida"}:
        f = p.apoyos[0]
        p.colocar("papel", f, -.53, -11, "la hoja entra sobre la mesa", llegada=.36)
        p.colocar("bolsa", f+p.s(.31), .26, -22, "flexión breve de la hoja al asentarse", llegada=.16)
    elif id in {"calzadas","dique","ruta"}:
        p.colocar("piedra", p.f(.16), -.16, -24, "trazo que avanza en la maqueta", llegada=.36,
                  duracion=.30, entrada=.06, salida=.08)
    elif id == "corteagua":
        f = p.apoyos[0]
        p.colocar("tuberia", 0, -.29, -19, "flujo en la maqueta antes del bloqueo", llegada=.13,
                  duracion=f/p.fps+.11, offset=.75, entrada=.16, salida=.33, capa="materia")
        p.colocar("piedra", f-p.s(.11), -.18, -13, "piedra de la maqueta corta el paso",
                  llegada=.10, salida=.055)
        p.colocar("gota", f+p.s(.18), .12, -23, "último borboteo al cortarse el paso del agua")


def editar(tiempos):
    eventos = []
    apertura = dict(tiempos["foley"][0])
    apertura.update(plano="auriculares", motivo="tira de papel de la intro", capa="contacto")
    eventos.append(apertura)
    for e in tiempos["escenas"][1:]:
        p = Plano(e, tiempos["fps"], eventos)
        if p.id in PLANOS_PLAZA:
            plaza(p)
        elif p.id in {"losa","regla"}:
            losa_y_regla(p)
        elif p.id in {"llave","estratos","bomba","poro","niveles","doscalles"}:
            subsuelo(p)
        elif p.id in PLANOS_CON_AGUA:
            agua(p)
        elif p.id == "arco":
            p.colocar("crujido", p.f(.23), -.26, -15, "madera de la puerta en tensión", llegada=.10)
            p.colocar("piedra", p.f(.45), .24, -20, "roce en el arco deformado", llegada=.08)
        else:
            sobre_mesa(p)
    tiempos["foley"] = sorted(eventos, key=lambda e:e["cuadro"])
    tiempos["mezcla_foley"] = {"contacto": .82, "materia": .72, "entorno": .49}
    return tiempos


if __name__ == "__main__":
    resultado = editar(cargar_json(ORIGEN))
    guardar_json(DESTINO, resultado)
    print(f"{len(resultado['foley'])} efectos editados · {DESTINO}")
