import {azar, caja, degradado, elipse, flecha, forma, linea, mix, paso, texto} from '../../../motor/tinta.mjs';
import {fibras, imprimir, mano, mascara, mesa, placa, recorte, regla} from '../g2/acabado.mjs';
import {catedral} from '../g2/plaza.mjs';
import {cota, ficha, instrumento, marfil, materialPiedra, referencia, testigo, tierra, verde} from './materiales.mjs';

export const escenasCatedral=new Set(['entrada','excavacion','asiento','arco','corrige','estructura','nivel','marca','respuesta','referencias']);

function campoPiedra(g) {
  imprimir(g,'acto4/catedral/cielo',c=>{
    caja(c,0,0,960,540,0,degradado(c,389,14,658,473,'#486a6d','#9caaa0','#d4b184','#a68462'));
    fibras(c,{cantidad:4230,semilla:804,tinte:'#e6dca855'});
    forma(c,'M0 288 Q116 259 269 296 Q472 284 611 280 Q790 243 960 280 L960 398 L0 398Z','#a9987b','#746853',1.4);
    for(let i=0;i<15;i++){
      const x=i*71-31,y=293+18*Math.sin(i*2.3);
      caja(c,x,y-40,61,78,1,i%3?'#ad9278':'#998c78','#7f705d',.85);
      for(let k=0;k<3;k++)caja(c,x+9+k*17,y-21,7,12,1,'#7b7966');
    }
  });
}

function fundacion(g,f,dur,[k,s,t],id) {
  campoPiedra(g);
  const crece=id==='asiento'?paso(k-11,t+15,f):id==='entrada'||id==='excavacion'?0:1;
  const borde=338;
  const calle=`M0 ${borde} L265 ${borde} Q412 ${borde+3+13*crece} 557 ${borde+10*crece} L960 ${borde} L960 540 L0 540Z`;
  tierra(g,calle);
  tierra(g,'M0 443 Q260 425 512 443 T960 430 L960 540 L0 540Z',true);
  g.save();g.transform(1,-.012*crece,0,1,0,5.6*crece);
  imprimir(g,'acto4/catedral/modelo',c=>{
    c.save();c.translate(467,borde);c.scale(.89,.89);catedral(c,0,0);c.restore();
  });
  forma(g,'M336 337 L702 333 L708 355 L329 360Z','#ac906e','#614d3d',2.2);
  linea(g,[[330,344],[702,339]],'#f0cf9f',1.65);
  for(let i=0;i<21;i++){
    const x=339+i*17;
    linea(g,[[x,341],[x+1,356]],'#6f5848',.9);
  }
  g.restore();
  if(id==='excavacion'||id==='asiento'){
    for(const [i,x] of [365,471,579].entries()){
      const y=375+i*8;
      const d=`M${x} ${y} l0 78 q0 15 14 15 h104`;
      forma(g,d,null,'#5d483c',15);
      forma(g,d,null,'#9b8c74',9);
      forma(g,d,null,'#ccb88b',1.4);
      const marca=[k,s,t][i], avance=paso(marca-13,marca+14,f);
      const p=x+14+73*avance, yy=y+93;
      elipse(g,x+88,yy,17,7,'#644d40','#c28a69',1.1);
      linea(g,[[x+14,yy],[p,yy]],'#c8ac80',3.8);
      elipse(g,p,yy,4.2,3.5,'#d7b681','#725641',1);
      if(f>marca&&f<marca+22){
        const r=azar(629+i), q=(f-marca)/22;
        for(let j=0;j<19;j++){
          const px=p+(r()-.5)*42*q,py=yy+(r()*23+16*q)*q;
          elipse(g,px,py,.6+r()*2,.55+r()*1.55,j%3?'#e0b57a':'#6c4c3c');
        }
      }
      if(id==='asiento')flecha(g,x,361,x,375+6*avance,marfil,1.45,5);
    }
  } else if(id==='nivel'||id==='respuesta'){
    referencia(g,158,800,305);
    instrumento(g,209,222,f,k,t);
    for(const [i,x] of [355,473,579,668].entries()){
      const y=335+(id==='respuesta'?15*[1,.57,.27,.12][i]*paso(k-7,t+16,f):0);
      testigo(g,x,y,f,s+4*i);
      cota(g,x,305,y-8,i===0?'#edc78c':verde);
    }
  }
  const titulos={entrada:'CATEDRAL METROPOLITANA',excavacion:'RETIRO CONTROLADO DE SUELO',
    asiento:'DESCENSOS CONTROLADOS',nivel:'UNA REFERENCIA PARA MEDIR',respuesta:'ASÍ RESPONDE EL EDIFICIO'};
  placa(g,titulos[id],46,61,{clara:true});
  ficha(g,'Recreación esquemática · Ovando-Shelley y Santoyo',908,441);
}

