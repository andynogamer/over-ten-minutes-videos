import {C} from '../../../motor/paleta.mjs';
import {
  azar, caja, degradado, elipse, forma, grano, linea, local, mix, paso, texto,
} from '../../../motor/tinta.mjs';
import {actor} from '../../../motor/reparto.mjs';
import {catedralFachada} from './acto0.mjs';
import {kicker} from '../../../motor/tipografia.mjs';

// Una plaza viva: cuatro planos dentro de la misma escena. La cámara no se queda
// quieta y siempre hay algo que se mueve en primer término, en el fondo o en el aire.

function ease(x) {
  const u = Math.max(0, Math.min(1, x));
  return u * u * (3 - 2 * u);
}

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
}

function cielo(g, t) {
  caja(g, -80, -40, 1120, 420, 0, degradado(g, 0, 0, 0, 360, '#f8e6c6', '#ecd2a9', '#ddbd91'));
  const halo = g.createRadialGradient(754, 104, 5, 754, 104, 150);
  halo.addColorStop(0, '#fff2c4d0');
  halo.addColorStop(1, '#fff2c400');
  g.fillStyle = halo;
  g.fillRect(600, -40, 310, 310);
  elipse(g, 754, 104, 28, 28, '#ffe9ae', '#d4ae6d', 0.8);
  for (let i = 0; i < 5; i++) {
    const x = ((i * 247 + t * (2.2 + i * 0.3)) % 1200) - 100;
    nube(g, x, 82 + (i % 3) * 34, 0.6 + i * 0.08, i % 2 ? '#fff1d077' : '#fff6e0aa');
  }
  for (let i = 0; i < 9; i++) {
    const x = 120 + i * 104 + Math.sin(t * 0.22 + i) * 16;
    const y = 140 + (i % 4) * 21 + Math.sin(t * 0.5 + i) * 3;
    g.save();
    g.globalAlpha = 0.55;
    linea(g, [[x - 5, y], [x, y - 3], [x + 5, y]], '#4d5f57', 1);
    linea(g, [[x, y - 3], [x + 1.5, y - 5]], '#4d5f57', 0.8);
    g.restore();
  }
}

function ciudad(g, t, r) {
  // Tres capas de edificios. La primera es la más cercana a la plaza.
  for (let i = 0; i < 14; i++) {
    const x = -60 + i * 78 + r() * 12;
    const w = 48 + r() * 34;
    const h = 40 + r() * 52;
    const y = 382;
    const col = ['#a97b5d', '#b98862', '#c79c72', '#9f7458'][i % 4];
    caja(g, x, y - h, w, h, 0, col, '#6e5541', 0.9);
    forma(g, `M${x - 3} ${y - h} L${x + w * .5} ${y - h - 12} L${x + w + 3} ${y - h}Z`, '#8d5a45', '#5d4432', 0.8);
    // Balcones y ventanas.
    for (let k = 4; k < w - 5; k += 9) {
      for (let j = 8; j < h - 5; j += 12) {
        if ((k + j) % 5 === 0) continue;
        caja(g, x + k, y - h + j, 4, 5.2, 0.3, '#f0d9a8', '#7b624b', 0.35);
      }
    }
    if (i % 3 === 0) {
      caja(g, x + 6, y - h + 18, w - 12, 2, 0, '#6f5540');
      for (let k = 8; k < w - 8; k += 6) linea(g, [[x + k, y - h + 18], [x + k, y - h + 24]], '#5f4937', 0.4);
    }
    // Tinaco o chimenea.
    if (i % 4 === 1) {
      caja(g, x + w * .65, y - h - 18, 7, 8, 1, '#8d8f83', '#5f6158', 0.5);
    }
    // Ropa tendida.
    if (i % 4 === 2) {
      const ly = y - h + 9;
      linea(g, [[x + 5, ly], [x + w - 5, ly + 2]], '#6f5540', 0.5);
      for (let k = 8; k < w - 8; k += 7) {
        const sw = Math.sin(t * 2.1 + k) * 1.5;
        caja(g, x + k, ly, 4, 7, 0.5, ['#b45a45', '#e8d6b0', '#6f8b7c'][k % 3]);
        linea(g, [[x + k + 2, ly + 7], [x + k + 2 + sw, ly + 10]], '#6f5540', 0.4);
      }
    }
  }
  // Cúpulas y pretiles del fondo.
  for (let i = 0; i < 4; i++) {
    const x = 84 + i * 248;
    caja(g, x - 4, 326, 8, 16, 1, '#c9ad86', '#6e4a37', 0.7);
    elipse(g, x, 322, 15, 10, '#b07352', '#6e4a37', 0.8);
  }
}

