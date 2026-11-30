import {azar, caja, degradado, elipse, forma, linea, mix, paso, texto} from '../../../motor/tinta.mjs';
import {fibras, imprimir, luzOptica, mano, mascara, mesa, personaje, placa, recorte, regla, tiempo} from '../g2/acabado.mjs';
import {pintar as pintarIntro} from '../g2/pelicula.mjs';
import {dibujarSubsuelo} from '../g2/subsuelo.mjs';
import {bote, dibujarValle} from '../g2/valle.mjs';

const W=960,H=540;
const tajoIds=new Set(['tajo','corte','cuadrilla','llena','subida','cruce']);
const planosIds=new Set(['abreplano','huehuetoca','desvia','raya','planos']);
const aguaIds=new Set(['crecida','canoa','umbral']);

function cielo(g,modo) {
  imprimir(g,'acto2/cielo/'+modo,c=>{
    const lluvia=modo==='lluvia';
    caja(c,0,0,W,H,0,degradado(c,178,20,770,510,
      ...(lluvia?['#456976','#607e7f','#bcc0a1']:['#41747b','#86a198','#f1ca91'])));
    const r=azar(68);
    for(let i=0;i<13;i++){
      const x=r()*1020,y=25+r()*175,w=70+r()*160;
      forma(c,`M${x-w} ${y} q32 -8 61 -11 q21 -18 55 -10 q30 -4 63 12 q41 0 50 11z`,
        lluvia?(i%3?'#b6b79b62':'#354d5863'):'#f3dab775');
    }
    if(!lluvia) elipse(c,171,100,45,44,'#ffe4a3');
    fibras(c,{semilla:59,cantidad:3400,tinte:'#fce8b129'});
  });
}

function valle(g, f, dur, id) {
  cielo(g,'lluvia');
  const u=tiempo(f,dur);
  g.save();
  g.translate(480,270);g.scale(1+.045*u,1+.045*u);g.translate(-480,-270);
  imprimir(g,'acto2/cuenca/topografia',c=>{
    const laderas=[
      ['M-10 338 L-10 168 L112 128 L212 189 L295 135 L377 203 L439 178 L517 240 L582 224 L706 133 L779 163 L868 127 L960 153 L981 341Z','#76978c'],
      ['M-10 351 L-10 212 L91 179 L186 220 L274 200 L358 273 L438 294 L545 243 L629 270 L755 207 L854 217 L960 185 L981 379Z','#587e76'],
      ['M-10 404 L-10 256 L117 224 L243 260 L367 331 L489 362 L635 318 L743 243 L820 251 L981 216 L981 441Z','#45695e'],
    ];
    laderas.forEach(([d,m],i)=>{
      recorte(c,d,m,'#375b56',1.5,3,5);
      mascara(c,d,()=>{
        const r=azar(118+i);
        for(let j=0;j<150;j++){
          const x=r()*W,y=125+r()*276,z=4+r()*15;
          forma(c,`M${x} ${y} q${z*.5} -3 ${z} 0`,null,'#b8c49c43',.72);
        }
      });
    });
    forma(c,'M-5 337 Q155 314 252 368 Q390 422 568 368 Q753 347 960 351 L960 547 L0 547Z','#778c67','#56725c',1.45);
    const lago='M205 452 Q311 416 420 429 Q558 383 711 396 Q777 418 705 451 Q659 471 531 474 Q461 498 319 489 Q242 480 205 452Z';
    recorte(c,lago,degradado(c,312,419,676,469,'#8aaea1','#508d8b','#396e71'),'#426b61',2.2,3,6);
    for(let i=0;i<15;i++) {
      const x=299+i*21,y=445+Math.sin(i*.56)*18;
      forma(c,`M${x} ${y} q24 -3 39 -1`,null,'#d4dcab80',.8);
    }
  });
  for(const [j,d] of ['M120 233 Q217 285 233 340 Q307 396 409 431','M811 254 Q763 284 708 310 Q712 351 624 408'].entries()){
    forma(g,d,null,j?'#7dac9d':'#a7bca2',2.5);
    g.save();g.setLineDash([8,21]);g.lineDashOffset=-f*.9;
    forma(g,d,null,'#e6e9bd',1.5);g.restore();
  }
  const r=azar(408);
  for(let i=0;i<48;i++){
    const x=r()*W,y=(r()*540+f*(4.5+(i%4)*.6))%540,l=4+r()*11;
    linea(g,[[x,y],[x-3,y+l]],'#d8e4c485',i%3===0?1.0:.6);
  }
  g.restore();
  placa(g,id==='cuenca'?'EL AGUA SE JUNTA EN EL FONDO':'VALLE DE MÉXICO',46,55);
}

