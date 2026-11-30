import {tinta,forma,linea,elipse,local,clamp} from './tinta.mjs';

export function dedos(g,x,y,s=1,ang=0) {
  local(g,x,y,s,ang,()=>{
    forma(g,'M-4 -1 Q-5 -4 -2 -5 L2 -6 Q4 -6 4 -4 Q4 -3 1 -2 L4 -3 Q6 -3 5 -1 L2 2 Q0 5 -3 3 Z',tinta);
  });
}
function ojo(g,x,y,o,dir,abajo,izq) {
  if(o==='alarma'){
    elipse(g,x,y,8.4,9.2,'#fffefd',tinta,2.2);
    elipse(g,x+clamp(dir*3.5,-3.7,3.7),y+2+abajo,2,2.3,tinta);
  }else if(o==='alegre'||o==='parpadeo'){
    forma(g,'M'+(x-5.8)+' '+(y+1)+' q5 -8.5 11.8 -.5',null,tinta,2.5);
  }else{
    const incl=o==='duda'?(izq?2.4:-2.8):izq?1:-.2;
    g.save();g.translate(x,y);g.rotate(incl*.075);
    elipse(g,dir*3.7,1.8+abajo*.38,2.6,3.15,tinta);
    forma(g,'M-6.6 -1 Q-.3 -2.5 6.5 -.4',null,tinta,2.8);g.restore();
  }
}
function cara(g,jefe,pose,t) {
  const {dir=0,abajo=1,ojos='calma',boca='sonrisa',inclinacion=0}=pose;
  g.save();g.rotate(inclinacion);
  forma(g,'M-33 -9 C-32 -27 -21 -35 -.5 -35 C19 -36 33 -28 35 -9 C38 13 25 31 5 33 C-13 36 -32 27 -35 10 Q-36 0 -33 -9 Z','#fffefe',tinta,2.65);
  if(jefe){
    forma(g,'M-35 0 Q-39 -10 -31 -24 Q-31 -32 -23 -36 Q-11 -45 5 -37 Q17 -34 28 -39 Q32 -31 26 -27 Q38 -29 34 -18 Q30 -13 22 -14 Q14 -13 7 -18 Q-2 -20 -6 -23 Q-13 -14 -23 -12 L-28 -2 Z','#403a3a',tinta,2);
    forma(g,'M-29 -24 Q-20 -36 -7 -32 Q-16 -31 -23 -19 Z M-34 -8 Q-32 -17 -26 -17 L-29 -5 Z','#b3a592');
    forma(g,'M-14 -33 Q-3 -37 9 -31 Q16 -28 23 -31',null,'#74685d',1.25);
  }else{
    forma(g,'M-33 -4 Q-39 -16 -28 -25 Q-16 -38 8 -30 L29 -22 Q38 -17 32 -8 Q25 -10 20 -16 Q13 -11 5 -13 L7 -18 Q-1 -13 -10 -13 L-9 -18 Q-16 -13 -23 -12 L-27 -2 Z','#453931',tinta,1.8);
    forma(g,'M-37 -17 Q-38 -35 -20 -42 Q-7 -49 11 -43 Q24 -41 30 -29 Q21 -25 -5 -24 L-28 -17 Z','#c98a44',tinta,2.1);
    forma(g,'M-31 -22 Q-24 -35 -10 -39 Q-3 -42 2 -41 Q-13 -39 -20 -24 Z','#e8b362');
    forma(g,'M1 -42 Q15 -38 18 -27',null,'#865c38',1);
    forma(g,'M-34 -21 Q-6 -31 31 -29 Q39 -30 42 -27 Q41 -24 29 -23 Q3 -23 -28 -15 Q-33 -15 -34 -21 Z','#895936',tinta,1.7);
    forma(g,'M-25 -20 Q0 -27 27 -26',null,'#f1bd74',1);
    elipse(g,-9,-43,3.4,1.8,'#885d3e',tinta,.8);
  }
  const blink=(t+(jefe?.64:1.64))%4.17;
  const exp=ojos==='calma'&&blink<.10?'parpadeo':ojos;
  const offset=dir*3.5;
  for(const [j,x] of [-10.3,11.3].entries()){
    const X=x+offset,Y=2+abajo*.6;
    const Yc=Y-(exp==='alarma'?14:10)-(ojos==='duda'&&j===1?3:0);
    g.save();g.translate(X,Yc);g.rotate((j?-1:1)*(exp==='alarma'?-.10:ojos==='duda'?.28:.05));
    forma(g,'M-6 .4 Q-2 -4.7 4.6 -2.1 L6.4 .1 Q2.5 -.8 -5.5 1 Z',tinta);g.restore();
    ojo(g,X,Y,exp,dir,abajo,j===0);
  }
  g.save();g.translate(offset*.8,0);
  if(boca==='asombro'){
    forma(g,'M-5 17 Q-1 14 4.5 16 Q8 18 5 24 Q2 29 -3 25 Q-8 21 -5 17 Z','#402c30',tinta,1.5);
    forma(g,'M-3 23 Q0 20.5 4.2 23 Q1 27 -2 25 Z','#df8d82');
  }else if(boca==='preocupada')forma(g,'M-5 21 Q.2 13 6.5 20',null,tinta,2.25);
  else if(boca==='feliz'){
    forma(g,'M-7.5 16 Q0 20.5 8.6 15 Q6.6 26 -.2 26 Q-6 25 -7.5 16 Z','#462f33',tinta,1.5);
    forma(g,'M-5.8 18 Q.1 20 6.3 17.7 Q3 21 -2 20.8 Z','#fff6e0');
  }else if(boca==='recta')forma(g,'M-5 20 q5 -1 10 -.1',null,tinta,2);
  else forma(g,'M-5 17.5 Q.5 23.4 7.3 16.7',null,tinta,2.25);
  g.restore();g.restore();
}
// Las muñecas se indican en el mismo espacio del plano que el objeto. Los pies conservan su apoyo.
export function actor(g,p,t) {
  const {x,y,s=1,jefe=false,lean=0,bob=0,pasoPie=0,sombra=true}=p;
  const norm=pt=>[(pt[0]-x)/s,(pt[1]-y)/s];
  const mi=p.izq?norm(p.izq):[-26,88],md=p.der?norm(p.der):[26,88];
  local(g,x,y,s,0,()=>{
    if(sombra)elipse(g,1,145,36,4.4,'#34312e30');
    const rest=Math.sin(t*2.65+(jefe?1.5:0))*.6;
    const B=bob+rest,H=lean*.43;
    linea(g,[[H-7,89+B],[-12+pasoPie*.35,118],[-18+pasoPie,143]],tinta,2.95);
    linea(g,[[H+7,89+B],[13-lean*.18,115],[17,143]],tinta,2.95);
    forma(g,'M'+(-18+pasoPie)+' 140 q0 2 -4 2 l-2 1 q-2 2 1 3 l7 -1 .5 -5 Z',tinta);
    forma(g,'M15.3 141 q2 1 6.6 2 q4 1 1.5 3 l-8 -.5 -1 -4 Z',tinta);
    g.save();g.translate(H,B);
    if(jefe){
      forma(g,'M-11 30 Q-19 32 -23 54 L-17 61 L-15 87 Q0 92 16 86 L17 60 L23 54 Q21 36 12 31 Z','#f4e8cd',tinta,1.8);
      forma(g,'M-12 32 L-6 36 L1 52 L9 33 L14 32 Q11 54 18 86 L7 92 L1 87 L-8 91 L-18 85 Q-14 61 -12 32 Z','#813f40',tinta,1.45);
      forma(g,'M-9 33 L-2 47 L0 43 L-2 36 L1 33 L4 36 L3 42 L5 46 L9 34', '#b67848','#59403b',.6);
      forma(g,'M-12 35 L-9 54 L-4 58 L-7 64 L1 73 M11 35 L9 54 L5 59 M2 54 L2 84',null,'#bb7570',.9);
      for(const yy of [68,76,83])elipse(g,3,yy,1.15,1.15,'#e2b877');
      forma(g,'M-14 66 Q-8 78 -.5 67',null,'#dcb375',.85);
      linea(g,[[7,62],[14,60]],'#f2d6b3',1.6);
    }else{
      forma(g,'M-12 30 Q-20 32 -23 53 L-17 59 L-15 88 Q0 91 17 87 L17 59 L23 53 Q20 35 12 31 Z','#f2e6c9',tinta,1.8);
      forma(g,'M-11 31 L-6 32 L-6 43 Q0 45 7 43 L8 31 L13 32 L13 48 L18 86 Q0 94 -18 86 L-13 48 Z','#367a6a',tinta,1.5);
      forma(g,'M-9 63 Q0 65 9 62 L8 73 Q0 77 -8 73 Z',null,'#a7bf9c',.8);
      for(const xx of [-9,10])elipse(g,xx,44,1.5,1.5,'#e6b569','#725c41',.4);
      forma(g,'M-15 84 Q0 88 15 84',null,'#99b799',.8);
    }
    g.restore();
    for(const [side,hand,bend] of [[-1,mi,p.codoI],[1,md,p.codoD]]){
      const sx=H+side*19,sy=54+B;
      const c=bend?norm(bend):[(sx+hand[0])*.5+side*(Math.abs(hand[0]-sx)>24?1.2:5),Math.max(sy+9,(sy+hand[1])*.5+7)];
      linea(g,[[sx,sy],c,hand],tinta,3.0);
      elipse(g,hand[0],hand[1],3.5,3.25,tinta);
    }
    g.save();g.translate(lean,B+Math.sin(t*2.1)*.32);cara(g,jefe,p,t);g.restore();
  });
}
