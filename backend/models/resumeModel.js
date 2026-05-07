import pool from "../config/db.js";

export const resume = {
  async getAllResumesServices(options = {}) {
    try {
      const { page = 1, limit = 20, search = "", category = null } = options;
      // Calculate offset for pagination
      // Example: page 2 with limit 20 = offset 20 (skip first 20 records)
      const offset=(page-1)*limit;
      let query =
        "SELECT r.*,c.name AS category_name FROM resume r LEFT JOIN categories c ON r.category_id=c.id WHERE r.is_active=true";
      const values = [];
      if (search) {
        values.push(`%${search}%`);
        query += ` AND (r.original_filename ILIKE $${values.length} OR r.notes ILIKE $${values.length})`;
      }
      if (category) {
        values.push(category);
        query += ` AND r.category_id = $${values.length}`;
      }
      query += " ORDER BY r.upload_date DESC";
      const result = await pool.query(query, values);
      return result.rows;
    } catch (error) {
      console.log("Error in Resume.getAllServices", error.message);
      throw error;
    }
  },
  async getResumesByIdServices(id) {
    try {
      const result = await pool.query(
        "SELECT r.*, c.name as category_name FROM resume r LEFT JOIN categories c ON r.category_id = c.id WHERE r.id = $1 AND r.is_active = true",
        [id],
      );

      return result.rows[0];
    } catch (error) {
      console.log("Error in Resume.getAllByIdServices", error.message);
      throw error;
    }
  },
  async createResumeServices(resmumeData) {
    try {
      const {
        original_filename,
        stored_filename,
        file_path,
        category_id,
        file_size,
        notes,
      } = resmumeData;
      const result = await pool.query(
        "INSERT INTO resume(original_filename,stored_filename,file_path,category_id,file_size,notes)VALUES($1,$2,$3,$4,$5,$6) RETURNING*",
        [
          original_filename,
          stored_filename,
          file_path,
          category_id,
          file_size,
          notes,
        ],
      );

      return result.rows[0];
    } catch (error) {
      console.log("Error in Resume.createServices", error.message);
      throw error;
    }
  },
  async updateResumeServices(id, updateData) {
    try {
      const { category_id, notes } = updateData;
      const result = await pool.query(
        "UPDATE resume SET category_id = COALESCE($1,category_id), notes=COALESCE($2,notes) WHERE id=$3 AND is_active=true RETURNING*",
        [category_id, notes, id],
      );

      return result.rows[0];
    } catch (error) {
      console.log("Error in Resume.updateServices", error.message);
      throw error;
    }
  },
  async deleteResumeServices(id) {
    try {
      const result = await pool.query(
        "UPDATE resume SET is_active=false WHERE id=$1 AND is_active=true RETURNING id",
        [id],
      );

      return result.rows[0];
    } catch (error) {
      console.log("Error in Resume.deleteServices", error.message);
      throw error;
    }
  },
  async searchResumeServices(q) {
    try {
      const searchPattern = `%${q}%`;
      const result = await pool.query(
        "SELECT r.*,c.name AS category_name FROM resume r LEFT JOIN categories c ON r.category_id=c.id WHERE r.is_active=true AND (r.original_filename ILIKE $1 OR r.notes ILIKE $1) ORDER BY r.upload_date DESC",
        [searchPattern],
      );

      return result.rows;
    } catch (error) {
      console.log("Error in Resume.searchServices", error.message);
      throw error;
    }
  },
  //getStats is pending for dahboard visible , 5 recents resume uploaded,total count of resume
};