function hoja(g) {
  imprimir(g,'acto2/plano/hoja',c=>{
    const d='M78 69 L869 49 L892 451 L854 478 L97 476Z';
    recorte(c,d,degradado(c,146,85,787,448,'#eee0b3','#d9ba88','#b18a62'),'#765b42',2.5,6,10);
    mascara(c,d,()=>{
      fibras(c,{x:77,y:50,w:817,h:426,semilla:401,cantidad:4200});
      for(let i=0;i<12;i++) linea(c,[[100,108+28*i],[887,91+28*i]],'#806a4a35',.6);
      for(let i=0;i<23;i++) linea(c,[[108+34*i,54],[121+34*i,468]],'#806a4a35',.6);
      linea(c,[[265,59],[277,476]],'#5c4a3468',1);
      linea(c,[[267,59],[279,476]],'#fff0b873',1);
    });
    forma(c,'M854 478 L857 454 L892 451Z','#a37a56','#72543d',1.1);
  });
}

function esquema(g,f,dur,apoyo,id) {
  mesa(g);
  const entrada=id==='abreplano'||id==='planos';
  const u=tiempo(f,dur,.06,.88);
  const t=entrada?paso(apoyo-25,apoyo+21,f):1;
  g.save();
  g.translate((1-t)*-371,(1-t)*48);
  g.rotate((1-t)*-.09);
  hoja(g);
  const relieve='M119 335 L180 278 L244 298 L315 235 L383 278 L447 172 L488 147 L527 166 L576 239 L617 291 L696 302 L736 278 L834 324 L834 384 L120 384Z';
  forma(g,relieve,'#9b9c70','#67694d',2.2);
  mascara(g,relieve,()=>{
    for(let i=0;i<12;i++) {
      const y=217+i*16;
      forma(g,`M113 ${y+68} Q333 ${y-7} 493 ${y+7} Q626 ${y+54} 839 ${y+43}`,null,'#646b4e6b',1);
    }
  });
  forma(g,'M137 350 Q248 330 313 356 Q257 379 136 370 Z','#62958d','#426d65',1.4);
  forma(g,'M154 344 Q231 331 279 348',null,'#d1d9ad',1.45);
  const progreso=id==='desvia'||id==='raya'?paso(apoyo-5,Math.min(dur-1,apoyo+26),f):u;
  const x=mix(205,791,progreso);
  const y=mix(336,315,progreso);
  linea(g,[[205,336],[x,y]],'#624938',4.1);
  linea(g,[[205,335],[x,y-1]],'#c2804e',1.8);
  if (id==='raya'||id==='desvia'||id==='huehuetoca') {
    const fx=x+10,fy=y+6;
    recorte(g,`M${fx} ${fy} l-11 -2 l36 -21 l6 7z`,'#ad7652','#473c33',1.65,2,3);
    mano(g,fx+22,fy-23,-.17,.94);
  }
  if (id==='planos') {
    for(let j=0;j<3;j++){
      const x0=674+34*j,y0=387+j*9;
      recorte(g,`M${x0} ${y0} l102 -25 l26 21 l-102 27z`,'#c9b18a','#897457',1.1,3,4);
    }
  }
  texto(g,'Perfil de la cuenca',133,151,31,'#443f33',{font:'Fraunces',align:'left'});
  texto(g,'Huehuetoca · esquema del desagüe',135,179,16,'#574b3b',{font:'Archivo',align:'left'});
  texto(g,'Archivo General de la Nación · UNAM',134,422,15,'#4e4b3a',{font:'Archivo',align:'left'});
  g.restore();
  if(entrada) mano(g,751+(1-t)*-287,430-(1-t)*24,-.10,1.06);
  if(id==='huehuetoca') placa(g,'HUEHUETOCA · 1607',47,56);
}

const ladera='M-20 232 L155 191 L305 207 L427 172 L592 205 L741 158 L960 196 L981 545 L-20 545Z';
const tajoBajo='M-15 294 L113 283 L246 318 L360 352 L485 390 L756 302 L969 235 L970 544 L-20 544Z';

