// Dibujos que se fabrican solos: une los puntos, colorea por números, laberintos y palabras con dibujo.
import {canvas,svgImg} from './util.js';
const TINTA='#1e1230';
export const azar=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const lienzo=(w,hh)=>{const c=canvas(w,hh),x=c.getContext('2d');x.strokeStyle=x.fillStyle=TINTA;x.lineWidth=7;x.lineCap=x.lineJoin='round';return[c,x]};
// Solo el borde de fuera: se repasa y se vacía por dentro, porque algunas letras tienen trozos que se cruzan
export function silueta(x,t,a,b){x.save();x.lineWidth=18;x.strokeText(t,a,b);x.globalCompositeOperation='destination-out';x.fillText(t,a,b);x.restore()}
/* ---- Une los puntos: esquinas en un cuadro de 100 × 100, en orden ---- */
export const PUNTOS={
 'Triángulo':'50 12 88 82 12 82','Cuadrado':'18 18 82 18 82 82 18 82','Casa':'50 10 90 46 78 46 78 88 22 88 22 46 10 46','Estrella':'50 6 61 38 95 38 68 58 78 92 50 72 22 92 32 58 5 38 39 38',
 'Barco':'42 8 84 50 58 50 58 64 94 64 80 88 20 88 6 64 42 64','Rayo':'60 6 22 54 46 54 36 94 80 40 56 40','Pez':'8 50 24 32 44 26 62 36 72 46 92 28 86 50 92 72 72 54 62 64 44 74 24 68',
 'Corona':'10 82 6 30 28 52 50 16 72 52 94 30 90 82','Árbol':'50 6 70 30 60 30 80 54 68 54 90 78 57 78 57 94 43 94 43 78 10 78 32 54 20 54 40 30 30 30','Diamante':'28 16 72 16 92 40 50 92 8 40',
 'Cohete':'50 4 64 22 68 50 86 70 86 90 64 78 50 94 36 78 14 90 14 70 32 50 36 22','Gato':'20 10 36 28 64 28 80 10 86 46 80 70 62 86 38 86 20 70 14 46','Corazón':'50 90 24 68 8 44 12 22 30 12 44 18 50 30 56 18 70 12 88 22 92 44 76 68',
 'Seta':'8 50 14 30 30 16 50 10 70 16 86 30 92 50 64 50 60 66 66 90 34 90 40 66 36 50','Dinosaurio':'6 26 16 16 30 18 36 32 44 44 60 38 76 44 86 58 96 78 80 68 76 90 66 90 64 72 48 72 46 90 36 90 32 62 24 38 8 36','Mariposa':'50 30 66 10 88 12 92 34 74 48 86 62 82 84 64 86 50 64 36 86 18 84 14 62 26 48 8 34 12 12 34 10'};
export function puntos(k){const[c,x]=lienzo(1000,1000),n=PUNTOS[k].split(' ').map(Number),P=[];for(let i=0;i<n.length;i+=2)P.push([90+n[i]*8.2,90+n[i+1]*8.2]);const mx=P.reduce((s,p)=>s+p[0],0)/P.length,my=P.reduce((s,p)=>s+p[1],0)/P.length;x.textAlign='center';x.textBaseline='middle';x.font='800 44px "Baloo 2"';
  P.forEach(([a,b],i)=>{x.beginPath();x.arc(a,b,i?11:15,0,7);x.fill();const d=Math.hypot(a-mx,b-my)||1;x.fillText(i+1,a+(a-mx)/d*44,b+(b-my)/d*44+3)});return c}
