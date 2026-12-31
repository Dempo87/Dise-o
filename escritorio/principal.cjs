// Ventana de escritorio: pantalla completa, sin salidas y con el ratón a medida del niño.
const { app, BrowserWindow, ipcMain, protocol, net, screen, powerSaveBlocker, globalShortcut, session } = require('electron');
const path = require('path'), fs = require('fs'), { spawn, execFile } = require('child_process'), { pathToFileURL } = require('url');
const PRUEBA = !!process.env.CAMALAPIZ_PRUEBA; // solo cambia dónde se guardan los datos durante las pruebas
if (PRUEBA) app.setPath('userData', process.env.CAMALAPIZ_PRUEBA);
let dialogo = 0; // mientras se elige un archivo o se imprime, la ventana no reclama el sitio
let win, copia = null, tapas = [], permitido = false, guardian = null;

if (!app.requestSingleInstanceLock()) app.quit();
app.on('second-instance', () => win?.focus());
app.setAppUserModelId('com.dempostudio87.camalapiz');
protocol.registerSchemesAsPrivileged([{ scheme: 'camalapiz', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);
app.commandLine.appendSwitch('disable-pinch');
app.commandLine.appendSwitch('disable-component-update');
app.commandLine.appendSwitch('disable-background-networking');
app.commandLine.appendSwitch('overscroll-history-navigation', '0');

/* En Windows, guardian.exe bloquea la tecla Windows, Alt+Tab, etc. y ajusta el ratón. */
function arrancaGuardian() {
  if (process.platform !== 'win32') return;
  const exe = app.isPackaged ? path.join(process.resourcesPath, 'guardian.exe') : path.join(__dirname, 'guardian.exe');
  if (!fs.existsSync(exe)) return;
  guardian = spawn(exe, [], { stdio: ['pipe', 'ignore', 'ignore'], windowsHide: true });
  guardian.stdin.on('error', () => {});
  guardian.on('error', () => { guardian = null; });
  guardian.on('exit', () => { guardian = null; if (!permitido) setTimeout(arrancaGuardian, 800); });
  orden('bloquear 1'); if (raton) aplicaRaton(raton);
}
const orden = t => { try { guardian?.stdin.write(t + '\n'); } catch {} };
let raton = null;
function aplicaRaton(o) {
  raton = { zurdo: !!o.zurdo, velocidad: Math.min(20, Math.max(1, Math.round(+o.velocidad) || 10)) };
  if (process.platform === 'win32') { orden('zurdo ' + (raton.zurdo ? 1 : 0)); orden('velocidad ' + raton.velocidad); return !!guardian; }
  else if (process.platform === 'linux') linuxRaton((raton.velocidad - 10) / 10);
}
function linuxRaton(v) {
  execFile('xinput', ['list', '--id-only'], (e, out) => { if (e) return;
    for (const id of out.split('\n').map(s => s.replace(/\D/g, '')).filter(Boolean)) execFile('xinput', ['--set-prop', id, 'libinput Accel Speed', String(Math.max(-1, Math.min(1, v)))], () => {}); });
}

function crearVentana() {
  win = new BrowserWindow({ show: false, kiosk: true, fullscreen: true, frame: false, alwaysOnTop: true, minimizable: false, maximizable: false, closable: true, autoHideMenuBar: true, backgroundColor: '#e9e3f7', title: 'Camalápiz', icon: path.join(__dirname, 'icono.png'),
    webPreferences: { preload: path.join(__dirname, 'puente.cjs'), contextIsolation: true, sandbox: true, nodeIntegration: false, devTools: !app.isPackaged, spellcheck: false } });
  win.setMenu(null); win.setAlwaysOnTop(true, 'screen-saver'); win.setVisibleOnAllWorkspaces?.(true, { visibleOnFullScreen: true });
  win.on('close', e => { if (!permitido) e.preventDefault(); });
  win.on('focus', () => { dialogo = 0; });
  win.on('blur', () => { if (!permitido) setTimeout(() => { if (!permitido && Date.now() > dialogo && !win.isDestroyed()) { win.show(); win.focus(); win.moveTop(); } }, 60); });
  win.on('minimize', () => { if (!permitido) win.restore(); });
  win.on('leave-full-screen', () => { if (!permitido) { win.setKiosk(true); win.setFullScreen(true); } });
  const wc = win.webContents;
  wc.on('before-input-event', (e, i) => {
    const k = i.key.toLowerCase(), c = i.control || i.meta;
    if ((i.alt && ['f4', 'tab', 'escape', ' ', 'arrowleft', 'arrowright', 'home'].includes(k)) || k === 'f11' || k === 'f5' || k === 'f12' || i.key === 'Meta' || (c && ['w', 'r', 'q', 't', 'p', 'j', 'u', 'tab', 'f4', 'escape'].includes(k)) || (c && i.shift && ['i', 'j', 'c'].includes(k))) e.preventDefault();
  });
  wc.setWindowOpenHandler(() => ({ action: 'deny' }));
  wc.on('will-navigate', (e, u) => { if (!u.startsWith('camalapiz://app/')) e.preventDefault(); });
  wc.on('render-process-gone', () => { if (!permitido) setTimeout(() => { if (!permitido && !win.isDestroyed()) wc.reload(); }, 600); });
  wc.on('unresponsive', () => { if (!permitido) wc.forcefullyCrashRenderer(); });
  win.once('ready-to-show', () => { win.show(); win.focus(); });
  win.loadURL('camalapiz://app/index.html');
}
/* Tapa las demás pantallas para que tampoco se pueda usar el segundo monitor. */
function taparPantallas() {
  tapas.forEach(t => !t.isDestroyed() && t.destroy()); tapas = [];
  const p = screen.getPrimaryDisplay().id;
  for (const d of screen.getAllDisplays()) if (d.id !== p) { const t = new BrowserWindow({ ...d.bounds, frame: false, focusable: false, skipTaskbar: true, alwaysOnTop: true, backgroundColor: '#2b1a45', closable: false }); t.setAlwaysOnTop(true, 'screen-saver'); tapas.push(t); }
}
function salir() { permitido = true; globalShortcut.unregisterAll(); if (process.platform === 'linux' && raton) linuxRaton(0); orden('salir'); setTimeout(() => { tapas.forEach(t => t.destroy()); app.exit(0); }, 250); }

const esNuestra = e => e.senderFrame?.url.startsWith('camalapiz://app/');
const maneja = (n, f) => ipcMain.handle(n, (e, ...a) => { if (!esNuestra(e)) throw new Error('origen'); return f(...a); });
maneja('salir', salir);
maneja('raton', o => aplicaRaton(o || {}));
maneja('arranque', v => { if (process.platform === 'linux') return null; if (typeof v === 'boolean') app.setLoginItemSettings({ openAtLogin: v }); return app.getLoginItemSettings().openAtLogin; });
maneja('guardar', async (nombre, url) => {
  const m = /^data:image\/png;base64,(.+)$/.exec(url); if (!m) throw new Error('formato');
  const dir = path.join(app.getPath('pictures'), 'Camalapiz'); fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, path.basename(nombre).replace(/[^\w.-]/g, '_')), Buffer.from(m[1], 'base64')); return 'Imágenes/Camalapiz';
});
maneja('dialogo', () => { dialogo = Date.now() + 180000; });
// Copia de seguridad por trozos. Se escribe con otro nombre y solo al final ocupa su sitio: nunca queda una copia a medias.
maneja('copia', async (op, t) => {
  if (op === 'abrir') { const dir = path.join(app.getPath('documents'), 'Camalapiz'); fs.mkdirSync(dir, { recursive: true }); if (copia) fs.closeSync(copia.fd); const f = path.join(dir, path.basename(String(t)).replace(/[^\w.-]/g, '_')); copia = { f, fd: fs.openSync(f + '.parte', 'w') }; return; }
  if (!copia) throw new Error('copia');
  if (op === 'trozo') { fs.writeSync(copia.fd, String(t)); return; }
  fs.closeSync(copia.fd); fs.renameSync(copia.f + '.parte', copia.f); copia = null; return 'Documentos/Camalapiz';
});
maneja('bajarImagen', async u => {
  const d = new URL(u); if (!/^https?:$/.test(d.protocol)) throw new Error('dirección');
  const r = await net.fetch(u, { redirect: 'follow', signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error('red');
  const t = (r.headers.get('content-type') || '').split(';')[0]; if (!t.startsWith('image/')) throw new Error('no es imagen');
  const b = Buffer.from(await r.arrayBuffer()); if (b.length > 30e6) throw new Error('grande'); return `data:${t};base64,${b.toString('base64')}`;
});

app.whenReady().then(() => {
  const raiz = path.join(__dirname, 'app');
  protocol.handle('camalapiz', q => { const f = path.normalize(path.join(raiz, decodeURIComponent(new URL(q.url).pathname))); if (!f.startsWith(raiz + path.sep)) return new Response('', { status: 403 }); return net.fetch(pathToFileURL(f).toString()); });
  // Ni diccionarios ni nada que el navegador interno quiera bajar por su cuenta
  session.defaultSession.setSpellCheckerLanguages([]);
  session.defaultSession.setSpellCheckerEnabled(false);
  session.defaultSession.setPermissionRequestHandler((w, p, ok) => ok(['fullscreen', 'clipboard-read', 'clipboard-sanitized-write'].includes(p)));
  crearVentana(); taparPantallas(); arrancaGuardian(); powerSaveBlocker.start('prevent-display-sleep');
  for (const k of ['Alt+F4', 'Alt+Tab', 'Alt+Escape', 'Control+Escape', 'Super+D', 'Super+E', 'Super+Tab', 'F11', 'Command+Q', 'Command+Tab', 'Control+Alt+T']) try { globalShortcut.register(k, () => {}); } catch {}
  screen.on('display-added', taparPantallas); screen.on('display-removed', taparPantallas);
});
app.on('before-quit', e => { if (!permitido) e.preventDefault(); });
app.on('window-all-closed', () => { if (permitido) app.quit(); else crearVentana(); });
