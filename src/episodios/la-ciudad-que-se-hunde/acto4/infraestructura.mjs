import {azar, caja, degradado, elipse, flecha, forma, linea, mix, paso, texto, tornillo} from '../../../motor/tinta.mjs';
import {fibras, imprimir, mascara, mesa, personaje, placa, recorte, regla, tiempo} from '../g2/acabado.mjs';
import {cota, ficha, grafito, instrumento, marfil, materialPiedra, referencia, tarjeta, testigo, tierra, verde} from './materiales.mjs';

export const escenasViaducto=new Set(['viaducto','apoyos','promedio','vecinos','localiza','campo']);
export const escenasColector=new Set(['gravedad','depresion','acumula','umbral','bombeo','perfil']);

function barrios(g) {
  imprimir(g,'acto4/metro/urbano',c=>{
    caja(c,0,0,960,540,0,degradado(c,126,46,861,466,'#598985','#a1b09a','#d1b48b','#a78765'));
    fibras(c,{semilla:585,cantidad:5300,tinte:'#e4dcb053'});
    const r=azar(185);
    for(let i=0;i<15;i++){
      const x=i*71-53,y=320-r()*78,h=113+r()*37,w=66+r()*27;
      const color=['#c4a882','#ad927c','#a4a08b','#b59b7a'][i%4];
      recorte(c,`M${x} ${y+h} v${-h} l${w} -6 v${h+6}Z`,color,'#85705b',1.05,3,4);
      for(let j=0;j<3;j++)for(let l=0;l<3;l++)caja(c,x+8+j*17,y+13+l*28,8,13,1,'#6a7e73','#988368',.6);
      linea(c,[[x+3,y+4],[x+w-4,y-2]],'#efd2a0',1.25);
    }
    forma(c,'M0 420 Q220 412 466 418 Q720 407 960 414 L960 540 L0 540Z','#ad9673','#6f604e',1.8);
    for(let i=0;i<21;i++)linea(c,[[i*54,419],[i*63-80,540]],'#6b5b4947',.8);
  });
}

function pilar(g,x,y,fin) {
  const d=`M${x-42} ${y+12} L${x+41} ${y+12} L${x+24} ${y+44} L${x+24} ${fin} L${x-25} ${fin} L${x-25} ${y+42}Z`;
  recorte(g,d,'#535244','#525047',1,4,5);
  materialPiedra(g,d);
  linea(g,[[x-19,y+49],[x-19,fin-4]],'#ecd3a683',1.45);
  linea(g,[[x+13,y+45],[x+13,fin-4]],'#705b4b8c',1.4);
  caja(g,x-40,fin-11,80,13,2,'#9b8469','#645846',1.3);
  caja(g,x-33,y+4,66,14,2,'#777b6d','#504b42',1.85);
  for(const xx of [x-23,x+23])tornillo(g,xx,y+10,3.2);
}

function tren(g,x,y) {
  g.save();g.translate(x,y);
  for(let i=2;i>=0;i--){
    const xx=-124*i;
    const d=`M${xx} 0 L${xx} -30 Q${xx} -43 ${xx+15} -43 L${xx+102} -43 Q${xx+116} -43 ${xx+118} -27 L${xx+118} 0Z`;
    recorte(g,d,degradado(g,xx,-43,xx+118,2,'#d59a69','#bc744e','#a05e47'),'#5e4a3e',1.65,2,2);
    if(i>0)linea(g,[[xx+118,-10],[xx+125,-10]],'#4f5149',5);
    for(let j=0;j<5;j++)caja(g,xx+8+j*19,-35,14,12,1,'#617b74','#684f3f',.8);
    linea(g,[[xx+3,-16],[xx+115,-16]],'#f1ca92',1.5);
    for(const dx of [23,94])elipse(g,xx+dx,0,6,5,'#524f47','#5e4f44',1);
  }
  g.restore();
}

