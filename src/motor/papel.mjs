import {C} from './paleta.mjs';
import {azar, caja, capa, degradado, elipse, forma, grano, linea, texto} from './tinta.mjs';

export function fondoPapel(g, w, h, {
  claro = C.papelClaro, medio = C.papel, oscuro = C.papelOscuro, fuerzaGrano = 0.085,
} = {}) {
  caja(g, 0, 0, w, h, 0, degradado(g, 0, 0, w, h, claro, medio, oscuro));
  // Manchas de humedad y fibras: dos capas muy suaves, nunca symmetric.
  const r = azar(911);
  for (let i = 0; i < 24; i++) {
    const x = r() * w, y = r() * h, rx = 30 + r() * 150, ry = 6 + r() * 55;
    elipse(g, x, y, rx, ry, i % 3 === 0 ? '#8b6b4420' : '#fff8e012');
  }
  for (let i = 0; i < 60; i++) {
    const x = r() * w, y = r() * h, l = 4 + r() * 22;
    linea(g, [[x, y], [x + l, y + (r() - 0.5) * 2]], i % 4 ? '#7c5f3f16' : '#fff9e83a', 0.55);
  }
  grano(g, w, h, fuerzaGrano);
}

export function vineta(g, w, h, fuerza = 0.28) {
  const grad = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.2, w / 2, h / 2, Math.max(w, h) * 0.72);
  grad.addColorStop(0, 'rgba(20,16,12,0)');
  grad.addColorStop(1, 'rgba(20,16,12,' + fuerza + ')');
  g.fillStyle = grad;
  g.fillRect(0, 0, w, h);
}

export function papelRecortado(g, d, relleno, {
  borde = '#8b7257', grosor = 1, sombra = 3, dx = 2, dy = 4,
} = {}) {
  g.save();
  g.translate(dx, dy);
  forma(g, d, '#2b211a30');
  g.restore();
  forma(g, d, relleno, borde, grosor);
}

export function pliegue(g, x1, y1, x2, y2, color = '#6f583e2e') {
  linea(g, [[x1, y1], [x2, y2]], color, 1.1);
  linea(g, [[x1 + 1, y1 + 1], [x2 + 1, y2 + 1]], '#fff8e83a', 0.7);
}

export function cinta(g, x, y, ancho, alto, giro = -0.08, color = '#d7c39d') {
  g.save();
  g.translate(x, y);
  g.rotate(giro);
  caja(g, 0, 0, ancho, alto, 0.5, color, '#9b8462', 0.6);
  for (let i = 6; i < ancho; i += 11) linea(g, [[i, 1], [i - 4, alto - 1]], '#fff9e345', 0.7);
  g.restore();
}

export function sello(g, txt, x, y, r, color = C.ladrillo) {
  g.save();
  g.translate(x, y);
  g.rotate(-0.16);
  g.strokeStyle = color;
  g.lineWidth = 2;
  g.beginPath();
  g.arc(0, 0, r, 0, Math.PI * 2);
  g.stroke();
  g.beginPath();
  g.arc(0, 0, r - 5, 0, Math.PI * 2);
  g.stroke();
  texto(g, txt, 0, 4, r * 0.46, color, {font: 'Archivo', weight: 'bold', align: 'center'});
  g.restore();
}

export function trama(g, x, y, w, h, paso, color = '#3c3c3c26', r = 0.8) {
  for (let yy = y; yy < y + h; yy += paso) {
    for (let xx = x + ((Math.round((yy - y) / paso) % 2) * paso / 2); xx < x + w; xx += paso) {
      elipse(g, xx, yy, r, r, color);
    }
  }
}

export function etiqueta(g, txt, x, y, {
  color = C.tinta, fondo = C.papelClaro, borde = C.tinta, size = 9.4,
  align = 'left', alpha = 1,
} = {}) {
  g.save();
  g.globalAlpha *= alpha;
  g.font = 'bold ' + size + 'px "Archivo"';
  const ancho = g.measureText(txt.toUpperCase()).width + 12;
  const x0 = align === 'center' ? x - ancho / 2 : align === 'right' ? x - ancho : x;
  caja(g, x0, y - size - 4, ancho, size + 8, 1, fondo, borde, 0.65);
  texto(g, txt.toUpperCase(), x0 + 6, y, size, color, {font: 'Archivo', weight: 'bold', align: 'left'});
  g.restore();
}

export function lineaTemblor(g, x1, y1, x2, y2, color, w = 2, seed = 7) {
  const r = azar(seed);
  const n = Math.max(3, Math.round(Math.hypot(x2 - x1, y2 - y1) / 14));
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const nx = -(y2 - y1), ny = x2 - x1;
    const m = Math.hypot(nx, ny) || 1;
    const off = (r() - 0.5) * 2.8;
    pts.push([x1 + (x2 - x1) * u + nx / m * off, y1 + (y2 - y1) * u + ny / m * off]);
  }
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (const p of pts.slice(1)) g.lineTo(p[0], p[1]);
  g.strokeStyle = color;
  g.lineWidth = w;
  g.stroke();
}
