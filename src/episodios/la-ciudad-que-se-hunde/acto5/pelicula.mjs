import {paso} from '../../../motor/tinta.mjs';
import {imprimir, luzOptica} from '../g2/acabado.mjs';
import {animarCasa} from '../acto4/casa.mjs';
import {W,H} from '../acto4/materiales.mjs';
import {animarAgua, escenasBalance, escenasRed} from './agua.mjs';
import {animarHouston, escenasHouston} from './houston.mjs';
import {animarCierre, escenasCierre} from './cierre.mjs';

export function pintar(canvas,frame,tiempos) {
  const e=tiempos.escenas.findLast(plano=>frame>=plano.desde);
  const f=frame-e.desde,dur=e.hasta-e.desde;
  const g=canvas.getContext('2d');
  g.save();g.scale(canvas.width/W,canvas.height/H);
  g.lineJoin='round';g.lineCap='round';
  if(escenasBalance.has(e.id)||escenasRed.has(e.id))animarAgua(g,f,dur,e.contactos,e.id);
  else if(escenasHouston.has(e.id))animarHouston(g,f,dur,e.contactos,e.id);
  else if(escenasCierre.has(e.id))animarCierre(g,f,dur,e.contactos,e.id);
  else throw new Error('Plano del quinto acto sin dibujo: '+e.id);
  if(e.id==='balance'&&f<37){
    g.save();g.globalAlpha=1-paso(5,37,f);
    imprimir(g,'acto5/cierre-acto4',c=>animarCasa(c,218,219,[68,116,166],'abasto'));
    g.restore();
  }
  luzOptica(g,248,122,'#ffd38b25',.18);
  g.restore();
}
