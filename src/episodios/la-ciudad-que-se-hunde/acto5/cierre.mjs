import {azar, caja, degradado, elipse, flecha, forma, linea, mix, paso, texto} from '../../../motor/tinta.mjs';
import {fibras, imprimir, mascara, placa, recorte} from '../g2/acabado.mjs';
import {dibujarPlaza, fondosPlaza} from '../g2/plaza.mjs';
import {contornoTexcoco} from '../g2/atlas.mjs';
import {cota, ficha, marfil, referencia, tierra, verde} from '../acto4/materiales.mjs';

export const escenasCierre=new Set(['plaza','paso','arcilla','casa','drenaje','enlace','salida','lago','final']);

function casa(g,x,y) {
  recorte(g,`M${x} ${y} v-79 l51 -38 l64 35 v82Z`,'#d3ae7f','#775c44',2,3,5);
  forma(g,`M${x-11} ${y-76} l63 -42 l76 34 l-12 12 l-64 -33 l-62 43Z`,'#9a694f','#674d40',2);
  caja(g,x+18,y-58,21,26,2,'#58766a','#8c7153',1.15);
  linea(g,[[x+28,y-57],[x+28,y-33]],'#dcb584',1.1);
  caja(g,x+65,y-45,26,45,2,'#917353','#765a41',1.35);
  for(let i=0;i<4;i++)linea(g,[[x+4,y-15-i*14],[x+113,y-15-i*14]],'#72614a4f',.9);
}

function flujo(g,d,f,grosor=19) {
  forma(g,d,null,'#394b45',grosor+5);
  forma(g,d,null,'#739a8a',grosor);
  forma(g,d,null,'#9ebca3',2);
  g.save();g.setLineDash([12,28]);g.lineDashOffset=-f*1.39;
  forma(g,d,null,'#dce9ba',2.15);g.restore();
}

function piso(g,f,dur,[k,s,t],id) {
  fondosPlaza(g);
  const q=id==='arcilla'?paso(k-15,t+18,f):id==='enlace'?paso(k-15,t+19,f):1;
  const arco=20*q, y=310;
  const d=`M0 ${y} L238 ${y} Q404 ${y+arco*.15} 490 ${y+arco} Q625 ${y+arco*.78} 766 ${y+arco*.30} L960 ${y+1}`;
  tierra(g,d+' L960 540 L0 540Z');
  const arcilla=`M0 370 Q261 371 423 ${365+arco*.72} Q539 ${365+arco*.79} 689 374 L960 366 L960 475 L0 475Z`;
  tierra(g,arcilla,true);
  forma(g,'M0 467 Q350 445 514 464 T960 463 L960 540 L0 540Z',
    degradado(g,75,468,780,532,'#739e87','#538680','#386974'),'#456e68',1.5);
  for(let i=0;i<62;i++){
    const x=(i*37+f*.54)%960, yy=466+(i*19)%64;
    forma(g,`M${x} ${yy} q7 -1.7 19 -1`,null,i%3?'#bbd2a976':'#254e5686',1.1);
  }
  forma(g,d,null,'#655b4e',16);
  forma(g,d,null,'#cfb58c',9);
  if(id==='arcilla'){
    referencia(g,364,717,365,'#ebcf98');
    cota(g,524,365,365+arco*.80,verde);
    const r=azar(977);
    for(let i=0;i<54;i++){
      const x=339+r()*302, y=372+r()*65+arco*(.67-r()*.34);
      elipse(g,x,y,2+r()*4,1+r()*1.5,i%2?'#d8a3839f':'#75534294');
    }
  }
  if(id==='casa'||id==='enlace'||id==='salida'){
    casa(g,166,305);
    flujo(g,'M338 486 L338 348 Q338 336 325 336 L260 336 L260 306',f,15);
    caja(g,322,465,31,37,2,'#8d9a83','#4b5f52',1.6);
    for(let i=0;i<6;i++)linea(g,[[325,470+i*5],[350,470+i*5]],'#d3d8ac',1.2);
  }
  if(id==='drenaje'||id==='enlace'||id==='salida'){
    const tubo=`M435 392 Q554 ${394+arco*.91} 644 ${400+arco*.91} T960 431`;
    flujo(g,tubo,f,20);
    flujo(g,`M729 ${y+arco*.49} L729 397 Q729 414 755 ${406+arco*.88}`,f,13);
    caja(g,709,y+arco*.49-4,41,10,1,'#807c65','#4f4c3f',2);
    for(let j=0;j<6;j++)linea(g,[[715+j*5,y+arco*.49-3],[716+j*5,y+arco*.49+4]],'#d1ba91',1.1);
    if(id==='salida'){
      const x=mix(509,837,paso(k-15,t+28,f)), yy=402+(x-509)*.046;
      flecha(g,x,yy-29,x+49,yy-24,marfil,1.8,7);
      referencia(g,438,884,382,'#e4c88f');
    }
  }
  const titulos={arcilla:'DEBAJO DE LA JUNTA',casa:'EL POZO ABASTECE A LA CASA',
    drenaje:'EL DRENAJE SE LLEVA EL AGUA',enlace:'EL BOMBEO CAMBIA EL TERRENO',salida:'EL TERRENO CAMBIA LA PENDIENTE'};
  placa(g,titulos[id],46,61,{clara:true});
  ficha(g,'Corte esquemático',897,451);
}

