// Biblioteca de dibujos: buscar, elegir, crear mandalas/letras/escenas y añadir dibujos de internet.
import {h,btn,ico,canvas,svgImg,loadImg,store,sfx,say,modal,toast,dbAll,dbPut,dbDel,cBlob,blobData,uid,app,sys,confirmar,pick,savePerfil} from './util.js';
import {aLineas,trazaForma,FORMAS} from './motor.js';
import {estrella} from './pinceles.js';
import {azar,lienzo,puntos,PUNTOS,numeros,NUMEROS,laberinto,LABERINTOS,palabra,PALABRAS,silueta} from './pasatiempos.js';
let D;export async function cargarBiblioteca(){D=await(await fetch('assets/biblioteca.json')).json();return D}
const busca1=id=>D.items.find(i=>i.id.slice(i.id.indexOf('-')+1)===id)?.svg;

function mandala(seed){const[c,x]=lienzo(1000,1000),r=azar(seed*97+5),n=[6,8,10,12,16][r()*5|0];x.translate(500,500);x.lineWidth=5;let R=40+r()*25;
  x.beginPath();x.arc(0,0,R,0,7);x.stroke();if(r()>.4){x.beginPath();x.arc(0,0,R*.5,0,7);x.stroke()}
  while(R<440){const g=Math.min(480-R,55+r()*75),t=r()*6|0,m=n*(R>230&&r()>.45?2:1),A=Math.PI*2/m;
    for(let i=0;i<m;i++){x.save();x.rotate(i*A);const w=Math.sin(A/2)*(R+g*.4)*.94;x.beginPath();
      if(t===0){x.moveTo(0,-R);x.bezierCurveTo(-w*1.25,-R-g*.45,-w*.35,-R-g*.8,0,-R-g);x.bezierCurveTo(w*.35,-R-g*.8,w*1.25,-R-g*.45,0,-R);x.moveTo(0,-R-g*.2);x.bezierCurveTo(-w*.5,-R-g*.45,-w*.2,-R-g*.65,0,-R-g*.75);x.bezierCurveTo(w*.2,-R-g*.65,w*.5,-R-g*.45,0,-R-g*.2)}
      else if(t===1){const q=Math.min(w*.86,g*.44);x.arc(0,-R-g/2,q,0,7);if(q>16){x.moveTo(q*.5,-R-g/2);x.arc(0,-R-g/2,q*.5,0,7)}}
      else if(t===2){x.moveTo(-w,-R*Math.cos(A/2)-3);x.lineTo(0,-R-g);x.lineTo(w,-R*Math.cos(A/2)-3);x.moveTo(0,-R-g*.72);x.lineTo(-w*.42,-R-g*.12);x.lineTo(w*.42,-R-g*.12);x.closePath()}
      else if(t===3){x.moveTo(-w,-R);x.bezierCurveTo(-w,-R-g*1.3,w,-R-g*1.3,w,-R)}
      else if(t===4){x.moveTo(0,-R-g*.95);x.lineTo(w*.6,-R-g*.5);x.lineTo(0,-R-g*.05);x.lineTo(-w*.6,-R-g*.5);x.closePath()}
      else{const q=Math.min(w*.8,g*.4);x.save();x.translate(0,-R-g/2);trazaForma(x,'corazon',{x:-q,y:-q},{x:q,y:q});x.restore()}
      x.stroke();x.restore()}
    R+=g;x.beginPath();x.arc(0,0,R,0,7);x.stroke();if(r()>.55&&R<450){R+=16;x.beginPath();x.arc(0,0,R,0,7);x.stroke()}}
  return c}
