// desktop/models/Category.js
// Corrected for SQLite (better-sqlite3)

const db = require("../database/db.js");

const category = {
  // Get all categories
  getAllServices() {
    try {
      const query = `SELECT * FROM categories ORDER BY name ASC`;

      // ✅ SQLite - returns all rows
      const result = db.prepare(query).all();
      return result;
    } catch (error) {
      console.error("Error in category.getAllServices:", error.message);
      throw error;
    }
  },

  // Get category by ID
  getByIdServices(id) {
    try {
      const query = `SELECT * FROM categories WHERE id = ?`;

      // ✅ SQLite - returns single row
      const result = db.prepare(query).get(id);
      return result;
    } catch (error) {
      console.error("Error in category.getByIdServices:", error.message);
      throw error;
    }
  },

  // Get category by name
  getByNameServices(name) {
    try {
      const query = `SELECT * FROM categories WHERE name = ?`;

      const result = db.prepare(query).get(name);
      return result;
    } catch (error) {
      console.error("Error in category.getByNameServices:", error.message);
      throw error;
    }
  },

  // Create new category
  createServices(name) {
    try {
      const query = `INSERT INTO categories (name) VALUES (?)`;

      // ✅ SQLite - run insert
      const result = db.prepare(query).run(name);

      // ✅ Return the newly created category
      return category.getByIdServices(result.lastInsertRowid);
    } catch (error) {
      // Handle duplicate category name error
      if (error.message.includes("UNIQUE constraint failed")) {
        throw new Error(`Category "${name}" already exists`);
      }
      console.error("Error in category.createServices:", error.message);
      throw error;
    }
  },

  // Update category
  updateServices(id, name) {
    try {
      const query = `UPDATE categories SET name = ? WHERE id = ?`;

      // ✅ SQLite - run update
      const result = db.prepare(query).run(name, id);

      if (result.changes === 0) {
        return null; // Category not found
      }

      // ✅ Return the updated category
      return category.getByIdServices(id);
    } catch (error) {
      console.error("Error in category.updateServices:", error.message);
      throw error;
    }
  },

  // Delete category
  deleteServices(id) {
    try {
      const query = `DELETE FROM categories WHERE id = ?`;

      // ✅ SQLite - run delete
      const result = db.prepare(query).run(id);

      return result.changes > 0; // Returns true if deleted
    } catch (error) {
      console.error("Error in category.deleteServices:", error.message);
      throw error;
    }
  },
};

module.exports = { category };
