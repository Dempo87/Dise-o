// Pantalla de dibujo: herramientas, opciones, capas, zoom y atajos de teclado.
import {$,$$,h,btn,ico,app,sfx,say,toast,modal,confirmar,canvas,clamp,uid,dbPut,cBlob,sys,setAppColor,lapi,loadImg,store,savePerfil,icoSvg,sinSitio} from './util.js';
import {Motor,FORMAS} from './motor.js';
import {PINCELES} from './pinceles.js';
import {panelColor,PALETAS} from './color.js';
import {abrirBiblioteca} from './biblioteca.js';
import {menuGuias,primeraGuia,cierraGuia,diHerramienta} from './guia.js';
let PEG;export async function cargarPegatinas(){PEG=await(await fetch('assets/pegatinas.json')).json();return PEG}
export const pegatinas=()=>PEG;
const HERR={
  bote:['Bote de pintura','paint-bucket',0,'G'],pegatina:['Pegatinas','sticker',0,'K'],forma:['Formas','shapes',0,'U'],texto:['Texto','text-t',1,'T'],degradado:['Degradado','gradient',1,'D'],gotero:['Cuentagotas','eyedropper',1,'I'],
  mover:['Mover y girar','arrows-out-cardinal',1,'V'],marco:['Seleccionar','selection',1,'M'],lazo:['Lazo','lasso',2,'L'],varita:['Varita mágica','magic-wand',2,'W'],
  dedo:['Difuminar con el dedo','hand-pointing',1,'S'],borroso:['Desenfocar','drop',2,'R'],aclarar:['Aclarar','sun',2,'O'],oscurecer:['Oscurecer','moon',2,'P'],clonar:['Clonar','stamp',2,'C'],borrazona:['Goma mágica: borra un trozo entero','broom',0,'J'],cambia:['Cambiar un color por otro','swap',1,'Q'],mano:['Mover el papel','hand',1,'H']};
