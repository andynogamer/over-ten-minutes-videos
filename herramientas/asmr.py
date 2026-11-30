"""Diseño sonoro ASMR para Bajo la superficie.

La voz no se susurra: se mantiene normal y al frente. El ASMR viene de los
efectos: foley de contacto, texturas de papel, piedra, agua y madera, paneo
binaural y un campo estéreo que se disfruta con audífonos.

Todas las funciones devuelven audio mono o estéreo en float32.
"""
from __future__ import annotations

import numpy as np

try:
    from scipy.signal import butter, fftconvolve, sosfilt
except ImportError:  # pragma: no cover
    butter = None
    sosfilt = None
    fftconvolve = None


def _n(dur: float, sr: int) -> int:
    return max(2, round(dur * sr))


def _filtro(x, sr, tipo, corte, orden=2):
    if butter is None:
        return x
    if tipo == "bp":
        sos = butter(orden, [corte[0], corte[1]], btype="bandpass", fs=sr, output="sos")
    elif tipo == "lp":
        sos = butter(orden, corte, btype="lowpass", fs=sr, output="sos")
    else:
        sos = butter(orden, corte, btype="highpass", fs=sr, output="sos")
    return sosfilt(sos, x).astype(np.float32)


def _ruido(n, rng, tipo="bp", corte=(200, 4000)):
    x = rng.standard_normal(n).astype(np.float32)
    if tipo:
        x = _filtro(x, 48000, tipo, corte)
    return x


def _env(n, ataque=0.002, caida=0.25, sr=48000):
    t = np.arange(n, dtype=np.float32) / sr
    return (np.minimum(1, t / max(ataque, 1e-4)) * np.exp(-t / max(caida, 1e-4))).astype(np.float32)


def _fade(x, sr, entrada=0.01, salida=0.05):
    n = len(x)
    a = min(n, round(entrada * sr))
    b = min(n, round(salida * sr))
    if a > 0:
        x[:a] *= np.linspace(0, 1, a, dtype=np.float32)
    if b > 0:
        x[-b:] *= np.linspace(1, 0, b, dtype=np.float32)
    return x


def _fade_estereo(x, sr, entrada=0.01, salida=0.05):
    n = x.shape[0]
    a = min(n, round(entrada * sr))
    b = min(n, round(salida * sr))
    if a > 0:
        x[:a] *= np.linspace(0, 1, a, dtype=np.float32)[:, None]
    if b > 0:
        x[-b:] *= np.linspace(1, 0, b, dtype=np.float32)[:, None]
    return x


def paneo_binaural(x, pan: float, sr: int = 48000):
    """Panorama con diferencia de tiempo e intensidad entre oídos."""
    pan = float(np.clip(pan, -1, 1))
    n = len(x)
    d = int(round(abs(pan) * 0.00062 * sr))
    delays = np.zeros(d, dtype=np.float32)
    if pan < 0:
        izq = x
        der = np.concatenate([delays, x[:n - d]]) if d else x
    else:
        der = x
        izq = np.concatenate([delays, x[:n - d]]) if d else x
    # Ley de paneo constante y un poco de crossfeed para que no se sienta "partido".
    gl = np.sqrt((1 - pan) / 2 + 0.02)
    gr = np.sqrt((1 + pan) / 2 + 0.02)
    izq = izq * gl + der * 0.10 * gr
    der = der * gr + izq * 0.10 * gl
    return np.stack([izq, der], axis=1).astype(np.float32)


def reverb(x, sr=48000, mezcla=0.10):
    """Reverb corto de sala: acerca el sonido, no lo aleja."""
    if fftconvolve is None:
        return x
    n = len(x)
    ir_n = round(0.28 * sr)
    t = np.arange(ir_n, dtype=np.float32) / sr
    rng = np.random.default_rng(404)
    ir = rng.standard_normal(ir_n).astype(np.float32) * np.exp(-t * 18) * 0.18
    for ms, g in [(11, 0.5), (19, 0.35), (31, 0.25), (47, 0.16)]:
        i = round(ms / 1000 * sr)
        if i < ir_n:
            ir[i] += g
    ir = _filtro(ir, sr, "lp", 6500)
    h = fftconvolve(x, ir)[:n].astype(np.float32)
    return (x * (1 - mezcla) + h * mezcla).astype(np.float32)


