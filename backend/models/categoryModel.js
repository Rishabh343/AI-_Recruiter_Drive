import pool from "../config/db.js";

const category = {
  async getAllServices() {
    try {
      // const result= await db.query('')
      const result = await pool.query(
        "SELECT *FROM categories ORDER BY name ASC",
      );
      return result.rows;
    } catch (error) {
      console.error("error in category.getAll:error.message");
      throw error;
    }
  },
  async getByIdServices(id) {
    try {
      // const result= await db.query('')
      const result = await pool.query("SELECT *FROM categories WHERE id=$1", [
        id,
      ]);
      return result.rows[0];
    } catch (error) {
      console.error("error in category.getById:error.message");
      throw error;
    }
  },
  async createServices(name) {
    try {
      // const result= await db.query('')
      const result = await pool.query(
        "INSERT INTO categories (name) VALUES($1) RETURNING *",
        [name],
      );
      return result.rows[0];
    } catch (error) {
      console.error("error in category.create:error.message");
      throw error;
    }
  },
  // async updateServices(id, name) {
  //   try {
  //     // const result= await db.query('')
  //     const result = await pool.query(
  //       "UPDATE categories SET name=$1 WHERE id=$2 RETURNING *",
  //       [name, id],
  //     );
  //     return result.rows[0];
  //   } catch (error) {
  //     console.error("error in category.update:error.message");
  //     throw error;
  //   }
  // },
  async deleteServices(id) {
    try {
      await pool.query("BEGIN");
      await pool.query(
        "UPDATE resume SET category_id = NULL WHERE category_id = $1",
        [id],
      );
      const result = await pool.query(
        "DELETE FROM categories WHERE id=$1 RETURNING id",
        [id],
      );
      await pool.query("COMMIT");
      return result.rows[0];
    } catch (error) {
      await pool.query("ROLLBACK");
      console.error("error in category.deleteServices", error.message);
      throw error;
    }
  },
};
// module.exports=category;
export { category };
