// La guía de Lápi. Pensada para quien no sabe leer: una sola orden cada vez, hablada, con una mano que enseña el gesto
// en el sitio de verdad, y espera sin prisa a que el niño lo haga. Nunca riñe y siempre se puede cerrar.
import {canvas,h,btn,ico,app,savePerfil,sfx,say,callar,lapi,modal,$,$$} from './util.js';
const ESPERA=9000;
export const visible=e=>{if(!e?.isConnected)return false;const r=e.getBoundingClientRect();return r.width>4&&r.height>4&&getComputedStyle(e).visibility!=='hidden'};
const hecha=k=>{(app.perfil.guias||={})[k]=1;savePerfil()};
export const vista=k=>!!app.perfil?.guias?.[k];
export const marcaVista=hecha;
/* ---- La mano ---- */
function creaMano(){const m=h('div',{class:'mano','aria-hidden':'true'},ico('hand-pointing'));document.body.append(m);return m}
// ruta: puntos de la pantalla [{x,y,toca}]. La mano los recorre; donde pone «toca», aprieta.
function anima(m,ruta,{vueltas=Infinity,seguido=false}={}){if(!ruta.length)return null;const F=[],n=ruta.length,en=(p,s=1)=>({transform:`translate(${p.x}px,${p.y}px) scale(${s})`});
  if(n===1){F.push(en(ruta[0],1.15),en(ruta[0],.86),en(ruta[0],1.15))}
  else ruta.forEach((p,i)=>{F.push(en(p,p.toca||seguido?.88:1.05));if(p.toca&&!seguido)F.push(en(p,.8),en(p,1.05))});F.push({...F.at(-1)});
  return m.animate(F,{duration:n===1?1100:seguido?Math.max(1800,n*70):n*900,iterations:vueltas,easing:seguido?'linear':'ease-in-out'})}
// Enseña un juego una o dos veces y se aparta en cuanto el niño toca
let quitaDemo=()=>{};
export function demo(ruta,op={}){quitaDemo();if(!ruta?.length)return;const m=creaMano();m.classList.add('demo');const a=anima(m,ruta,{vueltas:op.vueltas||2,seguido:op.seguido});let v=true;quitaDemo=()=>{if(!v)return;v=false;a?.cancel();m.remove();removeEventListener('pointerdown',quitaDemo,true)};a.onfinish=quitaDemo;addEventListener('pointerdown',quitaDemo,true)}
export const paraDemo=()=>quitaDemo();
const centro=e=>{const r=e.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}};
/* ---- Paso a paso ----
   Cada paso: {en: quién lo recibe (elemento o función), t: lo que dice Lápi, ruta: gesto dentro del elemento en 0..1, ok: cuándo está hecho, si: solo si hace falta, mira: solo mirar} */
