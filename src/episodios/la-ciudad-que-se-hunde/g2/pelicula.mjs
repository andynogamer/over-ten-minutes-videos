import {caja, degradado, elipse, forma, linea, mix, paso, texto} from '../../../motor/tinta.mjs';
import {CAL, imprimir, luzOptica, mesa, recorte} from './acabado.mjs';
import {dibujarPlaza} from './plaza.mjs';
import {dibujarSubsuelo} from './subsuelo.mjs';
import {dibujarAtlas} from './atlas.mjs';
import {dibujarValle} from './valle.mjs';

const plaza = new Set(['plaza', 'mirada', 'losa', 'contraplano', 'regla', 'salida', 'fachada', 'arco']);
const suelo = new Set(['llave', 'estratos', 'bomba', 'poro', 'niveles', 'doscalles']);
const atlas = new Set(['mesa', 'valle', 'norte', 'sur', 'este', 'isla', 'calzadas', 'mezcla', 'dique',
  'ruta', 'acueducto', 'sitio', 'corteagua', 'nortesalida']);
const valle = new Set(['orilla', 'canal', 'calleagua', 'embarcadero', 'cesto', 'regreso', 'huerta', 'chinampa',
  'raíces', 'cosecha', 'cargacanoa', 'aguavista', 'colonia', 'cuenca', 'inundacion']);

function intro(g, f, [roce]) {
  mesa(g);
  imprimir(g, 'intro/guia', c => {
    for (const [x,y] of [[118,77],[842,77],[118,466],[842,466]]) {
      linea(c,[[x-12,y],[x+12,y]],'#dbac6e8a',.9);
      linea(c,[[x,y-12],[x,y+12]],'#dbac6e8a',.9);
      elipse(c,x,y,5,5,null,'#d7ac737e',.8);
    }
    const arco = 'M419 237 L419 197 C419 109 541 109 541 197 L541 238';
    c.save(); c.translate(3,5);
    forma(c,arco,null,'#253633',18);
    c.restore();
    forma(c,arco,null,'#bd8b55',14);
    forma(c,'M415 230 L415 195 C415 108 539 109 539 195 L539 228',null,'#f5cb84',3);
    for (const x of [405,523]) {
      caja(c,x+3,202,33,68,10,'#273737','#2d3230',2);
      caja(c,x,200,33,63,10,degradado(c,x,204,x+36,255,'#f1d8a1','#d0ab72','#9b7452'),'#54493b',2.5);
      linea(c,[[x+22,209],[x+22,255]],'#926f4f',1.4);
      linea(c,[[x+25,208],[x+25,253]],'#ebca8b',1.05);
    }
    texto(c,'USA AUDÍFONOS',480,326,42,CAL,{font:'Archivo',outline:'#213536',width:1.5});
  });
  const u = paso(roce, 59, f);
  g.save();
  g.translate(mix(-366,945,u),0);
  g.rotate(-.12);
  const d='M-502 389 L-20 389 L65 381 L346 379 L346 449 L-94 454 L-502 448Z';
  recorte(g,d,degradado(g,-241,387,135,458,'#d7b37b','#b5875a','#a8784e'),'#cda678',1.3,2,7);
  linea(g,[[-389,412], [284,402]],'#905f46',1.7);
  linea(g,[[-390,415], [284,406]],'#ecd09876',1);
  for (let i=0;i<33;i++) linea(g,[[-264+i*16,406],[-264+i*16,415]],'#805e4269',.8);
  g.restore();
}

export function pintar(canvas, frame, tiempos) {
  const escena = tiempos.escenas.findLast(e => frame >= e.desde);
  const {id, desde, hasta, contactos} = escena;
  const f = frame - desde;
  const dur = hasta - desde;
  const g = canvas.getContext('2d');
  g.save();
  g.scale(canvas.width / 960, canvas.height / 540);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  if (id === 'auriculares') intro(g, f, contactos);
  else if (plaza.has(id)) dibujarPlaza(g,f,dur,contactos,id);
  else if (suelo.has(id)) dibujarSubsuelo(g,f,dur,contactos,id);
  else if (atlas.has(id)) dibujarAtlas(g,f,dur,contactos,id);
  else if (valle.has(id)) dibujarValle(g,f,dur,contactos,id);
  else throw new Error('Plano de G2 sin dibujo: ' + id);
  luzOptica(g, 230, 125, '#ffe6a224', .18);
  g.restore();
}
