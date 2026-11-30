import {azar, caja, degradado, elipse, forma, linea, mix, paso} from '../../../motor/tinta.mjs';
import {fibras, imprimir, mano, mascara, personaje, placa, recorte, tiempo} from './acabado.mjs';

function edificios(g,x,y,w,h,tipo,semilla) {
  const r=azar(semilla);
  const p=(n,m)=>[x+n*w,y-m*h];
  const d=(pts)=>'M'+pts.map(([a,b])=>p(a,b).join(' ')).join(' L')+'Z';
  const claro=tipo==='colonia'?'#dab78c':'#c8b894';
  const lado=tipo==='colonia'?'#a38667':'#8d8167';
  const sombra=tipo==='colonia'?'#70513f':'#5d594a';
  forma(g,d([[0,0],[0,.88],[1,1],[1,0]]),claro,sombra,1.35);
  forma(g,d([[1,1],[1.28,.82],[1.28,.12],[1,0]]),lado,sombra,1.05);
  forma(g,d([[-.045,.88],[1,1],[1.35,.80],[.98,.80],[-.045,.82]]),
    tipo==='colonia'?'#905644':'#887054',sombra,1.36);
  const n=Math.max(1,Math.floor(w/18));
  for(let i=0;i<n;i++) {
    const a=.1+i*.74/n+ r()*.015;
    const [xx,yy]=p(a,.7+a*.055);
    if(tipo==='colonia') {
      forma(g,`M${xx} ${yy+h*.18} L${xx} ${yy} q${w*.045} ${-h*.10} ${w*.10} 0 l0 ${h*.18}z`,'#534a3e','#a38464',1.05);
    } else caja(g,xx,yy,w*.1,h*.18,1,'#5f5341','#ac936b',.9);
    linea(g,[[xx-1,yy+h*.21],[xx+w*.12,yy+h*.21]],'#e7c699',.68);
  }
  for(let j=1;j<5;j++) {
    linea(g,[p(.03,.14*j),p(.975,.14*j+.018)],'#70584056',.85);
    linea(g,[p(.03,.14*j-.035),p(.975,.14*j-.028)],'#e8c69773',.65);
  }
  forma(g,d([[.14,0],[.14,.34],[.27,.35],[.27,0]]),'#695241',sombra,.76);
}

function nubes(g,x,y,i) {
  forma(g,`M${x-116} ${y} q32 -11 59 -8 q29 -24 59 -10 q35 -10 64 9 l70 10 q-117 12 -252 -1z`,
    i%3?'#fbe6bc62':'#fff0cc87');
}

