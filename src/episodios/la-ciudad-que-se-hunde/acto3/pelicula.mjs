import {azar, caja, degradado, elipse, flecha, forma, linea, mix, paso, texto, tornillo} from '../../../motor/tinta.mjs';
import {fibras, imprimir, luzOptica, mano, mascara, mesa, personaje, placa, recorte, regla, tiempo} from '../g2/acabado.mjs';
import {dibujarSubsuelo} from '../g2/subsuelo.mjs';
import {cartografia} from './radar.mjs';

const W=960,H=540;
const agua='#a9ded0', luz='#f6e4b5';
const macro=new Set(['carga','presion','fluye','contacto','compacta','juntos','rebote','perdida']);
const comparacion=new Set(['parejos','delgada','gruesa','proporcion','regla','diferencia','capas']);
const calle=new Set(['obra','pavimento','grieta','tuberia']);

function estrias(g,d,modo) {
  const mojado=modo==='agua';
  mascara(g,d,()=>imprimir(g,'acto3/estrias/'+modo,c=>{
    const r=azar(mojado?947:838);
    for(let i=0;i<1400;i++) {
      const x=r()*960,y=80+r()*445,w=1+r()*10,h=.4+r()*2.7;
      const color=mojado?(i%2?'#b2debd55':'#23606778'):(i%3?'#f3c89156':'#62403160');
      if(mojado) linea(c,[[x,y],[x+w,y-.25]],color,h*.6);
      else elipse(c,x,y,w,h,color);
    }
    for(let i=0;i<19;i++){
      const y=117+i*23;
      forma(c,`M0 ${y} Q208 ${y+22} 399 ${y+5} T960 ${y+7}`,null,mojado?'#aed0ab39':'#f6cf953b',1.15);
    }
  }));
}

function bloque(g,x,y,w,s) {
  g.save();g.translate(x,y);g.scale(s,s);
  const frente=`M0 -41 L${w} -41 L${w-2} 0 L0 0Z`;
  recorte(g,`M0 -41 L25 -56 L${w+25} -56 L${w} -41Z`,'#d0b68e','#69543e',1.7,2,2);
  forma(g,`M${w} -41 L${w+25} -56 L${w+22} -15 L${w-2} 0Z`,'#8d775c','#5b4e3b',1.7);
  forma(g,frente,degradado(g,0,-43,w,3,'#bca780','#a08b6b','#76654e'),'#624d3a',1.85);
  mascara(g,frente,()=>{
    const r=azar(406);
    for(let i=0;i<155;i++){
      const xx=r()*w,yy=-41+r()*41;
      elipse(g,xx,yy,.35+r()*2.4,.3+r()*.7,i%2?'#f4d6a4a0':'#705540a0');
    }
  });
  linea(g,[[5,-38],[w-5,-38]],'#f5dbb19b',1.25);
  g.restore();
}

function relojes(g,f,dur,k,id) {
  mesa(g);
  const u=tiempo(f,dur,.02,.94), baja=id==='caida', retarda=id==='retardo';
  const y=367;
  imprimir(g,'acto3/manometros',c=>{
    recorte(c,'M89 112 L866 97 L885 425 L94 431Z',
      degradado(c,128,110,866,451,'#caa87b','#a28360','#775a44'),'#6d5039',2.3,5,8);
    fibras(c,{x:102,y:120,w:748,h:294,cantidad:3600,semilla:947});
    for(const x of [282,671]){
      linea(c,[[x,278],[x,y]],'#3a3e37',23);
      linea(c,[[x,278],[x,y]],'#a98e6c',17);
      linea(c,[[x-4,278],[x-4,y]],'#ebca985e',3);
      caja(c,x-29,y-10,58,20,3,'#848875','#504d3b',2);
      tornillo(c,x-19,y,3.6);tornillo(c,x+19,y,3.6);
    }
    linea(c,[[282,y],[671,y]],'#334d4b',15);
    linea(c,[[282,y],[671,y]],'#75a499',9);
    for(const x of [113,845])for(const yy of [135,408])tornillo(c,x,yy,5.4);
  });
  for(let i=0;i<2;i++){
    const x=i?671:282, yy=217;
    const v=i?(baja?mix(.84,.68,u):retarda?mix(.66,.48,u):mix(.68,.66,u)):
      (baja?mix(.84,.29,u):id==='estabiliza'?mix(.29,.25,paso(0,k,f)):.25);
    elipse(g,x+4,yy+7,96,95,'#3a322c66');
    elipse(g,x,yy,96,95,'#a67d55','#534635',3.2);
    elipse(g,x,yy,83,83,degradado(g,x-70,yy-61,x+70,yy+63,'#f6e7bb','#d1b58a'),'#6b513a',2.2);
    for(let j=0;j<=24;j++){
      const a=(135+j*11.25)*Math.PI/180,r=j%4?67:61;
      linea(g,[[x+r*Math.cos(a),yy+r*Math.sin(a)],[x+73*Math.cos(a),yy+73*Math.sin(a)]],'#775e44',j%4?1:2);
    }
    const a=(135+270*v)*Math.PI/180;
    flecha(g,x-11*Math.cos(a),yy-11*Math.sin(a),x+61*Math.cos(a),yy+61*Math.sin(a),'#964635',3.6,8);
    tornillo(g,x,yy,6);
    texto(g,i?'ARCILLA':'ACUÍFERO',x,yy+45,15,'#544532',{font:'Archivo'});
    texto(g,'PRESIÓN',x,104,14,luz,{font:'Archivo'});
  }
  for(let i=0;i<12;i++){
    const x=294+(i*35+f*(retarda?.32:.79))%358;
    linea(g,[[x,y],[x+9,y-1]],agua,1.3);
  }
  placa(g,baja?'PRIMERO BAJA EN EL ACUÍFERO':retarda?'LA ARCILLA AÚN SE AJUSTA':'LA PRESIÓN DEL ACUÍFERO SE ESTABILIZA',46,61,{clara:true});
}

