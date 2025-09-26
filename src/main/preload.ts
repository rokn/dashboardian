import { contextBridge, ipcRenderer } from 'electron'

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // Storage API
  saveConfig: (config: any) => ipcRenderer.invoke('save-config', config),
  loadConfig: () => ipcRenderer.invoke('load-config'),

  // Plugin API
  loadPlugins: () => ipcRenderer.invoke('load-plugins'),

  // System API
  getSystemInfo: () => ipcRenderer.invoke('get-system-info'),

  // Theme API
  setTheme: (theme: string) => ipcRenderer.invoke('set-theme', theme),

  // Window API
  minimizeWindow: () => ipcRenderer.send('minimize-window'),
  maximizeWindow: () => ipcRenderer.send('maximize-window'),
  closeWindow: () => ipcRenderer.send('close-window'),

  // External URL API
  openExternal: (url: string) => ipcRenderer.invoke('open-external', url)
})
