import {azar, caja, degradado, elipse, forma, linea, mix, paso, texto} from '../../../motor/tinta.mjs';
import {CAL, fibras, imprimir, mano, mascara, mesa, placa, recorte, tiempo} from './acabado.mjs';

export const contornoTexcoco = 'M414 168 Q435 142 475 152 Q503 145 540 164 Q563 181 592 184 Q620 207 611 235 Q617 264 586 291 Q577 326 541 332 Q495 339 469 312 Q443 302 432 269 Q410 252 420 222 Q405 195 414 168Z';
const lagos = [
  ['Zumpango', 'M382 122 Q359 103 388 91 Q409 88 422 101 Q428 119 406 131 Q391 133 382 122Z', 358, 94],
  ['Xaltocan', 'M427 143 Q410 128 431 114 Q451 108 468 124 Q477 141 453 156 Q438 160 427 143Z', 461, 112],
  ['Texcoco', contornoTexcoco, 560, 218],
  ['Xochimilco', 'M395 329 Q407 308 434 306 Q462 308 480 325 Q488 341 477 352 Q457 367 435 352 Q412 358 395 341Z', 401, 368],
  ['Chalco', 'M484 336 Q509 312 537 329 Q563 333 568 350 Q571 369 544 376 Q521 382 503 366 Q481 362 484 336Z', 554, 392],
];

function nombre(g,label,x,y, s=17, align='left') {
  texto(g,label,x,y,s,'#2e4135',{font:'Archivo',align});
}

function tierra(g) {
  imprimir(g,'atlas/hoja', c => {
    const hoja='M84 45 L305 36 L598 39 L719 32 L882 40 L890 442 L868 476 L632 470 L368 482 L85 472 L69 441Z';
    recorte(c,hoja,degradado(c,78,76,894,469,'#eed6a2','#e2c898','#c9ac80'),'#7c6247',2.5,11,12);
    c.save(); c.translate(1,5);
    forma(c,hoja,null,'#a78864',2.4);
    c.restore();
    mascara(c,hoja,()=>{
      const r=azar(1955);
      for(let i=0;i<365;i++) {
        const a=i * .683, ra=.73+r()*.32, x=480+Math.cos(a)*372*ra, y=255+Math.sin(a)*216*ra;
        if (x < 100 || x > 862 || y < 67 || y > 454) continue;
        const w=4+r()*22,h=4+r()*21;
        const d=`M${x-w} ${y} l${w*.83} ${-h} l${w*.51} ${h*.28} l${w*.66} ${h*.72}z`;
        forma(c,d,i%4?'#85957675':'#6d846d96','#647b6550',.62);
        forma(c,`M${x-w} ${y} L${x-w*.17} ${y-h} L${x+w*.11} ${y}Z`,'#ece0aa65');
      }
      for(let i=0;i<77;i++) {
        const x=124+r()*699, y=82+r()*354;
        forma(c,`M${x} ${y} q10 -6 20 -2 q11 4 18 -4`,null,'#7d856661',.64);
      }
      for (let i=0;i<12;i++) {
        const x=147+i*59;
        linea(c,[[x,68],[x,445]],'#9d80552e',.9);
      }
      for (let i=0;i<8;i++) {
        const y=80+i*49;
        linea(c,[[98,y],[860,y]],'#9d80552b',.9);
      }
      fibras(c,{x:70,y:31,w:825,h:451,cantidad:4300,semilla:341});
      for(const x of [316,649]) {
        linea(c,[[x,40],[x+2,472]],'#9c805e59',1.1);
        linea(c,[[x+2,40],[x+4,472]],'#fff4c76c',1.0);
      }
    });
    forma(c,'M867 476 L868 453 L890 442Z','#ab865e','#745c45',1);
  });
}

function orillas(g,id) {
  for(const [i, [nombreLago,d,x,y]] of lagos.entries()) {
    const activo=(id==='norte'&&i<2)||(id==='sur'&&i>2)||(['este','mezcla','dique','ruta','acueducto'].includes(id)&&i===2);
    const color = i===2?['#7fa8a2','#588783','#467378']:['#a7be9d','#7da68e','#4f8a84'];
    recorte(g,d,degradado(g,380,120,585,351,...color),activo?'#f5e3b2':'#456961',activo?2.85:1.65,2,4);
    mascara(g,d,()=>imprimir(g,'atlas/reflejos',c=>{
      const r=azar(842);
      for(let j=0;j<320;j++) {
        const xx=345+r()*294,yy=87+r()*318,l=2+r()*16;
        forma(c,`M${xx} ${yy} q${l*.45} -1.3 ${l} -.5`,null,j%3?'#d5dfae7a':'#1e5a5f5a',.81);
      }
    }));
    nombre(g,nombreLago,x,y,14,i===0?'center':'left');
  }
}

