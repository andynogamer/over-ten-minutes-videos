import {azar, caja, degradado, elipse, forma, linea, mix, paso, texto, tornillo} from '../../../motor/tinta.mjs';
import {fibras, imprimir, mano, mascara, mesa, personaje, placa, recorte, regla} from '../g2/acabado.mjs';
import {cota, ficha, grafito, instrumento, marfil, referencia, tarjeta, testigo, tierra, verde, vibracion} from './materiales.mjs';

export const escenasCasa=new Set(['puerta','lapiz','fechas','inspeccion','repara','abasto']);

function habitacion(g) {
  imprimir(g,'acto4/casa/pared',c=>{
    caja(c,0,0,960,540,0,degradado(c,184,85,810,495,'#dfc69a','#b99c79','#86694e'));
    fibras(c,{semilla:933,cantidad:7900});
    recorte(c,'M0 436 L960 416 L960 540 L0 540Z','#a89070','#74604b',2,0,3);
    for(let x=-45;x<970;x+=65)linea(c,[[x,435],[x+32,540]],'#73584175',1);
    for(let i=0;i<6;i++)linea(c,[[0,454+i*17],[960,429+i*16]],'#72564050',1.1);
    const vano='M302 435 L302 75 L684 70 L686 432Z';
    recorte(c,vano,'#57584c','#503e31',2.75,5,6);
    const dintel='M280 436 L275 60 L703 53 L704 430 L684 433 L684 70 L302 75 L305 436Z';
    recorte(c,dintel,degradado(c,278,71,704,433,'#bb8c59','#8d6446','#674c37'),'#6b4b36',2.25,3,5);
    mascara(c,dintel,()=>{
      for(let i=0;i<17;i++)forma(c,`M${277+i*1.35} 55 q-7 207 0 396 M${685+i*1.02} 52 q6 160 2 391`,null,'#dfb37a6a',.72);
    });
    const frente='M0 322 L183 322 L188 397 L0 405Z';
    recorte(c,frente,'#8a7760','#645447',1.25,3,5);
    forma(c,'M0 300 L193 299 L183 324 L0 326Z','#ac8c67','#6c543e',1.3);
    for(let i=0;i<5;i++)linea(c,[[13,333+12*i],[182,330+12*i]],'#ceab768d',.9);
    forma(c,'M82 277 L150 277 L139 302 L92 303Z','#9e6c54','#6d4b38',1.3);
    for(let i=0;i<7;i++){
      const x=89+i*11;
      forma(c,`M113 281 Q${x} ${254-i*1.2} ${x-17} ${225+i*3} Q${x+10} ${231+i*2.2} 119 282Z`,i%2?'#6f9476':'#4d786a','#527468',.8);
    }
  });
}

function hoja(g,abre) {
  const x=mix(683,538,abre), y=mix(83,112,abre), pie=mix(435,421,abre);
  const d=`M306 77 L${x} ${y} L${x+7} ${pie} L310 439Z`;
  recorte(g,d,degradado(g,300,92,674,428,'#b79462','#9f744d','#795337'),'#63472f',2.2,4,5);
  mascara(g,d,()=>imprimir(g,'acto4/puerta/vetas',c=>{
    const r=azar(278);
    for(let i=0;i<128;i++){
      const xx=303+r()*385, y=69+r()*350,l=22+r()*130;
      forma(c,`M${xx} ${y} q${r()*8-4} ${l*.5} ${r()*6-3} ${l}`,null,i%2?'#e3b27f61':'#6f493861',.82);
    }
  }));
  for(const [yy,bajo] of [[114,164],[297,104]]){
    const borde=`M338 ${yy} L${x-35} ${yy+12*abre} L${x-31} ${yy+bajo} L342 ${yy+bajo+3}Z`;
    forma(g,borde,'#9b734e','#65482f',2.05);
    linea(g,[[345,yy+6],[x-37,yy+6+12*abre]],'#e4be87aa',1.5);
  }
  caja(g,x-33,237,24,41,2,'#a3936c','#63513a',1.5);
  elipse(g,x-20,254,9,7,'#c9af78','#67573b',1.65);
  linea(g,[[x-20,252],[x-42,250]],'#796447',4.2);
  tornillo(g,x-21,270,2.7);
  if(abre<.08)linea(g,[[x+2,191],[x+4,236]],'#d6af77',2.2);
  return x;
}

