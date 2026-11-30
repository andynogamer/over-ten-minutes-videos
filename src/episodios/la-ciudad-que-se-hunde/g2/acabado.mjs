import {azar, caja, capa, degradado, elipse, forma, grano, linea, paso, texto} from '../../../motor/tinta.mjs';

export const TINTA = '#282824';
export const CAL = '#fcf1d7';

export function recorte(g, d, fill, stroke = '#473c30', grosor = 1.3, dx = 3, dy = 5) {
  g.save();
  g.translate(dx, dy);
  forma(g, d, '#291f1859');
  g.restore();
  forma(g, d, fill, stroke, grosor);
}

export function mascara(g, d, pintar) {
  g.save();
  g.clip(new Path2D(d));
  pintar();
  g.restore();
}

export function imprimir(g, nombre, pintar, escala = 2) {
  const arte = capa('g2-v2/' + nombre, 960, 540, escala, pintar);
  g.drawImage(arte, 0, 0, 960, 540);
}

export function fibras(g, {x = 0, y = 0, w = 960, h = 540, semilla = 19, cantidad = 1560, tinte = '#f8ecc54d', oscuro = '#4c3f3329'} = {}) {
  const r = azar(semilla);
  for (let i = 0; i < cantidad; i++) {
    const px = x + r() * w, py = y + r() * h, l = 0.4 + r() * 4.9;
    if (i % 7 === 0) elipse(g, px, py, l * .30, l * .20, oscuro);
    else linea(g, [[px, py], [px + l, py + (r() - .50) * 1.9]], i % 3 ? tinte : oscuro, .32 + r() * .42);
  }
}

export function mesa(g, variante = 'verde') {
  imprimir(g, 'mesa/' + variante, c => {
    const tonos = variante === 'madera' ? ['#aa815d', '#725039', '#432f2a'] :
      ['#56746b', '#31565a', '#192e38'];
    caja(c, 0, 0, 960, 540, 0, degradado(c, 90, 12, 879, 527, ...tonos));
    fibras(c, {semilla: 714, cantidad: 2500});
    for (let i = 0; i < 15; i++) {
      const yy = 31 + i * 38;
      forma(c, `M-30 ${yy} Q460 ${yy + 12} 975 ${yy - 22}`, null, '#1e2f2e21', 1);
      forma(c, `M-30 ${yy + 2} Q460 ${yy + 14} 975 ${yy - 20}`, null, '#f0d29623', .65);
    }
    grano(c, 960, 540, .095);
  });
}

export function placa(g, palabras, x, y, opciones = {}) {
  const {clara = false, tam = 16, derecha = false} = opciones;
  g.save();
  g.font = 'bold ' + tam + 'px "Archivo"';
  const ancho = g.measureText(palabras).width + 28;
  const px = derecha ? x - ancho : x;
  caja(g, px + 2, y - tam - 1, ancho, tam + 14, 2, '#1e242658');
  caja(g, px, y - tam - 4, ancho, tam + 14, 2,
    clara ? '#eddbb1' : '#243d3e', clara ? '#665443' : '#b69c6c', .85);
  texto(g, palabras, px + 14, y, tam, clara ? '#384440' : '#fff0ce',
    {font: 'Archivo', align: 'left'});
  g.restore();
}

export function mano(g, x, y, giro, s = 1, reflejada = false) {
  g.save();
  g.translate(x, y);
  g.rotate(giro);
  g.scale(reflejada ? -s : s, s);
  const formaMano = 'M3 -5 Q18 -16 34 -18 L26 -26 Q24 -32 31 -33 Q38 -34 53 -23 L80 -11 L100 -10 L99 23 L74 20 Q66 24 53 26 L30 25 Q22 25 23 20 L37 14 L17 17 Q8 18 8 12 Q4 11 4 6 Q-3 3 3 -5Z';
  recorte(g, formaMano, degradado(g, 8, -19, 83, 24, '#fff9e9', '#e9d4b2', '#bd9574'), TINTA, 2.4, 2, 3);
  forma(g, 'M5 5 Q16 3 28 0 M10 11 Q24 10 34 7 M31 -24 Q39 -22 47 -18 M35 21 Q46 20 57 15', null, '#895d4e', 1.4);
  forma(g, 'M77 -13 L139 -15 L138 28 L76 24 Q71 8 77 -13 Z', '#883e35', TINTA, 2.4);
  forma(g, 'M82 -10 L83 22 M93 -11 L95 23', null, '#d78b66', 1.55);
  g.restore();
}