function fondo(g,modo) {
  imprimir(g,'canales/fondo/'+modo,c=>{
    const colonial=modo==='colonia';
    caja(c,0,0,960,540,0,degradado(c,453,6,478,539,'#527d80','#99b4a0','#f0cc96','#407a79'));
    const sol=c.createRadialGradient(254,119,20,254,119,165);
    sol.addColorStop(0,'#ffe8acbe');sol.addColorStop(1,'#ffe8ac00');c.fillStyle=sol;c.fillRect(52,3,450,300);
    elipse(c,254,119,39,38,'#f9dda0');
    const r=azar(145);
    for(let i=0;i<13;i++) nubes(c,r()*980,45+r()*140,i);
    const sierras=[
      ['M0 258 L0 190 L68 160 L120 188 L190 161 L252 202 L334 182 L387 214 L459 205 L511 164 L554 154 L592 166 L654 194 L732 175 L768 195 L855 128 L895 151 L960 175 L960 258Z','#80a092'],
      ['M0 259 L0 230 Q104 206 181 214 L232 187 L289 221 Q421 211 479 235 Q529 227 582 195 Q681 216 736 224 Q855 200 960 204 L960 259Z','#668c81'],
      ['M0 258 L0 248 Q177 220 251 230 Q376 245 518 224 Q588 212 700 229 Q838 236 960 222 L960 258Z','#708e75'],
    ];
    sierras.forEach(([d,color])=>forma(c,d,color,'#537f75aa',.9));
    forma(c,'M840 144 L855 128 L869 139 L868 147 L860 145 L850 154 L841 148Z','#eee2c1');
    let y=275;
    caja(c,0,244,960,297,0,degradado(c,448,260,647,548,'#7eafa3','#559493','#346d77'));
    for(let i=0;i<160;i++) {
      const w=5+r()*52,h=.7+r()*1.7;
      const x=r()*980; y=247+r()*292;
      forma(c,`M${x} ${y} q${w*.46} -1.65 ${w} -.4`,null,i%3?'#d6dec258':'#1a5e6e66',h);
    }
    if(modo!=='lago') {
      const suelo='M0 254 Q125 239 233 245 L401 268 L491 258 Q739 231 960 238 L960 306 Q761 295 590 314 L439 305 L318 324 L125 357 L0 373Z';
      recorte(c,suelo,degradado(c,67,262,845,340,'#c0a87d','#998a63','#756d51'),'#5a6856',1.75,3,5);
      for(let i=0;i<27;i++) {
        const x=i*36-7,y=278+Math.sin(i*.17+1)*26+r()*18;
        edificios(c,x,y,35+r()*22,30+r()*36,modo,i+10);
        forma(c,`M${x-4} ${y+1} l14 7 l45 -6 l-9 -6z`,'#5d60483e');
      }
      if(colonial) {
        const d='M663 239 L663 194 L673 194 L673 178 L686 162 L699 177 L699 193 L711 194 L711 239Z';
        forma(c,d,'#c1a17d','#725543',2);
        forma(c,'M668 179 L686 162 L703 180Z','#855f47','#6f4d3a',1.45);
        linea(c,[[686,151],[686,164]],'#654938',1.4);
        linea(c,[[682,155],[690,155]],'#654938',1.4);
        elipse(c,685,196,5,8,'#655546','#9a7d60',1);
      } else {
        const d='M328 282 L355 251 L361 225 L376 210 L382 192 L421 188 L421 210 L435 220 L442 247 L469 274Z';
        forma(c,d,'#a08966','#68583f',2);
        for(let j=0;j<8;j++) {
          const wy=214+j*8;
          linea(c,[[379-j*5,wy],[425+j*5,wy-3]],'#d7b88a',1.15);
        }
        forma(c,'M383 191 L383 174 L414 170 L423 187Z','#775e48','#68533d',1.3);
      }
    }
    fibras(c,{semilla:683,cantidad:5400,tinte:'#fbebc737',oscuro:'#143f3d28'});
  });
}

function ondas(g,f) {
  const r=azar(40);
  for(let i=0;i<35;i++) {
    const speed=.1+r()*.72,x=((r()*1070+f*speed)%1070)-70,y=275+r()*239;
    const largo=14+r()*65;
    forma(g,`M${x} ${y} Q${x+largo*.48} ${y-3-Math.sin(f*.05+i)*1.45} ${x+largo} ${y-.6}`,null,
      i%3?'#d7e9bb7f':'#245b68a8',.55+r()*1.4);
  }
}

function juncos(g,f,delante) {
  const r=azar(delante?884:58);
  const base=delante?552:347;
  const k=delante?31:22;
  for(let i=0;i<k;i++) {
    const x=(delante?721:0)+r()*(delante?247:247), y=base+r()*(delante?16:46), h=9+r()*(delante?70:39);
    const q=x+Math.sin(f*.039+i*.84)*6-3;
    forma(g,`M${x} ${y} Q${q-7} ${y-h*.57} ${q} ${y-h}`,null,i%3?'#4b735a':'#294f48',delante?1.85:1.35);
    if(i%5===0) elipse(g,q,y-h+2,delante?2.6:1.55,delante?6:3.4,'#785c42');
  }
}

