import {C, PALETAS} from './paleta.mjs';
import {
  azar, caja, degradado, elipse, forma, grano, linea, local, texto,
} from './tinta.mjs';
import {papelRecortado, pliegue, trama} from './papel.mjs';
import {kicker, rotulo} from './tipografia.mjs';

const LAGOS = {
  texcoco: 'M382 238 C410 210 470 198 530 208 C590 218 632 246 642 282 C652 318 632 350 596 366 C558 382 512 378 480 362 C444 344 414 320 400 292 C392 272 384 254 382 238 Z',
  xochimilco: 'M402 392 C424 374 462 372 492 384 C522 396 536 420 530 442 C524 464 502 476 476 474 C448 472 424 462 410 444 C398 428 394 408 402 392 Z',
  chalco: 'M548 402 C566 386 596 384 620 396 C644 408 654 432 646 452 C638 472 614 482 590 476 C566 470 548 454 544 434 C542 422 542 412 548 402 Z',
  xaltocan: 'M430 132 C446 116 474 112 496 122 C518 132 528 152 522 170 C516 188 494 198 472 192 C450 186 434 172 430 154 C428 146 428 138 430 132 Z',
  zumpango: 'M326 112 C342 98 368 96 386 106 C404 116 412 134 406 150 C400 166 380 176 360 170 C340 164 326 150 324 134 C323 126 324 118 326 112 Z',
};

function montana(g, x, y, w, h, color, borde, sombra) {
  forma(g, `M${x} ${y} L${x + w * 0.46} ${y - h} L${x + w} ${y} Z`, color, borde, 1.05);
  forma(g, `M${x + w * 0.46} ${y - h} L${x + w} ${y} L${x + w * 0.58} ${y} Z`, sombra, null, 0);
  // Hachuras de ladera.
  for (let i = 1; i < 5; i++) {
    const u = i / 6;
    linea(g, [
      [x + w * 0.46 * (1 - u) + w * 0.02, y - h * u],
      [x + w * 0.46 + w * 0.18 * u, y - h * (1 - u) * 0.32],
    ], borde, 0.45);
  }
}

function chinampa(g, x, y, w, h, giro = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(giro);
  caja(g, 0, 0, w, h, 0.8, '#7e9b5c', '#4f6744', 0.7);
  for (let i = 3; i < w; i += 5) linea(g, [[i, 1], [i, h - 1]], '#4f6744', 0.45);
  g.restore();
}

function canoa(g, x, y, s = 1, t = 0) {
  local(g, x, y, s, Math.sin(t * 0.8) * 0.02, () => {
    forma(g, 'M-22 0 Q-14 8 0 8 Q14 8 22 0 Q10 4 0 4 Q-10 4 -22 0Z', '#6c4b32', C.tinta, 1.1);
    linea(g, [[-8, 1], [8, 0]], '#c69a5d', 0.8);
    // Remo y figura.
    linea(g, [[0, 0], [1, -13]], C.tinta, 2.1);
    elipse(g, 1, -18, 4.4, 4.8, C.marfil, C.tinta, 1.1);
    forma(g, 'M-3 -14 Q1 -11 5 -14 L4 -7 L-2 -7Z', '#a64b38', C.tinta, 0.7);
    linea(g, [[5, -11], [18, 3]], C.tinta, 1.4);
    forma(g, 'M17 2 L22 5 L18 7Z', '#c48a3f', C.tinta, 0.5);
  });
}

function rosa(g, x, y, r) {
  g.save();
  g.translate(x, y);
  g.strokeStyle = C.tinta;
  g.lineWidth = 0.8;
  g.beginPath();
  g.arc(0, 0, r, 0, Math.PI * 2);
  g.stroke();
  g.beginPath();
  g.moveTo(0, -r - 4); g.lineTo(4, 0); g.lineTo(0, r + 4); g.lineTo(-4, 0); g.closePath();
  g.fillStyle = C.tinta;
  g.fill();
  texto(g, 'N', 0, -r - 8, 8, C.tinta, {font: 'Archivo', weight: 'bold'});
  g.restore();
}

