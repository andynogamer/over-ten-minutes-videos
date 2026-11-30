import {
  azar, caja, capa, degradado, elipse, forma, grano, linea, mix, paso, texto,
} from '../../../motor/tinta.mjs';
import {catedralFachada} from '../escenas/acto0.mjs';

const W = 960;
const H = 540;
const tinta = '#252922';
const crema = '#f6e6be';
const petroleo = '#263d3c';
const agua = '#4e9291';
const luz = '#f8c771';

function rotulo(g, nombre, x, y, size = 16, color = crema, align = 'left') {
  texto(g, nombre, x, y, size, color, {font: 'Archivo', align});
}

function papel(g, clave, colores, semilla) {
  const impreso = capa('g2-papel-' + clave, W, H, 1.25, (c) => {
    caja(c, 0, 0, W, H, 0, degradado(c, 88, 42, 860, 490, ...colores));
    const r = azar(semilla);
    for (let i = 0; i < 1080; i++) {
      const x = r() * W, y = r() * H;
      linea(c, [[x, y], [x + 1 + r() * 15, y + r() - 0.4]], i % 3 ? '#fbebbd29' : '#0f201b23', 0.65);
    }
    grano(c, W, H, 0.19);
  });
  g.drawImage(impreso, 0, 0, W, H);
}

function placa(g, nombre, x, y) {
  g.save();
  g.font = 'bold 15px Archivo';
  const w = g.measureText(nombre).width + 24;
  caja(g, x, y - 18, w, 27, 2, '#222b25e8');
  rotulo(g, nombre, x + 12, y, 15);
  g.restore();
}

function dentro(g, d, pintar) {
  g.save();
  g.clip(new Path2D(d));
  pintar();
  g.restore();
}

function intro(g, f, [contacto]) {
  papel(g, 'intro', ['#616a51', '#3a483e', '#242e2b'], 376);
  const u = paso(contacto, 55, f);
  g.save();
  g.translate(mix(-260, 815, u), 0);
  g.rotate(-0.15);
  const hoja = 'M-370 357 L124 354 L134 362 L319 358 L317 419 L-104 422 L-365 419 Z';
  g.translate(4, 8);
  forma(g, hoja, '#121d1c9c');
  g.translate(-4, -8);
  forma(g, hoja, degradado(g, 0, 358, 60, 420, '#aa754f', '#c39d6a', '#81573c'), '#f2c78c', 0.8);
  g.restore();
  forma(g, 'M427 238 L427 217 C427 145 533 145 533 217 L533 238', null, '#151c1c', 14);
  forma(g, 'M427 234 L427 213 C427 143 533 143 533 213 L533 234', null, luz, 7);
  caja(g, 416, 215, 22, 46, 8, crema, tinta, 2);
  caja(g, 522, 215, 22, 46, 8, crema, tinta, 2);
  rotulo(g, 'USA AUDÍFONOS', 480, 317, 42, '#fff0cf', 'center');
}

function piso(g, y, grieta = false) {
  const arriba = 'M0 301 L960 280 L960 535 L0 550 Z';
  forma(g, arriba, '#aaa28d');
  forma(g, 'M0 388 L960 340 L960 535 L0 550Z', '#c6b795');
  forma(g, 'M0 419 L960 427 L960 535 L0 550Z', '#d1bea0');
  for (let i = -4; i <= 6; i++) {
    linea(g, [[465 + i * 70, y], [465 + i * 240, 552]], '#665c4b82', 1.5);
  }
  for (const t of [0.37, 0.54, 0.76]) {
    linea(g, [[0, mix(y, 538, t)], [960, mix(y, 516, t)]], '#746350b0', 2);
  }
  if (grieta) forma(g, 'M525 342 L535 362 L523 379 L541 406 L533 432 L560 480 L567 540', null, '#3d3930', 5);
}