let cierraActual=null;export const cierraGuia=()=>cierraActual?.();
export function pasoAPaso(clave,pasos,{alFin,premio=true}={}){cierraActual?.();quitaDemo();
  let i=-1,vivo=true,el=null,hallado=false,t0=0,anim=null,base,pos='',dicho=0;const mano=creaMano(),foco=h('div',{class:'foco','aria-hidden':'true'}),texto=h('p',{'aria-live':'polite'}),puntos=h('div',{class:'migas'},pasos.map(()=>h('i')));
  const caja=h('div',{class:'guia-caja',role:'dialog','aria-label':'Guía de Lápi'},lapi('','hala'),h('div',{class:'guia-t'},texto,puntos),h('div',{class:'guia-b'},btn('speaker-high','Repetir',()=>habla(),'redondo'),btn('caret-right','Saltar este paso',()=>sigue(),'redondo'),btn('x','Cerrar la guía',()=>fin(false),'redondo')));
  document.body.append(foco,mano,caja);
  const habla=()=>{dicho=Date.now();if(pasos[i])say(pasos[i].t)};
  const busca=()=>{const p=pasos[i],e=typeof p.en==='function'?p.en():$$(p.en).find(visible);return visible(e)?e:null};
  function pon(){let r=el.getBoundingClientRect();if(!pasos[i].lienzo&&(r.top<0||r.bottom>innerHeight)){el.scrollIntoView({block:'center',inline:'nearest'});r=el.getBoundingClientRect()}const k=[r.left,r.top,r.width,r.height].map(Math.round).join();if(k===pos)return;pos=k;const p=pasos[i],m=p.lienzo?0:8;Object.assign(foco.style,{left:r.left-m+'px',top:r.top-m+'px',width:r.width+2*m+'px',height:r.height+2*m+'px'});
    const cH=caja.offsetHeight||120,abajo=innerHeight-r.bottom;caja.classList.toggle('arriba-g',!(abajo>cH+20||r.top<cH+20&&!p.lienzo));if(p.lienzo)caja.classList.remove('arriba-g');
    anim?.cancel();const R=typeof p.ruta==='function'?p.ruta():p.ruta;anim=p.mira?null:anima(mano,R?R.map(([x,y])=>({x:r.left+r.width*x,y:r.top+r.height*y})):[centro((p.mano&&$(p.mano))||el)],{seguido:!!p.ruta});mano.style.display=p.mira?'none':''}
  function sigue(){if(!vivo)return;do i++;while(pasos[i]?.si&&!pasos[i].si());if(i>=pasos.length)return fin(true);el=null;hallado=false;if(pasos[i].lienzo)$('.panel.abierto')?.classList.remove('abierto');pos='';t0=Date.now();anim?.cancel();mano.style.display=foco.style.display='none';base=pasos[i].antes?.();texto.textContent=pasos[i].t;[...puntos.children].forEach((d,k)=>d.className=k<i?'ya':k===i?'on':'');habla()}
  function acierto(){sfx('estrella');foco.classList.add('bien');const q=i;setTimeout(()=>{foco.classList.remove('bien');if(vivo&&i===q)sigue()},pasos[i].t2??450);espera=Date.now()+900}
  let espera=0;
  const reloj=setInterval(()=>{if(!vivo)return;const p=pasos[i];if(!p)return;if(Date.now()<espera)return;
    if(hallado&&p.ok?.(base))return acierto(); // puede que al acertar se cierre la ventana donde estaba
    if(!el||!el.isConnected||!visible(el)){el=busca();if(!el){if(Date.now()-t0>5000)sigue();return}hallado=true;el.scrollIntoView?.({block:'nearest',inline:'nearest'});foco.style.display='';pos=''}
    pon();if(p.mira&&Date.now()-t0>p.mira)return sigue();if(!p.mira&&Date.now()-dicho>ESPERA)habla()},120);
  // Lo que no toca ahora no responde: la mano se mueve y Lápi repite la orden
  const filtro=e=>{if(!vivo||caja.contains(e.target)||e.target.closest?.('.velo .pin,.descanso'))return;const p=pasos[i];if(p&&!el){el=busca();if(el){hallado=true;pos=''}}if(p&&el&&(el===e.target||el.contains(e.target))){if(e.type==='click'&&!p.ok&&!p.mira){espera=Date.now()+900;acierto()}return}
    if(p&&el?.closest('.velo')===null&&e.target.closest?.('.velo'))return; // una ventana abierta manda
    e.stopImmediatePropagation();e.preventDefault();if(e.type==='pointerdown'){if(p?.mira)return sigue();mano.classList.remove('aqui');void mano.offsetWidth;mano.classList.add('aqui');if(Date.now()-dicho>2500)habla()}};
  for(const t of['pointerdown','pointerup','click'])addEventListener(t,filtro,true);
  const tecla=e=>{if(e.key==='Escape'){e.stopImmediatePropagation();fin(false)}};addEventListener('keydown',tecla,true);
  function fin(todo){if(!vivo)return;vivo=false;cierraActual=null;clearInterval(reloj);anim?.cancel();for(const t of['pointerdown','pointerup','click'])removeEventListener(t,filtro,true);removeEventListener('keydown',tecla,true);foco.remove();mano.remove();caja.remove();hecha(clave);if(todo&&premio){sfx('fiesta');say('¡Muy bien! Ya sabes hacerlo.')}else if(!todo)callar();alFin?.(todo)}
  cierraActual=()=>fin(false);sigue();return{fin,paso:()=>i,sigue}}