function embarcadero(g,f) {
  const piso='M512 499 L704 333 L960 323 L960 540 L475 540Z';
  recorte(g,piso,degradado(g,742,336,830,520,'#c4a46e','#9e8057','#634c3c'),'#614b38',2.25,4,7);
  mascara(g,piso,()=>{
    const r=azar(54);
    for(let i=0;i<13;i++) {
      const y=333+i*19;
      linea(g,[[482,y+53],[970,y-26]],'#634a36',1.4);
      linea(g,[[482,y+55],[970,y-24]],'#e3b77b9e',.85);
    }
    for(let i=0;i<76;i++) {
      const x=491+r()*470,y=334+r()*191;
      forma(g,`M${x} ${y} q38 -3 73 -11`,null,'#deab687e',.75);
    }
  });
  for(const [x,y] of [[703,359],[634,421],[553,491]]) {
    caja(g,x-8,y-34,16,48,1,'#89704c','#5a4634',1.6);
    elipse(g,x,y-36,8.4,4,'#c6a06e','#634d38',1);
    for(let i=0;i<3;i++) linea(g,[[x-8,y-25+3*i],[x+8,y-27+3*i]],'#d7b686',1.2);
  }
  const cuerda=7+Math.sin(f*.051)*3;
  forma(g,`M704 337 Q667 ${398+cuerda} 634 398 Q584 438 552 468`,null,'#775b3f',2.3);
  forma(g,`M703 337 Q667 ${397+cuerda} 634 397 Q584 437 552 467`,null,'#e2b781',.8);
}

function cestoArte(g,x,y,escala,giro=0) {
  g.save();
  g.translate(x,y);g.scale(escala,escala);g.rotate(giro);
  const d='M-47 -19 Q0 -32 49 -19 L43 30 Q3 42 -38 28Z';
  recorte(g,d,degradado(g,-42,-20,28,31,'#d5a764','#a77b47','#765e3e'),'#543c2d',2.5,2,3);
  mascara(g,d,()=>{
    for(let yy=-22;yy<37;yy+=6) {
      forma(g,`M-57 ${yy} Q-3 ${yy+16} 54 ${yy-3}`,null,'#805734',1.45);
      forma(g,`M-57 ${yy+2} Q-3 ${yy+17} 54 ${yy-1}`,null,'#e9bc78',.85);
    }
    for(let xx=-42;xx<49;xx+=8) linea(g,[[xx,-26],[xx+4,36]],'#76563b85',1.0);
  });
  elipse(g,0,-18,49,12,'#684b33','#af8b59',2.8);
  for(let i=0;i<7;i++) {
    const xx=-34+i*11,yy=-18-(i%3)*4;
    elipse(g,xx,yy,8.5,5.5,i%2?'#be8f55':'#ceaa65','#815932',.8);
    linea(g,[[xx-1,yy-3],[xx+2,yy-6]],'#77804e',1.55);
  }
  forma(g,'M-30 -18 Q-27 -64 9 -65 Q34 -53 33 -19',null,'#785634',5.2);
  forma(g,'M-31 -21 Q-28 -65 8 -66 Q33 -53 32 -20',null,'#d4a968',1.45);
  g.restore();
}

