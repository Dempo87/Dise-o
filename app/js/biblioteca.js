// Biblioteca de dibujos: buscar, elegir, crear mandalas/letras/escenas y añadir dibujos de internet.
import {h,btn,ico,canvas,svgImg,loadImg,store,sfx,say,modal,toast,dbAll,dbPut,dbDel,cBlob,blobData,uid,app,sys,confirmar,pick,savePerfil} from './util.js';
import {aLineas,trazaForma,FORMAS} from './motor.js';
import {estrella} from './pinceles.js';
let D;export async function cargarBiblioteca(){D=await(await fetch('assets/biblioteca.json')).json();return D}
const TINTA='#1e1230';
const azar=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const lienzo=(w,hh)=>{const c=canvas(w,hh),x=c.getContext('2d');x.strokeStyle=x.fillStyle=TINTA;x.lineWidth=7;x.lineCap=x.lineJoin='round';return[c,x]};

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
function letra(t,modo){const[c,x]=lienzo(1000,1000);x.textAlign='center';x.textBaseline='alphabetic';let f=t.length>2?420:760;x.font=`800 ${f}px "Baloo 2"`;while(x.measureText(t).width>880){f-=20;x.font=`800 ${f}px "Baloo 2"`}const m=x.measureText(t),y=500+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;x.lineWidth=9;x.strokeText(t,500,y);return c}
function forma(k){const[c,x]=lienzo(1000,1000);x.lineWidth=9;trazaForma(x,k,{x:140,y:140},{x:860,y:860});x.stroke();return c}
const CAMINOS={'Rectas':x=>{for(let i=0;i<5;i++){x.moveTo(90,180+i*160);x.lineTo(910,180+i*160)}},'Olas':x=>{for(let i=0;i<4;i++){const y=200+i*200;x.moveTo(90,y);for(let k=0;k<5;k++)x.bezierCurveTo(90+k*164+41,y-90,90+k*164+41,y-90,90+k*164+82,y),x.bezierCurveTo(90+k*164+123,y+90,90+k*164+123,y+90,90+k*164+164,y)}},'Zigzag':x=>{for(let i=0;i<4;i++){const y=250+i*190;x.moveTo(90,y);for(let k=1;k<=10;k++)x.lineTo(90+k*82,y-(k%2)*130)}},'Lazos':x=>{for(let i=0;i<3;i++){const y=250+i*260;for(let t=0;t<=400;t++){const a=t/400*Math.PI*10-Math.PI/2,X=130+t/400*740+Math.cos(a)*70,Y=y-Math.sin(a)*85;x[t?'lineTo':'moveTo'](X,Y)}}},'Espiral':x=>{for(let t=0;t<=700;t++){const a=t/700*Math.PI*10,r=20+t/700*420;x[t?'lineTo':'moveTo'](500+Math.cos(a)*r,500+Math.sin(a)*r)}},'Almenas':x=>{for(let i=0;i<4;i++){const y=250+i*190;x.moveTo(90,y);for(let k=0;k<5;k++){const X=90+k*164;x.lineTo(X,y-110);x.lineTo(X+82,y-110);x.lineTo(X+82,y);x.lineTo(X+164,y)}}},'Puentes':x=>{for(let i=0;i<4;i++){const y=270+i*190;x.moveTo(90,y);for(let k=0;k<5;k++)x.arc(172+k*164,y,82,Math.PI,0)}},'Laberinto':x=>{for(let k=0;k<9;k++){const a=70+k*48,b=930-k*48;if(a>=b)break;x.moveTo(a,a+48);x.lineTo(a,b);x.lineTo(b,b);x.lineTo(b,a);x.lineTo(a+48,a)}}};
function camino(k){const[c,x]=lienzo(1000,1000);x.lineWidth=12;x.beginPath();CAMINOS[k](x);x.stroke();return c}
const PATRONES={'Escamas':x=>{for(let j=0;j<12;j++)for(let i=-1;i<9;i++){x.beginPath();x.arc(i*130+(j%2)*65+65,j*80,65,0,Math.PI);x.stroke()}},'Panal':x=>{const s=78;for(let j=0;j<10;j++)for(let i=0;i<9;i++){const X=i*s*1.732+(j%2)*s*.866,Y=j*s*1.5;x.beginPath();for(let k=0;k<6;k++){const a=k*Math.PI/3+Math.PI/6;x.lineTo(X+Math.cos(a)*s,Y+Math.sin(a)*s)}x.closePath();x.stroke()}},'Cuadros locos':x=>{const r=azar(9);const d=(a,b,w,q,n)=>{if(n<1||(w<150||q<150)){x.strokeRect(a,b,w,q);return}if(w>q){const k=w*(.3+r()*.4);d(a,b,k,q,n-1);d(a+k,b,w-k,q,n-1)}else{const k=q*(.3+r()*.4);d(a,b,w,k,n-1);d(a,b+k,w,q-k,n-1)}};d(30,30,940,940,6)},'Vidriera':x=>{x.beginPath();x.arc(500,500,460,0,7);x.stroke();for(const q of[460,320,180]){estrella(x,500,500,q,8,.62);x.stroke()}},'Flores':x=>{const r=azar(4);for(let j=0;j<4;j++)for(let i=0;i<4;i++){const X=140+i*240,Y=140+j*240,n=5+(r()*3|0),R=100;for(let k=0;k<n;k++){x.save();x.translate(X,Y);x.rotate(k*6.283/n);x.beginPath();x.ellipse(0,-R*.62,R*.3,R*.38,0,0,7);x.stroke();x.restore()}x.beginPath();x.arc(X,Y,R*.24,0,7);x.stroke()}},'Olas del mar':x=>{for(let j=0;j<11;j++){x.beginPath();for(let i=0;i<=100;i++)x.lineTo(i*10,60+j*88+Math.sin(i*.16+j*1.3)*28);x.stroke()}}};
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
 'Merienda de frutas':['suelo',['1F349',90,470,420],['1F34D',570,190,480],['1F353',1090,540,360],['1F34C',170,100,350],['1F347',1090,110,370],['1F352',560,680,260]]};
