// models/Item.js
const db = require("../config/db");

class Item {
    // Create a new item
    static async createItem({ AddItems_name, description, price, category, image_url, item_condition, user_id }) {
        const [result] = await db.execute(
            `INSERT INTO Items (Items_name, description, price, category, image_url, item_condition, user_id)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [AddItems_name, description, price, category, image_url, item_condition, user_id]
        );
        return result.insertId;
    }

    // Get all items
    static async getItems() {
        const [result] = await db.execute('SELECT * FROM Items');
        return result;
    }

    // Find item by id
    static async getItemById(id) {
        const [result] = await db.execute(
            'SELECT * FROM Items WHERE id = ?',
            [id]
        );
        return result[0];
    }

    // Update an item by id
    static async updateItem(id, { AddItems_name, description, price, category, image_url, item_condition }) {
        const [result] = await db.execute(
            `UPDATE Items
            SET Items_name = ?, description = ?, price = ?, category = ?, image_url = ?, item_condition = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?`,
            [AddItems_name, description, price, category, image_url, item_condition, id]
        );
        return result.affectedRows;
    }

    // Delete an item by id
    static async deleteItem(id) {
        const [result] = await db.execute(
            'DELETE FROM Items WHERE id = ?',
            [id]
        );
        return result.affectedRows;
    }
}

module.exports = Item;
