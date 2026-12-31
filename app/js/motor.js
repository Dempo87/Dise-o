// Motor de dibujo: capas, trazos, relleno, formas, selección, filtros y deshacer/rehacer.
import {canvas,clamp,hex2rgb,hsv2hex,rnd,svgImg,loadImg,cBlob} from './util.js';
import {PINCELES,estrella,corazon} from './pinceles.js';
const MAX_CAPAS=12;
/* Deshacer no tiene un número máximo de pasos: solo un tope de memoria (96 MB en equipos modestos y Android, 256 MB en el resto).
   Los pasos recientes se guardan como imagen; los demás se comprimen: solo los puntos que cambiaron, y los iguales seguidos cuentan como uno. */
const TOPE=(navigator.deviceMemory||4)<4||window.Android?96e6:256e6,MIN_PASOS=8;
const RECIENTES=4;
function aprieta(v,n){const o=new Uint32Array(n+(n>>3)+8);let k=0,i=0;while(i<n){let j=i+1;while(j<n&&v[j]===v[i])j++;if(j-i>2){o[k++]=(j-i)|0x80000000;o[k++]=v[i];i=j}else{const h=k++;let c=0;while(i<n&&c<1e6&&!(i+2<n&&v[i]===v[i+1]&&v[i]===v[i+2])){o[k++]=v[i++];c++}o[h]=c}}return o.slice(0,k)}
function suelta(o,n){const v=new Uint32Array(n);let i=0,k=0;while(k<o.length){const h=o[k++];if(h&0x80000000){const c=h&0x7fffffff;v.fill(o[k++],i,i+c);i+=c}else{v.set(o.subarray(k,k+h),i);i+=h;k+=h}}return v}
const puntos32=c=>new Uint32Array(c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,c.width,c.height).data.buffer);
// Paso de una zona de la capa: de «antes» a «después»
class Zona{
  constructor(capa,r,a,d){Object.assign(this,{capa,r,a,d,b:r.w*r.h*8})}
  comprime(){if(!this.a)return;const A=puntos32(this.a),D=puntos32(this.d),N=A.length,s=[];let n=0,i=0;const va=new Uint32Array(N),vd=new Uint32Array(N);while(i<N){const q=i;while(i<N&&A[i]===D[i])i++;if(i>=N)break;const p=i;while(i<N&&A[i]!==D[i]){va[n]=A[i];vd[n++]=D[i++]}s.push(p-q,i-p)}
    this.s=Uint32Array.from(s);this.n=n;this.va=aprieta(va,n);this.vd=aprieta(vd,n);this.a=this.d=null;this.b=(this.s.length+this.va.length+this.vd.length)*4+200}
  pon(x,i,v){const r=this.r;if(i){x.clearRect(r.x,r.y,r.w,r.h);x.drawImage(i,r.x,r.y);return}
    // primero se borran justo los puntos que cambiaron y después se ponen los buenos
    const c=canvas(r.w,r.h),m=canvas(r.w,r.h),I=new ImageData(r.w,r.h),K=new ImageData(r.w,r.h),p=new Uint32Array(I.data.buffer),q=new Uint32Array(K.data.buffer),w=suelta(v,this.n);let o=0,k=0;for(let j=0;j<this.s.length;j+=2){o+=this.s[j];const l=this.s[j+1];p.set(w.subarray(k,k+l),o);q.fill(0xff000000,o,o+l);o+=l;k+=l}
    c.getContext('2d').putImageData(I,0,0);m.getContext('2d').putImageData(K,0,0);x.save();x.globalCompositeOperation='destination-out';x.drawImage(m,r.x,r.y);x.globalCompositeOperation='source-over';x.drawImage(c,r.x,r.y);x.restore()}
  un(){this.pon(this.capa.c.getContext('2d'),this.a,this.va)}
  re(){this.pon(this.capa.c.getContext('2d'),this.d,this.vd)}
}
export const FORMAS={linea:'line-segment',flecha:'arrow-right',rect:'rectangle',redondo:'square',elipse:'circle',triangulo:'triangle',rombo:'diamond',pentagono:'pentagon',hexagono:'hexagon',estrella:'star',corazon:'heart',nube:'cloud',bocadillo:'chat-circle',flor:'flower',luna:'moon',rayo:'lightning',cruz:'plus',gota:'drop',casa:'house',hoja:'leaf',engranaje:'gear',corona:'crown-simple'};
export function trazaForma(x,t,a,b){
  const X=Math.min(a.x,b.x),Y=Math.min(a.y,b.y),w=Math.abs(b.x-a.x),h=Math.abs(b.y-a.y),cx=X+w/2,cy=Y+h/2;
  const pol=(P)=>{x.beginPath();P.forEach(([u,v],i)=>x[i?'lineTo':'moveTo'](X+u*w,Y+v*h));x.closePath()};
  const reg=n=>pol([...Array(n)].map((_,i)=>[.5+.5*Math.sin(i*2*Math.PI/n),.5-.5*Math.cos(i*2*Math.PI/n)]));
  switch(t){
    case'linea':x.beginPath();x.moveTo(a.x,a.y);x.lineTo(b.x,b.y);return false;
    case'flecha':{const g=Math.atan2(b.y-a.y,b.x-a.x),l=Math.max(14,Math.hypot(w,h)*.22);x.beginPath();x.moveTo(a.x,a.y);x.lineTo(b.x,b.y);for(const s of[-1,1]){x.moveTo(b.x,b.y);x.lineTo(b.x-Math.cos(g+s*.5)*l,b.y-Math.sin(g+s*.5)*l)}return false}
    case'rect':x.beginPath();x.rect(X,Y,w,h);break;
    case'redondo':x.beginPath();x.roundRect(X,Y,w,h,Math.min(w,h)*.22);break;
    case'elipse':x.beginPath();x.ellipse(cx,cy,w/2,h/2,0,0,7);break;
    case'triangulo':pol([[.5,0],[1,1],[0,1]]);break;case'rombo':pol([[.5,0],[1,.5],[.5,1],[0,.5]]);break;
    case'pentagono':reg(5);break;case'hexagono':reg(6);break;
    case'rayo':pol([[.55,0],[.15,.56],[.46,.56],[.36,1],[.85,.38],[.54,.38],[.75,0]]);break;
    case'cruz':pol([[.33,0],[.67,0],[.67,.33],[1,.33],[1,.67],[.67,.67],[.67,1],[.33,1],[.33,.67],[0,.67],[0,.33],[.33,.33]]);break;
    case'casa':pol([[.5,0],[1,.45],[.88,.45],[.88,1],[.12,1],[.12,.45],[0,.45]]);break;case'corona':pol([[.05,1],[0,.2],[.25,.55],[.5,0],[.75,.55],[1,.2],[.95,1]]);break;
    default:x.save();x.translate(cx,cy);x.scale(Math.max(w,1)/200,Math.max(h,1)/200);
      if(t==='estrella')estrella(x,0,8,106);else if(t==='corazon')corazon(x,0,6,96);
      else if(t==='nube'){x.beginPath();x.moveTo(-62,62);x.bezierCurveTo(-116,62,-112,-10,-62,-6);x.bezierCurveTo(-60,-74,32,-86,44,-28);x.bezierCurveTo(108,-40,122,62,62,62);x.closePath()}
      else if(t==='bocadillo'){x.beginPath();x.moveTo(-40,48);x.bezierCurveTo(-130,40,-130,-96,0,-98);x.bezierCurveTo(130,-96,130,48,0,50);x.lineTo(-52,98);x.closePath()}
      else if(t==='flor'){x.beginPath();for(let i=0;i<=120;i++){const g=i/120*2*Math.PI,r=70+28*Math.cos(g*6);x.lineTo(Math.cos(g)*r,Math.sin(g)*r)}x.closePath()}
      else if(t==='gota'){x.beginPath();x.moveTo(0,-100);x.bezierCurveTo(30,-50,68,-12,68,34);x.arc(0,34,68,0,Math.PI);x.bezierCurveTo(-68,-12,-30,-50,0,-100);x.closePath()}
      else if(t==='hoja'){x.beginPath();x.moveTo(-90,90);x.bezierCurveTo(-120,-40,0,-100,95,-95);x.bezierCurveTo(100,0,40,120,-90,90);x.closePath()}
      else if(t==='engranaje'){x.beginPath();for(let i=0;i<10;i++)for(const[d,r]of[[0,98],[.28,98],[.36,72],[.64,72]]){const g=(i+d-.14)*Math.PI/5;x.lineTo(Math.cos(g)*r,Math.sin(g)*r)}x.closePath();x.moveTo(28,0);x.arc(0,0,28,0,-6.283,true);x.closePath()}
      else if(t==='luna'){x.beginPath();x.arc(0,0,98,-Math.PI/3,Math.PI/3,true);x.arc(60,0,85.6,1.698,4.585,false);x.closePath()}
      x.restore()}
  return true}

