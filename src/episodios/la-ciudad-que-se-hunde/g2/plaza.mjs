import {azar, caja, degradado, elipse, forma, linea, mix, paso} from '../../../motor/tinta.mjs';
import {fibras, imprimir, mano, mascara, personaje, placa, recorte, regla, tiempo} from './acabado.mjs';

function fachadaLateral(g, x, y, ancho, alto, variante) {
  const fill = variante ? '#b29370' : '#c8a27a';
  caja(g, x, y - alto, ancho, alto, 1, fill, '#745a47', 1);
  forma(g, `M${x - 3} ${y - alto} L${x + ancho + 6} ${y - alto} L${x + ancho + 12} ${y - alto - 7} L${x - 2} ${y - alto - 7}Z`, '#886047', '#644d3e', 1.2);
  const n = Math.max(1, Math.floor(ancho / 19));
  for (let i = 0; i < n; i++) {
    const xx = x + 6 + i * 19;
    for (let yy = y - alto + 12; yy < y - 13; yy += 28) {
      caja(g, xx, yy, 9, 15, 2, '#5c5d51', '#775744', 1);
      linea(g, [[xx + 4, yy + 1], [xx + 4, yy + 13]], '#a28962', 1.0);
      linea(g, [[xx - 2, yy + 16], [xx + 12, yy + 16]], '#dfb990', 1.2);
    }
  }
  linea(g, [[x, y - alto + 5], [x + ancho, y - alto + 5]], '#ead0a3', 1.2);
  linea(g, [[x, y - 21], [x + ancho, y - 21]], '#6d534553', 1.1);
}

const coloresPiso = ['#c7af8d', '#d0b99b', '#bba58c', '#d6bda0', '#ac9d8b', '#bea887'];
const puntoPiso = (col, nivel) => [467 + (col - 8) * (21 + nivel * .34), 346 + nivel];