function letra(t,modo){const[c,x]=lienzo(1000,1000);x.textAlign='center';x.textBaseline='alphabetic';let f=t.length>2?420:760;x.font=`800 ${f}px "Baloo 2"`;while(x.measureText(t).width>880){f-=20;x.font=`800 ${f}px "Baloo 2"`}const m=x.measureText(t),y=500+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;silueta(x,t,500,y);return c}
function forma(k){const[c,x]=lienzo(1000,1000);x.lineWidth=9;trazaForma(x,k,{x:140,y:140},{x:860,y:860});x.stroke();return c}
const CAMINOS={'Rectas':x=>{for(let i=0;i<5;i++){x.moveTo(90,180+i*160);x.lineTo(910,180+i*160)}},'Olas':x=>{for(let i=0;i<4;i++){const y=200+i*200;x.moveTo(90,y);for(let k=0;k<5;k++)x.bezierCurveTo(90+k*164+41,y-90,90+k*164+41,y-90,90+k*164+82,y),x.bezierCurveTo(90+k*164+123,y+90,90+k*164+123,y+90,90+k*164+164,y)}},'Zigzag':x=>{for(let i=0;i<4;i++){const y=250+i*190;x.moveTo(90,y);for(let k=1;k<=10;k++)x.lineTo(90+k*82,y-(k%2)*130)}},'Lazos':x=>{for(let i=0;i<3;i++){const y=250+i*260;for(let t=0;t<=400;t++){const a=t/400*Math.PI*10-Math.PI/2,X=130+t/400*740+Math.cos(a)*70,Y=y-Math.sin(a)*85;x[t?'lineTo':'moveTo'](X,Y)}}},'Espiral':x=>{for(let t=0;t<=700;t++){const a=t/700*Math.PI*10,r=20+t/700*420;x[t?'lineTo':'moveTo'](500+Math.cos(a)*r,500+Math.sin(a)*r)}},'Almenas':x=>{for(let i=0;i<4;i++){const y=250+i*190;x.moveTo(90,y);for(let k=0;k<5;k++){const X=90+k*164;x.lineTo(X,y-110);x.lineTo(X+82,y-110);x.lineTo(X+82,y);x.lineTo(X+164,y)}}},'Puentes':x=>{for(let i=0;i<4;i++){const y=270+i*190;x.moveTo(90,y);for(let k=0;k<5;k++)x.arc(172+k*164,y,82,Math.PI,0)}},'Laberinto':x=>{for(let k=0;k<9;k++){const a=70+k*48,b=930-k*48;if(a>=b)break;x.moveTo(a,a+48);x.lineTo(a,b);x.lineTo(b,b);x.lineTo(b,a);x.lineTo(a+48,a)}},
 'Montañas':x=>{for(let i=0;i<4;i++){const y=260+i*200;x.moveTo(90,y);for(let k=0;k<4;k++)x.lineTo(90+k*205+102,y-(k%2?100:170)),x.lineTo(90+(k+1)*205,y)}},'Caracoles':x=>{for(let j=0;j<3;j++)for(let i=0;i<3;i++)for(let t=0;t<=220;t++){const a=t/220*Math.PI*5,r=12+t/220*115;x[t?'lineTo':'moveTo'](210+i*290+Math.cos(a)*r,210+j*290+Math.sin(a)*r)}},'Lluvia':x=>{for(let j=0;j<3;j++)for(let i=0;i<7;i++){x.moveTo(140+i*120,120+j*290);x.lineTo(140+i*120,330+j*290)}},'Ochos':x=>{for(let j=0;j<3;j++)for(let i=0;i<3;i++)for(let t=0;t<=120;t++){const a=t/120*2*Math.PI;x[t?'lineTo':'moveTo'](210+i*290+Math.sin(2*a)*70,210+j*290-Math.cos(a)*120)}},'Muelles':x=>{for(let i=0;i<4;i++){const y=200+i*200;for(let t=0;t<=500;t++){const a=t/500*Math.PI*20,X=130+t/500*740+Math.sin(a)*46,Y=y-Math.cos(a)*62;x[t?'lineTo':'moveTo'](X,Y)}}},'Escaleras':x=>{for(let i=0;i<3;i++){let X=90,Y=430+i*230;x.moveTo(X,Y);for(let k=0;k<6;k++){Y-=52;x.lineTo(X,Y);X+=137;x.lineTo(X,Y)}}}};
