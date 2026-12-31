// Utilidades compartidas: crear elementos, guardar datos, sonido, voz y conexión con el sistema.
export const $=(s,r=document)=>r.querySelector(s);
export const $$=(s,r=document)=>[...r.querySelectorAll(s)];
export function h(tag,attrs={},...kids){
  const e=document.createElement(tag);
  for(const k in attrs){const v=attrs[k];if(v==null||v===false)continue;
    if(k==='class')e.className=v;else if(k==='html')e.innerHTML=v;else if(k==='style'&&typeof v==='object')for(const p in v)e.style.setProperty(p,v[p]);
    else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else e.setAttribute(k,v===true?'':v)}
  for(const c of kids.flat(9))if(c!=null&&c!==false)e.append(c.nodeType?c:document.createTextNode(c));
  return e}
let ICO={};
export async function loadIcons(){ICO=await (await fetch('assets/iconos.json')).json()}
export const icoSvg=n=>`<svg class="ico" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">${ICO[n]||''}</svg>`;
export const ico=n=>{const s=document.createElement('span');s.className='icow';s.innerHTML=icoSvg(n);return s};
export function btn(icon,label,on,cls=''){return h('button',{class:'btn '+cls,type:'button','aria-label':label,title:label,onclick:on},icon?ico(icon):null,h('span',{class:'lbl'},label))}
export const clamp=(v,a,b)=>v<a?a:v>b?b:v;
export const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
export const pick=a=>a[Math.random()*a.length|0];
export const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
export const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
export const svgEl=s=>{const d=document.createElement('div');d.innerHTML=s;return d.firstElementChild};
export function canvas(w,hh){const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(hh));return c}
export function loadImg(src){return new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('imagen'));i.src=src})}
export function svgImg(svg,size=512){
  let s=svg.includes('xmlns=')?svg:svg.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"');
  s=s.replace(/<svg([^>]*?)>/,(m,a)=>`<svg${a.replace(/\s(width|height)="[^"]*"/g,'')} width="${size}" height="${size}">`);
  return loadImg('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s))}

/* ---------- Color ---------- */
export function hex2rgb(x){x=x.replace('#','');if(x.length===3)x=[...x].map(c=>c+c).join('');const n=parseInt(x,16);return[n>>16&255,n>>8&255,n&255]}
export const rgb2hex=(r,g,b)=>'#'+[r,g,b].map(v=>clamp(Math.round(v),0,255).toString(16).padStart(2,'0')).join('');
export function rgb2hsv(r,g,b){r/=255;g/=255;b/=255;const M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m;let H=0;if(d){H=M===r?((g-b)/d)%6:M===g?(b-r)/d+2:(r-g)/d+4;H*=60;if(H<0)H+=360}return[H,M?d/M:0,M]}
export function hsv2rgb(H,s,v){const f=n=>{const k=(n+H/60)%6;return v-v*s*Math.max(0,Math.min(k,4-k,1))};return[f(5)*255,f(3)*255,f(1)*255]}
export const hsv2hex=(H,s,v)=>rgb2hex(...hsv2rgb(((H%360)+360)%360,s,v));
export const lum=x=>{const[r,g,b]=hex2rgb(x);return(.299*r+.587*g+.114*b)/255};

/* ---------- Datos ---------- */
export const store={
  // Si lo guardado está dañado o es de otro tipo, se usa el valor por defecto en vez de fallar
  get(k,d){try{const v=JSON.parse(localStorage.getItem('cl:'+k));if(v==null)return d;return d!=null&&(typeof v!==typeof d||Array.isArray(v)!==Array.isArray(d))?d:v}catch{return d}},
  set(k,v){try{localStorage.setItem('cl:'+k,JSON.stringify(v));return true}catch{sinSitio();return false}},
  del(k){localStorage.removeItem('cl:'+k)}};
let _av=0;export function sinSitio(){if(Date.now()-_av<60000)return;_av=Date.now();toast('Queda poco sitio para guardar. Avisa a un mayor.','question');say('Avisa a un mayor. Queda poco sitio para guardar.')}
let _db;
// 'arte' tiene los dibujos enteros (pesan mucho); 'indice' solo su miniatura, para que la galería abra rápido.
const ficha=a=>({id:a.id,perfil:a.perfil,f:a.f,mini:a.mini});
function db(){return _db||=new Promise((ok,no)=>{const r=indexedDB.open('camalapiz',2);r.onupgradeneeded=e=>{const d=r.result;if(e.oldVersion<1){d.createObjectStore('arte',{keyPath:'id'});d.createObjectStore('plantillas',{keyPath:'id'})}
    if(e.oldVersion<2){const ix=d.createObjectStore('indice',{keyPath:'id'});r.transaction.objectStore('arte').openCursor().onsuccess=q=>{const c=q.target.result;if(c){ix.put(ficha(c.value));c.continue()}}}};
  r.onsuccess=()=>{r.result.onversionchange=()=>{r.result.close();_db=null};ok(r.result)};r.onerror=()=>{_db=null;no(r.error)}})}
async function tx(s,m,f,g){const d=await db(),n=[].concat(s);return new Promise((ok,no)=>{const t=d.transaction(n,m),q=f(t.objectStore(n[0]));g?.(t.objectStore(n[1]));t.oncomplete=()=>ok(q&&q.result);t.onerror=()=>no(t.error);t.onabort=()=>no(t.error)})}
// Un dibujo y su miniatura se guardan o se borran a la vez: o los dos, o ninguno.
const par=(s,f,g)=>s==='arte'?tx(['arte','indice'],'readwrite',f,g):tx(s,'readwrite',f);
export const dbPut=(s,v)=>par(s,o=>o.put(v),i=>i.put(ficha(v))),dbGet=(s,k)=>tx(s,'readonly',o=>o.get(k)),dbAll=s=>tx(s,'readonly',o=>o.getAll()),dbDel=(s,k)=>par(s,o=>o.delete(k),i=>i.delete(k)),dbClaves=s=>tx(s,'readonly',o=>o.getAllKeys());
/* Papelera: lo que borra un niño se puede recuperar durante 30 días en la Zona de mayores */
export const DIAS=30;
export const alaPapelera=async(id,si=true)=>{const f=await dbGet('indice',id);if(!f)return;if(si)f.borrado=Date.now();else delete f.borrado;await dbPut('indice',f)};
export async function limpiaPapelera(){for(const f of await dbAll('indice'))if(f.borrado&&Date.now()-f.borrado>DIAS*864e5)await dbDel('arte',f.id)}

/* ---------- Perfil activo ---------- */
export const app={perfil:null,color:'#e0447c',ajustes:{sonido:true,voz:true,musica:false}};
export const edadModo=e=>e<=5?'peques':e<=7?'explora':'pro';
export function savePerfil(){const l=store.get('perfiles',[]);const i=l.findIndex(p=>p.id===app.perfil.id);if(i>=0)l[i]=app.perfil;else l.push(app.perfil);store.set('perfiles',l)}
export function setAppColor(c){app.color=c;document.documentElement.style.setProperty('--lapi',c);document.documentElement.style.setProperty('--lapi-osc',(()=>{const[H,s,v]=rgb2hsv(...hex2rgb(c));return hsv2hex(H,Math.min(1,s*1.08),v*.74)})());document.documentElement.style.setProperty('--sobre-lapi',lum(c)>.62?'#2b1a45':'#fff')}

/* ---------- Sonido ---------- */
let AC;const ac=()=>AC||=new (window.AudioContext||window.webkitAudioContext)();
function nota(f,t,d,tipo='sine',v=.12,f2){const a=ac(),o=a.createOscillator(),g=a.createGain();o.type=tipo;o.frequency.setValueAtTime(f,a.currentTime+t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,a.currentTime+t+d);g.gain.setValueAtTime(0,a.currentTime+t);g.gain.linearRampToValueAtTime(v,a.currentTime+t+.012);g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+t+d);o.connect(g).connect(a.destination);o.start(a.currentTime+t);o.stop(a.currentTime+t+d+.05)}
const SFX={toc:()=>nota(520,0,.08,'triangle',.08,680),pop:()=>nota(300,0,.12,'sine',.14,820),bien:()=>[523,659,784].forEach((f,i)=>nota(f,i*.08,.25,'triangle',.12)),uy:()=>nota(300,0,.22,'sine',.09,220),estrella:()=>[784,988,1319].forEach((f,i)=>nota(f,i*.07,.35,'sine',.1)),fiesta:()=>[523,659,784,1047,784,1047,1319].forEach((f,i)=>nota(f,i*.11,.35,'triangle',.12)),tecla:()=>nota(880,0,.05,'square',.03)};
export function sfx(n){if(!app.ajustes.sonido)return;try{if(ac().state==='suspended')AC.resume();SFX[n]()}catch{}}

/* ---------- Voz (lee las instrucciones a quien aún no sabe leer) ---------- */
export function say(t){
  if(!t)return;t=t.replace(/[«»*_]/g,'');say.last=t;if(!app.ajustes.voz)return;
  try{if(window.Android?.hablar)return window.Android.hablar(t);
    speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='es-ES';const v=speechSynthesis.getVoices().filter(v=>v.lang.startsWith('es'));u.voice=v.find(v=>v.lang==='es-ES')||v[0]||null;u.rate=(app.perfil?.edad||6)<=5?.82:.95;u.pitch=1.1;speechSynthesis.speak(u)}catch{}}
export function callar(){try{if(window.Android?.callar)window.Android.callar();else speechSynthesis.cancel()}catch{}}

/* ---------- Sistema: Escritorio (Electron), Android o navegador ---------- */
export const sys={
  tipo:window.escritorio?'escritorio':window.Android?'android':'web',
  so:window.escritorio?.so||(window.Android?'android':'web'),
  async salir(){if(window.escritorio)return window.escritorio.salir();if(window.Android)return window.Android.salir();document.exitFullscreen?.().catch(()=>{});location.reload()},
  pantalla(){if(this.tipo==='web'&&!document.fullscreenElement)document.documentElement.requestFullscreen?.().catch(()=>{})},
  // En Windows los botones los cambia guardian.exe; si no está, lo hace la propia aplicación
  async raton(o){app.zurdoJS=!!o.zurdo&&this.so!=='win32';if(this.so!=='win32')return window.escritorio?.raton?.(o);const hecho=await window.escritorio.raton(o).catch(()=>false);app.zurdoJS=!!o.zurdo&&!hecho},
  // Avisa de que se abre una ventana del sistema (elegir archivo, imprimir) para no quitarle el sitio
  dialogo(){window.escritorio?.dialogo?.()},
  /* Escribe un archivo por trozos: así una copia de cientos de dibujos no llena la memoria */
  async archivo(nombre){const E=window.escritorio,A=window.Android;if(E?.copia){await E.copia('abrir',nombre);return{trozo:t=>E.copia('trozo',t),fin:()=>E.copia('cerrar')}}
    if(A?.copiaAbrir){if(!A.copiaAbrir(nombre))throw new Error('archivo');return{trozo:async t=>{for(let i=0;i<t.length;i+=5e5)if(!A.copiaTrozo(t.slice(i,i+5e5)))throw new Error('archivo')},fin:async()=>A.copiaCerrar()}}
    const L=[];return{trozo:async t=>{L.push(new Blob([t]))},fin:async()=>{const u=URL.createObjectURL(new Blob(L)),a=h('a',{href:u,download:nombre});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);return'Descargas'}}},
  async bajarUrl(u){if(window.escritorio)return window.escritorio.bajarImagen(u);
    if(window.Android)return new Promise((ok,no)=>{const k='cb'+uid();window[k]=r=>{delete window[k];r&&r.startsWith('data:')?ok(r):no(new Error(r||'red'))};window.Android.bajarImagen(u,k)});
    const r=await fetch(u);if(!r.ok)throw new Error('red');return blobData(await r.blob())},
  async guardar(nombre,dataUrl){if(window.escritorio)return window.escritorio.guardar(nombre,dataUrl);if(window.Android)return window.Android.guardar(nombre,dataUrl);
    const a=h('a',{href:dataUrl,download:nombre});document.body.append(a);a.click();a.remove();return'Descargas'}};