function fondoPlaza(g) {
  const impreso = capa('g2-plaza', W, H, 1.5, (c) => {
    papel(c, 'cielo', ['#e6c396', '#c4bb9c', '#87a29a'], 782);
    elipse(c, 207, 163, 155, 120, '#f6dcad55');
    forma(c, 'M0 284 L121 218 L204 236 L287 188 L375 224 L489 211 L557 245 L641 181 L731 218 L861 201 L960 225 L960 340 L0 340Z', '#81918a');
    forma(c, 'M0 273 L82 255 L147 266 L185 235 L234 252 L275 244 L323 286 L671 282 L691 247 L758 248 L791 221 L846 248 L903 238 L960 252 L960 331 L0 331Z', '#978b76');
    caja(c, 0, 299, 960, 42, 0, '#c4ae8c');
    catedralFachada(c, 535, 328, 0.82);
    piso(c, 316, true);
    grano(c, W, H, 0.11);
  });
  g.drawImage(impreso, 0, 0, W, H);
}

function mujer(g, x, y, s, f, apoyos) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  const a = Math.sin((f - apoyos[0]) / (apoyos[1] - apoyos[0]) * Math.PI);
  const alza = Math.abs(a) * 12;
  elipse(g, 0, 3, 31, 6, '#332a225b');
  linea(g, [[-8, -43], [-12 + a * 8, -23], [-12 + a * 21, a > 0 ? -alza : 0]], tinta, 4.1);
  linea(g, [[8, -43], [10 - a * 8, -21], [13 - a * 21, a < 0 ? -alza : 0]], tinta, 4.1);
  elipse(g, -8 + a * 21, a > 0 ? -alza : 0, 8, 4.3, tinta);
  elipse(g, 17 - a * 21, a < 0 ? -alza : 0, 8, 4.3, tinta);
  forma(g, 'M-16 -86 Q0 -91 14 -83 L19 -49 Q0 -40 -18 -47 Z', '#9e5144', tinta, 2.5);
  linea(g, [[-12, -79], [-25, -61], [-18, -52]], tinta, 3.6);
  linea(g, [[12, -79], [20, -65], [29, -58]], tinta, 3.6);
  forma(g, 'M22 -48 L39 -49 L43 -18 L18 -18 Z', '#c5a06d', '#534333', 1.8);
  forma(g, 'M24 -49 Q26 -63 34 -57 L38 -49', null, '#554335', 2);
  forma(g, 'M26 -45 L24 -22 M36 -45 L39 -22', null, '#e3c792', 1.4);
  g.translate(2, -113 - alza * 0.17);
  elipse(g, -20, -9, 9, 11, '#453b37', tinta, 2);
  elipse(g, 2, 0, 28, 27, '#fffdf2', tinta, 2.7);
  forma(g, 'M-25 4 Q-28 -19 -11 -26 Q10 -32 25 -13 Q15 -17 10 -19 Q0 -6 -15 -9 L-18 4Z', '#443934', tinta, 1.5);
  elipse(g, 9, 1, 2.25, 3.5, tinta);
  elipse(g, 22, 4, 2.1, 3.4, tinta);
  forma(g, 'M10 14 Q15 16 20 14', null, tinta, 1.65);
  g.restore();
}

function plaza(g, f, dur, contactos) {
  fondoPlaza(g);
  const recorrido = paso(0, dur, f);
  mujer(g, 215 + 215 * recorrido, 477, 1.27, f, contactos);
}

function piedra(g, fuerte) {
  const impreso = capa('g2-losas-' + fuerte, W, H, 1.5, (c) => {
    papel(c, 'losa', ['#a9ab95', '#776e5b', '#514e43'], 890);
    const izq = 'M0 347 L302 318 L445 340 L462 370 L458 402 L491 435 L545 540 L0 540Z';
    const der = 'M487 316 L960 255 L960 540 L568 540 L517 429 L485 397 L491 364 L469 339Z';
    forma(c, 'M459 372 L492 364 L573 540 L522 540Z', '#2b2d27');
    forma(c, izq, degradado(c, 160, 368, 499, 534, '#a09880', '#bbac90', '#9a8769'), '#4f473a', 2.4);
    forma(c, 'M469 339 L491 364 L485 397 L517 429 L568 540 L548 540 L499 432 L466 396 L474 369 L449 347Z', '#6c5946', '#39342b', 2.2);
    forma(c, der, degradado(c, 560, 313, 857, 498, '#ddc6a0', '#b9a286', '#8c785c'), '#675947', 1.6);
    linea(c, [[469, 339], [491, 364], [485, 397], [517, 429], [568, 540]], fuerte ? '#f0d5a0' : '#d5b386', 2.5);
    const r = azar(71);
    for (const d of [izq, der]) dentro(c, d, () => {
      for (let i = 0; i < 1150; i++) {
        const x = r() * W, y = 260 + r() * 280, k = 0.5 + r() * 2.4;
        elipse(c, x, y, k * 1.7, k * 0.46, i % 3 ? '#3b312d50' : '#fff1bc6e');
      }
    });
    grano(c, W, H, 0.13);
  });
  g.drawImage(impreso, 0, 0, W, H);
}