function tapa(img,s){const n=Math.round(s),c=canvas(n+4,n+4),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,2,2,n,n);const W=n+4,I=x.getImageData(0,0,W,W),d=I.data,m=new Uint8Array(W*W),p=[0];while(p.length){const i=p.pop();if(m[i]||d[i*4+3]>90)continue;m[i]=1;const X=i%W;if(X)p.push(i-1);if(X<W-1)p.push(i+1);if(i>=W)p.push(i-W);if(i<W*(W-1))p.push(i+W)}for(let i=0;i<m.length;i++)d[i*4+3]=m[i]?0:255;x.putImageData(I,0,0);return c}
async function escena(k){const[c,x]=lienzo(1600,1000),[f,...L]=ESC[k];x.lineWidth=6;
  if(f==='colinas'){x.beginPath();x.moveTo(0,640);x.bezierCurveTo(300,470,560,560,800,640);x.bezierCurveTo(1080,500,1360,520,1600,620);x.stroke();x.beginPath();x.moveTo(0,820);x.bezierCurveTo(500,700,1000,880,1600,770);x.stroke()}
  if(f==='mar')for(const y of[250,560]){x.beginPath();for(let i=0;i<=160;i++)x.lineTo(i*10,y+Math.sin(i*.2+y)*18);x.stroke()}
  if(f==='mar'){x.beginPath();x.moveTo(0,870);x.bezierCurveTo(400,800,1100,930,1600,850);x.stroke()}
  if(f==='suelo'){x.beginPath();x.moveTo(0,800);x.lineTo(1600,800);x.stroke()}
  if(f==='nieve'){x.beginPath();x.moveTo(0,740);x.bezierCurveTo(400,640,900,820,1600,700);x.stroke();const r=azar(3);for(let i=0;i<26;i++){x.beginPath();x.arc(r()*1600,r()*560,6+r()*9,0,7);x.stroke()}}
  if(f==='espacio'){const r=azar(8);for(let i=0;i<34;i++){estrella(x,r()*1600,r()*1000,10+r()*20,r()>.5?5:4,.42);x.stroke()}}
  for(const[id,X,Y,s]of L){const it=D.items.find(i=>i.id.endsWith('-'+id)&&i.id.split('-').slice(1).join('-')===id);let svg=it?.svg;if(!svg)continue;const im=await svgImg(svg,900),t=tapa(im,s);x.save();x.globalCompositeOperation='destination-out';x.drawImage(t,X-2,Y-2);x.restore();x.drawImage(im,X,Y,s,s)}
  return c}
