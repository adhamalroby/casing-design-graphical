'use strict';
const { app, BrowserWindow, Menu, protocol, ipcMain, shell, safeStorage } = require('electron');
const path = require('path');
const fs = require('fs');

const APP_DIR = path.join(__dirname, 'app');
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.wasm': 'application/wasm',
  '.gz': 'application/gzip', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
  '.traineddata': 'application/octet-stream'
};

// The page is served from app://local/ (not file://) so that web workers, fetch and WebAssembly
// (used by the PDF and OCR readers) work the same way as in a normal web page.
protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } }
]);

if (!app.requestSingleInstanceLock()) { app.quit(); }

function keyFile() { return path.join(app.getPath('userData'), 'claude.key'); }

function registerIpc() {
  // Claude API call made from the main process (no browser CORS limits)
  ipcMain.handle('claude:request', async (_e, { key, body }) => {
    try {
      const r = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-api-key': String(key || ''), 'anthropic-version': '2023-06-01' },
        body: JSON.stringify(body)
      });
      let json = null;
      try { json = await r.json(); } catch (e) { /* not JSON */ }
      return { status: r.status, json };
    } catch (e) {
      return { status: 0, json: null, error: String((e && e.message) || e) };
    }
  });
  // the API key is stored encrypted with the Windows account (DPAPI) when available
  ipcMain.handle('key:get', () => {
    try {
      const b = fs.readFileSync(keyFile());
      return safeStorage.isEncryptionAvailable() ? safeStorage.decryptString(b) : b.toString('utf8');
    } catch (e) { return ''; }
  });
  ipcMain.handle('key:set', (_e, k) => {
    try {
      if (!k) { try { fs.unlinkSync(keyFile()); } catch (e) { /* none */ } return true; }
      const b = safeStorage.isEncryptionAvailable() ? safeStorage.encryptString(String(k)) : Buffer.from(String(k), 'utf8');
      fs.mkdirSync(path.dirname(keyFile()), { recursive: true });
      fs.writeFileSync(keyFile(), b);
      return true;
    } catch (e) { return false; }
  });
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1440, height: 920, minWidth: 900, minHeight: 600,
    backgroundColor: '#0a0a0b', title: 'Casing Design - Graphical Method',
    icon: path.join(__dirname, 'build', 'icon.png'), autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  win.loadURL('app://local/index.html');
  // links to other sites open in the normal browser
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/i.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('app://')) { e.preventDefault(); if (/^https?:/i.test(url)) shell.openExternal(url); } });
}

app.whenReady().then(() => {
  protocol.handle('app', async (req) => {
    const u = new URL(req.url);
    let p = decodeURIComponent(u.pathname);
    if (p === '/' || p === '') p = '/index.html';
    const file = path.normalize(path.join(APP_DIR, p));
    if (!file.startsWith(APP_DIR)) return new Response('Forbidden', { status: 403 });
    try {
      const buf = await fs.promises.readFile(file);
      return new Response(buf, { headers: { 'content-type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' } });
    } catch (e) {
      return new Response('Not found', { status: 404 });
    }
  });
  registerIpc();
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: 'File', submenu: [{ role: 'quit' }] }, { role: 'editMenu' }, { role: 'viewMenu' }, { role: 'windowMenu' }
  ]));
  app.setAppUserModelId('com.casingdesign.graphical');
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on('second-instance', () => {
  const w = BrowserWindow.getAllWindows()[0];
  if (w) { if (w.isMinimized()) w.restore(); w.focus(); }
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