function camino(k){const[c,x]=lienzo(1000,1000);x.lineWidth=12;x.beginPath();CAMINOS[k](x);x.stroke();return c}
const PATRONES={'Escamas':x=>{for(let j=0;j<12;j++)for(let i=-1;i<9;i++){x.beginPath();x.arc(i*130+(j%2)*65+65,j*80,65,0,Math.PI);x.stroke()}},'Panal':x=>{const s=78;for(let j=0;j<10;j++)for(let i=0;i<9;i++){const X=i*s*1.732+(j%2)*s*.866,Y=j*s*1.5;x.beginPath();for(let k=0;k<6;k++){const a=k*Math.PI/3+Math.PI/6;x.lineTo(X+Math.cos(a)*s,Y+Math.sin(a)*s)}x.closePath();x.stroke()}},'Cuadros locos':x=>{const r=azar(9);const d=(a,b,w,q,n)=>{if(n<1||(w<150||q<150)){x.strokeRect(a,b,w,q);return}if(w>q){const k=w*(.3+r()*.4);d(a,b,k,q,n-1);d(a+k,b,w-k,q,n-1)}else{const k=q*(.3+r()*.4);d(a,b,w,k,n-1);d(a,b+k,w,q-k,n-1)}};d(30,30,940,940,6)},'Vidriera':x=>{x.beginPath();x.arc(500,500,460,0,7);x.stroke();for(const q of[460,320,180]){estrella(x,500,500,q,8,.62);x.stroke()}},'Flores':x=>{const r=azar(4);for(let j=0;j<4;j++)for(let i=0;i<4;i++){const X=140+i*240,Y=140+j*240,n=5+(r()*3|0),R=100;for(let k=0;k<n;k++){x.save();x.translate(X,Y);x.rotate(k*6.283/n);x.beginPath();x.ellipse(0,-R*.62,R*.3,R*.38,0,0,7);x.stroke();x.restore()}x.beginPath();x.arc(X,Y,R*.24,0,7);x.stroke()}},'Olas del mar':x=>{for(let j=0;j<11;j++){x.beginPath();for(let i=0;i<=100;i++)x.lineTo(i*10,60+j*88+Math.sin(i*.16+j*1.3)*28);x.stroke()}},
 'Ladrillos':x=>{for(let j=0;j<10;j++)for(let i=-1;i<6;i++)x.strokeRect(i*200+(j%2)*100,j*100,200,100)},'Triángulos':x=>{for(let j=0;j<7;j++)for(let i=-1;i<8;i++){const X=i*145+(j%2)*72,Y=j*145;x.beginPath();x.moveTo(X,Y+145);x.lineTo(X+72,Y);x.lineTo(X+145,Y+145);x.closePath();x.stroke()}},'Corazones':x=>{for(let j=0;j<5;j++)for(let i=0;i<5;i++)for(const k of[84,44]){trazaForma(x,'corazon',{x:104+i*198-k,y:104+j*198-k},{x:104+i*198+k,y:104+j*198+k});x.stroke()}},'Estrellas y lunas':x=>{for(let j=0;j<5;j++)for(let i=0;i<5;i++){const X=104+i*198,Y=104+j*198;if((i+j)%2)estrella(x,X,Y,86);else trazaForma(x,'luna',{x:X-78,y:Y-78},{x:X+78,y:Y+78});x.stroke()}},'Rayos de sol':x=>{for(let k=0;k<24;k++){const a=k*Math.PI/12;x.beginPath();x.moveTo(500+Math.cos(a)*150,500+Math.sin(a)*150);x.lineTo(500+Math.cos(a)*800,500+Math.sin(a)*800);x.stroke()}for(const r of[150,95,280,410]){x.beginPath();x.arc(500,500,r,0,7);x.stroke()}},'Pompas':x=>{const r=azar(12),L=[];for(let k=0;k<2500&&L.length<46;k++){const R=150-k*.05,X=r()*1000,Y=r()*1000,q=Math.max(26,R*r());if(L.every(p=>Math.hypot(p[0]-X,p[1]-Y)>p[2]+q+8))L.push([X,Y,q])}for(const[X,Y,q]of L){x.beginPath();x.arc(X,Y,q,0,7);x.stroke();if(q>45){x.beginPath();x.arc(X,Y,q*.55,0,7);x.stroke()}}}};