function plaza(g, t, sombra = true) {
  caja(g, -20, 436, 1000, 130, 0, degradado(g, 0, 436, 0, 540, '#c9ab83', '#ad8d69'));
  for (let i = 0; i < 16; i++) {
    const y = 444 + i * i * 0.42 + i * 4.4;
    linea(g, [[-20, y], [980, y]], i % 2 ? '#a5846055' : '#e4cda466', 0.7);
  }
  for (let i = -8; i <= 16; i++) {
    linea(g, [[480 + i * 34, 436], [480 + i * 112, 540]], '#9d7c5b44', 0.7);
  }
  if (sombra) {
    g.save();
    g.globalAlpha = 0.13;
    forma(g, 'M360 438 L600 438 L430 540 L150 540Z', '#3b2b20');
    g.restore();
  }
  // Charco y reflejo.
  g.save();
  g.globalAlpha = 0.22;
  elipse(g, 676, 500, 52, 10, '#5e8e91');
  g.globalAlpha = 0.18;
  elipse(g, 676, 498, 34, 5, '#d7e8dc');
  g.restore();
  for (let i = 0; i < 4; i++) {
    const x = 632 + Math.sin(t * 1.3 + i) * 3 + i * 18;
    linea(g, [[x, 498 + i * 2], [x + 22, 498 + i * 2]], '#e8f2e455', 0.6);
  }
}

function farol(g, x, y) {
  linea(g, [[x, y], [x, y - 108]], '#4c4238', 2.1);
  linea(g, [[x, y], [x - 7, y + 8]], '#4c4238', 2.1);
  linea(g, [[x, y], [x + 7, y + 8]], '#4c4238', 2.1);
  forma(g, `M${x} ${y - 108} L${x - 7} ${y - 122} L${x + 7} ${y - 122}Z`, '#4c4238', '#2f2922', 1);
  const halo = g.createRadialGradient(x, y - 114, 1, x, y - 114, 34);
  halo.addColorStop(0, '#ffe6a577');
  halo.addColorStop(1, '#ffe6a500');
  g.fillStyle = halo;
  g.fillRect(x - 40, y - 154, 80, 80);
  caja(g, x - 3.5, y - 122, 7, 10, 0.5, '#f4d48f', '#4c4238', 0.6);
}

function bandera(g, x, y, t) {
  linea(g, [[x, y], [x, y - 210]], '#6d5a45', 2.8);
  elipse(g, x, y - 214, 3, 3, '#c48a3f', '#5f4835', 0.6);
  const a = Math.sin(t * 2.3) * 8, b = Math.sin(t * 2.3 + 1.2) * 6;
  forma(g, `M${x + 2} ${y - 204} Q${x + 46} ${y - 212 + a} ${x + 92} ${y - 204} L${x + 92} ${y - 160} Q${x + 46} ${y - 152 + b} ${x + 2} ${y - 160}Z`,
    '#3f7a5c', '#2f5d46', 1);
  forma(g, `M${x + 34} ${y - 201} Q${x + 58} ${y - 185 + a * .5} ${x + 62} ${y - 157} L${x + 34} ${y - 160}Z`,
    '#f4e8cd', null, 0);
  forma(g, `M${x + 62} ${y - 200} Q${x + 78} ${y - 190 + b * .4} ${x + 92} ${y - 184} L${x + 92} ${y - 160} Q${x + 78} ${y - 168} ${x + 62} ${y - 157}Z`,
    '#a64b38', null, 0);
  elipse(g, x + 46, y - 181, 3, 3, '#c48a3f', '#6f4a2f', 0.4);
}

function paloma(g, x, y, s, t, fase = 0) {
  local(g, x, y, s, 0, () => {
    elipse(g, 0, 3, 12, 3, '#3b2b2033');
    const pic = Math.max(0, Math.sin(t * 5 + fase)) * 5;
    elipse(g, 0, -9, 12, 8, '#d9d4c6', '#5d5a51', 1.1);
    forma(g, 'M-10 -10 L-22 -5 L-12 -3Z', '#b9b5a7', '#5d5a51', 0.6);
    g.save();
    g.translate(9, -15 + pic);
    elipse(g, 0, 0, 5, 5, '#cfc9ba', '#5d5a51', 0.8);
    forma(g, 'M4 1 L10 2 L4 4Z', '#c48a3f', '#6f4a2f', 0.4);
    elipse(g, 3, -1, 0.9, 0.9, C.tinta);
    g.restore();
    linea(g, [[-3, -2], [-4, 2]], '#8a5a3f', 0.8);
    linea(g, [[3, -2], [4, 2]], '#8a5a3f', 0.8);
  });
}

