// services/CategoryService.js
const Category = require("../models/Category");

class CategoryService {
    // Create a new category
    static async createCategory({ Category_name }) {
        const categoryId = await Category.create({ Category_name });
        return categoryId;
    }

    // Get all categories
    static async getCategories() {
        const categories = await Category.getAll();
        return categories;
    }

    // Get category by ID
    static async getCategoryById(id) {
        const category = await Category.findById(id);
        return category;
    }

    // Update category by ID
    static async updateCategory(id, { Category_name }) {
        const result = await Category.update(id, { Category_name });
        return result;
    }

    // Delete category by ID
    static async deleteCategory(id) {
        const result = await Category.deleteById(id);
        return result;
    }
}

module.exports = CategoryService;
