// preload.js
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
    // Main to Renderer (one-way)
    onWipeProgress: (callback) => ipcRenderer.on('wipe-progress', (_event, value) => callback(value)),
    onWipeLog: (callback) => ipcRenderer.on('wipe-log', (_event, message) => callback(message)),

    // Renderer to Main (invokable)
    getDrives: () => ipcRenderer.invoke('get-drives'),
    startWipe: (options) => ipcRenderer.invoke('start-wipe', options),
    saveFile: (options) => ipcRenderer.invoke('save-file', options),
    selectFile: () => ipcRenderer.invoke('select-file'),
});