export const blobData=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(b)});
export const cBlob=c=>new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error('memoria')),'image/png'));

/* ---------- Avisos y ventanas ---------- */
export function toast(t,icon='sparkle'){const e=h('div',{class:'toast',role:'status'},ico(icon),t);$('#toasts').append(e);setTimeout(()=>e.classList.add('fuera'),2600);setTimeout(()=>e.remove(),3000)}
export function modal(titulo,cuerpo,{cls='',cerrar=true,alCerrar}={}){
  const fin=()=>{w.remove();document.removeEventListener('keydown',esc,true);alCerrar?.()};
  const esc=e=>{if(e.key==='Escape'&&cerrar&&w===[...document.querySelectorAll('.velo')].pop()){e.stopPropagation();fin()}};
  const nace=Date.now(); // muchos niños hacen doble clic en todo: el segundo no debe cerrar la ventana recién abierta
  const w=h('div',{class:'velo',onpointerdown:e=>{if(e.target===w&&cerrar&&Date.now()-nace>600)fin()}},h('section',{class:'modal '+cls,role:'dialog','aria-modal':'true','aria-label':titulo},h('header',{},h('h2',{},titulo),cerrar?btn('x','Cerrar',fin,'redondo'):null),h('div',{class:'cuerpo'},cuerpo)));
  document.addEventListener('keydown',esc,true);document.body.append(w);return{el:w,cerrar:fin}}
