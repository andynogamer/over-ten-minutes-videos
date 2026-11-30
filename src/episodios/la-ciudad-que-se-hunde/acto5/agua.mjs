import {caja, degradado, elipse, flecha, forma, linea, mix, paso, texto, tornillo} from '../../../motor/tinta.mjs';
import {fibras, imprimir, mano, mascara, mesa, personaje, placa, recorte, regla} from '../g2/acabado.mjs';
import {cota, ficha, marfil, referencia, tarjeta, tierra, verde} from '../acto4/materiales.mjs';

export const escenasBalance=new Set(['balance','recarga','extraccion','volumen','comparacion']);
export const escenasRed=new Set(['cuadrilla','fuga','valvula','medicion','bombeo','revision','opciones']);
const fuenteBalance='CONAGUA · Acuífero 0901 · REPDA al 30 de diciembre de 2022';
const escala=.20;

function recipiente(g,x,metros,f,litro,entra) {
  const y=149,base=386,w=220;
  const move=1-entra;
  g.save();g.translate(x+54*move,-53*move);
  const silueta=`M0 ${y} L${w} ${y} L${w} ${base} L0 ${base}Z`;
  recorte(g,silueta,degradado(g,2,y,w,base,'#d6bc8e','#b69b74','#a08461'),'#7b6448',2,4,7);
  for(let i=0;i<=10;i++){
    const yy=base-i*20;
    linea(g,[[2,yy],[w-3,yy]],i%5?'#e9d4a17a':'#7d665090',i%5?1:1.8);
    if(i%5===0)texto(g,String(i*100),-12,yy+5,14,'#554738',{font:'IBM Plex Mono',align:'right'});
  }
  const nivel=base-metros*escala;
  if(metros>0){
    const agua=`M3 ${nivel} Q63 ${nivel+2} 114 ${nivel} T${w-3} ${nivel} L${w-3} ${base-1} L3 ${base-1}Z`;
    forma(g,agua,degradado(g,6,nivel,w-5,base,'#98c3aa','#6eaaa1','#3e7b81'),'#4e786e',1.4);
    mascara(g,agua,()=>{
      for(let i=0;i<34;i++){
        const xx=(i*47+f*(.18+(i%3)*.13))%w, yy=nivel+4+(i*29)%199;
        forma(g,`M${xx} ${yy} q12 -2 34 -.8`,null,i%3?'#d1dfb28c':'#3b73718c',1.15);
      }
    });
    linea(g,[[4,nivel],[w-3,nivel]],'#e5e8b4',2.2);
    if(litro>.001){
      g.save();g.globalAlpha=litro;
      const xx=w*.48, yy=nivel-17+((f*3)%15);
      elipse(g,xx,yy,2.8,5.2,'#b5ddd0');
      g.restore();
    }
  }
  forma(g,`M0 ${y} H${w} V${base} H0Z`,null,'#77634d',2.3);
  for(const xx of [0,w]){
    caja(g,xx-4,y-3,9,base-y+10,2,'#cfb389','#8b7051',1.25);
    tornillo(g,xx,y+5,3.1);tornillo(g,xx,base-4,3.1);
  }
  g.restore();
}

function balance(g,f,dur,[k,s,t],id) {
  mesa(g);
  tarjeta(g);
  const q=paso(k-13,t+5,f);
  const dato=id==='recarga'?q*512.8:id==='balance'?0:512.8;
  const volumen=id==='volumen'?q*993.23:id==='comparacion'?993.23:0;
  const alo=paso(k-18,k,f), alto=paso(k-20,k,f);
  const abreA=id==='balance'?alo:1, abreB=id==='balance'?Math.max(0,alo*.76):id==='extraccion'?alto:1;
  recipiente(g,190,dato,f,id==='recarga'?1-q:0,abreA);
  recipiente(g,569,volumen,f,id==='volumen'?1-q:0,abreB);
  const color='#493d31';
  texto(g,'Recarga media',299,133,21,color,{font:'Archivo'});
  texto(g,'Extracción registrada',678,133,21,color,{font:'Archivo'});
  if(dato>390)texto(g,'≈ 513',300,352,45,'#f9ecc8',{font:'IBM Plex Mono',outline:'#3f685c',width:1.6});
  if(volumen>490)texto(g,'≈ 993',680,330,45,'#f9ecc8',{font:'IBM Plex Mono',outline:'#3f685c',width:1.6});
  if(id==='comparacion'){
    const a=paso(k-13,t,f), yA=386-512.8*escala,yB=386-993.23*escala;
    referencia(g,411,548,yA,'#6e5841');
    referencia(g,510,568,yB,'#6e5841');
    cota(g,513,yA,mix(yA,yB,a),'#8a4f3b');
  }
  texto(g,'Millones de m³ al año · misma escala',480,409,17,color,{font:'Archivo'});
  ficha(g,fuenteBalance,869,435,'#4f4132');
  const titulos={balance:'ACUÍFERO METROPOLITANO',recarga:'CUÁNTA AGUA RECARGA EL ACUÍFERO',
    extraccion:'EXTRACCIÓN REGISTRADA · CORTE DE 2022',volumen:'VOLUMEN REGISTRADO',comparacion:'CASI EL DOBLE DE LA RECARGA'};
  placa(g,titulos[id],47,61,{clara:true});
}

