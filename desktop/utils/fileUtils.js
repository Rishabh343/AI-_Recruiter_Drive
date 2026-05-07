// desktop/utils/fileUtils.js
const fs = require("fs").promises;
const path = require("path");
const chokidar = require("chokidar");
const os = require("os");
const { dialog, Notification } = require("electron");

// ✅ CORRECT IMPORT
const { resume } = require("../models/resumeModel");
const { category } = require("../models/categoryModel");
const {
  setMainWindow,
  completeCurrentFile,
  processNextFile,
  addToQueue,
} = require("./pendingQueue");

let fileWatcher = null;
let watchedFolder = null;
const DEFAULT_WATCH_PATH = path.join(os.homedir(), "Downloads");

function getMonthName(monthIndex) {
  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  return months[monthIndex];
}

function initQueue(mainWindow) {
  setMainWindow(mainWindow);
}

function startFileWatcher(mainWindow) {
  const watchPath = watchedFolder || DEFAULT_WATCH_PATH;
  console.log(`👀 Watching: ${watchPath}`);

  setMainWindow(mainWindow);

  if (fileWatcher) fileWatcher.close();

  fileWatcher = chokidar.watch(watchPath, {
    ignored: [
      /(^|[\/\\])\../,
      /[\/\\]Categorized[\/\\]/,
      (filePath) => filePath.includes("Categorized"),
    ],
    persistent: true,
    ignoreInitial: true,
    awaitWriteFinish: { stabilityThreshold: 2000, pollInterval: 100 },
  });

  // ============================================
  // FILE ADDED EVENT
  // ============================================
  fileWatcher.on("add", async (filePath) => {
    if (filePath.includes("Categorized")) {
      console.log(`⏭️ Skipping (in Categorized): ${path.basename(filePath)}`);
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    if ([".pdf", ".doc", ".docx", ".txt"].includes(ext)) {
      try {
        const stats = await fs.stat(filePath);
        const fileName = path.basename(filePath);

        console.log(`📄 New file detected: ${fileName}`);

        const fileData = {
          path: filePath,
          name: fileName,
          size: stats.size,
        };

        addToQueue(fileData);

        const notification = new Notification({
          title: "📄 New Resume Detected",
          body: fileName,
          silent: false,
        });

        notification.on("click", () => {
          console.log("🔔 Notification clicked");
          if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.show();
            mainWindow.focus();
          }
        });

        notification.show();
      } catch (error) {
        console.error("Error in file watcher:", error);
      }
    }
  });

  // ============================================
  // ✅ FIXED FILE DELETED EVENT
  // ============================================
  fileWatcher.on("unlink", async (filePath) => {
    // Skip Categorized folder
    if (filePath.includes("Categorized")) {
      console.log(`⏭️ Ignoring unlink in Categorized folder`);
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    if (![".pdf", ".doc", ".docx", ".txt"].includes(ext)) {
      return;
    }

    const fileName = path.basename(filePath);
    console.log(`⚠️ Unlink detected: ${fileName}`);

    // Wait to see if this is a move operation
    setTimeout(async () => {
      try {
        // Check if file still exists at original location
        await fs.access(filePath);
        console.log(`📄 File still exists: ${fileName}`);
        return;
      } catch {
        // File doesn't exist at original location - check if moved to Categorized
        const baseDir = path.dirname(filePath);
        const categorizedPath = path.join(baseDir, "Categorized");

        try {
          await fs.access(categorizedPath);
          console.log(`📦 File was moved (not deleted): ${fileName}`);
          return;
        } catch {
          // File is actually deleted
          try {
            const resumeRecord = await resume.getByFilePath(filePath);
            if (resumeRecord) {
              await resume.deleteResumeServices(resumeRecord.id);
              console.log(
                `🗑️ Removed from database: ${resumeRecord.original_filename}`,
              );

              if (mainWindow && !mainWindow.isDestroyed()) {
                mainWindow.webContents.send("file-deleted", {
                  id: resumeRecord.id,
                });
                mainWindow.webContents.send("refresh-resumes");
              }
            }
          } catch (dbError) {
            console.error("Error processing deletion:", dbError);
          }
        }
      }
    }, 2000);
  });

  fileWatcher.on("error", (error) => {
    console.error("❌ Watcher error:", error);
  });

  return watchPath;
}

async function organizeFile(filePath, categoryId, mainWindow) {
  try {
    console.log("🔍 Received categoryId:", categoryId);

    if (!filePath || typeof filePath !== "string") {
      throw new Error("Invalid file path");
    }

    const parsedId = parseInt(categoryId);
    if (isNaN(parsedId) || parsedId <= 0) {
      throw new Error(`Invalid category ID: ${categoryId}`);
    }

    const categoryObj = category.getByIdServices(parsedId);
    if (!categoryObj) {
      throw new Error(`Category with ID ${parsedId} not found`);
    }

    const categoryName = categoryObj.name;
    console.log("✅ Category name:", categoryName);

    const baseDir = path.dirname(filePath);
    const ext = path.extname(filePath);
    const now = new Date();
    const year = now.getFullYear().toString();
    const month = getMonthName(now.getMonth());

    const targetDir = path.join(
      baseDir,
      "Categorized",
      categoryName,
      year,
      month,
    );
    await fs.mkdir(targetDir, { recursive: true });

    const timestamp = Date.now();
    const safeCategory = categoryName.replace(/\s+/g, "_");
    const newFileName = `${safeCategory}_${timestamp}${ext}`;
    const newPath = path.join(targetDir, newFileName);

    await fs.rename(filePath, newPath);
    const stats = await fs.stat(newPath);

    const resumeData = {
      original_filename: path.basename(filePath),
      stored_filename: newFileName,
      file_path: newPath,
      category_id: parsedId,
      file_size: stats.size,
      notes: `Auto-organized on ${new Date().toLocaleString()}`,
    };

    const savedResume = await resume.createResumeServices(resumeData);
    console.log(`💾 Saved to database, ID: ${savedResume.id}`);

    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send("resume-saved", savedResume);
      mainWindow.webContents.send("refresh-resumes");
    }

    completeCurrentFile(filePath);
    processNextFile();

    return {
      success: true,
      newPath,
      newFileName,
      originalName: path.basename(filePath),
      category: categoryName,
      year,
      month,
      fileSize: stats.size,
    };
  } catch (error) {
    completeCurrentFile(filePath);
    processNextFile();
    console.error("organizeFile error:", error);
    return { success: false, error: error.message };
  }
}

function getWatchedFolder() {
  return watchedFolder || DEFAULT_WATCH_PATH;
}

async function changeWatchedFolder(mainWindow) {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ["openDirectory"],
    title: "Select Folder to Watch",
  });
  if (!result.canceled && result.filePaths.length > 0) {
    watchedFolder = result.filePaths[0];
    startFileWatcher(mainWindow);
    return { success: true, folder: watchedFolder };
  }
  return { success: false };
}

module.exports = {
  startFileWatcher,
  organizeFile,
  getWatchedFolder,
  changeWatchedFolder,
  initQueue,
};