function zapato(g, x, y, giro) {
  g.save();
  g.translate(x, y);
  g.rotate(giro);
  forma(g, 'M-75 -194 L-11 -197 L10 -48 L-40 -32 Z', '#8a584c', '#382d29', 3.3);
  forma(g, 'M-45 -54 Q-15 -72 8 -54 L23 -28 Q29 -21 62 -23 Q88 -25 97 -9 Q103 6 72 12 L-47 14 Q-63 8 -60 -11Z',
    degradado(g, -60, -52, 92, 10, '#3d3834', '#4a433a', '#282b26'), '#1d2623', 3.8);
  forma(g, 'M-62 0 Q-14 5 71 3 L98 -4 Q105 7 73 16 L-49 18 Q-61 15 -62 0Z', '#232820', '#151c17', 1.6);
  forma(g, 'M-22 -43 Q-8 -42 4 -31 M-12 -49 L2 -40 M-1 -53 L13 -44 M36 -19 Q62 -22 76 -15', null, '#c2ad8785', 2);
  g.restore();
}

function losa(g, f, dur, [apoyo]) {
  piedra(g, false);
  const alza = paso(apoyo - 46, apoyo - 25, f) * (1 - paso(apoyo - 15, apoyo, f));
  const cruce = paso(apoyo - 42, apoyo, f);
  const salida = paso(apoyo + 10, Math.max(apoyo + 32, dur - 7), f);
  const x = 280 + 278 * cruce + 430 * salida;
  const y = 389 - 98 * alza - 25 * cruce - 77 * salida;
  elipse(g, x + 20, 409 - 36 * cruce, 90 - 22 * alza, 18, '#292b254e');
  zapato(g, x, y, -0.27 * alza + 0.10 * salida);
}

function junta(g, f, dur) {
  const u = paso(0, dur, f);
  g.save();
  g.translate(-16 * u, -7 * u);
  g.scale(1 + 0.05 * u, 1 + 0.05 * u);
  piedra(g, true);
  g.restore();
  forma(g, 'M331 270 L331 311 L421 311 M642 226 L642 271 L539 271', null, '#f9deb1', 2.3);
  rotulo(g, 'LOSA MÁS BAJA', 330, 255, 17, '#fff0cd', 'center');
  rotulo(g, 'LOSA MÁS ALTA', 642, 211, 17, '#fff0cd', 'center');
}

