// models/Category.js
const db = require("../config/db");

class Category {
    // Create a new category
    static async create({ Category_name }) {
        const [result] = await db.execute(
            'INSERT INTO Category (Category_name) VALUES (?)',
            [Category_name]
        );
        return result.insertId;
    }

    // Get all categories
    static async getAll() {
        const [result] = await db.execute('SELECT * FROM Category');
        return result;
    }

    // Find category by id
    static async findById(id) {
        const [result] = await db.execute(
            'SELECT * FROM Category WHERE id = ?',
            [id]
        );
        return result[0];
    }

    // Update category by id
    static async update(id, { Category_name }) {
        const [result] = await db.execute(
            'UPDATE Category SET Category_name = ? WHERE id = ?',
            [Category_name, id]
        );
        return result.affectedRows;
    }

    // Delete category by id
    static async deleteById(id) {
        const [result] = await db.execute(
            'DELETE FROM Category WHERE id = ?',
            [id]
        );
        return result.affectedRows;
    }
}

module.exports = Category;