function poros(g,f,dur,k,id) {
  mesa(g);
  const estados={
    carga:[0,.07,'CARGA SOBRE LA ARCILLA'],
    presion:[.07,.07,'EL AGUA TAMBIÉN SOPORTA CARGA'],
    fluye:[.07,.13,'EL AGUA MIGRA DESPACIO'],
    contacto:[.13,.47,'MÁS CARGA ENTRE PARTÍCULAS'],
    compacta:[.47,.79,'LA ARCILLA PIERDE ESPESOR'],
    juntos:[.81,1,'MENOS ESPACIO ENTRE PARTÍCULAS'],
    rebote:[1,.88,'RECUPERACIÓN PARCIAL'],
    perdida:[.88,.88,'QUEDA UN DESCENSO PERMANENTE'],
  };
  const [a,b,rotulo]=estados[id], u=paso(Math.max(0,k-dur*.18),dur*.87,f), comp=mix(a,b,u);
  const top=137+comp*67;
  imprimir(g,'acto3/placa-laboratorio',c=>{
    recorte(c,'M111 114 L842 108 L871 436 L96 445Z',
      degradado(c,146,117,831,440,'#ba9b71','#967453','#554638'),'#5e4b38',2.4,5,8);
    fibras(c,{x:110,y:124,w:742,h:308,cantidad:2850,semilla:888});
    for(const [x,y] of [[124,140],[830,137],[116,420],[847,419]])tornillo(c,x,y,7);
    for(let j=0;j<6;j++)caja(c,188+j*99,421,66,6,2,'#564d3d','#b9996a',.9);
  });
  const ventana=`M147 ${top} L803 ${top} L803 411 L147 411Z`;
  forma(g,ventana,degradado(g,180,top,770,412,'#81b0a6','#467f80','#215264'),'#4e635a',2.2);
  estrias(g,ventana,'agua');
  mascara(g,ventana,()=>{
    for(let i=0;i<27;i++){
      const x=156+(i*51+f*(.13+(i%4)*.13))%637;
      const y=top+17+(i*73)%(392-top);
      forma(g,`M${x-8} ${y} q8 -4 19 -1`,null,i%3?'#aeead2b0':'#eff2b78d',i%3?1.3:2);
    }
    const r=azar(847);
    for(let row=0;row<6;row++)for(let j=0;j<12;j++){
      const ancho=18+r()*11,alto=12+r()*6;
      const x=167+j*57+row%2*22+r()*14+(row%2?1:-1)*comp*(j%3)*3;
      const y=mix(155,213,comp)+row*mix(45,34,comp)+r()*15;
      recorte(g,`M${x-ancho} ${y} q5 ${-alto} ${ancho+3} ${-alto} q${ancho*.48} -2 ${ancho-3} ${alto} q-5 ${alto} ${-ancho} ${alto+1} q${-ancho*.63} 0 ${-ancho} ${-alto-1}Z`,
        row%2?'#b98367':'#cd9a75','#684b40',1.4,2,2);
      forma(g,`M${x-ancho*.67} ${y-2} q${ancho*.6} -9 ${ancho*1.2} -7`,null,'#efbd8ca8',1.1);
      if(id==='contacto'&&row%2&&j%2&&u>.14)elipse(g,x+11,y-16,3.4,1.6,'#f3c978b7');
    }
  });
  caja(g,141,top-14,670,14,1,'#b4a78c','#645743',1.8);
  linea(g,[[154,top-10],[791,top-10]],'#e7d2a5',1.4);
  if(id==='carga'||id==='presion'||id==='contacto'){
    for(const x of [234,441,638]){
      const y=top-34+(id==='presion'?2*Math.sin(f*.1):0);
      flecha(g,x,y-36,x,y+13,id==='presion'?agua:luz,2.4,9);
    }
    if(id==='presion')for(const x of [278,490,686])flecha(g,x,top+81,x,top+37,agua,2,8);
  }
  if(id==='compacta'||id==='perdida'||id==='rebote'){
    g.save();g.setLineDash([6,5]);
    linea(g,[[149,137],[865,137]],'#f8d2a39e',1.45);g.restore();
    linea(g,[[832,137],[832,top]],luz,1.8);
    for(const y of [137,top])linea(g,[[821,y],[842,y]],luz,1.8);
  }
  placa(g,rotulo,46,60,{clara:true});
}

