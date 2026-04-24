const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

const getDataPath = () => path.join(app.getPath('userData'), 'financy-data.json');

function readStore() {
  try {
    if (fs.existsSync(getDataPath())) {
      return JSON.parse(fs.readFileSync(getDataPath(), 'utf8'));
    }
  } catch(e) {}
  return {};
}

function writeStore(data) {
  try { fs.writeFileSync(getDataPath(), JSON.stringify(data), 'utf8'); } catch(e) {}
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1200, height: 800, minWidth: 900, minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    titleBarStyle: 'hidden',
    titleBarOverlay: { color: '#0f0f0f', symbolColor: '#ffffff', height: 36 },
    backgroundColor: '#0f0f0f',
    show: false,
    icon: path.join(__dirname, '..', 'assets', 'icon.png'),
  });
  win.loadFile(path.join(__dirname, 'index.html'));
  win.once('ready-to-show', () => win.show());
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });

ipcMain.handle('store-get', (_, key) => { const s = readStore(); return s[key] ?? null; });
ipcMain.handle('store-set', (_, key, value) => { const s = readStore(); s[key] = value; writeStore(s); return true; });
ipcMain.handle('store-delete', (_, key) => { const s = readStore(); delete s[key]; writeStore(s); return true; });
