import {C, PALETAS} from '../../../motor/paleta.mjs';
import {
  azar, caja, clamp, degradado, elipse, espaciado, forma, grano, linea, local,
  mix, paso, texto,
} from '../../../motor/tinta.mjs';
import {actor} from '../../../motor/reparto.mjs';
import {mapaValle} from '../../../motor/mapa2.mjs';
import {corte as corteValle} from '../../../motor/corte.mjs';
import {etiqueta, lineaTemblor, papelRecortado, pliegue, trama} from '../../../motor/papel.mjs';
import {kicker, parrafoAmplio, pie, rotulo, tarjetaCapitulo, tarjetaTitulo, titulo as tituloTexto} from '../../../motor/tipografia.mjs';

function nube(g, x, y, s, color = '#fff4d9aa') {
  local(g, x, y, s, 0, () => {
    forma(g, 'M-70 2 Q-58 -8 -42 -4 Q-34 -15 -22 -10 Q-8 -28 4 -15 Q20 -28 34 -11 Q46 -13 53 -5 Q66 -4 72 2 Q20 6 -70 2Z', color);
  });
}

function montana(g, x, base, ancho, alto, color, borde, sombra) {
  forma(g, `M${x} ${base} L${x + ancho * .42} ${base - alto} L${x + ancho * .52} ${base - alto * .86} L${x + ancho * .62} ${base - alto * .96} L${x + ancho} ${base}Z`,
    color, borde, 1.15);
  forma(g, `M${x + ancho * .52} ${base - alto * .86} L${x + ancho * .62} ${base - alto * .96} L${x + ancho} ${base} L${x + ancho * .54} ${base}Z`,
    sombra, null, 0);
  // Nieve.
  forma(g, `M${x + ancho * .42} ${base - alto} L${x + ancho * .52} ${base - alto * .86} L${x + ancho * .46} ${base - alto * .82} L${x + ancho * .38} ${base - alto * .9}Z`,
    '#f7ecd8', null, 0);
}

function tejado(g, x, y, w, h, color, borde, r = 0.5) {
  caja(g, x, y - h, w, h, 0, color, borde, 0.9);
  // Sombra lateral y cornisa.
  g.save();
  g.globalAlpha = 0.13;
  caja(g, x, y - h, w * 0.28, h, 0, '#2b211a');
  g.restore();
  linea(g, [[x - 2, y - h], [x + w + 2, y - h]], borde, 1.1);
  forma(g, `M${x - 5} ${y - h} L${x + w * .5} ${y - h - 13} L${x + w + 5} ${y - h}Z`, '#8d5a45', borde, 1);
  // Tejas.
  for (let i = 6; i < w; i += 7) linea(g, [[x + i, y - h - 1], [x + i - 2, y - h - 10]], '#6f4637', 0.45);
  // Ventanas y puerta.
  const cols = Math.max(1, Math.floor((w - 6) / 9));
  for (let i = 0; i < cols; i++) {
    const wx = x + 5 + i * 9;
    caja(g, wx, y - h + 8, 4, 6, 0.4, '#f0d9a8', '#7b624b', 0.45);
    if (h > 50) caja(g, wx, y - h + 20, 4, 6, 0.4, r > 0.5 ? '#f0d9a8' : '#c9ae82', '#7b624b', 0.45);
  }
  caja(g, x + w * 0.42, y - 15, 8, 15, 0.5, '#5b4332', '#4c372a', 0.6);
  // Tinaco o chimenea.
  if (r > 0.55) {
    caja(g, x + w * 0.68, y - h - 22, 7, 9, 1, '#8d8f83', '#5f6158', 0.6);
    linea(g, [[x + w * 0.68 + 3.5, y - h - 13], [x + w * 0.68 + 3.5, y - h - 9]], '#5f6158', 0.6);
  } else if (r > 0.3) {
    caja(g, x + w * 0.18, y - h - 20, 3.5, 20, 0, '#8a6b58', '#5f483b', 0.5);
  }
}