def madera(sr, dur=0.28, f=180, rng=None):
    rng = rng or np.random.default_rng(1)
    n = _n(dur, sr)
    t = np.arange(n, dtype=np.float32) / sr
    x = np.zeros(n, dtype=np.float32)
    for k, g in [(1, 1), (2.31, 0.45), (4.12, 0.22), (6.7, 0.10)]:
        x += g * np.sin(2 * np.pi * f * k * t) * np.exp(-t * (16 + k * 4))
    x += _ruido(n, rng, "bp", (700, 4500)) * np.exp(-t * 55) * 0.35
    return _fade((x * 0.22).astype(np.float32), sr, 0.001, 0.02)


def papel(sr, dur=0.7, rng=None):
    rng = rng or np.random.default_rng(2)
    n = _n(dur, sr)
    t = np.arange(n, dtype=np.float32) / sr
    base = _ruido(n, rng, "bp", (1800, 9000))
    # Arrugas: pequeños picos aleatorios.
    mod = np.interp(np.linspace(0, 1, 18), np.linspace(0, 1, 18), rng.random(18)).astype(np.float32)
    mod = np.interp(np.arange(n), np.linspace(0, n, 18), mod)
    x = base * (0.3 + 0.7 * mod) * np.exp(-t * 2.4)
    for _ in range(5):
        i = int(rng.integers(0, max(1, n - 200)))
        x[i:i + 120] += rng.standard_normal(120).astype(np.float32) * 0.18
    return _fade((x * 0.11).astype(np.float32), sr, 0.005, 0.08)


def gota(sr, dur=0.45, f=1100, rng=None):
    rng = rng or np.random.default_rng(3)
    n = _n(dur, sr)
    t = np.arange(n, dtype=np.float32) / sr
    barrido = f * (1 + 0.5 * np.exp(-t * 30))
    x = np.sin(2 * np.pi * barrido * t) * np.exp(-t * 26)
    x += _ruido(n, rng, "bp", (1800, 7000)) * np.exp(-t * 80) * 0.25
    return _fade((x * 0.16).astype(np.float32), sr, 0.001, 0.05)


def piedra(sr, dur=0.9, rng=None):
    rng = rng or np.random.default_rng(4)
    n = _n(dur, sr)
    t = np.arange(n, dtype=np.float32) / sr
    x = np.sin(2 * np.pi * 58 * t) * np.exp(-t * 8) * 0.6
    x += _ruido(n, rng, "bp", (180, 1600)) * np.exp(-t * 4.5) * 0.55
    for _ in range(8):
        i = int(rng.integers(0, max(1, n - 300)))
        x[i:i + 200] += _ruido(200, rng, "bp", (600, 3200)) * np.exp(-np.arange(200) / 55) * 0.18
    return _fade((x * 0.15).astype(np.float32), sr, 0.002, 0.12)


def tela(sr, dur=0.6, rng=None):
    rng = rng or np.random.default_rng(5)
    n = _n(dur, sr)
    t = np.arange(n, dtype=np.float32) / sr
    x = _ruido(n, rng, "bp", (500, 4200)) * np.exp(-t * 5.5)
    return _fade((x * 0.09).astype(np.float32), sr, 0.01, 0.08)


def campana(sr, dur=2.2, f=660, rng=None):
    n = _n(dur, sr)
    t = np.arange(n, dtype=np.float32) / sr
    x = np.zeros(n, dtype=np.float32)
    for k, g, d in [(1, 1, 1.4), (2.01, 0.55, 1.8), (2.98, 0.32, 2.4), (4.21, 0.18, 3.2)]:
        x += g * np.sin(2 * np.pi * f * k * t) * np.exp(-t * d)
    return _fade((x * 0.10).astype(np.float32), sr, 0.002, 0.2)


