import {azar, caja, degradado, elipse, flecha, forma, linea, mix, paso, texto, tornillo} from '../../../motor/tinta.mjs';
import {fibras, imprimir, mano, mascara, mesa, placa, recorte, tiempo} from '../g2/acabado.mjs';

function sueloOrbital(g) {
  imprimir(g,'acto3/orbita/suelo',c=>{
    caja(c,0,0,960,540,0,degradado(c,84,26,835,516,'#233637','#325750','#594e41'));
    fibras(c,{semilla:631,cantidad:6500,tinte:'#d4dfb446'});
    const d='M0 404 Q488 208 960 412 L960 540 L0 540Z';
    recorte(c,d,degradado(c,89,415,837,495,'#8d9d78','#657f70','#4b6e6b'),'#c2bd91',2,0,3);
    mascara(c,d,()=>{
      const r=azar(377);
      for(let i=0;i<52;i++){
        const x=r()*940,y=304+r()*235,l=25+r()*100;
        forma(c,`M${x-20} ${y} q${l*.52} ${-23+r()*42} ${l} -9`,null,i%3?'#bfc28e82':'#424f40ab',1+r()*1.6);
      }
      for(let i=0;i<42;i++){
        const x=268+r()*418,y=337+r()*141,l=9+r()*26;
        forma(c,`M${x} ${y} l${l} -4 l8 10 l${-l} 4Z`,'#c9b99179','#565443',.8);
      }
    });
  });
}

function satelite(g,x,y,rotacion) {
  g.save();g.translate(x,y);g.rotate(rotacion);
  for(const lado of [-1,1]){
    g.save();g.scale(lado,1);
    const d='M56 -35 L253 -48 L259 36 L60 53Z';
    recorte(g,d,degradado(g,71,-41,247,47,'#7a9c9b','#527c82','#334e60'),'#2c3d41',2.4,3,5);
    for(let i=0;i<12;i++){
      const xx=66+i*15.6;
      linea(g,[[xx,-34-i],[xx+5,49-i]],'#a6c6bf85',1);
    }
    for(let i=1;i<6;i++){
      const yy=-35+i*14.2;
      linea(g,[[61,yy],[256,yy-13]],'#b1ccc079',1.2);
    }
    linea(g,[[56,3],[22,4]],'#aaa78c',9);
    linea(g,[[56,0],[22,1]],'#e2d3a5',2);
    g.restore();
  }
  recorte(g,'M-45 -44 L39 -48 L54 -26 L50 40 L-40 47 L-51 18Z',
    degradado(g,-45,-44,45,45,'#d7be84','#a89772','#665c4b'),'#4d4538',2.6,3,5);
  for(const yy of [-33,-14,6,24]){
    linea(g,[[-36,yy],[42,yy-5]],'#6b5c48',1.5);
    tornillo(g,-33,yy+3,3);
  }
  forma(g,'M-39 46 Q13 77 54 42 Q48 82 7 90 Q-30 87 -39 46Z','#a89b7d','#5a5346',2.7);
  linea(g,[[6,49],[6,92]],'#6d634f',3);
  elipse(g,6,91,5,5,'#e2d2a6','#524a3c',1.7);
  g.restore();
}

function radar(g,f,dur) {
  sueloOrbital(g);
  const u=tiempo(f,dur), x=mix(273,385,u),y=mix(146,128,u),pieX=544,pieY=404;
  forma(g,`M${x+13} ${y+59} L${pieX-115} ${pieY} Q${pieX} ${pieY+42} ${pieX+115} ${pieY}Z`,'#acd9bf27');
  for(let i=0;i<6;i++){
    const q=(i/6+f*.019)%1,xx=mix(x+12,pieX,q),yy=mix(y+56,pieY,q),r=mix(8,110,q);
    forma(g,`M${xx-r} ${yy} q${r} ${r*.44} ${2*r} 0`,null,'#a7dfc99b',2);
  }
  for(let i=0;i<3;i++){
    const q=(i/3+f*.018)%1;
    elipse(g,pieX,pieY,29+94*q,9+24*q,null,`rgba(239,228,166,${.72*(1-q)})`,2);
  }
  satelite(g,x,y,-.18+u*.08);
  placa(g,'RADAR SATELITAL',47,60,{clara:true});
  texto(g,'Medición del desplazamiento · esquema',890,440,15,'#f3e4b5',{font:'Archivo',align:'right'});
}

// Proyección equirectangular local del punto de referencia y de la escala.
// El sombreado es una indicación editorial del oriente, no un campo de velocidades.
const centro=[-99.1332,19.4326], kmLat=111.2, kmLon=kmLat*Math.cos(centro[1]*Math.PI/180), pxKm=27;
function proyectar(lon,lat) {
  return [419+(lon-centro[0])*kmLon*pxKm,264-(lat-centro[1])*kmLat*pxKm];
}

