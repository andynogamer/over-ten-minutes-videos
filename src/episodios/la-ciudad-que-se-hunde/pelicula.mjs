import {pintar as pintarMotor} from '../../motor/escena.mjs';
import {registro} from './escenas/registro.mjs';

// Punto único de dibujo: lo usan Remotion (preview) y el renderizador de Node.
export function pintar(canvas, frame, tiempos, opciones = {}) {
  pintarMotor(canvas, frame, tiempos, registro, opciones);
}