function terreno(g) {
  cielo(g,'calido');
  imprimir(g,'acto2/tajo/estratos',c=>{
    recorte(c,ladera,degradado(c,160,78,811,527,'#b49769','#9a7958','#5b4f45'),'#5e5541',2,3,8);
    recorte(c,tajoBajo,degradado(c,123,286,786,503,'#d3a97a','#ab8260','#785641'),'#664c3c',2.6,2,4);
    const r=azar(179);
    mascara(c,tajoBajo,()=>{
      for(let i=0;i<15;i++) {
        const y=243+i*19;
        forma(c,`M-15 ${y} Q250 ${y+36} 450 ${y+80} Q663 ${y-12} 974 ${y-35}`,null,i%3?'#dab47d94':'#6b503a',1.3);
      }
      for(let i=0;i<820;i++) {
        const x=r()*W,y=260+r()*294,l=2+r()*9,h=r()*4+.7;
        elipse(c,x,y,l,h,i%3?'#deba8b6a':'#795e4a88');
      }
    });
    forma(c,'M-10 488 Q168 427 386 444 Q566 411 704 452 L974 409 L980 548 L-10 548Z',
      degradado(c,200,442,765,534,'#bb9265','#9b7653','#765942'),'#755538',2);
    fibras(c,{semilla:781,cantidad:3100,tinte:'#f3cc9c6b'});
  });
}

function canasto(g,x,y,s,cargado=true) {
  g.save();g.translate(x,y);g.scale(s,s);
  const d='M-44 -18 Q-5 -36 46 -18 L34 30 Q-6 41 -34 25Z';
  recorte(g,d,degradado(g,-35,-19,32,35,'#d8ae6e','#a37a4d','#684a36'),'#533a2b',2.3,2,3);
  mascara(g,d,()=>{
    for(let i=0;i<11;i++) {
      const x=-43+i*8.6;
      linea(g,[[x,-24],[x*.76,37]],'#77513b',1);
    }
    for(let i=0;i<9;i++) {
      const yy=-22+i*6;
      forma(g,`M-47 ${yy} q42 20 92 0`,null,i%2?'#e2b678':'#855a3b',1.35);
    }
  });
  elipse(g,1,-19,44,12,'#674b36','#b58c56',2.1);
  if(cargado) {
    const r=azar(939);
    for(let i=0;i<12;i++){
      const x=-33+r()*69,y=-27+r()*12;
      elipse(g,x,y,3+r()*8,3+r()*4,i%3?'#ae805b':'#8f674e','#6d523c',.8);
    }
  }
  forma(g,'M-30 -21 Q-25 -62 7 -66 Q31 -57 34 -20',null,'#76583a',5.6);
  forma(g,'M-31 -22 Q-26 -62 7 -67 Q30 -57 33 -22',null,'#c49762',1.5);
  g.restore();
}

function pala(g,x,y,giro,s) {
  g.save();g.translate(x,y);g.rotate(giro);g.scale(s,s);
  linea(g,[[0,-187],[0,-27]],'#5b3f2e',8.2);
  linea(g,[[-1,-186],[-1,-28]],'#b68953',3.1);
  forma(g,'M-21 -29 Q0 -38 20 -27 L20 2 Q17 24 -1 29 Q-25 22 -21 -29Z',
    degradado(g,-15,-28,19,29,'#a7a391','#696d66','#4d524e'),'#3d433f',2.65);
  forma(g,'M-17 13 Q0 30 17 13 M-1 -28 L-1 13',null,'#d1c6a8',1.35);
  g.restore();
}

function excavacion(g,f,dur,apoyos,id) {
  terreno(g);
  const k=apoyos[0], u=tiempo(f,dur,.03,.90);
  const detalle=id==='tajo'||id==='corte'||id==='llena';
  if(detalle) {
    const bajada=paso(k-27,k,f);
    const alza=paso(k+5,k+36,f);
    const x=mix(588,622,bajada)+49*alza;
    const y=mix(235,424,bajada)-141*alza;
    const giro=mix(-.53,.24,bajada)-.82*alza;
    pala(g,x,y,giro,1.12);
    const agarre=146;
    mano(g,x+agarre*Math.sin(giro)-4,y-agarre*Math.cos(giro),-.14+giro*.25,1.02);
    if(id==='llena') canasto(g,697,427,1.0,f>=k);
    const r=azar(604);
    if(f>=k&&f<k+32) {
      const a=(f-k)/32;
      for(let i=0;i<31;i++){
        const v=r(),w=r();
        const xx=x+11+a*(v*149-59),yy=400-74*a*w+58*a*a;
        elipse(g,xx,yy,1.4+2*r(),1+1.1*r(),i%3?'#c99872':'#886246','#694f3e',.65);
      }
    }
  } else {
    const caminantes=id==='cuadrilla'?4:2;
    for(let j=0;j<caminantes;j++) {
      const inv=j%2!==0;
      const x=inv?mix(788,467,u)+j*38:mix(199,615,u)-j*54;
      const y=inv?mix(411,491,u)-j*14:mix(499,422,u)-j*14;
      const escala=inv?.71:.9;
      const a=apoyos.reduce((c,q)=>Math.abs(q-f)<Math.abs(c-f)?q:c,k);
      const xPaso=Math.sin((f-a)*.21+j*.13)*.86;
      personaje(g,{x,y,escala,t:f/30+j,mira:inv?-.14:.39,duda:.22,
        pasoF:xPaso,alza:Math.max(0,-xPaso)*7,perfil:inv?-1:1,version:'cesto'});
      const bx=x+(inv?-28:28)*escala;
      canasto(g,bx,y-40*escala+(xPaso*3),escala*.66,!inv);
    }
    pala(g,844,472,.22,.78);
  }
  placa(g,'RECREACIÓN · OBRAS DEL DESAGÜE',46,56);
}