/* ---- Guías del estudio ---- */
const her=k=>()=>$(`.dock [data-h="${k}"]`);
const CURVA=[...Array(24)].map((_,i)=>[.3+i/23*.4,.42+Math.sin(i/23*6.28)*.12]),RECTA=[...Array(14)].map((_,i)=>[.34+i/13*.3,.36+i/13*.22]);
// Dónde hay pintura de verdad (lo más cerca del centro), para que la mano señale lo que ha pintado el niño y no un sitio vacío
function pintado(){const E=window.__estudio,M=E.motor,k=80,c=canvas(k,Math.round(k*M.h/M.w)),x=c.getContext('2d');x.drawImage(M.capa.c,0,0,c.width,c.height);const d=x.getImageData(0,0,c.width,c.height).data;let m=1e9,q=[k/2,c.height/2];for(let i=0;i<k*c.height;i++)if(d[i*4+3]>150){const X=i%k,Y=i/k|0,D=(X-k/2)**2+(Y-c.height/2)**2;if(D<m){m=D;q=[X+.5,Y+.5]}}const v=E.vista(),r=$('.lienzo').getBoundingClientRect(),z=M.w/k;return[(v.x+q[0]*z*v.k)/r.width,(v.y+q[1]*z*v.k)/r.height]}
const enPintura=()=>[pintado()],sobrePintura=()=>{const[a,b]=pintado();return[...Array(14)].map((_,i)=>[Math.max(.05,Math.min(.95,a-.14+i/13*.28)),b])};
const cuenta=k=>()=>window.__estudio.motor.cuenta[k],mas=k=>b=>window.__estudio.motor.cuenta[k]>b;
const papel=(t,o={})=>({en:'.lienzo',t,lienzo:true,ruta:CURVA,antes:cuenta('trazos'),ok:mas('trazos'),...o});
const pasos0=()=>window.__estudio.motor.pasos.length;
const toque=(t,o={})=>papel(t,{ruta:null,antes:()=>window.__estudio.motor.pos,ok:b=>window.__estudio.motor.pos>b,...o});
const abreColores={si:()=>!visible($('.tiras .tinta'))&&!visible($('.panel .tinta')),en:'.opciones .solochico',t:'Toca la paleta.'};
const color=(t,c)=>({en:()=>$$('.tiras .tinta,.panel .tinta').filter(visible).find(b=>b.getAttribute('aria-label')==='Color '+c)||$$('.tiras .tinta,.panel .tinta').find(visible),t});
export const GUIAS={
  pintar:['Pintar','paint-brush',()=>[papel('Pon el dedo en el papel. ¡Y muévelo!'),abreColores,color('Ahora toca el color rojo.','#e5243b'),papel('¡Pinta otra vez!')]],
  colorear:['Colorear un dibujo','images',()=>[{en:'.arriba .btn[aria-label="Dibujos"]',t:'Toca el botón amarillo.'},{en:'.rejilla',mano:'.rejilla .carta',lienzo:true,t:'Elige un dibujo. ¡El que más te guste!',ok:()=>!$('.biblio')},abreColores,color('Toca un color.','#ffc81e'),toque('Ahora toca el dibujo. ¡Se pinta solo!')]],
  bote:['El bote de pintura','paint-bucket',()=>[{en:her('bote'),t:'Toca el bote de pintura.'},abreColores,color('Toca el color azul.','#2f9bea'),toque('Toca el papel. ¡Hala, todo azul!')]],
  atras:['Deshacer','arrow-u-up-left',()=>[papel('Pinta una raya.'),{en:'.arriba .btn[aria-label="Deshacer"]',t:'¿No te gusta? Toca la flecha. ¡Desaparece!'},{en:'.arriba .btn[aria-label="Rehacer"]',t:'Toca la otra flecha. ¡Ha vuelto!'}]],
  borrar:['Borrar','eraser',()=>[papel('Pinta una raya gorda.'),{en:her('goma'),t:'Toca la goma.'},papel('Pasa la goma por encima.',{ruta:sobrePintura,antes:pasos0,ok:b=>pasos0()>b})]],
  tamano:['Fino o gordo','circles-three',()=>[{si:()=>!!$('.gordos'),en:()=>$$('.gordos button').at(-1),t:'Toca el punto más gordo.'},{si:()=>!$('.gordos'),en:'.opciones [aria-label="Tamaño"]',t:'Mueve la bolita. Así cambia el tamaño.',ruta:[[.1,.5],[.5,.5],[.9,.5]],antes:()=>window.__estudio.motor.tam,ok:b=>window.__estudio.motor.tam!==b},papel('Pinta. ¡Qué gordo!')]],
  pegatina:['Pegatinas','sticker',()=>[{en:her('pegatina'),t:'Toca la pegatina.'},{en:'.velo .grandes',mano:'.velo .grandes button',t:'Elige una. ¡La que quieras!',lienzo:true,ok:()=>!$('.velo .grandes')},toque('Toca el papel para pegarla.')]],
  forma:['Formas','shapes',()=>[{en:her('forma'),t:'Toca las formas.'},{si:()=>!!$('.velo .grandes'),en:'.velo .grandes',mano:'.velo .grandes button',lienzo:true,t:'Elige una forma.',ok:()=>!$('.velo .grandes')},papel('Pon el dedo y estira. ¡La forma crece!',{ruta:RECTA,antes:cuenta('formas'),ok:mas('formas')})]],
  magica:['Goma mágica','broom',()=>[papel('Pinta algo.'),{en:her('borrazona'),t:'Toca la escoba.'},papel('Toca lo que has pintado. ¡Desaparece!',{ruta:enPintura,antes:pasos0,ok:b=>pasos0()>b})]],
  espejo:['Dibujar en espejo','flower-lotus',()=>[{en:'.arriba .btn[aria-label="Espejo"]',t:'Toca la flor.'},{en:()=>$('.velo .chips button:nth-child(2)'),t:'Toca aquí.'},papel('Pinta a un lado. ¡Sale en los dos!',{ruta:CURVA.map(([x,y])=>[x*.5+.15,y])})]],
  guardar:['Guardar','floppy-disk',()=>[papel('Haz un dibujo.'),{en:'.arriba .btn[aria-label="Guardar"]',t:'Toca el botón verde. Tu dibujo se guarda.'},{en:()=>$$('.velo .btn').find(b=>/Seguir/.test(b.textContent)),t:'¡Guardado! Toca el pincel para seguir.'}]],
  capas:['Capas','stack',()=>[{si:()=>!visible($('.solapas')),en:'.opciones .solochico',t:'Abre el panel.'},{en:()=>$$('.solapas button')[1],t:'Toca Capas. Son hojas transparentes.'},{en:'.panel .btn[aria-label="Nueva capa"]',t:'Añade una hoja nueva.'},papel('Pinta en ella. Lo de debajo no se estropea.')],1],
  texto:['Escribir','text-t',()=>[{en:her('texto'),t:'Toca la letra T.'},{en:'.lienzo',lienzo:true,t:'Toca donde quieras escribir.',ok:()=>!!$('.velo textarea')},{en:'.velo textarea',t:'Escribe tu nombre.',ok:()=>$('.velo textarea')?.value.length>1},{en:()=>$$('.velo .btn').find(b=>/Ponerlo/.test(b.textContent)),t:'Toca Ponerlo.'}],1],
  mover:['Mover y girar','arrows-out-cardinal',()=>[papel('Pinta algo.'),{en:her('mover'),t:'Toca las cuatro flechas.'},papel('Arrastra tu dibujo. ¡Se mueve!',{ruta:sobrePintura,antes:()=>null,ok:()=>!!window.__estudio.motor.flot})],1],
  efectos:['Efectos','sliders-horizontal',()=>[papel('Pinta algo con muchos colores.'),{en:'.arriba .btn[aria-label="Efectos"]',t:'Toca Efectos.'},{en:()=>$('.velo .chips button:nth-child(4)'),t:'Toca Cambiar tono.'},{en:()=>$$('.velo .btn').find(b=>/Aplicar/.test(b.textContent)),t:'¿Te gusta? Toca Aplicar.'}],1]};
