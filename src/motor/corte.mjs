import {C, PALETAS} from './paleta.mjs';
import {
  azar, caja, degradado, elipse, forma, grano, linea, local, mix, paso, texto,
} from './tinta.mjs';
import {etiqueta, lineaTemblor, trama} from './papel.mjs';
import {cifra, kicker, rotulo} from './tipografia.mjs';

function capa(g, y, alto, relleno, borde, seed = 1, ampx = 2.2) {
  const r = azar(seed);
  g.beginPath();
  g.moveTo(-30, y);
  for (let x = -30; x <= 990; x += 12) {
    g.lineTo(x, y + Math.sin((x + seed * 17) * 0.018) * ampx + (r() - 0.5) * 2.2);
  }
  g.lineTo(990, y + alto);
  g.lineTo(-30, y + alto);
  g.closePath();
  g.fillStyle = relleno;
  g.fill();
  g.strokeStyle = borde;
  g.lineWidth = 0.9;
  g.stroke();
}

function edificio(g, x, y, w, h, color, borde, ventanas = true) {
  caja(g, x, y - h, w, h, 0.8, color, borde, 0.9);
  if (ventanas) {
    for (let yy = y - h + 8; yy < y - 8; yy += 11) {
      for (let xx = x + 5; xx < x + w - 4; xx += 8) {
        if ((xx + yy) % 3 !== 0) caja(g, xx, yy, 3.2, 4.2, 0.3, '#f4dfae');
      }
    }
  }
}

function catedral(g, x, y, s = 1, hundimiento = 0, grieta = 0) {
  g.save();
  g.translate(x, y + hundimiento);
  g.rotate(-0.018 - grieta * 0.012);
  g.scale(s, s);
  // Cuerpo y torres.
  caja(g, -54, -52, 108, 52, 1, PALETAS.ciudad.piedra, '#6c5a45', 1.1);
  for (const tx of [-47, 33]) {
    caja(g, tx, -86, 20, 86, 1, '#e2cca1', '#6c5a45', 1.1);
    forma(g, 'M' + (tx - 2) + ' -86 L' + (tx + 10) + ' -105 L' + (tx + 22) + ' -86Z', '#b98762', '#6c5a45', 1);
    linea(g, [[tx + 10, -105], [tx + 10, -114]], '#6c5a45', 1.2);
    caja(g, tx + 5, -78, 9, 13, 4, '#5b4a3c', '#6c5a45', 0.6);
  }
  // Nave central y cúpula.
  caja(g, -30, -68, 60, 68, 1, '#d8c198', '#6c5a45', 1.1);
  elipse(g, 0, -72, 25, 15, '#c9ae7f', '#6c5a45', 1.1);
  forma(g, 'M-25 -72 Q0 -96 25 -72Z', '#b08a60', '#6c5a45', 1);
  linea(g, [[0, -95], [0, -104]], '#6c5a45', 1.2);
  // Puerta y ventanas.
  caja(g, -9, -34, 18, 34, 5, '#6b4b37', '#4a3529', 0.9);
  for (const wx of [-39, 39]) {
    caja(g, wx - 4, -42, 8, 16, 4, '#5b4a3c', '#6c5a45', 0.6);
  }
  // Grietas de la fachada.
  if (grieta > 0.05) {
    g.save();
    g.globalAlpha = Math.min(1, grieta);
    lineaTemblor(g, 12, -52, 20, -20, C.tinta, 1.2, 44);
    lineaTemblor(g, 20, -20, 14, 0, C.tinta, 0.9, 45);
    g.restore();
  }
  g.restore();
}

function pozo(g, x, y, nivel, t) {
  const fondo = 438;
  linea(g, [[x, y], [x, fondo]], '#4d4a45', 4.2);
  linea(g, [[x, y], [x, fondo]], '#b8b3a3', 1.6);
  caja(g, x - 9, y - 12, 18, 9, 1, '#b15a3f', '#5c3d31', 0.9);
  // Balancín.
  const ang = Math.sin(t * 1.6 + x) * 0.12;
  g.save();
  g.translate(x, y - 10);
  g.rotate(ang);
  linea(g, [[-16, 0], [16, 0]], '#4b4a45', 2.4);
  linea(g, [[14, 0], [14, 12]], '#4b4a45', 1.6);
  g.restore();
  // Columna de agua que sube por el pozo.
  const aguaY = nivel + 8;
  linea(g, [[x, aguaY], [x, fondo]], '#5fa0a5', 1.4);
  for (let i = 0; i < 3; i++) {
    const yy = aguaY + ((t * 12 + i * 19) % 26);
    elipse(g, x, yy, 2.2, 2.2, '#9fd0cd');
  }
}

