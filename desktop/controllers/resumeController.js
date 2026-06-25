// desktop/controllers/resumeController.js
// For Electron desktop app (no Express)

const fs = require("fs").promises;
const path = require("path");
const os = require("os");
const { resume } = require("../models/resumeModel.js");
const { category } = require("../models/categoryModel.js");
const resumeModel = require("../models/resumeModel.js");

const resumeController = {
  // Get all resumes
  getAllResumes: (options = {}) => {
    try {
      const {
        search = "",
        category: categoryId = null,
        page = 1,
        limit = 10,
      } = options;
      const result = resume.getAllResumesServices({
        search,
        category: categoryId,
        page,
        limit,
      });

      return {
        success: true,
        message: "Resumes fetched successfully",               
        data: result.data,
        pagination: result.pagination,
      };

    } catch (error) {
      console.error("Error in getAllResumes:", error.message);
      return {
        success: false,
        message: error.message,
        data: null,
        pagination: null,
      };
    }
  },

  // Get single resume by ID
  getResumeById: (id) => {
    try {
      const result = resume.getResumesByIdServices(id);

      if (!result) {
        return {
          success: false,
          message: "Resume not found",
          data: null,
        };
      }

      return {
        success: true,
        message: "Resume fetched successfully",
        data: result,
      };
    } catch (error) {
      console.error("Error in getResumeById:", error.message);
      return {
        success: false,
        message: error.message,
        data: null,
      };
    }
  },

  // Create/Upload resume (called after file is moved)
  createResume: (resumeData) => {
    try {
      // Validate required fields
      if (!resumeData.original_filename || !resumeData.file_path) {
        throw new Error("Missing required fields: filename and file path");
      }

      const result = resume.createResumeServices(resumeData);

      return {
        success: true,
        message: "Resume saved successfully",
        data: result,
      };
    } catch (error) {
      console.error("Error in createResume:", error.message);
      return {
        success: false,
        message: error.message,
        data: null,
      };
    }
  },
// --------------------------------------------------
//has to be reviewed 
// --------------------------------------------------


  // Upload file manually from frontend
  uploadFileManual: async (uploadData) => {
    try {
      const { filename, category_id, notes, fileData } = uploadData;

      if (!filename || !fileData) {
        return {
          success: false,
          message: "Missing filename or file data",
          data: null,
        };
      }

      // Create uploads directory if it doesn't exist
      const uploadsDir = path.join(os.homedir(), "AI_Recruiter", "uploads");
      await fs.mkdir(uploadsDir, { recursive: true });

      // Generate unique filename with timestamp
      const timestamp = Date.now();
      const ext = path.extname(filename);
      const nameWithoutExt = path.basename(filename, ext);
      const storedFilename = `${nameWithoutExt}_${timestamp}${ext}`;
      const filePath = path.join(uploadsDir, storedFilename);

      // Decode base64 and save file
      const buffer = Buffer.from(fileData, "base64");
      await fs.writeFile(filePath, buffer);

      // Get file stats
      const stats = await fs.stat(filePath);

      // Create resume record
      const resumeData = {
        original_filename: filename,
        stored_filename: storedFilename,
        file_path: filePath,
        category_id: category_id || null,
        file_size: stats.size,
        notes: notes || "",
      };

      const result = resume.createResumeServices(resumeData);

      return {
        success: true,
        message: "File uploaded successfully",
        data: result,
      };
    } catch (error) {
      console.error("Error in uploadFileManual:", error.message);
      return {
        success: false,
        message: error.message,
        data: null,
      };
    }
  },

  // Update resume (category, notes)
  updateResume: (id, updateData) => {
    try {
      const { category_id, notes } = updateData;

      // Validate category exists if provided
      if (category_id) {
        const categoryExists = category.getByIdServices(category_id);
        if (!categoryExists) {
          return {
            success: false,
            message: "Category not found",
            data: null,
          };
        }
      }

      const updated = resume.updateResumeServices(id, { category_id, notes });

      if (!updated) {
        return {
          success: false,
          message: "Resume not found",
          data: null,
        };
      }

      return {
        success: true,
        message: "Resume updated successfully",
        data: updated,
      };
    } catch (error) {
      console.error("Error in updateResume:", error.message);
      return {
        success: false,
        message: error.message,
        data: null,
      };
    }
  },

  // Delete resume (soft delete)
  deleteResume: (id) => {
    try {
      // Check if resume exists
      const existingResume = resume.getResumesByIdServices(id);
      if (!existingResume) {
        return {
          success: false,
          message: "Resume not found",
          data: null,
        };
      }

      const result = resume.deleteResumeServices(id);
      if (result.success && result.filePath) {
        try {
          fs.unlink(result.file_path);
        } catch (fileError) {
          console.log(`Failed to delete file:${result.file_path}`, fileError);
        }
      }

      return {
        success: true,
        message: "Resume deleted successfully",
        data: existingResume,
      };
    } catch (error) {
      console.error("Error in deleteResume:", error.message);
      return {
        success: false,
        message: error.message,
        data: null,
      };
    }
  },

  // Search resumes by keyword
  searchResume: (keyword) => {
    try {
      if (!keyword || keyword.trim() === "") {
        return {
          success: false,
          message: "Please provide search query",
          data: [],
        };
      }

      const results = resume.searchResumeServices(keyword);

      return {
        success: true,
        count: results.length,
        data: results,
      };
    } catch (error) {
      console.error("Error in searchResume:", error.message);
      return {
        success: false,
        message: error.message,
        data: [],
      };
    }
  },

  // Get dashboard statistics
  getStats: () => {
    try {
      const stats = resume.getStatsServices();

      return {
        success: true,
        data: stats,
      };
    } catch (error) {
      console.error("Error in getStats:", error.message);
      return {
        success: false,
        message: error.message,
        data: null,
      };
    }
  },
};

module.exports = resumeController;
