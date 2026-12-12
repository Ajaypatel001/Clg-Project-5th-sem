const express = require("express");
const bcrypt = require("bcrypt");  // Password hashing ke liye
const router = express.Router();
const db = require("../config/db");

// Get all users
router.get("/viewusers", (req, res) => {
  const query = "SELECT * FROM users";
  db.query(query, (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).json({ error: "Database error" });
    }
    res.status(200).json(result);
  });
});

// Get a specific user by ID
router.get("/viewuser/:user_id", (req, res) => {
  const userId = req.params.user_id;
  const query = "SELECT * FROM users WHERE user_id = ?";
  db.query(query, [userId], (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).json({ error: "Database error" });
    }
    if (result.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }
    res.status(200).json(result[0]);
  });
});

// Create a new user with hashed password (Registration)
router.post("/adduser", async (req, res) => {
  const { username, email, password } = req.body;

  // Hash the password before storing it in the database
  try {
    const hashedPassword = await bcrypt.hash(password, 10); // Hashing the password with salt rounds of 10
    const query = "INSERT INTO users (username, email, password) VALUES (?, ?, ?)";
    
    db.query(query, [username, email, hashedPassword], (err, result) => {
      if (err) {
        console.log(err);
        return res.status(500).json({ error: "Error creating user" });
      }
      res.status(201).json({ message: "User created successfully", userId: result.insertId });
    });
  } catch (err) {
    console.error("Error hashing password:", err);
    return res.status(500).json({ error: "Error hashing password" });
  }
});

// User Login (Authentication)
router.post("/login", async (req, res) => {
  const { username, password } = req.body;

  // Check if user exists
  const query = "SELECT * FROM users WHERE username = ?";
  db.query(query, [username], async (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).json({ error: "Database error" });
    }

    if (result.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    // Compare the entered password with the stored hashed password
    const user = result[0];
    const passwordMatch = await bcrypt.compare(password, user.password);

    if (passwordMatch) {
      // Successful login
      res.status(200).json({ message: "Login successful" });
    } else {
      // Incorrect password
      res.status(401).json({ error: "Incorrect password" });
    }
  });
});

module.exports = router;
