// desktop/controllers/categoryController.js
// For Electron desktop app (no Express)

const { category } = require("../models/categoryModel.js");

const categoryController = {
  // Get all categories
  getAllCategories: () => {
    try {
      const categories = category.getAllServices();
      return {
        success: true,
        message: "All categories fetched successfully",
        count: categories.length,
        data: categories,
      };
    } catch (error) {
      console.error("Error in getAllCategories:", error.message);
      return {
        success: false,
        message: error.message,
        data: null,
      };
    }
  },

  // Create new category
  createCategory: (name) => {
    try {
      if (!name || name.trim() === "") {
        throw new Error("Please provide category name");
      }
      
      const newCategory = category.createServices(name.trim());

      return {
        success: true,
        message: "Category created successfully",
        data: newCategory,
      };
    } catch (error) {
      console.error("Error in createCategory:", error.message);
      return {
        success: false,
        message: error.message,
        data: null,
      };
    }
  },

  // Update category
  updateCategory: (id, name) => {
    try {
      if (!name || name.trim() === "") {
        throw new Error("Please provide category name");
      }

      const updatedCategory = category.updateServices(id, name.trim());

      if (!updatedCategory) {
        return {
          success: false,
          message: "Category not found",
          data: null,
        };
      }

      return {
        success: true,
        message: "Category updated successfully",
        data: updatedCategory,
      };
    } catch (error) {
      console.error("Error in updateCategory:", error.message);
      return {
        success: false,
        message: error.message,
        data: null,
      };
    }
  },

  // Delete category
  deleteCategory: (id) => {
    try {
      const deleted = category.deleteServices(id);

      if (!deleted) {
        return {
          success: false,
          message: "Category not found",
          data: null,
        };
      }

      return {
        success: true,
        message: "Category deleted successfully",
        data: null,
      };
    } catch (error) {
      console.error("Error in deleteCategory:", error.message);
      return {
        success: false,
        message: error.message,
        data: null,
      };
    }
  },
};

module.exports = categoryController;
