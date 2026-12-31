// Base común: sirve la aplicación, abre el navegador y crea un perfil.
const http=require('http'),fs=require('fs'),path=require('path');const{chromium}=require('playwright');
const TIPOS={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2','.png':'image/png'};
exports.TIPOS=TIPOS;
exports.iniciar=async({vista={width:1366,height:768},edad=8,mano='Derecha',perfil=true,tactil=false,guia=false,extra={}}={})=>{
  const R=path.join(__dirname,'../app');const srv=http.createServer((q,r)=>{const f=path.join(R,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));if(!f.startsWith(R)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':TIPOS[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});await new Promise(k=>srv.listen(0,k));
  const b=await chromium.launch(),c=await b.newContext({viewport:vista,hasTouch:tactil,acceptDownloads:true,...extra}),p=(await c.addInitScript(()=>{Element.prototype.requestFullscreen=async()=>{}}),await c.newPage()),errores=[];p.on('pageerror',e=>errores.push(e.message+(process.env.PILA?'\n'+e.stack:'')));p.on('console',m=>m.type()==='error'&&errores.push(m.text()));p.setDefaultTimeout(8000);
  const url=`http://localhost:${srv.address().port}/`;let ok=0,mal=0;
  const T={p,c,b,url,errores,async t(n,f){try{const r=await f();if(r===false)throw new Error('resultado falso');ok++;console.log('  ✓',n)}catch(e){mal++;console.log('  ✗',n,'→',e.message.split('\n')[0]);await p.screenshot({path:path.join(__dirname,'capturas',n.replace(/\W+/g,'_').slice(0,50)+'.png')}).catch(()=>{})}},
    async pin(x='2468'){for(const d of x)await p.click(`.velo:last-of-type .pin-t button[aria-label="${d}"]`);await p.waitForTimeout(260)},
    async arrastra(a,b,n=12,op={}){await p.mouse.move(...a);await p.mouse.down(op);for(let i=1;i<=n;i++)await p.mouse.move(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n);await p.mouse.up(op)},
    async fin(){if(errores.length){mal++;console.log('  ✗ errores en consola:',[...new Set(errores)].slice(0,6))}console.log(`${ok} bien, ${mal} mal`);await b.close();srv.close();process.exit(mal?1:0)}};
  fs.mkdirSync(path.join(__dirname,'capturas'),{recursive:true});await p.goto(url);
  if(perfil){await p.click('text=Crear PIN');await T.pin();await T.pin();T.codigo=await p.textContent('.codigo');await p.click('text=Ya lo he apuntado');await p.fill('.registro input','Vega');await p.click(`.chips button:text-is("${edad}")`);await p.click(`.chips button:has-text("${mano}")`);await p.click('text=¡Empezar!');await p.waitForSelector('.casa');if(!guia)await p.evaluate(async()=>{const u=await import('/js/util.js'),g=await import('/js/guia.js');g.cierraGuia();u.app.perfil.guias={casa:1,pintar:1,colorear:1};u.savePerfil()})}
  return T};
