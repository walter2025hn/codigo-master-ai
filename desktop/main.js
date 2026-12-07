const { app, BrowserWindow, ipcMain, desktopCapturer, session, shell } = require('electron');
const path = require('node:path');

let controlWindow;
let liveWindow;

function createControlWindow() {
  controlWindow = new BrowserWindow({
    width: 980, height: 720, minWidth: 760, minHeight: 560,
    title: 'Código Master AI — Grabador',
    backgroundColor: '#080e1c',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });
  controlWindow.loadFile(path.join(__dirname, 'desktop.html'));
}

app.whenReady().then(() => {
  // Captura de pantalla/ventana y audio del sistema en Windows compatible.
  session.defaultSession.setDisplayMediaRequestHandler(async (_request, callback) => {
    try {
      const sources = await desktopCapturer.getSources({ types: ['window', 'screen'], fetchWindowIcons: false });
      const preferred = liveWindow && sources.find(s => s.name.includes('YouTube'));
      const source = preferred || sources.find(s => s.name.toLowerCase().includes('youtube')) || sources[0];
      if (!source) return callback({});
      callback({ video: source, audio: process.platform === 'win32' ? 'loopback' : undefined });
    } catch {
      callback({});
    }
  }, { useSystemPicker: false });

  createControlWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createControlWindow(); });
});

ipcMain.handle('open-live', async (_event, rawUrl) => {
  let parsed;
  try { parsed = new URL(rawUrl); } catch { throw new Error('Escribe un enlace válido de YouTube.'); }
  const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
  if (!['youtube.com', 'm.youtube.com', 'youtu.be'].includes(host)) throw new Error('Solo se aceptan enlaces de YouTube.');
  if (liveWindow && !liveWindow.isDestroyed()) liveWindow.close();
  liveWindow = new BrowserWindow({
    width: 1100, height: 700, title: 'YouTube LIVE — Código Master AI',
    backgroundColor: '#000000',
    webPreferences: { contextIsolation: true, nodeIntegration: false }
  });
  liveWindow.loadURL(parsed.toString());
  liveWindow.on('closed', () => { liveWindow = null; });
  return true;
});

ipcMain.handle('list-capture-sources', async () => {
  const sources = await desktopCapturer.getSources({ types: ['window', 'screen'] });
  return sources.map(s => ({ id: s.id, name: s.name }));
});

ipcMain.handle('open-output-folder', async () => {
  const folder = path.join(app.getPath('videos'), 'CodigoMasterAI');
  const fs = require('node:fs');
  fs.mkdirSync(folder, { recursive: true });
  await shell.openPath(folder);
  return folder;
});

ipcMain.handle('get-output-folder', () => {
  const fs = require('node:fs');
  const folder = path.join(app.getPath('videos'), 'CodigoMasterAI');
  fs.mkdirSync(folder, { recursive: true });
  return folder;
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