function pajaro(g, x, y, s, t, fase = 0) {
  const a = Math.sin(t * 7 + fase) * 7;
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.globalAlpha = 0.75;
  linea(g, [[-9, a * .2], [0, -3], [9, a * .2]], '#4d5f57', 1.2);
  g.restore();
}

function perro(g, x, y, s, t) {
  local(g, x, y, s, 0, () => {
    elipse(g, 0, 2, 17, 4, '#3b2b2033');
    elipse(g, 0, -7, 16, 7, '#8f6c4e', '#4f3b2c', 1.1);
    elipse(g, 14, -13, 7, 6, '#9d7856', '#4f3b2c', 1);
    forma(g, 'M18 -16 L24 -22 L21 -13Z', '#8f6c4e', '#4f3b2c', 0.7);
    forma(g, 'M10 -17 L7 -23 L14 -18Z', '#6f4f38', '#4f3b2c', 0.6);
    const wag = Math.sin(t * 5) * 3;
    linea(g, [[-14, -8], [-22, -5 + wag], [-26, -10 + wag]], '#4f3b2c', 1.3);
    linea(g, [[-6, -2], [-7, 2]], '#4f3b2c', 1.2);
    linea(g, [[6, -2], [7, 2]], '#4f3b2c', 1.2);
  });
}

function mujer(g, x, y, s, t, {dir = 0.2, ojos = 'alarma', boca = 'asombro', pasoPie = 0, bob = 0, lean = 0, inclinacion = -0.08} = {}) {
  actor(g, {x, y, s, dir, ojos, boca, pasoPie, bob, lean, inclinacion}, t);
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  forma(g, 'M-13 78 L13 78 L20 141 L-20 141Z', '#7d3f3a', '#3e2a28', 1.2);
  for (let i = -2; i <= 2; i++) linea(g, [[i * 5, 82], [i * 7, 139]], '#5d2f2d', 0.7);
  const viento = Math.sin(t * 2.1) * 2;
  // Rebozo cruzado: cubre un hombro y deja el cuello libre.
  forma(g, `M-21 38 Q-6 32 12 44 L9 70 Q-6 62 -19 58Z`, '#b25a45', '#4d2e28', 1);
  forma(g, `M9 44 L20 52 L17 76 L8 68Z`, '#9c4a3d', '#4d2e28', 1);
  forma(g, `M-18 41 Q-5 36 9 45 L8 ${50 + viento} Q-6 42 -18 ${49 + viento}Z`, '#d98a5f', '#7d3f2a', 0.6);
  linea(g, [[-16, 47], [8, 54]], '#f0c9a0', 0.7);
  g.restore();
  caja(g, x + 32 * s, y + 50 * s, 18 * s, 21 * s, 2, '#b23a2e', '#5f2c22', 0.8);
  linea(g, [[x + 36 * s, y + 50 * s], [x + 40 * s, y + 42 * s]], '#5f2c22', 1);
  linea(g, [[x + 46 * s, y + 50 * s], [x + 42 * s, y + 42 * s]], '#5f2c22', 1);
}

function hombre(g, x, y, s, t, {dir = -0.2, ojos = 'calma', pasoPie = 0, lean = 0} = {}) {
  actor(g, {x, y, s, jefe: true, dir, ojos, boca: 'recta', pasoPie, lean}, t);
  g.save();
  g.translate(x + 18 * s, y + 44 * s);
  g.rotate(0.18);
  caja(g, 0, 0, 14 * s, 18 * s, 0.5, '#e9dcc4', '#6b5a49', 0.6);
  for (let i = 3; i < 15; i += 4) linea(g, [[2, i * s], [12 * s, i * s]], '#8f7a60', 0.45);
  g.restore();
}

