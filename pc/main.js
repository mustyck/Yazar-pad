const { app, BrowserWindow, shell, Menu, dialog, net } = require('electron');
const path = require('path');
const { pathToFileURL } = require('url');

const SAYFA = path.join(__dirname, 'app', 'index.html');
let win = null;

function createWindow() {
  win = new BrowserWindow({
    width: 1280, height: 860, minWidth: 420, minHeight: 600,
    title: 'Roman Defteri',
    icon: path.join(__dirname, 'icon.png'),
    autoHideMenuBar: true
  });
  Menu.setApplicationMenu(null);
  win.loadFile(SAYFA);
  // Dış bağlantılar tarayıcıda açılır; pencere başka sayfaya gitmez
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (url.split('#')[0] === pathToFileURL(SAYFA).href) return;
    e.preventDefault();
    if (/^https?:/i.test(url)) shell.openExternal(url);
  });
  win.on('closed', () => { win = null; });
}

// Yeni sürüm varsa haber ver; indirme tarayıcıda açılır
async function guncellemeBak() {
  try {
    const rel = await (await net.fetch('https://api.github.com/repos/mustyck/Yazar-pad/releases/tags/pc-latest')).json();
    const yeni = +((String(rel.name).match(/1\.0\.(\d+)/) || [])[1] || 0);
    const exe = (rel.assets || []).find(a => a.name.endsWith('.exe'));
    if (!win || !exe || !(yeni > +app.getVersion().split('.')[2])) return;
    const { response } = await dialog.showMessageBox(win, {
      type: 'info', title: 'Güncelleme var', message: 'Roman Defteri için yeni sürüm hazır.',
      detail: 'İndirince kurulum dosyasını çalıştır. Yazıların korunur.',
      buttons: ['İndir', 'Sonra'], defaultId: 0, cancelId: 1
    });
    if (response === 0) shell.openExternal(exe.browser_download_url);
  } catch { /* internet yoksa sessizce geç */ }
}

// İki pencere aynı kaydı ezmesin diye tek kopya çalışır
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(() => { createWindow(); guncellemeBak(); });
  app.on('window-all-closed', () => app.quit());
}
