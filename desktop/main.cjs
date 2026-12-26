const { app, BrowserWindow, Menu, dialog, ipcMain, shell } = require("electron");
const { readFileSync, writeFileSync } = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

const defaultOrigin = "https://creative-school-hub.takahashifumia89.workers.dev";
const setup = path.join(__dirname, "setup.html");
let window;
let origin;

function siteOrigin(value) {
  const url = new URL(value.trim());
  if (url.protocol !== "https:" || url.username || url.password ||
      url.pathname !== "/" || url.search || url.hash) {
    throw new Error("Enter the HTTPS address of your Creative School site.");
  }
  return url.origin;
}
const config = () => path.join(app.getPath("userData"), "site.json");
function loadConfig() {
  try { return siteOrigin(JSON.parse(readFileSync(config(), "utf8")).origin); }
  catch { return null; }
}

function makeWindow() {
  const browser = new BrowserWindow({
    width: 1320, height: 900, minWidth: 520, minHeight: 540,
    title: "Creative School Hub",
    icon: path.join(__dirname, "icon.png"),
    backgroundColor: "#f6f1e7",
    webPreferences: {
      sandbox: true, contextIsolation: true, nodeIntegration: false,
      webSecurity: true, preload: path.join(__dirname, "preload.cjs"),
    },
  });
  const contents = browser.webContents;
  contents.session.setPermissionRequestHandler((_webContents, _permission, callback) => callback(false));
  contents.session.setPermissionCheckHandler(() => false);
  function constrain(event, url) {
    let allowed = false;
    try { allowed = Boolean(origin) && new URL(url).origin === origin; } catch {}
    if (!allowed) event.preventDefault();
  }
  contents.on("will-navigate", constrain);
  contents.on("will-redirect", (event, url, _same, isMainFrame) => {
    if (isMainFrame) constrain(event, url);
  });
  contents.setWindowOpenHandler(({ url }) => {
    try {
      const parsed = new URL(url);
      if (parsed.protocol === "https:" && ["developer.mozilla.org", "react.dev", "www.typescriptlang.org"].includes(parsed.hostname)) {
        void shell.openExternal(parsed.href);
      }
    } catch {}
    return { action: "deny" };
  });
  browser.on("closed", () => { if (window === browser) window = undefined; });
  return browser;
}
async function openSite() {
  window ??= makeWindow();
  if (!origin) return window.loadFile(setup);
  try { await window.loadURL(origin); }
  catch {
    if (!window?.isDestroyed()) {
      await dialog.showMessageBox(window, { type: "warning", message: "Не удалось открыть сайт. Проверьте подключение или адрес." });
      await window.loadFile(setup);
    }
  }
}
ipcMain.handle("desktop:set-site", async (event, value) => {
  if (event.sender !== window?.webContents || event.senderFrame !== event.sender.mainFrame ||
      event.senderFrame.url !== pathToFileURL(setup).href) throw new Error("Unavailable");
  if (typeof value !== "string" || value.length > 500) throw new Error("Некорректный адрес");
  const next = siteOrigin(value);
  writeFileSync(config(), JSON.stringify({ origin: next }), { mode: 0o600 });
  origin = next;
  setImmediate(() => { void openSite(); });
  return true;
});

app.whenReady().then(() => {
  origin = loadConfig() ?? defaultOrigin;
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: "Приложение", submenu: [
      { label: "Открыть сайт", accelerator: "CmdOrCtrl+Home", click: () => void openSite() },
      { label: "Изменить адрес сайта", click: () => void window?.loadFile(setup) },
      { type: "separator" }, { role: "quit" },
    ] },
    { label: "Вид", submenu: [{ role: "reload" }, { role: "zoomIn" }, { role: "zoomOut" }, { role: "resetZoom" }, { role: "togglefullscreen" }] },
    { role: "editMenu" },
  ]));
  void openSite();
  app.on("activate", () => { if (!window) void openSite(); });
});
app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