function corte(g, f, dur, estado) {
  const avance = estado === 'presion' ? paso(dur * 0.17, dur * 0.73, f) : 0;
  const baja = avance * 24;
  const limiteSuperior = `Q171 250 395 ${229 + baja} Q522 ${203 + baja} 655 218 Q795 239 960 230`;
  const limiteInferior = 'Q180 404 385 383 Q530 351 652 369 Q790 397 960 386';
  const capas = [
    [`M0 171 Q204 178 365 ${167 + baja} Q552 ${155 + baja} 721 175 L960 165 L960 230 Q795 239 655 218 Q522 ${203 + baja} 395 ${229 + baja} Q171 250 0 228Z`, '#a98561'],
    [`M0 228 ${limiteSuperior} L960 386 Q790 397 652 369 Q530 351 385 383 Q180 404 0 383Z`, '#986a5e'],
    [`M0 383 ${limiteInferior} L960 509 L0 509Z`, '#4c7978'],
  ];
  papel(g, 'corte', ['#444e42', '#303f38', '#232c2a'], 586);
  for (const [i, [d, fill]] of capas.entries()) {
    forma(g, d, fill, '#31352c', 2.5);
    dentro(g, d, () => {
      const r = azar(60 + i);
      for (let n = 0; n < 120; n++) {
        const x = r() * W, y = 175 + r() * 335, l = 2 + r() * 12;
        linea(g, [[x, y], [x + l, y + (n % 4 ? 0.8 : -1.6)]], i === 2 ? '#b3dad153' : '#e6b18972', 0.8);
      }
    });
  }
  forma(g, `M0 153 L220 151 L381 ${149 + baja} L563 ${153 + baja} L781 151 L960 152 L960 169 Q763 175 619 ${166 + baja} Q446 ${164 + baja} 291 173 Q125 182 0 170Z`, '#c8b690', '#282d26', 2.5);
  for (const [x, alto, ancho] of [[79, 43, 80], [249, 38, 65], [396, 39, 91]]) {
    const y = x > 350 ? 150 + baja : 150;
    caja(g, x, y - alto, ancho, alto, 0, '#ddc69b', '#514739', 2);
    for (let dx = 13; dx < ancho - 12; dx += 20) caja(g, x + dx, y - alto + 10, 8, 12, 0, '#665f50');
  }
  caja(g, 717, 106, 23, 357, 0, '#cbd4bd', '#2d3f38', 2.2);
  caja(g, 724, 156, 10, 302, 0, '#3c6868');
  forma(g, 'M711 112 L711 92 L755 92 L755 117 L743 117 L743 102 L725 102 L725 112Z', '#b6c2a7', '#304037', 2);
  for (let i = 0; i < 6; i++) linea(g, [[719, 405 + i * 8], [735, 405 + i * 8]], '#303e36', 1.2);
  if (estado === 'presion') {
    for (let i = 0; i < 4; i++) {
      const y = 130 + ((f * 2.5 + 72 * i) % 300);
      forma(g, `M725 ${y + 7} L729 ${y} L733 ${y + 7}`, null, '#cff2d7', 1.5);
    }
    const y = 283 + avance * 46;
    forma(g, `M611 267 L611 ${y} M601 ${y - 11} L611 ${y} L621 ${y - 11}`, null, luz, 2.8);
    placa(g, 'BAJA LA PRESIÓN', 553, 253);
    if (avance > 0.57) placa(g, 'EL SUELO BAJA', 342, 100);
  }
  placa(g, 'POZO', 771, 100);
  placa(g, 'ARCILLA LACUSTRE', 66, 309);
  placa(g, 'ACUÍFERO', 66, 445);
  placa(g, 'ESQUEMA · MOVIMIENTO EXAGERADO', 36, 46);
  rotulo(g, 'Chaussard et al., 2021 · Ovando-Shelley et al., 2013', 38, 524, 14);
}

function presion(g, f, dur, [contacto]) {
  if (f < contacto - 28 || f >= contacto + 43) {
    corte(g, f, dur, 'presion');
    return;
  }
  piedra(g, true);
  const y = mix(174, 337, paso(contacto - 28, contacto, f));
  const giro = mix(0.12, -0.105, paso(contacto - 28, contacto, f));
  g.save();
  g.translate(287, y);
  g.rotate(giro);
  caja(g, 9, 34, 466, 43, 2, '#1f221f58');
  caja(g, 0, 0, 466, 43, 2, '#957447', '#4b4738', 2.5);
  caja(g, 0, -5, 466, 41, 2, '#d6b477', '#584833', 2.1);
  for (let x = 14, i = 0; x < 461; x += 12, i++) {
    linea(g, [[x, -4], [x, i % 5 ? 5 : 13]], '#594b37', 1.1);
  }
  forma(g, 'M278 -40 Q297 -52 315 -37 L359 -16 Q393 -19 402 0 Q400 14 383 14 L350 8 Q332 31 313 16 L294 -6 Q273 -9 267 -21 Q262 -32 278 -40Z', crema, tinta, 2.2);
  forma(g, 'M286 -14 Q302 -13 315 0 M319 -12 Q335 -6 337 7', null, '#8f6349', 1.5);
  g.restore();
}