export function catedral(g, x, y) {
  g.save();
  g.translate(x,y);
  const corte='#625041', cal='#e4c59c', sillar='#bd9c77', sombra='#947456';
  const friso=(x0,y0,w)=> {
    caja(g,x0-3,y0,w+6,6,0,'#9a7c61',corte,1.1);
    linea(g,[[x0-3,y0-1],[x0+w+3,y0-1]],'#eece9e',2);
    for(let i=0;i<w;i+=6) linea(g,[[x0+i,y0+2],[x0+i,y0+5]],'#684f3f',.75);
  };
  const arcoPiedra=(xx,yy,w,h,grueso)=> {
    const a=`M${xx} ${yy} l0 ${-h+w/2} a${w/2} ${w/2} 0 0 1 ${w} 0 l0 ${h-w/2}z`;
    forma(g,a,'#58473d',corte,1);
    const w2=w-2*grueso;
    forma(g,`M${xx+grueso} ${yy} l0 ${-h+w/2} a${w2/2} ${w2/2} 0 0 1 ${w2} 0 l0 ${h-w/2}z`,
      degradado(g,xx,yy-h,xx+w,yy,'#725e48','#493a32','#39382d'),'#ab8a67',1.3);
    for(let i=0;i<=7;i++) {
      const ang=Math.PI+i*Math.PI/7, r=w/2, cx=xx+r, cy=yy-h+r;
      linea(g,[[cx+Math.cos(ang)*(r-grueso),cy+Math.sin(ang)*(r-grueso)],
        [cx+Math.cos(ang)*r,cy+Math.sin(ang)*r]],'#c0a080',.78);
    }
  };
  const relieve=(xx,yy,w,h)=>{
    forma(g,`M${xx+w} ${yy-h} l23 -9 l0 ${h} l-23 9z`,sombra,corte,1.2);
    caja(g,xx,yy-h,w,h,0,degradado(g,xx,yy-h,xx+w,yy,cal,sillar),'#6e5545',1.4);
    for(let j=8;j<h;j+=9) {
      const yl=yy-h+j;
      linea(g,[[xx+.6,yl],[xx+w-.6,yl]],'#6e543f53',.55);
      for(let dx=(j%2)*8;dx<w-3;dx+=17) linea(g,[[xx+dx,yl],[xx+dx,yl+9]],'#725b4762',.45);
    }
  };
  const pinaculo=(cx,cy)=>{
    caja(g,cx-4,cy-8,8,8,0,'#c7a581',corte,.8);
    forma(g,`M${cx-5} ${cy-8} Q${cx-7} ${cy-17} ${cx} ${cy-19} Q${cx+6} ${cy-15} ${cx+5} ${cy-8}Z`,'#c19c74',corte,.65);
    elipse(g,cx,cy-20,1.8,1.8,'#8a6a54');
  };
  // Volúmenes que quedan detrás de la portada principal.
  relieve(-139,0,285,158);
  relieve(151,0,86,133);
  forma(g,'M-39 -171 L-39 -205 Q-37 -248 0 -253 Q40 -243 41 -206 L41 -171Z','#b19473',corte,1.5);
  forma(g,'M-34 -208 Q-30 -240 0 -248 Q33 -230 32 -208Z','#d7b486',corte,1.05);
  for(const dx of [-22,-8,9,24]) forma(g,`M1 -245 Q${dx} -238 ${dx} -210`,null,'#926d54',1);
  caja(g,-6,-266,12,20,2,'#c4a47c',corte,1);
  linea(g,[[0,-277],[0,-264]],corte,1.8);
  linea(g,[[-5,-273],[5,-273]],corte,1.4);
  friso(-41,-206,84);
  for(const center of [-108,119]) {
    const a=center-26;
    relieve(a,0,53,191);
    const columnas=[a+6,a+44];
    for(let k=0;k<2;k++) {
      const yy=-179-k*43;
      relieve(a+3,-179-k*43,47,42);
      arcoPiedra(a+12,yy-5,29,35,4);
      const cx=center-1;
      forma(g,`M${cx-5} ${yy-14} q2 -4 2 -12 q3 -6 6 0 q0 7 4 12z`,'#9d784c','#544435',.85);
      for(const col of columnas) {
        caja(g,col,yy-40,4.5,38,0,'#c6a581','#775740',.7);
        friso(col-1,yy-4,7);
      }
      friso(a+2,yy-43,49);
      friso(a+3,yy-1,47);
    }
    // Remates campaniformes y pináculos de las torres.
    forma(g,`M${a} -267 Q${a+11} -275 ${a+13} -291 Q${a+18} -306 ${center} -309 Q${a+39} -307 ${a+43} -289 Q${a+48} -274 ${a+53} -267Z`,
      degradado(g,a,-300,a+52,-269,'#d4b38d','#bb9975','#876c54'),corte,1.45);
    for(let k=-2;k<=2;k++) forma(g,`M${center} -307 Q${center+k*7} -290 ${center+k*10} -271`,null,'#8b6d55',.72);
    friso(a-1,-269,55);
    pinaculo(a+2,-269);
    pinaculo(a+48,-269);
    linea(g,[[center,-325],[center,-307]],corte,1.55);
    linea(g,[[center-5,-320],[center+5,-320]],corte,1.45);
    for(const yy of [-151,-121,-96]) arcoPiedra(a+19,yy,14,19,2.2);
  }
  relieve(-82,0,177,177);
  for (const yy of [-171,-111,-58,-7]) friso(-86,yy,185);
  forma(g,'M-91 -172 Q-67 -183 -47 -177 L-28 -202 L0 -213 L27 -202 L47 -179 Q75 -185 99 -172Z','#c3a17c',corte,1.35);
  elipse(g,0,-193,10,10,'#d4b58d',corte,1.5);
  for(let i=0;i<12;i++) {
    const a=i*Math.PI/6;
    linea(g,[[7*Math.cos(a),-193+7*Math.sin(a)],[8.5*Math.cos(a),-193+8.5*Math.sin(a)]],'#775e46',.68);
  }
  linea(g,[[0,-193],[-5,-195]],corte,1.05);
  for (const xx of [-68,-41,36,75]) {
    recorte(g,`M${xx} 0 L${xx} -151 L${xx+8} -151 L${xx+8} 0Z`,'#d8b994',corte,.86,2,1);
    friso(xx-1,-153,10); friso(xx-1,-4,11);
    for(let yy=-141;yy<-12;yy+=15) linea(g,[[xx+1,yy],[xx+7,yy]],'#8d70594c',.64);
  }
  for(const [xx,w,h] of [[-60,22,54],[-26,52,95],[44,23,54],[166,25,63],[204,20,57]]) {
    arcoPiedra(xx,0,w,h,w>40?6:3);
    linea(g,[[xx+w/2,0],[xx+w/2,-h+w/3]],'#a57e56',.92);
    for(let j=1;j<5;j++) {
      const yy=-j*h/6;
      linea(g,[[xx+3,yy],[xx+w-3,yy]],'#b68f6760',.8);
    }
  }
  for(const [xx,yy] of [[-57,-84],[-13,-116],[16,-116],[55,-84],[176,-91],[210,-84]]) {
    arcoPiedra(xx,yy,16,27,2.3);
    const cx=xx+8;
    elipse(g,cx,yy-13,2.8,3.3,'#d4b897');
    forma(g,`M${cx-5} ${yy-2} q2 -12 5 -13 q4 1 6 13z`,'#c9ad8a','#8f7561',.75);
  }
  for(let i=0;i<4;i++) {
    const xx=159+i*20;
    caja(g,xx,-121,5,111,0,'#e4c69e','#8b6c52',.85);
    forma(g,`M${xx-3} -96 l10 -8 l-5 -8 l-5 8z M${xx-3} -68 l10 -8 l-5 -8 l-5 8z`,'#c1a27c',corte,.75);
  }
  friso(148,-130,93);
  for(let i=1;i<7;i++) pinaculo(146+i*14,-132);
  g.restore();
}