function patron(k){const[c,x]=lienzo(1000,1000);x.lineWidth=6;x.beginPath();x.rect(4,4,992,992);x.clip();PATRONES[k](x);x.strokeRect(8,8,984,984);return c}
/* Escenas: junta dibujos; cada uno tapa lo que tiene detrás */
const ESC={
 'La granja':['colinas',['1F3E1',1020,250,430],['1F333',70,240,420],['1F69C',480,480,400],['1F404',90,620,340],['1F414',880,700,230],['1F437',1180,690,240],['1F31E',640,30,230]],
 'Fondo del mar':['mar',['1F419',90,520,380],['1F420',620,330,300],['1F422',1080,520,380],['1F988',900,60,460],['1F980',620,730,220],['1F42C',180,90,380]],
 'Viaje espacial':['espacio',['1F680',560,240,520],['1FA90',70,80,360],['1F6F8',1130,90,330],['1F47D',1200,560,320],['1F31B',130,590,300]],
 'La selva':['colinas',['1F334',30,150,480],['1F992',480,250,500],['1F981',1000,520,380],['1F412',1230,180,320],['1F99C',380,40,240],['1F40D',250,690,260]],
 'Mundo dinosaurio':['colinas',['1F30B',980,90,480],['1F996',560,330,500],['1F995',40,280,520],['1F95A',1180,700,200],['1F334',1290,480,280]],
 'El castillo encantado':['colinas',['1F3F0',500,130,590],['1F409',60,140,430],['1F984',1130,500,400],['1F9DA',110,600,320],['1F333',1240,170,300]],
 'Fiesta de cumpleaños':['suelo',['1F382',560,400,470],['1F381',150,620,300],['1F388',60,60,340],['1F388',1230,60,340],['1F9F8',1130,580,340],['1F389',440,110,240]],
 'Navidad':['nieve',['1F384',560,130,620],['26C4',120,480,420],['1F381',1010,680,230],['1F98C',1130,400,390],['2744',150,80,230],['2744',1210,90,220]],
 'Noche de Halloween':['colinas',['1F3DA',560,190,520],['1F383',130,600,330],['1F47B',1130,460,360],['1F987',170,90,300],['1F31D',1220,60,260],['1F577',1000,760,170]],
 'El jardín':['colinas',['1F33B',80,300,480],['1F337',470,520,330],['1F98B',560,100,330],['1F339',870,470,380],['1F41D',1050,110,260],['1F40C',1170,650,280]],
 'El circo':['suelo',['1F3AA',500,90,620],['1F418',80,470,430],['1F921',1110,440,400],['1F388',180,70,320],['1F388',1190,70,300]],
 'En la nieve':['nieve',['1F3D4',430,40,640],['1F427',150,560,330],['1F43B-200D-2744-FE0F',1060,520,390],['1F6F7',600,650,300],['1F332',40,170,340],['1F332',1230,160,340]],
 'La gran ciudad':['suelo',['1F3E2',60,120,460],['1F3EB',560,180,440],['1F3E5',1060,140,440],['1F68C',190,600,370],['1F697',640,650,310],['1F6B2',1090,640,290]],
 'Día de playa':['mar',['26F1',90,330,470],['26F5',640,120,400],['1F980',590,700,250],['1F41A',980,720,200],['1F334',1130,280,460],['1F31E',250,40,240]],
 'Campamento':['colinas',['26FA',540,400,470],['1F332',60,170,460],['1F332',1180,150,440],['1F525',250,680,260],['1F98A',1080,620,310],['1F319',690,60,220]],
 'Merienda de frutas':['suelo',['1F349',90,470,420],['1F34D',570,190,480],['1F353',1090,540,360],['1F34C',170,100,350],['1F347',1090,110,370],['1F352',560,680,260]],
 'Los oficios':['suelo',['1F9D1-200D-1F692',80,430,400],['1F9D1-200D-1F373',600,430,400],['1F9D1-200D-2695-FE0F',1110,430,400],['1F692',120,80,300],['1F382',660,90,270],['1F3E5',1160,70,320]],
 'El parque':['colinas',['1F6DD',520,270,480],['1F333',40,170,460],['1F467',1010,480,340],['1F466',300,560,300],['1F98B',830,90,200],['1F6B2',1250,640,250]],
 'Mis mascotas':['suelo',['1F436',80,440,420],['1F431',590,460,400],['1F430',1090,470,380],['1F99C',620,80,300],['1F41F',1150,110,270],['1F9B4',240,130,220]],
 'La estación de tren':['suelo',['1F682',80,400,480],['1F683',560,410,470],['1F683',1040,410,470],['1F3E2',620,40,340],['26C5',140,50,280],['1F570',1200,60,280]],
 'El campo de flores':['colinas',['1F33B',90,430,460],['1F33A',520,570,330],['1F33C',860,520,360],['1F337',1190,440,400],['1F41D',560,190,240],['1F41E',980,250,190],['1F308',90,30,360]],
 'Orquesta':['suelo',['1F3B9',90,470,400],['1F3B8',560,380,480],['1F941',1090,480,380],['1F3BA',150,90,300],['1F3B7',1140,70,340],['1F3B5',690,90,200]],
 'El mundo de las hadas':['colinas',['1F9DA',590,150,470],['1F344',90,470,420],['1F984',1080,440,430],['1F338',560,680,240],['1F98B',210,110,250],['1F319',1260,60,220]],
 'Bajo la lluvia':['suelo',['1F327',540,20,420],['2614',560,440,430],['1F438',130,560,310],['1F986',1120,560,330],['1F40C',400,730,180],['1F327',80,60,320],['1F327',1170,60,320]],
 'La cocina':['suelo',['1F373',560,470,400],['1F955',150,520,300],['1F345',1100,560,290],['1F9C0',620,130,280],['1F95A',250,190,220],['1F35E',1080,170,290]],
 'Partido de fútbol':['suelo',['1F945',980,270,540],['26BD',560,640,240],['1F9D2',120,380,460],['1F3C6',620,70,290],['1F31E',150,40,240]],
 'Dragones y caballeros':['colinas',['1F409',90,350,560],['1F3F0',900,140,560],['1F6E1',700,600,250],['1F525',560,240,200],['1F934',1280,620,280]],
 'Safari':['colinas',['1F418',70,420,460],['1F992',560,210,520],['1F993',1060,480,410],['1F981',520,690,260],['1F31E',1220,50,250]]};
