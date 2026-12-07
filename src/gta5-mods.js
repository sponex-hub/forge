'use strict';
const { app, BrowserWindow, Menu, session, shell } = require('electron');
const path = require('path');

const SITE = 'https://www.gta5-mods.com';
const FILES = 'https://files.gta5-mods.com';
let browser = null;

function isModsUrl(url) {
  const origin = URL.canParse(url) && new URL(url).origin;
  return origin === SITE || origin === FILES;
}

function createBrowser(owner) {
  const modsSession = session.fromPartition('gta5-mods');
  modsSession.setPermissionCheckHandler(() => false);
  modsSession.setPermissionRequestHandler((_contents, _permission, reply) => reply(false));

  const window = new BrowserWindow({
    parent: owner,
    title: 'GTA5-Mods',
    width: 1100,
    height: 760,
    webPreferences: {
      session: modsSession,
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
    },
  });
  const contents = window.webContents;
  window.setMenu(Menu.buildFromTemplate([{
    label: 'GTA5-Mods',
    submenu: [
      { label: '← Back / 返回', accelerator: 'Alt+Left', click: () => contents.navigationHistory.goBack() },
      { label: 'Open in browser / 在浏览器中打开', click: () => {
        const url = contents.getURL();
        if (isModsUrl(url)) shell.openExternal(url).catch(() => {});
      } },
    ],
  }]));
  contents.on('will-navigate', (event, url) => {
    if (!isModsUrl(url)) event.preventDefault();
  });
  contents.on('will-redirect', (event, url, _inPlace, isMainFrame) => {
    if (isMainFrame && !isModsUrl(url)) event.preventDefault();
  });
  contents.setWindowOpenHandler(({ url, referrer }) => {
    if (isModsUrl(url)) {
      contents.loadURL(url, { httpReferrer: referrer }).catch(() => {});
    }
    return { action: 'deny' };
  });
  contents.on('will-attach-webview', (event) => event.preventDefault());

  const onDownload = (event, item, source) => {
    if (source !== contents || !item.getURLChain().every(isModsUrl)) {
      event.preventDefault();
      return;
    }
    item.setSaveDialogOptions({
      defaultPath: path.join(app.getPath('downloads'), path.basename(item.getFilename())),
    });
    item.once('done', (_event, state) => {
      if (owner.isDestroyed()) return;
      const file = item.getSavePath();
      if (state === 'completed' && /\.(zip|rar|7z|rpf)$/i.test(file)) {
        owner.webContents.send('mods:download', { file });
      } else if (state === 'interrupted') {
        owner.webContents.send('mods:download', { failed: true });
      }
    });
  };
  modsSession.on('will-download', onDownload);
  window.once('closed', () => {
    modsSession.off('will-download', onDownload);
    browser = null;
  });
  return window;
}

async function searchMods(owner, query) {
  query = typeof query === 'string' ? query.trim() : '';
  if (!query || query.length > 100) return;
  const term = encodeURIComponent(query.toWellFormed()).replace(/%20/g, '+');
  if (!browser) browser = createBrowser(owner);
  if (browser.isMinimized()) browser.restore();
  browser.focus();
  // The site expects a search term in a path segment. Keep dot-only input in that segment.
  const url = `${SITE}/search/vehicles/${term === '.' || term === '..' ? '+' + term : term}`;
  await browser.loadURL(url);
}

module.exports = { searchMods };