export class Motor{
  constructor(w=1600,h=1000){
    this.w=w;this.h=h;this.capas=[];this.act=0;this.plantilla=null;this.fondo='#ffffff';
    this.pasos=[];this.pos=0;this.hechos=0;this.buf=canvas(w,h);this.bx=this.buf.getContext('2d');this.tmp=canvas(w,h);this.sel=null;this.flot=null;
    this.pincel='rotu';this.tam=16;this.opac=1;this.color='#e0447c';this.pulso=.35;this.sim='no';this.ejes=8;this.trazo=null;
    this.oyentes={};this.cuenta={trazos:0,colores:new Set(),pinceles:new Set(),rellenos:0,formas:0,textos:0,pegatinas:0,capas:1,filtros:0,sim:0,deshacer:0,mover:0,degradados:0};
    this.nuevaCapa(true)}
  on(e,f){(this.oyentes[e]||=[]).push(f);return this}
  emit(e,...a){(this.oyentes[e]||[]).forEach(f=>f(...a))}
  cambio(){this.sucio=true;this.modificado=true;this.emit('pinta')}
  get capa(){return this.capas[this.act]}
  crearCapa(n){return{id:rnd()+'',n,c:canvas(this.w,this.h),ver:true,op:1,mez:'source-over',bloq:false}}

  /* --- Historia --- */
  paso(p){this.pasos.length=this.pos;this.pasos.push(p);this.hechos++;const P=this.pasos,peso=()=>P.reduce((s,q)=>s+(q.b||0),0);let b=peso();
    if(b>TOPE){for(const q of P.slice(0,-1))q.comprime?.();b=peso()} // antes de olvidar nada, se comprime todo
    let n=0;while(b>TOPE&&P.length-n>MIN_PASOS)b-=P[n++].b||0;if(n)P.splice(0,n);this.ahorra();this.pos=this.pasos.length;this.cambio();this.emit('historia')}
  // Comprime los pasos viejos de uno en uno, en los ratos en que no se está dibujando
  ahorra(){if(this._ah)return;const q=this.pasos.slice(0,-RECIENTES).find(q=>q.a);if(!q)return;this._ah=setTimeout(()=>{this._ah=0;if(!this.trazo&&!this.ret&&!this._f)q.comprime();this.ahorra()},250)}
  deshacer(){if(this.ret)this.retoqueFin();if(this.trazo){this.cancelar();return true}if(this.flot){this.cancelarFlot();return true}if(!this.pos)return false;this.pasos[--this.pos].un();this.cuenta.deshacer++;this.cambio();this.emit('historia');this.emit('capas');return true}
  rehacer(){if(this.trazo||this.ret||this.flot||this.pos>=this.pasos.length)return false;this.pasos[this.pos++].re();this.cambio();this.emit('historia');this.emit('capas');return true}
  copia(c,r){const o=canvas(r.w,r.h);o.getContext('2d').drawImage(c,r.x,r.y,r.w,r.h,0,0,r.w,r.h);return o}
  // Ejecuta f sobre la capa y guarda solo la zona cambiada (así deshacer gasta poca memoria).
  editar(r,f,capa=this.capa){
    r=this.recorta(r||{x:0,y:0,w:this.w,h:this.h});if(!r)return;
    const x=capa.c.getContext('2d'),a=this.copia(capa.c,r);f(x,r);const d=this.copia(capa.c,r);this.pasoZona(capa,r,a,d)}
  pasoZona(capa,r,a,d){this.paso(new Zona(capa,r,a,d))}
  recorta(r){const x=clamp(Math.floor(r.x),0,this.w),y=clamp(Math.floor(r.y),0,this.h),X=clamp(Math.ceil(r.x+r.w),0,this.w),Y=clamp(Math.ceil(r.y+r.h),0,this.h);return X>x&&Y>y?{x,y,w:X-x,h:Y-y}:null}

