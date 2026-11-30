// Unidades de dibujo para un teléfono de 360 × 640. La tinta se rasteriza a la resolución de salida.
export const tinta = '#24242a';
export const marfil = '#fff0ce';
export const clamp = (x, a=0, b=1) => Math.min(b, Math.max(a, x));
export const mix = (a,b,u) => a+(b-a)*u;
export function paso(a,b,t) { const u=clamp((t-a)/(b-a)); return u*u*(3-2*u); }
export function gesto(a,b,c,d,t) { return paso(a,b,t)*(1-paso(c,d,t)); }
export function local(g,x,y,s,rot,pinta) {
  g.save(); g.translate(x,y); g.rotate(rot); g.scale(s,s); pinta(); g.restore();
}
const formas = new Map();
export function forma(g,d,fill,stroke=null,w=1) {
  let p=formas.get(d);
  if (!p) {p=new Path2D(d); if(formas.size<550) formas.set(d,p);}
  if (fill) {g.fillStyle=fill;g.fill(p);}
  if (stroke) {g.strokeStyle=stroke;g.lineWidth=w;g.stroke(p);}
}
export function linea(g,pts,color,w=1) {
  g.beginPath();g.moveTo(pts[0][0],pts[0][1]);
  for(const [x,y] of pts.slice(1))g.lineTo(x,y);
  g.strokeStyle=color;g.lineWidth=w;g.stroke();
}
export function caja(g,x,y,w,h,r,fill,stroke=null,b=1) {
  g.beginPath();g.roundRect(x,y,w,h,r);
  if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=b;g.stroke();}
}
export function elipse(g,x,y,rx,ry,fill,stroke=null,b=1) {
  g.beginPath();g.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),0,0,2*Math.PI);
  if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=b;g.stroke();}
}
export function degradado(g,x,y,X,Y,...stops) {
  const a=g.createLinearGradient(x,y,X,Y);
  stops.forEach((color,i)=>a.addColorStop(i/(stops.length-1),color));return a;
}
export function texto(g,txt,x,y,size,color,{font='Trebuchet MS',weight='bold',align='center',outline=null,width=2,baseline='alphabetic',alpha=1}={}) {
  g.save();g.globalAlpha*=alpha;g.font=weight+' '+size+'px "'+font+'"';g.textAlign=align;g.textBaseline=baseline;
  if(outline){g.strokeStyle=outline;g.lineWidth=width;g.strokeText(txt,x,y);}
  g.fillStyle=color;g.fillText(txt,x,y);g.restore();
}
export function espaciado(g,txt,x,y,size,color,tracking=1.5,align='center',{font='Trebuchet MS',weight='bold',alpha=1}={}) {
  g.save();g.globalAlpha*=alpha;g.font=weight+' '+size+'px "'+font+'"';g.textBaseline='alphabetic';g.fillStyle=color;g.textAlign='left';
  const letters=[...txt], widths=letters.map(l=>g.measureText(l).width);
  const total=widths.reduce((a,b)=>a+b,0)+(letters.length-1)*tracking;
  let pos=x-(align==='center'?total/2:align==='right'?total:0);
  letters.forEach((l,i)=>{g.fillText(l,pos,y);pos+=widths[i]+tracking;});g.restore();
}
export function parrafo(g,txt,x,y,ancho,size,color,{font='Archivo',weight='normal',interlinea=1.38,align='left',maxLineas=99}={}) {
  g.save();g.font=weight+' '+size+'px "'+font+'"';g.textBaseline='alphabetic';g.fillStyle=color;g.textAlign=align;
  const palabras=txt.split(/\s+/).filter(Boolean),lineas=[];let actual='';
  for(const p of palabras){
    const prueba=actual?actual+' '+p:p;
    if(actual&&g.measureText(prueba).width>ancho){lineas.push(actual);actual=p;}
    else actual=prueba;
  }
  if(actual)lineas.push(actual);
  lineas.slice(0,maxLineas).forEach((l,i)=>g.fillText(l,x,y+i*size*interlinea));
  g.restore();
  return Math.min(lineas.length,maxLineas)*size*interlinea;
}
export function sombra(g,x,y,w,h,r=2,{dx=3,dy=5,color='#312a2440',blur=0}={}) {
  g.save();g.shadowColor=color;g.shadowOffsetX=dx;g.shadowOffsetY=dy;g.shadowBlur=blur;
  g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle='#000';g.fill();g.restore();
}
export function lineaCurva(g,pts,color,w=1) {
  g.beginPath();g.moveTo(pts[0][0],pts[0][1]);
  for(let i=1;i<pts.length-1;i++){
    const x=(pts[i][0]+pts[i+1][0])/2,y=(pts[i][1]+pts[i+1][1])/2;
    g.quadraticCurveTo(pts[i][0],pts[i][1],x,y);
  }
  const u=pts[pts.length-1];g.lineTo(u[0],u[1]);
  g.strokeStyle=color;g.lineWidth=w;g.stroke();
}
export function flecha(g,x1,y1,x2,y2,color,w=1.4,cabeza=6) {
  linea(g,[[x1,y1],[x2,y2]],color,w);
  const a=Math.atan2(y2-y1,x2-x1);
  g.beginPath();g.moveTo(x2,y2);
  g.lineTo(x2-cabeza*Math.cos(a-.42),y2-cabeza*Math.sin(a-.42));
  g.lineTo(x2-cabeza*Math.cos(a+.42),y2-cabeza*Math.sin(a+.42));
  g.closePath();g.fillStyle=color;g.fill();
}
export function tornillo(g,x,y,r=2) {
  elipse(g,x,y+.7,r,r,'#4b3931');elipse(g,x,y,r,r,degradado(g,x-r,y-r,x+r,y+r,'#ffdc94','#aa814c'));
  linea(g,[[x-r*.5,y+r*.5],[x+r*.5,y-r*.5]],'#75533a',.6);
}
export function marca(g,x,y,s,col) {
  local(g,x,y,s,0,()=>{forma(g,'M0 -10 L10 0 L0 10 L-10 0 Z',null,col,1);
    forma(g,'M-6 1 L-3 -2 L0 1 L4 -4 M-5 4 L-2 1 L1 4 L6 -1',null,col,1.35);});
}
export function azar(seed=9) {
  let n=seed;return ()=>{n=(1664525*n+1013904223)>>>0;return n/4294967296;};
}
let lienzo;
const capas=new Map();
export function configurar(fabrica) { lienzo=fabrica;capas.clear(); }
export function capa(clave,w,h,escala,pinta) {
  const id=clave+'/'+escala;
  if(!capas.has(id)){
    const c=lienzo(Math.ceil(w*escala),Math.ceil(h*escala));
    const ctx=c.getContext('2d');ctx.scale(escala,escala);ctx.lineJoin='round';ctx.lineCap='round';
    pinta(ctx);capas.set(id,c);
  }
  return capas.get(id);
}
export function papel(g,x,y,w,h,claro='#fff0cd',oscuro='#e3bd89') {
  caja(g,x+2,y+3,w,h,2,'#3b272456');caja(g,x+.8,y+1.6,w,h,2,'#b19772');
  caja(g,x,y,w,h,2,degradado(g,x,y,x+w,y+h,claro,claro,oscuro),'#958065',.7);
}
export function grano(g,w,h,fuerza=.1) {
  const tile=capa('grano',96,96,1,c=>{
    const a=azar(713);const d=c.createImageData(96,96);
    for(let i=0;i<d.data.length;i+=4){const v=a()<.48?19:255;
      d.data[i]=v;d.data[i+1]=v;d.data[i+2]=v;d.data[i+3]=Math.floor(a()*170);}
    c.putImageData(d,0,0);
  });
  g.save();g.globalAlpha*=fuerza;g.fillStyle=g.createPattern(tile,'repeat');g.fillRect(0,0,w,h);g.restore();
}
export function sueloMadera(g,w,h,seed=41) {
  caja(g,0,0,w,h,0,degradado(g,0,0,w,h,'#d1a16a','#af754e','#895136'));
  const rnd=azar(seed);
  for(let row=0;row<h;row+=52){
    g.fillStyle=row%104?'#582e2710':'#ffeca310';g.fillRect(0,row,w,52);
    linea(g,[[0,row],[w,row-.4]],'#5c3e35aa',1.6);
    linea(g,[[0,row+1.8],[w,row+1.5]],'#f3c39099',1);
    for(let j=0;j<13;j++){
      const y=row+3+rnd()*44,x=-50+rnd()*w,len=12+rnd()*98;
      g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+len*.3,y-3,x+len*.58,y+3,x+len,y-.6);
      g.strokeStyle=j%3?'#643b2929':'#ffdc9c44';g.lineWidth=.45+rnd()*.55;g.stroke();
    }
  }
  grano(g,w,h,.13);
}
