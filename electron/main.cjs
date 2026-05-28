const { app, BrowserWindow, globalShortcut, ipcMain } = require("electron");
const path = require("path");

let mainWindow;
let isPinned = false;

function sendWindowState() {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send("window-state", { isPinned });
  }
}

function sendWindowBehind() {
  if (!mainWindow || mainWindow.isDestroyed() || isPinned) {
    return;
  }

  mainWindow.setAlwaysOnTop(false);

  if (typeof mainWindow.moveBottom === "function") {
    mainWindow.moveBottom();
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1500,
    height: 860,
    minWidth: 1180,
    minHeight: 700,
    center: true,
    frame: false,
    resizable: true,
    alwaysOnTop: false,
    skipTaskbar: false,
    backgroundColor: "#0c1020",
    title: "Minha Rotina Semanal",
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.setMenuBarVisibility(false);
  mainWindow.loadFile(path.join(__dirname, "../dist/index.html"));
  mainWindow.once("ready-to-show", () => {
    mainWindow.center();
    sendWindowBehind();
    sendWindowState();
  });

  mainWindow.on("blur", () => {
    setTimeout(sendWindowBehind, 120);
  });
}

ipcMain.handle("window:minimize", () => {
  mainWindow?.minimize();
});

ipcMain.handle("window:close", () => {
  mainWindow?.close();
});

ipcMain.handle("window:center", () => {
  mainWindow?.center();
  sendWindowBehind();
});

ipcMain.handle("window:toggle-pin", () => {
  if (!mainWindow || mainWindow.isDestroyed()) {
    return { isPinned };
  }

  isPinned = !isPinned;

  if (isPinned) {
    mainWindow.setAlwaysOnTop(true, "floating");
    mainWindow.focus();
  } else {
    mainWindow.setAlwaysOnTop(false);
    sendWindowBehind();
  }

  sendWindowState();
  return { isPinned };
});

app.whenReady().then(() => {
  createWindow();

  globalShortcut.register("CommandOrControl+Q", () => {
    app.quit();
  });

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("will-quit", () => {
  globalShortcut.unregisterAll();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