function puesto(g, x, y, t) {
  local(g, x, y, 0.72, 0, () => {
    caja(g, -18, -44, 52, 44, 2, '#b5714e', '#5f4432', 1);
    caja(g, -22, -48, 60, 6, 1, '#d7a26a', '#6f4e36', 0.8);
    for (let i = 0; i < 3; i++) {
      elipse(g, -2, -38 + i * 6, 5, 2, '#e8d2a2');
      elipse(g, 18, -38 + i * 6, 5, 2, '#c96a55');
    }
    linea(g, [[-20, -48], [-24, -76]], '#6f4e36', 1.2);
    linea(g, [[36, -48], [40, -76]], '#6f4e36', 1.2);
    forma(g, 'M-28 -76 L44 -76 L36 -66 L-20 -66Z', '#a64b38', '#5f2c22', 1);
    // Vapor.
    for (let i = 0; i < 5; i++) {
      const f = (t * 0.3 + i * 0.18) % 1;
      g.save();
      g.globalAlpha = (1 - f) * 0.22;
      elipse(g, 8 + Math.sin(t + i) * 4, -48 - f * 36, 5 + f * 4, 3 + f * 3, '#f4e8d0');
      g.restore();
    }
  });
}

function hoja(g, x, y, s, t) {
  g.save();
  g.translate(x, y);
  g.rotate(Math.sin(t * 2.5) * 0.6);
  g.globalAlpha = 0.8;
  forma(g, 'M0 0 Q8 -5 16 0 Q8 5 0 0Z', '#b9773f', '#6f462b', 0.5);
  g.restore();
}

function polvo(g, t, n = 26) {
  for (let i = 0; i < n; i++) {
    const x = (i * 67 + t * 9) % 980, y = 300 + (i * 31) % 220;
    g.save();
    g.globalAlpha = 0.12 + (i % 3) * 0.04;
    elipse(g, x, y - Math.sin(t * 0.4 + i) * 8, 0.9, 0.9, '#fff6dc');
    g.restore();
  }
}

function shotA(g, t, v) {
  const z = 1 + 0.10 * ease(v);
  const cx = 480 + 14 * ease(v);
  g.save();
  g.translate(cx, 270);
  g.scale(z, z);
  g.translate(-480, -270);
  cielo(g, t);
  montana(g, 430, 306, 300, 184, '#77968b', '#5c7a71', '#67877d');
  montana(g, 690, 306, 260, 146, '#89a397', '#637f76', '#718e83');
  montana(g, 250, 306, 210, 104, '#9db2a3', '#70887d', '#7e978b');
  forma(g, 'M-20 306 L80 250 L150 292 L232 236 L320 298 L430 306 L-20 306Z', '#8ea89a', '#6e877c', 0.9);
  const r = azar(77);
  ciudad(g, t, r);
  catedralFachada(g, 480, 438, 1.02, 0, 0, t);
  plaza(g, t);

  bandera(g, 874, 436, t);
  farol(g, 168, 438);
  farol(g, 790, 438);
  puesto(g, 744, 452, t);

  // Barrendero.
  actor(g, {x: 618, y: 436, s: 0.58, dir: -0.3, ojos: 'calma', boca: 'recta', pasoPie: Math.sin(t * 3) * 5}, t);
  linea(g, [[622, 486], [640, 520]], '#6f4e36', 1.6);
  forma(g, 'M640 520 L662 526 L660 530 L636 524Z', '#c48a3f', '#5f4835', 0.7);

  // Mujer camina hacia la catedral y se detiene al final.
  const caminar = Math.min(1, v / 0.75);
  const xm = 208 + 88 * ease(caminar);
  const mirada = v > 0.62 ? 'alarma' : 'calma';
  mujer(g, xm, 424, 0.68, t, {
    dir: 0.22, ojos: mirada, boca: v > 0.62 ? 'asombro' : 'recta',
    pasoPie: v < 0.75 ? Math.sin(t * 4.2) * 5 : 0,
    bob: v < 0.75 ? Math.abs(Math.sin(t * 4.2)) * 1.6 : 0,
    lean: 0.04, inclinacion: v > 0.62 ? -0.14 : -0.06,
  });
  // Hombre con periódico.
  hombre(g, 712, 428, 0.62, t, {dir: -0.2, ojos: v > 0.7 ? 'alarma' : 'calma'});

  // Palomas y perro.
  for (const [px, py, sf, f] of [[380, 500, 0.9, 0], [430, 510, 0.75, 1.6], [560, 505, 0.85, 3.1], [300, 512, 0.7, 4.4], [642, 516, 0.65, 2.2]]) {
    paloma(g, px, py, sf, t, f);
  }
  perro(g, 584, 516, 0.55, t);
  polvo(g, t, 20);
  grano(g, 960, 540, 0.05);
  g.restore();
}