function planoMapa(g) {
  imprimir(g,'acto3/mapa/papel',c=>{
    const d='M74 103 L884 95 L904 427 L74 440Z';
    recorte(c,d,degradado(c,112,119,821,443,'#e1c899','#c3aa7e','#a78866'),'#795c41',2.5,6,9);
    mascara(c,d,()=>fibras(c,{x:78,y:88,w:830,h:360,semilla:487,cantidad:5500}));
    for(let lat=19.38;lat<=19.481;lat+=.02){
      const y=proyectar(centro[0],lat)[1];
      linea(c,[[100,y],[876,y]],'#75584445',.95);
    }
    for(let lon=-99.24;lon<=-98.98;lon+=.02){
      const x=proyectar(lon,centro[1])[0];
      linea(c,[[x,111],[x,419]],'#75584445',.95);
    }
    const r=azar(313);
    for(let i=0;i<385;i++){
      const x=100+r()*768,y=120+r()*290;
      linea(c,[[x,y],[x+1+r()*4,y]],i%2?'#e6cfa765':'#97754f41',.9);
    }
    flecha(c,840,177,840,141,'#4e4839',2.3,8);
    texto(c,'N',840,134,17,'#493d30',{font:'Archivo'});
    const x=118,y=385,l=10*pxKm;
    for(let i=0;i<2;i++)caja(c,x+i*l/2,y,l/2,5,.2,i?'#efe1b2':'#554635','#4f4031',1);
    linea(c,[[x,y-3],[x,y+8]],'#4f4031',1.35);
    linea(c,[[x+l,y-3],[x+l,y+8]],'#4f4031',1.35);
    texto(c,'0',x,y+22,13,'#443a2d',{font:'IBM Plex Mono'});
    texto(c,'10 km',x+l,y+22,13,'#443a2d',{font:'IBM Plex Mono'});
  });
}

function mapa(g,f,dur,k,id) {
  mesa(g);
  const presenta=id==='mapa', t=presenta?paso(k-dur*.36,k+10,f):1;
  g.save();g.translate(-242*(1-t),34*(1-t));g.rotate(-.065*(1-t));
  planoMapa(g);
  const [x,y]=proyectar(...centro);
  const region='M533 203 Q599 166 686 186 Q749 191 767 219 Q781 258 746 284 Q691 321 613 301 Q558 296 532 278 Q501 245 533 203Z';
  const u=presenta?0:paso(k-dur*.32,k,f);
  if(u>.001){
    g.save();g.globalAlpha*=u;
    forma(g,region,'#a9654a4e','#915941',1.8);
    mascara(g,region,()=>{
      for(let i=0;i<24;i++){
        const xx=469+i*19;
        linea(g,[[xx,180],[xx-98,309]],'#8d563a5c',1);
      }
    });
    texto(g,'35–40 cm/año',649,244,36,'#4d2c25',{font:'IBM Plex Mono'});
    texto(g,'Algunos puntos al oriente',649,274,16,'#4a382c',{font:'Archivo'});
    g.restore();
  }
  if(!presenta){
    const trazo=paso(k-12,k+28,f);
    const [xx,yy]=[mix(551,758,trazo),300+12*Math.sin(trazo*Math.PI)];
    forma(g,`M551 300 Q${(551+xx)/2} ${yy+6} ${xx} ${yy}`,null,'#814d35',1.65);
    const manoVisible=paso(k-30,k-12,f)*(1-paso(k+27,k+58,f));
    if(manoVisible>.001){
      g.save();g.globalAlpha*=manoVisible;
      recorte(g,`M${xx} ${yy} l29 -21 l5 6 l-28 18Z`,'#9a6e49','#563e2c',1.1,1,2);
      mano(g,xx+39,yy-25,-.3,.63);
      g.restore();
    }
  }
  elipse(g,x,y,7.5,7.5,'#a15c42','#574334',1.8);
  elipse(g,x,y,2.4,2.4,'#f7e4b5');
  linea(g,[[x-9,y],[x-27,y],[x-40,y+18]],'#5d4937',1.5);
  texto(g,'Centro Histórico',x-43,y+28,18,'#46392b',{font:'Archivo',align:'right'});
  texto(g,'Ubicación esquemática · Chaussard et al., 2021',878,415,14,'#42362b',{font:'Archivo',align:'right'});
  g.restore();
  placa(g,'VALLE DE MÉXICO',46,60,{clara:true});
}

export function cartografia(g,f,dur,k,id) {
  if(id==='radar')radar(g,f,dur);
  else if(id==='mapa'||id==='tasa')mapa(g,f,dur,k,id);
  else throw new Error('Plano del tercer acto sin dibujo: '+id);
}
