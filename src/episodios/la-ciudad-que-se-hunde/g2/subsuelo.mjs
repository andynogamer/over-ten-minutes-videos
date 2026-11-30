import {azar, caja, degradado, elipse, forma, linea, mix, paso, texto} from '../../../motor/tinta.mjs';
import {fibras, imprimir, mano, mascara, mesa, placa, recorte, tiempo} from './acabado.mjs';

function tubo(g, puntos, ancho, material = 'metal') {
  linea(g, puntos, '#242e2c', ancho + 5);
  linea(g, puntos, material === 'agua' ? '#76ae9f' : '#a6987d', ancho);
  const luz = puntos.map(([x,y])=>[x - ancho * .17, y - ancho * .17]);
  linea(g, luz, material === 'agua' ? '#bedbc2' : '#e4c59d', ancho * .24);
}

function tornillos(g, x, y, ancho) {
  for (const dx of [6, ancho-6]) {
    elipse(g, x + dx, y, 3.6, 3, '#ddb57c', '#67543c', 1);
    linea(g, [[x+dx-1.3,y+.7],[x+dx+1.6,y-.7]], '#6d5036', .8);
  }
}

function reloj(g, x, y, avance, escala = 1) {
  g.save(); g.translate(x,y); g.scale(escala,escala);
  elipse(g, 4, 7, 77, 76, '#2a2c2580');
  elipse(g, 0, 0, 77, 77, degradado(g, -60,-70,48,65,'#d0a266','#a36e48','#5f4b38'), '#443832', 3);
  elipse(g, 0, 0, 67, 67, degradado(g, -48,-43,35,61,'#f9e5b6','#e0c48d','#b89c73'), '#714f38', 2.2);
  for (let i=0; i<=24; i++) {
    const a = (135 + i*11.25) * Math.PI/180;
    const r = i%4 ? 52 : 47;
    linea(g, [[r*Math.cos(a),r*Math.sin(a)],[59*Math.cos(a),59*Math.sin(a)]], '#715d45', i%4 ? 1.1 : 2);
  }
  const a = mix(5.51,3.00,avance);
  linea(g, [[-8*Math.cos(a),-8*Math.sin(a)],[52*Math.cos(a),52*Math.sin(a)]], '#a44834', 3.7);
  elipse(g,0,0,5.5,5.5,'#7e5540','#5b4938',1);
  texto(g,'PRESIÓN',0,38,11,'#594732',{font:'Archivo'});
  g.restore();
}

function valvula(g, x, y, ang) {
  g.save(); g.translate(x,y); g.rotate(ang);
  elipse(g,0,0,55,44,null,'#3b433b',10.5);
  elipse(g,-1,-3,53,42,null,'#b66549',7.5);
  for (let i=0;i<4;i++) {
    const a = i*Math.PI*.5;
    linea(g, [[0,0],[52*Math.cos(a),41*Math.sin(a)]], '#9a543d',6.5);
  }
  elipse(g,0,0,12.5,12.5,'#e4bc7e','#734b38',2.4);
  g.restore();
}

function caseta(g, f, dur, [contacto = dur*.44]) {
  mesa(g,'verde');
  imprimir(g,'caseta/taller', c => {
    for (let i = 0; i < 8; i++) {
      const y = 49 + 64*i;
      linea(c, [[0,y],[960,y]], '#244340',1.5);
      for (let j=0;j<13;j++) {
        const x = j*78+i%2*39;
        linea(c, [[x,y-64],[x,y]], '#1c433e69',1.1);
      }
    }
    recorte(c,'M0 423 L960 389 L960 540 L0 540Z',degradado(c,150,414,823,529,'#be9a6b','#977048','#544333'),'#67533c',2,5,7);
    fibras(c,{y:392,h:146,cantidad:1800,semilla:785});
    tubo(c, [[156,456],[156,276],[314,276],[314,396],[633,396],[633,208],[804,208],[804,471]], 24);
    for (const [x,y] of [[156,276],[314,276],[314,396],[633,395],[633,208],[804,207]]) {
      caja(c,x-20,y-17,40,34,4,'#b39975','#574b3b',2);
      tornillos(c,x-20,y+1,40);
    }
    recorte(c,'M258 421 L710 416 L750 466 L237 479Z','#765036','#513c2b',2,5,5);
    recorte(c,'M315 327 L618 320 L656 388 L297 401Z','#2d6362','#2c3b35',3,4,5);
    recorte(c,'M309 319 L619 310 L618 386 L297 398Z',degradado(c,310,322,609,382,'#61988a','#3c7776','#29595d'),'#314e47',3,4,5);
    for (let j=0;j<9;j++) linea(c, [[342+j*27,335],[329+j*27,377]], '#2e5653',4.1);
    forma(c,'M315 322 L617 315 L615 327 L311 333Z','#8aafa0a9');
    tubo(c,[[511,319],[511,189]],10);
    placa(c,'CASETA DE BOMBEO',50,67,{clara:true});
  });
  const u=paso(contacto-21, contacto+18, f);
  reloj(g,513,159,u,.83);
  valvula(g,718,220,u*.98);
  const acerca=paso(contacto-24,contacto-4,f);
  const retira=paso(contacto+13,contacto+39,f);
  mano(g, mix(990,712,acerca)+retira*292, mix(139,179,acerca)-retira*71, -.18+u*.12,1.21);
  const y=375+Math.sin(f*.62)*.5;
  elipse(g,577,y,6,3.3,f>contacto?'#dbc378':'#323f39','#564e36',1.1);
}

