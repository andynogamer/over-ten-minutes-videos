import {azar, caja, degradado, elipse, flecha, forma, linea, texto} from '../../../motor/tinta.mjs';
import {fibras, mascara, personaje, recorte} from '../g2/acabado.mjs';
import {catedral} from '../g2/plaza.mjs';

function ambiente(g) {
  caja(g,0,0,960,540,0,degradado(g,42,44,885,460,'#172d2d','#487575','#b4a47d'));
  const sol=g.createRadialGradient(760,144,12,760,144,304);
  sol.addColorStop(0,'#f2d69da0');
  sol.addColorStop(1,'#f7d89a00');
  caja(g,392,0,568,391,0,sol);
  fibras(g,{cantidad:3300,semilla:365,tinte:'#ecdca55a'});
  for(let j=0;j<6;j++){
    const x=473+j*89,y=106+(j%3)*18;
    forma(g,`M${x-139} ${y} q32 -21 67 -17 q38 -24 70 -6 q47 -3 76 15 q37 1 64 14Z`,'#e3d4a626');
  }
}

function titular(g,lineas) {
  const colores=['#f7eac9','#fbc676'];
  for(const [i,s] of lineas.entries()){
    texto(g,s,50,193+i*88,91,colores[i],{font:'Archivo',weight:'900',
      align:'left',outline:'#182a29',width:7});
  }
}

function plaza(g) {
  ambiente(g);
  const izquierda='M0 329 Q361 277 607 297 L672 309 L652 338 L704 363 L673 399 L716 429 L668 476 L702 540 L0 540Z';
  const derecha='M622 294 L960 315 L960 540 L791 540 L743 476 L793 427 L742 396 L767 362 L710 328 L726 304Z';
  caja(g,0,302,960,238,0,'#322c27');
  for(const [i,d] of [izquierda,derecha].entries()){
    recorte(g,d,degradado(g,543,281,941,535,'#e2ba82','#b99368','#80624a'),'#614e3d',2.25,3,6);
    mascara(g,d,()=>{
      fibras(g,{y:292,h:248,cantidad:2400,semilla:613+i,tinte:'#ffdb9b84'});
      for(let j=0;j<9;j++){
        const y=309+j*24+i*10;
        forma(g,`M0 ${y} Q430 ${y-35} 960 ${y+16}`,null,'#785a4586',1.8);
      }
      for(let j=0;j<12;j++){
        const x=130+j*74;
        linea(g,[[x,284],[623+(x-630)*1.54,552]],'#785a4587',1.62);
      }
    });
  }
  forma(g,'M671 309 L652 338 L704 363 L673 399 L716 429 L668 476 L702 540',
    null,'#ffdb8a',3.35);
  forma(g,'M716 310 L702 332 L757 364 L735 398 L778 430 L730 476 L774 540 L702 540 L668 476 L716 429 L673 399 L704 363 L652 338 L671 309Z',
    '#432e27','#5c3b2d',1.75);
  forma(g,'M716 310 L702 332 L757 364 L735 398 L778 430 L730 476 L774 540',null,'#e4a464',2.7);
  const r=azar(452);
  for(let i=0;i<35;i++){
    const y=356+r()*183, x=671+r()*104+(y-406)*.18, w=2+r()*8;
    forma(g,`M${x-w} ${y+4} l${w*.8} ${-w} l${w} 3 l${w*.4} ${w*.6}Z`,'#b8875b','#684534',.85);
  }
  g.save();g.translate(770,322);g.rotate(.035);g.scale(.92,.92);catedral(g,0,0);g.restore();
  elipse(g,589,434,60,12,'#58493986');
  personaje(g,{x:591,y:429,escala:1.43,t:.77,mira:.68,duda:.39,pasoF:.32,alza:0});
  caja(g,0,0,553,540,0,degradado(g,0,230,553,220,'#132726ff','#142c2cdc','#15302d00'));
  titular(g,['EL SUELO','CEDE']);
}

function corte(g) {
  ambiente(g);
  g.save();g.translate(784,266);g.scale(.72,.72);catedral(g,0,0);g.restore();
  for(const [i,p] of [
    ['M0 255 L387 247 Q608 239 712 268 L960 260 L960 540 L0 540Z',['#cbac76','#ac805a','#805741']],
    ['M0 316 Q462 302 619 339 T960 323 L960 540 L0 540Z',['#c38c72','#9d6754','#67483f']],
    ['M0 445 Q500 414 665 453 T960 433 L960 540 L0 540Z',['#8eb5a0','#518d87','#2d6675']],
  ].entries()){
    const [d,c]=p;
    forma(g,d,degradado(g,295,256+i*42,883,421+i*32,...c),'#715343',2.2);
    mascara(g,d,()=>{
      fibras(g,{y:235,h:310,cantidad:1900,semilla:833+i,tinte:'#efd19e92'});
      const r=azar(880+i);
      for(let j=0;j<288;j++){
        const x=r()*960,y=252+r()*292,w=2+r()*9,h=.6+r()*2;
        elipse(g,x,y,i===2?w*1.5:w,h,i%2?'#eedbb67c':'#cfdbbe83');
      }
    });
  }
  const pozo='M820 497 L820 308 Q820 291 840 291 L956 291';
  forma(g,pozo,null,'#273f39',33);
  forma(g,pozo,null,'#e7c692',24);
  forma(g,pozo,null,'#9db0a1',12);
  flecha(g,820,460,820,329,'#f3e7ae',5.5,19);
  for(const x of [573,646])flecha(g,x,293,x+6,376,'#f8c485',6,20);
  caja(g,0,0,547,540,0,degradado(g,0,230,547,220,'#122a29ff','#153333e8','#15302d00'));
  titular(g,['BAJO TUS','PIES']);
}

export const opciones=[plaza,corte];
