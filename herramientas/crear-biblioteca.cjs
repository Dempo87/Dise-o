// Genera app/assets/biblioteca.json, pegatinas.json, iconos.json y copia las fuentes.
// Uso: npm i openmoji emojibase-data @phosphor-icons/core @fontsource/... ; node crear-biblioteca.cjs <carpeta node_modules>
const fs=require('fs'),path=require('path');const NM=path.resolve(process.argv[2]);const OUT=path.join(__dirname,'../app/assets');
const data=require(NM+'/openmoji/data/openmoji.json'),es=require(NM+'/emojibase-data/es/data.json');
const L={};es.forEach(e=>L[e.hexcode]=e.label);
const nom=h=>L[h]||L[h.replace(/-FE0F/g,'')];
const CATS={
 animales:['Animales','1F436 1F415 1F429 1F43A 1F98A 1F99D 1F431 1F408 1F981 1F42F 1F405 1F406 1F434 1F40E 1F993 1F98C 1F42E 1F404 1F437 1F416 1F40F 1F411 1F410 1F42A 1F999 1F992 1F418 1F9A3 1F98F 1F99B 1F42D 1F401 1F439 1F430 1F407 1F43F 1F9AB 1F994 1F987 1F43B 1F43B-200D-2744-FE0F 1F428 1F43C 1F9A5 1F9A6 1F9A8 1F998 1F9A1 1F435 1F412 1F98D 1F9A7 1FACE 1FACF 1F9AC 1F414 1F413 1F423 1F424 1F425 1F426 1F427 1F54A 1F985 1F986 1F9A2 1F989 1F9A4 1F9A9 1F99A 1F99C 1FABF 1F438 1F422 1F98E 1F40D 1F40A'],
 mar:['Mar','1F433 1F40B 1F42C 1FACD 1F9AD 1F41F 1F420 1F421 1F988 1F419 1F41A 1FAB8 1FABC 1F980 1F99E 1F990 1F991 2693 1F6DF 26F5 1F6F6 1F6A4 1F6F3 1F3D6 1F3DD 1F30A'],
 dinos:['Dinos y dragones','1F995 1F996 1F409 1F432 1F426-200D-1F525 1F30B'],
 bichos:['Bichitos','1F40C 1F98B 1F41B 1F41C 1F41D 1FAB2 1F41E 1F997 1F577 1F578 1F982 1FAB1'],
 fantasia:['Fantasía','1F984 1F9DA 1F9DC-200D-2640-FE0F 1F9DD 1F9DE 1F9D9 1F9B8 1F9B8-200D-2640-FE0F 1F47B 1F47D 1F47E 1F916 1F921 1F3F0 1F3EF 1F451 1FA84 1F52E 1F9CC 1F9DB 1FAC8 1F9D9-200D-2640-FE0F 1F48E 1F5DD 1FA8E'],
 espacio:['Espacio','1F680 1F6F8 1FA90 1F6F0 1F31E 1F31B 1F31D 1F319 1F31F 1F320 2604 1F30D 1F30E 1F52D 1F9D1-200D-1F680 1F30C'],
 vehiculos:['Vehículos','1F697 1F699 1F6FB 1F3CE 1F695 1F693 1F691 1F692 1F68C 1F690 1F69A 1F69B 1F69C 1F3CD 1F6F5 1F6B2 1F6F4 1F6F9 1F6FC 1F682 1F683 1F684 1F685 1F68A 1F69D 2708 1F6E9 1F681 1FA82 1F6A0 1F6A2 1F6E5 1F6A6'],
 lugares:['Lugares','1F3E0 1F3E1 1F3D8 1F6D6 1F3EB 1F3E5 1F3EA 1F3DB 1F3DF 1F5FC 1F5FD 26F2 26FA 1F3D5 1F3D4 26F0 1F304 1F307 1F309 1F3D9 1F3A0 1F6DD 1F3A1 1F3A2 1F3AA 1F3DC 1F3DE'],
 comida:['Comida','1F347 1F348 1F349 1F34A 1F34B 1F34C 1F34D 1F96D 1F34E 1F350 1F351 1F352 1F353 1FAD0 1F95D 1F345 1F965 1F951 1F346 1F955 1F33D 1FAD1 1F952 1F966 1F9C5 1F344 1F35E 1F950 1F968 1F95E 1F9C7 1F9C0 1F354 1F35F 1F355 1F32D 1F96A 1F32E 1F373 1F958 1F37F 1F35D 1F363'],
 dulces:['Dulces','1F366 1F367 1F368 1F369 1F36A 1F382 1F370 1F9C1 1F967 1F36B 1F36C 1F36D 1F36E 1F36F 1F9CB 1F964 1F9C3'],
 plantas:['Plantas y cielo','1F490 1F338 1FAB7 1F339 1F33A 1F33B 1F33C 1F337 1FABB 1F331 1FAB4 1F332 1F333 1F334 1F335 1F340 1F341 1F342 1FABA 2600 26C5 1F327 1F328 1F329 1F308 2614 2744 2603 26C4 1F32C 1F32A'],
 deportes:['Deportes','26BD 1F3C0 1F3D0 1F3C8 1F3BE 1F3B3 1F3D3 1F3F8 1F94A 1F945 26F8 1F93F 1F3BD 1F3BF 1F6F7 1F3C6 1F3C5 1F947 1F3C4 1F6B4 1F938 1F3C2 1F939 1F9D1-200D-1FA70 1F483 1F57A'],
 juguetes:['Juguetes','1F9F8 1FA80 1FA81 1F3AE 1F579 1F3B2 1F9E9 1FA85 1FA86 1F3AF 1FAE7 1F388 1F9EE'],
 musica:['Música y arte','1F3B7 1F3BA 1FA97 1F3B8 1F3B9 1F3BB 1FA95 1F941 1FA98 1FA87 1FA89 1F3A4 1F3A7 1F4FB 1F3BC 1F3B5 1F3A8 1F58C 270F 1F58D 1F3AD 1F5BC 1F3A5 1F3AC 1F4F7'],
 fiestas:['Fiestas','1F383 1F384 1F385 1F936 1F381 1F380 1F389 1F38A 1F386 1F38F 1F390 1F514 1F56F 1F987 1F577'],
 ropa:['Ropa','1F453 1F576 1F455 1F456 1F9E3 1F9E4 1F9E5 1F9E6 1F457 1F458 1FA73 1FAAD 1F45C 1F392 1F45F 1F97E 1F460 1FA70 1F462 1F452 1F3A9 1F393 1F9E2 1F48D'],
 objetos:['Mis cosas','1F4DA 1F4D6 270F 2702 1F4D0 1F4BB 1F4FA 1F4A1 1F526 1F56F 23F0 1F570 1F511 1F9F2 1F528 1F527 1FA9C 1FA9B 1F52C 1F9EA 1FA9F 1F6AA 1F6CF 1F6CB 1F6C1 1F9F9 1FAA3 1FAA5 1F4E6 1F4EE 2602 1F9ED 1F5FA 1F6E1 1FAD6 2615'],
};
const min=s=>s.replace(/<\?xml.*?\?>/g,'').replace(/<!--.*?-->/gs,'').replace(/\s+id="[^"]*"/g,'').replace(/\s*\n\s*/g,'').replace(/>\s+</g,'><').replace(/(\d+\.\d{2})\d+/g,'$1').replace(/ stroke-miterlimit="10"/g,'').replace(/#000000/g,'#000');
const seen=new Set(),items=[];
for(const c in CATS)for(const h of CATS[c][1].split(' ')){const f=`${NM}/openmoji/black/svg/${h}.svg`;if(!fs.existsSync(f)){console.log('falta',h);continue}
 const k=c+h;if(seen.has(k))continue;seen.add(k);const n=nom(h)||(data.find(e=>e.hexcode===h)||{}).annotation||h;
 let s=min(fs.readFileSync(f,'utf8')).replace(/stroke-width="2"/g,'stroke-width="1.25"');items.push({id:c+'-'+h,cat:c,n:n.replace(/^cara de /,'').replace(/^persona haciendo /,''),svg:s})}
