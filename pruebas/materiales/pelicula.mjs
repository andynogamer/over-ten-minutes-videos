import {
  azar, caja, capa, degradado, elipse, forma, grano, linea, mix, paso, texto,
} from '../../src/motor/tinta.mjs';

const W = 960;
const H = 540;
const oro = '#efbf75';
const crema = '#f4e5c5';
const carbon = '#1e2522';

function mesa(g, x, y, escala) {
  const fondo = capa('muestra-materiales-mesa', W, H, 1.5, (c) => {
    c.fillStyle = degradado(c, 30, 40, 890, 510, '#626a51', '#39463d', '#222e2b');
    c.fillRect(0, 0, W, H);
    const r = azar(901);
    for (let i = 0; i < 700; i++) {
      const px = r() * W, py = r() * H;
      linea(c, [[px, py], [px + 1 + r() * 11, py + r() - 0.4]], i % 3 ? '#b1b99423' : '#1a242833', 0.65);
    }
    grano(c, W, H, 0.19);
  });
  g.drawImage(fondo, 0, 0, W, H);
  const luz = g.createRadialGradient(x, y, escala * 0.18, x, y, escala);
  luz.addColorStop(0, '#f8cf8d23');
  luz.addColorStop(1, '#121b2a24');
  g.fillStyle = luz;
  g.fillRect(0, 0, W, H);
}

function audifonos(g, cuadro, contacto, corte) {
  mesa(g, 480, 240, 630);
  const u = paso(contacto, corte - 5, cuadro);
  g.save();
  g.translate(mix(-260, 810, u), 0);
  g.rotate(-0.15);
  const tira = 'M-370 357 L124 354 L134 362 L319 358 L317 419 L-104 422 L-365 419 Z';
  g.translate(3, 8);
  forma(g, tira, '#131b206f');
  g.translate(-3, -8);
  forma(g, tira, degradado(g, 0, 358, 60, 420, '#a1744d', '#b68e61', '#7f523c'), '#f2c78c', 0.8);
  g.restore();
  forma(g, 'M427 238 L427 217 C427 145 533 145 533 217 L533 238', null, '#141a19', 14);
  forma(g, 'M427 234 L427 213 C427 143 533 143 533 213 L533 234', null, oro, 7);
  caja(g, 416, 215, 22, 46, 8, crema, carbon, 2);
  caja(g, 522, 215, 22, 46, 8, crema, carbon, 2);
  texto(g, 'USA AUDÍFONOS', 480, 317, 40, '#fff0cf', {font: 'Archivo'});
}

function tarjeta(g, x, y) {
  const arte = capa('muestra-materiales-tarjeta', 530, 302, 1.5, (c) => {
    const borde = 'M13 31 L251 15 L509 11 L520 264 L302 289 L24 287 Z';
    c.save();
    c.translate(5, 8);
    forma(c, borde, '#151c1a7d');
    c.restore();
    forma(c, borde, '#ad8556', '#3e392e', 1.4);
    c.translate(0, -4);
    forma(c, borde, degradado(c, 25, 24, 514, 272, '#fbecce', '#ebe0bd', '#c9a679'), '#e5d4ae', 1.5);
    c.save();
    c.clip(new Path2D(borde));
    c.translate(256, 144);
    c.rotate(-0.18);
    for (let i = 0; i < 11; i++) {
      const r = 18 + i * 13;
      c.save();
      c.scale(1.54, 0.7);
      c.rotate(i * 0.09);
      forma(c, `M${-r} 0 Q${-r * 1.16} ${-r * .74} 0 ${-r}
        Q${r * .76} ${-r * 1.02} ${r} 0 Q${r * 1.05} ${r * .85} 0 ${r}
        Q${-r * .76} ${r * 1.04} ${-r} 0 Z`, null, i === 5 ? '#9d553f' : '#6f7d665f', i === 5 ? 2.6 : 1.3);
      c.restore();
    }
    c.restore();
    c.save();
    c.clip(new Path2D(borde));
    grano(c, 530, 302, 0.21);
    c.restore();
  });
  g.drawImage(arte, x, y, 530, 302);
}

function mano(g, x, y, giro) {
  g.save();
  g.translate(x, y);
  g.rotate(giro);
  forma(g, 'M207 82 L139 89 Q120 88 106 73 L81 53 Q66 63 54 51 L48 44 Q41 49 31 41 L8 25 Q-10 14 -4 6 Q1 -1 14 5 L40 16 L70 18 L52 6 Q44 -3 49 -8 Q55 -14 67 -8 L119 13 Q128 17 143 38 L210 31 Z', '#20282968');
  g.translate(-2, -5);
  forma(g, 'M207 82 L139 89 Q120 88 106 73 L81 53 Q66 63 54 51 L48 44 Q41 49 31 41 L8 25 Q-10 14 -4 6 Q1 -1 14 5 L40 16 L70 18 L52 6 Q44 -3 49 -8 Q55 -14 67 -8 L119 13 Q128 17 143 38 L210 31 Z',
    degradado(g, 6, 0, 138, 96, '#f9ecd0', '#ecce9e', '#ad8057'), carbon, 2.6);
  forma(g, 'M39 16 Q52 26 58 35 M48 44 L34 32 M81 53 Q75 44 67 42 M4 6 Q12 8 15 15', null, '#805b4a', 1.8);
  forma(g, 'M139 36 L226 26 L230 94 L141 91 Q128 77 139 36 Z', '#a55748', carbon, 2.6);
  linea(g, [[143, 40], [149, 85]], '#e4956a', 1.8);
  g.restore();
}