function corteMuestra(g,x,y,w,h,caida) {
  const base=y+h;
  const d=`M${x} ${y+caida} L${x+w} ${y+caida} L${x+w+19} ${base} L${x-5} ${base}Z`;
  recorte(g,d,degradado(g,x,y,x+w,base,'#c69675','#ab775e','#7b5648'),'#634838',1.75,3,3);
  estrias(g,d,'arcilla');
  for(let i=1;i<7;i++){
    const yy=mix(y+caida,base,i/7);
    forma(g,`M${x+2} ${yy} Q${x+w*.44} ${yy+8} ${x+w+5} ${yy-2}`,null,'#f1c49964',1.3);
  }
  caja(g,x-9,base,w+39,23,2,'#538b83','#3c5750',2);
  for(let i=0;i<14;i++){
    const xx=x+4+i*w/14;
    linea(g,[[xx,base+8+i%3*4],[xx+12,base+7+i%3*4]],'#acd0b4a3',1.1);
  }
  bloque(g,x+20,y+caida,w-39,1);
}

function muestras(g,f,dur,k,id) {
  mesa(g);
  const u=tiempo(f,dur,.07,.91), enPar=comparacion.has(id);
  const mov={peso:[.71,.71],marca:[.71,1],desciende:[1,1.26],diferencia:[0,1],capas:[1,1]};
  const [a,b]=mov[id]??[0,0], avance=mix(a,b,u);
  const altura=id==='delgada'?72:id==='gruesa'?164:0;
  imprimir(g,'acto3/mesa-muestras',c=>{
    const d='M67 114 L875 105 L916 435 L55 452Z';
    recorte(c,d,degradado(c,104,105,845,447,'#e1c593','#cba774','#a07b55'),'#785b40',2.5,7,10);
    mascara(c,d,()=>fibras(c,{x:54,y:100,w:871,h:353,cantidad:5600,semilla:679}));
    for(let y=132;y<437;y+=24)linea(c,[[84,y],[880,y-12]],'#795d4145',.9);
    for(let x=86;x<886;x+=38)linea(c,[[x,118],[x+11,439]],'#795d412e',.85);
  });
  const y=252;
  if(enPar){
    for(const [x,h] of [[177,72],[541,164]]){
      corteMuestra(g,x,y,220,h,avance*h*.23);
      if(id==='delgada'||id==='gruesa'){
        const c=h===altura?'#443428':'#674f39';
        linea(g,[[x-17,y],[x-17,y+h]],c,h===altura?2.6:1);
        for(const yy of [y,y+h])linea(g,[[x-24,yy],[x-10,yy]],c,1.6);
      }
      if(id==='proporcion'){
        const q=paso(.14,.78,u), fin=y+h*.23*q;
        g.save();g.setLineDash([5,5]);
        linea(g,[[x,y],[x+220,y]],'#4f3934',1.3);g.restore();
        flecha(g,x+251,y-10,x+251,fin+9,'#8c4b38',1.8,7);
      }
    }
    if(id==='regla'||id==='diferencia'||id==='capas'){
      const entrada=id==='regla'?paso(k-27,k,f):1;
      const referencia=y-56, recorrido=(1-entrada);
      g.save();g.translate(144-174*recorrido,referencia-28-57*recorrido);
      g.scale(1.92,.79);regla(g,0,0,0,.84);g.restore();
      if(id==='regla')mano(g,753-174*recorrido,referencia-23-57*recorrido,-.09,.79);
      if(id!=='regla'){
        g.save();g.setLineDash([6,4]);
        linea(g,[[147,referencia],[827,referencia]],'#68493a',1.5);g.restore();
        for(const [xx,h] of [[426,72],[805,164]]){
          const fin=referencia+avance*h*.23;
          linea(g,[[xx,referencia],[xx,fin]],'#8b4433',2.3);
          linea(g,[[xx-8,fin],[xx+8,fin]],'#8b4433',1.7);
        }
      }
    }
  } else {
    corteMuestra(g,276,y-20,371,146,39*avance);
    const entra=id==='peso'?paso(k-26,k,f):1, x=739-(1-entra)*38;
    g.save();g.translate(x,391+(1-entra)*-103);g.rotate(-Math.PI/2);regla(g,0,0,0,.75);g.restore();
    if(id==='peso')mano(g,x-9,134+(1-entra)*-59,.14,.78);
    if(id!=='peso'){
      for(const [i,yy] of [y-20,y-20+39*avance].entries())linea(g,[[664,yy],[747,yy]],i?'#ad5339':'#695039',i?2.7:1.2);
    }
  }
  const rotulos={
    peso:'EL BLOQUE PESA LO MISMO',marca:'BAJA EL BORDE DEL BLOQUE',desciende:'EL DESCENSO CONTINÚA',
    parejos:'LOS DOS BLOQUES EMPIEZAN A LA MISMA ALTURA',delgada:'CAPA DELGADA',gruesa:'CAPA GRUESA',
    proporcion:'MISMA PROPORCIÓN DE COMPRESIÓN',regla:'ALTURA INICIAL',diferencia:'LA CAPA GRUESA BAJA MÁS',
    capas:'ESPESOR · PRESIÓN · PROPIEDADES DE LA ARCILLA',
  };
  placa(g,rotulos[id],46,62,{clara:true});
  texto(g,'Maqueta esquemática',883,432,14,'#4a3a2a',{font:'Archivo',align:'right'});
}

