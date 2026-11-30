import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {createCanvas, Path2D as SkiaPath} from '@napi-rs/canvas';
import {configurar, caja, degradado, linea, texto} from '../src/motor/tinta.mjs';
import {registrarFuentes} from '../src/motor/fuentes.mjs';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const val = (flag, fallback) => {
  const i = args.indexOf(flag);
  return i >= 0 ? args[i + 1] : fallback;
};
const slug = val('--episodio', 'la-ciudad-que-se-hunde');
const dirEp = path.join(RAIZ, 'src', 'episodios', slug);
const salida = path.join(dirEp, 'publicacion');
fs.mkdirSync(salida, {recursive: true});

globalThis.Path2D = SkiaPath;
configurar((w, h) => createCanvas(w, h));
registrarFuentes(RAIZ);

const arte = path.join(salida, 'arte.mjs');
if (fs.existsSync(arte)) {
  const {opciones} = await import(pathToFileURL(arte).href);
  const versiones = path.join(RAIZ, 'out', 'master');
  fs.mkdirSync(versiones, {recursive: true});
  for (const [i, dibujar] of opciones.entries()) {
    const portada = createCanvas(3840, 2160);
    const ctx = portada.getContext('2d');
    ctx.scale(4, 4);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    dibujar(ctx);
    const nombre = `miniatura-${['a', 'b'][i]}`;
    fs.writeFileSync(path.join(salida, `${nombre}.png`), portada.toBuffer('image/png'));
    fs.writeFileSync(path.join(versiones, `${nombre}.jpg`), portada.toBuffer('image/jpeg', 91));
    console.log(path.join(versiones, `${nombre}.jpg`));
  }
  process.exit(0);
}

const {pintar} = await import(pathToFileURL(path.join(dirEp, 'pelicula.mjs')).href);
const lienzo = createCanvas(1920, 1080);
const g = lienzo.getContext('2d');

function base(tipo, frame) {
  const tiempos = {
    fps: 30, ancho: 1920, alto: 1080, frames: 120,
    escenas: [{id: 't', tipo, desde: 0, hasta: 120, capitulo: 0, fuente: '', props: {}}],
    capitulos: [], grupos: [],
  };
  pintar(lienzo, frame, tiempos, {subtitulos: false, chip: false, vineta: 0.2});
  g.save();
  g.scale(2, 2);
}

function sombraInferior() {
  const grad = g.createLinearGradient(0, 230, 0, 540);
  grad.addColorStop(0, 'rgba(18,25,24,0)');
  grad.addColorStop(1, 'rgba(18,25,24,0.82)');
  g.fillStyle = grad;
  g.fillRect(0, 200, 960, 340);
}

function rotuloSerie(y = 474) {
  g.save();
  g.globalAlpha = 0.9;
  texto(g, 'BAJO LA SUPERFICIE', 52, y, 10, '#e8bf7c', {
    font: 'Archivo', weight: 'bold', align: 'left',
  });
  linea(g, [[52, y + 10], [170, y + 10]], '#c48a3f', 1.2);
  g.restore();
}

function guardar(nombre) {
  g.restore();
  const ruta = path.join(salida, nombre);
  fs.writeFileSync(ruta, lienzo.toBuffer('image/png'));
  console.log(ruta);
}

// A · La catedral y la grieta.
base('catedral', 24);
sombraInferior();
texto(g, 'LA CIUDAD', 52, 416, 66, '#fff7e6', {
  font: 'Fraunces', weight: '600', align: 'left', outline: '#1d2a27', width: 5,
});
texto(g, 'QUE SE HUNDE', 52, 478, 66, '#e8bf7c', {
  font: 'Fraunces', weight: '600', align: 'left', outline: '#1d2a27', width: 5,
});
rotuloSerie(520);
guardar('miniatura-a.png');

// B · El corte: no es el peso, es el agua.
base('corte', 78);
sombraInferior();
g.save();
g.globalAlpha = 0.38;
caja(g, 0, 0, 960, 540, 0, '#102a2b');
g.restore();
texto(g, 'NO ES', 52, 300, 58, '#fff7e6', {
  font: 'Fraunces', weight: '600', align: 'left', outline: '#102a2b', width: 5,
});
texto(g, 'EL PESO', 52, 362, 58, '#fff7e6', {
  font: 'Fraunces', weight: '600', align: 'left', outline: '#102a2b', width: 5,
});
texto(g, 'ES EL AGUA', 52, 448, 68, '#e8bf7c', {
  font: 'Fraunces', weight: '600', align: 'left', outline: '#102a2b', width: 5,
});
rotuloSerie(490);
guardar('miniatura-b.png');