fs.writeFileSync(OUT+'/biblioteca.json',JSON.stringify({cats:Object.fromEntries(Object.entries(CATS).map(([k,v])=>[k,v[0]])),items}));
const PEG='1F98A 1F431 1F436 1F981 1F43C 1F438 1F427 1F989 1F984 1F42C 1F419 1F420 1F988 1F980 1F98B 1F41D 1F41E 1F40C 1F995 1F996 1F409 1F422 1F98E 1F992 1F418 1F994 1F430 1F412 1F680 1F6F8 1FA90 1F31F 1F31E 1F31B 1F308 2601 26A1 2744 1F525 1F30A 1F33B 1F337 1F339 1F338 1F340 1F344 1F333 1F332 1F334 1F335 1F34E 1F353 1F349 1F34C 1F352 1F355 1F354 1F369 1F366 1F382 1F9C1 1F36D 1F451 1F48E 1FA84 1F3F0 1F47B 1F916 1F47D 1F383 1F384 1F381 1F388 1F389 1F380 1F3B8 1F941 26BD 1F3C0 1F3C6 1F697 1F692 1F682 26F5 2708 1F681 1F3E0 1F3AA 1F9F8 1F453 1F3A9 1F576 2B50 1F496 1F44D 1F600 1F602 1F60D 1F60E 1F973 1F634 1F98D 1F9A9 1F99C 1F33A'.split(' ');
fs.writeFileSync(OUT+'/pegatinas.json',JSON.stringify(PEG.filter(h=>fs.existsSync(`${NM}/openmoji/color/svg/${h}.svg`)).map(h=>({id:h,n:nom(h)||h,svg:min(fs.readFileSync(`${NM}/openmoji/color/svg/${h}.svg`,'utf8'))}))));
const ICO='pencil-simple pen pen-nib paint-brush paint-brush-broad paint-brush-household paint-bucket eraser drop drop-half spray-bottle highlighter highlighter-circle sparkle star heart rainbow eyedropper hand hand-pointing magnifying-glass-plus magnifying-glass-minus selection selection-plus lasso magic-wand text-t sticker shapes line-segment square rectangle circle triangle pentagon hexagon cloud chat-circle arrow-right arrow-left arrow-up arrow-down gradient flip-horizontal flip-vertical grid-four stack stack-plus plus minus trash eye eye-slash lock lock-open lock-key copy scissors clipboard floppy-disk download-simple upload-simple printer house house-line gear x check arrow-counter-clockwise arrow-clockwise arrow-u-up-left arrow-u-up-right images image folder-open palette sliders-horizontal hand-swipe-right wind stamp sun moon caret-left caret-right caret-up caret-down play speaker-high speaker-slash keyboard map-trifold compass trophy medal book-open question lightbulb user users timer power mouse mouse-left-click mouse-right-click resize corners-out globe link frame-corners grains feather circles-three scribble scribble-loop wave-sine flower flower-lotus asterisk butterfly clock hourglass dots-three-outline arrows-out-cardinal arrows-clockwise sticker file-plus crown-simple lightning graduation-cap target perspective bezier-curve fire cube star-four magnet hand-heart wall leaf plant sign-out diamond paint-roller'.split(' ');
const ic={};for(const n of ICO){for(const st of ['fill']){const s2=/^(x|plus|minus|check|caret-.*|arrow-.*|arrows-.*)$/.test(n)?'bold':st,f=`${NM}/@phosphor-icons/core/assets/${s2}/${n}-${s2}.svg`;if(fs.existsSync(f))ic[n]=fs.readFileSync(f,'utf8').replace(/^.*?<svg[^>]*>|<\/svg>\s*$/gs,'');else console.log('icono?',n)}}
fs.writeFileSync(OUT+'/iconos.json',JSON.stringify(ic));
const F=[['baloo-2',500],['baloo-2',700],['baloo-2',800],['fredoka',500],['bangers',400],['pacifico',400],['playfair-display',700],['space-mono',700]];
for(const[f,w]of F)fs.copyFileSync(`${NM}/@fontsource/${f}/files/${f}-latin-${w}-normal.woff2`,`${OUT}/fonts/${f}-${w}.woff2`);
console.log(items.length,'dibujos',PEG.length,'pegatinas',Object.keys(ic).length,'iconos');