function escala(g, x, y, w) {
  linea(g, [[x, y], [x + w, y]], C.tinta, 0.9);
  for (let i = 0; i <= 4; i++) {
    linea(g, [[x + w * i / 4, y], [x + w * i / 4, y + (i % 2 ? 3 : 5)]], C.tinta, 0.8);
  }
  texto(g, '50 km', x + w + 6, y + 3, 7.4, C.tintaSuave, {font: 'Archivo', weight: 'normal', align: 'left'});
}

function etiquetaLago(g, txt, x, y, sub, {
  size = 8.8, align = 'center', alpha = 0.9,
} = {}) {
  g.save();
  g.globalAlpha *= alpha;
  texto(g, txt, x, y, size, C.aguaProfunda, {font: 'Archivo', weight: 'bold', align});
  if (sub) texto(g, sub, x, y + 10.5, 6.8, C.teal, {font: 'Archivo', weight: 'normal', align});
  g.restore();
}

export function mapaValle(g, t, {
  u = 0, destacar = null, mostrarCiudad = true, titulo = 'VALLE DE MÉXICO',
  subtitulo = '1519 · CINCO LAGOS, UNA ISLA', escalaMapa = 1, desplazar = 0,
} = {}) {
  g.save();
  g.translate(480 + desplazar, 270);
  g.scale(escalaMapa, escalaMapa);
  g.translate(-480, -270);

  // Hoja de papel y sombra.
  g.save();
  g.translate(6, 9);
  caja(g, 72, 54, 816, 432, 3, '#2c211a38');
  g.restore();
  caja(g, 70, 50, 820, 436, 3, C.papelClaro, '#9c8364', 1.1);
  caja(g, 78, 58, 804, 420, 1.5, '#efe1c6', '#c3a97f', 0.6);
  grano(g, 960, 540, 0.045);

  // Ríos y acequias del fondo.
  const r = azar(1519);
  for (let i = 0; i < 15; i++) {
    const x = 120 + r() * 720, y = 90 + r() * 380;
    g.beginPath();
    g.moveTo(x, y);
    g.bezierCurveTo(x + 30, y - 14, x + 60, y + 18, x + 92 + r() * 28, y + 2);
    g.strokeStyle = '#6c9a9560';
    g.lineWidth = 0.8;
    g.stroke();
  }

  // Montañas del borde: cuatro cordilleras de papel.
  for (let i = 0; i < 8; i++) {
    montana(g, 90 + i * 94, 132 + (i % 3) * 7, 74, 38 + (i % 4) * 9, '#8aa79a', '#5e7d74', '#6f9188');
    montana(g, 120 + i * 88, 470 - (i % 2) * 5, 64, 29 + (i % 3) * 7, '#9bb2a2', '#678078', '#7d968b');
  }
  for (let i = 0; i < 4; i++) {
    montana(g, 900, 150 + i * 84, 64, 34 + (i % 3) * 6, '#8aa79a', '#5e7d74', '#6f9188');
    montana(g, 999, 180 + i * 80, 58, 28 + (i % 2) * 8, '#96ac9d', '#647d75', '#799287');
    montana(g, 48, 170 + i * 82, 54, 27 + (i % 3) * 5, '#96ac9d', '#647d75', '#799287');
  }

  // Lagos. El de Texcoco lleva el pulso del agua.
  for (const [nombre, d] of Object.entries(LAGOS)) {
    const activo = destacar === nombre;
    const pulso = activo ? 0.5 + 0.5 * Math.sin(t * 1.5) : 0;
    if (activo) {
      g.save();
      g.globalAlpha = 0.18 + pulso * 0.1;
      forma(g, d, C.aguaClaro);
      g.restore();
    }
    forma(g, d, nombre === 'texcoco' ? '#7fb2ae' : '#8dbab3', '#4b7d7d', 1.35);
    // Ondas interiores.
    for (let k = 0; k < 4; k++) {
      const yy = 250 + k * 22 + (nombre === 'xochimilco' ? 150 : nombre === 'chalco' ? 160 : 0);
      g.save();
      g.globalAlpha = 0.3;
      g.beginPath();
      g.moveTo(405, yy);
      for (let x = 0; x <= 210; x += 10) {
        g.lineTo(405 + x, yy + Math.sin((x + t * 18) * 0.09) * 1.6);
      }
      g.strokeStyle = '#e8f2e5';
      g.lineWidth = 0.75;
      g.stroke();
      g.restore();
    }
  }

  // Chinampas al sur.
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 3; j++) {
      chinampa(g, 392 + i * 16 + j * 4, 420 + j * 13, 12, 8, -0.12 + j * 0.05);
    }
  }

  if (mostrarCiudad) {
    // Calzadas y ciudad sobre la isla.
    const cx = 520, cy = 326;
    for (const [x, y] of [[430, 270], [620, 270], [438, 390], [610, 390]]) {
      linea(g, [[cx, cy], [x, y]], '#6e573e', 2.1);
      linea(g, [[cx, cy], [x, y]], '#d9c49d', 0.8);
    }
    elipse(g, cx, cy, 42, 26, '#d7bd8d', '#7d6548', 1.2);
    // Isla y traza.
    const urb = azar(1325);
    for (let i = 0; i < 18; i++) {
      const a = urb() * Math.PI * 2, rr = urb() * 0.8;
      const x = cx + Math.cos(a) * 37 * rr, y = cy + Math.sin(a) * 22 * rr;
      caja(g, x, y, 4 + urb() * 5, 3 + urb() * 3, 0.4, urb() > 0.5 ? '#f0dfbd' : '#c7a978', '#8b6d4d', 0.45);
    }
    // Templo mayor.
    caja(g, cx - 7, cy - 12, 14, 9, 0.5, '#b98252', '#7d5638', 0.8);
    forma(g, 'M' + (cx - 5) + ' ' + (cy - 12) + ' L' + cx + ' ' + (cy - 19) + ' L' + (cx + 5) + ' ' + (cy - 12) + 'Z', '#d3a56b', '#865f3f', 0.6);
    etiquetaLago(g, 'TENOCHTITLAN', cx, cy + 42, 'LA ISLA', {size: 8.2});
    canoa(g, 575, 350, 1.15, t);
  }

  // Rótulos de los lagos.
  etiquetaLago(g, 'TEXCOCO', 534, 252, 'EL LAGO SALADO');
  etiquetaLago(g, 'XOCHIMILCO', 468, 438, 'CHINAMPAS');
  etiquetaLago(g, 'CHALCO', 596, 442, null);
  etiquetaLago(g, 'XALTOCAN', 476, 158, null);
  etiquetaLago(g, 'ZUMPANGO', 366, 138, null);

  // Título y pie del mapa.
  kicker(g, titulo, 96, 92, {size: 9.5, color: C.ladrillo, tracking: 3.2});
  texto(g, subtitulo, 96, 110, 15.5, C.tinta, {font: 'Fraunces', weight: '600', align: 'left'});
  linea(g, [[96, 120], [330, 120]], '#9e835d', 0.8);
  rosa(g, 822, 108, 21);
  escala(g, 94, 466, 86);
  texto(g, 'Dibujo esquemático. No es un mapa de precisión.', 96, 486, 6.8, '#6f5b45', {
    font: 'Archivo', weight: 'normal', align: 'left',
  });

  // Pliegues del papel.
  pliegue(g, 480, 58, 480, 478, '#6f583e22');
  pliegue(g, 78, 268, 882, 268, '#6f583e18');
  g.restore();
}

export function mapaModerna(g, t, {u = 0} = {}) {
  // Placeholder para el mapa de la ciudad actual. Se completará en el acto 3.
  g.save();
  caja(g, 160, 90, 640, 380, 2, '#e9dcc4', '#9c8364', 1);
  trama(g, 180, 110, 600, 340, 12, '#3c3c3c22', 0.7);
  texto(g, 'MAPA DE LA CIUDAD', 480, 280, 22, C.tinta, {font: 'Archivo', weight: 'bold'});
  g.restore();
}
