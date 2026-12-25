const fs = require('fs');
const path = require('path');
const {
  app,
  BrowserWindow,
  Tray,
  Menu,
  globalShortcut,
  ipcMain,
  Notification,
  nativeImage,
  shell,
} = require('electron');
const { createAashiTrayPngBuffer } = require('./trayIcon.cjs');

const GLOBAL_HOTKEY = 'CommandOrControl+Shift+A';
const isDev = Boolean(process.env.VITE_DEV_SERVER_URL);

function getSavedLiveUrl() {
  try {
    const userCfgPath = path.join(app.getPath('userData'), 'aashi-live-config.json');
    if (fs.existsSync(userCfgPath)) {
      const parsed = JSON.parse(fs.readFileSync(userCfgPath, 'utf8'));
      if (parsed && typeof parsed.liveUrl === 'string' && /^https?:\/\//i.test(parsed.liveUrl.trim())) {
        return parsed.liveUrl.trim();
      }
    }
  } catch {
    // ignore
  }
  try {
    const bakedPath = path.join(__dirname, 'liveConfig.json');
    if (fs.existsSync(bakedPath)) {
      const parsed = JSON.parse(fs.readFileSync(bakedPath, 'utf8'));
      if (parsed && typeof parsed.liveUrl === 'string' && /^https?:\/\//i.test(parsed.liveUrl.trim())) {
        return parsed.liveUrl.trim();
      }
    }
  } catch {
    // ignore
  }
  return '';
}

function saveLiveUrl(url) {
  const clean = typeof url === 'string' ? url.trim() : '';
  const valid = clean === '' || /^https?:\/\//i.test(clean);
  if (!valid) return { ok: false, liveUrl: getSavedLiveUrl() };
  try {
    const userCfgPath = path.join(app.getPath('userData'), 'aashi-live-config.json');
    fs.writeFileSync(userCfgPath, JSON.stringify({ liveUrl: clean }, null, 2), 'utf8');
    return { ok: true, liveUrl: clean };
  } catch {
    return { ok: false, liveUrl: getSavedLiveUrl() };
  }
}

function loadAppTarget(win) {
  if (!win || win.isDestroyed()) return;
  if (isDev) {
    win.loadURL(process.env.VITE_DEV_SERVER_URL);
    return;
  }
  const liveUrl = getSavedLiveUrl();
  if (liveUrl) {
    // Load live hosted web UI (auto-updates forever) with cache bypass
    win.webContents.session.clearCache().finally(() => {
      if (!win.isDestroyed()) {
        win.loadURL(liveUrl).catch(() => {
          if (!win.isDestroyed()) {
            win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
          }
        });
      }
    });
  } else {
    win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }
}

let mainWindow = null;
let tray = null;
let isQuitting = false;
let minimizeToTray = true;
let activeSchedules = [];
const triggeredKeys = new Set();

// Enforce single instance so aashi runs as one persistent OS daemon
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    summonWindow(false);
  });
}

// Set proper Windows AppUserModelId so native Windows Toast notifications show "aashi"
if (process.platform === 'win32') {
  app.setAppUserModelId('com.aashish.aashi');
}

function getTrayImage() {
  const pngBuffer = createAashiTrayPngBuffer();
  return nativeImage.createFromBuffer(pngBuffer);
}

function showNativeToast(title, body, onClickAction) {
  if (!Notification.isSupported()) return false;
  const notif = new Notification({
    title: title || 'aashi',
    body: body || 'Time to execute your mission.',
    icon: getTrayImage(),
    silent: false,
  });
  notif.on('click', () => {
    summonWindow(false);
    if (onClickAction && mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('aashi:tray-action', onClickAction);
    }
  });
  notif.show();
  return true;
}

function summonWindow(openQuickSummon = false) {
  if (!mainWindow || mainWindow.isDestroyed()) {
    createMainWindow();
  }
  if (mainWindow.isMinimized()) mainWindow.restore();
  mainWindow.show();
  mainWindow.focus();
  if (openQuickSummon) {
    mainWindow.webContents.send('aashi:quick-summon');
  }
}

function toggleWindowSummon() {
  if (!mainWindow || mainWindow.isDestroyed()) {
    summonWindow(true);
    return;
  }
  if (mainWindow.isVisible() && mainWindow.isFocused()) {
    mainWindow.hide();
  } else {
    summonWindow(true);
  }
}

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1220,
    height: 800,
    minWidth: 420,
    minHeight: 620,
    title: 'aashi — Personal Command OS',
    backgroundColor: '#07090f',
    icon: getTrayImage(),
    show: !process.argv.includes('--hidden'),
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  loadAppTarget(mainWindow);

  // Automatic offline fallback: if live URL fails to load, seamlessly switch to bundled offline app
  mainWindow.webContents.on('did-fail-load', (_event, _code, _desc, validatedURL) => {
    if (validatedURL && /^https?:\/\//i.test(validatedURL) && !isDev) {
      mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
    }
  });

  mainWindow.on('close', (event) => {
    if (!isQuitting && minimizeToTray) {
      event.preventDefault();
      mainWindow.hide();
    }
  });
}

