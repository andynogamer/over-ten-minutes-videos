import {C, TIPOGRAFIA} from './paleta.mjs';
import {texto, espaciado, parrafo, caja, linea, clamp, paso} from './tinta.mjs';

const T = TIPOGRAFIA;

export function titulo(g, txt, x, y, size, {
  color = C.marfil, align = 'left', weight = '600', font = T.titulo,
  outline = null, width = 2, alpha = 1,
} = {}) {
  texto(g, txt, x, y, size, color, {font, weight, align, outline, width, alpha});
}

export function kicker(g, txt, x, y, {
  size = 10.5, color = C.ocre, tracking = 2.4, align = 'left', alpha = 1,
} = {}) {
  espaciado(g, txt.toUpperCase(), x, y, size, color, tracking, align, {
    font: T.texto, weight: 'bold', alpha,
  });
}

export function rotulo(g, txt, x, y, {
  size = 10, color = C.tinta, fondo = C.papelClaro, borde = C.tinta,
  align = 'left', alpha = 1, padding = 7,
} = {}) {
  g.save();
  g.globalAlpha *= alpha;
  g.font = 'bold ' + size + 'px "' + T.texto + '"';
  const ancho = g.measureText(txt.toUpperCase()).width + padding * 2;
  const alto = size + padding * 1.55;
  const x0 = align === 'center' ? x - ancho / 2 : align === 'right' ? x - ancho : x;
  caja(g, x0, y - alto + 3, ancho, alto, 1.5, fondo, borde, 0.8);
  espaciado(g, txt.toUpperCase(), x0 + padding, y - padding * 0.55, size, color, 1.15, 'left', {
    font: T.texto, weight: 'bold',
  });
  g.restore();
}

export function cifra(g, txt, x, y, size, {
  color = C.tinta, align = 'center', alpha = 1, peso = 'normal',
} = {}) {
  texto(g, txt, x, y, size, color, {
    font: T.dato, weight: peso, align, alpha,
  });
}

export function parrafoAmplio(g, txt, x, y, ancho, size, {
  color = C.tinta, font = T.texto, weight = 'normal', interlinea = 1.42,
  align = 'left', alpha = 1, maxLineas = 99,
} = {}) {
  g.save();
  g.globalAlpha *= alpha;
  const alto = parrafo(g, txt, x, y, ancho, size, color, {font, weight, interlinea, align, maxLineas});
  g.restore();
  return alto;
}

export function cita(g, txt, autor, x, y, ancho, size = 23) {
  g.save();
  g.fillStyle = C.ocre;
  g.fillRect(x - 14, y - size, 2.2, size * 2.2);
  parrafoAmplio(g, txt, x, y, ancho, size, {
    color: C.tinta, font: T.titulo, weight: '400', interlinea: 1.28,
  });
  if (autor) {
    kicker(g, autor, x, y + size * 2.15, {size: 9, color: C.tintaSuave});
  }
  g.restore();
}

export function chipCapitulo(g, numero, titulo, {
  x = 32, y = 28, alpha = 1,
} = {}) {
  if (!titulo) return;
  g.save();
  g.globalAlpha *= alpha;
  linea(g, [[x, y + 2], [x, y + 19]], C.ocre, 2);
  if (numero !== 0) {
    espaciado(g, String(numero).padStart(2, '0'), x + 8, y + 11, 8.6, C.ocre, 1.6, 'left', {
      font: T.texto, weight: 'bold',
    });
  }
  espaciado(g, titulo.toUpperCase(), x + (numero !== 0 ? 26 : 8), y + 11, 8.6, C.tintaSuave, 1.55, 'left', {
    font: T.texto, weight: 'bold',
  });
  g.restore();
}

export function tarjetaCapitulo(g, numero, tituloTexto, subtitulo, u) {
  const entrada = paso(0, 0.22, u);
  const salida = 1 - paso(0.84, 1, u);
  const a = Math.min(entrada, salida);
  if (a <= 0) return;
  const num = typeof numero === 'number' ? String(numero).padStart(2, '0') : numero;
  g.save();
  g.globalAlpha = a;
  // Franja de papel con el número grande detrás.
  caja(g, 0, 0, 960, 540, 0, C.teal);
  g.globalAlpha = a * 0.14;
  texto(g, num, 40, 512, 360, C.papelClaro, {
    font: T.titulo, weight: '600', align: 'left',
  });
  g.globalAlpha = a;
  linea(g, [[68, 168], [68, 330]], C.ocre, 2.4);
  kicker(g, 'Capítulo ' + num, 92, 196, {size: 11, color: C.ocreClaro, tracking: 3});
  const lineas = tituloTexto.split('\n');
  lineas.forEach((l, i) => titulo(g, l, 92, 250 + i * 58, 55, {
    color: C.marfil, weight: '600',
  }));
  if (subtitulo) {
    texto(g, subtitulo, 92, 348, 21, C.papelClaro, {
      font: T.texto, weight: 'normal', align: 'left', alpha: 0.82,
    });
  }
  linea(g, [[92, 386], [92 + 190 * entrada, 386]], C.ocre, 1.3);
  g.restore();
}

export function tarjetaTitulo(g, serie, tituloTexto, subtitulo, u, temporada = 'TEMPORADA 01') {
  const a = Math.min(paso(0, 0.18, u), 1 - paso(0.88, 1, u));
  if (a <= 0) return;
  g.save();
  g.globalAlpha = a;
  caja(g, 0, 0, 960, 540, 0, C.teal);
  // Textura de papel rasgado en dos capas.
  g.globalAlpha = a * 0.22;
  for (let i = 0; i < 18; i++) {
    const y = 70 + i * 24 + Math.sin(i * 2.1) * 6;
    linea(g, [[0, y], [960, y + 3]], C.papelClaro, 0.7);
  }
  g.globalAlpha = a;
  kicker(g, serie, 80, 166, {size: 11, color: C.ocreClaro, tracking: 4});
  const lineas = tituloTexto.split('\n');
  lineas.forEach((l, i) => {
    titulo(g, l, 78, 262 + i * 66, 62, {color: C.marfil, weight: '600'});
  });
  const base = 294 + (lineas.length - 1) * 66;
  linea(g, [[80, base], [80 + 280 * paso(0.18, 0.55, u), base]], C.ocre, 1.4);
  texto(g, subtitulo, 80, base + 36, 19, C.papelClaro, {
    font: T.texto, weight: 'normal', align: 'left', alpha: 0.8,
  });
  espaciado(g, temporada, 80, 476, 9.4, C.aguaClaro, 2.5, 'left', {font: T.texto, weight: 'bold'});
  g.restore();
}

export function pie(g, txt, x = 32, y = 516) {
  texto(g, txt, x, y, 8.6, C.tintaSuave, {
    font: T.texto, weight: 'normal', align: 'left', alpha: 0.72,
  });
}

export function barra(g, x, y, ancho, u, color = C.ocre) {
  caja(g, x, y, ancho, 1.6, 0.8, '#00000022');
  caja(g, x, y, ancho * clamp(u), 1.6, 0.8, color);
}
