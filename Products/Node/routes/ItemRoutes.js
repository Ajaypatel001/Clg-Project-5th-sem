// routes/ItemRoutes.js
const express = require('express');
const ItemController = require('../controllers/ItemController');

const router = express.Router();

// Routes
router.post('/create', ItemController.createItem); // Create item
router.get('/view', ItemController.getItems); // View all items
router.get('/view/:id', ItemController.getItem); // View specific item
router.put('/update/:id', ItemController.updateItem); // Update item
router.delete('/view/:id', ItemController.deleteItem); // Delete item

module.exports = router;

//http://localhost:3000/api/category/view/1
