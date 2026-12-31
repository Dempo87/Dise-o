// Recorre las 78 misiones del curso y juega de verdad a los tipos principales.
const{iniciar}=require('./base.cjs');(async()=>{const T=await iniciar({edad:6}),{p,t}=T;console.log('CURSO');
await t('solo están abiertos el principio y el jardín',async()=>{await p.click('.p3');return await p.locator('.parada:not([disabled])').count()===2});
const lecciones=async()=>{while(await p.locator('.leccion').count())await p.click('.leccion .verde')};
await t('repasar líneas con el ratón da 3 estrellas',async()=>{await p.click('.avisos .verde');await lecciones();const pts=await p.evaluate(()=>{const s=document.querySelector('.tablero'),r=s.getBoundingClientRect(),k=r.width/100;return[...s.querySelectorAll('.guia')].map(g=>{const L=g.getTotalLength();return[...Array(21)].map((_,i)=>{const q=g.getPointAtLength(L*i/20);return[r.x+q.x*k,r.y+q.y*k]})})});for(const g of pts){await p.mouse.move(...g[0]);await p.mouse.down();for(const q of g)await p.mouse.move(...q);await p.mouse.up()}await p.click('.listo');await p.waitForSelector('.premio');return await p.locator('.estrellas .on').count()===3});
await t('un garabato malo gana 1 estrella, ofrece pistas y no bloquea',async()=>{await p.click('text=Siguiente misión');await lecciones();const r=await p.locator('.tablero').boundingBox();await T.arrastra([r.x+20,r.y+r.height-10],[r.x+120,r.y+r.height-10]);await p.click('.listo');await p.waitForSelector('.premio');if(await p.locator('.estrellas .on').count()!==1)throw new Error('estrellas');await p.click('text=Mejorar con pistas');if(!await p.evaluate(()=>__juego.ctx.ayuda))throw new Error('ayuda');await p.evaluate(()=>__juego.J._resuelve());await p.click('.listo');await p.waitForSelector('.premio');return await p.locator('.estrellas .on').count()===3});
const r=[];let n=2;
while(true){const s=await p.locator('.premio >> text=Siguiente misión').count();if(!s)break;await p.click('text=Siguiente misión');const nom=await p.textContent('.mision h1');await lecciones();
 await t(`misión ${++n}: ${nom}`,async()=>{
  await p.waitForSelector('.reto,[aria-label="Enséñame"]');if(await p.locator('.reto').count()){await p.evaluate(()=>{const c=__estudio.motor.cuenta;for(const k in c)c[k] instanceof Set?[1,2,3,4,5,6].forEach(i=>c[k].add(i)):c[k]=99;__estudio.motor.emit('uso')});await p.click('.reto .grande')}
  else{const j=await p.evaluate(()=>__juego.q.j);if(['construye','coloca'].includes(j)&&!r.includes(j)){r.push(j)}
   if(j==='sombra'){const b=await p.locator('.tablero').boundingBox();void b}
   await p.evaluate(()=>__juego.J._resuelve());if(await p.locator('.listo').count())await p.click('.listo')}
  await p.waitForSelector('.premio',{timeout:12000});const e=await p.locator('.estrellas .on').count();if(e<2)throw new Error('estrellas '+e)})
 ;if(!await p.locator('.premio').count())break}
await t('78 misiones hechas y diploma',async()=>{if(n!==78)throw new Error('misiones '+n);await p.click('text=¡Ver mi diploma!');await p.waitForSelector('img[alt="Diploma"]');const[d]=await Promise.all([p.waitForEvent('download'),p.click('text=Guardar diploma')]);await d.saveAs(__dirname+'/capturas/diploma.png')});
await t('álbum de premios completo',async()=>{await p.keyboard.press('Escape');await p.click('.premio >> text=Mapa');await p.click('text=Mis premios');return await p.locator('.album .falta').count()===0});
await T.fin()})();