function exterior(g,f,dur,[k,s,t],id) {
  barrios(g);
  const q=id==='viaducto'?0:id==='apoyos'?paso(k-9,t+14,f):1;
  const co=27*q,y=213,x1=291,x2=666;
  pilar(g,x1,y,431);pilar(g,x2,y+co,441);
  const riel=`M0 ${y} L${x1} ${y} L${x2} ${y+co} L960 ${y+co}`;
  forma(g,riel,null,'#564e42',25);
  forma(g,riel,null,'#a38e73',20);
  forma(g,`M0 ${y-8} L${x1} ${y-8} L${x2} ${y+co-8} L960 ${y+co-8}`,null,'#dbbd91',3);
  for(let x=12;x<960;x+=27){
    const yy=y+co*paso(x1,x2,x);
    linea(g,[[x,yy-7],[x,yy+6]],'#77654e',1.15);
  }
  if(id==='viaducto'){
    const u=tiempo(f,dur,.08,.98);
    tren(g,mix(-128,1223,u),y-14);
  } else {
    referencia(g,130,820,y-18);
    cota(g,x1+26,y-18,y,verde);
    cota(g,x2+29,y-18,y+co,marfil);
    testigo(g,x1,y-14,f,k);testigo(g,x2,y+co-14,f,s);
    if(id==='apoyos')flecha(g,x2+49,y-60,x2+49,y+co-14,marfil,2,7);
  }
  if(id==='campo'){
    const u=paso(0,k,f), x=mix(183,313,u), fPaso=f/dur;
    const z=Math.sin(fPaso*27)*(1-paso(.32,.45,fPaso));
    personaje(g,{x,y:425,escala:.79,t:f/30,mira:.35,pasoF:z*.79,alza:Math.max(0,-z)*5});
    instrumento(g,443,306,f,k,t);
    g.save();g.setLineDash([5,6]);
    linea(g,[[460,317],[655,y+co+22]],'#f3d49b',1.3);g.restore();
  }
  const titulos={viaducto:'VIADUCTO DEL METRO',apoyos:'DOS APOYOS · DISTINTO DESCENSO',campo:'COMPROBACIÓN EN TIERRA'};
  placa(g,titulos[id],47,60,{clara:true});
  ficha(g,'Viaducto esquemático · Solano-Rojas et al., 2024',898,451);
}

function perfilMetro(g,f,dur,[k,s,t],id) {
  mesa(g);
  const hoja=paso(0,k,f), entra=id==='promedio'||id==='vecinos';
  g.save();g.translate(entra?-82*(1-hoja):0,entra?30*(1-hoja):0);
  tarjeta(g);
  const puntos=[[158,249],[283,252],[413,257],[543,295],[672,300],[797,302]];
  const q=paso(s-29,t,f), promedio=id==='promedio';
  referencia(g,145,810,211,'#6f5d46');
  for(let i=0;i<puntos.length;i++){
    const [x,y]=puntos[i];
    linea(g,[[x,y],[x,380]],'#76654d',5);
    linea(g,[[x-12,380],[x+12,380]],'#594f42',2);
    testigo(g,x,y,f,k+i*13);
  }
  linea(g,puntos,'#764d39',3.1);
  if(promedio){
    const a=[158,265], b=[mix(158,797,q),mix(265,288,q)];
    linea(g,[a,b],'#53786c',3.3);
    texto(g,'Promedio',713,254,19,'#395a4c',{font:'Archivo'});
  } else {
    const [a,b]=[puntos[2],puntos[3]], x=mix(a[0],b[0],q), y=mix(a[1],b[1],q);
    if(id==='localiza'){
      const u=paso(k-16,t,f);
      elipse(g,480,278,43+93*u,22+27*u,'#ad62442a','#995b42',2.65);
      linea(g,[[551,336],[613,361],[716,361]],'#876143',1.7);
    } else {
      linea(g,[a,[x,y]],'#a54f37',5);
      cota(g,573,a[1],b[1],'#834e3d');
    }
    if(q<.99)grafito(g,x,y,-.07);
  }
  if(id==='localiza')regla(g,196,394,0,1.24);
  ficha(g,'Comparación de apoyos · esquema',851,431,'#4e4133');
  g.restore();
  placa(g,promedio?'EL PROMEDIO OCULTA EL DESNIVEL':id==='vecinos'?'COMPARACIÓN ENTRE PUNTOS VECINOS':'UN TRAMO PARA REVISAR EN TIERRA',46,60,{clara:true});
}

