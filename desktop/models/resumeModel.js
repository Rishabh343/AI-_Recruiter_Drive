// desktop/models/Resume.js
// Corrected for SQLite (better-sqlite3)

const db = require("../database/db.js");

const resumeElectron = {
  // Get all resumes with pagination and search
  // desktop/models/resumeModel.js

  getAllResumesServices(options = {}) {
    try {
      const { search = "", category = null, page = 1, limit = 10 } = options;

      // Calculate offset
      const offset = (page - 1) * limit;
      const searchPattern = `%${search}%`;

      // ============================================
      // MAIN QUERY WITH PAGINATION
      // ============================================
      let query = `
      SELECT r.*, c.name AS category_name 
      FROM resumes r 
      LEFT JOIN categories c ON r.category_id = c.id 
      WHERE r.is_active = 1
    `;
      const values = [];

      if (search) {
        query += ` AND (r.original_filename LIKE ? OR r.notes LIKE ?)`;
        values.push(searchPattern, searchPattern);
      }

      if (category) {
        query += ` AND r.category_id = ?`;
        values.push(category);
      }

      query += ` ORDER BY r.upload_date DESC LIMIT ? OFFSET ?`;
      values.push(limit, offset);

      // Execute main query
      const resumes = db.prepare(query).all(...values);

      // ============================================
      // COUNT QUERY FOR TOTAL (without pagination)
      // ============================================
      let countQuery = `SELECT COUNT(*) as total FROM resumes r WHERE r.is_active = 1`;
      const countValues = [];

      if (search) {
        countQuery += ` AND (r.original_filename LIKE ? OR r.notes LIKE ?)`;
        countValues.push(searchPattern, searchPattern);
      }

      if (category) {
        countQuery += ` AND r.category_id = ?`;
        countValues.push(category);
      }

      const totalResult = db.prepare(countQuery).get(...countValues);
      const total = totalResult.total;

      // ============================================
      // RETURN DATA WITH PAGINATION INFO
      // ============================================
      return {
        data: resumes,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: total,
          totalPages: Math.ceil(total / limit),
          hasNext: page * limit < total,
          hasPrev: page > 1,
        },
      };
    } catch (error) {
      console.log("Error in Resume.getAllServices", error.message);
      throw error;
    }
  },

  // Get single resume by ID
  getResumesByIdServices(id) {
    try {
      const query = `
        SELECT r.*, c.name as category_name 
        FROM resumes r 
        LEFT JOIN categories c ON r.category_id = c.id 
        WHERE r.id = ? AND r.is_active = 1
      `;

      // ✅ SQLite - get single row
      const result = db.prepare(query).get(id);
      return result;
    } catch (error) {
      console.log("Error in Resume.getResumesByIdServices", error.message);
      throw error;
    }
  },

  // Create new resume
  createResumeServices(resumeData) {
    try {
      const {
        original_filename,
        stored_filename,
        file_path,
        category_id,
        file_size,
        notes,
      } = resumeData;

      const query = `
        INSERT INTO resumes (original_filename, stored_filename, file_path, category_id, file_size, notes)
        VALUES (?, ?, ?, ?, ?, ?)
      `;

      // ✅ SQLite - run insert
      const result = db
        .prepare(query)
        .run(
          original_filename,
          stored_filename,
          file_path,
          category_id,
          file_size,
          notes || "",
        );

      // ✅ Return the newly created resume
      return this.getResumesByIdServices(result.lastInsertRowid);
    } catch (error) {
      console.log("Error in Resume.createResumeServices", error.message);
      throw error;
    }
  },

  // Update resume
  updateResumeServices(id, updateData) {
    try {
      const { category_id, notes } = updateData;

      const query = `
        UPDATE resumes 
        SET category_id = COALESCE(?, category_id),
            notes = COALESCE(?, notes)
        WHERE id = ? AND is_active = 1
      `;

      // ✅ SQLite - run update
      const result = db.prepare(query).run(category_id, notes, id);

      if (result.changes === 0) {
        return null; // No resume found or updated
      }

      // ✅ Return the updated resume
      return this.getResumesByIdServices(id);
    } catch (error) {
      console.log("Error in Resume.updateResumeServices", error.message);
      throw error;
    }
  },
  //get file path before delete

  //get resume file path
  // getResumeWithFilePath(id) {
  //   try {
  //     const query = `SELECT* FROM resumes WHERE id=? AND is_active = 1`;
  //     const result = db.prepare(query).get(id);
  //     return result;
  //   } catch (error) {
  //     console.log("error in Resume.getResumeWithFilePath", error.message);
  //     throw error;
  //   }
  // },

  // Delete resume (soft delete)
  deleteResumeServices(id) {
    try {
      const resume = this.getResumesByIdServices(id);
      if (!resume) {
        return { success: false, message: "Resume not found" };
      }

      const query = `
        UPDATE resumes 
        SET is_active = 0 
        WHERE id = ? AND is_active = 1
      `;

      const result = db.prepare(query).run(id);
      return {
        success: result.changes > 0,
        file_path: resume.file_path,
        originalName: resume.original_filename,
      };
    } catch (error) {
      console.log("Error in Resume.deleteResumeServices", error.message);
      throw error;
    }
  },

  // Search resumes by keyword
  searchResumeServices(q) {
    try {
      const searchPattern = `%${q}%`;
      const query = `
        SELECT r.*, c.name AS category_name 
        FROM resumes r 
        LEFT JOIN categories c ON r.category_id = c.id 
        WHERE r.is_active = 1 
        AND (r.original_filename LIKE ? OR r.notes LIKE ?) 
        ORDER BY r.upload_date DESC
      `;

      // ✅ SQLite - two placeholders need two values
      const result = db.prepare(query).all(searchPattern, searchPattern);
      return result;
    } catch (error) {
      console.log("Error in Resume.searchResumeServices", error.message);
      throw error;
    }
  },

  // Get dashboard statistics
  getStatsServices() {
    try {
      // Total resumes count
      const total = db
        .prepare(
          `
        SELECT COUNT(*) as count FROM resumes WHERE is_active = 1
      `,
        )
        .get();

      // Category breakdown
      const byCategory = db
        .prepare(
          `
        SELECT c.name, COUNT(r.id) as count
        FROM categories c
        LEFT JOIN resumes r ON r.category_id = c.id AND r.is_active = 1
        GROUP BY c.id, c.name
        ORDER BY count DESC
      `,
        )
        .all();

      // Recent 5 uploads
      const recent = db
        .prepare(
          `
        SELECT r.*, c.name as category_name
        FROM resumes r
        LEFT JOIN categories c ON r.category_id = c.id
        WHERE r.is_active = 1
        ORDER BY r.upload_date DESC
        LIMIT 5
      `,
        )
        .all();

      return {
        total: total.count,
        byCategory: byCategory,
        recent: recent,
      };
    } catch (error) {
      console.log("Error in Resume.getStatsServices", error.message);
      throw error;
    }
  },
  getByFilePath(filePath) {
    try {
      const query = `SELECT * FROM resumes WHERE file_path=? AND is_active=1`;
      return db.prepare(query).get(filePath);
    } catch (error) {
      console.log("Error in Resume.getByfilePath", error.message);
      throw error;
    }
  },
};

module.exports = {
  resumeElectron,
  resume: resumeElectron,
};
