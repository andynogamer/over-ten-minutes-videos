import {C} from './paleta.mjs';
import {
  azar, caja, degradado, elipse, forma, grano, linea, local, mix, paso, texto,
} from './tinta.mjs';
import {etiqueta, pliegue, trama} from './papel.mjs';
import {kicker, rotulo} from './tipografia.mjs';

const LAGOS = {
  texcoco: 'M352 226 C382 190 456 178 526 192 C596 206 650 246 662 292 C674 338 648 378 596 392 C544 406 480 396 438 368 C396 340 364 302 354 264 C350 250 350 238 352 226 Z',
  xochimilco: 'M384 398 C414 376 464 376 496 394 C528 412 536 448 512 464 C488 480 442 474 416 454 C392 436 372 416 384 398 Z',
  chalco: 'M560 404 C590 386 632 392 654 416 C676 440 666 470 634 480 C602 490 566 474 556 448 C548 430 550 414 560 404 Z',
  xaltocan: 'M426 128 C446 108 486 108 508 126 C530 144 526 172 500 184 C474 196 438 186 428 164 C422 152 422 138 426 128 Z',
  zumpango: 'M314 108 C334 92 370 94 388 112 C406 130 402 154 382 166 C362 178 330 170 320 150 C312 136 310 118 314 108 Z',
};

function cordillera(g, base, alto, color, borde, seed, alpha = 1) {
  const r = azar(seed);
  g.save();
  g.globalAlpha *= alpha;
  g.beginPath();
  g.moveTo(-20, base);
  let x = -20;
  while (x < 980) {
    const w = 60 + r() * 80, h = alto * (0.45 + r() * 0.7);
    g.lineTo(x + w * 0.5, base - h);
    g.lineTo(x + w, base - h * (0.1 + r() * 0.12));
    x += w;
  }
  g.lineTo(980, base + 40);
  g.lineTo(-20, base + 40);
  g.closePath();
  g.fillStyle = color;
  g.fill();
  g.strokeStyle = borde;
  g.lineWidth = 0.8;
  g.stroke();
  // Hachuras de ladera.
  g.save();
  g.clip();
  for (let i = 0; i < 55; i++) {
    const xx = -20 + r() * 1000, yy = base - r() * alto;
    linea(g, [[xx, yy], [xx + 10 + r() * 22, yy - 3 - r() * 8]], borde + '55', 0.55);
  }
  g.restore();
  g.restore();
}

function nieve(g, x, y, s = 1) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  forma(g, 'M-18 0 L-8 -12 L-2 -4 L6 -14 L18 0 L8 2 L2 -2 L-6 3Z', '#f6ecd8', '#b9a98d', 0.6);
  g.restore();
}

function agua(g, d, t, {dulce = false, activo = false} = {}) {
  const base = dulce ? '#77b0ad' : '#6ea7aa';
  forma(g, d, base, '#3e6f72', 1.25);
  g.save();
  g.clip(new Path2D(d));
  // Lavado interior y ondas.
  caja(g, 0, 0, 960, 540, 0, degradado(g, 300, 180, 500, 420, '#a8d0c8', base, '#4a858b'));
  for (let i = 0; i < 16; i++) {
    const y = 180 + i * 14;
    g.beginPath();
    g.moveTo(300, y);
    for (let x = 0; x <= 380; x += 12) {
      g.lineTo(300 + x, y + Math.sin((x + t * 12) * 0.045 + i) * 1.2);
    }
    g.strokeStyle = i % 3 ? '#e8f3e455' : '#f6f8ea77';
    g.lineWidth = 0.7;
    g.stroke();
  }
  // Juncos y espadañas en los bordes.
  const r = azar(77);
  for (let i = 0; i < 26; i++) {
    const x = 300 + r() * 380, y = 190 + r() * 240;
    linea(g, [[x, y], [x + 2 + r() * 3, y - 6 - r() * 9]], '#3f5f4b', 0.8);
    if (r() > 0.7) elipse(g, x + 2, y - 8 - r() * 5, 1.2, 2.6, '#7b6b42');
  }
  if (activo) {
    g.globalAlpha = 0.16 + 0.08 * Math.sin(t * 1.6);
    forma(g, d, '#d8efe2');
  }
  g.restore();
  // Orilla doble.
  forma(g, d, null, '#2f5d61', 2.2);
  g.save();
  g.globalAlpha = 0.5;
  forma(g, d, null, '#dcebdd', 0.8);
  g.restore();
}

