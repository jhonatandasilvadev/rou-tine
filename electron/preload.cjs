const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("routineWindow", {
  minimize: () => ipcRenderer.invoke("window:minimize"),
  close: () => ipcRenderer.invoke("window:close"),
  center: () => ipcRenderer.invoke("window:center"),
  togglePin: () => ipcRenderer.invoke("window:toggle-pin"),
  toggleFullscreen: () => ipcRenderer.invoke("window:toggle-fullscreen"),
  onStateChange: (callback) => {
    ipcRenderer.on("window-state", (_event, state) => callback(state));
  }
});
