import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createCanvas, Path2D as SkiaPath} from '@napi-rs/canvas';
import {configurar} from '../src/motor/tinta.mjs';
import {registrarFuentes} from '../src/motor/fuentes.mjs';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const val = (flag, fallback) => {
  const i = args.indexOf(flag);
  return i >= 0 ? args[i + 1] : fallback;
};
const tiene = (flag) => args.includes(flag);

const episodio = val('--episodio', 'la-ciudad-que-se-hunde');
const dirEp = path.join(RAIZ, 'src', 'episodios', episodio);
const rutaTimeline = path.resolve(val('--timeline', path.join(dirEp, 'tiempos.json')));
const rutaPelicula = path.resolve(val('--pelicula', path.join(dirEp, 'pelicula.mjs')));
const salida = path.resolve(val('--salida', path.join(RAIZ, 'out', `${episodio}.mp4`)));
const escala = Number(val('--escala', 1));
const limpio = tiene('--limpio');
const audio = val('--audio', '');

if (!fs.existsSync(rutaTimeline)) {
  console.error(`No existe el timeline: ${rutaTimeline}`);
  console.error('Genera la voz y los tiempos, o usa --timeline para una prueba.');
  process.exit(1);
}
const tiempos = JSON.parse(fs.readFileSync(rutaTimeline, 'utf8').replace(/^\uFEFF/, ''));
const fps = Number(tiempos.fps ?? 30);
const ancho = Number(tiempos.ancho ?? 1920);
const alto = Number(tiempos.alto ?? 1080);
const desde = Math.max(0, Number(val('--desde', 0)));
const hasta = Math.min(Number(tiempos.frames) - 1, Number(val('--hasta', tiempos.frames - 1)));
const cuadro = val('--cuadro', null);

if (!Number.isFinite(escala) || escala <= 0) {
  console.error('La escala debe ser mayor que cero.');
  process.exit(1);
}

globalThis.Path2D = SkiaPath;
configurar((w, h) => createCanvas(w, h));
const fuentes = registrarFuentes(RAIZ);
console.log(`Fuentes: ${fuentes.join(', ') || 'sistema'}`);
console.log(`Timeline: ${tiempos.frames} cuadros · ${(tiempos.frames / fps).toFixed(2)}s · ${fps} fps`);
console.log(`Render: ${ancho}×${alto} × ${escala} · frames ${desde}-${hasta}${cuadro !== null ? ` · cuadro ${cuadro}` : ''}`);

const {pintar} = await import(pathToFileURL(rutaPelicula).href);
const lienzo = createCanvas(Math.round(ancho * escala), Math.round(alto * escala));

function pintarCuadro(frame) {
  pintar(lienzo, frame, tiempos, {subtitulos: !limpio});
}

fs.mkdirSync(path.dirname(salida), {recursive: true});

if (cuadro !== null) {
  const frame = Math.max(0, Math.min(tiempos.frames - 1, Number(cuadro)));
  pintarCuadro(frame);
  fs.writeFileSync(salida, lienzo.toBuffer('image/png'));
  console.log(`PNG: ${salida} (F${frame}, ${(frame / fps).toFixed(2)}s)`);
  process.exit(0);
}

const temporal = audio ? salida.replace(/\.mp4$/i, '.imagen.mp4') : salida;
const orden = [
  '-v', 'error', '-y',
  '-f', 'rawvideo', '-pixel_format', 'rgba',
  '-video_size', `${lienzo.width}x${lienzo.height}`,
  '-framerate', String(fps), '-i', 'pipe:0',
  '-an', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17',
  '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709',
  '-colorspace', 'bt709', '-vf', 'scale=out_color_matrix=bt709',
  '-movflags', '+faststart', temporal,
];
console.log(`Codificando${audio ? ' imagen' : ''}: ${temporal}`);
const ff = spawn('ffmpeg', orden, {stdio: ['pipe', 'ignore', 'inherit'], windowsHide: true});
const cerrado = once(ff, 'close');
let escritos = 0;
for (let f = desde; f <= hasta; f++) {
  pintarCuadro(f);
  if (!ff.stdin.write(Buffer.from(lienzo.data()))) {
    await once(ff.stdin, 'drain');
  }
  escritos++;
  if (escritos % 300 === 0) {
    console.log(`F${f}/${hasta} · ${(f / fps).toFixed(1)}s`);
  }
}
ff.stdin.end();
const [codigo] = await cerrado;
if (codigo) {
  console.error(`FFmpeg terminó con código ${codigo}`);
  process.exit(codigo);
}
console.log(`Imagen: ${temporal} · ${escritos} cuadros`);

if (audio && fs.existsSync(audio)) {
  const final = salida.replace(/\.mp4$/i, '.tmp.mp4');
  const mux = spawn('ffmpeg', [
    '-v', 'error', '-y', '-i', temporal, '-i', audio,
    '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k',
    '-shortest', '-movflags', '+faststart', final,
  ], {stdio: 'inherit', windowsHide: true});
  const [codigoMux] = await once(mux, 'close');
  if (codigoMux) process.exit(codigoMux);
  fs.renameSync(final, salida);
  fs.unlinkSync(temporal);
  console.log(`Máster: ${salida}`);
} else {
  if (audio) console.warn(`No existe el audio: ${audio}. Se dejó sólo la imagen.`);
  console.log(`Video: ${salida}`);
}