export function catedralFachada(g, x, base, s = 1, hund = 0, grieta = 0, t = 0) {
  g.save();
  g.translate(x, base + hund);
  g.rotate(-0.012 - grieta * 0.009);
  g.scale(s, s);
  const piedra = '#d9c39b';
  const piedraOscura = '#b29571';
  const borde = '#5f4a39';

  // Cuerpo principal.
  caja(g, -104, -164, 208, 164, 1, piedra, borde, 1.35);
  // Capillas laterales, más bajas y en sombra.
  for (const lado of [-1, 1]) {
    const x0 = lado < 0 ? -142 : 104;
    caja(g, x0, -118, 38, 118, 1, '#c9ad86', borde, 1.2);
    elipse(g, x0 + 19, -118, 19, 9, '#b3956f', borde, 0.9);
    for (let i = 0; i < 3; i++) {
      caja(g, x0 + 6 + i * 11, -96, 6, 20, 3, '#6b5544', borde, 0.65);
    }
    linea(g, [[x0 + 19, -126], [x0 + 19, -136]], borde, 0.9);
    forma(g, `M${x0 + 15} -134 L${x0 + 23} -134 L${x0 + 23} -137 L${x0 + 15} -137Z`, '#c48a3f');
  }
  // Nave central, más alta.
  caja(g, -48, -212, 96, 212, 1, '#e0cba2', borde, 1.25);
  // Cúpula.
  elipse(g, 0, -218, 35, 24, '#c9ad80', borde, 1.2);
  forma(g, 'M-35 -218 Q0 -252 35 -218Z', '#b08a60', borde, 1.15);
  linea(g, [[0, -250], [0, -266]], borde, 1.3);
  forma(g, 'M1 -266 L13 -261 L1 -257Z', '#c48a3f', borde, 0.6);
  // Frontón central y reloj, por delante de la cúpula.
  forma(g, 'M-58 -212 L0 -244 L58 -212Z', '#d4b98f', borde, 1.15);
  forma(g, 'M-46 -213 L0 -238 L46 -213Z', '#bfa078', borde, 0.55);
  elipse(g, 0, -224, 7.5, 7.5, '#7d674e', borde, 0.8);
  elipse(g, 0, -224, 5.2, 5.2, '#e7d4ac', borde, 0.5);
  linea(g, [[0, -224], [0, -228]], borde, 0.8);
  linea(g, [[0, -224], [2.6, -223]], borde, 0.8);
  linea(g, [[0, -244], [0, -252]], borde, 1.1);
  forma(g, 'M-2.5 -249 L2.5 -249 L2.5 -252 L-2.5 -252Z', '#c48a3f');

  // Torres.
  for (const tx of [-80, 44]) {
    caja(g, tx, -286, 36, 286, 1, '#e2cca1', borde, 1.35);
    // Cuerpo de campanas: dos arcos de medio punto con campana.
    caja(g, tx + 4, -274, 28, 44, 4, '#6f5b45', borde, 0.8);
    for (let i = 0; i < 2; i++) {
      const ax = tx + 7 + i * 12, ay = -266;
      forma(g, `M${ax} ${ay + 24} L${ax} ${ay + 9} Q${ax + 5} ${ay - 5} ${ax + 10} ${ay + 9} L${ax + 10} ${ay + 24}Z`,
        '#3f342b', '#59483a', 0.6);
      forma(g, `M${ax + 2} ${ay + 21} L${ax + 2} ${ay + 11} Q${ax + 5} ${ay + 2} ${ax + 8} ${ay + 11} L${ax + 8} ${ay + 21}Z`,
        '#8a6b4d', null, 0);
      forma(g, `M${ax + 3.5} ${ay + 16} L${ax + 6.5} ${ay + 16} L${ax + 7} ${ay + 8} L${ax + 3} ${ay + 8}Z`,
        '#c48a3f', '#5f4835', 0.45);
      linea(g, [[ax + 5, ay + 8], [ax + 5, ay + 5]], '#5f4835', 0.5);
    }
    // Reloj.
    const relojY = -208;
    elipse(g, tx + 18, relojY, 10.5, 10.5, '#efe0bd', borde, 0.9);
    elipse(g, tx + 18, relojY, 8.2, 8.2, '#d6bf96', borde, 0.5);
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      elipse(g, tx + 18 + Math.cos(a) * 6.6, relojY + Math.sin(a) * 6.6, 0.55, 0.55, '#6b5540');
    }
    linea(g, [[tx + 18, relojY], [tx + 18, relojY - 5.5]], '#4f3f31', 0.9);
    linea(g, [[tx + 18, relojY], [tx + 21, relojY + 1.5]], '#4f3f31', 0.9);
    // Remate y cruz.
    forma(g, `M${tx - 3} -286 L${tx + 18} -330 L${tx + 39} -286Z`, '#b98762', borde, 1.15);
    forma(g, `M${tx + 4} -290 L${tx + 18} -322 L${tx + 32} -290Z`, '#c99d73', borde, 0.4);
    linea(g, [[tx + 18, -330], [tx + 18, -344]], borde, 1.2);
    forma(g, `M${tx + 15} -338 L${tx + 21} -338 L${tx + 21} -341 L${tx + 15} -341Z`, '#c48a3f');
    // Ventanas.
    for (let i = 0; i < 2; i++) {
      caja(g, tx + 9, -178 + i * 34, 18, 22, 9, '#5b4a3c', borde, 0.7);
      linea(g, [[tx + 18, -178 + i * 34], [tx + 18, -156 + i * 34]], '#8d7558', 0.8);
    }
  }

  // Portada central: columnas, puerta y rosetón.
  caja(g, -30, -142, 60, 68, 0.5, '#cbb086', borde, 0.9);
  caja(g, -16, -96, 32, 96, 0, '#5d4230', borde, 1.1);
  forma(g, 'M-16 -96 Q0 -118 16 -96Z', '#7a5a3e', borde, 0.8);
  linea(g, [[0, -110], [0, -2]], '#4a3528', 1.4);
  for (const cx of [-40, 33]) {
    caja(g, cx, -142, 7, 142, 0.5, '#e8d4ad', borde, 0.8);
    caja(g, cx - 1.5, -142, 10, 4, 0.5, '#cbb086', borde, 0.5);
    caja(g, cx - 2, -8, 11, 8, 0.5, '#b3956f', borde, 0.6);
    for (let k = 2; k < 6; k += 3) linea(g, [[cx + k, -136], [cx + k, -14]], '#b99a7255', 0.4);
  }
  // Hornacinas con figuras.
  for (const [nx, lado] of [[-84, -1], [-64, 1], [64, -1], [84, 1]]) {
    forma(g, `M${nx - 7} -104 L${nx - 7} -116 Q${nx} -128 ${nx + 7} -116 L${nx + 7} -104Z`, '#6f5a46', borde, 0.7);
    elipse(g, nx, -112, 2.4, 2.6, '#d9c39b');
    forma(g, `M${nx - 3} -109 Q${nx} -113 ${nx + 3} -109 L${nx + 3} -104 L${nx - 3} -104Z`, '#d9c39b');
  }
  // Rosetón.
  elipse(g, 0, -174, 17, 17, '#7d674e', borde, 1);
  elipse(g, 0, -174, 11, 11, '#c48a3f', borde, 0.6);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    linea(g, [[0, -174], [Math.cos(a) * 10, -174 + Math.sin(a) * 10]], '#6a4d36', 0.6);
  }
  // Balconada y cornisas.
  for (const y of [-164, -131, -96, -60]) {
    linea(g, [[-106, y], [106, y]], borde, 1.2);
    linea(g, [[-106, y - 2], [106, y - 2]], '#f1ddb5', 0.5);
    linea(g, [[-106, y + 2], [106, y + 2]], '#7d6047', 0.55);
  }
  // Balustre de la azotea.
  for (let bx = -100; bx <= 100; bx += 7) {
    caja(g, bx, -171, 2.2, 7, 1, '#d6bd94', borde, 0.35);
  }
  linea(g, [[-106, -171], [106, -171]], borde, 0.7);
  // Sillería: juntas horizontales y verticales alternadas.
  for (let y = -156; y < 0; y += 9) {
    linea(g, [[-104, y], [104, y]], '#8f74561c', 0.5);
    const offset = (Math.round((y + 156) / 9) % 2) * 11;
    for (let x = -104 + offset; x < 104; x += 22) {
      linea(g, [[x, y], [x, y + 9]], '#8f745612', 0.4);
    }
  }
  // Sombras de los vanos.
  g.save();
  g.globalAlpha = 0.18;
  caja(g, -16, -96, 8, 96, 0, '#2c211a');
  caja(g, -40, -142, 2, 142, 0, '#2c211a');
  caja(g, 34, -142, 2, 142, 0, '#2c211a');
  g.restore();
  // Grietas.
  if (grieta > 0.03) {
    g.save();
    g.globalAlpha = Math.min(1, grieta);
    lineaTemblor(g, -72, -286, -66, -240, '#3b2f26', 1.4, 81);
    lineaTemblor(g, -66, -240, -74, -196, '#3b2f26', 1.2, 82);
    lineaTemblor(g, -74, -196, -68, -160, '#3b2f26', 0.9, 83);
    g.restore();
  }
  // Polvo que cae de la cornisa.
  for (let i = 0; i < 7; i++) {
    const f = (t * 0.22 + i * 0.137) % 1;
    const px = -96 + i * 14, py = -96 + f * 116;
    g.save();
    g.globalAlpha = (1 - f) * 0.55;
    elipse(g, px, py, 0.9, 0.9, '#e8d4ad');
    g.restore();
  }
  g.restore();
}