function arco(g, f, dur) {
  fondoPlaza(g);
  const k = paso(dur * 0.13, dur * 0.79, f);
  g.save();
  g.translate(295, 46);
  forma(g, 'M0 0 L360 0 L360 429 L0 429Z', '#c4aa85', '#524134', 3);
  forma(g, `M22 429 L22 241 C22 71 337 ${85 + 17 * k} 337 ${241 + 18 * k} L337 429Z`, '#473d39', '#635242', 3.5);
  forma(g, `M58 429 L58 241 C58 117 302 ${120 + 19 * k} 302 ${241 + 18 * k} L302 429Z`, '#2a3330', '#9d8267', 4);
  for (const y of [55, 89, 128, 375, 409]) linea(g, [[1, y], [360, y]], '#ab8f6f66', 1.3);
  linea(g, [[26, 257], [335, 257]], '#e8ca8e', 1.5);
  elipse(g, 39, 257, 5, 5, '#ffda89');
  elipse(g, 324, 257 + 23 * k, 5, 5, '#ffda89');
  g.restore();
  placa(g, 'ESQUEMA DE DEFORMACIÓN', 44, 50);
}

const lagos = [
  ['Zumpango', 'M416 124 Q389 101 435 100 Q452 113 432 130 Z', 385, 100],
  ['Xaltocan', 'M457 154 Q435 139 454 126 Q482 123 489 149 Q471 168 457 154Z', 488, 122],
  ['Texcoco', 'M440 162 C485 130 576 154 609 193 Q633 239 605 294 Q570 339 508 326 Q471 316 437 268 Q419 234 440 162Z', 553, 226],
  ['Xochimilco', 'M417 339 Q429 314 461 317 Q497 317 504 348 Q492 365 455 360 Q429 354 417 339Z', 433, 378],
  ['Chalco', 'M509 342 Q536 313 564 335 Q588 364 554 372 Q527 380 509 358Z', 573, 390],
];

function mapa(g, f, dur, estado) {
  papel(g, 'mapa', ['#e8cc9b', '#c7b18b', '#8e9074'], 403);
  const ca = capa('g2-montanas', W, H, 1.35, (c) => {
    const r = azar(89);
    for (let i = 0; i < 210; i++) {
      const a = r() * 2 * Math.PI;
      const rad = 0.75 + r() * 0.24;
      const x = 475 + Math.cos(a) * 425 * rad;
      const y = 260 + Math.sin(a) * 240 * rad;
      const l = 9 + r() * 21;
      forma(c, `M${x - l} ${y} L${x} ${y - l * 0.68} L${x + l} ${y}Z`, i % 3 ? '#70807375' : '#525f5794');
    }
  });
  g.drawImage(ca, 0, 0, W, H);
  const region = estado !== 'mapa' || f < 143 ? [] :
    f < 235 ? [0, 1] : f < 329 ? [3, 4] : [2];
  for (const [i, [n, d, x, y]] of lagos.entries()) {
    const activo = region.includes(i);
    forma(g, d, activo ? '#519397' : '#699995', '#395f5d', 2);
    forma(g, d, null, activo ? '#f7e3ad' : '#7aa9a4', activo ? 3.3 : 1);
    rotulo(g, n, x, y, 15, '#252e26', 'center');
  }
  const isla = [455, 261];
  if (estado !== 'mapa') {
    const u = estado === 'isla' ? paso(134, 216, f) : 1;
    for (const [x, y] of [[401, 267], [434, 201], [432, 324]]) {
      const destino = [mix(isla[0], x, u), mix(isla[1], y, u)];
      linea(g, [isla, destino], '#70523b', 5.8);
      linea(g, [isla, destino], '#dab783', 2.6);
    }
    forma(g, 'M439 243 L459 234 L477 245 L483 267 L468 284 L444 279 L437 264Z', '#e6cd9b', '#6f5138', 2);
  }
  if (estado === 'isla' && f > 246) {
    g.save();
    g.setLineDash([5, 5]);
    forma(g, 'M530 296 Q506 290 500 273 T476 263', null, '#275b55', 2.4);
    g.restore();
    const recorrido = paso(246, dur - 30, f);
    const x = mix(530, 477, recorrido), y = mix(296, 263, recorrido);
    forma(g, `M${x - 9} ${y} Q${x} ${y + 6} ${x + 8} ${y} Q${x} ${y + 10} ${x - 9} ${y}Z`, '#765035', '#4a382b', 1.25);
  }
  elipse(g, ...isla, 4, 4, '#813f35', '#f9dcb0', 1.65);
  linea(g, [isla, [326, 215], [169, 215]], '#403f34', 1.4);
  rotulo(g, 'Plaza actual', 167, 207, 15, tinta);
  if (estado !== 'mapa') rotulo(g, 'México-Tenochtitlan', 168, 236, 16, tinta);
  if (['dique', 'acueducto', 'sitio'].includes(estado)) {
    forma(g, 'M501 187 Q514 231 503 277 L502 315', null, '#554432', 5.5);
    rotulo(g, 'Albarradón', 537, 306, 16, tinta);
  }
  if (estado === 'acueducto' || estado === 'sitio') {
    const cortado = estado === 'sitio' && f > dur * 0.34;
    const u = cortado ? 0.56 : estado === 'acueducto' ? paso(0, dur * 0.55, f) : 1;
    const xx = mix(358, 455, u), yy = mix(285, 261, u);
    linea(g, [[358, 285], [xx, yy]], '#184c52', 4.2);
    elipse(g, 358, 285, 5, 5, '#22595d', crema, 1.3);
    rotulo(g, 'Chapultepec', 358, 310, 15, tinta, 'center');
    if (cortado) forma(g, `M${xx - 8} ${yy - 8} L${xx + 8} ${yy + 8} M${xx + 8} ${yy - 8} L${xx - 8} ${yy + 8}`, null, '#8e3b32', 3.2);
  }
  forma(g, 'M843 111 L843 64 L837 77 L843 73 L849 77Z', '#2a392f');
  rotulo(g, 'N', 843, 57, 16, tinta, 'center');
  linea(g, [[730, 433], [834, 433]], tinta, 2.3);
  linea(g, [[730, 428], [730, 439]], tinta, 1.3);
  linea(g, [[834, 428], [834, 439]], tinta, 1.3);
  rotulo(g, '≈ 20 km', 782, 456, 14, tinta, 'center');
  rotulo(g, 'Valle de México', 50, 66, 34, tinta);
  rotulo(g, 'Esquema histórico', 52, 93, 15, tinta);
  rotulo(g, 'Ruiz-Angulo y López-Espinoza, 2015 · Ovando-Shelley et al., fig. 1', 52, 501, 14, tinta);
}