function fachadaSeccion(g,x,y,ancho,alto,lado,prof) {
  const x2=x+ancho, yy=y-alto;
  forma(g,`M${x2} ${yy} L${x2+prof} ${yy-12} L${x2+prof} ${y-12} L${x2} ${y}Z`,lado,'#6c523e',1.25);
  forma(g,`M${x-3} ${yy} L${x+prof} ${yy-12} L${x2+prof+4} ${yy-12} L${x2+3} ${yy}Z`,'#dfba80','#6c523e',1.15);
  caja(g,x,yy,ancho,alto,.5,'#d6a972','#684e39',1.4);
  for (let i=0;i<4;i++) {
    const xx=x+8+i*(ancho-13)/4;
    caja(g,xx,yy+10,7.5,13,1,'#536752','#875e43',.9);
    linea(g,[[xx-2,yy+26],[xx+10.5,yy+26]],'#edc78a',1.05);
  }
  linea(g,[[x,yy+3],[x2,yy+3]],'#f3cf90',1);
}

const curvaInferior = 'Q190 381 393 374 Q532 353 630 362 Q778 389 960 373';
function subsuelo(g,f,dur,id) {
  mesa(g,'verde');
  const activo = !['estratos', 'bomba'].includes(id);
  const u = activo ? tiempo(f,dur, .02,.83) : 0;
  const caida = id==='niveles' ? 17 + 24*u : id==='doscalles' ? 41 : 0;
  const superior = `Q175 224 369 ${218+caida} Q516 ${198+caida} 627 ${218+caida*.59} Q803 236 960 209`;
  const pavimento = `M0 153 Q251 147 395 ${150+caida} Q549 ${151+caida} 673 ${153+caida*.42} Q827 146 960 139`;
  const humedo = `M0 359 ${curvaInferior} L960 492 L0 492Z`;
  const arcilla = `M0 208 ${superior} L960 373 Q778 389 630 362 Q532 353 393 374 Q190 381 0 359Z`;
  const relleno = `${pavimento} L960 209 Q803 236 627 ${218+caida*.59} Q516 ${198+caida} 369 ${218+caida} Q175 224 0 208Z`;
  const materiales=[
    [relleno, ['#cda47a','#9b744e','#674437']],
    [arcilla,['#b67d63','#9a6555','#634c43']],
    [humedo,['#6f9f8c','#4d827f','#28636e']],
  ];
  for(const [i,[d,c]] of materiales.entries()) {
    forma(g,d, degradado(g,218,181+i*96,831,257+i*101,...c),'#574536',1.45);
    mascara(g,d,()=>{
      imprimir(g,'subsuelo/material/'+i,c=>{
        const r=azar(171+i*31);
        for(let j=0;j<550;j++) {
          const x=960*r(),y=139+r()*357,w=2+r()*12,h=.6+r()*3;
          if(i===2) linea(c,[[x,y],[x+w*1.8,y-.25]],j%2?'#bcdfb86b':'#164d5e55',h*.45);
          else elipse(c,x,y,w,h,j%2?'#e9ba9366':'#6c453655');
        }
        for(let j=0;j<14;j++) {
          const y=159+j*24;
          forma(c,`M0 ${y} Q245 ${y+41} 501 ${y-8} Q723 ${y+29} 960 ${y-9}`,null,i===2?'#cbebbf31':'#f4cfa454',.8);
        }
      });
    });
  }
  forma(g,pavimento,null,'#ebc992',4);
  fachadaSeccion(g,118,151,100,58,'#997453',16);
  fachadaSeccion(g,285,151+caida*.72,98,58,'#9b674b',16);
  fachadaSeccion(g,467,152+caida,101,63,'#977451',16);
  fachadaSeccion(g,630,154+caida*.55,93,48,'#997056',16);
  for(let i=0;i<4;i++) {
    linea(g,[[28,162+i*4],[825,161+i*3]],i%2?'#efd6a23e':'#86664434',.75);
  }
  tubo(g,[[766,448],[766,126],[777,105],[864,105]],18);
  caja(g,754,418,25,42,2,'#a2a08a','#4c5b52',1.6);
  for(let y=422;y<457;y+=5) linea(g,[[756,y],[777,y]],'#486e65',1);
  const b = id==='bomba';
  if (b) {
    for(let i=0;i<8;i++) {
      const y=414-((i*37+f*3.6)%292);
      forma(g,`M760 ${y+7} L766 ${y} L772 ${y+7}`,null,'#a5ead5',1.85);
    }
    placa(g,'EXTRACCIÓN',879,106,{derecha:true});
  }
  if(id==='estratos'||b) {
    placa(g,'POZO',684,91,{clara:true});
    placa(g,'ARCILLA LACUSTRE',54,283,{clara:true});
    placa(g,'ACUÍFERO',54,443,{clara:true});
    linea(g,[[225,280],[253,319]],'#f6cc97',1.45);
    linea(g,[[159,439],[214,449]],'#eff1c6',1.45);
  } else {
    const yy=164+caida;
    forma(g,`M422 153 L422 ${yy} M413 153 L431 153 M413 ${yy} L431 ${yy}`,null,'#fff0bd',2);
    if (id==='doscalles') {
      g.save(); g.setLineDash([5,5]);
      linea(g,[[109,150],[733,150]],'#edca8b',1.25); g.restore();
      placa(g,'MAYOR DESCENSO',432,255,{clara:true});
      placa(g,'MENOR DESCENSO',44,134,{clara:true});
    } else placa(g,'LA SUPERFICIE BAJA',390,81,{clara:true});
  }
  texto(g,'Corte esquemático · Chaussard et al., 2021 / Ovando-Shelley et al., 2013',40,521,14,'#f4dfb5',{font:'Archivo',align:'left'});
}