const isla = [441,258];

function calzada(g,desde,hasta,u=1) {
  const destino=[mix(desde[0],hasta[0],u),mix(desde[1],hasta[1],u)];
  linea(g,[desde,destino],'#655445',5.5);
  linea(g,[desde,destino],'#d3ae77',3.0);
}

function ciudad(g,f,dur,id) {
  const [x,y]=isla;
  const d='M423 237 L442 229 L455 237 L468 249 L467 266 L457 278 L426 274 L416 259Z';
  if(id==='calzadas'||['dique','ruta','acueducto','sitio','corteagua'].includes(id)) {
    const u = id === 'calzadas' ? tiempo(f,dur,.11,.78) : 1;
    for(const [xx,yy] of [[400,241],[427,197],[448,315]]) calzada(g,isla,[xx,yy],u);
  }
  recorte(g,d,'#ddbf89','#735740',1.65,2,3);
  mascara(g,d,()=>{
    for(let i=0;i<4;i++) {
      linea(g,[[418+i*14,229],[420+i*14,279]],'#a47750',.75);
      linea(g,[[413,237+i*12],[471,235+i*12]],'#a47750',.75);
    }
    caja(g,434,246,17,11,.5,'#9b6348','#755642',1);
    forma(g,'M431 246 L442 236 L454 246Z','#ca975f','#765542',1);
  });
  linea(g,[[444,258],[375,274],[259,274]],'#5b5946',1.17);
  nombre(g,'México-Tenochtitlan',254,266,17);
  if(id==='isla') {
    elipse(g,x,y,4,4,'#aa5942','#fbe7b2',1.6);
    nombre(g,'Plaza actual',254,295,14);
  }
}

function rutas(g,f,dur,id) {
  if(!['dique','ruta','acueducto','sitio','corteagua','mezcla'].includes(id)) return;
  if(id==='mezcla') return;
  const u=id==='dique'?tiempo(f,dur,.14,.72):1;
  const y=183+130*u;
  forma(g,`M493 183 Q${493+14*u} ${(183+y)*.5} ${499+u*8} ${y}`,null,'#704e3c',5.8);
  forma(g,`M492 181 Q${492+14*u} ${(179+y)*.5} ${498+u*8} ${y-2}`,null,'#e4b67e',2.15);
  if(u>.53) nombre(g,'Albarradón',512,301,15);
  if(id==='dique') {
    if(u>.7) {
      nombre(g,'Menor salinidad',285,209,14);
      linea(g,[[384,212],[469,243]],'#405f52',1.3);
      nombre(g,'Agua salobre',552,267,14);
    }
    return;
  }
  const seco=id==='sitio'||id==='corteagua';
  const largo=id==='ruta'?tiempo(f,dur,.12,.90):1;
  const u2 = seco ? 1-paso(dur*.29,dur*.77,f)*.42 : largo;
  const x=mix(348,442,u2), yy=mix(287,258,u2);
  linea(g,[[348,287],[442,258]],'#a27c58',5.25);
  linea(g,[[348,287],[x,yy]],'#3c7375',2.8);
  elipse(g,348,287,6,5,'#4b8580','#f8edbf',1.5);
  nombre(g,'Chapultepec',306,316,15);
  if(seco&&u2<.85) {
    forma(g,`M${x-7} ${yy-8} l14 14 m0 -14 l-14 14`,null,'#9d4336',3.1);
    placa(g,'ABASTO INTERRUMPIDO',861,346,{clara:true,derecha:true});
  }
}

