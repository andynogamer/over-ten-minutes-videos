import {ANCHO, ALTO, aplicarCamara, camaraDe} from './camara.mjs';
import {C} from './paleta.mjs';
import {fondoPapel, vineta} from './papel.mjs';
import {clamp, caja, linea, texto} from './tinta.mjs';
import {chipCapitulo, parrafoAmplio} from './tipografia.mjs';

const TIPOS_SIN_CHIP = new Set(['auriculares', 'titulo', 'capitulo', 'cierre']);

function escenaEn(tiempos, frame) {
  const escenas = tiempos.escenas ?? [];
  let i = escenas.findLastIndex((e) => frame >= e.desde);
  if (i < 0) i = 0;
  return {escena: escenas[i], indice: i};
}

function capituloEn(tiempos, frame) {
  const caps = tiempos.capitulos ?? [];
  return caps.findLast((c) => frame >= c.desde) ?? caps[0] ?? null;
}

function grupoEn(tiempos, t) {
  const grupos = tiempos.grupos ?? [];
  return grupos.findLast((g) => t >= g.a && t < g.b + 0.06) ?? null;
}

function dibujarSubtitulo(g, grupo) {
  if (!grupo) return;
  const palabras = grupo.texto.split(/\s+/).filter(Boolean);
  const lineas = [];
  let actual = '';
  g.save();
  g.font = 'bold 21px "Archivo"';
  for (const p of palabras) {
    const prueba = actual ? actual + ' ' + p : p;
    if (actual && g.measureText(prueba).width > 690) {
      lineas.push(actual);
      actual = p;
    } else actual = prueba;
  }
  if (actual) lineas.push(actual);
  const alto = lineas.length * 28;
  g.globalAlpha = 0.78;
  caja(g, 480 - 370, 506 - alto, 740, alto + 16, 2, C.noche);
  g.globalAlpha = 1;
  lineas.forEach((l, i) => {
    texto(g, l, 480, 500 - alto + 22 + i * 28, 21, C.marfil, {
      font: 'Archivo', weight: 'bold', align: 'center', outline: C.noche, width: 3,
    });
  });
  g.restore();
}

function dibujarFuente(g, fuente, local) {
  if (!fuente) return;
  const a = Math.min(clamp(local / 8), 1 - clamp((local - 150) / 24));
  if (a <= 0) return;
  g.save();
  g.globalAlpha = a * 0.66;
  texto(g, fuente, 34, 518, 8.2, C.tintaSuave, {
    font: 'Archivo', weight: 'normal', align: 'left',
  });
  g.restore();
}

export function pintar(canvas, frame, tiempos, registro, opts = {}) {
  const g = canvas.getContext('2d');
  const fps = tiempos.fps ?? 30;
  const {escena, indice} = escenaEn(tiempos, frame);
  if (!escena) return;

  const local = frame - escena.desde;
  const dur = Math.max(1, escena.hasta - escena.desde);
  const u = clamp(local / dur);
  const t = frame / fps;
  const cam = camaraDe(escena, u);
  const capitulo = capituloEn(tiempos, frame);

  g.save();
  g.scale(canvas.width / ANCHO, canvas.height / ALTO);
  g.clearRect(0, 0, ANCHO, ALTO);
  fondoPapel(g, ANCHO, ALTO, opts.papel ?? {});

  g.save();
  g.beginPath();
  g.rect(0, 0, ANCHO, ALTO);
  g.clip();
  aplicarCamara(g, cam);
  const dibujar = registro[escena.tipo];
  const m = {
    u, local, dur, t, cam, escena, indice, tiempos, frame, fps, capitulo,
  };
  if (typeof dibujar === 'function') {
    dibujar(g, t, escena, m);
  } else {
    caja(g, 0, 0, ANCHO, ALTO, 0, C.papel);
    texto(g, 'ESCENA SIN DIBUJAR: ' + escena.tipo, ANCHO / 2, ALTO / 2, 22, C.rojo, {
      font: 'Archivo', weight: 'bold',
    });
  }
  g.restore();

  // Entrada y salida de escena. El papel es el único elemento que atraviesa
  // los cortes: nunca hay un fundido a negro.
  if (escena.transicion === 'fundido' && local < 10) {
    g.save();
    g.globalAlpha = 1 - local / 10;
    caja(g, 0, 0, ANCHO, ALTO, 0, C.papelClaro);
    g.restore();
  }
  if (escena.transicion === 'barrido' && local < 14) {
    const k = local / 14;
    const x = -260 + k * (ANCHO + 260);
    g.save();
    g.shadowColor = '#2f241a55';
    g.shadowOffsetX = 10;
    g.shadowBlur = 18;
    caja(g, x, 0, 240, ALTO, 0, C.papelClaro);
    g.restore();
  }

  if (!TIPOS_SIN_CHIP.has(escena.tipo) && capitulo && opts.chip !== false) {
    const a = escena.chipAlpha ?? 0.62;
    chipCapitulo(g, capitulo.numero, capitulo.titulo, {alpha: a});
  }

  if (opts.subtitulos) dibujarSubtitulo(g, grupoEn(tiempos, t));
  dibujarFuente(g, escena.fuente, local);
  vineta(g, ANCHO, ALTO, opts.vineta ?? 0.22);
  g.restore();
}