def agua(sr, dur=1.4, rng=None):
    rng = rng or np.random.default_rng(6)
    n = _n(dur, sr)
    t = np.arange(n, dtype=np.float32) / sr
    x = _ruido(n, rng, "bp", (180, 1300)) * (0.45 + 0.25 * np.sin(2 * np.pi * 0.9 * t))
    for _ in range(4):
        i = int(rng.integers(0, max(1, n - 500)))
        f = 500 + rng.random() * 700
        tt = np.arange(400) / sr
        x[i:i + 400] += np.sin(2 * np.pi * f * tt) * np.exp(-tt * 25) * 0.12
    return _fade((x * 0.07).astype(np.float32), sr, 0.02, 0.15)


def room_tone(sr, dur, rng=None, color="catedral"):
    rng = rng or np.random.default_rng(7)
    n = _n(dur, sr)
    t = np.arange(n, dtype=np.float32) / sr
    base = _ruido(n, rng, "bp", (80, 900)) * 0.035
    if color == "catedral":
        base += np.sin(2 * np.pi * 55 * t) * 0.012 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.05 * t))
        base += np.sin(2 * np.pi * 82.5 * t) * 0.006
    elif color == "tierra":
        base += np.sin(2 * np.pi * 42 * t) * 0.016
    elif color == "agua":
        base = _ruido(n, rng, "bp", (120, 1200)) * 0.05
        base *= 0.6 + 0.4 * np.sin(2 * np.pi * 0.13 * t)
    return _fade(base.astype(np.float32), sr, 0.15, 0.2)


def room_tone_estereo(sr, dur, rng=None, color="catedral"):
    """Sala decorrelacionada: las dos orejas reciben texturas distintas."""
    rng = rng or np.random.default_rng(7)
    n = _n(dur, sr)
    t = np.arange(n, dtype=np.float32) / sr
    izq = _ruido(n, rng, "bp", (70, 850)) * 0.045
    der = _ruido(n, rng, "bp", (70, 850)) * 0.045
    if color == "catedral":
        comun = np.sin(2 * np.pi * 55 * t) * 0.010 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.05 * t))
        izq += comun
        der += comun * 0.85
    elif color == "tierra":
        comun = np.sin(2 * np.pi * 42 * t) * 0.014
        izq += comun
        der += comun * 0.9
    elif color == "agua":
        izq = _ruido(n, rng, "bp", (100, 1400)) * 0.06
        der = _ruido(n, rng, "bp", (100, 1400)) * 0.06
        mod = 0.6 + 0.4 * np.sin(2 * np.pi * 0.13 * t)
        izq *= mod
        der *= mod
    x = np.stack([izq, der], axis=1).astype(np.float32)
    return _fade_estereo(x, sr, 0.15, 0.2)


def ensanchar_estereo(x, sr, ancho=0.65):
    """Abre el campo con un retardo corto; mantiene el centro para la voz."""
    if x.ndim != 2 or x.shape[1] != 2:
        return x
    izq, der = x[:, 0], x[:, 1]
    mid = (izq + der) * 0.5
    side = (izq - der) * 0.5
    d = max(1, round(0.0045 * sr))
    mid_d = np.concatenate([np.zeros(d, dtype=np.float32), mid[:-d]])
    mid_d = _filtro(mid_d, sr, "hp", 160)
    side = side * (1 - ancho) + mid_d * ancho * 0.5
    y = np.stack([mid + side, mid - side], axis=1).astype(np.float32)
    pico = float(np.max(np.abs(y))) or 1.0
    if pico > 0.95:
        y *= 0.95 / pico
    return y


def cue(tipo, sr, rng):
    if tipo == "madera":
        return madera(sr, rng=rng)
    if tipo == "papel":
        return papel(sr, rng=rng)
    if tipo == "gota":
        return gota(sr, rng=rng)
    if tipo == "piedra":
        return piedra(sr, rng=rng)
    if tipo == "tela":
        return tela(sr, rng=rng)
    if tipo == "campana":
        return campana(sr, rng=rng)
    if tipo == "agua":
        return agua(sr, rng=rng)
    return np.zeros(1, dtype=np.float32)