// Se empieza siempre con un rotulador en la mano: si estaba puesto el bote, «pinta una raya» no se podría hacer
export function guia(k){const g=GUIAS[k],E=window.__estudio;if(!E)return;E?.motor.fijar();if(!E?.dibuja())E?.elige('rotu');return pasoAPaso(k,g[2]())}
export function menuGuias(nivel){const L=Object.entries(GUIAS).filter(([,g])=>(g[3]||0)<=nivel);const sig=L.find(([k])=>!vista(k))?.[0];
  const m=modal('¿Qué quieres aprender?',h('div',{class:'guias'},L.map(([k,[n,i]])=>h('button',{type:'button','data-g':k,class:'guia-c'+(vista(k)?' hecha':'')+(k===sig?' sig':''),onclick:()=>{sfx('pop');m.cerrar();guia(k)}},ico(i),h('span',{},n),vista(k)?h('em',{},ico('star')):null))),{cls:'ancho'});say('¿Qué quieres aprender? Toca un dibujo.')}
/* Primera vez que se entra: dos o tres pasos y a disfrutar */
export function primeraGuia(donde,tiene){if(app.perfil.modo==='pro'||vista(donde))return;if(donde==='casa')return pasoAPaso('casa',[{en:'.p1',t:'¡Hola! Soy Lápi. Toca la mariposa para dibujar.'}],{premio:false});
  if(tiene){if(!vista('colorear'))pasoAPaso('colorear',[abreColores,color('Toca un color.','#ffc81e'),toque('Ahora toca el dibujo. ¡Se pinta solo!')])}else if(!vista('pintar'))guia('pintar')}