/* ---- Colorea por números: [forma, color, x, y] en un cuadro de 100 × 70 ---- */
const o=(x,y,rx,ry=rx)=>`M${x-rx} ${y}a${rx} ${ry} 0 1 0 ${2*rx} 0a${rx} ${ry} 0 1 0 ${-2*rx} 0z`,q=(x,y,w,h)=>`M${x} ${y}h${w}v${h}h${-w}z`;
const TINTES={r:['#e5243b'],n:['#ff7a1a'],a:['#ffc81e'],v:['#17a34a'],z:['#2f9bea'],m:['#7a3ff2'],k:['#ff9ec4'],c:['#8a5230'],g:['#a9a4b8']};
export const NUMEROS={
 'La casita':['azvrc',[q(0,0,100,46),1,12,12],[o(84,13,9),2,84,13],[q(0,46,100,14),3,10,53],[q(32,30,36,28),2,40,42],['M26 32L50 10L74 32z',4,50,24],[q(52,40,10,18),5,57,49]],
 'El pez':['znak',[q(0,0,100,60),1,8,10],['M66 32L88 16V48z',2,80,32],[o(44,32,26,17),3,48,24],['M40 32L52 44H34z',2,42,40],[o(28,28,5),4,28,28],[o(84,8,4),4,84,8]],
 'El velero':['zarc',[q(0,0,100,44),1,10,10],['M50 6V40H26z',2,42,31],['M54 10V40H78z',3,61,32],['M20 43H82L72 56H30z',4,50,50],[o(88,10,7),2,88,10]],
 'El cohete':['mraz',[q(0,0,100,60),1,8,8],['M36 34L22 52H38z',2,32,46],['M64 34L78 52H62z',2,68,46],['M50 2C64 14 66 34 62 50H38C34 34 36 14 50 2z',4,50,44],[o(50,24,8),3,50,24],['M42 50H58L50 60z',2,50,54]],
 'La flor':['zkavc',[q(0,0,100,46),1,8,8],[q(0,46,100,14),5,10,53],[q(47,34,6,24),4,50,47],[o(50,10,9),2,50,8],[o(64,21,9),2,66,21],[o(36,21,9),2,34,21],[o(58,35,9),2,60,37],[o(42,35,9),2,40,37],[o(50,23,8),3,50,23]],
 'El helado':['kcarz',[q(0,0,100,60),5,8,8],['M34 32L50 58L66 32z',2,50,41],[o(40,26,12),1,37,26],[o(60,26,12),3,63,26],[o(50,15,12),4,50,15]],
 'El castillo':['zgrav',[q(0,0,100,48),1,8,10],[q(0,48,100,12),5,8,54],[q(30,24,40,32),2,39,36],[q(18,18,16,38),2,26,38],[q(66,18,16,38),2,74,38],['M15 18L26 4L37 18z',3,26,13],['M63 18L74 4L85 18z',3,74,13],['M43 56V42a7 7 0 0 1 14 0V56z',4,50,48]],
 'La mariposa':['zmkac',[q(0,0,100,60),1,8,30],['M48 28C30 -2 6 4 14 24C18 36 36 34 48 30z',2,24,18],['M52 28C70 -2 94 4 86 24C82 36 64 34 52 30z',2,76,18],['M48 32C32 34 20 42 28 52C36 60 46 46 48 36z',3,34,46],['M52 32C68 34 80 42 72 52C64 60 54 46 52 36z',3,66,46],[o(50,31,4,18),5,50,32]],
 'El robot':['zgaru',[q(0,0,100,60),1,8,8],[q(32,30,36,26),2,37,50],[q(36,8,28,20),2,50,24],[o(43,15,4),3,43,15],[o(57,15,4),3,57,15],[q(42,36,16,12),4,50,42],[q(20,32,10,20),5,25,42],[q(70,32,10,20),5,75,42]],
 'La granja feliz':['zavnr',[q(0,0,100,40),1,8,8],[q(0,40,100,20),3,8,50],[o(61,11,7),2,61,11],['M20 40V24L36 12L52 24V56H20z',5,28,32],[q(30,40,12,16),2,36,48],[q(72,34,6,20),4,75,46],[o(75,28,10),3,75,27]]};
TINTES.u=['#36c5d8'];
export function numeros(k){const[c,x]=lienzo(1000,700),[pal,...Z]=NUMEROS[k];x.scale(10,10);x.lineWidth=.75;x.save();x.beginPath();x.rect(.5,.5,99,59.2);x.clip();
  for(const[d]of Z){const p=new Path2D(d);x.save();x.globalCompositeOperation='destination-out';x.fill(p);x.restore();x.stroke(p)}x.restore();x.strokeRect(.5,.5,99,59.2);
  x.textAlign='center';x.textBaseline='middle';x.font='700 5.400px "Baloo 2"';
  // El 4 se dibuja abierto: así el bote no deja un huequecito blanco dentro
  const num=(n,a,b)=>{if(n!==4)return x.fillText(n,a,b+.4);x.save();x.lineWidth=.8;x.beginPath();x.moveTo(a-1.4,b-1.8);x.lineTo(a-1.4,b+.4);x.lineTo(a+1.5,b+.4);x.moveTo(a+.7,b-1);x.lineTo(a+.7,b+1.9);x.stroke();x.restore()};
  for(const[,n,a,b]of Z)num(n,a,b);
  [...pal].forEach((t,i)=>{const a=50+(i-(pal.length-1)/2)*18;x.fillStyle=TINTES[t][0];x.beginPath();x.arc(a+3,65,3.4,0,7);x.fill();x.lineWidth=.5;x.stroke();x.fillStyle=TINTA;num(i+1,a-4,65)});return c}
