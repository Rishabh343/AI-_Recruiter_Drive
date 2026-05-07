const Database = require("better-sqlite3");
const path = require("path");
const { app } = require("electron");

// ✅ Fixed: "resumes.db" (plural) to match table name
const dbPath = path.join(app.getPath("userData"), "resumes.db");
console.log(`Database location: ${dbPath}`);

// Create connection
const db = new Database(dbPath);
db.pragma("foreign_keys = ON");

// Initialize tables
function initializeDatabase() {
  // Categories table
  db.exec(`
        CREATE TABLE IF NOT EXISTS categories (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT UNIQUE NOT NULL,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    `);

  // Resumes table
  db.exec(`
        CREATE TABLE IF NOT EXISTS resumes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            original_filename TEXT NOT NULL,
            stored_filename TEXT NOT NULL UNIQUE,
            file_path TEXT NOT NULL,
            category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
            file_size INTEGER,
            notes TEXT,
            upload_date TEXT DEFAULT CURRENT_TIMESTAMP,
            is_active INTEGER DEFAULT 1
        )
    `);

  // Indexes for performance
  db.exec(`
        CREATE INDEX IF NOT EXISTS idx_resumes_category ON resumes(category_id);
        CREATE INDEX IF NOT EXISTS idx_resumes_upload_date ON resumes(upload_date DESC)
    `);

  // Insert default categories if empty
  const count = db.prepare("SELECT COUNT(*) as count FROM categories").get();
  if (count.count === 0) {
    const insert = db.prepare("INSERT INTO categories(name) VALUES(?)");
    const categories = [
      "Software Engineer", // ✅ Capitalized properly
      "Data Scientist",
      "Project Manager",
      "DevOps Engineer",
      "UI/UX Designer",
    ];

    for (const name of categories) {
      insert.run(name);
    }
    console.log("Default categories inserted");
  }

  console.log("Database initialized");
}

initializeDatabase();

module.exports = db;