function arco(g,f,dur,[k,s,t],id) {
  mesa(g);
  const u=id==='arco'?0:id==='corrige'?paso(k-14,t+18,f):1;
  const izq=385+38*u, der=431;
  const p=`M248 440 L248 ${izq-103} C248 89 705 91 705 ${der-110} L705 447 L655 447 L655 ${der-110} C655 132 303 131 303 ${izq-103} L303 440Z`;
  materialPiedra(g,p);
  for(let i=0;i<=16;i++){
    const a=Math.PI+i*Math.PI/16,x=477+222*Math.cos(a),y=307+173*Math.sin(a)+15*u*(1-i/16);
    linea(g,[[x,y],[477+176*Math.cos(a),307+128*Math.sin(a)+15*u*(1-i/16)]],'#705845',1.15);
  }
  const apo=(x,y)=>recorte(g,`M${x} ${y} l114 0 l10 15 l-136 0 Z`,'#c3a37e','#775b45',1.8,2,4);
  apo(217,izq);apo(620,der);
  const suelo=`M188 ${izq+17} L350 ${izq+17} Q480 458 607 ${der+17} L776 ${der+17} L776 487 L188 487Z`;
  tierra(g,suelo,true);
  referencia(g,154,796,der,'#e9bf87');
  referencia(g,159,357,385,'#e9bf87a0');
  cota(g,199,385,izq,verde);
  if(id==='corrige')flecha(g,169,342,169,izq-6,marfil,2.5,8);
  if(id==='estructura')for(const [i,x] of [328,477,626].entries()){
    const y=[253,133,253][i];
    testigo(g,x,y,f,k+i*14);
    g.save();g.globalAlpha=.38+.17*Math.sin((f-i*12)*.09);
    elipse(g,x,y,13,13,null,marfil,1.5);g.restore();
  }
  placa(g,id==='arco'?'APOYOS A DISTINTA ALTURA':id==='corrige'?'BAJA EL LADO ALTO':'SE VIGILA EL RESTO DEL EDIFICIO',46,61,{clara:true});
  ficha(g,'Corte de un arco · esquema',904,448);
}

function registro(g,f,dur,[k,s,t],id) {
  mesa(g);
  imprimir(g,'acto4/catedral/hoja',c=>{
    const d='M116 112 L842 100 L861 435 L113 449Z';
    recorte(c,d,degradado(c,146,103,839,437,'#e7cf9e','#ccac7d','#9e7d5c'),'#785b42',2.2,5,7);
    mascara(c,d,()=>fibras(c,{x:112,y:106,w:744,h:344,cantidad:3900,semilla:848}));
    for(let i=0;i<12;i++)linea(c,[[139,143+i*24],[832,136+i*24]],'#7b604846',.9);
  });
  const colocada=paso(k-25,k,f);
  regla(g,196-(1-colocada)*139,210-(1-colocada)*56,-.015,1.24);
  referencia(g,183,766,258,'#6d5942');
  const alto=[59,36,23,16];
  for(let i=0;i<(id==='marca'?1:4);i++){
    const x=245+139*i, q=paso(s+i*7-19,t+i*5,f), y=259+alto[i]*q;
    cota(g,x,259,y,'#7d4e3c');
    testigo(g,x,y,f,s+i*8);
    if(q>.7)texto(g,String.fromCharCode(65+i),x,354,17,'#4c3f32',{font:'IBM Plex Mono'});
  }
  const a=paso(s-16,s+20,f), b=paso(t,t+23,f);
  const x=id==='marca'?245:mix(245,664,a), y=id==='marca'?mix(250,318,a):354;
  if(b<1){
    const xx=x+78*b, yy=y-53*b;
    recorte(g,`M${xx} ${yy} l51 -33 l5 8 l-48 30Z`,'#ab7b53','#694f38',1.3,1,2);
    mano(g,xx+52,yy-37,-.19,.76);
  }
  placa(g,id==='marca'?'PUNTO DE INTERVENCIÓN':'COMPARACIÓN ENTRE TESTIGOS',46,61,{clara:true});
  ficha(g,'Registro de nivel · esquema',825,413,'#513e2f');
}

export function animarCatedral(g,f,dur,apoyos,id) {
  if(['arco','corrige','estructura'].includes(id))arco(g,f,dur,apoyos,id);
  else if(id==='marca'||id==='referencias')registro(g,f,dur,apoyos,id);
  else fundacion(g,f,dur,apoyos,id);
}
