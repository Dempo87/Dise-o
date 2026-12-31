// Panel de color: paletas, rueda, código y combinaciones que quedan bien.
import {h,btn,canvas,hex2rgb,rgb2hsv,hsv2hex,app,store,setAppColor,sfx,clamp} from './util.js';
export const PALETAS={
  'Básicos':['#e5243b','#ff7a1a','#ffc81e','#8fd32c','#17a34a','#12b5b0','#2f9bea','#2647d8','#7a3ff2','#e0447c','#ff9ec4','#8a5230','#d9a066','#ffffff','#a9a4b8','#17112a'],
  'Piel':['#fce4d2','#f7cfae','#eab38a','#d99a6c','#bf7d50','#9c5f3a','#764326','#512b18','#3a1f13','#f3b8a6','#d46a6a','#a83f4b'],
  'Pastel':['#ffd1dc','#ffdfba','#fff5ba','#d4f5c4','#c4f0ea','#c7e2ff','#dcd0ff','#f7c9ef','#ffe5ec','#e8f8d8','#d0ecf5','#eadcf8'],
  'Bosque':['#1f4d2b','#2f7a3a','#5fa83a','#a4cf4a','#dbe77a','#7a4a24','#b07a3e','#e3c08a','#5a6b52','#c8553d','#f2a541','#33272a'],
  'Mar':['#04234d','#0a4a8a','#1779c4','#36a9e1','#7fd4f0','#c9f1fa','#0f8a83','#4ecdb4','#f7e3b0','#ff8a73','#f45b7a','#fffaf0'],
  'Volcán':['#2a0a12','#6b1020','#b3202a','#e8472b','#ff7f2a','#ffb347','#ffe08a','#5b4a55','#8d7b84','#3a2f3d','#ff4f6d','#fff3d6'],
  'Neón':['#ff2079','#ff4dff','#a020ff','#4d4dff','#00b3ff','#00ffd5','#39ff14','#c6ff00','#fff700','#ff9500','#ff3131','#120422'],
  'Noche':['#0b1033','#1b2360','#3a3f94','#6a5fc4','#a28be0','#d9c8f5','#f7f0c6','#ffd65c','#26304f','#4b6a8f','#87a9c4','#05060f']};
export function panelColor(alElegir,nivel=2){
  let[H,S,V]=rgb2hsv(...hex2rgb(app.color));const raiz=h('div',{class:'pcolor'});
  const elegir=(c,desdeRueda)=>{if(!desdeRueda)[H,S,V]=rgb2hsv(...hex2rgb(c));setAppColor(c);alElegir(c);dibuja()};
  const recuerda=()=>{const r=[app.color,...store.get('recientes',[]).filter(x=>x!==app.color)].slice(0,8);store.set('recientes',r);pintaRec()};
  const muestra=c=>h('button',{type:'button',class:'tinta',style:{background:c},'aria-label':'Color '+c,title:c,onclick:()=>{sfx('toc');elegir(c);recuerda()}});
  const N=220,cv=canvas(N,N);cv.className='rueda';cv.setAttribute('aria-label','Rueda de color');const x=cv.getContext('2d'),R=N/2,r=R*.77,q=r*.69;let modo=null;
  function dibuja(){x.clearRect(0,0,N,N);const g=x.createConicGradient(0,R,R);for(let i=0;i<=12;i++)g.addColorStop(i/12,`hsl(${i*30} 100% 52%)`);x.fillStyle=g;x.beginPath();x.arc(R,R,R-2,0,7);x.arc(R,R,r,0,7,true);x.fill();
    const L=R-q,W=2*q;x.fillStyle=hsv2hex(H,1,1);x.fillRect(L,L,W,W);let a=x.createLinearGradient(L,0,L+W,0);a.addColorStop(0,'#fff');a.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=a;x.fillRect(L,L,W,W);a=x.createLinearGradient(0,L,0,L+W);a.addColorStop(0,'rgba(0,0,0,0)');a.addColorStop(1,'#000');x.fillStyle=a;x.fillRect(L,L,W,W);
    const m=(X,Y,c)=>{x.beginPath();x.arc(X,Y,9,0,7);x.fillStyle=c;x.fill();x.lineWidth=4;x.strokeStyle='#fff';x.stroke();x.lineWidth=1.5;x.strokeStyle='#2b1a45';x.stroke()};const g2=H*Math.PI/180,d=(R+r)/2;m(R+Math.cos(g2)*d,R+Math.sin(g2)*d,hsv2hex(H,1,1));m(L+S*W,L+(1-V)*W,app.color);
    if(hx&&document.activeElement!==hx)hx.value=app.color;pintaArm()}
  const toca=e=>{const b=cv.getBoundingClientRect(),X=(e.clientX-b.left)/b.width*N-R,Y=(e.clientY-b.top)/b.height*N-R;if(!modo)modo=Math.hypot(X,Y)>r?'h':'sv';if(modo==='h')H=(Math.atan2(Y,X)*180/Math.PI+360)%360;else{S=clamp((X+q)/(2*q),0,1);V=clamp(1-(Y+q)/(2*q),0,1)}elegir(hsv2hex(H,S,V),true)};
  cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);modo=null;toca(e);cv.onpointermove=toca});for(const t of['pointerup','pointercancel'])cv.addEventListener(t,()=>{cv.onpointermove=null;recuerda()});
  const hx=nivel>1?h('input',{class:'hex',maxlength:7,'aria-label':'Código de color',spellcheck:'false',oninput:e=>{const v=e.target.value.trim();if(/^#?[0-9a-f]{6}$/i.test(v))elegir('#'+v.replace('#','').toLowerCase())}}):null;
  const arm=h('div',{class:'muestras'}),rec=h('div',{class:'muestras'}),pal=h('div',{class:'muestras'});
  function pintaArm(){if(nivel<1)return;arm.replaceChildren(...[[180,'Opuesto'],[30,'Vecino'],[-30,'Vecino'],[120,'Trío'],[240,'Trío']].map(([d])=>muestra(hsv2hex(H+d,Math.max(S,.35),Math.max(V,.45)))),...[1.35,.7].map(k=>muestra(hsv2hex(H,clamp(S/k,0,1),clamp(V*k,.12,1)))))}
  function pintaRec(){rec.replaceChildren(...store.get('recientes',[]).map(muestra))}
  const sel=h('div',{class:'pestanas'},Object.keys(PALETAS).slice(0,nivel?8:4).map((k,i)=>h('button',{type:'button',class:i?'':'on',onclick:e=>{sel.querySelectorAll('.on').forEach(b=>b.classList.remove('on'));e.target.classList.add('on');pal.replaceChildren(...PALETAS[k].map(muestra))}},k)));
  pal.append(...PALETAS['Básicos'].map(muestra));
  raiz.append(cv,h('div',{class:'lado'},hx?h('label',{class:'fila'},'Código',hx):null,sel,pal,nivel?h('h4',{},'Combinan bien'):null,nivel?arm:null,h('h4',{},'Usados hace poco'),rec));dibuja();pintaRec();raiz.refresca=()=>{[H,S,V]=rgb2hsv(...hex2rgb(app.color));dibuja()};return raiz}