function puerta(g,f,dur,[k,s,t],id) {
  habitacion(g);
  if(id==='lapiz'){
    g.save();g.translate(-464,-94);g.scale(1.58,1.58);
    habitacion(g);
    hoja(g,0);
    const q=paso(s-21,s+18,f), v=paso(t,t+20,f), x=684+(1-q)*49+81*v, yy=194+31*q-38*v;
    if(q>0)linea(g,[[685,197],[685,197+32*q]],'#4d4031',1.9);
    grafito(g,x,yy,-.18);
    mano(g,x+48,yy-44,-.43,.75);
    g.restore();
  } else {
    const abre=1-paso(k-17,s,f)+.09*paso(s,t-2,f)-.09*paso(t,t+16,f)+.009*vibracion(f,s);
    const x=hoja(g,abre);
    mano(g,x-14,253,.06,.88);
    if(f>=s && f<s+25){
      const r=azar(684), u=(f-s)/25;
      for(let i=0;i<14;i++)elipse(g,684+(r()-.4)*30*u,204+r()*37+u*28,1+r()*1.4,.5+r()*.7,'#d5b586');
    }
  }
  placa(g,id==='puerta'?'LA PUERTA ROZA':'VOLVER AL MISMO PUNTO',46,60,{clara:true});
}

function fechas(g,f,dur,[k,s,t]) {
  mesa(g);
  const q=paso(0,k,f);
  g.save();g.translate(82*(1-q),-45*(1-q));
  tarjeta(g);
  for(const [i,x] of [227,626].entries()){
    materialFecha(g,x,206,i,f,s);
  }
  const seTraza=paso(s-13,t+16,f), x=mix(300,684,seTraza);
  referencia(g,238,x,272,'#795442');
  if(seTraza<.99)grafito(g,x,273,-.12);
  ficha(g,'Registro ilustrativo',853,420,'#5c4837');
  g.restore();
  placa(g,'EL MISMO PUNTO EN DOS FECHAS',46,60,{clara:true});
}

function materialFecha(g,x,y,i,f,s) {
  const d=`M${x-58} ${y-41} h275 v163 h-275Z`;
  recorte(g,d,'#d4b58a','#8b7052',1.45,3,5);
  texto(g,i?'Segunda fecha':'Primera fecha',x+81,y+2,20,'#4d4134',{font:'Archivo'});
  referencia(g,x-31,x+185,y+42,'#8b7153');
  const puntoY=y+57+18*i;
  testigo(g,x+84,puntoY,f,s);
  cota(g,x+146,y+42,puntoY,'#804f3d');
}

function calle(g,f,dur,[k,s,t],id) {
  const u=id==='repara'?paso(k-12,t+21,f):0, piso=322;
  imprimir(g,'acto4/inspeccion/fondo',c=>{
    caja(c,0,0,960,540,0,degradado(c,252,14,731,520,'#6f8f81','#b3ab8c','#ae8d69'));
    fibras(c,{cantidad:4720,semilla:1225});
    for(let i=0;i<11;i++){
      const x=i*95-30,y=159-(i%5)*10;
      const d=`M${x} 312 L${x} ${y} L${x+89} ${y-6} L${x+89} 312Z`;
      recorte(c,d,i%3?'#bfa27b':'#a9937b','#7e6a53',1.2,4,4);
      for(let j=0;j<3;j++){
        caja(c,x+9+j*25,y+27,12,25,2,'#6a7a6b','#6b604e',1);
        linea(c,[[x+7+j*25,y+55],[x+24+j*25,y+55]],'#dac18f',1.6);
      }
    }
    forma(c,'M0 309 Q488 295 960 309 L960 380 L0 392Z','#b2a180','#7f6d56',2.1);
  });
  const d=`M0 ${piso} L478 ${piso} Q548 ${piso+32*(1-u)} 624 ${piso+23*(1-u)} L960 ${piso+17} L960 510 L0 506Z`;
  tierra(g,d,true);
  forma(g,`M0 ${piso} L478 ${piso} Q548 ${piso+32*(1-u)} 624 ${piso+23*(1-u)} L960 ${piso+17}`,null,'#d1b895',11);
  const x=153+paso(0,k,f)*158, r=Math.sin(f*.25)*(1-paso(k-19,k,f));
  personaje(g,{x,y:piso-5,escala:.86,t:f/30,mira:.44,pasoF:r*.75,alza:Math.max(0,-r)*7});
  instrumento(g,420,206,f,k,t);
  const origen=id==='repara'?620:589, yy=piso+18*(1-u);
  for(const xx of [origen-59,origen+46]){
    recorte(g,`M${xx-13} ${yy} l13 -39 l13 39Z`,'#b67652','#745540',1.4,2,3);
    linea(g,[[xx-7,yy-16],[xx+7,yy-16]],marfil,3);
  }
  if(id==='repara'){
    const y=391-27*u;
    forma(g,`M420 389 L555 ${y} L770 ${y+1}`,null,'#475b51',26);
    forma(g,`M420 389 L555 ${y} L770 ${y+1}`,null,'#82a292',18);
    forma(g,`M420 386 L555 ${y-3} L770 ${y-2}`,null,'#d5d3a9',2.4);
    caja(g,604,y-12,18,25,2,'#b4a084','#615840',1.4);
    for(const dy of [-8,7])tornillo(g,613,y+dy,2.4);
  } else regla(g,720-(1-paso(k-22,k,f))*123,piso-27,.46,.44);
  referencia(g,506,799,piso-33,marfil);
  cota(g,744,piso-33,piso+17,verde);
  placa(g,id==='repara'?'REPARAR Y VOLVER A MEDIR':'MEDIR CON LA MISMA REFERENCIA',46,60,{clara:true});
  ficha(g,'Recreación esquemática',899,450);
}