export const guiaCasa=()=>pasoAPaso('casa',[{en:'.p1',mira:4200,t:'La mariposa: para dibujar lo que quieras.'},{en:'.p2',mira:4200,t:'La rana: para colorear dibujos.'},{en:'.p3',mira:4200,t:'El castillo: para aprender jugando.'},{en:'.p4',mira:4200,t:'El cohete: para aprender a escribir con el teclado.'},{en:'.galeria',mira:4600,t:'Y aquí abajo se guardan tus dibujos. ¡Toca donde quieras!'}],{premio:false});
/* Cómo se usa cada herramienta, en una frase. Se dice las dos primeras veces; luego, solo el nombre. */
export const COMO={lapiz:'Para rayas finitas',cera:'Pinta como en el cole',rotu:'Pinta fuerte y liso',pincel:'Despacio sale gordo, deprisa sale fino',acuarela:'Pinta con agua. Pasa dos veces y sale más oscuro',oleo:'Se notan los pelos del pincel',tiza:'Como en la pizarra',spray:'Déjalo quieto y sale más pintura',aero:'Una nube suave de color',fluor:'Se ve lo que hay debajo',pluma:'Para letras elegantes',neon:'¡Brilla! Queda mejor sobre negro',arco:'Todos los colores en una raya',brillo:'Purpurina que no mancha',estrellas:'Un camino de estrellas',corazones:'Un camino de corazones',burbujas:'¡Pompas!',hierba:'Para el césped y el pelo',puntos:'Una fila de puntitos',pixel:'Como en los videojuegos',redes:'Da vueltas y teje una telaraña',huellas:'¡Alguien ha pasado por aquí!',confeti:'¡Es una fiesta!',hojas:'Para los árboles',nieve:'Para el invierno',notas:'Pinta una canción',lana:'Un hilo gordito y suave',cinta:'Para envolver regalos',costura:'Cose tu dibujo',ceradura:'Suave. Aprieta varias veces',goma:'Pásala por encima para borrar',
  bote:'Toca un hueco y se llena de color',pegatina:'Elige una y toca el papel',forma:'Pon el dedo y estira',borrazona:'Toca un trozo pintado y desaparece',cambia:'Elige un color y toca el que quieras cambiar',texto:'Toca el papel y escribe',degradado:'Arrastra: un color se convierte en otro',gotero:'Toca un color del dibujo para cogerlo',mover:'Arrastra lo que has pintado',marco:'Rodea un trozo con un cuadro',lazo:'Rodea un trozo con el dedo',varita:'Toca un color y se elige entero',dedo:'Mezcla la pintura con el dedo',borroso:'Pasa por encima y se ve borroso',aclarar:'Pasa por encima y se aclara',oscurecer:'Pasa por encima y se oscurece',clonar:'Copia un trozo en otro sitio',mano:'Mueve el papel'};
export function diHerramienta(k,n){const v=(app.perfil.oidas||={});v[k]=(v[k]||0)+1;if(v[k]<4)savePerfil();say(v[k]<=2&&COMO[k]?`${n.split(':')[0]}. ${COMO[k]}.`:n.split(':')[0])}
