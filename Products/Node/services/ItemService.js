// services/ItemService.js
const Item = require('../models/Item');

class ItemService {
    // Create a new item
    static async createItem(itemData) {
        try {
            const { AddItems_name, description, price, category, image_url, item_condition, user_id } = itemData;

            // Validation (optional: can use joi/validator)
            if (!AddItems_name || !price || !user_id) {
                throw new Error('AddItems_name, price, and user_id are required');
            }

            return await Item.createItem({
                AddItems_name,
                description,
                price,
                category,
                image_url,
                item_condition,
                user_id
            });  // Pass itemData object to createItem
        } catch (error) {
            console.error('Error in createItem:', error.message);
            throw new Error('Error adding item: ' + error.message);
        }
    }

    // Get all items
    static async getAllItems() {
        try {
            return await Item.getItems();
        } catch (error) {
            console.error('Error in getAllItems:', error.message);
            throw new Error('Error fetching items: ' + error.message);
        }
    }

    // Get a single item by ID
    static async getItemById(id) {
        try {
            if (!id) {
                throw new Error('ID is required');
            }

            const item = await Item.getItemById(id);
            if (!item) {
                throw new Error(`Item with ID ${id} not found`);
            }

            return item;
        } catch (error) {
            console.error('Error in getItemById:', error.message);
            throw new Error('Error fetching item: ' + error.message);
        }
    }

    // Update an existing item
    static async updateItem(id, itemData) {
        try {
            const { AddItems_name, description, price, category, image_url, item_condition } = itemData;

            if (!id) {
                throw new Error('ID is required');
            }

            // Validate required fields
            if (!AddItems_name || !price) {
                throw new Error('AddItems_name and price are required for update');
            }

            return await Item.updateItem(id, {
                AddItems_name,
                description,
                price,
                category,
                image_url,
                item_condition,
            });
        } catch (error) {
            console.error('Error in updateItem:', error.message);
            throw new Error('Error updating item: ' + error.message);
        }
    }

    // Delete an item
    static async deleteItem(id) {
        try {
            if (!id) {
                throw new Error('ID is required');
            }

            const result = await Item.deleteItem(id);
            if (!result) {
                throw new Error(`Item with ID ${id} not found`);
            }

            return result;
        } catch (error) {
            console.error('Error in deleteItem:', error.message);
            throw new Error('Error deleting item: ' + error.message);
        }
    }
}

module.exports = ItemService;