export function bote(g,x,y,s,f,contactos,carga) {
  const b= Math.sin(f*.095)*2.25;
  const cue=contactos.find(k=>f>=k-15&&f<k+28);
  const r=cue===undefined?.2+.1*Math.sin(f*.052):paso(cue-15,cue,f)*(1-paso(cue+5,cue+28,f));
  g.save();g.translate(x,y+b);g.scale(s,s);g.rotate(Math.sin(f*.063)*.012);
  elipse(g,7,45,175,22,'#224f587e');
  forma(g,'M-181 -9 Q-53 27 178 -17 Q154 37 71 45 Q-90 55 -181 -9Z',
    degradado(g,-163,-13,123,45,'#d0a06b','#936849','#5e4537'),'#48382b',3);
  forma(g,'M-177 -12 Q-43 10 178 -17 Q100 13 11 27 Q-77 31 -177 -12Z','#c99a5d','#604535',2.3);
  forma(g,'M-146 -8 Q-43 22 150 -11 Q102 12 5 22 Q-73 20 -146 -8Z','#795238','#674939',1.5);
  forma(g,'M-173 -5 Q-52 44 167 -5 M-163 6 Q-56 50 157 6 M-137 17 Q-39 53 137 18',null,'#c2915a',1.55);
  linea(g,[[-161,-9],[155,-13]],'#efc18685',1.65);
  for(let i=0;i<4;i++) caja(g,-80+i*53,2-i*4,34,6,1,'#d3a465','#745234',1.05);
  if(carga) cestoArte(g,-69,-15,.63);
  personaje(g,{x:26,y:5,escala:.65,t:f/30,mira:.27,duda:.07,alza:.4,version:'merca'});
  g.save();g.translate(45,-41);g.rotate(mix(-.62,.53,r));
  linea(g,[[-72,-2],[108,14]],'#583e2c',7.4);
  linea(g,[[-71,-3],[113,12]],'#be9760',3.75);
  forma(g,'M107 7 Q130 1 151 9 L151 19 Q132 29 107 19Z','#a77549','#5c422e',2.15);
  linea(g,[[113,13],[146,14]],'#dfb372',1.7);
  g.restore();
  elipse(g, 45, -41, 3.3, 3.7, '#49342c', '#2b2a25', 1.0);
  g.restore();
  if(cue!==undefined&&f>=cue) {
    const yy=y+32, u=(f-cue)/28;
    g.save();g.globalAlpha=1-u;
    elipse(g,x+154*s,yy,10+u*53,4+u*13,null,'#edf1c7',1.8);
    elipse(g,x+149*s,yy+3,6+u*33,3+u*8,null,'#9dd3c0',1.45);
    for(let i=0;i<7;i++) elipse(g,x+(137+i*6)*s+(i-3)*u*9,yy-u*(13+i*2)+30*u*u,1.8-u,.85,'#e8efd0');
    g.restore();
  }
}

function aguaViva(g,f,dur,contactos,id) {
  const colon=['colonia','cuenca','inundacion'].includes(id);
  const lago=['orilla','regreso'].includes(id);
  fondo(g,colon?'colonia':lago?'lago':'canal');
  ondas(g,f);
  if(colon) {
    const u=id==='inundacion'?tiempo(f,dur,.08,.86):0;
    if(id==='inundacion') {
      const lluvia=azar(73);
      for(let i=0;i<40;i++) {
        const x=lluvia()*970, y=(lluvia()*530+f*(4.7+i%3))%530, l=4+lluvia()*8;
        linea(g,[[x,y],[x-3,y+l]],i%4?'#bcdccb45':'#d9e7cc7f',.72);
      }
      const y=278-29*u;
      forma(g,`M0 319 Q112 ${y-4} 267 ${y+2} Q386 ${y+16} 505 ${y+9} Q770 ${y-18} 960 ${y-11} L960 355 L0 390Z`,
        '#4e8e8dcc','#b1ccaca2',1.25);
      placa(g,'EL AGUA ENTRA A LAS CALLES',45,471,{clara:true});
    }
    if(id!=='cuenca') bote(g,mix(97,379,tiempo(f,dur)),413,.65,f,[],false);
    juncos(g,f,false);
    placa(g,'RECREACIÓN · CIUDAD COLONIAL',48,58);
    return;
  }
  const puerto=['embarcadero','cargacanoa','calleagua'].includes(id);
  if(puerto) embarcadero(g,f);
  if(id==='aguavista') {
    recorte(g,'M629 223 L953 206 L958 263 L639 276Z','#ac9572','#6d5f48',2.35,4,5);
    for(let i=0;i<11;i++) linea(g,[[640+i*30,223-i*1.4],[648+i*30,273-i*1.46]],'#715c44',1.1);
    linea(g,[[631,230],[952,213]],'#85b2a0',3.1);
  }
  juncos(g,f,false);
  const u=tiempo(f,dur);
  const pasoDeCanoa=puerto?mix(193,375,u):mix(222,564,u);
  const p=contactos[0]??dur*.60;
  if(id==='embarcadero'||id==='cargacanoa') {
    const tq=paso(p-18,p,f);
    const suelta=paso(p+3,Math.min(dur,p+25),f);
    const x=mix(739,536,tq),y=mix(350,424,tq);
    bote(g,mix(263,420,u),424,.96,f,[],false);
    cestoArte(g,x,y,.69);
    mano(g,x+10+161*suelta,y-40-63*suelta,.14,1.10);
  } else {
    bote(g,pasoDeCanoa,392,id==='orilla'?.85:1.06,f,contactos,true);
  }
  juncos(g,f,true);
  placa(g,'RECREACIÓN · VALLE DE MÉXICO',48,58);
}

