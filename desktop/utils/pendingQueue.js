// desktop/utils/pendingQueue.js

let pendingFilesQueue = [];
let isProcessing = false;
let mainWindow = null;

function setMainWindow(window) {
  mainWindow = window;
  console.log("✅ Main window set in queue");
}

function addToQueue(fileData) {
  const exists = pendingFilesQueue.some((f) => f.path === fileData.path);
  if (exists) {
    console.log(`⚠️ File already in queue: ${fileData.name}`);
    return false;
  }

  pendingFilesQueue.push(fileData);
  console.log(`📋 Added to queue. Total pending: ${pendingFilesQueue.length}`);

  // ✅ Notify frontend about queue update
  if (mainWindow && !mainWindow.isDestroyed()) {
    console.log("📤 Sending queue-updated event");
    mainWindow.webContents.send("queue-updated", {
      pendingCount: pendingFilesQueue.length,
      pendingFiles: pendingFilesQueue,
    });
  }

  // ✅ Process immediately
  if (!isProcessing) {
    processNextFile();
  }

  return true;
}

function processNextFile() {
  if (pendingFilesQueue.length === 0) {
    isProcessing = false;
    return;
  }

  if (isProcessing) {
    console.log("⏳ Already processing, waiting...");
    return;
  }

  isProcessing = true;
  const currentFile = pendingFilesQueue[0];

  console.log(`🔄 Processing file: ${currentFile.name}`);

  // ✅ Send file-detected event to frontend
  if (mainWindow && !mainWindow.isDestroyed()) {
    console.log("📤 Sending file-detected event for:", currentFile.name);
    mainWindow.webContents.send("file-detected", currentFile);
  } else {
    console.error(
      "❌ Cannot send file-detected: mainWindow is",
      mainWindow ? "destroyed" : "null",
    );
  }
}

function completeCurrentFile(filePath) {
  const completed = pendingFilesQueue.find((f) => f.path === filePath);
  if (completed) {
    console.log(`✅ Completed: ${completed.name}`);
  }

  pendingFilesQueue = pendingFilesQueue.filter((f) => f.path !== filePath);
  isProcessing = false;

  // Notify frontend
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send("queue-updated", {
      pendingCount: pendingFilesQueue.length,
      pendingFiles: pendingFilesQueue,
    });
  }

  if (pendingFilesQueue.length > 0) {
    processNextFile();
  }
}

function getPendingFiles() {
  return pendingFilesQueue;
}

function clearQueue() {
  pendingFilesQueue = [];
  isProcessing = false;
  console.log("🗑️ Queue cleared");

  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send("queue-updated", {
      pendingCount: 0,
      pendingFiles: [],
    });
  }
}

module.exports = {
  setMainWindow,
  addToQueue,
  completeCurrentFile,
  processNextFile,
  getPendingFiles,
  clearQueue,
};
