// Definición de los pinceles. Cada uno pinta "toques" (dabs) a lo largo del trazo.
import {canvas,hex2rgb,rgb2hsv,hsv2hex,rnd,clamp} from './util.js';
const cache=new Map();
function punta(tipo,size,color){
  const s=Math.max(1,Math.round(size)),k=tipo+s+color;let c=cache.get(k);if(c)return c;
  if(cache.size>240)cache.clear();
  c=canvas(s+4,s+4);const x=c.getContext('2d'),r=s/2,m=c.width/2;x.fillStyle=color;
  if(tipo==='duro'){x.beginPath();x.arc(m,m,r,0,7);x.fill()}
  else if(tipo==='suave'){const[a,b,d]=hex2rgb(color),g=x.createRadialGradient(m,m,0,m,m,r);g.addColorStop(0,`rgba(${a},${b},${d},1)`);g.addColorStop(.5,`rgba(${a},${b},${d},.45)`);g.addColorStop(1,`rgba(${a},${b},${d},0)`);x.fillStyle=g;x.fillRect(0,0,c.width,c.height)}
  else if(tipo.startsWith('grano')){const dens=+tipo.slice(5)/100,p=Math.max(1,s/26);for(let j=-r;j<r;j+=p)for(let i=-r;i<r;i+=p){const d=Math.hypot(i,j)/r;if(d<1&&Math.random()<dens*(1.15-d*.7)){x.globalAlpha=rnd(.35,1);x.fillRect(m+i,m+j,p*1.3,p*1.3)}}}
  else if(tipo==='cerdas'){const[H,S,V]=rgb2hsv(...hex2rgb(color));for(let i=0;i<Math.max(8,s*.9);i++){const a=rnd(6.283),d=Math.sqrt(Math.random())*r;x.globalAlpha=rnd(.35,.9);x.fillStyle=hsv2hex(H+rnd(-7,7),clamp(S+rnd(-.12,.12),0,1),clamp(V+rnd(-.14,.14),0,1));x.beginPath();x.arc(m+Math.cos(a)*d,m+Math.sin(a)*d,Math.max(.7,s*.035),0,7);x.fill()}}
  cache.set(k,c);return c}