function barrio(g) {
  imprimir(g,'acto5/cuadrilla/barrio',c=>{
    caja(c,0,0,960,540,0,degradado(c,145,22,814,509,'#588081','#a5ad92','#cbaa7c'));
    fibras(c,{semilla:1627,cantidad:5400,tinte:'#ebdca874'});
    for(let i=0;i<11;i++){
      const x=i*91-16,y=142+(i%3)*19;
      recorte(c,`M${x} 340 L${x} ${y} h86 v${340-y}Z`,i%3?'#b4a281':'#a39079','#7e6b52',1.1,3,4);
      for(let j=0;j<3;j++){
        caja(c,x+9+23*j,y+29,12,26,1,'#57736a','#856e50',.85);
        caja(c,x+9+23*j,y+79,12,26,1,'#6e7a67','#856e50',.85);
        linea(c,[[x+6+23*j,y+57],[x+26+23*j,y+57]],'#efd09b',1.3);
      }
      linea(c,[[x,y+6],[x+85,y+6]],'#e3c89a',2.2);
    }
    tierra(c,'M0 347 Q424 336 960 347 L960 540 L0 540Z',true);
    forma(c,'M0 332 L960 332 L960 349 L0 354Z','#a79c7d','#6b5f4a',1.8);
    forma(c,'M393 346 L438 336 L646 335 L681 348 L652 441 L419 442Z','#624e42','#4c4a3f',2.2);
    for(let i=0;i<13;i++)linea(c,[[411+i*16,347],[431+i*18,436]],'#96745362',1.45);
  });
}

function tuberia(g,x1,x2,y,u,abierta) {
  const d=`M${x1} ${y} H${x2}`;
  forma(g,d,null,'#363e39',44);
  forma(g,d,null,'#679788',37);
  forma(g,`M${x1} ${y-10} H${x2}`,null,'#c0cdb0',3.2);
  for(const x of [x1+21,x2-25]){
    caja(g,x-8,y-25,16,50,3,'#ad9d81','#544e41',1.9);
    for(const dy of [-16,16])tornillo(g,x,y+dy,3);
  }
  if(abierta){
    g.save();g.setLineDash([9,28]);g.lineDashOffset=-u;
    forma(g,d,null,'#d5e8b897',2.3);g.restore();
  }
}

function cuadrilla(g,f,dur,[k,s,t],id) {
  barrio(g);tuberia(g,360,704,401,f*1.1,true);
  const etapa=paso(0,k,f), x=mix(128,366,etapa), trabajador=[k,s,t].reduce((a,b)=>Math.abs(f-a)<Math.abs(f-b)?a:b);
  const pasoZ=Math.sin((f-trabajador)*.20)*(1-paso(t,t+19,f));
  for(let i=0;i<2;i++){
    const xx=x-i*90, y=332-i*7;
    personaje(g,{x:xx,y,escala:.95-i*.14,t:f/30+i,mira:.42,pasoF:.85*pasoZ,alza:Math.max(0,-pasoZ)*6,version:'cesto'});
    if(i===0){
      const giro=paso(k-13,k,f)*.35;
      regla(g,xx+3,y-44+20*paso(k-15,k,f),giro,.46);
    }
  }
  for(const xx of [402,670]){
    forma(g,`M${xx-15} 350 l15 -42 l15 42Z`,'#b87952','#694a37',1.55);
    linea(g,[[xx-6,334],[xx+6,334]],marfil,3.4);
  }
  if(id==='revision')cota(g,716,341,405,verde);
  placa(g,id==='revision'?'VOLVER A REVISAR LA TUBERÍA':'REPARAR UNA FUGA',47,60,{clara:true});
  ficha(g,'Recreación esquemática',913,449);
}