function interrupcion(g,f,dur,[contacto=dur*.47]) {
  mesa(g);
  const alto=paso(contacto-23,contacto,f);
  recorte(g,'M85 171 L865 153 L891 366 L66 381Z','#a18b66','#584c3d',2.8,5,9);
  recorte(g,'M104 201 L841 183 L863 321 L89 337Z','#6f674f','#453f31',2,3,5);
  const agua='M105 216 L832 204 L846 308 L94 324Z';
  forma(g,agua,'#3a7474','#254b4a',1.5);
  mascara(g,agua,()=>{
    const r=azar(52);
    for(let i=0;i<45;i++) {
      const d=8+r()*45;
      const x=(r()*864+ f*(alto>.91?.2:2.2))%864;
      const y=210+r()*121;
      linea(g,[[x,y],[Math.min(x+d,alto>.91&&x<482?482:890),y-1]],'#b8dab170',.6);
    }
  });
  const y=mix(98,312,alto);
  recorte(g,`M463 ${y-159} L514 ${y-162} L515 ${y+4} L460 ${y+6}Z`,
    degradado(g,463,y-148,515,y+6,'#c6a887','#9e8065','#655341'),'#4d4337',2.5);
  for(let yi=y-145;yi<y-12;yi+=17) linea(g,[[466,yi],[510,yi-2]],'#78654f',1.2);
  const salida=paso(contacto+7,Math.min(dur,contacto+31),f);
  mano(g,492+salida*89,y-158-salida*110,-.13,1.01);
  placa(g,'SUMINISTRO INTERRUMPIDO',45,62,{clara:true});
  texto(g,'Representación esquemática del corte del abasto · INAH',50,510,15,CAL,{font:'Archivo',align:'left'});
}

export function dibujarAtlas(g,f,dur,[contacto=dur*.35],id) {
  if(id==='corteagua') return interrupcion(g,f,dur,[contacto]);
  mesa(g);
  const u=tiempo(f,dur);
  const mesaEntra=id==='mesa'||id==='nortesalida';
  g.save();
  if (mesaEntra) {
    const llegada = paso(Math.max(0,contacto-23), Math.min(dur-1,contacto+28), f);
    g.translate(-282*(1-llegada),41*(1-llegada));
    g.translate(480,270); g.rotate(-.066*(1-llegada)); g.translate(-480,-270);
  } else {
    const acercar=['isla','calzadas','dique','ruta','acueducto','sitio','corteagua','mezcla'].includes(id);
    const z=acercar?1.11+.036*u:1.015+.028*u;
    g.translate(acercar?508:480,270);
    g.scale(z,z);
    g.translate(-480,-245);
  }
  tierra(g);
  orillas(g,id);
  const islaVisible=['isla','calzadas','dique','ruta','acueducto','sitio','corteagua'].includes(id);
  if(islaVisible) ciudad(g,f,dur,id);
  rutas(g,f,dur,id);
  if(['valle','norte','sur','este','mesa'].includes(id)) {
    elipse(g,441,258,3.8,3.8,'#a14e3d','#f6e6bb',1);
    linea(g,[[439,256],[385,241],[257,241]],'#555948',1.4);
    nombre(g,'Plaza actual',254,232,16);
  }
  if(id==='nortesalida') {
    const p=paso(contacto,Math.min(dur,contacto+54),f);
    forma(g,`M406 110 Q401 ${110-41*p} ${452+60*p} ${110-62*p}`,null,'#81513e',3.1);
    if(p>.7) nombre(g,'Hacia el norte',536,67,18);
  }
  g.restore();
  if(mesaEntra) {
    const retirada=paso(contacto+12,Math.min(dur,contacto+38),f);
    mano(g,mix(660,1009,retirada),397+retirada*18,-.11,1.0);
  }
  placa(g,id==='sitio'?'SITIO DE TENOCHTITLAN · 1521':'VALLE DE MÉXICO',47,53);
  if(id==='mezcla') placa(g,'AGUA SALOBRE',725,392,{clara:true,derecha:true});
  forma(g,'M830 95 L830 57 L822 72 L830 67 L838 72Z','#2b4a42','#e6cca0',.9);
  nombre(g,'N',830,54,14,'center');
  linea(g,[[743,454],[847,454]],'#384e43',2.5);
  linea(g,[[743,448],[743,460]],'#384e43',1.4);
  linea(g,[[847,448],[847,460]],'#384e43',1.4);
  nombre(g,'≈ 20 km',795,473,14,'center');
  texto(g,'Esquema histórico · Ruiz-Angulo y López-Espinoza / Ovando-Shelley et al.',54,516,14, CAL,{font:'Archivo',align:'left'});
}
