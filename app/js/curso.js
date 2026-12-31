// Aventura: mapa de mundos, lecciones, estrellas y aprendizaje que se adapta a cada niño.
import {h,btn,ico,app,savePerfil,sfx,say,callar,lapi,modal,toast,confeti,svgEl,clamp,sys,canvas,loadImg,store} from './util.js';
import {MUNDOS,HABIL,RANGOS,ORDEN,PREVIO,TOTAL} from './curso-datos.js';
import {demo,paraDemo} from './guia.js';
import {JUEGOS,reto} from './actividades.js';
import {pegatinas} from './estudio.js';
const P=()=>app.perfil.curso||(app.perfil.curso={est:{},hab:{},fallos:{},hoy:''});
const clave=(w,m)=>w+'-'+m;
export const hechas=()=>Object.keys(P().est).length;
export const rango=()=>RANGOS.filter(r=>hechas()>=r[0]).pop()[1];
export function abierta(w,m){if(store.get('padres',{}).todo||P().est[clave(w,m)])return true;if(m>0)return!!P().est[clave(w,m-1)];return w===0||!!MUNDOS[w].libre||Object.keys(P().est).filter(k=>k.startsWith((PREVIO[w]??w-1)+'-')).length>=4}
const orden=()=>ORDEN(app.perfil.edad<=5);
export function siguiente(){for(const w of orden())for(let m=0;m<6;m++)if(!P().est[clave(w,m)]&&abierta(w,m))return[w,m];return null}
// Margen de acierto: más amplio cuanto más pequeño es el niño o si esa habilidad le cuesta; más exigente si domina.
export function margen(hab,w,m){const e=clamp(1.75-(app.perfil.edad-4)*.12,1,1.75),d=P().hab[hab]??.6,f=Math.min(P().fallos[clave(w,m)]||0,3);return e*(1.35-d*.55)*(1+f*.25)}
export function repaso(){if(hechas()<4)return null;const c=Object.entries(P().hab).filter(([,v])=>v<.72).sort((a,b)=>a[1]-b[1])[0];if(!c)return null;const w=MUNDOS.findIndex(q=>q.h===c[0]);let mejor=null,mn=4;for(let m=0;m<5;m++){const s=P().est[clave(w,m)];if(s&&s<mn){mn=s;mejor=[w,m]}}return mejor&&{hab:c[0],w:mejor[0],m:mejor[1]}}
const emo=(id,B)=>B?.items.find(i=>i.id.endsWith('-'+id))?.svg;
export function abrirMapa(cont,{B,pedirPadres,alSalir}){
  callar();const volver=()=>abrirMapa(cont,{B,pedirPadres,alSalir}),sig=siguiente(),rep=repaso(),tot=Object.values(P().est).reduce((a,b)=>a+b,0);
  const mapa=h('div',{class:'mapa'},orden().map((w,pos)=>{const W=MUNDOS[w],ab=abierta(w,0),n=[...Array(6)].filter((_,m)=>P().est[clave(w,m)]).length;
    return h('section',{class:'mundo'+(ab?'':' cerrado'),style:{'--m':W.c}},h('header',{},h('div',{class:'sello',html:pegatinas().find(p=>p.id===W.i)?.svg||emo(W.i,B)||''}),h('div',{},h('small',{},'Mundo '+(pos+1)),h('h3',{},W.n),h('p',{},ab?W.cuento:`Completa 4 misiones de «${MUNDOS[PREVIO[w]??w-1].n}» para llegar aquí.`)),h('b',{class:'cuantas'},n+'/6')),
      h('div',{class:'camino'},W.m.map((q,m)=>{const s=P().est[clave(w,m)]||0,a=abierta(w,m),es=sig&&sig[0]===w&&sig[1]===m;return h('button',{type:'button',class:`parada${s?' hecha':''}${es?' sig':''}${m===5?' jefe':''}`,disabled:!a,'aria-label':`${q.t}. ${s?s+' estrellas':a?'Sin hacer':'Cerrada'}`,onclick:()=>{sfx('pop');abrirMision(cont,w,m,{volver,pedirPadres})}},es?lapi('mini'):null,h('i',{},a?(m===5?ico('crown-simple'):m+1):ico('lock')),h('span',{},q.t),h('em',{},[1,2,3].map(k=>h('u',{class:k<=s?'on':''},ico('star')))))})))}));
  cont.replaceChildren(h('div',{class:'pantalla curso'},h('header',{class:'arriba'},btn('house','Inicio',alSalir,'redondo'),h('h1',{},'La gran aventura'),h('span',{class:'hueco'}),h('span',{class:'ficha-r'},ico('graduation-cap'),rango()),h('span',{class:'ficha-r'},ico('star'),`${tot} de ${TOTAL*3}`)),
    h('div',{class:'avisos'},sig?btn('play','Seguir: '+MUNDOS[sig[0]].m[sig[1]].t,()=>abrirMision(cont,...sig,{volver,pedirPadres}),'verde grande'):btn('medal','Mi diploma',diploma,'verde grande'),sig&&hechas()>=60?btn('medal','Mi diploma',diploma,'grande'):null,rep?btn('lightbulb','Repaso de Lápi: '+HABIL[rep.hab],()=>abrirMision(cont,rep.w,rep.m,{volver,pedirPadres}),'amarillo grande'):null,btn('sticker','Mis premios',album,'grande')),mapa));
  mapa.querySelector('.sig')?.scrollIntoView({block:'center'})}
