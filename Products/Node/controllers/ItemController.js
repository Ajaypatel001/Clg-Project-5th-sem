// controllers/ItemController.js
const ItemService = require('../services/ItemService');

class ItemController {
    static async createItem(req, res) {
        try {
            const itemData = req.body;
            const itemId = await ItemService.createItem(itemData);  // Use createItem instead of addItem
            res.status(201).json({ message: 'Item added successfully', itemId });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: error.message });
        }
    }

    static async getItems(req, res) {
        try {
            const items = await ItemService.getAllItems();
            res.status(200).json(items);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: error.message });
        }
    }

    static async getItem(req, res) {
        try {
            const { id } = req.params;
            const item = await ItemService.getItemById(id);
            if (!item) {
                return res.status(404).json({ message: 'Item not found' });
            }
            res.status(200).json(item);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: error.message });
        }
    }

    static async updateItem(req, res) {
        try {
            const { id } = req.params;
            const updatedItemData = req.body;
            const affectedRows = await ItemService.updateItem(id, updatedItemData);
            if (affectedRows === 0) {
                return res.status(404).json({ message: 'Item not found' });
            }
            res.status(200).json({ message: 'Item updated successfully' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: error.message });
        }
    }

    static async deleteItem(req, res) {
        try {
            const { id } = req.params;
            const affectedRows = await ItemService.deleteItem(id);
            if (affectedRows === 0) {
                return res.status(404).json({ message: 'Item not found' });
            }
            res.status(200).json({ message: 'Item deleted successfully' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: error.message });
        }
    }
}

module.exports = ItemController;