function parcela(g,f,dur,[contacto=dur*.58],id) {
  fondo(g,'lago');
  ondas(g,f);
  const corte=id==='chinampa'||id==='raíces';
  g.save();
  g.translate(corte?0:18,0);
  const d='M79 276 L282 155 L788 146 L905 237 L690 367 L124 357Z';
  recorte(g,'M78 275 L124 357 L690 367 L905 237 L893 345 L690 497 L128 483 L90 411Z',
    degradado(g,92,314,876,465,'#b39162','#8e744f','#6b5b44'),'#4f523c',2.65,3,5);
  recorte(g,d,degradado(g,90,232,833,354,'#a2a76e','#809460','#5e7952'),'#526d4e',2.5,2,5);
  mascara(g,d,()=>imprimir(g,'chinampa/tierra',c=>{
    fibras(c,{x:40,y:135,w:881,h:249,cantidad:4000,semilla:76,tinte:'#e8d39c88',oscuro:'#4f5d3a66'});
  }));
  const r=azar(188);
  for(let i=0;i<10;i++) {
    const x=154+53*i;
    forma(g,`M${x-14} 302 L${x+194} 170 L${x+222} 172 L${x+20} 314Z`,i%2?'#9da06e':'#a49b67','#617555',1.2);
    for(let j=0;j<7;j++) {
      const xx=x+29*j,yy=302-18*j+r()*4,h=5+r()*12;
      const sway=Math.sin(f*.067+i*.88+j)*2;
      forma(g,`M${xx} ${yy} q2 ${-h} ${sway+2} ${-h-6} m-2 ${h+6} q-1 ${-h} -9 ${-h-3} m9 ${h+3} q3 ${-h*.57} 12 ${-h*.75}`,
        null,j%3?'#53774c':'#d5c47f',1.8);
    }
  }
  if(corte) {
    forma(g,'M123 375 L688 387 L903 257 L898 295 L690 435 L129 419Z','#aa8156','#786347',1.3);
    forma(g,'M127 432 L689 446 L895 308 L889 351 L690 496 L128 483Z','#997753','#695640',1.4);
    for(let i=0;i<22;i++) {
      const x=133+i*25,k=4+r()*17,y=365+r()*15;
      forma(g,`M${x} ${y} q${-k} 17 ${-k*.55} 43 q${-k*.22} 12 ${-k*.34} 31 m${k} -51 q${k*.35} 8 ${k*.55} 28`,null,
        i%3?'#dbb57d':'#6c5e47',.75+r()*.55);
    }
    for(let i=0;i<11;i++) {
      const x=123+i*53;
      forma(g,`M${x-3} 356 L${x+5} 357 L${x+7} 454 L${x-1} 457Z`,'#825f40','#5a4938',1.45);
      linea(g,[[x,360],[x+3,451]],'#c39f68',1);
    }
    placa(g,id==='raíces'?'CAPAS ASENTADAS EN EL FONDO':'SEDIMENTO Y MATERIA VEGETAL',51,497,{clara:true});
  }
  if(id==='cosecha'||id==='cesto') {
    const a=paso(contacto-26,contacto,f);
    const s=paso(contacto+5,Math.min(dur,contacto+34),f);
    const x=mix(841,707,a),y=mix(160,261,a);
    elipse(g,x+4,291,51,12,'#41504160');
    cestoArte(g,x,y,1.06,.05*(1-a));
    mano(g,x+10+190*s,y-63-94*s,.05,1.06);
  }
  g.restore();
  juncos(g,f,true);
  placa(g,'RECREACIÓN · CHINAMPA',47,58);
}

export function dibujarValle(g,f,dur,contactos,id) {
  if(['huerta','chinampa','raíces','cosecha','cesto'].includes(id)) parcela(g,f,dur,contactos,id);
  else aguaViva(g,f,dur,contactos,id);
}
