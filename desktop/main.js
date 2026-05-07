// desktop/main.js
const { app, BrowserWindow, ipcMain, Tray, Menu, shell } = require("electron");
require("dotenv").config();
const fs = require("fs");
const path = require("path");

const {
  startFileWatcher,
  organizeFile,
  getWatchedFolder,
  changeWatchedFolder,
} = require("./utils/fileUtils");
const { registerResumeHandlers } = require("./ipcHandlers/resumeHandlers");
const { registerCategoryHandlers } = require("./ipcHandlers/categoryHandler");
const {
  getPendingFiles,
  clearQueue,
  setMainWindow,
} = require("./utils/pendingQueue");

let mainWindow = null;
let tray = null;
const isDev = false;
// CREATE MAIN WINDOW

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    show: false,

    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, "preload.js"),
    },
  });

  // const reactPort = process.env.PORT;
  // const reactUrl = `http://localhost:${reactPort}`;

  // console.log(`🟢 Loading React from: ${reactUrl}`);
  // mainWindow.loadURL(reactUrl);
  if (isDev) {
    // Development: load from React dev server
    mainWindow.loadURL("http://localhost:5173");
    // mainWindow.webContents.openDevTools();
    console.log("🟢 Development mode: Loading from http://localhost:5173");
  } else {
    // Production: load from built files
    const buildPath = path.join(__dirname, "dist", "index.html");

    // Check if build exists
    if (fs.existsSync(buildPath)) {
      mainWindow.loadFile(buildPath);
      console.log(`🟢 Production mode: Loading from ${buildPath}`);
    } else {
      console.error(`❌ Build not found at ${buildPath}`);
      console.error("Please run: cd frontend && npm run build");
    }
  }
  // Open DevTools for debugging
  mainWindow.webContents.openDevTools();

  mainWindow.once("ready-to-show", () => {
    console.log("✅ Window ready");
    mainWindow.show();
  });

  mainWindow.on("closed", () => {
    mainWindow = null;
  });

  // ✅ Handle window close (hide instead of quit)
  mainWindow.on("close", (event) => {
    if (!app.isQuitting) {
      event.preventDefault();
      mainWindow.hide();
    }
    return false;
  });

  mainWindow.webContents.on(
    "did-fail-load",
    (event, errorCode, errorDescription) => {
      console.error(`❌ Failed to load: ${errorDescription}`);
    },
  );
}
Menu.setApplicationMenu(null);
// CREATE SYSTEM TRAY

function createTray() {
  let iconPath = path.join(__dirname, "icons", "AITrayResume.png");

  if (!fs.existsSync(iconPath)) {
    iconPath = path.join(__dirname, "icon.png");
    if (!fs.existsSync(iconPath)) {
      console.log("⚠️ No icon found, using default");
      iconPath = null;
    }
  }

  try {
    tray = new Tray(iconPath);
    tray.setToolTip("Smart Resume Organizer");

    const contextMenu = Menu.buildFromTemplate([
      {
        label: "Show App",
        click: () => {
          if (mainWindow) {
            mainWindow.show();
          }
        },
      },
      {
        label: "Hide App",
        click: () => {
          if (mainWindow) {
            mainWindow.hide();
          }
        },
      },
      { type: "separator" },
      {
        label: "Quit",
        click: () => {
          app.isQuitting = true;
          app.quit();
        },
      },
    ]);

    tray.setContextMenu(contextMenu);

    tray.on("click", () => {
      if (mainWindow) {
        mainWindow.isVisible() ? mainWindow.hide() : mainWindow.show();
      }
    });

    console.log("✅ System tray created successfully");
  } catch (error) {
    console.error("❌ Failed to create tray:", error.message);
  }
}

// PDF VIEWER - Open PDF in a new window

function createPDFWindow(filePath) {
  const pdfWindow = new BrowserWindow({
    width: 1000,
    height: 800,
    parent: mainWindow,
    modal: true,
    show: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  pdfWindow.loadURL(`file://${filePath}`);

  pdfWindow.once("ready-to-show", () => {
    pdfWindow.show();
  });

  pdfWindow.on("closed", () => {
    // Cleanup
  });
}

// REGISTER IPC HANDLERS

function registerIpcHandlers() {
  registerResumeHandlers(ipcMain);
  registerCategoryHandlers(ipcMain);

  ipcMain.handle("get-watched-folder", getWatchedFolder);
  ipcMain.handle("change-watched-folder", async () => {
    const result = await changeWatchedFolder(mainWindow);
    return result;
  });

  ipcMain.handle("open-folder", async (event, folderPath) => {
    await shell.openPath(folderPath);
  });

  ipcMain.handle("organize-file", async (event, filePath, categoryId) => {
    console.log(`Organizing: ${filePath} with category ID: ${categoryId}`);
    const result = await organizeFile(filePath, categoryId, mainWindow);
    if (result.success && mainWindow) {
      mainWindow.webContents.send("refresh-resumes");
    }
    return result;
  });

  ipcMain.handle("test-connection", async (event, data) => {
    console.log("Test connection:", data);
    return { success: true, message: "Connected to Electron!" };
  });

  ipcMain.handle("get-pending-files", async () => {
    return getPendingFiles();
  });

  ipcMain.handle("clear-queue", async () => {
    clearQueue();
    return { success: true };
  });

  // ✅ FIXED PDF viewer handler
  ipcMain.handle("open-pdf-viewer", async (event, filePath) => {
    try {
      console.log("📄 Opening PDF Viewer for:", filePath);
      createPDFWindow(filePath);
      return { success: true };
    } catch (error) {
      console.error("Error opening PDF viewer:", error);
      return { success: false, error: error.message };
    }
  });
}

// APP LIFECYCLE
// ============================================
app.isQuitting = false;

app.whenReady().then(() => {
  console.log("✅ Electron app ready");
  createWindow();
  createTray();
  registerIpcHandlers();
  startFileWatcher(mainWindow);
});

app.on("before-quit", () => {
  app.isQuitting = true;
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin" && app.isQuitting) {
    app.quit();
  }
});