function chinampa(g, x, y, w, h, giro = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(giro);
  caja(g, 0, 0, w, h, 0.6, '#7d9758', '#4c6340', 0.75);
  for (let i = 3; i < w; i += 5) linea(g, [[i, 1], [i, h - 1]], '#4c6340', 0.4);
  for (let i = 0; i < 4; i++) {
    linea(g, [[2 + i * 4, h - 1], [3 + i * 4, h - 5]], '#4c6340', 0.6);
  }
  g.restore();
}

function canoa(g, x, y, s = 1, t = 0) {
  local(g, x, y, s, Math.sin(t * 0.8) * 0.02, () => {
    forma(g, 'M-20 0 Q-13 7 0 7 Q13 7 20 0 Q9 4 0 4 Q-9 4 -20 0Z', '#6c4b32', '#3f2e22', 1);
    linea(g, [[-7, 1], [7, 0]], '#c69a5d', 0.7);
    linea(g, [[0, 0], [1, -11]], C.tinta, 1.9);
    elipse(g, 1, -16, 4.2, 4.6, C.marfil, C.tinta, 1);
    forma(g, 'M-3 -13 Q1 -10 5 -13 L4 -7 L-2 -7Z', '#a64b38', C.tinta, 0.6);
    linea(g, [[5, -10], [16, 3]], C.tinta, 1.2);
    forma(g, 'M15 2 L20 4 L16 6Z', '#c48a3f', C.tinta, 0.5);
  });
}

function rosa(g, x, y, r) {
  g.save();
  g.translate(x, y);
  g.strokeStyle = '#5b4834';
  g.lineWidth = 0.8;
  g.beginPath();
  g.arc(0, 0, r, 0, Math.PI * 2);
  g.stroke();
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    linea(g, [[Math.cos(a) * (r + 3), Math.sin(a) * (r + 3)], [Math.cos(a) * (r - 2), Math.sin(a) * (r - 2)]], '#5b4834', 0.5);
  }
  g.beginPath();
  g.moveTo(0, -r - 8); g.lineTo(5, 0); g.lineTo(0, r + 8); g.lineTo(-5, 0); g.closePath();
  g.fillStyle = '#5b4834';
  g.fill();
  texto(g, 'N', 0, -r - 12, 8, '#5b4834', {font: 'Archivo', weight: 'bold'});
  g.restore();
}

function escala(g, x, y, w) {
  linea(g, [[x, y], [x + w, y]], '#5b4834', 0.9);
  for (let i = 0; i <= 4; i++) {
    linea(g, [[x + w * i / 4, y], [x + w * i / 4, y + (i % 2 ? 3 : 5)]], '#5b4834', 0.8);
  }
  texto(g, '50 km', x + w + 6, y + 3, 7, '#5b4834', {font: 'Archivo', weight: 'normal', align: 'left'});
}

function leyenda(g) {
  caja(g, 66, 424, 166, 78, 2, '#f4e7cc', '#8f7657', 0.8);
  texto(g, 'LEYENDA', 76, 438, 7.5, '#7a5b3b', {font: 'Archivo', weight: 'bold', align: 'left'});
  const filas = [
    ['#7fb2ae', 'Agua dulce'],
    ['#5e9298', 'Agua salada'],
    ['#7d9758', 'Chinampa'],
    ['#8a6a4d', 'Calzada'],
  ];
  filas.forEach(([col, txt], i) => {
    const y = 450 + i * 12;
    caja(g, 76, y - 5, 12, 7, 0.8, col, '#5b4834', 0.4);
    texto(g, txt, 94, y + 1, 7.2, '#5b4834', {font: 'Archivo', weight: 'normal', align: 'left'});
  });
}