export function catedral(g, t, e, m) {
  const u = m.u;
  const hund = 4.5 * paso(0.04, 0.9, u);
  const grieta = paso(0.16, 0.96, u);
  const r = azar(101);

  // Cielo de papel.
  caja(g, 0, 0, 960, 540, 0, degradado(g, 0, 0, 0, 360, '#f8e6c6', '#ecd2a9', '#ddbd91'));
  const halo = g.createRadialGradient(748, 104, 5, 748, 104, 150);
  halo.addColorStop(0, '#fff2c4cc');
  halo.addColorStop(1, '#fff2c400');
  g.fillStyle = halo;
  g.fillRect(600, -40, 300, 300);
  elipse(g, 748, 104, 28, 28, '#ffe9ae', '#d4ae6d', 0.8);
  for (let i = 0; i < 4; i++) {
    nube(g, 120 + i * 210 + Math.sin(t * 0.05 + i) * 18, 96 + (i % 2) * 34, 0.7 + i * 0.08);
  }
  // Aves de papel.
  for (let i = 0; i < 6; i++) {
    const x = 160 + i * 118 + Math.sin(t * 0.09 + i) * 14, y = 150 + (i % 3) * 22;
    g.save();
    g.globalAlpha = 0.45;
    linea(g, [[x - 5, y], [x, y - 3], [x + 5, y]], '#4f5f56', 0.9);
    g.restore();
  }

  // Cordilleras: tres capas de papel para dar profundidad.
  forma(g, 'M-20 306 L70 214 L138 274 L226 190 L318 270 L410 206 L500 278 L610 212 L700 272 L812 204 L900 268 L990 218 L990 360 L-20 360Z',
    '#a9bdaf', '#7e998c', 0.95);
  forma(g, 'M-20 328 L86 262 L158 310 L248 238 L340 306 L438 252 L530 312 L640 258 L736 310 L842 246 L936 304 L990 266 L990 374 L-20 374Z',
    '#89a69a', '#668277', 1.05);
  // Ciudad media, con azoteas, tinacos y cúpulas.
  const r2 = azar(77);
  for (let x = -40; x < 1000; x += 36 + r2() * 26) {
    const w = 26 + r2() * 38, h = 38 + r2() * 56, y = 378 + (r2() > 0.7 ? 5 : 0);
    tejado(g, x, y, w, h, r2() > 0.5 ? '#b98862' : r2() > 0.5 ? '#c79c72' : '#a97b5d', '#6e5541', r2());
  }
  // Cúpulas y pretiles.
  for (let i = 0; i < 5; i++) {
    const x = 70 + i * 220;
    caja(g, x - 4, 330, 8, 14, 1, '#c9ad86', '#6e4a37', 0.9);
    elipse(g, x, 326, 16, 11, '#b07352', '#6e4a37', 1);
    linea(g, [[x, 314], [x, 302]], '#6e4a37', 1.1);
    forma(g, 'M0 0 L7 2 L0 4Z', '#c48a3f', '#6e4a37', 0.5);
  }
  // Edificios cercanos que enmarcan la plaza.
  for (const [x, w, h, col] of [[-90, 120, 118, '#a9775b'], [820, 140, 128, '#a9775b']]) {
    tejado(g, x, 436, w, h, col, '#5f4637', 0.7);
    g.save();
    g.globalAlpha = 0.18;
    caja(g, x, 436 - h, w, h, 0, '#2b211a');
    g.restore();
  }

  // Plaza y catedral.
  caja(g, -20, 436, 1000, 120, 0, degradado(g, 0, 436, 0, 540, '#c9ab83', '#ad8d69'));
  // Losas en perspectiva.
  for (let i = 0; i < 16; i++) {
    const y = 444 + i * i * 0.42 + i * 4.4;
    linea(g, [[-20, y], [980, y]], i % 2 ? '#a5846055' : '#e4cda466', 0.75);
  }
  for (let i = -8; i <= 16; i++) {
    linea(g, [[480 + i * 34, 436], [480 + i * 112, 540]], '#9d7c5b55', 0.75);
  }
  // Sombra alargada de la catedral.
  g.save();
  g.globalAlpha = 0.14;
  forma(g, 'M360 438 L600 438 L420 540 L140 540Z', '#3b2b20');
  g.restore();
  g.save();
  g.globalAlpha = 0.2;
  elipse(g, 480, 442, 172, 11, '#2f241c');
  g.restore();
  catedralFachada(g, 480, 438, 1.02, hund, grieta, t);

  // Farolas de hierro.
  for (const lx of [172, 788]) {
    linea(g, [[lx, 438], [lx, 330]], '#4c4238', 2.1);
    linea(g, [[lx, 438], [lx - 7, 446]], '#4c4238', 2.1);
    linea(g, [[lx, 438], [lx + 7, 446]], '#4c4238', 2.1);
    forma(g, `M${lx} 330 L${lx - 7} 316 L${lx + 7} 316Z`, '#4c4238', '#2f2922', 1);
    const halo = g.createRadialGradient(lx, 324, 1, lx, 324, 34);
    halo.addColorStop(0, '#ffe6a577');
    halo.addColorStop(1, '#ffe6a500');
    g.fillStyle = halo;
    g.fillRect(lx - 40, 284, 80, 80);
    caja(g, lx - 3.5, 316, 7, 10, 0.5, '#f4d48f', '#4c4238', 0.6);
  }
  // Banco de piedra.
  caja(g, 618, 470, 62, 6, 1, '#8f7357', '#5f4a39', 0.7);
  caja(g, 624, 476, 5, 12, 0.5, '#6f5844', '#4f3e30', 0.6);
  caja(g, 669, 476, 5, 12, 0.5, '#6f5844', '#4f3e30', 0.6);

  // Gente pequeña: una mujer mira la fachada; un hombre pasa.
  const mujer = {x: 286, y: 424, s: 0.68, dir: 0.25, ojos: 'alarma', boca: 'asombro',
    inclinacion: -0.12, lean: 0.08};
  actor(g, mujer, t);
  // Falda y rebozo sobre el dibujo base.
  g.save();
  g.translate(mujer.x, mujer.y);
  g.scale(mujer.s, mujer.s);
  forma(g, 'M-13 78 L13 78 L20 141 L-20 141Z', '#7d3f3a', '#3e2a28', 1.2);
  for (let i = -2; i <= 2; i++) linea(g, [[i * 5, 82], [i * 7, 139]], '#5d2f2d', 0.7);
  forma(g, 'M-22 32 Q-10 22 0 26 Q12 21 23 32 L18 58 Q0 66 -18 58Z', '#b25a45', '#4d2e28', 1);
  forma(g, 'M-20 34 Q0 28 20 34', null, '#e2a06f', 0.8);
  g.restore();
  // Bolsa de mercado.
  caja(g, 312, 474, 18, 21, 2, '#b23a2e', '#5f2c22', 0.8);
  linea(g, [[316, 474], [320, 466]], '#5f2c22', 1);
  linea(g, [[326, 474], [322, 466]], '#5f2c22', 1);
  for (let i = 0; i < 3; i++) linea(g, [[315, 480 + i * 5], [327, 480 + i * 5]], '#7d2d24', 0.6);
  actor(g, {
    x: 704, y: 428, s: 0.62, jefe: true, dir: -0.4, ojos: 'calma', boca: 'recta',
    pasoPie: 3, lean: -0.05,
  }, t);
  // Periódico bajo el brazo.
  g.save();
  g.translate(724, 470);
  g.rotate(0.18);
  caja(g, 0, 0, 14, 18, 0.5, '#e9dcc4', '#6b5a49', 0.6);
  for (let i = 3; i < 15; i += 4) linea(g, [[2, i], [12, i]], '#8f7a60', 0.45);
  g.restore();
  // Un perro duerme junto al banco.
  local(g, 590, 514, 0.55, 0, () => {
    elipse(g, 0, -6, 14, 6, '#8f6c4e', '#4f3b2c', 1);
    elipse(g, 13, -11, 6, 5, '#9d7856', '#4f3b2c', 1);
    forma(g, 'M17 -13 L22 -18 L20 -10Z', '#8f6c4e', '#4f3b2c', 0.7);
    linea(g, [[-10, -2], [-16, 1]], '#4f3b2c', 1.2);
  });
  // Barandilla de piedra en el borde inferior, para dar profundidad.
  g.save();
  g.globalAlpha = 0.9;
  caja(g, -20, 526, 1000, 22, 0, '#6f5844');
  for (let x = 0; x < 980; x += 42) {
    caja(g, x, 518, 14, 18, 1.5, '#8b7055', '#4f3e30', 0.5);
  }
  g.restore();

  // Grieta del suelo que crece hacia la plaza, con dos testigos de latón.
  if (grieta > 0.02) {
    g.save();
    g.globalAlpha = Math.min(1, grieta);
    lineaTemblor(g, 610, 518, 596, 492, '#3f3127', 2.2, 91);
    lineaTemblor(g, 596, 492, 606, 468, '#3f3127', 1.4, 92);
    for (const [px, py] of [[604, 506], [594, 484]]) {
      elipse(g, px, py, 3.2, 3.2, '#c9a15f', '#5c4630', 0.8);
      elipse(g, px, py, 1.2, 1.2, '#5c4630');
    }
    g.restore();
  }
  // Marcador topográfico junto a la escalinata.
  g.save();
  g.globalAlpha = 0.85;
  elipse(g, 372, 468, 4.4, 4.4, '#c9a15f', '#5c4630', 0.9);
  elipse(g, 372, 468, 1.5, 1.5, '#5c4630');
  linea(g, [[372, 472], [372, 482]], '#5c4630', 0.9);
  texto(g, 'NIVEL 2024', 380, 482, 7, C.rojo, {font: 'Archivo', weight: 'bold', align: 'left'});
  g.restore();

  // Sello de expediente.
  g.save();
  g.globalAlpha = 0.8;
  kicker(g, 'EXPEDIENTE 01', 924, 40, {size: 9, color: C.ladrillo, tracking: 2.4, align: 'right'});
  texto(g, 'CENTRO HISTÓRICO · CDMX', 924, 54, 8, C.tintaSuave, {
    font: 'Archivo', weight: 'normal', align: 'right',
  });
  g.restore();

  grano(g, 960, 540, 0.055);
}

