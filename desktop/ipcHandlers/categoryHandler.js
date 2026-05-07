const categoryController = require("../controllers/categoryController");

function registerCategoryHandlers(ipcMain) {
  ipcMain.handle("get-categories", async () => {
    return categoryController.getAllCategories();
  });
  ipcMain.handle("create-category", async (event, name) => {
    return categoryController.createCategory(name);
  });
  ipcMain.handle("update-category", async (event, id, name) => {
    return categoryController.updateCategory(id, name);
  });
  ipcMain.handle("delete-category", async (event, id) => {
    return categoryController.deleteCategory(id);
  });
}

module.exports = { registerCategoryHandlers };