function flechaAbajo(g, x, y1, y2, color, w = 1.2) {
  linea(g, [[x, y1], [x, y2]], color, w);
  forma(g, `M${x - 5} ${y2 - 7} L${x} ${y2} L${x + 5} ${y2 - 7}Z`, color);
}

function etiquetaLinea(g, txt, x, y, tx, ty, color = C.tinta) {
  linea(g, [[x, y], [tx, ty]], color, 0.6);
  elipse(g, x, y, 1.5, 1.5, color);
  rotulo(g, txt, tx + (tx > x ? 4 : -4), ty + 3, {
    size: 8.2, color: C.marfil, fondo: C.teal, borde: C.teal,
    align: tx > x ? 'left' : 'right',
  });
}

export function corte(g, t, e, m) {
  const u = m.u;
  const hund = 14 * paso(0.38, 0.92, u);
  const nivel = mix(352, 414, paso(0.30, 0.88, u));
  const grieta = paso(0.62, 0.95, u);
  const r = azar(2024);

  // Cielo y sol.
  caja(g, 0, 0, 960, 540, 0, degradado(g, 0, 0, 0, 250, '#f3e2c2', '#e9d3ad'));
  const halo = g.createRadialGradient(730, 80, 4, 730, 80, 100);
  halo.addColorStop(0, '#fff4c9cc');
  halo.addColorStop(1, '#fff4c900');
  g.fillStyle = halo;
  g.fillRect(620, -20, 220, 210);
  elipse(g, 730, 80, 25, 25, '#ffe9a8', '#d7b16d', 0.8);

  // Cordillera lejana.
  forma(g, 'M-20 206 L70 152 L135 194 L210 143 L295 196 L380 158 L470 198 L560 149 L650 193 L742 156 L830 196 L922 154 L990 198 L990 250 L-20 250Z',
    '#8fa99d', '#6e877d', 1);
  for (let i = 0; i < 6; i++) {
    g.save();
    g.globalAlpha = 0.24;
    forma(g, `M${70 + i * 148} 196 L${96 + i * 148} 174 L${122 + i * 148} 196Z`, '#f5e7c9');
    g.restore();
  }

  // Ciudad de papel sobre la superficie.
  g.save();
  g.translate(0, hund);
  const base = 232;
  // Edificios laterales.
  for (const [x, w, h, col] of [
    [-20, 55, 54, '#b58a63'], [36, 34, 72, '#9b7a5f'], [72, 48, 44, '#c39d73'],
    [196, 40, 62, '#a37d5e'], [238, 58, 38, '#bd946a'], [300, 30, 76, '#96745a'],
    [700, 52, 46, '#b58a63'], [754, 36, 66, '#9b7a5f'], [792, 46, 54, '#c39d73'],
    [840, 40, 80, '#a37d5e'], [882, 50, 42, '#bd946a'], [934, 34, 64, '#96745a'],
  ]) {
    edificio(g, x, base, w, h, col, '#6d5844');
  }
  // Palacio y catedral al centro.
  edificio(g, 380, base, 56, 42, '#d1b489', '#6d5844');
  edificio(g, 442, base, 34, 56, '#c3a476', '#6d5844');
  catedral(g, 500, base, 1.02, 0, grieta);
  edificio(g, 574, base, 46, 48, '#c8aa7e', '#6d5844');
  edificio(g, 624, base, 42, 34, '#d1b489', '#6d5844');

  // Calle, banquetas y una persona a escala.
  caja(g, -20, base - 3, 1000, 9, 0, '#b69a72', '#6d5844', 0.8);
  for (let x = -10; x < 980; x += 26) linea(g, [[x, base + 6], [x + 14, base + 6]], '#8e7252', 0.7);
  // Persona diminuta.
  local(g, 322, base - 2, 0.32, 0, () => {
    elipse(g, 0, -80, 12, 13, C.marfil, C.tinta, 1.6);
    linea(g, [[0, -66], [0, -24]], C.tinta, 2.4);
    linea(g, [[0, -52], [-9, -36]], C.tinta, 2.1);
    linea(g, [[0, -52], [9, -34]], C.tinta, 2.1);
    linea(g, [[0, -24], [-7, -2]], C.tinta, 2.2);
    linea(g, [[0, -24], [7, -2]], C.tinta, 2.2);
    forma(g, 'M-8 -58 Q0 -62 8 -58 L7 -44 L-7 -44Z', '#a64b38', C.tinta, 1.2);
  });
  g.restore();

  // Suelo: capas del subsuelo.
  const sup = 238 + hund;
  capa(g, sup, 38, '#a8794f', '#6f5138', 3, 1.4); // relleno
  capa(g, sup + 36, 108, PALETAS.corte.arcilla, '#5f4b3b', 7, 2.4); // arcilla
  capa(g, sup + 142, 66, '#577f80', '#3d6265', 11, 1.6); // acuífero
  capa(g, sup + 206, 96, '#827765', '#5e574b', 17, 2.1); // tepetate

  // Vetas y piedras de la arcilla.
  for (let i = 0; i < 46; i++) {
    const x = r() * 1000 - 20, y = sup + 48 + r() * 88;
    linea(g, [[x, y], [x + 8 + r() * 24, y + (r() - 0.5) * 2]], i % 4 ? '#6b5542aa' : '#b08a63aa', 0.6);
  }
  for (let i = 0; i < 28; i++) {
    const x = r() * 1000 - 20, y = sup + 46 + r() * 92;
    elipse(g, x, y, 1.2 + r() * 2.2, 0.8 + r() * 1.5, '#5d4b3b77');
  }
  // Bloques del tepetate.
  for (let i = 0; i < 30; i++) {
    const x = r() * 1000 - 20, y = sup + 216 + r() * 72;
    caja(g, x, y, 12 + r() * 20, 5 + r() * 8, 0.5, '#91867566', '#6a635744', 0.5);
  }
  // Agua del acuífero: puntos y nivel.
  trama(g, 0, sup + 150, 960, 48, 9, '#9fd0d030', 0.9);
  g.save();
  g.globalAlpha = 0.5;
  for (let i = 0; i < 22; i++) {
    elipse(g, r() * 960, sup + 150 + r() * 44, 1.2 + r() * 2, 0.7, '#c8e7e2');
  }
  g.restore();

  // Nivel freático: baja y deja al descubierto la arcilla.
  g.save();
  g.setLineDash([7, 5]);
  linea(g, [[0, nivel], [960, nivel]], '#8fd0cf', 1.7);
  g.restore();
  g.save();
  g.globalAlpha = 0.16;
  caja(g, 0, nivel, 960, sup + 206 - nivel, 0, '#68a6aa');
  g.restore();
  rotulo(g, 'NIVEL FREÁTICO', 18, nivel - 6, {
    size: 8, color: C.marfil, fondo: C.agua, borde: C.aguaProfunda,
  });
  // Flecha que marca el descenso.
  flechaAbajo(g, 120, nivel - 30, nivel - 8, '#cfe8e3', 1.1);

  // Pozos y extracción.
  for (const x of [250, 520, 754]) pozo(g, x, sup, nivel, t);
  flechaAbajo(g, 250, sup + 40, nivel + 10, C.rojo, 1.1);
  flechaAbajo(g, 520, sup + 40, nivel + 10, C.rojo, 1.1);
  flechaAbajo(g, 754, sup + 40, nivel + 10, C.rojo, 1.1);
  rotulo(g, 'EXTRACCIÓN', 520, nivel + 28, {
    size: 8, color: C.marfil, fondo: C.rojo, borde: '#6d211a', align: 'center',
  });

  // Compresión de la arcilla.
  if (u > 0.35) {
    const a = paso(0.35, 0.6, u);
    g.save();
    g.globalAlpha = a;
    for (const x of [160, 400, 640, 850]) {
      linea(g, [[x, sup + 62], [x, sup + 118]], '#3f3328', 0.8);
      forma(g, `M${x - 3.5} ${sup + 62} L${x} ${sup + 54} L${x + 3.5} ${sup + 62}Z`, '#3f3328');
      forma(g, `M${x - 3.5} ${sup + 118} L${x} ${sup + 126} L${x + 3.5} ${sup + 118}Z`, '#3f3328');
    }
    g.restore();
  }

  // Grieta que sube desde la arcilla hasta la calle.
  if (grieta > 0.02) {
    g.save();
    g.globalAlpha = Math.min(1, grieta);
    lineaTemblor(g, 596, sup + 2, 604, sup + 46, '#2b2621', 2.1, 71);
    lineaTemblor(g, 604, sup + 46, 592, sup + 84, '#2b2621', 1.7, 72);
    lineaTemblor(g, 592, sup + 84, 602, sup + 122, '#2b2621', 1.2, 73);
    g.restore();
  }

  // Rótulos de las capas.
  etiquetaLinea(g, 'CIUDAD', 942, sup - 8, 902, sup + 18);
  etiquetaLinea(g, 'ARCILLA LACUSTRE', 942, sup + 86, 902, sup + 108);
  etiquetaLinea(g, 'ACUÍFERO', 942, sup + 170, 902, sup + 178);
  etiquetaLinea(g, 'TEPETATE', 942, sup + 248, 902, sup + 244);

  // Cifra de contexto.
  g.save();
  g.globalAlpha = 0.9;
  cifra(g, '−30 cm', 74, 82, 34, {color: C.rojo, align: 'left'});
  kicker(g, 'POR AÑO EN ZONAS CRÍTICAS', 74, 100, {size: 8.2, color: C.tintaSuave, tracking: 1.8});
  g.restore();

  grano(g, 960, 540, 0.06);
}