function dibujoLago(g,x,y,s,f) {
  g.save();g.translate(x,y);g.scale(s,s);g.translate(-514,-247);
  recorte(g,contornoTexcoco,degradado(g,416,151,611,332,'#9bc1a5','#65a197','#366d72'),'#d6d7aa',1.45,2,3);
  mascara(g,contornoTexcoco,()=>{
    for(let i=0;i<39;i++){
      const xx=411+(i*22+f*(.12+(i%3)*.05))%213;
      const yy=145+(i*31)%195,w=15+(i*13)%28;
      forma(g,`M${xx} ${yy} q${w*.5} -3 ${w} -.6`,null,i%2?'#dae2b59c':'#3c797971',.85);
    }
    for(let i=0;i<6;i++){
      const yy=163+i*28;
      forma(g,`M406 ${yy} Q471 ${yy+18} 538 ${yy-2} T632 ${yy+8}`,null,'#edf0cc47',.65);
    }
  });
  g.restore();
}

function lago(g,f,dur,[k,s,t]) {
  fondosPlaza(g);
  const a=paso(0,s,f);
  const papel='M0 260 Q228 243 469 277 Q702 246 960 263 L960 540 L0 540Z';
  forma(g,papel,degradado(g,220,275,786,511,'#ccb487','#a58f70','#6e6f5a'),'#9b8b6d',1.8);
  mascara(g,papel,()=>imprimir(g,'acto5/lago/losas',c=>{
    fibras(c,{y:258,h:282,cantidad:4800,semilla:705});
    for(let y=257;y<545;y+=27)linea(c,[[0,y],[960,y-10]],'#675f4f52',1.05);
    for(let x=0;x<965;x+=43)linea(c,[[x,256],[480+(x-480)*1.38,540]],'#71645146',1.12);
  }));
  g.save();g.globalAlpha=a;
  dibujoLago(g,520,401,1.18,f);
  g.restore();
  texto(g,'Antiguo lago de Texcoco',496,516,17,'#f9e8ba',{font:'Archivo'});
  ficha(g,'Silueta histórica · Ovando-Shelley et al.',913,479);
}

function pantallaFinal(g,f,dur) {
  imprimir(g,'acto5/final/papel',c=>{
    caja(c,0,0,960,540,0,degradado(c,140,71,894,498,'#283e3c','#204140','#24322e'));
    fibras(c,{semilla:1425,cantidad:7350,tinte:'#bfce9f36',oscuro:'#162b2a60'});
    const d='M0 199 Q169 135 371 221 Q440 252 532 227 L589 532 L0 532Z';
    forma(c,d,'#46625252');
    mascara(c,d,()=>{
      for(let i=0;i<21;i++){
        const y=202+i*18;
        forma(c,`M-22 ${y} Q169 ${y-45} 347 ${y+17} T672 ${y+23}`,null,'#a6b08a36',1.05);
      }
    });
    linea(c,[[73,185],[391,185]],'#cebf9168',1.15);
  });
  const a=paso(0,30,f), fin=paso(dur-46,dur-1,f);
  g.save();g.globalAlpha=a*(1-.46*fin);
  dibujoLago(g,236,320,1.42,f);
  texto(g,'La ciudad',73,127,48,'#f2ddb0',{font:'Fraunces',align:'left',weight:'600'});
  texto(g,'que se hunde',73,171,48,'#f2ddb0',{font:'Fraunces',align:'left',weight:'600'});
  texto(g,'Sentido Cognitivo',75,482,20,'#d9ca9d',{font:'Archivo',align:'left'});
  g.restore();
}

export function animarCierre(g,f,dur,apoyos,id) {
  if(id==='plaza')dibujarPlaza(g,f,dur,apoyos,'salida');
  else if(id==='paso')dibujarPlaza(g,f,dur,[apoyos[1]],'losa');
  else if(id==='lago')lago(g,f,dur,apoyos);
  else if(id==='final')pantallaFinal(g,f,dur);
  else piso(g,f,dur,apoyos,id);
}