export function mapaValle(g, t, {
  u = 0, destacar = null, mostrarCiudad = true,
  titulo = 'VALLE DE MÉXICO', subtitulo = '1519 · CINCO LAGOS, UNA ISLA',
  escalaMapa = 1, desplazar = 0,
} = {}) {
  const r = azar(1519);
  g.save();
  g.translate(480 + desplazar, 270);
  g.scale(escalaMapa, escalaMapa);
  g.translate(-480, -270);

  // Hoja y sombra.
  g.save();
  g.translate(8, 12);
  caja(g, 34, 26, 892, 490, 3, '#2c211a42');
  g.restore();
  caja(g, 32, 22, 896, 494, 3, '#f2e3c6', '#9c8364', 1.1);
  caja(g, 42, 32, 876, 474, 1.5, '#ecdcbd', '#c3a97f', 0.6);
  grano(g, 960, 540, 0.04);

  // Graticula tenue.
  g.save();
  g.globalAlpha = 0.16;
  for (let x = 80; x < 900; x += 60) linea(g, [[x, 40], [x, 500]], '#8b6b4b', 0.4);
  for (let y = 60; y < 500; y += 60) linea(g, [[50, y], [900, y]], '#8b6b4b', 0.4);
  g.restore();

  // Sierras del borde: sólo siluetas de picos, sin cubrir el valle.
  for (let i = 0; i < 11; i++) {
    const x = 30 + i * 86 + (i % 2) * 12, base = 158, w = 78 + (i % 3) * 18, h = 42 + (i % 4) * 21;
    forma(g, `M${x} ${base} L${x + w * .46} ${base - h} L${x + w} ${base}Z`, '#8fa99b', '#627e71', 0.9);
    forma(g, `M${x + w * .46} ${base - h} L${x + w} ${base} L${x + w * .58} ${base}Z`, '#789486', null, 0);
    if (h > 70) {
      forma(g, `M${x + w * .46} ${base - h} L${x + w * .53} ${base - h * .82} L${x + w * .47} ${base - h * .88} L${x + w * .42} ${base - h * .8}Z`, '#f6ecd8', null, 0);
    }
  }
  for (let i = 0; i < 8; i++) {
    const x = 40 + i * 118, base = 500, w = 90, h = 38 + (i % 3) * 16;
    forma(g, `M${x} ${base} L${x + w * .5} ${base - h} L${x + w} ${base}Z`, '#a2b7a7', '#769083', 0.7);
  }

  // Ríos que bajan de las sierras.
  for (let i = 0; i < 10; i++) {
    const x0 = 90 + r() * 780, y0 = 150 + r() * 50;
    g.beginPath();
    g.moveTo(x0, y0);
    g.bezierCurveTo(x0 + 18, y0 + 40, x0 - 24, y0 + 80, x0 + 8, y0 + 120);
    g.strokeStyle = '#5c8f9066';
    g.lineWidth = 0.65;
    g.stroke();
  }

  // Lagos.
  agua(g, LAGOS.zumpango, t, {dulce: true});
  agua(g, LAGOS.xaltocan, t, {dulce: false});
  agua(g, LAGOS.texcoco, t, {dulce: false, activo: destacar === 'texcoco'});
  agua(g, LAGOS.xochimilco, t, {dulce: true});
  agua(g, LAGOS.chalco, t, {dulce: true});

  // Chinampas del sur.
  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < 3; j++) {
      chinampa(g, 388 + i * 15 + j * 3, 430 + j * 12, 12, 8, -0.14 + j * 0.07);
    }
  }
  for (let i = 0; i < 4; i++) {
    chinampa(g, 570 + i * 14, 440 + (i % 2) * 8, 11, 7, 0.1);
  }

  if (mostrarCiudad) {
    const cx = 514, cy = 316;
    // Calzadas.
    for (const [x, y] of [[402, 258], [628, 262], [420, 386], [618, 382]]) {
      linea(g, [[cx, cy], [x, y]], '#8a6a4d', 3.2);
      linea(g, [[cx, cy], [x, y]], '#d7bd8d', 1.4);
      for (let k = 0.15; k < 0.9; k += 0.12) {
        elipse(g, mix(cx, x, k), mix(cy, y, k), 1.2, 1.2, '#5e4632');
      }
    }
    // Isla, traza y templo.
    elipse(g, cx, cy, 45, 28, '#d7bd8d', '#6f553c', 1.4);
    elipse(g, cx, cy, 42, 25, null, '#a9895f', 0.6);
    for (let i = 0; i < 34; i++) {
      const a = r() * Math.PI * 2, rr = Math.sqrt(r()) * 0.9;
      const x = cx + Math.cos(a) * 38 * rr, y = cy + Math.sin(a) * 22 * rr;
      caja(g, x, y, 3 + r() * 5, 2.5 + r() * 3, 0.3, r() > 0.5 ? '#f0dfbd' : '#c7a978', '#8b6d4d', 0.4);
    }
    caja(g, cx - 8, cy - 14, 16, 10, 0.5, '#b98252', '#7d5638', 0.9);
    forma(g, 'M' + (cx - 6) + ' ' + (cy - 14) + ' L' + cx + ' ' + (cy - 22) + ' L' + (cx + 6) + ' ' + (cy - 14) + 'Z', '#d3a56b', '#865f3f', 0.6);
    linea(g, [[cx, -1 + cy - 22], [cx, cy - 28]], '#6e4a37', 0.8);
    // Canoas.
    canoa(g, 566, 342, 1, t);
    canoa(g, 466, 286, 0.8, t + 1);
    canoa(g, 572, 288, 0.7, t + 2);
    // Rótulo con línea.
    linea(g, [[cx + 8, cy + 28], [cx + 28, cy + 58]], '#6f553c', 0.8);
    texto(g, 'TENOCHTITLAN', cx + 30, cy + 62, 9, '#4a3827', {font: 'Archivo', weight: 'bold', align: 'left'});
    texto(g, 'LA ISLA', cx + 30, cy + 72, 6.4, '#7a5b3b', {font: 'Archivo', weight: 'normal', align: 'left'});
  }

  // Nombres de los lagos.
  const nombres = [
    ['TEXCOCO', 536, 256, 'EL LAGO SALADO'],
    ['XOCHIMILCO', 448, 414, 'CHINAMPAS'],
    ['CHALCO', 598, 438, null],
    ['XALTOCAN', 474, 150, null],
    ['ZUMPANGO', 354, 132, null],
  ];
  for (const [n, x, y, sub] of nombres) {
    texto(g, n, x, y, 8.8, '#2f5d61', {font: 'Archivo', weight: 'bold', align: 'center'});
    if (sub) texto(g, sub, x, y + 10, 6.4, '#4f7b78', {font: 'Archivo', weight: 'normal', align: 'center'});
  }

  // Cartela del título.
  caja(g, 66, 66, 300, 62, 1.5, '#f4e7cc', '#8f7657', 0.8);
  kicker(g, titulo, 78, 84, {size: 8.6, color: C.ladrillo, tracking: 3});
  texto(g, subtitulo, 78, 104, 14, '#4a3827', {font: 'Fraunces', weight: '600', align: 'left'});
  linea(g, [[78, 112], [300, 112]], '#a98b66', 0.6);
  texto(g, 'Códice esquemático', 78, 122, 6.6, '#7a5b3b', {font: 'Archivo', weight: 'normal', align: 'left'});

  // Rosa de los vientos y escala.
  rosa(g, 844, 90, 26);
  escala(g, 64, 508, 80);
  texto(g, 'Dibujo esquemático. No es un mapa de precisión.', 64, 520, 6.2, '#6f5b45', {
    font: 'Archivo', weight: 'normal', align: 'left',
  });

  leyenda(g);
  // Pliegues y manchas.
  pliegue(g, 480, 32, 480, 506, '#6f583e1c');
  pliegue(g, 42, 270, 918, 270, '#6f583e14');
  for (let i = 0; i < 5; i++) {
    g.save();
    g.globalAlpha = 0.05;
    elipse(g, 80 + r() * 800, 60 + r() * 420, 20 + r() * 50, 8 + r() * 20, '#7a4b2a');
    g.restore();
  }
  g.restore();
}
