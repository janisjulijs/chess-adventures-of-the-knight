// PC test version: the game in its own window, under a strip that says it is a test
const { app, BrowserWindow, Menu, shell, screen } = require('electron');
const path = require('path');
const TITLE = 'TEST VERSION ONLY - Chess: Adventures of the Knight';
if (!app.requestSingleInstanceLock()) app.quit();
let win;
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;
  win = new BrowserWindow({
    width: Math.min(1280, width), height: Math.min(900, height), minWidth: 420, minHeight: 640,
    title: TITLE, backgroundColor: '#120d1c', icon: path.join(__dirname, 'app', 'icon-512.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  win.on('page-title-updated', e => e.preventDefault());
  const out = url => { if (/^https:\/\//.test(url)) shell.openExternal(url); };
  win.webContents.setWindowOpenHandler(({ url }) => { out(url); return { action: 'deny' }; });
  win.webContents.on('will-frame-navigate', e => { if (!e.url.startsWith('file:')) { e.preventDefault(); out(e.url); } });
  win.webContents.on('before-input-event', (e, k) => {
    if (k.type === 'keyDown' && k.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
  });
  win.loadFile(path.join(__dirname, 'app', 'shell.html'));
});
app.on('window-all-closed', () => app.quit());
