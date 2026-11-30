// Registro de fuentes para el renderizador de Node. En el navegador se cargan
// con @font-face desde el punto de entrada de Remotion.
import path from 'node:path';
import {GlobalFonts} from '@napi-rs/canvas';

const FUENTES = [
  ['Fraunces.ttf', 'Fraunces'],
  ['Archivo.ttf', 'Archivo'],
  ['IBMPlexMono-Regular.ttf', 'IBM Plex Mono'],
  ['Caveat.ttf', 'Caveat'],
];

export function registrarFuentes(raiz) {
  const carpeta = path.join(raiz, 'public', 'fuentes');
  const registradas = [];
  for (const [archivo, familia] of FUENTES) {
    const ruta = path.join(carpeta, archivo);
    try {
      const ok = GlobalFonts.registerFromPath(ruta, familia);
      if (ok) registradas.push(familia);
    } catch {
      // Si una fuente falta, el motor cae a la familia de respaldo del sistema.
    }
  }
  return registradas;
}
