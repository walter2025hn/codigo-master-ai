const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('cmDesktop', {
  openLive: (url) => ipcRenderer.invoke('open-live', url),
  listCaptureSources: () => ipcRenderer.invoke('list-capture-sources'),
  getOutputFolder: () => ipcRenderer.invoke('get-output-folder'),
  openOutputFolder: () => ipcRenderer.invoke('open-output-folder')
});
