//routes\categoryRoutes.js
const express = require("express");
//const userMiddleware = require("../Middleware/userMiddleware");
const CategoryController = require("../controllers/CategoryController");

const router = express.Router();

router.post("/create", CategoryController.createCategory); // Create category
router.get("/view", CategoryController.getCategories); // Get all categories
router.get("/view:id", CategoryController.getCategoryById); // Get category by ID
router.put("/view:id", CategoryController.updateCategory); // Update category by ID
//router.delete("/view:id", userMiddleware, CategoryController.deleteCategory); // Delete category by ID

module.exports = router;