export function fondosPlaza(g) {
  imprimir(g, 'plaza/arquitectura', c => {
    caja(c, 0, 0, 960, 540, 0, degradado(c, 465, 0, 388, 388, '#497177', '#7e9b94', '#e9bd8a', '#f3d7a3'));
    const halo = c.createRadialGradient(228, 103, 30, 228, 103, 245);
    halo.addColorStop(0, '#ffeda9e8'); halo.addColorStop(1, '#fbe6b000');
    c.fillStyle = halo; c.fillRect(0, 0, 600, 360);
    elipse(c, 228, 103, 44, 43, '#fae3a5');
    const r = azar(937);
    for (let i = 0; i < 14; i++) {
      const x = r() * 1050, y = 39 + r() * 217;
      forma(c, `M${x - 145} ${y} q39 -17 65 -9 q38 -32 78 -12 q26 -15 66 9 l62 10 q-86 6 -271 2 z`, i % 3 ? '#ffe2ad31' : '#ffe8c563');
    }
    for (let i = 0; i < 3; i++) {
      const base = 319 + i * 8;
      const puntos = Array.from({length: 33}, (_, j) => [j * 32 - 30, base - Math.max(7, Math.sin(j * .43 + i) * 82 + r() * 19)]);
      const d = 'M' + puntos.map(p => p.join(' ')).join(' L') + ' L1000 372 L-30 372Z';
      forma(c, d, ['#7f988c', '#6e8b82', '#73897a'][i], '#e5c6a04a', .9);
    }
    for (let i = 0; i < 19; i++) {
      const x = i * 53 - 30, w = 52 + r() * 35;
      fachadaLateral(c, x, 349 + r() * 5, w, 42 + r() * 61, i % 3);
    }
    catedral(c, 501, 350);
    for (let i = 0; i < 6; i++) caja(c, 336 - i * 4, 346 + i * 2, 403 + i * 8, 2, 0, i % 2 ? '#ac8c6d' : '#dfbf91');
    caja(c, 0, 357, 960, 183, 0, '#ae9577');
    for (let fila = 0, y = 7; y < 205; fila++) {
      const fondo = 7 + (fila + 1) * (fila + 1) * 3.4;
      for (let col = -10; col < 28; col++) {
        const corr = fila % 2 ? .5 : 0;
        const coords = [[col + corr, y], [col + corr + 1, y], [col + corr + 1, fondo], [col + corr, fondo]]
          .map(([i, j]) => puntoPiso(i, j));
        const [a, b, cc, d] = coords;
        if (Math.max(a[0], b[0], cc[0], d[0]) < 0 || Math.min(a[0], b[0], cc[0], d[0]) > 960) continue;
        forma(c, 'M' + coords.map(p => p.join(' ')).join(' L') + 'Z',
          coloresPiso[Math.floor(r() * coloresPiso.length)], '#8d7762', .76);
        linea(c, [[a[0] + 1, a[1] + 1], [b[0] - 1, b[1] + 1]], '#f1d6ae87', .63);
      }
      y = fondo;
    }
    forma(c, 'M730 355 L897 350 L626 539 L425 540Z', '#5c51483c');
    forma(c, 'M540 360 L548 383 L544 398 L568 428 L561 450 L583 479 L579 497 L619 548', null, '#4c4135', 2.8);
    forma(c, 'M542 360 L550 383 L546 398 L570 428 L563 450 L585 479 L581 497 L621 548', null, '#ebc99c', 1.0);
    fibras(c, {semilla: 61, cantidad: 4400, tinte: '#fff0c53a'});
  });
}

