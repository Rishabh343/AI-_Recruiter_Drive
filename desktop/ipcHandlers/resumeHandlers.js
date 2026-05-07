const resumeController = require("../controllers/resumeController");

function registerResumeHandlers(ipcMain) {
  ipcMain.handle("get-resumes", async (event, options={}) => {

    
    return resumeController.getAllResumes(options);
  });
  ipcMain.handle("get-resume", async (event, id) => {
    return resumeController.getResumeById(id);
  });
  ipcMain.handle("create-resume", async (event, data) => {
    return resumeController.createResume(data);
  });
  ipcMain.handle("upload-file-manual", async (event, uploadData) => {
    return resumeController.uploadFileManual(uploadData);
  });
  ipcMain.handle("update-resume", async (event, id, data) => {
    return resumeController.updateResume(id, data);
  });
  ipcMain.handle("delete-resume", async (event, id) => {
    return resumeController.deleteResume(id);
  });
  ipcMain.handle("search-resumes", async (event, keyword) => {
    return resumeController.searchResume(keyword);
  });
  ipcMain.handle("get-stats", async () => {
    return resumeController.getStats();
  });
}

module.exports = { registerResumeHandlers };
