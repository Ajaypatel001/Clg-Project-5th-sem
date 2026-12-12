const express = require("express");
const router = express.Router();
const db = require("../config/db");

// Get all blogs
router.get("/viewblogs", (req, res) => {
  const query = `
    SELECT 
      blog.blog_id, 
      blog.title, 
      authors.author_name, 
      categories.category_name,
      blog.likes  /* Add likes in the result */
    FROM blogs blog
    INNER JOIN authors ON blog.author_id = authors.author_id
    INNER JOIN categories ON blog.category_id = categories.category_id
  `;
  db.query(query, (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).json({ error: "Database error" });
    }
    res.status(200).json(result);
  });
});

// Like a blog
router.post("/like/:blog_id", (req, res) => {
  const { blog_id } = req.params;

  // Increment the likes for the given blog_id
  const query = `
    UPDATE blogs 
    SET likes = likes + 1 
    WHERE blog_id = ?
  `;
  db.query(query, [blog_id], (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).json({ error: "Database error while liking the blog" });
    }
    if (result.affectedRows > 0) {
      return res.status(200).json({ message: "Blog liked successfully!" });
    } else {
      return res.status(404).json({ error: "Blog not found" });
    }
  });
});

// Get blog by ID
router.get("/viewblogs/:blog_id", (req, res) => {
  const id = req.params.blog_id;
  const query = `
    SELECT 
      blog.title, 
      blog.content, 
      blog.date, 
      blog.tags, 
      authors.author_name, 
      categories.category_name,
      blog.likes  /* Add likes in the result */
    FROM blogs blog
    INNER JOIN authors ON blog.author_id = authors.author_id
    INNER JOIN categories ON blog.category_id = categories.category_id
    WHERE blog.blog_id = ?
  `;
  db.query(query, [id], (err, result) => {
    if (err) {
      return res.status(500).json({ error: "Database error" });
    }
    res.status(200).json(result[0]);
  });
});

// Get blogs by author ID
router.get("/viewblogs/authors/:author_id", (req, res) => {
  const { author_id } = req.params;
  const query = `
    SELECT 
      blogs.*, 
      authors.author_name, 
      categories.category_name 
    FROM blogs 
    INNER JOIN authors ON blogs.author_id = authors.author_id 
    INNER JOIN categories ON blogs.category_id = categories.category_id 
    WHERE blogs.author_id = ?
  `;
  db.query(query, [author_id], (err, result) => {
    if (err) {
      return res.status(500).json({ error: "Database error" });
    }
    res.status(200).json(result);
  });
});

// Get blogs by category ID
router.get("/viewblogs/categories/:category_id", (req, res) => {
  const { category_id } = req.params;
  const query = `
    SELECT 
      blogs.*, 
      categories.category_name 
    FROM blogs 
    INNER JOIN categories ON blogs.category_id = categories.category_id 
    WHERE blogs.category_id = ?
  `;
  db.query(query, [category_id], (err, result) => {
    if (err) {
      return res.status(500).json({ error: "Database error" });
    }
    res.status(200).json(result);
  });
});

// Add new blog
router.post("/addblog", (req, res) => {
  const { title, content, date, tags, author_id, category_id } = req.body;

  // Validate required fields
  if (!title || !content || !author_id || !category_id) {
    return res.status(400).json({ error: "All required fields must be filled" });
  }

  const query = `
    INSERT INTO blogs (title, content, date, tags, author_id, category_id)
    VALUES (?, ?, ?, ?, ?, ?)
  `;
  const values = [title, content, date || new Date(), tags || null, author_id, category_id];

  db.query(query, values, (err, result) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ error: "Failed to add blog" });
    }
    res.status(201).json({ success: true, message: "Blog added successfully", blogId: result.insertId });
  });
});

module.exports = router;