function abasto(g,f,dur,[k,s,t]) {
  mesa(g);tarjeta(g);
  imprimir(g,'acto4/abasto/relieve',c=>{
    const d='M107 325 L156 211 L224 160 L308 239 L365 218 L470 257 L545 236 L614 171 L682 215 L780 178 L861 288 L850 398 L126 411Z';
    recorte(c,d,degradado(c,185,165,755,418,'#aca284','#8c997b','#697e6e'),'#665e47',2.15,4,6);
    mascara(c,d,()=>{
      for(let i=0;i<19;i++){
        const y=184+i*13;
        forma(c,`M104 ${y} Q321 ${y+55} 467 ${y+73} Q591 ${y+70} 854 ${y+18}`,null,'#e3d1a372',1.1);
      }
      fibras(c,{x:103,y:156,w:767,h:259,cantidad:3000,semilla:618});
    });
    const corte='M149 330 Q472 358 829 317 L825 388 L142 407Z';
    tierra(c,corte,true);
  });
  for(let i=0;i<5;i++){
    const x=442+i*70,y=320-i*3,w=51;
    recorte(g,`M${x} ${y} v-31 l25 -18 l26 15 v31Z`,'#d4b58a','#766347',1.35,2,4);
    linea(g,[[x-4,y-30],[x+25,y-51],[x+w+4,y-35]],'#a07158',3.8);
    caja(g,x+13,y-21,11,12,1,'#687e6e','#867052',.8);
    caja(g,x+32,y-20,9,17,1,'#83684c');
  }
  const d='M257 375 L257 289 Q257 273 282 273 L316 273 L316 353 L492 353 Q635 353 794 340';
  forma(g,d,null,'#45665e',16);
  forma(g,d,null,'#80b2a1',10);
  g.save();g.setLineDash([8,16]);g.lineDashOffset=-Math.max(0,f-k)*1.1;
  forma(g,d,null,'#cee6b5',2.2);g.restore();
  caja(g,237,362,40,22,3,'#7a9684','#5f6252',1.6);
  for(let i=0;i<4;i++)linea(g,[[241,366+i*4],[273,366+i*4]],'#bed1a7',.85);
  caja(g,224,249,84,36,3,'#a18f70','#6f5a44',1.75);
  for(let i=0;i<5;i++)linea(g,[[235+i*12,257],[233+i*12,276]],'#6f644f',1.5);
  elipse(g,295,276,3.5,3.5,f>k?'#eed089':'#96784e');
  if(f>=s){
    const q=paso(s-3,t,f);
    linea(g,[[272,243],[272,239-19*q]],'#e1c18d',1.75);
    testigo(g,272,239-19*q,f,s);
    texto(g,'Pozo',273,207,16,'#493e30',{font:'Archivo'});
  }
  placa(g,'DEL POZO A LAS VIVIENDAS',46,60,{clara:true});
  ficha(g,'Abasto en la cuenca · esquema',861,428,'#5e4b3b');
}

export function animarCasa(g,f,dur,apoyos,id) {
  if(id==='abasto')abasto(g,f,dur,apoyos);
  else if(id==='fechas')fechas(g,f,dur,apoyos);
  else if(id==='puerta'||id==='lapiz')puerta(g,f,dur,apoyos,id);
  else calle(g,f,dur,apoyos,id);
}