const ABC='ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';
function propios(){const g=(cat,n,f,k)=>({id:cat+'-'+n,cat,n,gen:f,ancho:k});return[
  ...Object.keys(ESC).map(k=>g('escenas',k,()=>escena(k),1)),
  ...[...Array(24)].map((_,i)=>g('mandalas','Mandala '+(i+1),()=>mandala(i+1))),
  ...[...ABC].map(l=>g('letras','Letra '+l,()=>letra(l+l.toLowerCase()))),
  ...[...Array(10)].map((_,i)=>g('numeros','Número '+i,()=>letra(''+i))),g('numeros','Número 10',()=>letra('10')),
  ...Object.keys(CAMINOS).map(k=>g('caminos',k,()=>camino(k))),
  ...Object.keys(FORMAS).filter(k=>!['linea','flecha'].includes(k)).map(k=>g('formas',({rect:'Rectángulo',redondo:'Cuadrado suave',elipse:'Círculo',triangulo:'Triángulo',rombo:'Rombo',pentagono:'Pentágono',hexagono:'Hexágono',estrella:'Estrella',corazon:'Corazón',nube:'Nube',bocadillo:'Bocadillo',flor:'Flor',luna:'Luna',rayo:'Rayo'})[k],()=>forma(k))),
  ...Object.keys(PATRONES).map(k=>g('patrones',k,()=>patron(k)))]}
const PORT={escenas:'1F3E1',mandalas:'1F33C',letras:'1F4D6',numeros:'1F9EE',caminos:'270F',formas:'1F9E9',patrones:'1F3A8'};
let _t;export function todos(){return _t||=[...propios(),...D.items]}
export async function imagenDe(it){if(it.blob)return loadImg(await blobData(it.blob));return it.gen?await it.gen():svgImg(it.svg,1400)}
const mini=new Map();
async function miniatura(it){if(it.svg)return'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(it.svg.includes('xmlns=')?it.svg:it.svg.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"'));if(it.blob)return blobData(it.blob);if(mini.has(it.id))return mini.get(it.id);const o=await it.gen(),c=canvas(260,260*o.height/o.width),x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(o,0,0,c.width,c.height);const u=c.toDataURL();mini.set(it.id,u);return u}