function poros(g,f,dur) {
  mesa(g,'verde');
  const u=tiempo(f,dur,.12,.86);
  recorte(g,'M137 85 L823 91 L822 426 L132 442Z','#a57c5a','#554432',3,7,9);
  recorte(g,'M156 111 L793 111 L793 412 L160 412Z',degradado(g,220,114,750,400,'#6da89d','#417775','#2e5c65'),'#624b3d',2);
  const clip='M160 111 L793 111 L793 412 L160 412Z';
  imprimir(g,'barro/estrias', c => {
    fibras(c,{x:160,y:115,w:630,h:296,cantidad:1600,semilla:658,tinte:'#d4ebcd66',oscuro:'#29455655'});
  });
  mascara(g,clip,()=>{
    const r=azar(447);
    for(let row=0;row<6;row++) {
      for(let i=0;i<11;i++) {
        const x=182+i*61 + (row%2?24:0)+r()*18;
        const y=126+row*54+u*(5-row)*8+r()*9;
        const ancho=15+r()*14, alto=9+r()*9;
        const d=`M${x-ancho} ${y} q1 ${-alto} ${ancho} ${-alto-2} q${ancho} 0 ${ancho} ${alto} q-3 ${alto} ${-ancho-3} ${alto+2} q${-ancho} 0 ${-ancho+3} ${-alto}z`;
        recorte(g,d,degradado(g,x-6,y-13,x+7,y+14,'#da9f79','#b77864','#83554b'),'#694b40',1.0,1,2);
        linea(g,[[x-ancho*.55,y-2],[x+ancho*.27,y-5]],'#f6c291ad',.9);
      }
    }
    for(let i=0;i<13;i++) {
      const x=190+i*49, y=202+Math.sin(i*1.65)*57;
      const offset=(i+f*.06)%1;
      forma(g,`M${x-6+offset*11} ${y} q3 -2 10 -1`,null,'#d6f6d7',.8);
    }
  });
  reloj(g,818,124,u,.48);
  placa(g,'AGUA ENTRE PARTÍCULAS',46,54,{clara:true});
  placa(g,u>.37?'LA ARCILLA SE COMPACTA':'BAJA LA PRESIÓN',909,480,{derecha:true});
}

export function dibujarSubsuelo(g,f,dur,contactos,id) {
  if(id==='llave') caseta(g,f,dur,contactos);
  else if(id==='poro') poros(g,f,dur);
  else subsuelo(g,f,dur,id);
}