export function regla(g, x, y, angulo, escala = 1) {
  g.save();
  g.translate(x, y);
  g.rotate(angulo);
  g.scale(escala, escala);
  recorte(g, 'M-4 3 L426 3 L428 38 L-4 39Z', '#9f7947', '#4a382a', 1.4, 2, 4);
  recorte(g, 'M-4 -3 L426 -3 L426 31 L-4 32Z',
    degradado(g, 30, -4, 105, 34, '#f0cc88', '#d4a76a', '#bd8756'), '#725335', 1.45, 0, 2);
  for (let i = 0; i < 46; i++) {
    const px = 5 + i * 9;
    linea(g, [[px, 0], [px, i % 5 ? (i % 2 ? 8 : 12) : 16]], '#513f2c', i % 5 ? .75 : 1.4);
    if (i % 5 === 0) texto(g, String(i / 5), px, 25, 8, '#4a3928', {font: 'IBM Plex Mono'});
  }
  for (let i = 0; i < 7; i++) {
    const yy = 17 + i * 2;
    forma(g, `M12 ${yy} Q179 ${yy - 3} 405 ${yy + 2}`, null, '#70492e31', .7);
  }
  elipse(g, 415, 15, 4, 4, '#775c37', '#c99c5f', .7);
  g.restore();
}