function tapa(img,s){const n=Math.round(s),c=canvas(n+4,n+4),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,2,2,n,n);const W=n+4,I=x.getImageData(0,0,W,W),d=I.data,m=new Uint8Array(W*W),p=[0];while(p.length){const i=p.pop();if(m[i]||d[i*4+3]>90)continue;m[i]=1;const X=i%W;if(X)p.push(i-1);if(X<W-1)p.push(i+1);if(i>=W)p.push(i-W);if(i<W*(W-1))p.push(i+W)}for(let i=0;i<m.length;i++)d[i*4+3]=m[i]?0:255;x.putImageData(I,0,0);return c}
async function escena(k){const[c,x]=lienzo(1600,1000),[f,...L]=ESC[k];x.lineWidth=6;
  if(f==='colinas'){x.beginPath();x.moveTo(0,640);x.bezierCurveTo(300,470,560,560,800,640);x.bezierCurveTo(1080,500,1360,520,1600,620);x.stroke();x.beginPath();x.moveTo(0,820);x.bezierCurveTo(500,700,1000,880,1600,770);x.stroke()}
  if(f==='mar')for(const y of[250,560]){x.beginPath();for(let i=0;i<=160;i++)x.lineTo(i*10,y+Math.sin(i*.2+y)*18);x.stroke()}
  if(f==='mar'){x.beginPath();x.moveTo(0,870);x.bezierCurveTo(400,800,1100,930,1600,850);x.stroke()}
  if(f==='suelo'){x.beginPath();x.moveTo(0,800);x.lineTo(1600,800);x.stroke()}
  if(f==='nieve'){x.beginPath();x.moveTo(0,740);x.bezierCurveTo(400,640,900,820,1600,700);x.stroke();const r=azar(3);for(let i=0;i<26;i++){x.beginPath();x.arc(r()*1600,r()*560,6+r()*9,0,7);x.stroke()}}
  if(f==='espacio'){const r=azar(8);for(let i=0;i<34;i++){estrella(x,r()*1600,r()*1000,10+r()*20,r()>.5?5:4,.42);x.stroke()}}
  for(const[id,X,Y,s]of L){const svg=busca1(id);if(!svg)continue;const im=await svgImg(svg,900),t=tapa(im,s);x.save();x.globalCompositeOperation='destination-out';x.drawImage(t,X-2,Y-2);x.restore();x.drawImage(im,X,Y,s,s)}
  return c}