def _colocar_estereo(master, y, t, sr, gain=1.0):
    if y.ndim != 2 or y.shape[1] != 2:
        raise ValueError("Se esperaba audio estéreo (n, 2).")
    i = round(t * sr)
    if i >= master.shape[0]:
        return
    j = min(master.shape[0], i + y.shape[0])
    master[i:j] += y[:j - i] * gain


def _colocar(master, x, t, sr, pan=0.0, gain=1.0, reverb_mezcla=0.10):
    if len(x) <= 1:
        return
    i = round(t * sr)
    if i >= master.shape[0]:
        return
    x = reverb(x, sr, reverb_mezcla) if reverb_mezcla else x
    y = paneo_binaural(x, pan, sr) * gain
    j = min(master.shape[0], i + y.shape[0])
    master[i:j] += y[:j - i]


def intro_audifonos(sr=48000, dur=3.0):
    """Tres segundos de foley binaural para anunciar los audífonos."""
    rng = np.random.default_rng(2026)
    n = _n(dur, sr)
    master = np.zeros((n, 2), dtype=np.float32)
    _colocar(master, room_tone(sr, dur, rng, "catedral") * 0.8, 0, sr, 0, 0.8, 0.05)
    _colocar(master, cue("madera", sr, rng), 0.08, sr, -0.82, 0.9, 0.08)
    _colocar(master, cue("madera", sr, rng), 0.38, sr, 0.82, 0.8, 0.08)
    _colocar(master, cue("papel", sr, rng), 0.62, sr, -0.55, 1.0, 0.06)
    _colocar(master, cue("papel", sr, rng), 0.98, sr, 0.55, 0.8, 0.06)
    _colocar(master, cue("gota", sr, rng), 1.28, sr, 0.35, 0.9, 0.12)
    _colocar(master, cue("tela", sr, rng), 1.62, sr, -0.75, 0.9, 0.08)
    _colocar(master, cue("campana", sr, rng), 1.92, sr, 0.0, 0.5, 0.18)
    _colocar(master, cue("madera", sr, rng), 2.34, sr, 0.75, 0.6, 0.08)
    _colocar(master, cue("piedra", sr, rng), 2.52, sr, 0.0, 0.35, 0.15)
    master *= np.minimum(1, np.arange(n) / (0.05 * sr))[:, None]
    master *= np.minimum(1, (n - np.arange(n)) / (0.18 * sr))[:, None]
    return master.astype(np.float32)


def ambiente_escena(tipo, dur, sr, rng):
    if tipo == "auriculares":
        return np.zeros((_n(dur, sr), 2), dtype=np.float32)
    if tipo == "catedral":
        x = room_tone_estereo(sr, dur, rng, "catedral") * 0.55
        # Polvo de piedra y un badajo lejano.
        for k in range(max(1, int(dur / 1.7))):
            t = 0.4 + k * 1.7 + rng.random() * 0.8
            _colocar(x, cue("piedra", sr, rng), t, sr, -0.3 + rng.random() * 0.6, 0.22, 0.12)
        _colocar(x, cue("campana", sr, rng), 0.3, sr, 0.6, 0.22, 0.22)
        _colocar(x, cue("papel", sr, rng), 1.2, sr, -0.7, 0.35, 0.08)
        return x
    if tipo == "corte":
        x = room_tone_estereo(sr, dur, rng, "tierra") * 0.6
        for k in range(max(1, int(dur / 2.2))):
            _colocar(x, cue("gota", sr, rng), 0.6 + k * 2.2 + rng.random() * 0.9, sr, -0.4 + rng.random() * 0.8, 0.30, 0.12)
        for k in range(max(1, int(dur / 2.8))):
            _colocar(x, cue("piedra", sr, rng), 1.0 + k * 2.8, sr, -0.2 + rng.random() * 0.4, 0.28, 0.14)
        return x
    if tipo == "mapa1519":
        x = room_tone_estereo(sr, dur, rng, "catedral") * 0.35
        _colocar(x, cue("papel", sr, rng), 0.1, sr, -0.5, 0.8, 0.06)
        _colocar(x, cue("papel", sr, rng), 0.7, sr, 0.5, 0.6, 0.06)
        for k in range(max(1, int(dur / 2.0))):
            _colocar(x, cue("madera", sr, rng), 1.1 + k * 2.0, sr, -0.3 + rng.random() * 0.6, 0.18, 0.06)
        _colocar(x, cue("agua", sr, rng), 2.0, sr, 0.0, 0.4, 0.12)
        return x
    if tipo == "lago":
        x = room_tone_estereo(sr, dur, rng, "agua") * 0.85
        for k in range(max(1, int(dur / 1.4))):
            _colocar(x, cue("agua", sr, rng), 0.2 + k * 1.4 + rng.random() * 0.5, sr, -0.7 + rng.random() * 1.4, 0.45, 0.10)
        for k in range(max(1, int(dur / 3.0))):
            _colocar(x, cue("madera", sr, rng, ), 0.9 + k * 3.0, sr, 0.65, 0.20, 0.10)
        return x
    if tipo == "titulo":
        x = room_tone_estereo(sr, dur, rng, "catedral") * 0.45
        _colocar(x, cue("papel", sr, rng), 0.15, sr, -0.4, 0.7, 0.08)
        _colocar(x, cue("piedra", sr, rng), 0.4, sr, 0.0, 0.35, 0.18)
        return x
    if tipo == "capitulo":
        x = room_tone_estereo(sr, dur, rng, "catedral") * 0.35
        _colocar(x, cue("papel", sr, rng), 0.1, sr, 0.3, 0.8, 0.06)
        _colocar(x, cue("campana", sr, rng), 0.3, sr, -0.2, 0.22, 0.16)
        return x
    return room_tone_estereo(sr, dur, rng, "catedral") * 0.4