export function personaje(g, {x, y, escala = 1, t = 0, mira = 0, duda = 0, pasoF = 0, alza = 0, avance = 0, perfil = 1, version = 'plaza'}) {
  const moderno = version === 'plaza';
  g.save();
  g.translate(x, y);
  g.scale(escala * perfil, escala);
  elipse(g, 4, 2, 37, 7, '#272d2952');
  const cadera = -55 - alza * .25;
  const hombro = -104 - alza * .30;
  const flexion = pasoF * 3;
  const atras = [-18 - pasoF * 19, -Math.max(0, -pasoF) * 12];
  const adelante = [19 + pasoF * 22, -alza - Math.max(0, pasoF) * 7];
  for (const [i, [px, py]] of [atras, adelante].entries()) {
    const lado = i ? 1 : -1;
    linea(g, [[lado * 8, cadera], [px * .53 + avance * 3, -27 + flexion * lado], [px, py]], i ? '#242629' : '#50413b', 3.7);
    g.save(); g.translate(px, py);
    forma(g, 'M-5 -4 Q-2 -5 0 -3 L11 -3 Q16 -3 15 1 Q11 4 -5 3Z',
      i ? '#26282b' : '#4d4239', '#252629', 1.3);
    g.restore();
  }
  const traje = moderno ? ['#c46f52', '#a04b3e', '#663c3a'] : ['#679588', '#416f6c', '#2a484c'];
  const tors = `M-18 ${hombro} Q2 ${hombro - 7} 17 ${hombro + 1} L23 ${cadera - 3} Q0 ${cadera + 4} -22 ${cadera - 2}Z`;
  recorte(g, tors, degradado(g, -19, hombro, 20, cadera, ...traje), TINTA, 2.4, 2, 3);
  forma(g, `M-10 ${hombro + 2} Q0 ${hombro + 12} 10 ${hombro + 2} M-14 ${hombro + 22} L-14 ${cadera - 6} M6 ${cadera - 16} L16 ${cadera - 17} L17 ${cadera - 8} L8 ${cadera - 7}`, null, '#f5c394a7', 1.25);
  const manoX = 29 - pasoF * 5;
  const manoY = -70 + pasoF * 4;
  linea(g, [[-15, hombro + 8], [-27 + pasoF * 7, -84], [-23 + pasoF * 13, -68]], TINTA, 3.7);
  linea(g, [[15, hombro + 8], [21, -84 - avance * 4], [manoX, manoY]], TINTA, 3.8);
  elipse(g, manoX, manoY, 4.1, 4.6, '#39302c');
  if (moderno) {
    g.save(); g.translate(manoX, manoY); g.rotate(.095 * pasoF);
    forma(g, 'M-6 11 Q-5 -11 3 -5 Q10 -3 13 11', null, '#514136', 2.3);
    recorte(g, 'M-11 9 L18 9 L23 41 L-14 44 Z',
      degradado(g, -12, 11, 21, 45, '#edd6a3', '#be9662'), '#634b36', 1.65, 2, 2);
    forma(g, 'M-6 12 L-9 39 M15 12 L17 37 M-11 33 Q4 29 21 33', null, '#815f44ab', 1.1);
    forma(g, 'M-4 9 Q-4 -5 3 -5 Q12 -4 14 9', null, '#8b653d', 2.0);
    g.restore();
  }
  g.translate(3 + duda * 3, hombro - 23);
  g.rotate(duda * .13 - avance * .045);
  if (moderno) elipse(g, -33, -8, 11, 13, '#372e29', TINTA, 2.3);
  recorte(g, 'M-35 -7 Q-36 -28 -12 -35 Q12 -42 31 -24 Q40 -11 34 11 Q27 35 4 36 Q-21 39 -34 17 Q-38 4 -35 -7Z',
    degradado(g, -24, -33, 22, 34, '#fffdf7', '#fffdf7', '#eedfca'), '#292729', 3.0, 2, 3);
  forma(g, 'M-35 -4 Q-40 -18 -26 -30 Q-17 -42 2 -38 Q28 -39 34 -21 Q36 -18 34 -12 Q21 -16 14 -23 Q8 -15 -5 -13 Q0 -17 -5 -20 Q-15 -11 -25 -9 L-29 4Z',
    '#37302f', TINTA, 2.25);
  forma(g, 'M-29 -18 Q-17 -33 -7 -32 M4 -33 Q18 -34 26 -25', null, '#7f6253', 1.65);
  const pestaña = (t + .83) % 3.7 < .113;
  for (const [idx, ox] of [-10, 13].entries()) {
    const mirada = mira * 5;
    const yy = duda * 3.4;
    forma(g, `M${ox - 6} ${-9 - idx * duda * 4} Q${ox - 1} ${-13 - idx * duda * 3} ${ox + 6} -10`, null, '#332d2e', 2.42);
    if (pestaña) forma(g, `M${ox - 5} 4 Q${ox} 7 ${ox + 6} 3`, null, '#373032', 2);
    else {
      elipse(g, ox + mirada, 2 + yy, 2.75, 3.6, '#302d30');
      elipse(g, ox + mirada + .75, 1 + yy, .62, .64, '#fff8de');
    }
  }
  forma(g, `M-3 22 Q3 ${24 - duda * 8} 10 ${21 + duda * 2}`, null, '#362e31', 2.05);
  g.restore();
}

export function luzOptica(g, x, y, color = '#ffdd9548', fuerza = .34) {
  const brillo = g.createRadialGradient(x, y, 20, x, y, 730);
  brillo.addColorStop(0, color);
  brillo.addColorStop(.64, '#77513407');
  brillo.addColorStop(1, '#17232700');
  g.fillStyle = brillo;
  g.fillRect(0, 0, 960, 540);
  const vi = g.createRadialGradient(492, 245, 210, 492, 245, 605);
  vi.addColorStop(0, '#13232600');
  vi.addColorStop(1, `rgba(21,26,32,${fuerza})`);
  g.fillStyle = vi;
  g.fillRect(0, 0, 960, 540);
}

export function tiempo(f, dur, a = 0, b = 1) {
  return paso(a * dur, b * dur, f);
}