const ABC='ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';
function propios(){const g=(cat,n,f,k)=>({id:cat+'-'+n,cat,n,gen:f,ancho:k});return[
  ...Object.keys(ESC).map(k=>g('escenas',k,()=>escena(k),1)),
  ...Object.keys(NUMEROS).map(k=>g('numeritos',k,()=>numeros(k),1)),
  ...Object.keys(PUNTOS).map(k=>g('puntos',k,()=>puntos(k))),
  ...[...Array(LABERINTOS)].map((_,i)=>g('laberintos','Laberinto '+(i+1),()=>laberinto(i,busca1))),
  ...Object.keys(PALABRAS).map(k=>g('palabras',k[0]+k.slice(1).toLowerCase(),()=>palabra(k,busca1),1)),
  ...[...Array(48)].map((_,i)=>g('mandalas','Mandala '+(i+1),()=>mandala(i+1))),
  ...[...ABC].map(l=>g('letras','Letra '+l,()=>letra(l+l.toLowerCase()))),
  ...[...Array(10)].map((_,i)=>g('numeros','Número '+i,()=>letra(''+i))),g('numeros','Número 10',()=>letra('10')),
  ...Object.keys(CAMINOS).map(k=>g('caminos',k,()=>camino(k))),
  ...Object.keys(FORMAS).filter(k=>!['linea','flecha'].includes(k)).map(k=>g('formas',({rect:'Rectángulo',redondo:'Cuadrado suave',elipse:'Círculo',triangulo:'Triángulo',rombo:'Rombo',pentagono:'Pentágono',hexagono:'Hexágono',estrella:'Estrella',corazon:'Corazón',nube:'Nube',bocadillo:'Bocadillo',flor:'Flor',luna:'Luna',rayo:'Rayo',cruz:'Cruz',gota:'Gota',casa:'Casita',hoja:'Hoja',engranaje:'Engranaje',corona:'Corona'})[k],()=>forma(k))),
  ...Object.keys(PATRONES).map(k=>g('patrones',k,()=>patron(k)))]}
const PORT={escenas:'1F3E1',numeritos:'1F58D',puntos:'1F31F',laberintos:'1F42D',palabras:'1F4DA',mandalas:'1F33C',letras:'1F4D6',numeros:'1F9EE',caminos:'270F',formas:'1F9E9',patrones:'1F3A8'};
let _t;export function todos(){return _t||=[...propios(),...D.items]}
export async function imagenDe(it){if(it.blob)return loadImg(await blobData(it.blob));return it.gen?await it.gen():svgImg(it.svg,1400)}
const mini=new Map();
async function miniatura(it){if(it.svg)return'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(it.svg.includes('xmlns=')?it.svg:it.svg.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"'));if(it.blob)return blobData(it.blob);if(mini.has(it.id))return mini.get(it.id);const o=await it.gen(),c=canvas(260,260*o.height/o.width),x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(o,0,0,c.width,c.height);const u=c.toDataURL();mini.set(it.id,u);return u}

