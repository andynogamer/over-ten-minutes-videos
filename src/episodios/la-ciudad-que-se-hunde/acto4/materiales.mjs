import {azar, caja, degradado, elipse, forma, linea, paso, texto, tornillo} from '../../../motor/tinta.mjs';
import {fibras, imprimir, mascara, recorte} from '../g2/acabado.mjs';

export const W=960,H=540, marfil='#f5e3b8', verde='#a3ddc5', rojo='#9c4b38';

export function tarjeta(g) {
  imprimir(g,'acto4/papel',c=>{
    const d='M59 108 L874 94 L908 448 L68 460Z';
    recorte(c,d,degradado(c,90,117,876,447,'#e7cfa0','#ccab7d','#a37d5a'),'#745841',2.4,5,9);
    mascara(c,d,()=>{
      fibras(c,{x:55,y:99,w:859,h:370,cantidad:4550,semilla:582});
      for(let x=78;x<910;x+=34)linea(c,[[x,100],[x+11,466]],'#765a4036',.8);
      for(let y=122;y<463;y+=23)linea(c,[[62,y],[908,y-13]],'#73513b37',.86);
    });
    forma(c,'M872 447 L908 448 L890 411Z','#aa865c','#846647',1.15);
  });
}

export function tierra(g,d,arcilla=false) {
  const paleta=arcilla?['#b98770','#a16b56','#765246']:['#cfaa78','#ae865e','#735541'];
  forma(g,d,degradado(g,116,140,748,507,...paleta),'#674a3a',1.55);
  mascara(g,d,()=>imprimir(g,'acto4/suelo/'+arcilla,c=>{
    const r=azar(arcilla?378:276);
    for(let i=0;i<1850;i++){
      const x=r()*960,y=117+r()*423;
      elipse(c,x,y,1+r()*9,.35+r()*2.4,i%3?'#f2c38f67':'#64443369');
    }
    for(let i=0;i<19;i++){
      const y=160+i*22;
      forma(c,`M0 ${y} Q230 ${y+32} 471 ${y+2} T960 ${y+10}`,null,'#eed0a061',.9);
    }
  }));
}

export function materialPiedra(g,d) {
  forma(g,d,degradado(g,146,100,770,438,'#dec097','#af9071','#846c55'),'#6d5343',1.8);
  mascara(g,d,()=>imprimir(g,'acto4/sillar',c=>{
    fibras(c,{cantidad:4800,semilla:381});
    for(let y=107;y<489;y+=20){
      linea(c,[[0,y],[960,y]],'#795d46a3',1.05);
      linea(c,[[0,y+1.3],[960,y+1.3]],'#efd3a18e',.85);
      for(let x=(y%3)*19;x<960;x+=61)linea(c,[[x,y],[x+1,y+20]],'#785f486b',1.05);
    }
  }));
}

export function cota(g,x,y0,y1,color=marfil) {
  linea(g,[[x,y0],[x,y1]],color,1.8);
  for(const y of [y0,y1])linea(g,[[x-7,y],[x+7,y]],color,1.75);
}

export function referencia(g,x1,x2,y,color=marfil) {
  g.save();g.setLineDash([7,5]);linea(g,[[x1,y],[x2,y]],color,1.35);g.restore();
}

export function vibracion(f,k) {
  const t=Math.max(0,f-k);
  return f<k?0:Math.sin(t*.5)*Math.exp(-t*.13);
}

export function testigo(g,x,y,f,k) {
  const w=5.5+.42*vibracion(f,k);
  elipse(g,x,y,w,w,rojo,'#634f39',1.35);
  elipse(g,x,y,1.55,1.55,marfil);
}

export function instrumento(g,x,y,f,k,t) {
  const entrada=paso(k-23,k,f), giro=paso(t-7,t+5,f);
  g.save();g.translate(x+(1-entrada)*50,y-(1-entrada)*52);
  linea(g,[[0,38],[-33,118]],'#5f4a3b',6);
  linea(g,[[0,38],[32,118]],'#5f4a3b',6);
  linea(g,[[0,35],[4,120]],'#ae8250',6);
  linea(g,[[-2,40],[-31,115]],'#d9b88b',2);
  caja(g,-29,25,66,14,3,'#8c744d','#5a4738',1.8);
  caja(g,-21,2,45,25,4,'#c5a26a','#624b36',2);
  caja(g,-27,3,17,13,2,'#63877b','#493f36',1.55);
  caja(g,15+4*giro,4,32,12,3,'#766244','#4b3e35',1.6);
  tornillo(g,9,24,4);
  g.restore();
}

export function ficha(g,titulo,x,y,color=marfil) {
  texto(g,titulo,x,y,15,color,{font:'Archivo',align:'right'});
}

export function grafito(g,x,y,giro=.1) {
  g.save();g.translate(x,y);g.rotate(giro);
  recorte(g,'M0 0 L17 -13 L89 -65 L96 -56 L24 -4Z','#ad8054','#673f31',1.35,1,2);
  forma(g,'M0 0 L8 -6 L10 -2Z','#4b4033');
  linea(g,[[24,-8],[89,-59]],'#e6ae70',1.2);
  g.restore();
}