function farol(g, x, y, s, f) {
  g.save(); g.translate(x,y); g.scale(s,s);
  elipse(g, 4, 1, 10, 4, '#51453583');
  forma(g, 'M-7 0 L7 0 L5 -18 L2 -31 L2 -132 Q11 -146 22 -139 L25 -138', null, '#4e4b39', 3.5);
  linea(g, [[-1,-19],[-1,-130]], '#b4a27b', 1.35);
  forma(g, 'M19 -139 L32 -139 L30 -125 L21 -125Z', '#d6b884', '#483e36', 1.55);
  elipse(g, 26, -132, 3.3, 3.1, f % 80 < 40 ? '#f6d091' : '#f0cb88');
  linea(g, [[25,-138],[25,-126]], '#67584b', .6);
  g.restore();
}

function aves(g, t) {
  for (let k = 0; k < 6; k++) {
    const x = 633 + k * 31 + 9 * Math.sin(t * .95 + k * 2.4);
    const y = 416 + (k % 4) * 13 + Math.sin(t * 1.3 + k);
    const pico = Math.max(0, Math.sin(t * 3.5 + k * 2));
    elipse(g, x, y + 3, 11, 3, '#65584b70');
    elipse(g, x, y - 3, 8.2, 5.2, k % 2 ? '#aaa99e' : '#dee0d1', '#6a6a61', .8);
    forma(g, `M${x - 7} ${y - 5} Q${x - 1} ${y - 8} ${x + 6} ${y - 1} L${x - 4} ${y - 1}Z`, '#757a73');
    elipse(g, x + 7, y - 8 + 7 * pico, 3.4, 3.25, '#8faaa2', '#64695f', .75);
    linea(g, [[x + 10, y - 8 + 7 * pico], [x + 13, y - 7 + 7 * pico]], '#77674b', 1.25);
    elipse(g, x + 8.3, y - 9 + 7 * pico, .7, .7, '#342c26');
  }
}

function puesto(g, x, y, t) {
  g.save(); g.translate(x,y);
  forma(g, 'M-56 -49 L20 -68 L85 -43 L76 -19 L-46 -22Z', '#673d31', '#60443a', 1.75);
  forma(g, 'M-55 -51 L20 -69 L83 -44 L75 -38 L-48 -30Z', '#b86953', '#864a3a', 1.3);
  for (let i = 0; i < 9; i++) {
    const xx = -46 + i * 13;
    const yy = -31 + Math.sin(t * 2.3 + i * .71) * 1.3;
    forma(g, `M${xx} ${yy} l 11 -2 l 1 12 q-4 5 -11 2z`, i % 2 ? '#d2966a' : '#a45744', '#814635', .7);
  }
  for (const xx of [-39, 65]) {
    linea(g, [[xx, -24], [xx,54]], '#5c422f', 3);
    linea(g, [[xx - 1, -24], [xx - 1,54]], '#d09c6a', 1);
  }
  caja(g, -44, 18, 118, 27, 2, '#6c513a', '#47382c', 1.7);
  caja(g, -45, 14, 119, 7, 2, '#a87e54', '#47382c', 1.5);
  for (let i = 0; i < 13; i++) elipse(g, -34 + i * 7.9, 10 - (i % 3) * 3, 5.3, 4.6, i % 3 ? '#c79a50' : '#925b40', '#664b3c', .55);
  g.restore();
}