  /* --- Capas --- */
  estado(f){const a=[...this.capas],i=this.act;f();const d=[...this.capas],j=this.act;this.paso({un:()=>{this.capas=[...a];this.act=i},re:()=>{this.capas=[...d];this.act=j},b:[...a,...d].filter(c=>!a.includes(c)||!d.includes(c)).length*this.w*this.h*4});this.emit('capas')}
  nuevaCapa(sinPaso){if(this.capas.length>=MAX_CAPAS)return false;const f=()=>{const c=this.crearCapa('Capa '+(this.capas.length+1));this.capas.splice(this.act+1,0,c);this.act=this.capas.indexOf(c)};if(sinPaso)f();else{this.fijar();this.estado(f)}this.cuenta.capas=Math.max(this.cuenta.capas,this.capas.length);return true}
  borrarCapa(i=this.act){this.fijar();if(this.capas.length===1)return this.limpiar();this.estado(()=>{this.capas.splice(i,1);this.act=clamp(this.act,0,this.capas.length-1)})}
  moverCapa(i,d){this.fijar();const j=i+d;if(j<0||j>=this.capas.length)return;this.estado(()=>{const[c]=this.capas.splice(i,1);this.capas.splice(j,0,c);this.act=j})}
  duplicarCapa(i=this.act){if(this.capas.length>=MAX_CAPAS)return false;this.fijar();this.estado(()=>{const o=this.capas[i],c={...this.crearCapa(o.n+' copia'),ver:o.ver,op:o.op,mez:o.mez};c.c.getContext('2d').drawImage(o.c,0,0);this.capas.splice(i+1,0,c);this.act=i+1});this.cuenta.capas=Math.max(this.cuenta.capas,this.capas.length);return true}
  unirAbajo(i=this.act){if(i<1)return;this.fijar();this.estado(()=>{const s=this.capas[i],b=this.capas[i-1],c={...this.crearCapa(b.n),ver:true,op:1,mez:b.mez};const x=c.c.getContext('2d');x.globalAlpha=b.op;x.drawImage(b.c,0,0);x.globalAlpha=s.op;x.globalCompositeOperation=s.mez;x.drawImage(s.c,0,0);this.capas.splice(i-1,2,c);this.act=i-1})}
  elegirCapa(i){this.fijar();this.act=i;this.emit('capas');this.cambio()}
  limpiar(){this.fijar();this.editar(this.zonaSel(),x=>{if(this.sel){x.save();x.globalCompositeOperation='destination-out';x.drawImage(this.sel.c,0,0);x.restore()}else x.clearRect(0,0,this.w,this.h)})}

  /* --- Pintar en pantalla --- */
  componer(x,{plantilla=true,fondo=true}={}){
    if(fondo&&this.fondo){x.fillStyle=this.fondo;x.fillRect(0,0,this.w,this.h)}
    this.capas.forEach((c,i)=>{if(!c.ver)return;x.save();x.globalAlpha=c.op;x.globalCompositeOperation=c.mez;
      if(i===this.act&&this.trazo?.buf){const t=this.tmp.getContext('2d');t.globalCompositeOperation='copy';t.drawImage(c.c,0,0);t.globalCompositeOperation='source-over';this.fundir(t,c);x.drawImage(this.tmp,0,0)}else x.drawImage(c.c,0,0);
      if(i===this.act&&this.flot)this.dibFlot(x);
      x.restore()});
    if(plantilla&&this.plantilla?.ver){x.save();x.globalAlpha=this.plantilla.op;x.drawImage(this.plantilla.c,0,0);x.restore()}}
  fundir(x,c){x.save();const t=this.trazo;x.globalAlpha=t.alfa;x.globalCompositeOperation=t.borra?'destination-out':c.bloq?'source-atop':t.mezcla||'source-over';x.drawImage(this.buf,0,0);x.restore()}
  imagen(op){this.fijar();const c=canvas(this.w,this.h);this.componer(c.getContext('2d'),op);return c}
  colorEn(p){const c=canvas(1,1),x=c.getContext('2d');x.translate(-Math.floor(p.x),-Math.floor(p.y));this.componer(x);const d=x.getImageData(0,0,1,1).data;return'#'+[d[0],d[1],d[2]].map(v=>v.toString(16).padStart(2,'0')).join('')}

  /* --- Simetría --- */
  transf(){const c=this.w/2,f=this.h/2,I=[1,0,0,1,0,0],H=[-1,0,0,1,2*c,0],V=[1,0,0,-1,0,2*f];
    if(this.sim==='espejo')return[I,H];if(this.sim==='doble')return[I,V];if(this.sim==='cuatro')return[I,H,V,[-1,0,0,-1,2*c,2*f]];
    if(this.sim==='mandala'){const r=[];for(let i=0;i<this.ejes;i++){const a=i*2*Math.PI/this.ejes,C=Math.cos(a),S=Math.sin(a);r.push([C,S,-S,C,c-C*c+S*f,f-S*c-C*f]);r.push([-C,-S,-S,C,c+C*c+S*f,f+S*c-C*f])}return r}
    return[I]}
  marca(M,p,r){const t=this.trazo;for(const m of M){const X=m[0]*p.x+m[2]*p.y+m[4],Y=m[1]*p.x+m[3]*p.y+m[5];t.x0=Math.min(t.x0,X-r);t.y0=Math.min(t.y0,Y-r);t.x1=Math.max(t.x1,X+r);t.y1=Math.max(t.y1,Y+r)}}

  /* --- Trazos con pincel --- */
  empezar(p,pr=1,o={}){
    this.fijar();const id=o.pincel||this.pincel,B=PINCELES[id];this.bx.clearRect(0,0,this.w,this.h);
    this.trazo={id,B,buf:true,color:this.color,s:this.tam,alfa:B.alfa*this.opac,borra:B.borra,mezcla:B.mezcla,M:this.transf(),x:p.x,y:p.y,ult:{...p,pr},obj:{...p},d:0,resto:0,hist:[],x0:1e9,y0:1e9,x1:-1e9,y1:-1e9,v:1,cola:[]};
    this.toque(p.x,p.y,pr);this.cambio()}
  toque(x,y,pr,ang=0){const t=this.trazo,s=t.s*(t.B.vel?t.v:1)*(.35+.65*pr),p={x,y,s,color:t.color,pr,d:t.d,ang,hist:t.hist};
    this.marca(t.M,{x,y},t.s*(t.B.red?1:1.5)+6);
    for(const m of t.M){this.bx.setTransform(...m);t.B.toque(this.bx,p);if(t.B.red&&t.M.length>1)t.hist.pop()}
    if(t.B.red&&t.M.length>1)t.hist.push([x,y]);
    if(t.B.encima)t.cola.push([x,y,s]);
    this.bx.setTransform(1,0,0,1,0,0)}
  mover(p,pr=1,directo){const t=this.trazo;if(!t)return;t.obj={...p,pr};const k=directo?1:1-this.pulso*.92;const q={x:t.x+(p.x-t.x)*k,y:t.y+(p.y-t.y)*k};this.segmento(q,pr);this.cambio()}
  segmento(q,pr){const t=this.trazo,dx=q.x-t.x,dy=q.y-t.y,L=Math.hypot(dx,dy);if(L<.01)return;
    if(t.B.vel){const v=clamp(1.15-L/90,.35,1);t.v+=(v-t.v)*.25}
    const paso=Math.max(.8,t.s*t.B.sep*(t.B.red?1:.5+.5*pr)),ang=Math.atan2(dy,dx);let r=t.resto;
    while(r+paso<=L){r+=paso;t.d+=paso;const f=r/L;this.toque(t.x+dx*f,t.y+dy*f,t.ult.pr+(pr-t.ult.pr)*f,ang)}
    t.resto=r-L;t.x=q.x;t.y=q.y;t.ult={pr};
    // el brillo del neón va por encima de su halo
    if(t.B.encima&&t.cola.length){for(const[a,b,s]of t.cola)for(const m of t.M){this.bx.setTransform(...m);t.B.encima(this.bx,{x:a,y:b,s})}t.cola=t.cola.slice(-6);this.bx.setTransform(1,0,0,1,0,0)}}
  latido(){const t=this.trazo;if(t?.B?.quieto){this.toque(t.x,t.y,t.ult.pr);this.cambio()}}
  acabar(){const t=this.trazo;if(!t)return;if(t.obj&&t.B){this.segmento(t.obj,t.obj.pr??1);if(t.B.encima)for(const[a,b,s]of t.cola)for(const m of t.M){this.bx.setTransform(...m);t.B.encima(this.bx,{x:a,y:b,s})}this.bx.setTransform(1,0,0,1,0,0)}
    this.volcar();if(!t.borra){this.cuenta.trazos++;this.cuenta.colores.add(t.color)}this.cuenta.pinceles.add(t.id);if(this.sim!=='no')this.cuenta.sim++;this.emit('uso')}
  volcar(){const t=this.trazo;if(this.sel){this.bx.globalCompositeOperation='destination-in';this.bx.drawImage(this.sel.c,0,0);this.bx.globalCompositeOperation='source-over'}
    const r=this.recorta({x:t.x0,y:t.y0,w:t.x1-t.x0,h:t.y1-t.y0});if(r){const c=this.capa;this.editar(r,x=>this.fundir(x,c))}this.trazo=null;this.bx.clearRect(0,0,this.w,this.h);this.cambio()}
  cancelar(){this.trazo=null;this.bx.clearRect(0,0,this.w,this.h);this.cambio()}