function shotB(g, t, v) {
  const z = 1.5 + 0.12 * ease(v);
  const cx = 390 + 42 * ease(v);
  const cy = 330 - 18 * ease(v);
  g.save();
  g.translate(480, 270);
  g.scale(z, z);
  g.translate(-cx, -cy);

  // Base de la catedral y cielo lejano.
  caja(g, -80, -120, 1120, 320, 0, degradado(g, 0, -80, 0, 180, '#e9d3ad', '#d7b98e'));
  catedralFachada(g, 480, 250, 0.9, 0, 0.3, t);

  // Suelo de losas grandes.
  caja(g, -80, 230, 1120, 420, 0, '#cdb08a');
  const r = azar(404);
  for (let y = 236; y < 600; y += 58) {
    for (let x = -60 + (y % 116 ? 32 : 0); x < 1040; x += 92) {
      caja(g, x, y, 88, 54, 1.5, r() > 0.5 ? '#d8bd98' : '#c9ab83', '#b69a78', 0.55);
      for (let k = 0; k < 3; k++) linea(g, [[x + 5, y + 9 + k * 13], [x + 80, y + 10 + k * 13]], '#c4a98844', 0.45);
    }
  }
  // Sombra de la catedral.
  g.save();
  g.globalAlpha = 0.14;
  forma(g, 'M-80 230 L260 230 L120 470 L-80 510Z', '#3b2b20');
  g.restore();

  // Charco con reflejo.
  g.save();
  g.globalAlpha = 0.25;
  elipse(g, 320, 390, 120, 26, '#5e8e91');
  g.globalAlpha = 0.16;
  elipse(g, 320, 388, 86, 15, '#d7e8dc');
  g.restore();
  for (let i = 0; i < 5; i++) {
    const xx = 240 + i * 32, yy = 386 + Math.sin(t * 1.4 + i) * 4;
    linea(g, [[xx, yy], [xx + 26, yy + 1]], '#e8f2e455', 0.8);
  }
  // Reflejo vertical de las torres.
  g.save();
  g.globalAlpha = 0.16;
  for (const tx of [276, 364]) {
    caja(g, tx, 330, 8, 52, 1, '#6f8f86');
    forma(g, `M${tx - 3} 330 L${tx + 4} 308 L${tx + 11} 330Z`, '#6f8f86');
  }
  g.restore();

  // Grieta principal: un hueco oscuro, no una viga.
  const grieta = paso(0.0, 0.4, v);
  if (grieta > 0.02) {
    const pts = [[120, 600], [152, 560], [188, 542], [208, 502], [250, 484], [276, 444], [318, 432], [348, 392], [390, 382], [418, 350], [452, 342], [472, 312], [510, 302], [538, 270], [570, 262], [590, 252]];
    g.save();
    g.globalAlpha = Math.min(1, grieta);
    const trazo = (desplazamiento, color, ancho) => {
      g.beginPath();
      g.moveTo(pts[0][0] + desplazamiento, pts[0][1] + desplazamiento);
      for (const p of pts.slice(1)) g.lineTo(p[0] + desplazamiento, p[1] + desplazamiento);
      g.strokeStyle = color;
      g.lineWidth = ancho;
      g.stroke();
    };
    // Sombra profunda.
    trazo(3.2, '#4a3828aa', 7);
    // Cuerpo.
    trazo(0, '#2a211b', 4.8);
    trazo(0, '#17110d', 2.2);
    // Bordes rotos: piedritas claras fuera del hueco.
    for (let i = 2; i < pts.length - 2; i += 3) {
      const [x, y] = pts[i];
      const lado = i % 2 ? 1 : -1;
      forma(g, `M${x} ${y} L${x + 7 * lado} ${y - 3} L${x + 5 * lado} ${y + 4}Z`, '#b69a78', null, 0);
      forma(g, `M${x + 2} ${y + 2} L${x + 9 * lado} ${y + 1} L${x + 7 * lado} ${y + 6}Z`, '#8f7657', null, 0);
    }
    // Ramas.
    for (let i = 2; i < pts.length - 2; i += 2) {
      const [x, y] = pts[i];
      const dir = i % 4 ? 1 : -1;
      linea(g, [[x, y], [x + 13 * dir, y + 17]], '#2a211b', 1.1);
      linea(g, [[x + 7 * dir, y + 9], [x + 18 * dir, y + 7]], '#2a211b', 0.7);
    }
    // Piedritas y hierba.
    for (let i = 0; i < 18; i++) {
      const p = pts[i % pts.length];
      elipse(g, p[0] + (i % 4) * 4, p[1] + 5 + (i % 3) * 4, 1.1 + (i % 2), 0.7, i % 3 ? '#7d6a55' : '#a58a6a');
    }
    for (let i = 0; i < 8; i++) {
      const p = pts[2 + i % (pts.length - 4)];
      linea(g, [[p[0], p[1]], [p[0] - 3 + i, p[1] - 8 - (i % 3) * 3]], '#5f7d4d', 0.8);
    }
    g.restore();
  }
  // Testigos de latón.
  for (const [px, py] of [[420, 364], [472, 312]]) {
    elipse(g, px, py, 4, 4, '#c9a15f', '#5c4630', 0.8);
    elipse(g, px, py, 1.4, 1.4, '#5c4630');
  }
  texto(g, 'NIVEL 2024', 482, 306, 7, C.rojo, {font: 'Archivo', weight: 'bold', align: 'left'});

  // Alcantarilla y moneda: detalles que también suenan.
  caja(g, 706, 424, 58, 30, 2, '#6f6252', '#3f3a33', 1.1);
  for (let i = 4; i < 54; i += 8) linea(g, [[706 + i, 427], [706 + i, 451]], '#3f3a33', 1.1);
  linea(g, [[710, 439], [760, 439]], '#3f3a33', 1.1);
  elipse(g, 322, 306, 5, 3.5, '#c9a15f', '#7a5a32', 0.7);
  linea(g, [[318, 304], [326, 303]], '#f3dfa8', 0.6);

  // Pie que entra y se detiene.
  const pasoPie = ease(Math.min(1, Math.max(0, (v - 0.15) / 0.30)));
  if (pasoPie > 0) {
    const fx = 190 + 74 * pasoPie;
    const fy = 500 - Math.sin(pasoPie * Math.PI) * 12;
    linea(g, [[fx - 6, fy - 120], [fx, fy - 28]], '#3b3a3f', 5.4);
    forma(g, `M${fx - 12} ${fy - 16} Q${fx - 2} ${fy - 30} ${fx + 24} ${fy - 18} L${fx + 30} ${fy - 4} L${fx - 14} ${fy - 2}Z`,
      '#5d4230', '#2f241c', 1.1);
    linea(g, [[fx - 10, fy - 8], [fx + 26, fy - 8]], '#2f241c', 0.7);
    g.save();
    g.globalAlpha = 0.2;
    elipse(g, fx + 8, fy + 4, 26, 5, '#2f241c');
    g.restore();
  }
  // Perro que olfatea y paloma que picotea.
  perro(g, 650, 470, 0.6, t);
  paloma(g, 560, 330, 0.7, t, 1.2);
  // Polvo que cae desde arriba.
  for (let i = 0; i < 22; i++) {
    const f = (t * 0.16 + i * 0.13) % 1;
    g.save();
    g.globalAlpha = (1 - f) * 0.45;
    elipse(g, 180 + (i * 37) % 620, 40 + f * 260, 1, 1, '#e8d4ad');
    g.restore();
  }
  grano(g, 960, 540, 0.055);
  g.restore();
}