function plaza(g, f, dur, contactos, estado) {
  const t = f / 30;
  const u = tiempo(f, dur);
  const reaccion = estado === 'mirada';
  const regreso = estado === 'contraplano' || estado === 'salida';
  g.save();
  const zoom = reaccion ? 1.50 + .16 * u : estado === 'fachada' ? 1.18 + .10 * u : 1.045 + .045 * u;
  g.translate(480, 270);
  g.scale(zoom, zoom);
  g.translate(reaccion ? -405 : -480, reaccion ? -337 : -270);
  fondosPlaza(g);
  farol(g, 113, 389, 1.24, f);
  farol(g, 747, 367, .77, f);
  farol(g, 886, 372, .89, f);
  aves(g, t);
  for (let j = 0; j < 3; j++) {
    const x = (j % 2 ? 822 - 91 * u : 223 + j * 51 + 64 * u);
    personaje(g, {x, y: 387 + j * 8, escala: .35 + j * .07, t: t + j, perfil: j % 2 ? -1 : 1,
      pasoF: Math.sin(t * 4.8 + j * 1.6) * .61, version: 'mercado'});
  }
  puesto(g, 809, 381, t);
  const p = Math.sin(f * Math.PI / Math.max(18, contactos[1] - contactos[0] || 30));
  const x = reaccion ? mix(374, 402, u) : regreso ? mix(602, 822, u) : mix(244, 361, u);
  if (estado !== 'fachada') personaje(g, {x, y: 473, escala: reaccion ? 1.27 : 1.22, t,
    mira: reaccion ? .82 : .25, duda: reaccion ? paso(9, Math.min(dur - 1, 42), f) : .08,
    pasoF: p * (reaccion ? .24 * (1 - u) : .81), avance: regreso ? .62 + u * .20 : .12});
  if (estado === 'fachada') {
    linea(g, [[419,362], [706,362]], '#fcda91', 1.5);
    elipse(g, 430, 360, 4, 4, '#e7af66', '#6d553c', 1.5);
    elipse(g, 694, 364 + 19 * u, 4, 4, '#e7af66', '#6d553c', 1.5);
  }
  forma(g, 'M895 524 Q940 477 960 503 L960 551 L839 551Z', '#3d574c');
  const sel = azar(31);
  for (let i = 0; i < 21; i++) {
    const x = 891 + sel() * 76, y = 532 + sel() * 17;
    forma(g, `M${x} ${y} q-12 -32 ${7 + Math.sin(t * 1.42 + i) * 8} ${-12 - sel()*38}`, null, i % 2 ? '#6a8062' : '#324e47', 2.05);
  }
  g.restore();
  if (estado === 'fachada') placa(g, 'CATEDRAL METROPOLITANA', 48, 62);
}

const borde1 = 'M-20 266 L148 233 L304 239 L409 278 L451 316 L439 350 L473 380 L499 429 L536 469 L568 545 L-25 546Z';
const borde2 = 'M432 261 L588 224 L791 212 L963 169 L981 540 L589 553 L544 467 L508 420 L485 369 L465 345 L472 313Z';

