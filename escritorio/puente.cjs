// Único paso permitido entre la aplicación y el ordenador.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('escritorio', { so: process.platform, salir: () => ipcRenderer.invoke('salir'), raton: o => ipcRenderer.invoke('raton', o), arranque: v => ipcRenderer.invoke('arranque', v), guardar: (n, d) => ipcRenderer.invoke('guardar', n, d), dialogo: () => ipcRenderer.invoke('dialogo'), copia: (o, t) => ipcRenderer.invoke('copia', o, t), bajarImagen: u => ipcRenderer.invoke('bajarImagen', u) });