function createTray() {
  tray = new Tray(getTrayImage());
  tray.setToolTip('aashi OS — Always-Running Mentor (Ctrl+Shift+A)');

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Summon aashi (Ctrl+Shift+A)',
      click: () => summonWindow(true),
    },
    {
      label: 'Open Live Exam Intel Feed',
      click: () => {
        summonWindow(false);
        mainWindow?.webContents.send('aashi:tray-action', 'intel');
      },
    },
    {
      label: 'Open Command Centre',
      click: () => {
        summonWindow(false);
        mainWindow?.webContents.send('aashi:tray-action', 'command');
      },
    },
    { type: 'separator' },
    {
      label: 'Run 6:00 AM Briefing',
      click: () => {
        summonWindow(false);
        mainWindow?.webContents.send('aashi:tray-action', 'briefing');
      },
    },
    {
      label: 'Evening Accountability Check-In',
      click: () => {
        summonWindow(false);
        mainWindow?.webContents.send('aashi:tray-action', 'checkin');
      },
    },
    {
      label: 'Check & Reload Live Update',
      click: () => {
        summonWindow(false);
        loadAppTarget(mainWindow);
      },
    },
    { type: 'separator' },
    {
      label: 'Quit aashi Completely',
      click: () => {
        isQuitting = true;
        app.quit();
      },
    },
  ]);

  tray.setContextMenu(contextMenu);
  tray.on('click', () => summonWindow(false));
  tray.on('double-click', () => summonWindow(true));
}

function startBackgroundScheduler() {
  setInterval(() => {
    if (!Array.isArray(activeSchedules) || activeSchedules.length === 0) return;
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const hhmm = `${hh}:${mm}`;
    const day = now.getDay();
    const dateKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')}`;

    for (const sched of activeSchedules) {
      if (!sched.enabled) continue;
      if (sched.time !== hhmm) continue;
      if (!Array.isArray(sched.days) || !sched.days.includes(day)) continue;

      const triggerKey = `${sched.id}::${dateKey}::${hhmm}`;
      if (triggeredKeys.has(triggerKey)) continue;
      triggeredKeys.add(triggerKey);

      const action =
        sched.actionType === 'briefing'
          ? 'briefing'
          : sched.actionType === 'intel_drop'
            ? 'intel'
            : sched.actionType === 'checkin'
              ? 'checkin'
              : 'command';

      showNativeToast(sched.title, sched.body, action);
    }

    // Keep memory bounded
    if (triggeredKeys.size > 200) {
      triggeredKeys.clear();
    }
  }, 15000);
}

// IPC Handlers
ipcMain.handle('aashi:get-auto-launch', () => {
  try {
    return app.getLoginItemSettings().openAtLogin;
  } catch {
    return false;
  }
});

ipcMain.handle('aashi:set-auto-launch', (_event, enabled) => {
  try {
    app.setLoginItemSettings({
      openAtLogin: Boolean(enabled),
      args: ['--hidden'],
    });
    return true;
  } catch {
    return false;
  }
});

ipcMain.handle('aashi:set-minimize-to-tray', (_event, enabled) => {
  minimizeToTray = Boolean(enabled);
  return minimizeToTray;
});

ipcMain.handle('aashi:notify', (_event, payload) => {
  return showNativeToast(payload?.title, payload?.body, 'command');
});

ipcMain.handle('aashi:sync-schedules', (_event, schedules) => {
  if (Array.isArray(schedules)) {
    activeSchedules = schedules;
  }
  return true;
});

ipcMain.handle('aashi:fetch-url', async (_event, url) => {
  try {
    if (typeof url !== 'string' || !/^https?:\/\//i.test(url)) {
      return { ok: false, error: 'Invalid URL' };
    }
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'aashi-exam-os/1.0 (+https://github.com)',
        Accept: 'application/rss+xml, application/xml, text/xml, */*',
      },
    });
    clearTimeout(timeout);
    if (!res.ok) {
      return { ok: false, error: `HTTP ${res.status}` };
    }
    const text = await res.text();
    return { ok: true, text };
  } catch (err) {
    return { ok: false, error: err && err.message ? err.message : 'Fetch failed' };
  }
});

ipcMain.handle('aashi:open-external', async (_event, url) => {
  if (typeof url === 'string' && /^https?:\/\//i.test(url)) {
    await shell.openExternal(url);
  }
});

ipcMain.handle('aashi:get-live-url', () => getSavedLiveUrl());

ipcMain.handle('aashi:set-live-url', (_event, url) => {
  const res = saveLiveUrl(url);
  if (res.ok && mainWindow && !mainWindow.isDestroyed()) {
    loadAppTarget(mainWindow);
  }
  return res;
});

ipcMain.handle('aashi:reload-app', () => {
  if (mainWindow && !mainWindow.isDestroyed()) {
    loadAppTarget(mainWindow);
  }
});

ipcMain.handle('aashi:hide-window', () => {
  mainWindow?.hide();
});

ipcMain.handle('aashi:show-window', () => {
  summonWindow(false);
});

ipcMain.handle('aashi:get-hotkey', () => GLOBAL_HOTKEY);

app.whenReady().then(() => {
  createMainWindow();
  createTray();
  startBackgroundScheduler();

  // Register global system-wide Jarvis summon hotkey (Ctrl+Shift+A)
  globalShortcut.register(GLOBAL_HOTKEY, () => {
    toggleWindowSummon();
  });

  // Enable auto-start silently on Windows login by default in packaged builds
  if (app.isPackaged) {
    try {
      const current = app.getLoginItemSettings();
      if (!current.openAtLogin) {
        app.setLoginItemSettings({ openAtLogin: true, args: ['--hidden'] });
      }
    } catch {
      // ignore on unsupported platforms
    }
  }
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});

app.on('window-all-closed', () => {
  // Keep running in the system tray on Windows/macOS unless explicitly quitting
  if (isQuitting) {
    app.quit();
  }
});
