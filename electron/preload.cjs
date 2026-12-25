const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('aashiDesktop', {
  isElectron: true,
  platform: process.platform,
  getAutoLaunch: () => ipcRenderer.invoke('aashi:get-auto-launch'),
  setAutoLaunch: (enabled) => ipcRenderer.invoke('aashi:set-auto-launch', Boolean(enabled)),
  setMinimizeToTray: (enabled) => ipcRenderer.invoke('aashi:set-minimize-to-tray', Boolean(enabled)),
  sendNotification: (payload) => ipcRenderer.invoke('aashi:notify', payload),
  syncSchedules: (schedules) => ipcRenderer.invoke('aashi:sync-schedules', schedules),
  fetchUrl: (url) => ipcRenderer.invoke('aashi:fetch-url', url),
  openExternal: (url) => ipcRenderer.invoke('aashi:open-external', url),
  getLiveUrl: () => ipcRenderer.invoke('aashi:get-live-url'),
  setLiveUrl: (url) => ipcRenderer.invoke('aashi:set-live-url', url),
  reloadApp: () => ipcRenderer.invoke('aashi:reload-app'),
  hideWindow: () => ipcRenderer.invoke('aashi:hide-window'),
  showWindow: () => ipcRenderer.invoke('aashi:show-window'),
  getHotkey: () => ipcRenderer.invoke('aashi:get-hotkey'),
  onQuickSummon: (callback) => {
    const handler = () => callback();
    ipcRenderer.on('aashi:quick-summon', handler);
    return () => ipcRenderer.removeListener('aashi:quick-summon', handler);
  },
  onTrayAction: (callback) => {
    const handler = (_event, action) => callback(action);
    ipcRenderer.on('aashi:tray-action', handler);
    return () => ipcRenderer.removeListener('aashi:tray-action', handler);
  },
});
