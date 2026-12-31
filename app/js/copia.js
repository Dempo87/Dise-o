// Copia de seguridad: un archivo con los artistas, su progreso y sus dibujos. Una línea por cosa: si una se daña, las demás se salvan.
import {store,dbGet,dbAll,dbPut,dbClaves,blobData,sys} from './util.js';
const TIPO='camalapiz-copia';
const aTexto=async b=>b instanceof Blob?{__b:await blobData(b)}:b;
const aBlob=async v=>v?.__b?(await fetch(v.__b)).blob():v;
export async function guardarCopia(avisa=()=>{}){
  const A=await sys.archivo('Camalapiz-copia-'+new Date().toLocaleDateString('sv')+'.camalapiz'),pon=o=>A.trozo(JSON.stringify(o)+'\n');
  const fuera=new Set((await dbAll('indice')).filter(f=>f.borrado).map(f=>f.id)),ids=(await dbClaves('arte')).filter(i=>!fuera.has(i));
  await pon({tipo:TIPO,v:1,fecha:Date.now()});for(const p of store.get('perfiles',[]))await pon({perfil:p});
  for(const q of await dbAll('plantillas'))await pon({plantilla:{...q,blob:await aTexto(q.blob)}});
  let n=0;for(const id of ids){const a=await dbGet('arte',id);if(!a?.d)continue;const d={...a.d,capas:await Promise.all((a.d.capas||[]).map(async c=>({...c,b:await aTexto(c.b)})))};if(d.plantilla)d.plantilla={...d.plantilla,b:await aTexto(d.plantilla.b)};await pon({arte:{...a,d}});avisa(++n,ids.length)}
  await pon({fin:true,n});return{donde:await A.fin(),n}}
async function*lineas(f){const r=f.stream().pipeThrough(new TextDecoderStream()).getReader();let t=[];for(;;){const{done,value}=await r.read();if(done)break;let i,v=value;while((i=v.indexOf('\n'))>=0){t.push(v.slice(0,i));yield t.join('');t=[];v=v.slice(i+1)}t.push(v)}if(t.length)yield t.join('')}
// Recuperar suma: nunca borra lo que ya hay. Si un artista está en los dos sitios, se queda el que tenga más avanzado cada cosa.
const mejor=(a={},b={})=>{const o={...a};for(const k in b)o[k]=Math.max(o[k]||0,b[k]);return o};
export function unePerfil(a,b){const o={...b,...a};if(a.curso||b.curso)o.curso={...b.curso,...a.curso,est:mejor(a.curso?.est,b.curso?.est)};
  if(a.tec||b.tec){const x=a.tec||{},y=b.tec||{},c=[x.carrera,y.carrera].filter(Boolean);o.tec={...y,...x,est:mejor(x.est,y.est),ppm:Math.max(x.ppm||0,y.ppm||0),lluvia:Math.max(x.lluvia||0,y.lluvia||0),carrera:c.length?Math.min(...c):0}}o.favs=[...new Set([...a.favs||[],...b.favs||[]])];return o}
export async function recuperarCopia(f,avisa=()=>{}){
  let ok=false,malas=0,artistas=0,dibujos=0;const hay=new Set(await dbClaves('arte'));
  for await(const l of lineas(f)){if(!l.trim())continue;let o;try{o=JSON.parse(l)}catch{if(!ok)throw new Error('formato');malas++;continue}
    if(!ok){if(o.tipo!==TIPO)throw new Error('formato');ok=true;continue}
    try{if(o.perfil?.id&&o.perfil.nombre){const L=store.get('perfiles',[]),i=L.findIndex(p=>p.id===o.perfil.id);if(i<0)L.push(o.perfil);else L[i]=unePerfil(L[i],o.perfil);if(!store.set('perfiles',L))throw new Error('sitio');artistas++}
      else if(o.plantilla)await dbPut('plantillas',{...o.plantilla,blob:await aBlob(o.plantilla.blob)});
      else if(o.arte&&!hay.has(o.arte.id)){const a=o.arte;if(!/^data:image\//.test(a.mini||''))a.mini='';a.d.capas=await Promise.all(a.d.capas.map(async c=>({...c,b:await aBlob(c.b)})));if(a.d.plantilla)a.d.plantilla.b=await aBlob(a.d.plantilla.b);await dbPut('arte',a);dibujos++;avisa(dibujos)}
    }catch(e){if(e.name==='QuotaExceededError'||e.message==='sitio')throw new Error('sitio');malas++}}
  if(!ok)throw new Error('formato');return{artistas,dibujos,malas}}