  /* --- Formas y degradados (se ven mientras arrastras) --- */
  forma(t,a,b,{relleno=true,borde=false,tam=this.tam,igual=false,fin=false}={}){
    if(!this.trazo)this.fijar();
    b={...b};if(igual){const d=Math.max(Math.abs(b.x-a.x),Math.abs(b.y-a.y));if(t==='linea'||t==='flecha'){const g=Math.round(Math.atan2(b.y-a.y,b.x-a.x)/(Math.PI/12))*Math.PI/12,l=Math.hypot(b.x-a.x,b.y-a.y);b={x:a.x+Math.cos(g)*l,y:a.y+Math.sin(g)*l}}else b={x:a.x+Math.sign(b.x-a.x||1)*d,y:a.y+Math.sign(b.y-a.y||1)*d}}
    const x=this.bx,M=this.transf();x.clearRect(0,0,this.w,this.h);this.trazo={buf:true,alfa:this.opac,x0:0,y0:0,x1:this.w,y1:this.h};x.lineJoin=x.lineCap='round';x.lineWidth=tam;
    for(const m of M){x.setTransform(...m);const cierra=trazaForma(x,t,a,b);x.fillStyle=x.strokeStyle=this.color;if(cierra&&relleno)x.fill();if(borde&&relleno&&cierra)x.strokeStyle='#2b1a45';if(!cierra||!relleno||borde)x.stroke()}
    x.setTransform(1,0,0,1,0,0);this.cambio();
    if(fin){if(Math.hypot(b.x-a.x,b.y-a.y)<4)return this.cancelar();const p=tam+20,xs=[a.x,b.x],ys=[a.y,b.y];if(M.length===1)Object.assign(this.trazo,{x0:Math.min(...xs)-p,y0:Math.min(...ys)-p,x1:Math.max(...xs)+p,y1:Math.max(...ys)+p});this.volcar();this.cuenta.formas++;this.cuenta.colores.add(this.color);if(this.sim!=='no')this.cuenta.sim++;this.emit('uso')}}
  degradado(a,b,{color2='#ffffff',tipo='lineal',fin=false}={}){
    if(!this.trazo)this.fijar();
    const x=this.bx,L=Math.max(1,Math.hypot(b.x-a.x,b.y-a.y));x.clearRect(0,0,this.w,this.h);const g=tipo==='radial'?x.createRadialGradient(a.x,a.y,0,a.x,a.y,L):x.createLinearGradient(a.x,a.y,b.x,b.y);
    if(color2==='arco')for(let i=0;i<=6;i++)g.addColorStop(i/6,hsv2hex(i*50,.7,1));else{g.addColorStop(0,this.color);g.addColorStop(1,color2)}
    x.fillStyle=g;x.fillRect(0,0,this.w,this.h);this.trazo={buf:true,alfa:this.opac,x0:0,y0:0,x1:this.w,y1:this.h};this.cambio();if(fin){if(L<4)return this.cancelar();this.volcar();this.cuenta.degradados++;this.emit('uso')}}