const TRAZOC={cera:'#e5243b',rotu:'#2f9bea',pincel:'#7a3ff2',acuarela:'#1779c4',oleo:'#e8472b',tiza:'#8a5fd0',spray:'#17a34a',aero:'#e0447c',fluor:'#f2c200',neon:'#ff2079',brillo:'#f0a800',estrellas:'#f0a800',corazones:'#e0447c',burbujas:'#2f9bea',hierba:'#3f9a2a',puntos:'#ff7a1a',huellas:'#8a5230',hojas:'#3f9a2a',nieve:'#36a9e1',notas:'#7a3ff2',lana:'#e0447c',cinta:'#e5243b',costura:'#2647d8',ceradura:'#17a34a',pixel:'#17a34a',redes:'#2b1a45'};
const TECLAP={lapiz:'N',pincel:'B',goma:'E'};
const NIV={peques:0,explora:1,pro:2};
export async function abrirEstudio(cont,{obra,plantilla,mision,alSalir,pedirPadres}){
  const abierta=obra&&await Motor.abrir(obra.d); // antes de tocar la pantalla: si está dañada, no se pierde el sitio
  if(!app.perfil)return; // se cambió de artista mientras se abría
  const nivel=mision?Math.max(NIV[app.perfil.modo],mision.nivel??1):NIV[app.perfil.modo];
  let M,her='rotu',ultPincel='rotu',vista={k:1,x:0,y:0},opF={t:'elipse',relleno:true,borde:false},opB='liso',col2='#ffffff',opD='lineal',peg=PEG[0],txt={fuente:'Baloo 2',borde:false},id=uid(),fotos=[],rejilla=false,vivo=true,cloOri=null,espacio=false;
  const kt='tams:'+app.perfil.id,tams=store.get(kt,{});let guardada=!!obra,cola=Promise.resolve(),saliendo=false;
  const pant=canvas(10,10);pant.className='lienzo';const px=pant.getContext('2d');
  const zona=h('div',{class:'zona'},pant),dock=h('nav',{class:'dock','aria-label':'Herramientas'}),barra=h('div',{class:'opciones'}),lado=h('aside',{class:'panel'}),flotB=h('div',{class:'flotante oculto'});
  const bU=btn('arrow-u-up-left','Deshacer',()=>M.deshacer()?sfx('toc'):0,'redondo'),bR=btn('arrow-u-up-right','Rehacer',()=>M.rehacer()?sfx('toc'):0,'redondo');
  const top=h('header',{class:'arriba'},btn('house','Inicio',salir,'redondo'),h('div',{class:'mascota'},lapi()),bU,bR,btn('question','¿Cómo se hace?',()=>{termina();menuGuias(nivel)},'azul'),h('span',{class:'hueco'}),
    btn('images','Dibujos',biblio,'amarillo'),btn('file-plus','Nuevo',nuevo),nivel?btn('sliders-horizontal','Efectos',efectos):null,btn('flower-lotus','Espejo',simetria),nivel?btn('play','Ver cómo lo hice',pelicula):null,btn('floppy-disk','Guardar',()=>guardar(true),'verde'));
  cont.replaceChildren(h('div',{class:`estudio n${nivel} ${app.perfil.mano==='izq'?'zurdo':''}`},top,dock,zona,barra,nivel?lado:null,flotB));
  // Tamaño del papel según la pantalla. Desde aquí no se espera a nada: si hubiera pausas, un niño rápido tocaría botones a medio montar
  const z0=zona.getBoundingClientRect();
  if(obra){M=abierta;id=obra.id}else{const as=clamp(z0.width/z0.height,.62,2.1),W=as>=1?1600:Math.round(1600*as);M=new Motor(W,Math.round(W/as))}
  const usarPlantilla=(it,img,modo)=>{M.ponPlantilla(img,{modo,id:it.id,n:it.n,lleno:it.cat==='escenas'});if(modo==='colorear'&&nivel===0)elige('bote');else elige(modo==='repasar'?'rotu':'bote');pintaCapas();encaja()};
  if(plantilla)M.ponPlantilla(plantilla.img,{modo:plantilla.modo,id:plantilla.it.id,n:plantilla.it.n,lleno:plantilla.it.cat==='escenas'});
  M.color=app.color;M.pulso=app.perfil.pulso??.35;
  let pide=false;const pinta=()=>{if(pide||!vivo)return;pide=true;requestAnimationFrame(()=>{pide=false;if(vivo)dibuja()})};
  function conecta(){M.on('pinta',pinta).on('historia',()=>{bU.disabled=!M.pos;bR.disabled=M.pos>=M.pasos.length}).on('capas',pintaCapas).on('sel',flotante).on('uso',()=>{foto();mision?.revisa(M);miniCapas()});bU.disabled=!M.pos;bR.disabled=M.pos>=M.pasos.length}
  conecta();
  function dibuja(){const d=devicePixelRatio||1,W=zona.clientWidth,H=zona.clientHeight;if(pant.width!==Math.round(W*d)||pant.height!==Math.round(H*d)){pant.width=Math.round(W*d);pant.height=Math.round(H*d)}
    px.setTransform(1,0,0,1,0,0);px.clearRect(0,0,pant.width,pant.height);const k=vista.k*d;px.setTransform(k,0,0,k,vista.x*d,vista.y*d);
    px.save();px.shadowColor='rgba(43,26,69,.28)';px.shadowBlur=22*d;px.shadowOffsetY=6*d;px.fillStyle='#fff';px.fillRect(0,0,M.w,M.h);px.restore();
    px.save();px.beginPath();px.rect(0,0,M.w,M.h);px.clip();px.imageSmoothingQuality='high';M.componer(px);
    if(rejilla){px.strokeStyle='rgba(122,63,242,.35)';px.lineWidth=1.5/vista.k;px.beginPath();for(let i=1;i<3;i++){px.moveTo(M.w*i/3,0);px.lineTo(M.w*i/3,M.h);px.moveTo(0,M.h*i/3);px.lineTo(M.w,M.h*i/3)}px.stroke()}
    if(M.sim!=='no'){px.setLineDash([12/vista.k,10/vista.k]);px.strokeStyle='rgba(224,68,124,.55)';px.lineWidth=2/vista.k;px.beginPath();const n=M.sim==='mandala'?M.ejes:M.sim==='cuatro'?4:2;if(M.sim==='doble'){px.moveTo(0,M.h/2);px.lineTo(M.w,M.h/2)}else for(let i=0;i<n;i++){const a=i*2*Math.PI/n;px.moveTo(M.w/2,M.h/2);px.lineTo(M.w/2+Math.sin(a)*2e3,M.h/2-Math.cos(a)*2e3)}px.stroke();px.setLineDash([])}
    if(M.selB)px.drawImage(M.selB,0,0);
    if(gesto?.previa)gesto.previa(px);px.restore();
    const e=M.esquinas();if(e){px.strokeStyle='#7a3ff2';px.lineWidth=2.5/vista.k;px.beginPath();[e.tl,e.tr,e.br,e.bl].forEach((p,i)=>px[i?'lineTo':'moveTo'](p.x,p.y));px.closePath();px.stroke();const r=11/vista.k;for(const q of['tl','tr','br','bl','giro']){px.fillStyle=q==='giro'?'#ffb02e':'#fff';px.beginPath();px.arc(e[q].x,e[q].y,r,0,7);px.fill();px.stroke()}}
    if(cloOri&&her==='clonar'){px.strokeStyle='#e0447c';px.lineWidth=3/vista.k;px.beginPath();px.arc(cloOri.x,cloOri.y,14/vista.k,0,7);px.stroke()}}
  function encaja(){const W=zona.clientWidth,H=zona.clientHeight;if(W<40||H<40)return;const k=Math.min((W-24)/M.w,(H-24)/M.h);vista={k,x:(W-M.w*k)/2,y:(H-M.h*k)/2};pinta()}
  const zoom=(f,cx=zona.clientWidth/2,cy=zona.clientHeight/2)=>{const k=clamp(vista.k*f,.1,12),q=k/vista.k;vista={k,x:cx-(cx-vista.x)*q,y:cy-(cy-vista.y)*q};pinta()};
  const punto=e=>{const b=pant.getBoundingClientRect();return{x:(e.clientX-b.left-vista.x)/vista.k,y:(e.clientY-b.top-vista.y)/vista.k}};

  /* ---- Herramientas ---- */
  function elige(t){M.fijar();if(!HERR[t]&&!PINCELES[t])return;her=t;if(PINCELES[t]){M.pincel=t;if(t!=='goma')ultPincel=t}M.tam=tams[t]??PINCELES[t]?.t??({dedo:60,borroso:70,aclarar:80,oscurecer:80,clonar:60,pegatina:44,forma:12,texto:24}[t]||20);$$('.dock .on').forEach(b=>b.classList.remove('on'));$(`.dock [data-h="${t}"]`)?.classList.add('on');cursor();opciones();pinta()}
  function muestraTrazo(b,k){try{const m=new Motor(120,120),B=PINCELES[k];m.color=TRAZOC[k]||'#2b1a45';m.pincel=k;m.pulso=0;m.tam=({redes:34,spray:50,aero:60,brillo:52,hierba:52,burbujas:40,estrellas:44,corazones:44,acuarela:44,oleo:34,cera:30,pixel:16,puntos:16,neon:22,lapiz:9,rotu:17,pincel:22,tiza:28,arco:24,pluma:26,fluor:34,huellas:40,confeti:46,hojas:44,nieve:42,notas:46,lana:26,cinta:24,costura:15,ceradura:16})[k]||20;m.empezar({x:24,y:86});for(let i=1;i<=30;i++){const u=i/30;m.mover({x:24+u*72,y:60+Math.cos(u*5.6)*30},1,true)}m.acabar();b.querySelector('.icow').replaceWith(m.capa.c)}catch{}return b}
  function boton(t,n,i){const b=btn(i,n,()=>{sfx('toc');diHerramienta(t,n);elige(t);if(t==='pegatina')elegirPeg();if(t==='forma'&&nivel===0)elegirForma()},'her');b.dataset.h=t;const k=HERR[t]?.[3]||TECLAP[t];if(k)b.title=`${n} (${k})`;return b}
  // Lo que más se usa va arriba, siempre a la vista; después los pinceles y, al final, lo especial
  const ARRIBA=['bote','pegatina','forma','borrazona',...(nivel>1?['texto']:[])],hs=k=>boton(k,HERR[k][0],HERR[k][1]);
  dock.append(boton('goma','Goma','eraser'),...ARRIBA.map(hs),h('hr'),...Object.entries(PINCELES).filter(([k,p])=>k!=='goma'&&p.nivel<=nivel).map(([k,p])=>muestraTrazo(boton(k,p.n,p.i),k)),...(nivel?[h('hr')]:[]),...Object.keys(HERR).filter(k=>!ARRIBA.includes(k)&&HERR[k][2]<=nivel).map(hs));
  function cursor(){const c={mano:'grab',texto:'text',gotero:'crosshair',mover:'move'}[her];if(c){pant.style.cursor=c;return}
    if(PINCELES[her]||['dedo','borroso','aclarar','oscurecer','clonar'].includes(her)){const s=clamp(M.tam*vista.k,6,120),q=s+4;pant.style.cursor=`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${q}' height='${q}'><circle cx='${q/2}' cy='${q/2}' r='${s/2}' fill='none' stroke='#fff' stroke-width='3'/><circle cx='${q/2}' cy='${q/2}' r='${s/2}' fill='none' stroke='#2b1a45' stroke-width='1.5'/></svg>`)}") ${q/2} ${q/2}, crosshair`}else pant.style.cursor='crosshair'}
  const desl=(n,min,max,v,f,paso=1)=>{const o=h('output',{},''+v);return h('label',{class:'desl'},n,h('input',{type:'range',min,max,step:paso,value:v,'aria-label':n,oninput:e=>{o.textContent=e.target.value;f(+e.target.value)}}),o)};
  const interr=(n,v,f)=>h('label',{class:'interr'},h('input',{type:'checkbox',checked:v,onchange:e=>f(e.target.checked)}),n);
  const chips=(L,v,f)=>h('div',{class:'chips'},L.map(([k,n,i])=>h('button',{type:'button',class:k===v?'on':'','aria-label':n,title:n,onclick:e=>{sfx('toc');e.currentTarget.parentNode.querySelector('.on')?.classList.remove('on');e.currentTarget.classList.add('on');f(k)}},i?ico(i):n)));
  const conTam=()=>!['borrazona','cambia','bote','degradado','gotero','mover','marco','lazo','varita','mano'].includes(her);
  function opciones(){const O=[];const ponT=v=>{M.tam=v;tams[her]=v;store.set(kt,tams);cursor()};
    if(conTam())O.push(nivel===0?h('div',{class:'gordos'},[.45,1,2,3.4].map((k,i)=>{const b=Math.round((PINCELES[her]?.t||30)*k);return h('button',{type:'button',class:Math.abs(M.tam-b)<2?'on':'','aria-label':['Fino','Normal','Gordo','Gordísimo'][i],onclick:()=>{sfx('toc');ponT(b);opciones()}},h('i',{style:{width:10+i*11+'px',height:10+i*11+'px'}}))})):desl('Tamaño',1,her==='pegatina'?160:220,M.tam,ponT));
    if(nivel&&(PINCELES[her]||['bote','forma','degradado'].includes(her)))O.push(desl('Opacidad',5,100,Math.round(M.opac*100),v=>M.opac=v/100));
    if(PINCELES[her]&&nivel)O.push(desl('Pulso firme',0,95,Math.round(M.pulso*100),v=>{M.pulso=v/100;app.perfil.pulso=M.pulso;savePerfil()}));
    if(her==='forma'){O.push(nivel?chips(Object.entries(FORMAS).map(([k,i])=>[k,k[0].toUpperCase()+k.slice(1),i]),opF.t,k=>opF.t=k):btn(FORMAS[opF.t],'Cambiar forma',elegirForma),...(nivel?[interr('Rellena',opF.relleno,v=>opF.relleno=v),interr('Con borde',opF.borde,v=>opF.borde=v)]:[]))}
    if(her==='bote')O.push(chips([['liso','Liso','drop'],['lunares','Lunares','circles-three'],['rayas','Rayas','wave-sine'],['estrellas','Estrellas','star'],['corazones','Corazones','heart'],['cuadros','Cuadros','checkerboard'],['olas','Olas','waves'],['ladrillos','Ladrillos','wall'],['degradado','Degradado','gradient'],['arco','Arcoíris','rainbow']],opB,k=>opB=k));
    if(her==='degradado')O.push(chips([['lineal','Recto','line-segment'],['radial','Redondo','circle'],['arco','Arcoíris','rainbow']],opD,k=>opD=k));
    if((her==='degradado'||her==='bote')&&nivel)O.push(h('label',{class:'interr'},'Segundo color',h('input',{type:'color',value:col2,oninput:e=>col2=e.target.value})));
    if(her==='texto')O.push(h('select',{'aria-label':'Tipo de letra',onchange:e=>txt.fuente=e.target.value},['Baloo 2','Fredoka','Bangers','Pacifico','Playfair Display','Space Mono'].map(f=>h('option',{selected:f===txt.fuente,style:{'font-family':f}},f))),interr('Con borde',txt.borde,v=>txt.borde=v));
    if(her==='pegatina')O.push(btn('sticker','Elegir pegatina',elegirPeg,'amarillo'));
    if(her==='cambia')O.push(h('span',{class:'nota'},'Elige el color nuevo y toca en el dibujo el que quieres cambiar.'));if(her==='borrazona')O.push(h('span',{class:'nota'},'Toca un trozo pintado y desaparece.'));
    if(her==='clonar')O.push(h('span',{class:'nota'},'Primero toca lo que quieres copiar y luego pinta en otro sitio.'),btn('target','Elegir otro origen',()=>{cloOri=null;pinta()}));
    if(['marco','lazo','varita'].includes(her))O.push(btn('selection','Todo',()=>M.selTodo()),btn('arrows-clockwise','Invertir',()=>M.selInvertir()));
    if(her==='mover')O.push(h('span',{class:'nota'},'Arrastra para mover. Usa las esquinas para el tamaño y el punto amarillo para girar.'));
    if(nivel===0)O.push(h('div',{class:'tiras'},PALETAS['Básicos'].map(c=>h('button',{type:'button',class:'tinta'+(c===app.color?' on':''),style:{background:c},'aria-label':'Color '+c,onclick:()=>{sfx('pop');ponColor(c)}})),btn('palette','Más colores',()=>modal('Colores',panelColor(ponColor,0)),'redondo')));
    if(nivel)O.push(btn('palette','Color y capas',()=>lado.classList.toggle('abierto'),'solochico amarillo'));
    const Z=h('div',{class:'zum'},btn('magnifying-glass-minus','Alejar',()=>zoom(1/1.25),'redondo mini'),btn('frame-corners','Ver todo',encaja,'redondo mini'),btn('magnifying-glass-plus','Acercar',()=>zoom(1.25),'redondo mini'),nivel?btn('grid-four','Cuadrícula de tercios',()=>{rejilla=!rejilla;pinta()},'redondo mini'):null);barra.replaceChildren(h('div',{class:'barra-o'},...O),Z)}
  let pc;function ponColor(c){setAppColor(c);M.color=c;if(nivel===0)opciones();if(her==='goma')elige(ultPincel);if(nivel&&pc&&!pc.contains(document.activeElement))pc.refresca?.()}
  function elegirForma(){const m=modal('Elige una forma',h('div',{class:'grandes'},Object.entries(FORMAS).map(([k,i])=>h('button',{type:'button','aria-label':k,onclick:()=>{opF.t=k;m.cerrar();opciones()}},ico(i)))),{cls:'ancho'})}
  function elegirPeg(){const m=modal('Elige una pegatina',h('div',{class:'grandes'},PEG.map(p=>h('button',{type:'button','aria-label':p.n,title:p.n,html:p.svg,onclick:()=>{peg=p;sfx('pop');say(p.n);m.cerrar()}}))),{cls:'ancho'})}

  /* ---- Capas ---- */
  const MEZ={'source-over':'Normal','multiply':'Multiplicar','screen':'Trama','overlay':'Superponer','darken':'Oscurecer','lighten':'Aclarar','color-dodge':'Luz','difference':'Diferencia'};
  const lc=h('div',{class:'capas'});
  function mini(c){const m=canvas(54,Math.round(54*M.h/M.w));m.getContext('2d').drawImage(c,0,0,m.width,m.height);return m}
  let tMini;function miniCapas(){clearTimeout(tMini);tMini=setTimeout(()=>{if(vivo&&nivel)$$('.capa[data-i]',lc).forEach(e=>{const c=M.capas[e.dataset.i];if(c)e.querySelector('canvas')?.replaceWith(mini(c.c))})},180)}
  function pintaCapas(){if(!nivel)return;const F=[];const P=M.plantilla;
    if(P)F.push(h('div',{class:'capa plant'},ico('lock'),h('b',{},P.modo==='repasar'?'Para repasar':'Líneas'),btn(P.ver?'eye':'eye-slash','Ver u ocultar',()=>{P.ver=!P.ver;M.cambio();pintaCapas()},'mini'),btn('trash','Quitar plantilla',()=>{const a=M.plantilla;M.plantilla=null;M.paso({un:()=>M.plantilla=a,re:()=>M.plantilla=null});pintaCapas()},'mini'),h('input',{type:'range',min:5,max:100,value:P.op*100,'aria-label':'Opacidad de las líneas',oninput:e=>{P.op=e.target.value/100;M.cambio()}})));
    M.capas.map((c,i)=>{const on=i===M.act;const e=h('div',{class:'capa'+(on?' on':''),'data-i':i,onclick:ev=>{if(ev.target.closest('button,input,select'))return;if(i!==M.act)M.elegirCapa(i)}},mini(c.c),h('input',{class:'nom',value:c.n,maxlength:18,'aria-label':'Nombre de la capa',onchange:ev=>c.n=ev.target.value}),btn(c.ver?'eye':'eye-slash','Ver u ocultar',()=>{c.ver=!c.ver;M.cambio();pintaCapas()},'mini'),
      on?h('div',{class:'mas'},h('div',{class:'fila'},btn('caret-up','Subir',()=>M.moverCapa(i,1),'mini'),btn('caret-down','Bajar',()=>M.moverCapa(i,-1),'mini'),btn('copy','Duplicar',()=>M.duplicarCapa(i)||toast('Ya hay 12 capas, el máximo'),'mini'),nivel>1?btn('stack','Unir con la de abajo',()=>M.unirAbajo(i),'mini'):null,nivel>1?btn(c.bloq?'lock':'lock-open','Pintar solo donde ya hay color',()=>{c.bloq=!c.bloq;pintaCapas()},'mini'):null,btn('trash','Borrar capa',()=>M.borrarCapa(i),'mini')),desl('Opacidad',0,100,Math.round(c.op*100),v=>{c.op=v/100;M.cambio()}),nivel>1?h('select',{'aria-label':'Modo de mezcla',onchange:ev=>{c.mez=ev.target.value;M.cambio()}},Object.entries(MEZ).map(([k,n])=>h('option',{value:k,selected:k===c.mez},n))):null):null);return e}).reverse().forEach(e=>F.push(e));
    F.push(h('label',{class:'capa papel'},h('b',{},'Color del papel'),h('input',{type:'color',value:M.fondo||'#ffffff','aria-label':'Color del papel',oninput:e=>{M.fondo=e.target.value;M.cambio()}})));
    lc.replaceChildren(...F)}
  if(nivel){pc=panelColor(ponColor,nivel);const A=h('div',{class:'hoja'},pc),B=h('div',{class:'hoja oculto'},btn('stack-plus','Nueva capa',()=>M.nuevaCapa()||toast('Ya hay 12 capas, el máximo'),'verde'),lc);const t=(n,i,a,b)=>h('button',{type:'button',class:a===A?'on':'',onclick:e=>{sfx('toc');a.classList.remove('oculto');b.classList.add('oculto');$$('.solapas button',lado).forEach(q=>q.classList.toggle('on',q===e.currentTarget))}},ico(i),n);lado.append(h('div',{class:'solapas'},t('Color','palette',A,B),t('Capas','stack',B,A)),A,B)}
  pintaCapas();

  /* ---- Barra flotante de la selección ---- */
  function flotante(){const f=!!M.flot,s=!!M.sel;flotB.classList.toggle('oculto',!f&&!s);if(!f&&!s)return;flotB.replaceChildren(...(f?[btn('check','Listo',()=>M.fijar(),'verde'),btn('flip-horizontal','Voltear',()=>{M.flot.fx*=-1;M.cambio()}),btn('flip-vertical','Boca abajo',()=>{M.flot.fy*=-1;M.cambio()}),btn('x','Cancelar',()=>M.cancelarFlot())]:[btn('arrows-out-cardinal','Mover',()=>{if(M.levantar())elige2('mover');else toast('Ahí no hay nada pintado')}),btn('copy','Copiar',()=>{M.copiar();toast('Copiado')}),btn('scissors','Cortar',()=>M.cortar()),btn('clipboard','Pegar',()=>{M.pegar();elige2('mover')}),btn('trash','Borrar',()=>M.limpiar()),btn('x','Quitar selección',()=>M.soltarSel())]))}
  function elige2(t){const f=M.flot;M.flot=null;elige(t);M.flot=f;M.cambio();flotante()}

  /* ---- Ratón, dedo y lápiz ---- */
  let gesto=null,gid=null;const termina=()=>{const g=gesto;gesto=null;g?.fin?.({},{})};const dedos=new Map();let pinza=null,hayLapiz=0;
  const boton1=e=>e.pointerType!=='mouse'||e.button===0||(e.button===2&&app.zurdoJS);
  pant.addEventListener('pointerdown',e=>{e.preventDefault();lado.classList.remove('abierto');document.activeElement?.blur?.();if(e.pointerType==='pen')hayLapiz=Date.now();if(e.pointerType==='touch'&&Date.now()-hayLapiz<1500)return;
    pant.setPointerCapture(e.pointerId);if(e.isPrimary){dedos.clear();pinza=null}if(e.pointerType==='touch'){dedos.set(e.pointerId,e);if(dedos.size===2){if(gesto){gesto.anula?.();gesto=null}const[a,b]=[...dedos.values()];pinza={d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2};return}if(dedos.size>2)return}
    if(gesto){if(dedos.has(gid))return;termina()} // se perdió el final del trazo anterior (por ejemplo, saltó otra ventana)
    gid=e.pointerId;const p=punto(e);
    if(e.button===1||espacio||her==='mano')return gesto=arrastraVista(e);
    if(e.pointerType==='mouse'&&!boton1(e)){ponColor(M.colorEn(p));return toast('Color cogido','eyedropper')}
    gesto=empieza(p,e);pinta()});
  pant.addEventListener('pointermove',e=>{if(dedos.has(e.pointerId)){dedos.set(e.pointerId,e);if(pinza&&dedos.size>=2){const[a,b]=[...dedos.values()],d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),x=(a.clientX+b.clientX)/2,y=(a.clientY+b.clientY)/2,r=pant.getBoundingClientRect();vista.x+=x-pinza.x;vista.y+=y-pinza.y;zoom(d/pinza.d,x-r.left,y-r.top);pinza={d,x,y};return}}
    if(!gesto)return;const ev=gesto.fino&&e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e];for(const q of ev)gesto.mueve(punto(q),q);pinta()});
  const suelta=e=>{dedos.delete(e.pointerId);if(pinza){if(!dedos.size)pinza=null;return}if(!gesto)return;const g=gesto;gesto=null;if(e.type==='pointercancel')g.anula?.();else g.fin?.(punto(e),e);cursor();pinta()};
  pant.addEventListener('pointerup',suelta);pant.addEventListener('pointercancel',suelta);
  zona.addEventListener('wheel',e=>{e.preventDefault();const r=pant.getBoundingClientRect();zoom(e.deltaY<0?1.12:1/1.12,e.clientX-r.left,e.clientY-r.top);cursor()},{passive:false});
  const presion=e=>e.pointerType==='pen'&&e.pressure?clamp(e.pressure*1.35,.08,1):1;
  function arrastraVista(e){let x=e.clientX,y=e.clientY;pant.style.cursor='grabbing';return{mueve(p,q){vista.x+=q.clientX-x;vista.y+=q.clientY-y;x=q.clientX;y=q.clientY}}}
  const latido=setInterval(()=>{if(M.trazo?.B?.quieto&&gesto)M.latido()},45);
  function empieza(p,e){
    if(!M.capa.ver&&!['gotero','marco','lazo','varita'].includes(her)){M.capa.ver=true;pintaCapas()}
    if(M.flot){const g=tocaFlot(p);if(g)return g;M.fijar();if(['mover','texto'].includes(her))return null}
    if(PINCELES[her]){M.empezar(p,presion(e));const recta=q=>Math.abs(q.x-p.x)>Math.abs(q.y-p.y)?{x:q.x,y:p.y}:{x:p.x,y:q.y};return{fino:true,mueve:(q,ev)=>M.mover(ev.shiftKey?recta(q):q,presion(ev)),fin:()=>M.acabar(),anula:()=>M.cancelar()}}
    switch(her){
      case'bote':sfx('pop');M.rellenar(p,{dibujo:opB,color2:col2});return null;
      case'borrazona':if(M.borraZona(p))sfx('pop');else toast('Toca algo que esté pintado','broom');return null;
      case'cambia':if(M.cambiaColor(p))sfx('pop');else toast('Toca el color que quieres cambiar','swap');return null;
      case'pegatina':sfx('pop');M.pegatina(peg.svg,p);return null;
      case'gotero':ponColor(M.colorEn(p));return{mueve:q=>ponColor(M.colorEn(q)),fin:()=>elige(ultPincel)};
      case'forma':{let u=p;const o=ev=>({...opF,igual:ev.shiftKey||nivel===0&&opF.t!=='linea'&&opF.t!=='flecha'});return{mueve:(q,ev)=>{u=q;M.forma(opF.t,p,q,o(ev))},fin:(q,ev)=>M.trazo&&M.forma(opF.t,p,u,{...o(ev),fin:true}),anula:()=>M.cancelar()}}
      case'degradado':{let u=p;const o={color2:opD==='arco'?'arco':col2,tipo:opD==='radial'?'radial':'lineal'};return{mueve:q=>{u=q;M.degradado(p,q,o)},fin:()=>M.trazo&&M.degradado(p,u,{...o,fin:true}),anula:()=>M.cancelar()}}
      case'marco':{let u=p;return{mueve:q=>u=q,fin:()=>{if(Math.hypot(u.x-p.x,u.y-p.y)<5)M.soltarSel();else M.selRect(p,u,e.shiftKey)},previa:x=>{x.setLineDash([8,6]);x.strokeStyle='#7a3ff2';x.lineWidth=2.5/vista.k;x.strokeRect(p.x,p.y,u.x-p.x,u.y-p.y);x.setLineDash([])}}}
      case'lazo':{const L=[p];return{fino:true,mueve:q=>L.push(q),fin:()=>L.length>4?M.selLazo(L,e.shiftKey):M.soltarSel(),previa:x=>{x.strokeStyle='#7a3ff2';x.lineWidth=2.5/vista.k;x.beginPath();L.forEach(q=>x.lineTo(q.x,q.y));x.stroke()}}}
      case'varita':M.selVarita(p,42,e.shiftKey);return null;
      case'mover':if(M.levantar()){flotante();return tocaFlot(p,true)}toast('Pinta algo primero para poder moverlo');return null;
      case'texto':escribir(p);return null;
      case'clonar':if(!cloOri){cloOri=p;toast('Origen elegido. Ahora pinta donde quieras.','target');return null}
      case'dedo':case'borroso':case'aclarar':case'oscurecer':M.retoqueInicio(her,p,{origen:cloOri});return{fino:true,mueve:q=>M.retoque(q),fin:()=>M.retoqueFin(),anula:()=>M.retoqueFin()}}
    return null}
  function tocaFlot(p,ya){const f=M.flot,E=M.esquinas(),r=26/vista.k;
    if(Math.hypot(p.x-E.giro.x,p.y-E.giro.y)<r)return{mueve:(q,e)=>{f.g=Math.atan2(q.y-f.cy,q.x-f.cx)+Math.PI/2;if(e.shiftKey)f.g=Math.round(f.g/(Math.PI/12))*Math.PI/12}};
    for(const k of['tl','tr','br','bl'])if(Math.hypot(p.x-E[k].x,p.y-E[k].y)<r){const w=f.w,hh=f.h,d0=Math.hypot(p.x-f.cx,p.y-f.cy)||1;return{mueve:q=>{const s=clamp(Math.hypot(q.x-f.cx,q.y-f.cy)/d0,12/Math.min(w,hh),30);f.w=w*s;f.h=hh*s}}}
    const C=Math.cos(-f.g),S=Math.sin(-f.g),dx=p.x-f.cx,dy=p.y-f.cy,lx=dx*C-dy*S,ly=dx*S+dy*C;if(ya||Math.abs(lx)<=f.w/2+8&&Math.abs(ly)<=f.h/2+8){let u=p;return{mueve:q=>{f.cx+=q.x-u.x;f.cy+=q.y-u.y;u=q}}}return null}
  function escribir(p){const t=h('textarea',{rows:2,maxlength:120,placeholder:'Escribe aquí…','aria-label':'Tu texto'});const m=modal('Escribir en el dibujo',h('div',{class:'columna'},t,btn('check','Ponerlo',()=>{const v=t.value.trim();m.cerrar();if(!v)return;M.texto(v,{...txt,tam:Math.max(24,M.tam*4),x:p.x,y:p.y});flotante();pinta()},'verde')),{cls:'chico'});t.focus()}

  /* ---- Ventanas ---- */
  function biblio(){abrirBiblioteca({pedirPadres,alElegir:async(it,img,modo)=>{if(guardada||M.pos){if(!await guardarOAvisar())return;reinicia()}usarPlantilla(it,img,modo)}})}
  function reinicia(){const w=M.w,q=M.h;M=new Motor(w,q);M.color=app.color;M.pulso=app.perfil.pulso??.35;id=uid();fotos=[];guardada=false;cloOri=null;conecta();elige(her);pintaCapas();encaja()}
  async function nuevo(){if(!await guardarOAvisar())return;reinicia();toast('Papel nuevo. El anterior está en tu galería.','file-plus')}
  function simetria(){const m=modal('Dibujar en espejo',h('div',{class:'columna'},chips([['no','Normal'],['espejo','Izquierda y derecha'],['doble','Arriba y abajo'],['cuatro','Cuatro partes'],['mandala','Mandala']],M.sim,k=>{M.sim=k;pinta();if(k!=='mandala')m.cerrar()}),desl('Partes del mandala',3,16,M.ejes,v=>{M.ejes=v;pinta()}),h('p',{class:'nota'},'Pinta en un lado y Lápi lo repetirá en los demás.')),{cls:'chico'})}
  function efectos(){let act=null;const s=h('div',{class:'columna'}),L=Motor.FILTROS;const m=modal('Efectos',h('div',{class:'columna'},h('div',{class:'chips'},Object.keys(L).map(k=>h('button',{type:'button',onclick:e=>{M.finFiltro(false);$$('.on',e.target.parentNode).forEach(q=>q.classList.remove('on'));e.target.classList.add('on');act=k;const[n,a,b,v]=L[k],ini=['gris','sepia','negativo'].includes(k)?100:k==='tono'?90:k==='borroso'?6:v;let t;s.replaceChildren(desl(n,a,b,ini,x=>{clearTimeout(t);t=setTimeout(()=>act===k&&M.previaFiltro(k,x),30)}));M.previaFiltro(k,ini)}},L[k][0]))),s,h('p',{class:'nota'},'El efecto se aplica a la capa elegida, o solo a la selección si la hay.'),h('div',{class:'fila'},btn('check','Aplicar',()=>{M.finFiltro(true);m.cerrar()},'verde'),btn('x','Cancelar',()=>m.cerrar()),btn('flip-horizontal','Voltear dibujo',()=>{M.finFiltro(false);M.voltear('h')}),btn('flip-vertical','Boca abajo',()=>{M.finFiltro(false);M.voltear('v')}))),{cls:'lateral',alCerrar:()=>M.finFiltro(false)})}
  let ocup=false;async function foto(){if(ocup||!nivel)return;ocup=true;try{const c=canvas(640,640*M.h/M.w);const x=c.getContext('2d');x.scale(640/M.w,640/M.w);M.componer(x);fotos.push(await new Promise(r=>c.toBlob(r,'image/jpeg',.8)));if(fotos.length>240)fotos=fotos.filter((_,i)=>i%2)}finally{ocup=false}}
  function pelicula(){if(fotos.length<2)return toast('Pinta un poco más y verás tu película','play');const im=h('img',{class:'peli',alt:'Tu dibujo paso a paso'});let i=0,u;const paso=()=>{if(u)URL.revokeObjectURL(u);u=URL.createObjectURL(fotos[i]);im.src=u;i=i+1;if(i>=fotos.length){clearInterval(t);sfx('bien')}};const t=setInterval(paso,clamp(9000/fotos.length,60,400));paso();modal('Así lo hiciste',im,{alCerrar:()=>clearInterval(t)})}
  // Hace la foto del dibujo en el acto y la escribe en orden. Lo que se pinte mientras tanto queda pendiente para la próxima vez.
  async function guardar(aviso){termina();const m=M,k=id;m.fijar();if(m._f)m.finFiltro(false);const c=m.imagen(),t=canvas(420,420*m.h/m.w);t.getContext('2d').drawImage(c,0,0,t.width,t.height);const o={id:k,perfil:app.perfil.id,f:Date.now(),mini:t.toDataURL('image/jpeg',.85)};m.modificado=false;const datos=m.serializar();datos.catch(()=>{});
    const p=cola.catch(()=>{}).then(async()=>dbPut('arte',{...o,d:await datos}));cola=p;try{await p;if(id===k)guardada=true}catch(e){console.warn(e);m.modificado=true;if(aviso||!saliendo)sinSitio();return false}
    if(aviso){sfx('bien');const m=modal('¡Guardado en tu galería!',h('div',{class:'columna centro'},h('img',{src:t.toDataURL(),class:'previa',alt:''}),h('div',{class:'fila centro'},btn('download-simple','Guardar como imagen',async()=>{try{const r=await sys.guardar('Camalapiz-'+new Date().toISOString().slice(0,16).replace(/[T:]/g,'-')+'.png',c.toDataURL());if(r)toast('Imagen guardada en '+r,'check')}catch{toast('No se ha podido guardar la imagen','question')}},'azul'),sys.tipo!=='android'?btn('printer','Imprimir',async()=>{if(await pedirPadres('Imprimir')){sys.dialogo();const i=h('img',{src:c.toDataURL(),class:'impreso'});document.body.append(i);await i.decode();print();i.remove()}}):null,btn('paint-brush','Seguir pintando',()=>m.cerrar(),'verde'))),{cls:'chico'})}return true}
  const pendiente=()=>gesto||M.flot||M.modificado&&(M.pos||guardada);
  // Devuelve si se puede seguir adelante: o se ha guardado, o un mayor decide continuar sin guardar
  async function guardarOAvisar(){if(!pendiente())return true;for(;;){saliendo=true;const ok=await guardar();saliendo=false;if(ok)return true;
    const r=await new Promise(r=>{const m=modal('No he podido guardar',h('div',{class:'columna centro'},h('p',{},'Queda poco sitio en este aparato. Avisa a un mayor.'),h('div',{class:'fila centro'},btn('arrow-clockwise','Probar otra vez',()=>{r('otra');m.cerrar()},'verde grande'),btn('sign-out','Salir sin guardar',()=>{r('sin');m.cerrar()}))),{cls:'chico',alCerrar:()=>r('no')});say('No he podido guardar. Avisa a un mayor.')});
    if(r!=='otra')return r==='sin'}}
  async function salir(){if(saliendo||!vivo)return;if(!await guardarOAvisar()||!vivo)return;cierra();alSalir()}
  const auto=setInterval(()=>{if(pendiente()&&!gesto&&!M.flot&&!M._f)guardar()},20000);

  /* ---- Teclado ---- */
  const teclas=e=>{if(e.target.closest?.('input:not([type=range]):not([type=checkbox]),textarea,select')||$('.velo'))return;const k=e.key.toLowerCase(),c=e.ctrlKey||e.metaKey;let ok=true;
    if(c){if(gesto&&'zyxvn'.includes(k)){gesto.anula?.();gesto=null}else if(k==='z')e.shiftKey?M.rehacer():M.deshacer();else if(k==='y')M.rehacer();else if(k==='c'){M.copiar();toast('Copiado')}else if(k==='x')M.cortar();else if(k==='v'){if(M.porta){M.pegar();elige2('mover')}}else if(k==='a')M.selTodo();else if(k==='d')M.soltarSel();else if(k==='i')M.selInvertir();else if(k==='s')guardar(true);else if(k==='n')nuevo();else if(k==='0')encaja();else if(k==='+'||k==='=')zoom(1.25);else if(k==='-')zoom(.8);else ok=false}
    else if(k===' '){espacio=true;pant.style.cursor='grab'}else if(k==='backspace'){M.sel?M.limpiar():M.deshacer()}else if(k==='delete'){if(M.flot){M.flot.antes?(M.flot.c=canvas(1,1),M.fijar()):M.cancelarFlot()}else M.limpiar()}else if(k==='enter')M.fijar();else if(k==='escape'){M.flot?M.cancelarFlot():M.soltarSel()}
    else if(k==='['||k===']'){M.tam=clamp(M.tam*(k===']'?1.2:1/1.2),1,220)|0||1;tams[her]=M.tam;opciones();cursor()}else if(k==='+')zoom(1.25);else if(k==='-')zoom(.8);
    else{const t=Object.keys(HERR).find(t=>HERR[t][3].toLowerCase()===k&&HERR[t][2]<=nivel)||Object.keys(TECLAP).find(t=>TECLAP[t].toLowerCase()===k);if(t)elige(t);else ok=false}
    if(ok)e.preventDefault()};
  const arriba=e=>{if(e.key===' '){espacio=false;cursor()}};
  const pegaImg=async e=>{if($('.velo')||!nivel)return;const f=[...(e.clipboardData?.items||[])].find(i=>i.type.startsWith('image/'));if(f&&!M.porta){const im=await createImageBitmap(f.getAsFile()),k=Math.min(1,M.w*.7/im.width,M.h*.7/im.height),c=canvas(im.width,im.height);c.getContext('2d').drawImage(im,0,0);M.flotar(c,M.w*.15,M.h*.15,im.width*k,im.height*k);elige2('mover')}};
  const tam=new ResizeObserver(()=>encaja());tam.observe(zona);
  addEventListener('keydown',teclas);addEventListener('keyup',arriba);document.addEventListener('paste',pegaImg);
  function cierra(){vivo=false;cierraGuia();$$('.velo:not(:has(.pin))').forEach(v=>v.remove());clearInterval(auto);clearInterval(latido);tam.disconnect();removeEventListener('keydown',teclas);removeEventListener('keyup',arriba);document.removeEventListener('paste',pegaImg)}
  if(mision){const p=mision.panel(async()=>{if(!await guardarOAvisar()||!vivo)return;cierra();mision.fin(M)});$('.estudio',cont).append(p);mision.revisa(M)}
  elige(plantilla?.modo==='colorear'?'bote':'rotu');encaja();foto();
  const api={get motor(){return M},dibuja:()=>!!PINCELES[her]&&her!=='goma',elige,ponColor,guardar,cierra,vista:()=>vista,opciones:o=>{Object.assign(opF,o.forma||{});if(o.bote)opB=o.bote;if(o.deg)opD=o.deg;if(o.peg)peg=o.peg;opciones()}};window.__estudio=api;if(!mision&&!obra)primeraGuia('estudio',!!plantilla);return api}