const tinta=(t)=>(x,p)=>{const c=punta(t,p.s,p.color);x.drawImage(c,p.x-c.width/2,p.y-c.height/2)};
const giro=t=>(x,p)=>{const c=punta(t+'',p.s,p.color);x.save();x.translate(p.x,p.y);x.rotate(rnd(6.28));x.drawImage(c,-c.width/2,-c.height/2);x.restore()};
export function estrella(x,cx,cy,r,n=5,q=.45){x.beginPath();for(let i=0;i<n*2;i++){const a=i*Math.PI/n-Math.PI/2,d=i%2?r*q:r;x.lineTo(cx+Math.cos(a)*d,cy+Math.sin(a)*d)}x.closePath()}
export function corazon(x,cx,cy,r){x.beginPath();x.moveTo(cx,cy+r*.9);x.bezierCurveTo(cx-r*1.5,cy-r*.1,cx-r*.75,cy-r*1.15,cx,cy-r*.35);x.bezierCurveTo(cx+r*.75,cy-r*1.15,cx+r*1.5,cy-r*.1,cx,cy+r*.9);x.closePath()}
const arco=d=>hsv2hex(d*.6,.8,1);
// sep: separación entre toques (en tamaños) · alfa: opacidad del trazo · flujo: opacidad de cada toque · nivel: 0 peques,1 explora,2 pro
export const PINCELES={
  lapiz:{n:'Lápiz',i:'pencil-simple',t:6,sep:.18,alfa:.92,nivel:0,toque:(x,p)=>{x.globalAlpha=.62*p.pr;giro('grano85')(x,p);x.globalAlpha=1}},
  cera:{n:'Cera',i:'pencil-simple',t:28,sep:.12,alfa:.95,nivel:0,toque:(x,p)=>{x.globalAlpha=.42;giro('grano42')(x,p);x.globalAlpha=1}},
  rotu:{n:'Rotulador',i:'pen',t:16,sep:.1,alfa:1,nivel:0,toque:tinta('duro')},
  pincel:{n:'Pincel',i:'paint-brush',t:30,sep:.06,alfa:1,nivel:0,vel:true,toque:tinta('duro')},
  acuarela:{n:'Acuarela',i:'drop-half',t:60,sep:.09,alfa:.75,nivel:1,toque:(x,p)=>{x.globalAlpha=.1;const c=punta('suave',p.s*rnd(.85,1.25),p.color);x.drawImage(c,p.x-c.width/2+rnd(-p.s,p.s)*.08,p.y-c.height/2+rnd(-p.s,p.s)*.08);x.globalAlpha=.035;const d=punta('duro',p.s*rnd(.6,.95),p.color);x.drawImage(d,p.x-d.width/2,p.y-d.height/2);x.globalAlpha=1}},
  oleo:{n:'Óleo',i:'paint-brush-broad',t:44,sep:.05,alfa:1,nivel:1,toque:(x,p)=>{const c=punta('cerdas',p.s,p.color);x.save();x.translate(p.x,p.y);x.rotate(p.ang||0);x.globalAlpha=.55;x.drawImage(c,-c.width/2,-c.height/2);x.restore()}},
  tiza:{n:'Tiza',i:'wind',t:34,sep:.16,alfa:.9,nivel:1,toque:(x,p)=>{x.globalAlpha=.3;giro('grano22')(x,p);x.globalAlpha=1}},
  spray:{n:'Spray',i:'spray-bottle',t:70,sep:.12,alfa:1,nivel:0,quieto:true,toque:(x,p)=>{x.fillStyle=p.color;const n=8+p.s*.22;for(let i=0;i<n;i++){const a=rnd(6.28),d=Math.pow(Math.random(),.6)*p.s/2,r=rnd(.6,1.8);x.globalAlpha=rnd(.3,.9);x.fillRect(p.x+Math.cos(a)*d,p.y+Math.sin(a)*d,r,r)}x.globalAlpha=1}},
  aero:{n:'Aerógrafo',i:'wind',t:90,sep:.07,alfa:1,nivel:2,quieto:true,toque:(x,p)=>{x.globalAlpha=.07;tinta('suave')(x,p);x.globalAlpha=1}},
  fluor:{n:'Fluorescente',i:'highlighter',t:34,sep:.06,alfa:.42,mezcla:'multiply',nivel:1,toque:(x,p)=>{x.fillStyle=p.color;x.fillRect(p.x-p.s*.16,p.y-p.s/2,p.s*.32,p.s)}},
  pluma:{n:'Caligrafía',i:'pen-nib',t:26,sep:.035,alfa:1,nivel:1,toque:(x,p)=>{x.save();x.translate(p.x,p.y);x.rotate(-.72);x.fillStyle=p.color;x.fillRect(-p.s/2,-p.s*.07,p.s,Math.max(1.4,p.s*.14));x.restore()}},
  neon:{n:'Neón',i:'lightning',t:22,sep:.12,alfa:1,nivel:0,toque:(x,p)=>{x.globalAlpha=.16;const c=punta('suave',p.s*2.4,p.color);x.drawImage(c,p.x-c.width/2,p.y-c.height/2);x.globalAlpha=1},encima:(x,p)=>{const c=punta('duro',p.s*.3,'#ffffff');x.drawImage(c,p.x-c.width/2,p.y-c.height/2)}},
  arco:{n:'Arcoíris',i:'rainbow',t:30,sep:.08,alfa:1,nivel:0,toque:(x,p)=>{x.fillStyle=arco(p.d);x.beginPath();x.arc(p.x,p.y,p.s/2,0,7);x.fill()}},
  brillo:{n:'Purpurina',i:'sparkle',t:50,sep:.3,alfa:1,nivel:0,toque:(x,p)=>{const[H]=rgb2hsv(...hex2rgb(p.color));for(let i=0;i<4;i++){x.fillStyle=hsv2hex(H+rnd(-28,28),rnd(.15,.8),1);estrella(x,p.x+rnd(-.5,.5)*p.s,p.y+rnd(-.5,.5)*p.s,rnd(.04,.14)*p.s+1,4,.3);x.fill()}}},
  estrellas:{n:'Estrellas',i:'star',t:44,sep:1,alfa:1,nivel:0,toque:(x,p)=>{x.fillStyle=p.color;estrella(x,p.x+rnd(-.2,.2)*p.s,p.y+rnd(-.2,.2)*p.s,p.s*rnd(.25,.55));x.fill()}},
  corazones:{n:'Corazones',i:'heart',t:44,sep:1,alfa:1,nivel:0,toque:(x,p)=>{x.fillStyle=p.color;corazon(x,p.x+rnd(-.2,.2)*p.s,p.y+rnd(-.2,.2)*p.s,p.s*rnd(.22,.5));x.fill()}},
  burbujas:{n:'Burbujas',i:'circles-three',t:50,sep:.7,alfa:1,nivel:1,toque:(x,p)=>{const r=p.s*rnd(.12,.5),X=p.x+rnd(-.5,.5)*p.s,Y=p.y+rnd(-.5,.5)*p.s;x.strokeStyle=p.color;x.fillStyle=p.color;x.lineWidth=Math.max(1.5,r*.14);x.globalAlpha=.2;x.beginPath();x.arc(X,Y,r,0,7);x.fill();x.globalAlpha=1;x.stroke();x.fillStyle='#fff';x.beginPath();x.arc(X-r*.35,Y-r*.35,r*.2,0,7);x.fill()}},
  hierba:{n:'Hierba y pelo',i:'plant',t:60,sep:.12,alfa:1,nivel:1,toque:(x,p)=>{const[H,S,V]=rgb2hsv(...hex2rgb(p.color));x.strokeStyle=hsv2hex(H+rnd(-10,10),S,clamp(V*rnd(.7,1.15),0,1));x.lineWidth=Math.max(1,p.s*.04);x.lineCap='round';x.beginPath();x.moveTo(p.x,p.y);x.quadraticCurveTo(p.x+rnd(-.1,.1)*p.s,p.y-p.s*.5,p.x+rnd(-.35,.35)*p.s,p.y-p.s*rnd(.6,1));x.stroke()}},
  puntos:{n:'Puntitos',i:'dots-three-outline',t:22,sep:1.7,alfa:1,nivel:1,toque:tinta('duro')},
  pixel:{n:'Píxel',i:'grid-four',t:20,sep:.25,alfa:1,nivel:2,toque:(x,p)=>{const s=Math.max(2,Math.round(p.s));x.fillStyle=p.color;x.fillRect(Math.floor(p.x/s)*s,Math.floor(p.y/s)*s,s,s)}},
  redes:{n:'Telaraña',i:'scribble-loop',t:60,sep:.12,alfa:1,nivel:2,red:true,toque:(x,p)=>{x.strokeStyle=p.color;x.lineWidth=1;const h=p.hist;h.push([p.x,p.y]);x.globalAlpha=.75;x.beginPath();if(h.length>1){x.moveTo(...h[h.length-2]);x.lineTo(p.x,p.y)}x.stroke();x.globalAlpha=.13;const R=p.s*2;for(const q of h){const d=(q[0]-p.x)**2+(q[1]-p.y)**2;if(d<R*R&&d>30){x.beginPath();x.moveTo(p.x,p.y);x.lineTo(...q);x.stroke()}}x.globalAlpha=1}},
  goma:{n:'Goma',i:'eraser',t:50,sep:.08,alfa:1,nivel:0,borra:true,toque:tinta('duro')},
};