  /* --- Bote de pintura --- */
  zonaIgual(p,tol=42,soloContiguo=true){ // máscara (Uint8) con los puntos de color parecido
    const W=this.w,H=this.h,px=Math.floor(p.x),py=Math.floor(p.y);if(px<0||py<0||px>=W||py>=H)return null;
    const c=canvas(W,H),x=c.getContext('2d',{willReadFrequently:true});this.componer(x);
    const d=new Uint32Array(x.getImageData(0,0,W,H).data.buffer),m=new Uint8Array(W*H),o=d[py*W+px],R=o&255,G=o>>8&255,B=o>>16&255,T=tol*tol*3;
    const ok=i=>{const v=d[i];if(v===o)return true;const a=(v&255)-R,b=(v>>8&255)-G,e=(v>>16&255)-B;return a*a+b*b+e*e<=T};
    if(!soloContiguo){for(let i=0;i<m.length;i++)if(ok(i))m[i]=1;return m}
    const pila=[py*W+px];
    while(pila.length){let i=pila.pop();if(m[i]||!ok(i))continue;const y=(i/W|0),ini=y*W,fin=ini+W-1;let a=i,b=i;while(a>ini&&!m[a-1]&&ok(a-1))a--;while(b<fin&&!m[b+1]&&ok(b+1))b++;
      for(let k=a;k<=b;k++)m[k]=1;
      for(const s of[-W,W]){const f=y*W+s;if(f<0||f>=W*H)continue;let dentro=false;for(let k=a+s;k<=b+s;k++){const v=!m[k]&&ok(k);if(v&&!dentro)pila.push(k);dentro=v}}}
    return m}
  engorda(m,n){const W=this.w,H=this.h;for(let k=0;k<n;k++){const o=m.slice();for(let y=0;y<H;y++)for(let x=0,i=y*W;x<W;x++,i++)if(!o[i]&&((x&&o[i-1])||(x<W-1&&o[i+1])||(y&&o[i-W])||(y<H-1&&o[i+W])))m[i]=1}return m}
  mascara(m){const c=canvas(this.w,this.h),x=c.getContext('2d'),D=x.createImageData(this.w,this.h),u=new Uint32Array(D.data.buffer);let x0=this.w,y0=this.h,x1=-1,y1=-1;for(let i=0;i<m.length;i++)if(m[i]){u[i]=0xffffffff;const X=i%this.w,Y=i/this.w|0;if(X<x0)x0=X;if(X>x1)x1=X;if(Y<y0)y0=Y;if(Y>y1)y1=Y}x.putImageData(D,0,0);return{c,x:x0,y:y0,w:x1-x0+1,h:y1-y0+1}}
  rellenar(p,{tol=42,dibujo='liso',color2='#ffffff'}={}){
    this.fijar();let m=this.zonaIgual(p,tol);if(!m)return false;m=this.engorda(m,2);const k=this.mascara(m);
    const c=canvas(this.w,this.h),x=c.getContext('2d');x.drawImage(k.c,0,0);x.globalCompositeOperation='source-in';x.fillStyle=this.color;
    if(dibujo==='degradado'){const g=x.createLinearGradient(k.x,k.y,k.x,k.y+k.h);g.addColorStop(0,this.color);g.addColorStop(1,color2);x.fillStyle=g}
    if(dibujo==='arco'){const g=x.createLinearGradient(k.x,k.y,k.x+k.w,k.y);for(let i=0;i<=6;i++)g.addColorStop(i/6,hsv2hex(i*50,.65,1));x.fillStyle=g}
    x.fillRect(0,0,this.w,this.h);x.globalCompositeOperation='source-atop';
    const[r,g,b]=hex2rgb(this.color);x.fillStyle=(.3*r+.59*g+.11*b)>150?'rgba(60,20,90,.26)':'rgba(255,255,255,.5)';
    if(dibujo==='lunares')for(let j=0,f=0;j<this.h;j+=22,f++)for(let i=f%2*22;i<this.w;i+=44){x.beginPath();x.arc(i,j,8,0,7);x.fill()}
    if(dibujo==='rayas'){x.save();x.rotate(-.5);for(let i=-this.h;i<this.w+this.h;i+=36)x.fillRect(i,-this.w,16,this.w*3);x.restore()}
    if(dibujo==='estrellas')for(let j=0,f=0;j<this.h;j+=40,f++)for(let i=f%2*40;i<this.w;i+=80){estrella(x,i,j,13);x.fill()}
    if(dibujo==='cuadros'){for(let j=0;j<this.h;j+=60)x.fillRect(0,j,this.w,30);for(let i=0;i<this.w;i+=60)x.fillRect(i,0,30,this.h)}
    if(dibujo==='olas'||dibujo==='ladrillos'){x.strokeStyle=x.fillStyle;x.lineWidth=8;for(let j=0,f=0;j<this.h+40;j+=36,f++){x.beginPath();if(dibujo==='olas')for(let i=0;i<=this.w;i+=8)x.lineTo(i,j+Math.sin(i/22)*9);else{x.moveTo(0,j);x.lineTo(this.w,j);for(let i=f%2*45;i<this.w;i+=90){x.moveTo(i,j);x.lineTo(i,j+36)}}x.stroke()}}
    if(dibujo==='corazones')for(let j=0,f=0;j<this.h;j+=40,f++)for(let i=f%2*40;i<this.w;i+=80){corazon(x,i,j,12);x.fill()}
    if(this.sel){x.globalCompositeOperation='destination-in';x.drawImage(this.sel.c,0,0)}
    const q=this.capa;this.editar(k,y=>{y.save();y.globalAlpha=this.opac;if(q.bloq)y.globalCompositeOperation='source-atop';y.drawImage(c,0,0);y.restore()});
    this.cuenta.rellenos++;this.cuenta.colores.add(this.color);this.emit('uso');return true}

  // Mira solo la capa: devuelve la zona del mismo color que se ha tocado (junta, o en todo el dibujo)
  zonaCapa(p,junta,tol=48){const W=this.w,H=this.h,X=Math.floor(p.x),Y=Math.floor(p.y);if(X<0||Y<0||X>=W||Y>=H)return null;const D=this.capa.c.getContext('2d').getImageData(0,0,W,H),d=D.data,o=(Y*W+X)*4;if(d[o+3]<40)return null;const R=d[o],G=d[o+1],B=d[o+2],T=tol*tol*3,m=new Uint8Array(W*H),ok=i=>{const k=i*4;return d[k+3]>30&&(d[k]-R)**2+(d[k+1]-G)**2+(d[k+2]-B)**2<=T};
    if(!junta){for(let i=0;i<m.length;i++)if(ok(i))m[i]=1}else{const q=[Y*W+X];m[q[0]]=1;while(q.length){const i=q.pop(),x=i%W;for(const n of[x?i-1:-1,x<W-1?i+1:-1,i-W,i+W])if(n>=0&&n<m.length&&!m[n]&&ok(n)){m[n]=1;q.push(n)}}}
    return this.mascara(this.engorda(m,2))}
  // Borra de un toque el trozo tocado / cambia un color por otro en toda la capa
  borraZona(p){this.fijar();const k=this.zonaCapa(p,true);if(!k)return false;this.recorteSel(k.c);this.editar(k,x=>{x.save();x.globalCompositeOperation='destination-out';x.drawImage(k.c,0,0);x.restore()});this.cuenta.pinceles.add('borrazona');this.emit('uso');return true}
  cambiaColor(p){this.fijar();const k=this.zonaCapa(p,false);if(!k)return false;const x=k.c.getContext('2d');x.globalCompositeOperation='source-in';x.fillStyle=this.color;x.fillRect(0,0,this.w,this.h);this.recorteSel(k.c);this.editar(k,y=>{y.save();y.globalCompositeOperation='source-atop';y.drawImage(k.c,0,0);y.restore()});this.cuenta.colores.add(this.color);this.emit('uso');return true}
  recorteSel(c){if(!this.sel)return;const x=c.getContext('2d');x.globalCompositeOperation='destination-in';x.drawImage(this.sel.c,0,0)}