function lago(g, f, dur, contactos, estado) {
  papel(g, 'agua', ['#adbea0', '#568c83', '#335d63'], 399);
  const fondo = 'M0 234 Q134 210 264 213 Q338 216 418 207 Q530 188 681 195 Q854 180 960 206 L960 0 L0 0Z';
  forma(g, fondo, '#c6b99a');
  forma(g, 'M0 202 L94 153 L155 163 L238 121 L311 151 L397 132 L487 154 L576 144 L679 169 L784 120 L890 150 L960 133 L960 211 Q770 177 581 202 Q321 223 0 219Z', '#7c998e', '#617e78', 1.1);
  for (let i = 0; i < 34; i++) {
    const y = 241 + i * 8.9;
    const x = (i * 113 + f * 0.12 * (i % 5 + 1)) % 1030 - 70;
    forma(g, `M${x} ${y} Q${x + 45} ${y - 5} ${x + 98} ${y - 2}`, null, i % 3 ? '#d6dfac7b' : '#1f646a84', 1.4);
  }
  if (estado === 'orilla' || estado === 'cuenca') {
    forma(g, 'M0 540 L0 340 L261 322 L379 365 L310 403 L118 441 L89 540Z', '#8b8359', '#374c3c', 2.3);
    const r = azar(54);
    for (let i = 0; i < 45; i++) {
      const x = r() * 260, y = 329 + r() * 45;
      const h = 11 + r() * 43;
      linea(g, [[x, y], [x + r() * 12, y - h]], '#506447', 1.35);
    }
    if (estado === 'cuenca') {
      forma(g, 'M394 268 L471 245 L526 238 L613 249 L671 242 L754 252 L849 237 L960 237 L960 306 L851 284 L752 306 L621 283 L528 294 L441 280 Z', '#a79a77', '#6d674e', 1.8);
      for (const [x, y, w, h] of [[455, 264, 84, 74], [552, 276, 106, 87], [677, 268, 103, 96], [812, 256, 124, 83]]) {
        forma(g, `M${x} ${y} L${x} ${y - h} L${x + w} ${y - h - 9} L${x + w} ${y} Z`, '#bca684', '#645747', 2.4);
        forma(g, `M${x - 4} ${y - h + 2} L${x + w} ${y - h - 10} L${x + w + 6} ${y - h - 6} L${x} ${y - h + 7}Z`, '#775743');
        caja(g, x + 15, y - h + 18, 12, 21, 2, '#696353');
        forma(g, `M${x + w - 35} ${y} L${x + w - 35} ${y - 37} Q${x + w - 24} ${y - 57} ${x + w - 13} ${y - 38} L${x + w - 13} ${y} Z`, '#60584c');
      }
      const inundacion = paso(dur * 0.27, dur * 0.67, f);
      const nivel = mix(297, 240, inundacion);
      forma(g, `M393 292 Q550 ${nivel - 16} 674 ${nivel + 1} Q808 ${nivel + 16} 960 ${nivel} L960 334 L714 330 L579 316Z`, '#597f7ddd', '#779c90', 1.8);
      if (inundacion > 0.26) placa(g, 'EL AGUA ENTRA A LAS CALLES', 604, 363);
      placa(g, 'RECREACIÓN · CIUDAD COLONIAL', 44, 49);
      return;
    }
  }
  const u = paso(0, dur, f);
  const x = mix(295, 607, u), y = 348 + Math.sin(f / 29) * 3;
  const golpe = contactos.find(k => f >= k - 15 && f < k + 31);
  const remada = golpe === undefined ? 0 : paso(golpe - 15, golpe, f) * (1 - paso(golpe + 7, golpe + 31, f));
  g.save();
  g.translate(x, y);
  elipse(g, 0, 25, 165, 17, '#283f3c61');
  forma(g, 'M-167 -9 Q0 36 164 -12 Q124 52 5 46 Q-114 50 -167 -9Z', '#684839', '#3f352c', 2.8);
  forma(g, 'M-166 -11 Q0 9 165 -11 Q138 10 92 18 Q-43 38 -166 -11Z', '#b78655', '#4c4233', 2.2);
  linea(g, [[-76, 7], [-86, -22], [-37, -20], [-38, 15]], '#564733', 2.6);
  caja(g, -82, -28, 42, 34, 3, '#bb945e', '#5e4935', 1.8);
  forma(g, 'M-8 -69 L23 -75 L42 -30 L-14 -25 Z', '#9d5147', tinta, 2.3);
  elipse(g, 1, -99, 24, 26, '#fffdee', tinta, 2.4);
  forma(g, 'M-23 -99 Q-26 -125 -1 -125 Q22 -125 24 -107 Q14 -109 6 -113 Q-4 -101 -23 -99Z', '#3f3d32', tinta, 1.3);
  elipse(g, 9, -99, 2, 3, tinta);
  elipse(g, 19, -96, 2, 3, tinta);
  linea(g, [[-6, -61], [19, -49], [44, -54 + 9 * remada]], tinta, 3.3);
  g.translate(44, -54 + 9 * remada);
  g.rotate(mix(-0.75, 0.34, remada));
  linea(g, [[-68, -6], [108, 12]], '#b38253', 5);
  forma(g, 'M99 7 L132 6 L138 18 L104 19Z', '#b78451', '#524232', 1.5);
  g.restore();
  if (golpe !== undefined && f >= golpe) {
    const radio = 13 + (f - golpe) * 2.3;
    elipse(g, x + 147, y + 22, radio, radio * 0.26, null, '#f6eab2a6', 1.3);
  }
  placa(g, 'RECREACIÓN · VALLE DE MÉXICO', 42, 50);
}