export function corte(g, t, e, m) {
  corteValle(g, t, e, m);
  g.save();
  g.globalAlpha = 0.78;
  kicker(g, 'CORTE ESQUEMÁTICO', 926, 34, {size: 9, color: C.ladrillo, tracking: 2.4, align: 'right'});
  g.restore();
}

export function mapa1519(g, t, e, m) {
  mapaValle(g, t, {
    u: m.u,
    destacar: 'texcoco',
    escalaMapa: 1.0 + 0.035 * m.u,
    desplazar: -8 + 16 * m.u,
    titulo: 'VALLE DE MÉXICO',
    subtitulo: '1519 · CINCO LAGOS, UNA ISLA',
  });
}

export function titulo(g, t, e, m) {
  tarjetaTitulo(g,
    'BAJO LA SUPERFICIE',
    'LA CIUDAD\nQUE SE HUNDE',
    'Ciudad de México · quinientos años de agua que ya no está',
    m.u);
}

export function capitulo(g, t, e, m) {
  tarjetaCapitulo(g, 'I', 'EL LAGO', 'Donde hoy hay calles, antes había agua.', m.u);
}

function canoaGrande(g, x, y, s = 1, t = 0) {
  local(g, x, y, s, Math.sin(t * 0.75) * 0.015, () => {
    // Casco.
    forma(g, 'M-64 0 Q-48 22 0 22 Q48 22 64 0 Q40 10 0 10 Q-40 10 -64 0Z', '#6b4a31', '#3c2c22', 1.6);
    forma(g, 'M-58 2 Q-30 14 0 14 Q30 14 58 2', null, '#c79a5c', 1.2);
    // Figura sentada.
    elipse(g, -6, -34, 11, 12, C.marfil, C.tinta, 1.7);
    forma(g, 'M-18 -22 Q-6 -28 6 -22 L5 -4 L-16 -4Z', '#a64b38', C.tinta, 1.2);
    linea(g, [[-12, -18], [-26, -2]], C.tinta, 2.3);
    linea(g, [[2, -18], [18, -10]], C.tinta, 2.3);
    // Remo.
    linea(g, [[14, -8], [56, 24]], '#7c5638', 2.2);
    forma(g, 'M54 22 L66 30 L62 34 L50 26Z', '#c48a3f', C.tinta, 0.8);
    // Sombrero.
    forma(g, 'M-22 -44 Q-6 -52 10 -44 Q-6 -40 -22 -44Z', '#c48a3f', C.tinta, 1);
    // Reflejo.
    g.save();
    g.globalAlpha = 0.25;
    forma(g, 'M-52 18 Q0 30 52 18 Q30 26 0 26 Q-30 26 -52 18Z', '#e7f2e8');
    g.restore();
  });
}