export function abrirBiblioteca({alElegir,pedirPadres}){
  const raiz=h('div',{class:'biblio'}),cats=h('nav',{class:'cats','aria-label':'Categorías'}),rej=h('div',{class:'rejilla'}),busca=h('input',{type:'search',placeholder:'Buscar: gato, cohete…','aria-label':'Buscar dibujos',oninput:()=>{if(cat!=='buscar')previa=cat;ver(busca.value.trim()?'buscar':previa||'escenas')}});
  const obs=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){obs.unobserve(e.target);miniatura(e.target._it).then(u=>e.target.querySelector('img').src=u)}}),{root:rej,rootMargin:'300px'});
  const favs=()=>app.perfil?.favs||[];
  const NOM={escenas:'Escenas',numeritos:'Por números',puntos:'Une los puntos',laberintos:'Laberintos',...D.cats,palabras:'Palabras',mandalas:'Mandalas',letras:'Letras',numeros:'Números',caminos:'Caminos',formas:'Formas',patrones:'Dibujos mágicos'};
  let cat='',previa='';
  const m=modal('Elige un dibujo',raiz,{cls:'enorme'});
  async function lista(c){const T=todos();if(c==='favs')return T.concat(await dbAll('plantillas')).filter(i=>favs().includes(i.id));if(c==='mios')return(await dbAll('plantillas')).reverse();if(c==='buscar'){const n=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),q=n(busca.value.trim());return T.concat(await dbAll('plantillas')).filter(i=>n(i.n+' '+(NOM[i.cat]||'')).includes(q)).slice(0,90)}return T.filter(i=>i.cat===c)}
  async function ver(c){cat=c;cats.querySelectorAll('.on').forEach(b=>b.classList.remove('on'));cats.querySelector(`[data-c="${c}"]`)?.classList.add('on');const L=await lista(c);if(cat!==c)return;obs.disconnect();rej.scrollTop=0;rej.replaceChildren(...(c==='mios'?[h('button',{type:'button',class:'carta nueva',onclick:importar},ico('plus'),h('span',{},'Añadir dibujo'))]:[]),...L.map(carta));if(!L.length&&c!=='mios')rej.append(h('p',{class:'vacio'},c==='favs'?'Toca el corazón de un dibujo para guardarlo aquí.':'No he encontrado ese dibujo. Prueba con otra palabra.'))}
  function carta(it){const f=h('button',{type:'button',class:'fav'+(favs().includes(it.id)?' on':''),'aria-label':'Favorito',onclick:e=>{e.stopPropagation();const s=new Set(favs());s.has(it.id)?s.delete(it.id):s.add(it.id);app.perfil.favs=[...s];savePerfil();f.classList.toggle('on');sfx('pop')}},ico('heart'));
    const e=h('div',{class:'carta'+(it.ancho?' ancha':''),role:'button',tabindex:0,'aria-label':it.n,onclick:()=>usar(it,modoDe(it)),onkeydown:e=>{if(e.key==='Enter')usar(it,modoDe(it))}},h('img',{alt:''}),h('span',{},it.n),f,otro(it),it.blob?h('button',{type:'button',class:'fav borrar','aria-label':'Borrar',onclick:async e=>{e.stopPropagation();if(await confirmar('¿Borrar este dibujo?')){await dbDel('plantillas',it.id);ver('mios')}}},ico('trash')):null);e._it=it;obs.observe(e);return e}
  // Un solo toque: cada dibujo sabe para qué es. El botón pequeño ofrece la otra manera (calcar o colorear).
  const modoDe=it=>['letras','numeros','caminos','palabras'].includes(it.cat)?'repasar':['puntos','laberintos'].includes(it.cat)?'seguir':'colorear';
  const otro=it=>{const m=modoDe(it);if(m==='seguir')return null;const r=m==='colorear';return h('button',{type:'button',class:'otro','aria-label':r?'Calcar':'Colorear',title:r?'Calcar':'Colorear',onclick:e=>{e.stopPropagation();usar(it,r?'repasar':'colorear')}},ico(r?'pencil-simple':'paint-bucket'))};
  let yendo=false;async function usar(it,modo){if(yendo)return;yendo=true;try{sfx('pop');const im=await imagenDe(it);m.cerrar();await alElegir(it,im,modo);say(it.n+'. '+{colorear:it.cat==='numeritos'?'Mira el número de cada trozo y busca su color.':'Elige un color y toca el dibujo.',repasar:'Pasa el lápiz por encima de las líneas.',seguir:it.cat==='puntos'?'Empieza en el uno y une los puntos en orden.':'Dibuja el camino hasta la salida.'}[modo])}catch{toast('Ese dibujo no se puede abrir','question')}finally{yendo=false}}
  async function importar(){if(!await pedirPadres('Añadir dibujos'))return;ventanaImportar(()=>ver('mios'))}
  const cb=(c,n,i)=>h('button',{type:'button','data-c':c,onclick:()=>{busca.value='';sfx('toc');say(n);ver(c)}},i,h('span',{},n));
  cats.append(cb('favs','Favoritos',ico('heart')),cb('mios','Míos',ico('folder-open')),...Object.keys(NOM).map(c=>{const it=D.items.find(i=>PORT[c]?i.id.endsWith('-'+PORT[c]):i.cat===c);const im=h('img',{alt:''});miniatura(it).then(u=>im.src=u);return cb(c,NOM[c],im)}));
  raiz.append(h('div',{class:'fila buscador'},busca,btn('sparkle','¡Sorpresa!',()=>{const it=pick(todos());usar(it,modoDe(it))},'amarillo'),btn('plus','Añadir dibujo',importar,'azul')),h('div',{class:'dos'},cats,rej));ver('escenas');return m}