export function calleCortada(g,f,dur,k,segundo,id) {
  mesa(g);
  const muestraTubo=id==='tuberia', obra=id==='obra';
  const u=id==='pavimento'?0:id==='grieta'?paso(k-13,segundo+22,f):1;
  const cede=61*u, base=obra?251:208, izquierda=base+9, derecha=base+cede;
  const perfil=`M0 ${izquierda} L405 ${izquierda} L474 ${base+19*u} L513 ${base+cede*.81} L561 ${derecha} L960 ${derecha}`;
  const piso=`${perfil} L960 483 Q707 469 607 483 T0 489Z`;
  imprimir(g,'acto3/calle/fachadas',c=>{
    caja(c,0,0,W,290,0,degradado(c,125,16,843,277,'#6a9288','#b3b191','#d1ae81'));
    fibras(c,{h:285,cantidad:4230,semilla:801});
    const r=azar(806);
    for(let i=0;i<9;i++){
      const x=i*118-45,y=142-r()*34,w=91+r()*38;
      const d=`M${x} 282 L${x} ${y} L${x+w} ${y-6} L${x+w} 282Z`;
      recorte(c,d,i%3===0?'#c99975':i%3===1?'#a88b75':'#9f9b80','#796b57',1.5,4,5);
      linea(c,[[x+2,y+4],[x+w-2,y-2]],'#ead3a1',2.2);
      for(let j=0;j<4;j++){
        const xx=x+10+j*(w-13)/4;
        caja(c,xx,y+21,10,23,1,'#58736a','#72624a',1);
        linea(c,[[xx-2,y+45],[xx+12,y+45]],'#edca98',1.4);
      }
    }
  });
  recorte(g,piso,degradado(g,132,219,818,509,'#ba946d','#9b7659','#685243'),'#5b483b',2.1,2,4);
  estrias(g,piso,'arcilla');
  for(let j=0;j<10;j++){
    const z=25+j*26;
    forma(g,`M0 ${base+z} Q355 ${base+z+8} 493 ${base+z+cede*.44} T960 ${base+z+cede*.73}`,null,j%3?'#e9bb8878':'#714e40a2',1.3);
  }
  forma(g,perfil,null,'#4c4743',21);
  forma(g,perfil,null,'#a59d83',13);
  forma(g,perfil,null,'#d8c29a',2);
  if(obra){
    const pasos=[.19,.33,.52].map(p=>Math.round(dur*p));
    const apoyo=pasos.reduce((a,b)=>Math.abs(f-b)<Math.abs(f-a)?b:a);
    const x=171+paso(0,segundo,f)*205,z=Math.sin((f-apoyo)*.25);
    personaje(g,{x,y:izquierda-9,escala:.9,t:f/30,mira:.37,pasoF:z*.72,alza:Math.max(0,-z)*6,version:'cesto'});
    const giro=paso(k-19,k,f)*.39;
    regla(g,x+21,izquierda-57+41*paso(k-20,k,f),giro,.52);
    for(const xx of [429,657]){
      recorte(g,`M${xx-14} ${derecha-7} l14 -40 l14 40Z`,'#cc8152','#6f4c36',1.2,2,3);
      linea(g,[[xx-7,derecha-24],[xx+7,derecha-24]],'#f3d596',4);
    }
  } else if(muestraTubo) {
    const estira=paso(k-16,segundo+22,f)*19;
    const d=`M0 335 L390 335 Q440 335 486 ${345+estira} Q535 ${376+estira} 574 381 L960 381`;
    forma(g,d,null,'#3b453e',37);forma(g,d,null,'#568b86',28);
    forma(g,d,null,'#b3c7a7',4);
    g.save();g.setLineDash([12,34]);g.lineDashOffset=-f*1.18;
    forma(g,d,null,'#daedc999',2.4);g.restore();
    for(const [x,y,giro] of [[417,338,.17],[493,350+estira,.48],[575,381,0]]){
      g.save();g.translate(x,y);g.rotate(giro);
      caja(g,-10,-23,20,46,3,'#9c8e71','#514c3f',2.3);
      for(const yy of [-17,17])tornillo(g,1,yy,3.4);
      g.restore();
    }
  } else {
    const xx=494;
    if(id==='pavimento'){
      const raya=paso(k-23,k+11,f);
      linea(g,[[xx,izquierda-26],[xx,izquierda-26-59*raya]],luz,1.8);
      if(raya<1)mano(g,xx+12,izquierda-30-59*raya,-.52,.61);
    } else if(u>.02) {
      forma(g,`M469 ${base+15*u} l12 ${16*u} l-8 ${20*u} l22 ${26*u} l-5 ${30*u}`,null,'#483930',2+3*u);
      const r=azar(419);
      const suelta=paso(k,segundo+16,f);
      for(let i=0;i<21;i++){
        const x=468+r()*52,y=base+r()*22+104*suelta*suelta;
        elipse(g,x,y,1+r()*3,1+r()*1.5,i%2?'#d0a578':'#836247');
      }
      flecha(g,758,151,758,derecha-20,luz,2.4,9);
      flecha(g,218,151,218,izquierda-20,luz,2.4,9);
    }
  }
  const rotulos={obra:'REPARAR UNA CALLE QUE YA BAJÓ',pavimento:'IMPORTA CUÁNTO BAJA CADA LADO',
    grieta:'HUNDIMIENTO DESIGUAL',tuberia:'LA TUBERÍA TAMBIÉN SE DEFORMA'};
  placa(g,rotulos[id],46,61,{clara:true});
  texto(g,'Corte esquemático',883,444,14,luz,{font:'Archivo',align:'right'});
}