function album(){const E=pegatinas(),n=hechas();modal('Mis premios',h('div',{},h('p',{class:'nota'},n?`Tienes ${n} de ${TOTAL}. Cada misión nueva regala una pegatina.`:'Completa tu primera misión para ganar una pegatina.'),h('div',{class:'grandes album'},E.slice(0,TOTAL).map((p,i)=>h('div',{class:i<n?'':'falta',html:i<n?p.svg:'<b>?</b>'})))),{cls:'ancho'})}
export function lienzoDiploma(nombre){const c=canvas(1600,1130),x=c.getContext('2d');x.fillStyle='#fff8e6';x.fillRect(0,0,1600,1130);['#e5243b','#ff7a1a','#ffc81e','#17a34a','#2f9bea','#7a3ff2'].forEach((k,i)=>{x.strokeStyle=k;x.lineWidth=14;x.strokeRect(24+i*14,24+i*14,1552-i*28,1082-i*28)});x.fillStyle='#2b1a45';x.textAlign='center';x.font='800 96px "Baloo 2"';x.fillText('Diploma de artista',800,290);x.font='500 44px "Baloo 2"';x.fillText('La Academia Camalápiz reconoce que',800,400);x.font='400 130px Pacifico';x.fillStyle='#e0447c';x.fillText(nombre,800,570,1300);x.fillStyle='#2b1a45';x.font='500 44px "Baloo 2"';x.fillText('ha completado los mundos de la gran aventura',800,690);x.fillText('y ya es '+rango(),800,750);x.font='500 34px "Baloo 2"';x.fillText(new Date().toLocaleDateString('es-ES',{dateStyle:'long'}),800,980);return c}
async function diploma(){const c=lienzoDiploma(app.perfil.nombre);const e=lapi();e.setAttribute('width',260);e.setAttribute('height',170);let s=e.outerHTML.replace(/var\(--c\)/g,'#8fd32c').replace(/var\(--o\)/g,'#5c9a12');try{c.getContext('2d').drawImage(await loadImg('data:image/svg+xml,'+encodeURIComponent(s)),670,790,260,170)}catch{}const u=c.toDataURL();confeti();sfx('fiesta');modal('¡Enhorabuena!',h('div',{class:'columna centro'},h('img',{src:u,class:'previa',alt:'Diploma'}),btn('download-simple','Guardar diploma',async()=>{const r=await sys.guardar('Diploma-Camalapiz.png',u);if(r)toast('Diploma guardado en '+r,'check')},'verde')))}
export function abrirMision(cont,w,m,{volver,pedirPadres}){
  paraDemo();const W=MUNDOS[w],q=W.m[m],hab=W.h;let i=0;
  const cab=(paso,tot)=>h('header',{class:'arriba',style:{'--m':W.c}},btn('arrow-left','Volver al mapa',()=>{callar();paraDemo();volver()},'redondo'),h('h1',{},q.t),h('span',{class:'hueco'}),h('div',{class:'pasos'},[...Array(tot)].map((_,k)=>h('i',{class:k<=paso?'on':''}))),paso===tot-1&&q.j!=='reto'?btn('hand-pointing','Enséñame',()=>{sfx('toc');if(ORD[q.j])say(ORD[q.j]);ensena(2)},'amarillo'):null,btn('speaker-high','Repetir en voz alta',()=>{const v=app.ajustes.voz;app.ajustes.voz=true;say(say.last);app.ajustes.voz=v},'redondo'));
  const tot=q.l.length+1;
  function leccion(){const[t,d]=q.l[i];say(t);cont.replaceChildren(h('div',{class:'pantalla mision',style:{'--m':W.c}},cab(i,tot),h('div',{class:'leccion'},h('div',{class:'pizarra'},svgEl(d)),h('div',{class:'habla'},lapi('','hala'),h('p',{},t)),h('div',{class:'fila centro'},i?btn('caret-left','Atrás',()=>{i--;leccion()},'grande'):null,btn('caret-right',i<q.l.length-1?'Siguiente':'¡A jugar!',()=>{sfx('toc');i++;i<q.l.length?leccion():jugar()},'verde grande')))))}
  // Una orden corta por juego. Las que llevan voz propia (preguntas, mezclas…) dicen la suya
  const ORD={traza:q.d.oculto?'Dibuja la mitad que falta.':'Pon el dedo en el punto verde y sigue el camino.',construye:'Lleva cada pieza a su sombra.',coloca:'Lleva cada cosa a su mejor sitio.',pinta:'Toca un color. Luego toca un trozo.',sombra:'Pinta el lado donde no llega el sol.',pixel:'Copia el dibujo, cuadrito a cuadrito.',parejas:'Levanta dos cartas. ¿Son iguales?',une:'Toca los números en orden.'};
  let J=null;const ensena=v=>{if(J?.demo)demo(J.demo(),{seguido:J.seguido,vueltas:v})};
  function jugar(){if(q.j==='reto')return reto(cont,q.d,{titulo:q.t,pedirPadres,alSalir:volver,alFin:n=>premio(n)});
    const F=P().fallos[clave(w,m)]||0,ctx={tol:margen(hab,w,m),ayuda:F>=1},caja=h('div',{class:'juego j-'+q.j}),pie=h('div',{class:'fila centro pie'});if(ORD[q.j])say(ORD[q.j]);
    cont.replaceChildren(h('div',{class:'pantalla mision',style:{'--m':W.c}},cab(tot-1,tot),ORD[q.j]?h('p',{class:'orden'},ORD[q.j]):null,caja,pie));
    J=JUEGOS[q.j](caja,q.d,ctx);window.__juego={J,q,ctx};
    // Los pequeños ven siempre la demostración; los demás, la primera vez que aparece cada juego
    const vj=(P().vistos||={});if(app.perfil.edad<=5||!vj[q.j]||F){vj[q.j]=1;savePerfil();setTimeout(()=>caja.isConnected&&ensena(1),900)}
    if(J.auto)J.auto.then(n=>{if(caja.isConnected)premio(n)});else pie.append(btn('arrow-counter-clockwise','Empezar otra vez',()=>{J.otra();sfx('toc')},'grande'),btn('check','¡Listo!',()=>{if(J.vacio())return say('Primero inténtalo tú'),toast('Primero inténtalo tú','hand-pointing');premio(J.nota())},'verde grande listo'))}
  function premio(n){callar();paraDemo();const c=P(),k=clave(w,m),est=n>=.8?3:n>=.55?2:1,nueva=!c.est[k],antes=rango();
    c.hab[hab]=c.hab[hab]==null?n:c.hab[hab]*.65+n*.35;if(n<.55)c.fallos[k]=(c.fallos[k]||0)+1;else delete c.fallos[k];c.est[k]=Math.max(c.est[k]||0,est);savePerfil();
    sfx(est===3?'fiesta':'estrella');if(est>1)confeti(est*30);const msg=est===3?'¡Espectacular! Tres estrellas.':est===2?'¡Muy bien! Cada vez te sale mejor.':'¡Buen intento! Ya has ganado una estrella. Si repites, te ayudo con pistas.';say(msg);
    const g=pegatinas()[hechas()-1],s=siguiente(),sube=rango()!==antes;
    cont.replaceChildren(h('div',{class:'pantalla premio',style:{'--m':W.c}},h('div',{class:'estrellas'},[1,2,3].map(q=>h('span',{class:q<=est?'on':''},ico('star')))),h('div',{class:'habla'},lapi(est>1?'salta':'','hala'),h('p',{},msg)),sube?h('p',{class:'sube'},'Nuevo rango: '+rango()):null,nueva&&g?h('div',{class:'regalo'},h('div',{html:g.svg}),h('p',{},'Has ganado una pegatina: '+g.n)):null,
      h('div',{class:'fila centro'},btn('arrow-counter-clockwise',est<3?'Mejorar con pistas':'Otra vez',()=>{i=0;q.j==='reto'?jugar():jugar()},est<2?'amarillo grande':'grande'),btn('map-trifold','Mapa',volver,'grande'),s?btn('caret-right','Siguiente misión',()=>abrirMision(cont,...s,{volver,pedirPadres}),'verde grande'):btn('medal','¡Ver mi diploma!',diploma,'verde grande'))))}
  leccion()}
