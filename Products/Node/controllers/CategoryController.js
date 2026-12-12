// controllers/CategoryController.js
const CategoryService = require('../services/CategoryService');


class CategoryController {
    // Create a new category
    static async createCategory(req, res) {
        try {
            const { Category_name } = req.body;
            const categoryId = await CategoryService.createCategory({ Category_name });
            res.status(201).json({ message: "Category created successfully", categoryId });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    // Get all categories
    static async getCategories(req, res) {
        try {
            const categories = await CategoryService.getCategories();
            res.status(200).json({ categories });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    // Get category by ID
    static async getCategoryById(req, res) {
        try {
            const { id } = req.params;
            const category = await CategoryService.getCategoryById(id);
            res.status(200).json({ category });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    // Update category by ID
    static async updateCategory(req, res) {
        try {
            const { id } = req.params;
            const { Category_name } = req.body;
            const result = await CategoryService.updateCategory(id, { Category_name });
            if (result) {
                res.status(200).json({ message: "Category updated successfully" });
            } else {
                res.status(404).json({ message: "Category not found" });
            }
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    // Delete category by ID
    static async deleteCategory(req, res) {
        try {
            const { id } = req.params;
            const result = await CategoryService.deleteCategory(id);
            if (result) {
                res.status(200).json({ message: "Category deleted successfully" });
            } else {
                res.status(404).json({ message: "Category not found" });
            }
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }
}

module.exports = CategoryController;