function piedra(g, x, y, escala) {
  const arte = capa('muestra-materiales-piedra', 400, 250, 1.5, (c) => {
    const borde = 'M29 132 L73 66 L177 31 L254 40 L345 70 L370 126 L333 171 L240 188 L134 187 L47 167 Z';
    elipse(c, 198, 166, 173, 61, '#18211f6e');
    forma(c, 'M29 132 L47 167 L134 187 L240 188 L333 171 L370 126 L349 175 L324 199 L232 214 L139 211 L52 189 L32 170 Z',
      degradado(c, 30, 90, 344, 220, '#8d8270', '#514a43', '#363832'), '#252a26', 2.3);
    forma(c, borde, degradado(c, 72, 52, 335, 178, '#dbba92', '#ad8f71', '#786653'), '#403932', 2.1);
    c.save();
    c.clip(new Path2D(borde));
    const r = azar(1971);
    for (let i = 0; i < 620; i++) {
      const px = r() * 400, py = r() * 230, radio = 0.45 + r() * 3.5;
      elipse(c, px, py, radio * 1.7, radio * 0.53, i % 5 ? '#513d322e' : '#fae0ae80');
    }
    forma(c, 'M85 79 L132 75 L170 91 L207 83 L224 91 L244 90 L301 114 L357 117', null, '#5c4d43', 2);
    forma(c, 'M79 87 L131 82 L169 97 L204 91 L226 99 L247 97 L301 122 L358 124', null, '#f4cb91ad', 1.6);
    grano(c, 400, 250, 0.18);
    c.restore();
  });
  g.drawImage(arte, x, y, 400 * escala, 250 * escala);
}

function planoPapel(g, cuadro, contacto) {
  mesa(g, 386, 232, 565);
  piedra(g, 254, 178, 1.03);
  const viaje = paso(contacto, contacto + 38, cuadro);
  const x = mix(156, 561, viaje);
  tarjeta(g, x, 108);
  const alcance = 180 * (1 - paso(contacto - 16, contacto, cuadro));
  const salida = 180 * paso(contacto + 39, contacto + 54, cuadro);
  mano(g, x + 492 + alcance + salida, 228, -0.09);
}

function planoPiedra(g, cuadro, contacto) {
  mesa(g, 330, 238, 550);
  const avance = paso(contacto, contacto + 15, cuadro);
  const x = mix(162, 297, avance);
  const y = mix(76, 98, avance);
  g.save();
  g.translate(0, 16);
  forma(g, 'M0 344 L960 321 L960 549 L0 549 Z', '#20312a88');
  linea(g, [[0, 344], [960, 321]], '#a4af8c6a', 2);
  g.restore();
  piedra(g, x, y, 1.58);
  const retirada = 166 * paso(contacto + 15, contacto + 33, cuadro);
  const alcance = 180 * (1 - paso(contacto - 19, contacto, cuadro));
  mano(g, x + 56 - alcance - retirada, y + 230, Math.PI + 0.08);
}

function planoAgua(g, cuadro, impacto) {
  mesa(g, 654, 255, 620);
  const x = 619, y = 322;
  elipse(g, x + 12, y + 27, 249, 149, '#1825237d');
  elipse(g, x, y + 15, 248, 148, '#253632', '#232a25', 3);
  elipse(g, x, y, 252, 146, degradado(g, 432, 195, 839, 428, '#bbb79a', '#727a66', '#434f47'), '#a9a488', 2.5);
  elipse(g, x, y + 2, 204, 112, degradado(g, 466, 232, 788, 416, '#466f68', '#39625e', '#1f4146'), '#344a41', 3);
  forma(g, 'M428 312 C460 269 518 246 584 242 M464 354 Q505 398 572 408 M817 326 Q806 364 771 385', null, '#bac5a57d', 2);
  const boquilla = 158 - 85 * paso(impacto - 9, impacto + 15, cuadro);
  g.save();
  g.translate(x, boquilla);
  forma(g, 'M-31 -170 L31 -170 L26 -48 Q23 -30 11 -22 L6 -2 Q0 5 -6 -2 L-11 -22 Q-24 -32 -26 -48 Z',
    degradado(g, -32, -40, 28, -40, '#263a33', '#c8d8bd', '#536e65', '#213f37'), '#172d26', 2);
  linea(g, [[-17, -100], [-15, -48], [-8, -31]], '#f0e9b7ac', 2);
  g.restore();
  if (cuadro >= impacto - 10 && cuadro < impacto) {
    const u = (cuadro - impacto + 10) / 10;
    const gotaY = mix(168, y, u * u);
    elipse(g, x, gotaY, 7 - u * 1.5, 9 + u * 5, '#a5e1d5', '#cde7cc', 1.2);
    elipse(g, x - 2, gotaY - 4, 1.8, 3.3, '#fff4cc');
  }
  for (let i = 0; i < 3; i++) {
    const u = (cuadro - impacto - i * 4) / 49;
    if (u < 0 || u >= 1) continue;
    const r = 4 + 171 * (1 - (1 - u) ** 1.55);
    g.save();
    g.globalAlpha = (1 - u) ** 1.6;
    elipse(g, x, y, r, r * 0.53, null, '#b1ded2', 1.9);
    elipse(g, x, y + 1.5, r + 2, r * 0.53 + 1, null, '#24484a', 1.3);
    g.restore();
  }
}

export function pintar(canvas, cuadro, tiempos) {
  const g = canvas.getContext('2d');
  const {cortes, foley} = tiempos;
  g.save();
  g.scale(canvas.width / W, canvas.height / H);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  if (cuadro < cortes.papel) audifonos(g, cuadro, foley[0].cuadro, cortes.papel);
  else if (cuadro < cortes.piedra) planoPapel(g, cuadro, foley[1].cuadro);
  else if (cuadro < cortes.agua) planoPiedra(g, cuadro, foley[2].cuadro);
  else planoAgua(g, cuadro, foley[3].cuadro);
  g.restore();
}