export function confirmar(t,si='Sí',no='No'){return new Promise(ok=>{let r=false;const m=modal(t,h('div',{class:'fila centro'},btn('check',si,()=>{r=true;m.cerrar()},'verde grande'),btn('x',no,()=>m.cerrar(),'grande')),{cls:'chico',alCerrar:()=>ok(r)});say(t)})}
export function confeti(n=70){const c=h('div',{class:'confeti'});for(let i=0;i<n;i++)c.append(h('i',{style:{left:rnd(100)+'%',background:hsv2hex(rnd(360),.75,1),'animation-delay':rnd(.6)+'s','animation-duration':rnd(1.6,3)+'s',transform:`rotate(${rnd(360)}deg)`}}));document.body.append(c);setTimeout(()=>c.remove(),3800)}

/* ---------- Lápi, el camaleón ---------- */
export function lapi(cls='',cara='feliz'){
  const boca={feliz:'M349 146C332 164 305 163 290 153',hala:'M330 152a12 9 0 1 0-24 0a12 9 0 1 0 24 0',piensa:'M344 152L300 156'}[cara];
  return svgEl(`<svg class="lapi ${cls}" viewBox="0 40 400 260" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<g class="lapiz"><rect x="42" y="252" width="272" height="30" fill="#ffb02e"/><rect x="42" y="252" width="272" height="10" fill="#ffd06b"/><rect x="42" y="272" width="272" height="10" fill="#e88e12"/><rect x="26" y="252" width="20" height="30" fill="#c9c3dc"/><rect x="6" y="252" width="24" height="30" rx="9" fill="#ff7d9c"/><path d="M314 252L366 267L314 282Z" fill="#ffe3bd"/><path class="mina" d="M348 261.800L372 267L348 272.200Z"/></g>
<g class="cola"><path d="M122 207C62 222 26 176 42 132C57 92 112 92 116 134C118 163 82 170 79 143" fill="none" stroke-width="25" stroke-linecap="round" stroke="var(--c)"/></g>
<path d="M176 218L166 246M246 212L256 246" stroke="var(--o)" stroke-width="25" stroke-linecap="round"/><path d="M150 249h30M242 249h30" stroke="var(--o)" stroke-width="15" stroke-linecap="round"/>
<path d="M103 214C98 142 158 98 224 104L258 58C304 56 346 98 352 138C353 164 330 176 300 178C286 181 281 194 268 207C238 238 150 246 103 214Z" fill="var(--c)"/>
<path d="M258 58L224 104L250 116Z" fill="var(--o)"/><path d="M118 200C120 158 160 128 210 128" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="12" stroke-linecap="round"/>
<circle cx="172" cy="176" r="11" fill="#fff" fill-opacity=".4"/><circle cx="206" cy="194" r="8" fill="#fff" fill-opacity=".4"/><circle cx="216" cy="158" r="7" fill="#fff" fill-opacity=".4"/>
<circle cx="291" cy="114" r="33" fill="var(--o)"/><circle cx="291" cy="114" r="23" fill="#fff"/><g class="pupila"><circle cx="297" cy="115" r="13" fill="#2b1a45"/><circle cx="302" cy="109" r="4.500" fill="#fff"/></g>
<path d="${boca}" fill="${cara==='hala'?'#2b1a45':'none'}" stroke="#2b1a45" stroke-width="6" stroke-linecap="round"/><circle cx="272" cy="156" r="9" fill="#ff5f8f" fill-opacity=".45"/></svg>`)}