function chinampa(g, x, y, w, h) {
  caja(g, x, y, w, h, 1.5, '#7e9b5c', '#4f6744', 1);
  for (let i = 5; i < w; i += 9) linea(g, [[x + i, y + 2], [x + i, y + h - 2]], '#4f6744', 0.55);
  // Maíz.
  for (let i = 0; i < 9; i++) {
    const px = x + 8 + i * (w - 16) / 8, py = y + 4;
    linea(g, [[px, py], [px + (i % 2 ? 5 : -4), py - 17 - (i % 3) * 4]], '#4f6744', 1.1);
    forma(g, `M${px + 1} ${py - 12} q7 -3 9 5 q-6 2 -9 -5Z`, '#9ab36a');
  }
}

export function auriculares(g, t, e, m) {
  const u = m.u;
  const entrada = paso(0, 0.12, u);
  const salida = 1 - paso(0.86, 1, u);
  const a = Math.min(entrada, salida);
  caja(g, 0, 0, 960, 540, 0, C.teal);
  // Textura de papel y líneas de fondo.
  g.save();
  g.globalAlpha = 0.12;
  for (let i = 0; i < 22; i++) {
    const y = 30 + i * 22;
    linea(g, [[0, y], [960, y + 2]], C.papelClaro, 0.6);
  }
  g.restore();
  g.save();
  g.globalAlpha = a;
  // Auriculares de papel.
  const hx = 262, hy = 278, s = 1.05;
  g.save();
  g.translate(hx, hy);
  g.scale(s, s);
  g.lineCap = 'round';
  // Banda.
  g.beginPath();
  g.arc(0, 0, 104, Math.PI * 1.08, Math.PI * 1.92);
  g.strokeStyle = '#e8bf7c';
  g.lineWidth = 14;
  g.stroke();
  g.beginPath();
  g.arc(0, 0, 104, Math.PI * 1.08, Math.PI * 1.92);
  g.strokeStyle = '#7a5b3b';
  g.lineWidth = 2.2;
  g.stroke();
  // Diadema interior.
  g.beginPath();
  g.arc(0, 0, 92, Math.PI * 1.12, Math.PI * 1.88);
  g.strokeStyle = '#c48a3f';
  g.lineWidth = 2;
  g.stroke();
  // Copas.
  for (const lado of [-1, 1]) {
    const cx = lado * 96;
    caja(g, cx - 24, -54, 48, 104, 14, '#d9c39b', '#4f3b2c', 2.2);
    caja(g, cx - 16, -44, 32, 84, 11, '#a97b5d', '#4f3b2c', 1.2);
    caja(g, cx - 9, -32, 18, 60, 8, '#5f4637', '#3b2c22', 0.9);
    // Almohadilla.
    for (let k = 0; k < 4; k++) {
      elipse(g, cx - 12 + k * 8, 0, 4, 30, '#7d5a44');
    }
    texto(g, lado < 0 ? 'L' : 'R', cx, 74, 10, '#e8bf7c', {
      font: 'Archivo', weight: 'bold', align: 'center',
    });
  }
  // Cable.
  g.beginPath();
  g.moveTo(120, 40);
  g.bezierCurveTo(150, 120, 120, 170, 160, 196);
  g.strokeStyle = '#4f3b2c';
  g.lineWidth = 2.4;
  g.stroke();
  g.restore();

  // Texto.
  kicker(g, 'ANTES DE EMPEZAR', 458, 172, {size: 10, color: C.ocreClaro, tracking: 3.4});
  tituloTexto(g, 'USA', 456, 248, 58, {color: C.marfil, weight: '600'});
  tituloTexto(g, 'AUDÍFONOS', 456, 310, 58, {color: C.ocreClaro, weight: '600'});
  linea(g, [[458, 334], [458 + 250 * paso(0.12, 0.45, u), 334]], C.ocre, 1.4);
  parrafoAmplio(g,
    'Este episodio está mezclado en estéreo. Los efectos de sonido están a los lados: algunos pasan por el oído izquierdo y otros por el derecho.',
    458, 372, 380, 16.5, {color: C.papelClaro, interlinea: 1.45, alpha: 0.86});
  texto(g, 'BAJO LA SUPERFICIE · TEMPORADA 01', 458, 430, 8.6, C.aguaClaro, {
    font: 'Archivo', weight: 'bold', align: 'left',
  });

  // Onda de dos canales, abajo.
  g.save();
  g.globalAlpha = a * 0.9;
  for (const [canal, y] of [['IZQUIERDA', 478], ['DERECHA', 506]]) {
    texto(g, canal, 72, y + 2, 7, C.aguaClaro, {font: 'Archivo', weight: 'bold', align: 'left'});
    for (let i = 0; i < 46; i++) {
      const x = 150 + i * 12;
      const fase = canal === 'IZQUIERDA' ? i * 0.55 : i * 0.55 + 1.7;
      const h = 2 + Math.abs(Math.sin(t * 2.2 + fase)) * (canal === 'IZQUIERDA' ? 12 : 10);
      linea(g, [[x, y - h], [x, y + h]], canal === 'IZQUIERDA' ? C.ocreClaro : C.aguaClaro, 2);
    }
  }
  g.restore();
  g.restore();
  // Entrada y salida.
  if (a < 1) {
    g.save();
    g.globalAlpha = 1 - a;
    caja(g, 0, 0, 960, 540, 0, C.teal);
    g.restore();
  }
}