/* Añadir dibujos: archivo, dirección de internet, pegar o arrastrar. */
export function ventanaImportar(fin){
  let img=null,res=null;const prev=h('div',{class:'marco'},h('p',{},'Aquí verás el dibujo listo para colorear.')),nom=h('input',{placeholder:'Nombre del dibujo',maxlength:40,'aria-label':'Nombre'}),fz=h('input',{type:'range',min:0,max:100,value:50,'aria-label':'Grosor de las líneas',onchange:()=>aplicar()});
  const modo=h('select',{'aria-label':'Tipo de imagen',onchange:()=>aplicar()},[['auto','Automático'],['lineas','Es un dibujo de líneas'],['foto','Es una foto o dibujo en color'],['tal cual','Dejar como está']].map(([v,t])=>h('option',{value:v},t)));
  const url=h('input',{type:'url',placeholder:'https://…','aria-label':'Dirección de la imagen'}),arch=h('input',{type:'file',accept:'image/*',hidden:true,onchange:e=>e.target.files[0]&&poner(e.target.files[0])});
  const guarda=btn('floppy-disk','Guardar en Míos',async()=>{if(!res)return;await dbPut('plantillas',{id:'mio-'+uid(),n:nom.value.trim()||'Mi dibujo',cat:'mios',blob:await cBlob(res)});toast('Dibujo guardado en Míos','check');sfx('bien');m.cerrar();fin?.()},'verde');guarda.disabled=true;
  function aplicar(){if(!img)return;res=aLineas(img,modo.value,+fz.value);prev.replaceChildren(res);guarda.disabled=false}
  async function poner(b,n){try{img=await loadImg(typeof b==='string'?b:await blobData(b));if(!nom.value)nom.value=(n||b.name||'').replace(/\.[^.]+$/,'').slice(0,40);aplicar()}catch{toast('Ese archivo no es una imagen que pueda abrir','question')}}
  const traer=async()=>{const u=url.value.trim();if(!/^https?:\/\//.test(u))return toast('Pega la dirección completa de la imagen, que empieza por https://','question');try{await poner(await sys.bajarUrl(u),decodeURIComponent(u.split('/').pop().split('?')[0]))}catch{toast('Esa página no deja descargarla. Guarda la imagen y ábrela como archivo.','question')}};
  const caja=h('div',{class:'importar',ondragover:e=>e.preventDefault(),ondrop:e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(f)poner(f);else{const u=e.dataTransfer.getData('text/uri-list');if(u){url.value=u;traer()}}}},
    h('div',{class:'columna'},h('div',{class:'fila'},btn('folder-open','Abrir archivo',()=>{sys.dialogo();arch.click()},'azul'),arch),h('label',{},'O pega la dirección de una imagen',h('div',{class:'fila'},url,btn('download-simple','Traer',traer))),h('p',{class:'nota'},'También puedes pegar una imagen copiada (Ctrl + V) o arrastrarla aquí. Se ajusta sola al lienzo.'),h('label',{},'Tipo de imagen',modo),h('label',{},'Grosor de las líneas',fz),h('label',{},'Nombre',nom),guarda),prev);
  const pega=e=>{const f=[...e.clipboardData.items].find(i=>i.type.startsWith('image/'));if(f){e.preventDefault();poner(f.getAsFile())}};document.addEventListener('paste',pega);
  const m=modal('Añadir un dibujo',caja,{cls:'ancho',alCerrar:()=>document.removeEventListener('paste',pega)});m.poner=poner;return m}
