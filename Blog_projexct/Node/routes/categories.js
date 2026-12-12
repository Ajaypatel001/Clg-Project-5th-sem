const express = require("express");
const router = express.Router();
const db = require("../config/db");

// Get all categories
router.get("/viewcategories", (req, res) => {
  const query = "SELECT * FROM categories";
  db.query(query, (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).json({ error: "Database error" });
    }
    res.status(200).json(result);
  });
});

// Get a category by ID
router.get("/viewcategories/:category_id", (req, res) => {
  const id = req.params.category_id;
  const cmd = "SELECT * FROM categories WHERE category_id = ?";
  db.query(cmd, id, (err, result) => {
    if (err) {
      return res.status(500).json({ error: err });
    }
    res.status(200).json(result[0]);
  });
});

// Add a new category
router.post("/addcategory", (req, res) => {
  const { category_name } = req.body;

  // Check if the category_name is provided
  if (!category_name) {
    return res.status(400).json({ error: "Category name is required" });
  }

  const cmd = "INSERT INTO categories (category_name) VALUES (?)";
  db.query(cmd, [category_name], (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).json({ error: "Database error" });
    }
    res.status(201).json({ message: "Category added successfully", result });
  });
});

module.exports = router;