  /* --- Herramientas de retoque: difuminar, desenfocar, aclarar, oscurecer, clonar --- */
  retoqueInicio(tipo,p,o={}){this.fijar();const c=this.capa.c;this.ret={tipo,antes:this.copia(c,{x:0,y:0,w:this.w,h:this.h}),x:p.x,y:p.y,x0:p.x,y0:p.y,x1:p.x,y1:p.y,dedo:null,origen:o.origen,ini:{...p}};if(tipo==='dedo')this.ret.dedo=this.trozo(c,p.x,p.y);this.retoque(p)}
  trozo(c,x,y){const s=Math.max(4,this.tam),t=canvas(s,s),k=t.getContext('2d');k.drawImage(c,x-s/2,y-s/2,s,s,0,0,s,s);k.globalCompositeOperation='destination-in';const g=k.createRadialGradient(s/2,s/2,s*.1,s/2,s/2,s/2);g.addColorStop(0,'#000');g.addColorStop(1,'transparent');k.fillStyle=g;k.fillRect(0,0,s,s);return t}
  retoque(p){const r=this.ret;if(!r)return;const c=this.capa.c,x=c.getContext('2d'),s=Math.max(4,this.tam),L=Math.hypot(p.x-r.x,p.y-r.y),n=Math.max(1,Math.ceil(L/(s*.12)));
    for(let i=1;i<=n;i++){const X=r.x+(p.x-r.x)*i/n,Y=r.y+(p.y-r.y)*i/n;
      if(r.tipo==='dedo'){x.globalAlpha=.55;x.drawImage(r.dedo,X-s/2,Y-s/2);x.globalAlpha=1;const N=this.trozo(c,X,Y),k=r.dedo.getContext('2d');k.globalAlpha=.35;k.drawImage(N,0,0);k.globalAlpha=1}
      else if(r.tipo==='clonar'){const o=r.origen;const t=this.trozo(r.antes,X-r.ini.x+o.x,Y-r.ini.y+o.y);x.drawImage(t,X-s/2,Y-s/2)}
      else{const t=this.trozo(c,X,Y),q=canvas(s,s),k=q.getContext('2d');k.filter=r.tipo==='borroso'?`blur(${Math.max(1.5,s*.05)}px)`:r.tipo==='aclarar'?'brightness(1.06)':'brightness(.94)';k.drawImage(t,0,0);x.save();x.globalCompositeOperation='source-atop';x.globalAlpha=r.tipo==='borroso'?.6:1;x.drawImage(q,X-s/2,Y-s/2);x.restore()}}
    r.x=p.x;r.y=p.y;r.x0=Math.min(r.x0,p.x);r.y0=Math.min(r.y0,p.y);r.x1=Math.max(r.x1,p.x);r.y1=Math.max(r.y1,p.y);this.cambio()}
  retoqueFin(){const r=this.ret;if(!r)return;this.ret=null;const s=this.tam+4,z=this.recorta({x:r.x0-s,y:r.y0-s,w:r.x1-r.x0+2*s,h:r.y1-r.y0+2*s}),c=this.capa;if(!z)return;
    if(this.sel){const n=this.copia(c.c,{x:0,y:0,w:this.w,h:this.h}),k=n.getContext('2d');k.globalCompositeOperation='destination-in';k.drawImage(this.sel.c,0,0);const x=c.c.getContext('2d');x.globalCompositeOperation='copy';x.drawImage(r.antes,0,0);x.globalCompositeOperation='destination-out';x.drawImage(this.sel.c,0,0);x.globalCompositeOperation='source-over';x.drawImage(n,0,0)}
    this.pasoZona(c,z,this.copia(r.antes,z),this.copia(c.c,z));this.cuenta.trazos++;this.cuenta.pinceles.add(r.tipo);this.emit('uso')}