/* ---- Laberintos: siempre tienen un único camino ---- */
const PAREJAS=[['1F42D','1F9C0'],['1F430','1F955'],['1F41D','1F33B'],['1F435','1F34C'],['1F680','1F31B'],['1F436','1F9B4'],['1F43B','1F36F'],['1F697','1F3E0'],['1F9DA','1F3F0'],['1F433','1F41F'],['1F43C','1F331'],['1F419','1F41A'],['1F9D9','1F52E'],['1F984','1F308'],['1F996','1F30B'],['1F42D','1F382']];
export const LABERINTOS=PAREJAS.length;
export async function laberinto(i,busca){const r=azar(i*131+7),n=4+Math.round(i*.62),[c,x]=lienzo(1000,1000),m=110,s=(1000-2*m)/n,V=new Uint8Array(n*n),M=Array.from({length:n*n},()=>[1,1]);/* paredes: derecha y abajo */const pila=[0];V[0]=1;
  while(pila.length){const p=pila.at(-1),X=p%n,Y=p/n|0,L=[];if(X&&!V[p-1])L.push(p-1);if(X<n-1&&!V[p+1])L.push(p+1);if(Y&&!V[p-n])L.push(p-n);if(Y<n-1&&!V[p+n])L.push(p+n);if(!L.length){pila.pop();continue}const q=L[r()*L.length|0];if(q===p+1)M[p][0]=0;else if(q===p-1)M[q][0]=0;else if(q===p+n)M[p][1]=0;else M[q][1]=0;V[q]=1;pila.push(q)}
  x.lineWidth=Math.max(7,13-n*.4);x.beginPath();x.moveTo(m+s,m);x.lineTo(1000-m,m);x.lineTo(1000-m,1000-m-s);x.moveTo(m,m+s);x.lineTo(m,1000-m);x.lineTo(1000-m-s,1000-m);
  M.forEach(([a,b],p)=>{const X=m+(p%n)*s,Y=m+(p/n|0)*s;if(a&&p%n<n-1){x.moveTo(X+s,Y);x.lineTo(X+s,Y+s)}if(b&&(p/n|0)<n-1){x.moveTo(X,Y+s);x.lineTo(X+s,Y+s)}});x.stroke();
  const[a,b]=PAREJAS[i],t=130;for(const[id,X,Y]of[[a,0,0],[b,1000-t,1000-t]]){const g=busca(id);if(g)x.drawImage(await svgImg(g,300),X,Y,t,t)}return c}
/* ---- Palabras con su dibujo, para repasar ---- */
export const PALABRAS={SOL:'1F31E',LUNA:'1F31B',GATO:'1F431',PERRO:'1F436',CASA:'1F3E0',OSO:'1F43B',PEZ:'1F41F',FLOR:'1F33C',PATO:'1F986',VACA:'1F42E',RANA:'1F438',LEÓN:'1F981',BÚHO:'1F989',UVAS:'1F347',PERA:'1F350',FRESA:'1F353',PAN:'1F35E',TARTA:'1F382',COCHE:'1F697',TREN:'1F682',BARCO:'26F5',AVIÓN:'2708',GLOBO:'1F388',REGALO:'1F381',ROBOT:'1F916',DRAGÓN:'1F409',ÁRBOL:'1F333',NUBE:'1F327',ABEJA:'1F41D',PULPO:'1F419',ZORRO:'1F98A',CORONA:'1F451'};
export async function palabra(k,busca){const[c,x]=lienzo(1400,1000),g=busca(PALABRAS[k]);if(g)x.drawImage(await svgImg(g,900),410,-10,580,580);x.textAlign='center';let f=400;do{f-=10;x.font=`800 ${f}px "Baloo 2"`}while(x.measureText(k).width>1280);silueta(x,k,700,900);return c}
