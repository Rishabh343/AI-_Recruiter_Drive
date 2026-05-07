// desktop/preload.js
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
  // Resume operations
  getResumes: (options) => ipcRenderer.invoke("get-resumes", options),
  getResume: (id) => ipcRenderer.invoke("get-resume", id),
  createResume: (data) => ipcRenderer.invoke("create-resume", data),
  updateResume: (id, data) => ipcRenderer.invoke("update-resume", id, data),
  deleteResume: (id) => ipcRenderer.invoke("delete-resume", id),
  searchResumes: (keyword) => ipcRenderer.invoke("search-resumes", keyword),

  // Category operations
  getCategories: () => ipcRenderer.invoke("get-categories"),
  createCategory: (name) => ipcRenderer.invoke("create-category", name),
  updateCategory: (id, name) => ipcRenderer.invoke("update-category", id, name),
  deleteCategory: (id) => ipcRenderer.invoke("delete-category", id),

  // File watcher operations
  onFileDetected: (callback) =>
    ipcRenderer.on("file-detected", (event, data) => callback(data)),

  onNotificationClicked: (callback) => {
    ipcRenderer.on("notification-clicked", (event, data) => callback(data));
  },

  onQueueUpdate: (callback) =>
    ipcRenderer.on("queue-updated", (event, data) => callback(data)),

  organizeFile: (filePath, categoryId) =>
    ipcRenderer.invoke("organize-file", filePath, categoryId),

  getPendingFiles: () => ipcRenderer.invoke("get-pending-files"),
  getWatchedFolder: () => ipcRenderer.invoke("get-watched-folder"),
  changeWatchedFolder: () => ipcRenderer.invoke("change-watched-folder"),
  openFolder: (folderPath) => ipcRenderer.invoke("open-folder", folderPath),

  // Refresh events
  onRefreshResumes: (callback) => {
    ipcRenderer.on("refresh-resumes", () => callback());
  },
  onResumeSaved: (callback) => {
    ipcRenderer.on("resume-saved", (event, data) => callback(data));
  },
  onFileDeleted: (callback) => {
    ipcRenderer.on("file-deleted", (event, data) => callback(data));
  },
  // ❌ Removed duplicate onRefreshResumes

  // Utilities
  sendMessage: (channel, ...args) => ipcRenderer.invoke(channel, ...args),
  on: (channel, callback) =>
    ipcRenderer.on(channel, (event, data) => callback(data)),

  isElectron: true,

  removeListeners: () => {
    ipcRenderer.removeAllListeners("file-detected");
    ipcRenderer.removeAllListeners("notification-clicked");
    ipcRenderer.removeAllListeners("queue-updated");
    ipcRenderer.removeAllListeners("refresh-resumes");
    ipcRenderer.removeAllListeners("resume-saved");
    ipcRenderer.removeAllListeners("file-deleted");
  },

  // openPdfViewer: (filePath) => ipcRenderer.invoke("open-pdf-viewer", filePath),
});
