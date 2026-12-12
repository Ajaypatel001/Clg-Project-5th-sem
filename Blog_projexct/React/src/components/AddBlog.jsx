import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./AddBlog.css";

const AddBlog = () => {
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    author_id: "",
    category_id: "",
  });

  const [errorMessage, setErrorMessage] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.post("http://localhost:3000/api/blogs/addblog", formData);
      if (response.data.success) {
        alert("Blog added successfully!");
        navigate("/"); // Redirect to home page
      } else {
        setErrorMessage(response.data.message || "Failed to add blog.");
      }
    } catch (error) {
      setErrorMessage("Error occurred while adding the blog. Please try again.");
    }
  };

  return (
    <div className="add-blog-form">
      <h2>Add New Blog</h2>
      {errorMessage && <p className="error-message">{errorMessage}</p>}
      <form onSubmit={handleSubmit}>
        <div>
          <label>Title:</label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label>Content:</label>
          <textarea
            name="content"
            value={formData.content}
            onChange={handleChange}
            required
          ></textarea>
        </div>
        <div>
          <label>Author:</label>
          <input
            type="number"
            name="author_id"
            value={formData.author_id}
            onChange={handleChange}
            placeholder="Enter Author ID"
            required
          />
        </div>
        <div>
          <label>Category:</label>
          <input
            type="number"
            name="category_id"
            value={formData.category_id}
            onChange={handleChange}
            placeholder="Enter Category ID"
            required
          />
        </div>
        <button type="submit">Add Blog</button>
      </form>
    </div>
  );
};

export default AddBlog;