function colector(g,f,dur,[k,s,t],id) {
  mesa(g);
  const q=id==='gravedad'?0:id==='depresion'?paso(k-13,t+12,f):1;
  const y=237, h=62*q;
  const perfil=`M-20 ${y-13} Q208 ${y} 298 ${y+17} Q443 ${y+28+h} 521 ${y+28+h} Q619 ${y+30+h} 702 ${y+40} T979 ${y+57}`;
  tierra(g,'M0 132 Q464 156 960 119 L960 506 L0 506Z');
  tierra(g,'M0 354 Q489 368 960 351 L960 505 L0 505Z',true);
  forma(g,perfil,null,'#514f43',119);
  forma(g,perfil,null,'#a4937c',109);
  forma(g,perfil,null,'#ded1a7',101);
  forma(g,perfil,null,'#355658',88);
  g.save();g.setLineDash([3,62]);
  forma(g,perfil,null,'#e9d4a672',105);g.restore();
  const aguaD=id==='gravedad'?
    `M0 ${y+12} Q215 ${y+24} 298 ${y+40} Q521 ${y+55} 702 ${y+62} T960 ${y+82} L978 ${y+98} L0 ${y+31}Z`:
    `M277 ${y+44} Q530 ${y+42} 700 ${y+44} Q622 ${y+68+q*53} 521 ${y+68+q*57} Q404 ${y+69+q*49} 277 ${y+44}Z`;
  forma(g,aguaD,degradado(g,220,y+35,790,y+115,'#a4c4ae','#6faaa3','#3e777d'),'#b5cba8',1.8);
  mascara(g,aguaD,()=>{
    for(let i=0;i<39;i++){
      const x=(i*73+f*(id==='gravedad'?1.97:.59))%960;
      const yy=y+7+i*29%121,w=9+(i*16)%50;
      forma(g,`M${x} ${yy} q${w*.5} -4 ${w} -1`,null,i%2?'#d7e4b9a0':'#376d719d',1.25);
    }
  });
  if(id==='acumula'||id==='umbral'){
    for(const [i,m] of [k,s,t].entries()){
      const x=390+i*116, age=f-m;
      if(age>=-18&&age<0)elipse(g,x,y+43+age*4,2.1,4.3,verde);
      if(age>=0&&age<29)elipse(g,x,y+45,3+age*1.56,1+age*.27,null,`rgba(221,238,184,${.9*(1-age/29)})`,1.7);
    }
  }
  if(id==='gravedad') {
    const x=mix(173,616,tiempo(f,dur));
    flecha(g,x,y+17+x*.066,x+74,y+22+x*.066,marfil,2.2,7);
  } else if(id==='umbral'){
    const a=paso(k-17,t+12,f);
    flecha(g,592,y+65,592+123*a,y+65-34*a,marfil,2.25,8);
    cota(g,734,y+44,y+75,verde);
  } else if(id==='bombeo'){
    const d='M520 345 L520 160 Q520 142 541 142 L728 142 Q748 142 748 163 L748 226';
    forma(g,d,null,'#444d43',17);forma(g,d,null,'#83aea0',12);
    g.save();g.setLineDash([7,18]);g.lineDashOffset=-Math.max(0,f-k)*1.25;
    forma(g,d,null,'#d2e4b6',2);
    g.restore();
    caja(g,599,118,74,46,4,'#739b89','#4a5e4c',2.3);
    for(let i=0;i<6;i++)linea(g,[[610+i*9,126],[608+i*9,153]],'#425f55',2.2);
    elipse(g,658,150,4,4,f>k?'#efd18d':'#876b4b','#5d6147',.9);
  } else if(id==='perfil'){
    const x=mix(181,725,paso(s-22,t+11,f));
    const yy=y+46+q*65*Math.exp(-((x-518)**2)/31000);
    flecha(g,x,yy+54,x,yy+7,marfil,2.35,8);
    regla(g,194-(1-paso(k-13,k,f))*137,415,-.015,1.18);
  }
  const titulos={gravedad:'COLECTOR POR GRAVEDAD',depresion:'UN TRAMO PIERDE PENDIENTE',acumula:'EL AGUA SE ACUMULA',
    umbral:'EL FONDO SUBE HACIA LA SALIDA',bombeo:'UNA OPCIÓN ES BOMBEAR',perfil:'SE MIDE EL FONDO DEL TUBO'};
  placa(g,titulos[id],45,60,{clara:true});
  ficha(g,'Corte esquemático · SACMEX / UNAM',900,452);
}

export function animarInfraestructura(g,f,dur,apoyos,id) {
  if(escenasColector.has(id))colector(g,f,dur,apoyos,id);
  else if(['promedio','vecinos','localiza'].includes(id))perfilMetro(g,f,dur,apoyos,id);
  else exterior(g,f,dur,apoyos,id);
}
