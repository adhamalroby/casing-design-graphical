'use strict';
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('desktop', {
  isDesktop: true,
  claude: (key, body) => ipcRenderer.invoke('claude:request', { key, body }),
  keyGet: () => ipcRenderer.invoke('key:get'),
  keySet: (k) => ipcRenderer.invoke('key:set', k)
});
