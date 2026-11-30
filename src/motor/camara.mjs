import {clamp, paso} from './tinta.mjs';

export const ANCHO = 960;
export const ALTO = 540;

export function interpol(a, b, u) {
  const k = clamp(u);
  return {
    x: a.x + (b.x - a.x) * k,
    y: a.y + (b.y - a.y) * k,
    zoom: a.zoom + (b.zoom - a.zoom) * k,
    rot: (a.rot ?? 0) + ((b.rot ?? 0) - (a.rot ?? 0)) * k,
  };
}

export function camaraDe(escena, u) {
  const c = escena.camara;
  if (!c) return {x: ANCHO / 2, y: ALTO / 2, zoom: 1, rot: 0};
  const a = {x: ANCHO / 2, y: ALTO / 2, zoom: 1, rot: 0, ...(c.a ?? {})};
  const b = {x: ANCHO / 2, y: ALTO / 2, zoom: 1, rot: 0, ...(c.b ?? a)};
  const k = c.ease === 'lineal' ? clamp(u) : paso(0, 1, u);
  return interpol(a, b, k);
}

export function aplicarCamara(g, cam) {
  g.translate(ANCHO / 2, ALTO / 2);
  g.rotate((cam.rot ?? 0) * Math.PI / 180);
  g.scale(cam.zoom, cam.zoom);
  g.translate(-cam.x, -cam.y);
}

export function conCamara(g, cam, dibujar) {
  g.save();
  aplicarCamara(g, cam);
  dibujar(g);
  g.restore();
}

// Desplaza una capa a distinta velocidad que la cámara. Sirve para dar
// profundidad a montañas, nubes y primeros términos de papel.
export function paralaje(g, cam, factor, dibujar) {
  g.save();
  g.translate(ANCHO / 2, ALTO / 2);
  g.scale(cam.zoom, cam.zoom);
  g.translate(-ANCHO / 2 - (cam.x - ANCHO / 2) * factor, -ALTO / 2 - (cam.y - ALTO / 2) * factor);
  dibujar(g);
  g.restore();
}