  /* --- Selección --- */
  zonaSel(){return this.sel?{x:this.sel.x,y:this.sel.y,w:this.sel.w,h:this.sel.h}:null}
  ponSel(f,sumar){const c=canvas(this.w,this.h),x=c.getContext('2d');x.fillStyle='#fff';f(x);if(sumar&&this.sel)x.drawImage(this.sel.c,0,0);
    const d=new Uint32Array(x.getImageData(0,0,this.w,this.h).data.buffer);let x0=1e9,y0=1e9,x1=-1,y1=-1;for(let i=0;i<d.length;i++)if(d[i]>>>24>20){const X=i%this.w,Y=i/this.w|0;if(X<x0)x0=X;if(X>x1)x1=X;if(Y<y0)y0=Y;if(Y>y1)y1=Y}
    this.sel=x1<0?null:{c,x:x0,y:y0,w:x1-x0+1,h:y1-y0+1};this.borde();this.cambio();this.emit('sel')}
  borde(){this.selB=null;if(!this.sel)return;const S=this.sel.c,c=canvas(this.w,this.h),x=c.getContext('2d');for(const[a,b]of[[-2,0],[2,0],[0,-2],[0,2]])x.drawImage(S,a,b);x.globalCompositeOperation='destination-out';x.drawImage(S,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#7a3ff2';x.fillRect(0,0,this.w,this.h);this.selB=c}
  selRect(a,b,s){this.ponSel(x=>x.fillRect(Math.min(a.x,b.x),Math.min(a.y,b.y),Math.abs(a.x-b.x),Math.abs(a.y-b.y)),s)}
  selLazo(P,s){this.ponSel(x=>{x.beginPath();P.forEach(p=>x.lineTo(p.x,p.y));x.fill()},s)}
  selVarita(p,tol=42,s){const m=this.zonaIgual(p,tol);if(m){const k=this.mascara(m);this.ponSel(x=>x.drawImage(k.c,0,0),s)}}
  selTodo(){this.ponSel(x=>x.fillRect(0,0,this.w,this.h))}
  selInvertir(){if(!this.sel)return this.selTodo();const o=this.sel.c;this.ponSel(x=>{x.fillRect(0,0,this.w,this.h);x.globalCompositeOperation='destination-out';x.drawImage(o,0,0);x.globalCompositeOperation='source-over'})}
  soltarSel(){this.fijar();this.sel=null;this.selB=null;this.cambio();this.emit('sel')}
  recorte(){const z=this.zonaSel()||{x:0,y:0,w:this.w,h:this.h},c=this.copia(this.capa.c,z);if(this.sel){const x=c.getContext('2d');x.globalCompositeOperation='destination-in';x.drawImage(this.sel.c,-z.x,-z.y)}return{c,...z}}
  copiar(){this.fijar();this.porta=this.recorte();return this.porta}
  cortar(){this.copiar();this.limpiar()}
  pegar(){if(this.porta)this.flotar(this.porta.c,this.porta.x+24,this.porta.y+24)}

  /* --- Objeto flotante: se mueve, gira y cambia de tamaño antes de fijarlo --- */
  flotar(c,x,y,w=c.width,h=c.height,extra={}){this.fijar();this.sel=null;this.selB=null;this.flot={c,cx:x+w/2,cy:y+h/2,w,h,g:0,fx:1,fy:1,...extra};this.cambio();this.emit('sel')}
  levantar(){if(this.flot)return true;let r=this.recorte();if(!this.sel){const d=new Uint32Array(r.c.getContext('2d').getImageData(0,0,this.w,this.h).data.buffer);let x0=1e9,y0=1e9,x1=-1,y1=-1;for(let i=0;i<d.length;i++)if(d[i]>>>24){const X=i%this.w,Y=i/this.w|0;if(X<x0)x0=X;if(X>x1)x1=X;if(Y<y0)y0=Y;if(Y>y1)y1=Y}if(x1<0)return false;const z={x:x0,y:y0,w:x1-x0+1,h:y1-y0+1};r={c:this.copia(r.c,z),...z}}
    const capa=this.capa,todo=()=>this.copia(capa.c,{x:0,y:0,w:this.w,h:this.h}),antes=todo(),x=capa.c.getContext('2d');if(this.sel){x.globalCompositeOperation='destination-out';x.drawImage(this.sel.c,0,0);x.globalCompositeOperation='source-over'}else x.clearRect(0,0,this.w,this.h);
    this.sel=null;this.selB=null;this.flot={c:r.c,cx:r.x+r.w/2,cy:r.y+r.h/2,w:r.w,h:r.h,g:0,fx:1,fy:1,antes};this.cambio();this.emit('sel');return true}
  dibFlot(x){const f=this.flot;x.save();x.translate(f.cx,f.cy);x.rotate(f.g);x.scale(f.fx,f.fy);x.drawImage(f.c,-f.w/2,-f.h/2,f.w,f.h);x.restore()}
  fijar(){const f=this.flot;if(!f)return;this.flot=null;const c=this.capa,z={x:0,y:0,w:this.w,h:this.h},antes=f.antes||this.copia(c.c,z);this.flot=f;this.dibFlot(c.c.getContext('2d'));this.flot=null;this.pasoZona(c,z,antes,this.copia(c.c,z));this.cuenta.mover++;this.emit('sel');this.emit('uso')}
  cancelarFlot(){const f=this.flot;if(!f)return;this.flot=null;if(f.antes){const x=this.capa.c.getContext('2d');x.clearRect(0,0,this.w,this.h);x.drawImage(f.antes,0,0)}this.cambio();this.emit('sel');this.emit('historia')}
  esquinas(){const f=this.flot;if(!f)return null;const C=Math.cos(f.g),S=Math.sin(f.g),q=(a,b)=>({x:f.cx+a*C-b*S,y:f.cy+a*S+b*C}),w=f.w/2,h=f.h/2;return{tl:q(-w,-h),tr:q(w,-h),br:q(w,h),bl:q(-w,h),giro:q(0,-h-46)}}

  /* --- Texto y pegatinas --- */
  texto(t,{fuente='Baloo 2',tam=90,x=this.w/2,y=this.h/2,borde=false}={}){const L=t.split('\n'),m=canvas(8,8).getContext('2d'),F=`${fuente==='Baloo 2'?800:fuente==='Playfair Display'||fuente==='Space Mono'?700:400} ${tam}px "${fuente}"`;m.font=F;const W=Math.max(20,...L.map(l=>m.measureText(l).width))+tam*.6,H=L.length*tam*1.2+tam*.5,c=canvas(W,H),k=c.getContext('2d');k.font=F;k.textAlign='center';k.textBaseline='middle';L.forEach((l,i)=>{const Y=tam*.85+i*tam*1.2;if(borde){k.lineWidth=tam*.16;k.lineJoin='round';k.strokeStyle='#2b1a45';k.strokeText(l,W/2,Y)}k.fillStyle=this.color;k.fillText(l,W/2,Y)});
    this.flotar(c,x-W/2,y-H/2);this.cuenta.textos++;this.emit('uso')}
  async pegatina(svg,p,tam=this.tam*5){const i=await svgImg(svg,512);this.fijar();const M=this.transf(),z=M.length>1?null:{x:p.x-tam/2-2,y:p.y-tam/2-2,w:tam+4,h:tam+4};this.editar(z,x=>{for(const m of M){x.setTransform(...m);x.drawImage(i,p.x-tam/2,p.y-tam/2,tam,tam)}x.setTransform(1,0,0,1,0,0);if(this.sel){/* las pegatinas ignoran la selección */}});this.cuenta.pegatinas++;this.emit('uso')}

  /* --- Transformar todo el lienzo --- */
  voltear(eje){this.fijar();const v=()=>{for(const c of[...this.capas.map(c=>c.c),this.plantilla?.c].filter(Boolean)){const t=this.copia(c,{x:0,y:0,w:this.w,h:this.h}),x=c.getContext('2d');x.save();x.clearRect(0,0,this.w,this.h);if(eje==='h'){x.translate(this.w,0);x.scale(-1,1)}else{x.translate(0,this.h);x.scale(1,-1)}x.drawImage(t,0,0);x.restore()}};v();this.paso({un:v,re:v})}

  /* --- Filtros --- */
  static FILTROS={brillo:['Brillo',50,150,100],contraste:['Contraste',50,200,100],saturar:['Intensidad',0,250,100],tono:['Cambiar tono',0,360,0],borroso:['Borroso',0,30,0],gris:['Blanco y negro',0,100,100],sepia:['Foto antigua',0,100,100],negativo:['Negativo',0,100,100],pixel:['Pixelado',2,60,14],poster:['Póster',2,8,4],nitidez:['Nitidez',0,100,50],comic:['Contorno cómic',0,100,60],calor:['Calor y frío',-60,60,30],brilla:['Luz mágica',0,100,60],sombraj:['Sombra',0,40,14]};
  filtrar(o,tipo,v){const c=canvas(this.w,this.h),x=c.getContext('2d',{willReadFrequently:true});const css={brillo:`brightness(${v}%)`,contraste:`contrast(${v}%)`,saturar:`saturate(${v}%)`,tono:`hue-rotate(${v}deg)`,borroso:`blur(${v}px)`,gris:`grayscale(${v}%)`,sepia:`sepia(${v}%)`,negativo:`invert(${v}%)`}[tipo];
    if(css){x.filter=css;x.drawImage(o,0,0);return c}
    if(tipo==='brilla'){x.drawImage(o,0,0);x.globalCompositeOperation='screen';x.filter=`blur(${8+v/5}px)`;x.globalAlpha=v/100;x.drawImage(o,0,0);x.filter='none';return c}
    if(tipo==='sombraj'){x.filter=`drop-shadow(${v}px ${v}px ${v/2}px rgba(43,26,69,.55))`;x.drawImage(o,0,0);x.filter='none';return c}
    if(tipo==='pixel'){const s=canvas(Math.ceil(this.w/v),Math.ceil(this.h/v));s.getContext('2d').drawImage(o,0,0,s.width,s.height);x.imageSmoothingEnabled=false;x.drawImage(s,0,0,s.width*v,s.height*v);return c}
    x.drawImage(o,0,0);const D=x.getImageData(0,0,this.w,this.h),d=D.data;
    if(tipo==='calor'){for(let i=0;i<d.length;i+=4){d[i]=clamp(d[i]+v,0,255);d[i+1]=clamp(d[i+1]+v*.25,0,255);d[i+2]=clamp(d[i+2]-v,0,255)}}
    else if(tipo==='poster'){const k=255/(v-1);for(let i=0;i<d.length;i+=4)for(let j=0;j<3;j++)d[i+j]=Math.round(d[i+j]/k)*k}
    else{const b=canvas(this.w,this.h),y=b.getContext('2d',{willReadFrequently:true});y.filter='blur(3px)';y.drawImage(o,0,0);const e=y.getImageData(0,0,this.w,this.h).data;
      if(tipo==='nitidez')for(let i=0;i<d.length;i+=4)for(let j=0;j<3;j++)d[i+j]=clamp(d[i+j]+(d[i+j]-e[i+j])*v/40,0,255);
      else for(let i=0;i<d.length;i+=4){const q=Math.abs(d[i]-e[i])+Math.abs(d[i+1]-e[i+1])+Math.abs(d[i+2]-e[i+2])+Math.abs(d[i+3]-e[i+3]);if(q>150-v*1.2){d[i]=43;d[i+1]=26;d[i+2]=69;d[i+3]=255}}}
    x.putImageData(D,0,0);return c}
  previaFiltro(tipo,v){this.fijar();const c=this.capa;if(!this._f)this._f={c,o:this.copia(c.c,{x:0,y:0,w:this.w,h:this.h})};const r=this.filtrar(this._f.o,tipo,v),x=this._f.c.c.getContext('2d');x.save();x.globalCompositeOperation='copy';x.drawImage(this._f.o,0,0);if(this.sel){x.globalCompositeOperation='destination-out';x.drawImage(this.sel.c,0,0);const k=r.getContext('2d');k.filter='none';k.globalCompositeOperation='destination-in';k.drawImage(this.sel.c,0,0);x.globalCompositeOperation='source-over'}x.drawImage(r,0,0);x.restore();this.cambio()}
  finFiltro(ok){const f=this._f;if(!f)return;this._f=null;const z={x:0,y:0,w:this.w,h:this.h};if(ok){this.pasoZona(f.c,z,f.o,this.copia(f.c.c,z));this.cuenta.filtros++;this.emit('uso')}else{const x=f.c.c.getContext('2d');x.globalCompositeOperation='copy';x.drawImage(f.o,0,0);x.globalCompositeOperation='source-over';this.cambio()}}

  /* --- Plantilla: siempre encima, sola y protegida --- */
  ponPlantilla(img,{modo='colorear',id,n,lleno=false}={}){const c=canvas(this.w,this.h),x=c.getContext('2d'),W=img.naturalWidth||img.width,H=img.naturalHeight||img.height,m=lleno?1:.94,k=Math.min(this.w*m/W,this.h*(lleno?1:.96)/H),ox=(this.w-W*k)/2,oy=(this.h-H*k)/2;x.drawImage(img,ox,oy,W*k,H*k);
    // Las escenas llegan de borde a borde: si el papel es más ancho se alargan sus líneas, para que el bote no se escape del suelo al cielo
    if(lleno&&ox>1){x.drawImage(img,1,0,1,H,0,oy,ox+1,H*k);x.drawImage(img,W-2,0,1,H,this.w-ox-1,oy,ox+1,H*k)}
    this.plantilla={c,op:modo==='repasar'?.28:1,ver:true,modo,id,n};this.cambio();this.emit('capas')}

  /* --- Guardar y abrir --- */
  async serializar(){this.fijar();return{w:this.w,h:this.h,act:this.act,fondo:this.fondo,capas:await Promise.all(this.capas.map(async c=>({n:c.n,ver:c.ver,op:c.op,mez:c.mez,bloq:c.bloq,b:await cBlob(c.c)}))),plantilla:this.plantilla&&{...this.plantilla,c:null,b:await cBlob(this.plantilla.c)}}}
  static async abrir(d){const m=new Motor(d.w,d.h);const im=async b=>{const u=URL.createObjectURL(b);try{return await loadImg(u)}finally{URL.revokeObjectURL(u)}};m.capas=[];let buenas=0;m.fondo=d.fondo;for(const c of d.capas){const n=m.crearCapa(c.n);Object.assign(n,{ver:c.ver,op:c.op,mez:c.mez,bloq:c.bloq});try{n.c.getContext('2d').drawImage(await im(c.b),0,0);buenas++}catch{}m.capas.push(n)}if(!buenas)throw new Error('dañado');m.act=clamp(d.act,0,m.capas.length-1);if(d.plantilla)try{const c=canvas(d.w,d.h);c.getContext('2d').drawImage(await im(d.plantilla.b),0,0);m.plantilla={...d.plantilla,b:null,c}}catch{}m.modificado=false;return m}
}

/* Convierte cualquier imagen en líneas para colorear: el blanco pasa a transparente. */
export function aLineas(img,modo='auto',fuerza=50){
  const W=img.naturalWidth||img.width,H=img.naturalHeight||img.height,k=Math.min(1500/W,1500/H,3),w=Math.round(W*k),h=Math.round(H*k),c=canvas(w,h),x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';x.fillRect(0,0,w,h);x.imageSmoothingQuality='high';x.drawImage(img,0,0,w,h);
  const D=x.getImageData(0,0,w,h),d=D.data;
  // Tal cual: el blanco se vuelve transparente y los colores se quedan, para que se vea lo que se pinta debajo
  if(modo==='tal cual'){for(let i=0;i<d.length;i+=4){const a=255-Math.min(d[i],d[i+1],d[i+2]);if(a)for(let k=0;k<3;k++)d[i+k]=255-(255-d[i+k])*255/a;d[i+3]=a}x.putImageData(D,0,0);return c}
  const n=w*h,g=new Float32Array(n);let medios=0;for(let i=0;i<n;i++){g[i]=.299*d[i*4]+.587*d[i*4+1]+.114*d[i*4+2];if(g[i]>70&&g[i]<215)medios++}
  if(modo==='auto')modo=medios/n<.16?'lineas':'foto';
  let a;
  if(modo==='lineas'){const u=120+fuerza*1.3;a=i=>clamp((u+40-g[i])/80,0,1)}
  else{const b=canvas(w,h),y=b.getContext('2d',{willReadFrequently:true});y.filter=`grayscale(1) blur(${Math.max(2,w/320)}px)`;y.drawImage(c,0,0);const e=y.getImageData(0,0,w,h).data,t=canvas(w,h),z=t.getContext('2d',{willReadFrequently:true});z.filter='grayscale(1) blur(1px)';z.drawImage(c,0,0);const s=z.getImageData(0,0,w,h).data,u=11-fuerza/12;a=i=>clamp((e[i*4]-s[i*4]-u)/7,0,1)}
  for(let i=0;i<n;i++){const v=a(i);d[i*4]=30;d[i*4+1]=18;d[i*4+2]=48;d[i*4+3]=v*255}x.putImageData(D,0,0);c.modo=modo;return c}
