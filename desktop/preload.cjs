const { contextBridge, ipcRenderer } = require("electron");

if (location.protocol === "file:" && location.pathname.endsWith("/setup.html")) {
  contextBridge.exposeInMainWorld("desktopSetup", {
    connect: (url) => ipcRenderer.invoke("desktop:set-site", url),
  });
}