function losas(g) {
  imprimir(g, 'plaza/losas', c => {
    caja(c, 0, 0, 960, 540, 0, degradado(c, 99, 27, 875, 503, '#79928b', '#686c5d', '#4b4740'));
    for (let i = 0; i < 14; i++) {
      const x = 60 * i;
      forma(c, `M${x - 40} 200 L${x + 19} 194 L${x + 49} 208 L${x - 24} 215Z`, '#b39f8090', '#5f625553', 1.35);
    }
    forma(c, 'M427 279 L479 324 L466 352 L493 380 L525 432 L577 493 L600 545 L545 546Z', '#332f2a');
    recorte(c, borde1, degradado(c, 29, 235, 492, 538, '#c3b296', '#b5a388', '#9d896b'), '#584c3b', 2.6, 3, 6);
    forma(c, 'M432 261 L472 313 L465 345 L485 369 L508 420 L544 467 L589 553 L566 550 L525 478 L489 432 L467 382 L447 352 L456 320 L411 272Z', '#877155', '#514437', 2);
    recorte(c, borde2, degradado(c, 624, 174, 820, 522, '#e1c69a', '#c5af8e', '#948269'), '#65523d', 2.25, 2, 6);
    for (const [j, d] of [borde1, borde2].entries()) mascara(c, d, () => {
      const r = azar(111 + 56 * j);
      fibras(c, {x: 0, y: 200, h: 348, semilla: 267 + j, cantidad: 4200, tinte: '#fff0cca1', oscuro: '#584b3c64'});
      for (let i = 0; i < 110; i++) {
        const x = r() * 960, y = 225 + r() * 329, w = 5 + r() * 33, h = 1 + r() * 6;
        elipse(c, x, y, w, h, i % 2 ? '#ead4ab35' : '#73624f53');
      }
      for (const [a,b] of [[260,303], [459,330], [753,367]]) {
        forma(c, `M${a-190} ${b + 34} L${a+430} ${b - 36}`, null, '#665b4b5b', 1.3);
      }
    });
    forma(c, 'M432 261 L472 313 L465 345 L485 369 L508 420 L544 467 L589 553', null, '#f8d8a2', 2.15);
    for (let i = 0; i < 9; i++) {
      const x = 461 + i * 9, y = 361 + i * 18;
      forma(c, `M${x} ${y} l10 -3 l-4 7 l-5 0Z`, '#b59a71', '#61503e', .7);
    }
  });
}

function zapato(g, x, y, giro, escala = 1) {
  g.save(); g.translate(x, y); g.rotate(giro); g.scale(escala, escala);
  const pierna = 'M-69 -203 L-13 -210 L25 -50 L-40 -35Z';
  forma(g, pierna, degradado(g, -67, -190, 27, -69, '#b66d58', '#8c534a', '#663e40'), '#4b3835', 2.6);
  forma(g, 'M-48 -183 L-20 -87 L-26 -53 M-35 -182 L-9 -101 L4 -65', null, '#d9a081', 2.5);
  const formaZapato = 'M-44 -56 Q-18 -63 7 -54 L23 -31 Q32 -23 51 -23 L75 -24 Q96 -24 99 -8 Q103 6 71 15 L-45 18 Q-66 13 -62 -10Z';
  recorte(g, formaZapato, degradado(g, -59, -58, 84, 22, '#6c5c50', '#423c39', '#202927'), '#252a27', 3, 1, 1);
  forma(g, 'M-60 5 Q-18 8 71 5 Q83 4 98 -4 L98 3 Q93 14 71 20 L-51 22 Q-60 20 -61 14Z', '#242927', '#222724', 1.45);
  forma(g, 'M-53 11 Q6 15 73 12 L91 7 M17 -31 Q42 -20 63 -22 M32 -12 Q50 -18 75 -16', null, '#a48469', 1.8);
  for (let i = 0; i < 5; i++) {
    elipse(g, -16 + i * 8, -45 + i * 4, 2.2, 1.65, '#b68d65', '#473b34', .8);
    linea(g, [[-20+i*8,-39+i*4],[-6+i*8,-48+i*4]], '#c2a379', 1.4);
  }
  g.restore();
}

