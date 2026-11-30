import * as acto0 from './acto0.mjs';
import {catedral as catedralViva} from './catedral-viva.mjs';

// Cada tipo de escena del guion apunta a una función que dibuja en 960 × 540.
// Los actos nuevos se agregan aquí sin tocar el motor.
export const registro = {
  ...acto0,
  catedral: catedralViva,
};
