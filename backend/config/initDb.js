// import pool from './config/db.js';

// async function initializeDatabase() {
//   try {
//     console.log('Initializing PostgreSQL database...');

//     // Create categories table
//     await pool.query(`
//       CREATE TABLE IF NOT EXISTS categories (
//         id SERIAL PRIMARY KEY,
//         name VARCHAR(255) NOT NULL UNIQUE,
//         created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
//       )
//     `);
//     console.log('✓ Categories table created/verified');

//     // Create resume table
//     await pool.query(`
//       CREATE TABLE IF NOT EXISTS resume (
//         id SERIAL PRIMARY KEY,
//         original_filename VARCHAR(255) NOT NULL,
//         stored_filename VARCHAR(255) NOT NULL UNIQUE,
//         file_path TEXT NOT NULL,
//         category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
//         file_size INTEGER,
//         notes TEXT,
//         upload_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//         is_active BOOLEAN DEFAULT TRUE
//       )
//     `);
//     console.log('✓ Resume table created/verified');

//     // Create indexes
//     await pool.query(`
//       CREATE INDEX IF NOT EXISTS idx_resumes_category ON resume(category_id)
//     `);
//     await pool.query(`
//       CREATE INDEX IF NOT EXISTS idx_resumes_upload_date ON resume(upload_date DESC)
//     `);
//     await pool.query(`
//       CREATE INDEX IF NOT EXISTS idx_resumes_filename ON resume(original_filename)
//     `);
//     console.log('✓ Indexes created/verified');

//     // Insert default categories
//     const defaultCategories = [
//       'Software Engineer',
//       'Data Scientist',
//       'Project Manager',
//       'DevOps Engineer',
//       'UI/UX Designer',
//       'Frontend Developer',
//       'Backend Developer',
//       'Full Stack Developer',
//       'Mobile Developer',
//       'QA Engineer'
//     ];

//     for (const category of defaultCategories) {
//       await pool.query(
//         'INSERT INTO categories (name) VALUES ($1) ON CONFLICT (name) DO NOTHING',
//         [category]
//       );
//     }
//     console.log('✓ Default categories inserted');

//     console.log('Database initialization completed successfully!');
//   } catch (error) {
//     console.error('Error initializing database:', error.message);
//     throw error;
//   }
// }

// export default initializeDatabase;