function shotC(g, t, v) {
  const z = 1.9 + 0.1 * ease(v);
  const cy = 262 - 22 * ease(v);
  g.save();
  g.translate(480, 270);
  g.scale(z, z);
  g.translate(-420, -cy);

  caja(g, -80, -120, 1120, 300, 0, degradado(g, 0, -120, 0, 160, '#f6e1bd', '#e8c9a2'));
  for (let i = 0; i < 3; i++) nube(g, 120 + i * 260 + Math.sin(t * 0.2 + i) * 12, 30 + i * 24, 0.9);
  nube(g, 470 + Math.sin(t * 0.18) * 10, 138, 0.7);
  nube(g, 610 + Math.sin(t * 0.22) * 8, 158, 0.55);
  for (let i = 0; i < 7; i++) pajaro(g, 560 + i * 38, 80 + (i % 3) * 16, 0.8, t, i);

  catedralFachada(g, 480, 520, 1.0, 0, paso(0.1, 0.9, v), t);
  // Andamio en la torre izquierda.
  const ax = 356, ay = 150, aw = 84, ah = 210;
  for (let yy = ay; yy <= ay + ah; yy += 24) {
    linea(g, [[ax, yy], [ax + aw, yy]], '#6f5540', 1.2);
  }
  for (let xx = ax; xx <= ax + aw; xx += 28) {
    linea(g, [[xx, ay], [xx, ay + ah]], '#6f5540', 1.2);
  }
  for (let yy = ay; yy <= ay + ah; yy += 48) {
    linea(g, [[ax, yy], [ax + 28, yy + 48]], '#6f5540', 0.8);
    linea(g, [[ax + aw, yy], [ax + aw - 28, yy + 48]], '#6f5540', 0.8);
  }
  // Trabajador con martillo.
  const golpe = Math.abs(Math.sin(t * 3.2));
  linea(g, [[ax + 30, ay + 182], [ax + 92, ay + 182]], '#8b7055', 4);
  local(g, ax + 58, ay + 180, 0.42, 0, () => {
    elipse(g, 0, -80, 12, 13, C.marfil, C.tinta, 1.5);
    linea(g, [[0, -66], [0, -22]], C.tinta, 2.2);
    linea(g, [[0, -52], [-14, -34 - golpe * 8]], C.tinta, 2);
    linea(g, [[0, -52], [12, -36 + golpe * 6]], C.tinta, 2);
    linea(g, [[0, -22], [-7, 0]], C.tinta, 2);
    linea(g, [[0, -22], [7, 0]], C.tinta, 2);
    forma(g, 'M-8 -60 Q0 -64 8 -60 L7 -42 L-7 -42Z', '#c48a3f', C.tinta, 1);
    linea(g, [[12, -36 + golpe * 6], [24, -50 + golpe * 6]], '#5f4835', 1.6);
    caja(g, 22, -58 + golpe * 6, 12, 6, 1, '#8b8f88', '#4f4f48', 0.7);
  });
  // Pichón en el andamio y cubeta.
  paloma(g, ax + 14, ay + 34, 0.5, t, 0.7);
  linea(g, [[ax + 30, ay + 74], [ax + 30, ay + 150]], '#6f5540', 0.8);
  caja(g, ax + 24, ay + 150, 12, 14, 2, '#8b7055', '#4f3e30', 0.7);
  elipse(g, ax + 30, ay + 150, 5, 1.6, null, '#4f3e30', 0.6);
  // Polvo del martillo.
  for (let i = 0; i < 8; i++) {
    const f = (t * 0.7 + i * 0.13) % 1;
    g.save();
    g.globalAlpha = (1 - f) * 0.5;
    elipse(g, ax + 78 + f * 16, ay + 112 + f * 22, 1.8 + f * 3, 1.2 + f * 2, '#e8d4ad');
    g.restore();
  }
  // Aguja del reloj.
  const ang = t * 0.4;
  linea(g, [[384, 258], [384 + Math.cos(ang) * 10, 258 + Math.sin(ang) * 10]], '#3b2f26', 1.2);
  // Polvo y plumas.
  for (let i = 0; i < 24; i++) {
    const f = (t * 0.2 + i * 0.11) % 1;
    g.save();
    g.globalAlpha = (1 - f) * 0.4;
    elipse(g, 350 + (i * 29) % 220, 150 + f * 250, 1, 1, '#e8d4ad');
    g.restore();
  }
  grano(g, 960, 540, 0.05);
  g.restore();
}