function chinampa(g, f, dur, [contacto], cesto) {
  papel(g, 'chinampa', ['#bec09c', '#6d9891', '#3a6564'], 89);
  const tierra = 'M50 237 L291 126 L817 139 L898 223 L669 328 L120 319Z';
  forma(g, 'M50 237 L120 319 L669 328 L898 223 L885 349 L671 471 L122 455 L65 355 Z', '#7a674e', '#3f4939', 2.3);
  forma(g, tierra, '#859264', '#4b654b', 2.6);
  forma(g, 'M121 344 L671 354 L901 244 L888 285 L672 392 L124 377Z', '#977952', '#665a48', 1.7);
  forma(g, 'M125 401 L671 418 L891 312 L885 349 L671 471 L122 455Z', '#9e8162', '#6c5e4c', 2);
  for (let i = 0; i < 9; i++) {
    const x = 147 + 61 * i;
    linea(g, [[x, 278], [x + 152, 168]], '#596747', 3.6);
    for (let j = 0; j < 5; j++) {
      const xx = x + j * 29, y = 273 - j * 20;
      forma(g, `M${xx} ${y} q2 -15 -5 -24 m5 22 q12 -11 13 -19`, null, '#d2c479', 2);
    }
  }
  for (let i = 0; i < 11; i++) {
    const x = 123 + i * 53;
    linea(g, [[x, 310], [x + 2, 414]], '#5b4735', 5.5);
    linea(g, [[x - 1, 310], [x + 1, 412]], '#b29267', 1.6);
  }
  if (cesto) {
    const u = paso(contacto - 30, contacto, f);
    const x = mix(891, 727, u), y = mix(139, 223, u);
    elipse(g, 729, 250, 51, 13, '#38433744');
    forma(g, `M${x - 46} ${y - 25} Q${x} ${y - 42} ${x + 54} ${y - 25} L${x + 45} ${y + 21} Q${x} ${y + 37} ${x - 34} ${y + 18}Z`,
      '#bb945c', '#574737', 2.6);
    for (let i = 0; i < 7; i++) {
      linea(g, [[x - 41, y - 17 + i * 5], [x + 48, y - 10 + i * 4]], '#866541', 1);
    }
    forma(g, `M${x - 20} ${y - 28} Q${x - 4} ${y - 70} ${x + 31} ${y - 29}`, null, '#705336', 3.6);
    const suelta = paso(contacto + 5, contacto + 30, f);
    const hx = x + 11 + suelta * 260, hy = y - 52 - suelta * 117;
    forma(g, `M985 ${hy - 136} L${hx + 39} ${hy - 20} L${hx + 45} ${hy + 1} L987 ${hy - 101}Z`, '#a25f4c', '#45382f', 2.4);
    forma(g, `M${hx + 43} ${hy - 16} Q${hx + 19} ${hy - 16} ${hx + 7} ${hy - 7} Q${hx - 6} ${hy - 1} ${hx + 2} ${hy + 6} Q${hx + 17} ${hy + 10} ${hx + 28} ${hy + 2} L${hx + 45} ${hy + 2}Z`, crema, tinta, 2);

  }
  placa(g, 'RECREACIÓN · CHINAMPA EN CORTE', 42, 52);
  if (!cesto && f > dur * 0.25) {
    placa(g, 'SEDIMENTO Y MATERIA VEGETAL', 155, 394);
    placa(g, 'CANAL', 786, 432);
  }
}

