import {paso} from '../../../motor/tinta.mjs';
import {imprimir, luzOptica} from '../g2/acabado.mjs';
import {calleCortada} from '../acto3/pelicula.mjs';
import {animarCatedral, escenasCatedral} from './catedral.mjs';
import {animarInfraestructura, escenasColector, escenasViaducto} from './infraestructura.mjs';
import {animarCasa, escenasCasa} from './casa.mjs';
import {W,H} from './materiales.mjs';

export function pintar(canvas,frame,tiempos) {
  const e=tiempos.escenas.findLast(plano=>frame>=plano.desde);
  const f=frame-e.desde,dur=e.hasta-e.desde;
  const g=canvas.getContext('2d');
  g.save();g.scale(canvas.width/W,canvas.height/H);
  g.lineJoin='round';g.lineCap='round';
  if(escenasCatedral.has(e.id))animarCatedral(g,f,dur,e.contactos,e.id);
  else if(escenasViaducto.has(e.id)||escenasColector.has(e.id))animarInfraestructura(g,f,dur,e.contactos,e.id);
  else if(escenasCasa.has(e.id))animarCasa(g,f,dur,e.contactos,e.id);
  else throw new Error('Plano del cuarto acto sin dibujo: '+e.id);
  if(e.id==='entrada'&&f<39){
    g.save();
    g.globalAlpha=1-paso(6,39,f);
    // Mismo estado que el cierre del acto 3. La curva del tubo entrega la forma al arco.
    imprimir(g,'acto4/cierre-acto3',c=>calleCortada(c,190,191,73,128,'tuberia'));
    g.restore();
  }
  luzOptica(g,248,122,'#ffd38b25',.18);
  g.restore();
}