export function lago(g, t, e, m) {
  const u = m.u;
  const r = azar(1521);

  // Cielo.
  caja(g, 0, 0, 960, 540, 0, degradado(g, 0, 0, 0, 320, '#f6e1bd', '#edd0a8', '#dfc09a'));
  const halo = g.createRadialGradient(190, 100, 5, 190, 100, 120);
  halo.addColorStop(0, '#fff4c6d0');
  halo.addColorStop(1, '#fff4c600');
  g.fillStyle = halo;
  g.fillRect(40, -20, 300, 240);
  elipse(g, 190, 100, 23, 23, '#ffe9ae', '#d4ae6d', 0.8);
  for (let i = 0; i < 4; i++) {
    nube(g, 330 + i * 180 + Math.sin(t * 0.04 + i) * 12, 78 + (i % 2) * 26, 0.6 + i * 0.07);
  }

  // Volcanes.
  montana(g, 430, 306, 300, 184, '#77968b', '#5c7a71', '#67877d');
  montana(g, 690, 306, 260, 146, '#89a397', '#637f76', '#718e83');
  montana(g, 250, 306, 210, 104, '#9db2a3', '#70887d', '#7e978b');
  forma(g, 'M-20 306 L80 250 L150 292 L232 236 L320 298 L430 306 L-20 306Z', '#8ea89a', '#6e877c', 0.9);
  // Nieve del Popocatépetl.
  forma(g, 'M430 306 L560 110 L590 136 L610 124 L730 306 L640 306 L560 170 L490 306Z', '#8aa79a', null, 0);
  forma(g, 'M560 110 L590 136 L580 142 L566 128 L552 140 L544 130Z', '#f7ecd8', null, 0);

  // Lago.
  caja(g, 0, 300, 960, 170, 0, degradado(g, 0, 300, 0, 470, '#8dbab3', '#5e969a', '#3f7d85'));
  g.save();
  g.globalAlpha = 0.22;
  for (let i = 0; i < 18; i++) {
    const y = 314 + i * 8;
    g.beginPath();
    g.moveTo(-20, y);
    for (let x = -20; x <= 980; x += 12) {
      g.lineTo(x, y + Math.sin((x + t * 20) * 0.035 + i) * 1.4);
    }
    g.strokeStyle = '#eaf3e4';
    g.lineWidth = 0.9;
    g.stroke();
  }
  g.restore();
  // Profundidad del agua y reflejo del sol.
  caja(g, 0, 408, 960, 132, 0, degradado(g, 0, 408, 0, 540, '#3f7d8500', '#2b5d66aa'));
  g.save();
  g.globalAlpha = 0.35;
  for (let i = 0; i < 12; i++) {
    const y = 330 + i * 7, w = 20 + i * 5;
    linea(g, [[185 - w, y], [185 + w, y]], '#ffe9b0', 0.8);
  }
  g.restore();
  // Reflejos de montañas.
  g.save();
  g.globalAlpha = 0.2;
  forma(g, 'M430 306 L560 300 L730 306 L650 350 L540 342Z', '#e6efe0');
  for (let i = 0; i < 10; i++) {
    const x = 470 + i * 26;
    linea(g, [[x, 310], [x + 4, 356]], '#dcebdd88', 1.1);
  }
  g.restore();

  // Tenochtitlan al fondo, sobre el agua.
  g.save();
  g.translate(500, 300);
  g.scale(0.55, 0.55);
  caja(g, -120, -6, 240, 12, 4, '#d7bd8d', '#7d6548', 1);
  for (let i = 0; i < 18; i++) {
    const x = -100 + i * 12;
    caja(g, x, -20 - (i % 3) * 5, 7, 16 + (i % 3) * 5, 0.4, i % 2 ? '#f0dfbd' : '#c7a978', '#8b6d4d', 0.6);
  }
  // Templo mayor.
  caja(g, -28, -54, 56, 40, 0.8, '#c69a64', '#7d5638', 1);
  forma(g, 'M-30 -54 L-12 -76 L6 -54Z', '#d3a56b', '#865f3f', 0.8);
  forma(g, 'M2 -54 L22 -82 L42 -54Z', '#d3a56b', '#865f3f', 0.8);
  linea(g, [[-12, -76], [-12, -88]], '#6e4a37', 1);
  linea(g, [[22, -82], [22, -94]], '#6e4a37', 1);
  // Calzadas.
  linea(g, [[-120, 2], [-190, 22]], '#8b6d4d', 2.4);
  linea(g, [[120, 2], [200, 24]], '#8b6d4d', 2.4);
  // Humo de los templos y canoas cercanas.
  for (let i = 0; i < 3; i++) {
    const sx = -10 + i * 18, sy = -86 - (i % 2) * 8;
    for (let k = 0; k < 4; k++) {
      g.save();
      g.globalAlpha = 0.18 - k * 0.035;
      elipse(g, sx + Math.sin(t * 0.4 + k) * 4, sy - k * 9, 5 + k * 2, 3 + k, '#e8dcc4');
      g.restore();
    }
  }
  g.restore();
  canoaGrande(g, 430, 316, 0.42, t + 0.5);
  canoaGrande(g, 585, 312, 0.36, t + 1.4);

  // Chinampa en primer término.
  chinampa(g, 60, 338, 198, 52);
  // Borde de tierra y sombra de la chinampa.
  caja(g, 60, 388, 198, 8, 0, '#8b6a4a', '#5c4331', 0.9);
  g.save();
  g.globalAlpha = 0.18;
  caja(g, 60, 396, 198, 5, 0, '#2b1f17');
  g.restore();
  // Flores y matas.
  for (let i = 0; i < 12; i++) {
    const fx = 72 + i * 15, fy = 344 + (i % 3) * 7;
    elipse(g, fx, fy, 1.5, 1.5, i % 3 === 0 ? '#d9a04a' : '#c96a55');
  }
  // Cabaña.
  caja(g, 92, 322, 40, 22, 1, '#c7a978', '#6d543a', 1);
  forma(g, 'M86 322 L112 304 L138 322Z', '#9a6a45', '#5d4432', 1);
  caja(g, 104, 330, 10, 14, 0.5, '#5d4432');
  // Persona en la chinampa.
  local(g, 206, 336, 0.34, 0, () => {
    elipse(g, 0, -80, 12, 13, C.marfil, C.tinta, 1.6);
    linea(g, [[0, -66], [0, -22]], C.tinta, 2.4);
    linea(g, [[0, -52], [-12, -36]], C.tinta, 2.2);
    linea(g, [[0, -52], [10, -34]], C.tinta, 2.2);
    linea(g, [[0, -22], [-7, 0]], C.tinta, 2.2);
    linea(g, [[0, -22], [7, 0]], C.tinta, 2.2);
    forma(g, 'M-8 -60 Q0 -64 8 -60 L7 -42 L-7 -42Z', '#356d64', C.tinta, 1.2);
    forma(g, 'M-14 -82 Q0 -90 14 -82 Q0 -77 -14 -82Z', '#c48a3f', C.tinta, 1);
  });
  // Canoa en primer plano.
  canoaGrande(g, 650 + Math.sin(t * 0.12) * 6, 420, 1.25, t);
  // Aves.
  for (let i = 0; i < 5; i++) {
    const x = 300 + i * 90 + Math.sin(t * 0.2 + i) * 8, y = 160 + (i % 3) * 18;
    g.save();
    g.globalAlpha = 0.6;
    linea(g, [[x - 5, y], [x, y - 3], [x + 5, y]], '#4d5f57', 1.1);
    g.restore();
  }
  // Juncos del primer término, con hojas y sombra.
  for (let i = 0; i < 30; i++) {
    const x = i * 34 + r() * 18, h = 30 + r() * 64, lean = -6 + r() * 12;
    const punta = [x + lean, 540 - h];
    linea(g, [[x, 540], punta], '#4f6744', 1.3 + r() * 0.9);
    g.save();
    g.globalAlpha = 0.8;
    forma(g, `M${x} 540 Q${x - 10} ${540 - h * 0.55} ${punta[0] - 2} ${540 - h * 0.72} Q${x + 4} ${540 - h * 0.4} ${x + 2} 540Z`,
      i % 2 ? '#6f8b55' : '#5b7a4a');
    g.restore();
    if (i % 3 === 0) {
      elipse(g, punta[0], punta[1] - 2, 1.8, 5.5, '#8f7a4a', '#5c4b2e', 0.5);
    }
  }
  // Primer término oscuro para dar profundidad.
  g.save();
  g.globalAlpha = 0.18;
  caja(g, 0, 528, 960, 16, 0, '#22301f');
  g.restore();
  // Neblina baja.
  g.save();
  g.globalAlpha = 0.17;
  caja(g, 0, 292, 960, 26, 0, '#fff4d9');
  g.restore();

  grano(g, 960, 540, 0.05);
}