export function abrirBiblioteca({alElegir,pedirPadres}){
  const raiz=h('div',{class:'biblio'}),cats=h('nav',{class:'cats','aria-label':'Categorías'}),rej=h('div',{class:'rejilla'}),busca=h('input',{type:'search',placeholder:'Buscar: gato, cohete…','aria-label':'Buscar dibujos',oninput:()=>{ver(busca.value.trim()?'buscar':'animales')}});
  const obs=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){obs.unobserve(e.target);miniatura(e.target._it).then(u=>e.target.querySelector('img').src=u)}}),{root:rej,rootMargin:'300px'});
  const favs=()=>app.perfil?.favs||[];
  const NOM={escenas:'Escenas',...D.cats,mandalas:'Mandalas',letras:'Letras',numeros:'Números',caminos:'Caminos',formas:'Formas',patrones:'Dibujos mágicos'};
  let cat='';
  const m=modal('Elige un dibujo',raiz,{cls:'enorme'});
  async function lista(c){const T=todos();if(c==='favs')return T.concat(await dbAll('plantillas')).filter(i=>favs().includes(i.id));if(c==='mios')return(await dbAll('plantillas')).reverse();if(c==='buscar'){const n=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),q=n(busca.value.trim());return T.concat(await dbAll('plantillas')).filter(i=>n(i.n+' '+(NOM[i.cat]||'')).includes(q)).slice(0,90)}return T.filter(i=>i.cat===c)}
  async function ver(c){cat=c;cats.querySelectorAll('.on').forEach(b=>b.classList.remove('on'));cats.querySelector(`[data-c="${c}"]`)?.classList.add('on');const L=await lista(c);if(cat!==c)return;obs.disconnect();rej.scrollTop=0;rej.replaceChildren(...(c==='mios'?[h('button',{type:'button',class:'carta nueva',onclick:importar},ico('plus'),h('span',{},'Añadir dibujo'))]:[]),...L.map(carta));if(!L.length&&c!=='mios')rej.append(h('p',{class:'vacio'},c==='favs'?'Toca el corazón de un dibujo para guardarlo aquí.':'No he encontrado ese dibujo. Prueba con otra palabra.'))}
  function carta(it){const f=h('button',{type:'button',class:'fav'+(favs().includes(it.id)?' on':''),'aria-label':'Favorito',onclick:e=>{e.stopPropagation();const s=new Set(favs());s.has(it.id)?s.delete(it.id):s.add(it.id);app.perfil.favs=[...s];savePerfil();f.classList.toggle('on');sfx('pop')}},ico('heart'));
    const e=h('div',{class:'carta'+(it.ancho?' ancha':''),role:'button',tabindex:0,'aria-label':it.n,onclick:()=>elegir(it),onkeydown:e=>{if(e.key==='Enter')elegir(it)}},h('img',{alt:''}),h('span',{},it.n),f,it.blob?h('button',{type:'button',class:'fav borrar','aria-label':'Borrar',onclick:async e=>{e.stopPropagation();if(await confirmar('¿Borrar este dibujo?')){await dbDel('plantillas',it.id);ver('mios')}}},ico('trash')):null);e._it=it;obs.observe(e);return e}
  function elegir(it){sfx('pop');say(it.n+'. ¿Quieres colorearlo o repasarlo?');const im=h('img',{alt:it.n,class:'previa'});miniatura(it).then(u=>im.src=u);
    const usar=async modo=>{q.cerrar();m.cerrar();alElegir(it,await imagenDe(it),modo)};
    const q=modal(it.n[0].toUpperCase()+it.n.slice(1),h('div',{class:'columna centro'},im,h('div',{class:'fila centro'},btn('paint-bucket','Colorear',()=>usar('colorear'),'enorme verde'),btn('pencil-simple','Repasar',()=>usar('repasar'),'enorme azul')),h('p',{class:'nota'},'Colorear deja las líneas encima de tu pintura. Repasar las pone clarito para que dibujes sobre ellas.')),{cls:'chico'})}
  async function importar(){if(!await pedirPadres('Añadir dibujos'))return;ventanaImportar(()=>ver('mios'))}
  const cb=(c,n,i)=>h('button',{type:'button','data-c':c,onclick:()=>{busca.value='';sfx('toc');say(n);ver(c)}},i,h('span',{},n));
  cats.append(cb('favs','Favoritos',ico('heart')),cb('mios','Míos',ico('folder-open')),...Object.keys(NOM).map(c=>{const it=D.items.find(i=>PORT[c]?i.id.endsWith('-'+PORT[c]):i.cat===c);const im=h('img',{alt:''});miniatura(it).then(u=>im.src=u);return cb(c,NOM[c],im)}));
  raiz.append(h('div',{class:'fila buscador'},busca,btn('sparkle','¡Sorpresa!',()=>elegir(pick(todos())),'amarillo'),btn('plus','Añadir dibujo',importar,'azul')),h('div',{class:'dos'},cats,rej));ver('escenas');return m}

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
    h('div',{class:'columna'},h('div',{class:'fila'},btn('folder-open','Abrir archivo',()=>arch.click(),'azul'),arch),h('label',{},'O pega la dirección de una imagen',h('div',{class:'fila'},url,btn('download-simple','Traer',traer))),h('p',{class:'nota'},'También puedes pegar una imagen copiada (Ctrl + V) o arrastrarla aquí. Se ajusta sola al lienzo.'),h('label',{},'Tipo de imagen',modo),h('label',{},'Grosor de las líneas',fz),h('label',{},'Nombre',nom),guarda),prev);
  const pega=e=>{const f=[...e.clipboardData.items].find(i=>i.type.startsWith('image/'));if(f){e.preventDefault();poner(f.getAsFile())}};document.addEventListener('paste',pega);
  const m=modal('Añadir un dibujo',caja,{cls:'ancho',alCerrar:()=>document.removeEventListener('paste',pega)});m.poner=poner;return m}
