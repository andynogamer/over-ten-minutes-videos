import {azar, caja, degradado, elipse, flecha, forma, linea, mix, paso, texto} from '../../../motor/tinta.mjs';
import {fibras, imprimir, mano, mascara, mesa, placa, recorte, regla} from '../g2/acabado.mjs';
import {cota, ficha, grafito, marfil, referencia, tarjeta, tierra} from '../acto4/materiales.mjs';
import {land} from './natural-earth-houston.mjs';

export const escenasHouston=new Set(['houston','pozos','superficial','altura','pendiente']);
const kmLat=111.2, kmLon=kmLat*Math.cos(29.76*Math.PI/180), pxKm=5.02;
const proyecto=(lon,lat)=>[385+(lon+95.37)*kmLon*pxKm,266-(lat-29.76)*kmLat*pxKm];
const ventana='M119 121 L831 121 L831 421 L119 421Z';

function baseMapa(g) {
  imprimir(g,'acto5/houston/mapa',c=>{
    forma(c,ventana,degradado(c,461,119,831,421,'#a2b9a4','#67958e','#557f7b'),'#806e53',1.7);
    mascara(c,ventana,()=>{
      for(const pts of land){
        const d='M'+pts.map(p=>proyecto(...p).map(n=>n.toFixed(1)).join(' ')).join(' L')+'Z';
        forma(c,d,degradado(c,141,111,820,429,'#bead81','#a6a57c','#a19c76'),'#6c816b',1.6);
      }
      for(let x=119;x<831;x+=38)linea(c,[[x,121],[x,421]],'#5a67563e',.85);
      for(let y=121;y<421;y+=34)linea(c,[[119,y],[831,y]],'#5a675635',.9);
      fibras(c,{x:119,y:121,w:712,h:300,cantidad:4280,semilla:1988,tinte:'#e4d9aa72'});
      const r=azar(1619);
      for(let i=0;i<145;i++){
        const x=374+r()*398,y=275+r()*161,w=3+r()**2*18;
        linea(c,[[x,y],[x+w,y-.4]],'#cfdec065',.8);
      }
    });
    for(const [i,[nombre,lon,lat]] of [
      ['Houston',-95.3698,29.7604],['Pasadena',-95.2091,29.6911],['Baytown',-94.969,29.7355],
    ].entries()){
      const [x,y]=proyecto(lon,lat);
      elipse(c,x,y,i?3.2:5.1,i?3.2:5.1,'#735745','#e3ca95',1.2);
      texto(c,nombre,x+(i===2?10:-10),y+(i?19:-8),i?16:20,'#403a2d',{font:'Archivo',align:i===2?'left':'right'});
    }
    flecha(c,795,180,795,145,'#464635',2.4,7);
    texto(c,'N',795,138,15,'#464635',{font:'Archivo'});
    const x=143,y=386,L=20*pxKm;
    for(let i=0;i<2;i++)caja(c,x+i*L/2,y,L/2,5,.2,i?'#e5d3a2':'#5c5441','#5c5441',1);
    for(const dx of [0,L])linea(c,[[x+dx,y-3],[x+dx,y+8]],'#5c5441',1.2);
    texto(c,'0',x,y+20,13,'#4b4739',{font:'IBM Plex Mono'});
    texto(c,'20 km',x+L,y+20,13,'#4b4739',{font:'IBM Plex Mono'});
  });
}

function pozomarca(g,x,y,opacidad) {
  g.save();g.globalAlpha*=opacidad;
  elipse(g,x,y,9,9,'#9d5c45','#704a3d',1.2);
  linea(g,[[x-4,y],[x+4,y]],'#f2d6a0',1.3);
  linea(g,[[x,y-4],[x,y+4]],'#f2d6a0',1.3);
  g.restore();
}

function mapa(g,f,dur,[k,s,t],id) {
  mesa(g);
  const entra=id==='houston'?paso(0,k,f):1;
  g.save();g.translate(-178*(1-entra),37*(1-entra));g.rotate(-.055*(1-entra));
  tarjeta(g);baseMapa(g);
  const q=id==='houston'?0:id==='pozos'?paso(k-7,t+6,f):1;
  for(const [i,[x,y]] of [[508,265],[549,284],[581,259],[606,306]].entries()){
    const a=id==='houston'?paso(s+i*5,t+i*6,f):1;
    const b=1-q*(i%3?.61:.82);
    pozomarca(g,x,y,a*b);
    if(id==='pozos'&&q>.2)flecha(g,x,y-22,x,y-12,'#8b5b47',1.4,4);
  }
  if(id==='superficial'){
    const h=paso(k-14,t+12,f);
    const d='M534 145 Q490 189 527 230 Q556 265 614 281';
    g.save();g.globalAlpha=h;
    forma(g,d,null,'#466a5e',8);
    forma(g,d,null,'#9dccb3',5);
    g.setLineDash([8,16]);g.lineDashOffset=-f*.83;
    forma(g,d,null,'#e7eaba',1.6);g.restore();
    texto(g,'Agua superficial',502,162,17,'#3a5547',{font:'Archivo',align:'right',alpha:h});
  }
  ficha(g,'Esquema regional · USGS / Natural Earth',817,405,'#413e34');
  g.restore();
  placa(g,id==='houston'?'HOUSTON Y SU REGIÓN':id==='pozos'?'MENOS BOMBEO EN ALGUNAS ZONAS':'PARTE DEL ABASTO CAMBIÓ DE FUENTE',47,61,{clara:true});
}

function perfil(g,f,dur,[k,s,t],id) {
  mesa(g);tarjeta(g);
  const base=225;
  const d=`M105 ${base} L231 ${base} Q361 ${base-2} 444 ${base+35} Q552 ${base+83} 663 ${base+49} Q745 ${base+29} 854 ${base+55}`;
  tierra(g,d+' L854 400 L105 407Z',true);
  forma(g,d,null,'#d0c098',12);
  forma(g,d,null,'#776e59',3.2);
  referencia(g,110,850,base-4,'#836a50');
  const alto=paso(k-16,t,f);
  if(id==='altura'){
    cota(g,557,base-4,mix(base-4,base+57,alto),'#8a4e3b');
    texto(g,'Nivel anterior',682,base-13,18,'#5b4c3b',{font:'Archivo'});
    const x=143-(1-alto)*115;
    regla(g,x,335,-.02,1.04);
    if(alto<.95)mano(g,x+330,302,-.16,.77);
  } else {
    const tubo='M107 287 L278 294 Q439 301 530 347 Q623 362 694 341 Q748 333 854 344';
    forma(g,tubo,null,'#4b5e51',23);
    forma(g,tubo,null,'#80a499',16);
    forma(g,tubo,null,'#cbd8ad',2);
    const x=mix(203,782,paso(s-25,t,f)), yy=302+40*Math.exp(-((x-576)**2)/39000);
    flecha(g,x,yy-49,x,yy-7,marfil,2,7);
    const mx=mix(134,804,alto);
    referencia(g,134,mx,370,'#e5c190');
    if(alto<.9)grafito(g,mx,370,-.14);
  }
  ficha(g,'Perfil esquemático',856,431,'#4f3f32');
  placa(g,id==='altura'?'LA ALTURA PERDIDA SIGUE IMPORTANDO':'LA PENDIENTE SE CALCULA SOBRE EL TERRENO ACTUAL',47,61,{clara:true});
}

export function animarHouston(g,f,dur,apoyos,id) {
  if(id==='altura'||id==='pendiente')perfil(g,f,dur,apoyos,id);
  else mapa(g,f,dur,apoyos,id);
}
