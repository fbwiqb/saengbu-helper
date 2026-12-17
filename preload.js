const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('updater', {
  onAvailable: (cb) => ipcRenderer.on('upd:available', (_e, d) => cb(d)),
  onProgress: (cb) => ipcRenderer.on('upd:progress', (_e, d) => cb(d)),
  onDownloaded: (cb) => ipcRenderer.on('upd:downloaded', (_e, d) => cb(d)),
  onNone: (cb) => ipcRenderer.on('upd:none', (_e, d) => cb(d)),
  onError: (cb) => ipcRenderer.on('upd:error', (_e, d) => cb(d)),
  onFailed: (cb) => ipcRenderer.on('upd:failed', (_e, d) => cb(d)),
  info: () => ipcRenderer.invoke('app:info'),
  openPrivacy: () => ipcRenderer.send('app:openPrivacy'),
  openLogs: () => ipcRenderer.send('app:openLogs'),
  restart: () => ipcRenderer.send('upd:restart'),
  check: () => ipcRenderer.send('upd:check'),
});