function red(g,f,dur,[k,s,t],id) {
  mesa(g);
  const recorteD='M82 124 L868 116 L895 430 L74 446Z';
  recorte(g,recorteD,'#aa8a65','#664f3f',2.4,5,8);
  tierra(g,recorteD,true);
  const y=291, fuga=id==='fuga', giro=paso(k-20,t+13,f), x=id==='bombeo'?375:505;
  tuberia(g,149,811,y,f*(id==='bombeo'?.53:1.22),true);
  if(fuga){
    const d='M511 278 l-7 -11 l11 -10 l-8 -12';
    forma(g,d,null,'#375650',3.4);
    for(let i=0;i<29;i++){
      const q=(f*.031+i*.071)%1, xx=510+(i%2?1:-1)*q*(i%8)*9, yy=254-102*q+79*q*q+i%4;
      elipse(g,xx,yy,.8+1.9*(1-q),2.5-q,'#beead4b8');
    }
    const a=paso(k-18,k,f);
    caja(g,x-15,y-36+(1-a)*-39,30,72,4,'#baae8f','#5f5847',2.2);
    for(const yy of [-24,24])tornillo(g,x,y+yy+(1-a)*-39,4.1);
    mano(g,x+19,y-52+(1-a)*-39,-.43,.81);
  } else if(id==='valvula'||id==='bombeo'){
    linea(g,[[x,y],[x,y-85]],'#4f5043',15);
    linea(g,[[x-2,y],[x-2,y-84]],'#b19e7a',8);
    g.save();g.translate(x,y-87);g.rotate(giro*.94);
    elipse(g,0,0,55,36,null,'#5a443b',9);
    elipse(g,0,-1,53,35,null,'#b77656',6);
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2;
      linea(g,[[0,0],[51*Math.cos(a),34*Math.sin(a)]],'#9d614a',5.7);
    }
    tornillo(g,0,0,8);
    g.restore();
    const r=paso(t-7,t+19,f);
    mano(g,x+18+r*150,y-105-r*58,giro*.22,.95);
    if(id==='bombeo')flecha(g,x+94,y-102,x+94,y-97+39*giro,marfil,2.2,8);
  } else {
    for(const [i,xx] of [291,675].entries()){
      linea(g,[[xx,y-20],[xx,200]],'#665444',10);
      elipse(g,xx+2,203,37,37,'#514b40');
      elipse(g,xx,198,35,35,'#b9976b','#6d553d',2.3);
      elipse(g,xx,198,29,29,'#efddb3','#7e684f',1.2);
      for(let j=0;j<11;j++){
        const aa=Math.PI+j*Math.PI/10;
        linea(g,[[xx+20*Math.cos(aa),198+20*Math.sin(aa)],[xx+25*Math.cos(aa),198+25*Math.sin(aa)]],'#84694f',1.1);
      }
      const a=3.4+giro*(i?1.3:.54);
      linea(g,[[xx,198],[xx+22*Math.cos(a),198+22*Math.sin(a)]],'#a04f39',2.25);
      tornillo(g,xx,198,3.7);
    }
    texto(g,id==='medicion'?'Salida del pozo':'Menos consumo',291,259,17,marfil,{font:'Archivo'});
    texto(g,id==='medicion'?'Llegada a las casas':'Otra fuente de abasto',675,259,17,marfil,{font:'Archivo'});
  }
  const titulos={fuga:'RECUPERAR AGUA DE LA RED',valvula:'EL AHORRO CUENTA SI BAJA EL BOMBEO',
    medicion:'MEDIR EN EL POZO Y EN LA RED',bombeo:'COMPROBAR CUÁNTO BAJÓ LA EXTRACCIÓN',
    opciones:'DOS VÍAS PARA REDUCIR LA EXTRACCIÓN'};
  placa(g,titulos[id],47,60,{clara:true});
  ficha(g,'Red de abasto · corte esquemático',881,421);
}

export function animarAgua(g,f,dur,apoyos,id) {
  if(escenasBalance.has(id))balance(g,f,dur,apoyos,id);
  else if(id==='cuadrilla'||id==='revision')cuadrilla(g,f,dur,apoyos,id);
  else red(g,f,dur,apoyos,id);
}