export function pintar(canvas, frame, tiempos) {
  const {id, desde, hasta, contactos} = tiempos.escenas.findLast(e => frame >= e.desde);
  const g = canvas.getContext('2d');
  const f = frame - desde;
  const dur = hasta - desde;
  g.save();
  g.scale(canvas.width / W, canvas.height / H);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  switch (id) {
    case 'auriculares': intro(g, f, contactos); break;
    case 'plaza': plaza(g, f, dur, contactos); break;
    case 'losa': losa(g, f, dur, contactos); break;
    case 'junta': junta(g, f, dur); break;
    case 'pozo': corte(g, f, dur, 'pozo'); break;
    case 'presion': presion(g, f, dur, contactos); break;
    case 'arco': arco(g, f, dur); break;
    case 'orilla':
    case 'canoa':
    case 'cuenca': lago(g, f, dur, contactos, id); break;
    case 'chinampa':
    case 'cesto': chinampa(g, f, dur, contactos, id === 'cesto'); break;
    case 'acueducto':
      if (f >= dur * 0.42) lago(g, f, dur, contactos, id);
      else mapa(g, f, dur * 0.42, id);
      break;
    case 'mapa':
    case 'isla':
    case 'dique':
    case 'sitio': mapa(g, f, dur, id); break;
    default: throw new Error('Plano de G2 sin dibujo: ' + id);
  }
  g.restore();
}
