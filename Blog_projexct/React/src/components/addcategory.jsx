import React, { useState } from "react";
import axios from "axios";
import "./AddCategory.css"; // Optional CSS file for styling

const AddCategory = () => {
  const [categoryName, setCategoryName] = useState("");
  const [message, setMessage] = useState("");

  const handleAddCategory = async (e) => {
    e.preventDefault();

    if (!categoryName.trim()) {
      setMessage("Category name cannot be empty.");
      return;
    }

    try {
      const response = await axios.post("http://localhost:3000/api/categories/addcategory", {
        category_name: categoryName,
      });
      setMessage(response.data.message);
      setCategoryName(""); // Clear input field after successful addition
    } catch (error) {
      console.error("Error adding category:", error);
      setMessage("Failed to add category. Please try again.");
    }
  };

  return (
    <div className="add-category-container">
      <h2>Add New Category</h2>
      <form onSubmit={handleAddCategory}>
        <label htmlFor="categoryName">Category Name:</label>
        <input
          type="text"
          id="categoryName"
          value={categoryName}
          onChange={(e) => setCategoryName(e.target.value)}
          placeholder="Enter category name"
        />
        <button type="submit">Add Category</button>
      </form>
      {message && <p className="message">{message}</p>}
    </div>
  );
};

export default AddCategory;