export function pintar(canvas,frame,tiempos) {
  const e=tiempos.escenas.findLast(plano=>frame>=plano.desde);
  const g=canvas.getContext('2d'), f=frame-e.desde, dur=e.hasta-e.desde, [k,segundo]=e.contactos;
  g.save();g.scale(canvas.width/W,canvas.height/H);
  g.lineJoin='round';g.lineCap='round';
  if(e.id==='calle'){
    const zoom=1+tiempo(f,dur)*.09;
    g.save();g.translate(474,310);g.scale(zoom,zoom);g.translate(-474,-310);
    dibujarSubsuelo(g,dur-1,dur,e.contactos,'niveles');
    g.restore();
  }
  else if(e.id==='pozo')dibujarSubsuelo(g,f,dur,e.contactos,'llave');
  else if(macro.has(e.id))poros(g,f,dur,k,e.id);
  else if(['caida','estabiliza','retardo'].includes(e.id))relojes(g,f,dur,k,e.id);
  else if(comparacion.has(e.id)||['peso','marca','desciende'].includes(e.id))muestras(g,f,dur,k,e.id);
  else if(calle.has(e.id))calleCortada(g,f,dur,k,segundo,e.id);
  else cartografia(g,f,dur,k,e.id);
  luzOptica(g,248,122,'#ffd38b25',.18);
  g.restore();
}