function puerta(g) {
  imprimir(g,'acto2/puerta',c=>{
    const d='M506 166 L960 135 L960 431 L506 452Z';
    recorte(c,d,degradado(c,540,168,919,441,'#d49c72','#a77458','#745747'),'#674b40',2.6,4,6);
    for(let i=0;i<11;i++){
      const y=182+i*24;
      linea(c,[[506,y],[960,y-27]],'#714f3e9f',1.1);
      for(let x=535+i%2*31;x<960;x+=61) linea(c,[[x,y-(x-506)*.06],[x,y+22-(x-506)*.06]],'#7e5a45',.78);
    }
    const marco='M605 438 L602 311 Q611 222 737 220 Q844 223 850 295 L853 426Z';
    forma(c,marco,'#5f4136','#583e34',3.0);
    forma(c,'M623 430 L620 312 Q640 245 738 242 Q819 246 832 300 L836 420Z','#564638','#89684e',2.6);
    for(let x=633;x<832;x+=13) linea(c,[[x,300],[x+1,421]],'#a479564f',1.08);
    forma(c,'M625 391 L831 380 M625 333 L830 324',null,'#402f2a',4.1);
    elipse(c,755,347,8,8,null,'#c0a073',2.6);
    forma(c,'M592 438 L852 422 L877 440 L609 459Z','#bd9e76','#6f5540',1.8);
    fibras(c,{x:500,y:150,w:460,h:309,semilla:245,cantidad:2100,tinte:'#efccb268'});
  });
}

function inundacion(g,f,dur,apoyo,id) {
  dibujarValle(g,f,dur,[],id==='crecida'?'inundacion':'cuenca');
  g.save();
  puerta(g);
  const u=tiempo(f,dur,.04,.86);
  const nivel=mix(id==='crecida'?431:428,id==='crecida'?335:374,u);
  forma(g,`M499 ${nivel+13} Q626 ${nivel-4} 751 ${nivel} Q855 ${nivel+4} 960 ${nivel-12} L960 540 L497 540Z`,
    '#417779c0','#9eb8a78f',2);
  const r=azar(228);
  for(let i=0;i<17;i++){
    const x=513+(r()*449+f*.57)%449,y=nivel+7+r()*141,w=6+r()*57;
    forma(g,`M${x} ${y} q${w*.5} -2 ${w} -1`,null,'#a4ccc29c',.75+r()*.74);
  }
  g.restore();
  if(id==='canoa') bote(g,mix(237,715,tiempo(f,dur)),429,.82,f,[apoyo],false);
  placa(g,'RECREACIÓN · INUNDACIÓN DE 1629',46,56);
}