def pista_asmr(tiempos: dict, duracion: float, sr: int = 48000):
    """Construye la cama ASMR sincronizada con las escenas del timeline."""
    fps = float(tiempos.get("fps", 30))
    escenas = tiempos.get("escenas", [])
    total = max(duracion, (tiempos.get("frames", 0) / fps) if fps else 0) + 0.8
    n = _n(total, sr)
    master = np.zeros((n, 2), dtype=np.float32)
    rng = np.random.default_rng(1994)

    if escenas and escenas[0].get("tipo") == "auriculares":
        intro = intro_audifonos(sr, min(3.0, total))
        j = min(n, intro.shape[0])
        master[:j] += intro[:j]

    for escena in escenas:
        tipo = escena.get("tipo", "")
        inicio = float(escena.get("desde", 0)) / fps
        fin = float(escena.get("hasta", 0)) / fps
        dur = max(0.2, fin - inicio)
        if tipo == "auriculares":
            continue
        amb = ambiente_escena(tipo, dur, sr, rng)
        _colocar_estereo(master, amb, inicio, sr, 0.62)
        # Transición de papel/aire al entrar a la escena.
        _colocar(master, cue("papel", sr, rng), inicio + 0.02, sr, -0.55, 0.5, 0.08)
        # Golpes de contacto al inicio de ciertas escenas.
        golpes = {
            "catedral": [("piedra", 0.4, 0.0, 0.5), ("gota", 1.2, 0.4, 0.4)],
            "corte": [("piedra", 0.2, -0.2, 0.65), ("gota", 0.9, 0.5, 0.5)],
            "mapa1519": [("papel", 0.15, -0.6, 0.8), ("madera", 0.6, 0.5, 0.4)],
            "lago": [("agua", 0.15, -0.5, 0.65), ("madera", 0.8, 0.6, 0.35)],
            "titulo": [("piedra", 0.2, 0.0, 0.4)],
            "capitulo": [("papel", 0.1, 0.2, 0.7)],
        }
        for nombre, dt, pan, g in golpes.get(tipo, []):
            if dt < dur:
                _colocar(master, cue(nombre, sr, rng), inicio + dt, sr, pan, g, 0.10)

    master = ensanchar_estereo(master, sr, 0.7)
    # Fade global.
    master *= np.minimum(1, np.arange(n) / (0.25 * sr))[:, None]
    master *= np.minimum(1, (n - np.arange(n)) / (0.35 * sr))[:, None]
    pico = float(np.max(np.abs(master))) or 1.0
    if pico > 0.9:
        master *= 0.9 / pico
    return master.astype(np.float32)