function shotD(g, t, v) {
  const z = 1.12 - 0.14 * ease(v);
  const cx = 424 + 50 * ease(v);
  const cy = 330;
  g.save();
  g.translate(480, 270);
  g.scale(z, z);
  g.translate(-cx, -cy);

  cielo(g, t);
  montana(g, 430, 306, 300, 184, '#77968b', '#5c7a71', '#67877d');
  montana(g, 690, 306, 260, 146, '#89a397', '#637f76', '#718e83');
  ciudad(g, t, azar(19));
  // Catedral con un velo de papel muy leve para que el primer término mande.
  g.save();
  g.globalAlpha = 0.95;
  catedralFachada(g, 480, 438, 1.02, 0, 0.15, t);
  g.restore();
  g.save();
  g.globalAlpha = 0.06;
  caja(g, -20, 120, 1000, 340, 0, '#f4e4c8');
  g.restore();
  plaza(g, t);
  bandera(g, 872, 436, t);
  farol(g, 168, 438);
  farol(g, 790, 438);
  puesto(g, 760, 452, t);
  // Banco de piedra.
  caja(g, 592, 486, 62, 6, 1, '#8f7357', '#5f4a39', 0.7);
  caja(g, 598, 492, 5, 12, 0.5, '#6f5844', '#4f3e30', 0.6);
  caja(g, 643, 492, 5, 12, 0.5, '#6f5844', '#4f3e30', 0.6);

  // Gente de fondo.
  for (const [x, y, s, f] of [[700, 432, 0.42, 0], [760, 438, 0.40, 1.2], [820, 430, 0.44, 2.4]]) {
    actor(g, {x, y, s, dir: Math.sin(f) * 0.4, ojos: 'calma', boca: 'recta', pasoPie: Math.sin(t * 2 + f) * 3}, t);
  }
  // Niño con globo.
  const nx = 120 + 240 * ease(Math.min(1, v * 1.2));
  local(g, nx, 500, 0.42, 0, () => {
    elipse(g, 0, -78, 11, 12, C.marfil, C.tinta, 1.5);
    linea(g, [[0, -66], [0, -22]], C.tinta, 2.2);
    linea(g, [[0, -52], [-10, -34]], C.tinta, 2);
    linea(g, [[0, -52], [10, -34]], C.tinta, 2);
    linea(g, [[0, -22], [-6, 0]], C.tinta, 2);
    linea(g, [[0, -22], [6, 0]], C.tinta, 2);
    forma(g, 'M-7 -60 Q0 -64 7 -60 L6 -42 L-6 -42Z', '#356d64', C.tinta, 1);
  });
  linea(g, [[nx + 8, 470], [nx + 18, 380]], '#5f4a39', 1);
  elipse(g, nx + 20, 366, 12, 15, '#b23a2e', '#5f2c22', 1);
  elipse(g, nx + 16, 360, 3, 4, '#e8a08a');

  // Palomas y perro en la plaza.
  for (const [px, py, sf, f] of [[520, 508, 0.85, 0], [570, 516, 0.7, 1.8], [640, 510, 0.8, 3.2], [690, 518, 0.65, 4.5]]) {
    paloma(g, px, py, sf, t, f);
  }
  perro(g, 610, 516, 0.55, t);

  // Mujer en primer término: mira la catedral, luego la grieta, luego vuelve a mirar arriba.
  const miraAbajo = v > 0.32 && v < 0.55;
  const viento = Math.sin(t * 2.4) * 2.5;
  mujer(g, 300, 402, 0.92, t, {
    dir: miraAbajo ? -0.15 : 0.18, ojos: miraAbajo ? 'calma' : 'alarma',
    boca: miraAbajo ? 'preocupada' : 'asombro',
    inclinacion: miraAbajo ? 0.08 : -0.16,
    lean: 0.06, pasoPie: 0, bob: viento * 0.4,
  });
  // El hombre se acerca, baja el periódico y mira arriba.
  const entren = Math.min(1, Math.max(0, (v - 0.18) / 0.45));
  const xh = 860 - 230 * ease(entren);
  hombre(g, xh, 430, 0.72, t, {dir: -0.3, ojos: v > 0.5 ? 'alarma' : 'calma'});

  // Hojas que cruzan el primer término.
  for (let i = 0; i < 4; i++) {
    const hx = ((i * 240 + t * 40) % 1100) - 60;
    hoja(g, hx, 500 - (i % 2) * 30 + Math.sin(t * 2 + i) * 6, 0.8, t);
  }
  // Palomas que levantan vuelo.
  if (v > 0.55) {
    for (let i = 0; i < 5; i++) {
      pajaro(g, 560 + i * 34, 300 - (v - 0.55) * 220 - i * 12, 0.7, t, i);
    }
  }
  polvo(g, t, 22);
  grano(g, 960, 540, 0.05);
  g.restore();
}

export function catedral(g, t, e, m) {
  const u = m.u;
  if (u < 0.28) return shotA(g, t, u / 0.28);
  if (u < 0.55) return shotB(g, t, (u - 0.28) / 0.27);
  if (u < 0.78) return shotC(g, t, (u - 0.55) / 0.23);
  return shotD(g, t, (u - 0.78) / 0.22);
}