function canal(g,f,dur,apoyo,id) {
  const tunel=id==='tunel';
  const diagrama=id==='pendiente'||id==='gravedad';
  cielo(g,'calido');
  if (diagrama) {
    mesa(g);
    hoja(g);
  }
  const entrada=diagrama?214:155;
  const fondo=diagrama?362:470;
  const arroyo=`M128 ${entrada-12} L221 ${entrada-15} Q425 ${entrada+40} 526 ${entrada+50} L886 ${fondo-66}
    L904 ${fondo+5} Q637 ${fondo-40} 493 ${fondo-71} L132 ${entrada+47}Z`;
  const suelo=`M70 ${entrada-11} L208 ${entrada-38} L415 ${entrada-18} L533 ${entrada+40} L916 ${fondo-134} L964 536 L0 545Z`;
  recorte(g,suelo,degradado(g,109,204,838,495,'#c9ad78','#a1865c','#755745'),'#705738',2.3,4,5);
  mascara(g,suelo,()=>imprimir(g,'acto2/canal/tierra',c=>{
    fibras(c,{x:37,y:140,w:882,h:375,semilla:948,cantidad:4900});
    for(let i=0;i<21;i++){
      const y=147+i*20;
      forma(c,`M40 ${y} Q466 ${y+55} 955 ${y+88}`,null,'#704d3b70',.9);
    }
  }));
  recorte(g,arroyo,degradado(g,257,222,856,461,'#95b3a1','#5c958c','#3f7677'),'#376357',2.2,4,6);
  mascara(g,arroyo,()=>{
    const r=azar(606);
    for(let i=0;i<39;i++){
      const x=126+(r()*774+f*(1.01+i%3*.25))%774,y=mix(entrada+7,fondo-22,(x-126)/774)+r()*49-25;
      const w=8+r()*47;
      forma(g,`M${x} ${y} q${w*.5} -2 ${w} -1`,null,i%2?'#d2dfa89c':'#347272',1.3);
    }
  });
  if(tunel) {
    const abierto='M592 352 L592 266 A105 105 0 0 1 802 266 L802 391Z';
    forma(g,'M546 362 L546 262 A150 150 0 0 1 846 262 L846 430Z','#b49a75','#544740',2.6);
    forma(g,abierto,'#34494a','#51463a',3.5);
    for(let i=0;i<=14;i++){
      const a=Math.PI+i*Math.PI/14;
      linea(g,[[696+107*Math.cos(a),265+107*Math.sin(a)],[696+148*Math.cos(a),265+148*Math.sin(a)]],'#7b664e',1.65);
    }
    forma(g,'M599 334 Q680 323 800 366 L822 394 L615 366Z','#528882','#6b9e8f',1.7);
  }
  if (id==='pendiente') {
    const coloca=paso(apoyo-21,apoyo,f);
    const x=183+18*(1-coloca), y=entrada-56-49*(1-coloca);
    regla(g,x,y,.15,.92);
    mano(g,x+328,y+47,.08,.93);
    placa(g,'ENTRADA MÁS ALTA',103,entrada-81,{clara:true});
    placa(g,'SALIDA MÁS BAJA',907,fondo-22,{clara:true,derecha:true});
  } else if(id==='gravedad') {
    g.save();g.setLineDash([16,30]);g.lineDashOffset=-f*1.4;
    linea(g,[[207,entrada+24],[748,fondo-35]],'#f2e6af',2.6);
    g.restore();
    placa(g,'EL AGUA BAJA POR GRAVEDAD',46,55,{clara:true});
  } else {
    const etiqueta=id==='canal1900'?'GRAN CANAL DEL DESAGÜE · 1900':tunel?'TÚNEL DE TEQUIXQUIAC':'DESAGÜE SUPERFICIAL';
    placa(g,etiqueta,46,55);
    texto(g,'Recreación esquemática · Archivo General de la Nación',46,512,14,'#f6e2b3',{font:'Archivo',align:'left'});
  }
}

export function pintar(canvas,frame,tiempos) {
  const e=tiempos.escenas.findLast(e2=>frame>=e2.desde);
  if(e.id==='auriculares') return pintarIntro(canvas,frame,tiempos);
  const g=canvas.getContext('2d');
  const f=frame-e.desde,dur=e.hasta-e.desde,k=e.contactos[0];
  g.save();g.scale(canvas.width/W,canvas.height/H);
  g.lineJoin='round';g.lineCap='round';
  if(tajoIds.has(e.id)) excavacion(g,f,dur,e.contactos,e.id);
  else if(planosIds.has(e.id)) esquema(g,f,dur,k,e.id);
  else if(aguaIds.has(e.id)) inundacion(g,f,dur,k,e.id);
  else if(['montanas','cuenca','nubes'].includes(e.id)) valle(g,f,dur,e.id);
  else if(e.id==='dosobras'||e.id==='pozo'||e.id==='suelo'){
    if(e.id==='dosobras' && f<k) canal(g,f,k,k,'canal');
    else {
      const id=e.id==='dosobras'?'llave':e.id==='pozo'?'bomba':'niveles';
      dibujarSubsuelo(g,f,dur,e.contactos,id);
    }
  } else if(['canal1900','tunel','pendiente','gravedad','canal'].includes(e.id)) canal(g,f,dur,k,e.id);
  else throw new Error('Plano del segundo acto sin dibujo: '+e.id);
  luzOptica(g,225,124,'#ffd28a22',.17);
  g.restore();
}