function detalle(g, f, dur, [apoyo = dur * .60], estado) {
  losas(g);
  if (estado === 'regla') {
    const desciende = paso(apoyo - Math.min(30, apoyo), apoyo, f);
    const suelta = paso(apoyo + 6, Math.min(dur, apoyo + 45), f);
    const x = mix(419, 251, desciende);
    const y = mix(111, 347, desciende);
    const angulo = mix(-.41, -.15, desciende);
    regla(g, x, y, angulo, 1.13);
    const ax = x + 312 * Math.cos(angulo);
    const ay = y + 312 * Math.sin(angulo) + 3;
    mano(g, ax + suelta * 134, ay - 103 * suelta, angulo - .06, .99);
    if (f > apoyo + 5) {
      forma(g, 'M470 316 L470 365 M460 316 L480 316 M460 365 L480 365', null, '#f9e0a2', 2.3);
      placa(g, 'DESNIVEL', 492, 403, {clara: true});
    }
    return;
  }
  const alza = paso(apoyo - 47, apoyo - 19, f) * (1 - paso(apoyo - 14, apoyo, f));
  const cruce = paso(Math.max(0, apoyo - 46), apoyo, f);
  const salida = paso(apoyo + 6, Math.max(apoyo + 12, dur - 1), f);
  const x = 292 + 274 * cruce + 287 * salida;
  const y = 338 - 92 * alza - 25 * cruce - 32 * salida;
  elipse(g, x + 17, 371 - 37 * cruce, 86 - 28 * alza, 15 - 5 * alza, '#443e3655');
  zapato(g, x, y, -.29 * alza + .19 * salida, 1.13);
  if (f >= apoyo && f < apoyo + 17) {
    const d = paso(apoyo, apoyo + 17, f);
    for (let i = 0; i < 5; i++) {
      const v = (i+1) * 1.4;
      elipse(g, x + 77 + d * (v*5), y + 21 - d * v, 1.2 * (1-d), .72, '#e3c497');
    }
  }
}

function arco(g, f, dur) {
  const u = tiempo(f, dur, .14, .76);
  imprimir(g, 'plaza/arco', c => {
    const pared = '#bfa37d';
    caja(c, 0, 0, 960, 540, 0, degradado(c, 211, 54, 758, 496, '#d9b789', pared, '#786148'));
    for (let j = 0; j < 16; j++) {
      const y = j * 35;
      linea(c, [[0,y],[960,y]], '#896b50', 1.7);
      linea(c, [[0,y+2],[960,y+2]], '#e7c6978f', .85);
      for (let i = -1; i < 18; i++) {
        const x = i * 65 + j % 2 * 30;
        linea(c, [[x,y],[x+1,y+35]], '#a48667', 1.15);
      }
    }
    fibras(c, {cantidad: 3300, semilla: 4});
  });
  g.save(); g.translate(475, 475);
  g.transform(1, u * .042, -.078 * u, 1, 0, 0);
  const aro = 'M-187 1 L-187 -219 A187 187 0 0 1 187 -219 L187 1Z';
  forma(g, aro, '#705540', '#5a4740', 2.15);
  forma(g, 'M-153 2 L-153 -221 A153 153 0 0 1 153 -221 L153 2Z', '#302e29', '#b58e68', 3.5);
  for (let i = 1; i < 13; i++) {
    const a = Math.PI + i * Math.PI / 13;
    linea(g, [[153*Math.cos(a), -220+153*Math.sin(a)],[185*Math.cos(a), -220+185*Math.sin(a)]], '#bd9d77', 1.7);
  }
  caja(g, -143, -221, 285, 224, 0, degradado(g, -128,-216,152,8,'#6c4a34','#3c392c','#2e302a'), '#342d24', 2.15);
  for (let x = -136; x < 147; x += 18) linea(g, [[x,-217],[x,-2]], '#aa805150', 1.3);
  for (let i = 0; i < 2; i++) caja(g, -142, -177 + i * 101, 282, 7, 1, '#4d3e2d', '#302a22', .9);
  elipse(g, 29, -93, 9.5, 11, null, '#b18b57', 2.7);
  g.restore();
  linea(g, [[252,430],[704,430]], '#f5d69d', 1.3);
  placa(g, 'DEFORMACIÓN ILUSTRADA', 46, 58, {clara: true});
}

export function dibujarPlaza(g, f, dur, contactos, id) {
  switch (id) {
    case 'losa':
    case 'regla': detalle(g, f, dur, contactos, id); break;
    case 'arco': arco(g, f, dur); break;
    default: plaza(g, f, dur, contactos, id);
  }
}
