import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { createItem, updateItem, getItemById } from '../services/api';
import "../css/ItemForm.css";

const ItemForm = ({ onSuccess = () => {} }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    AddItems_name: '',
    description: '',
    price: '',
    category: '',
    image_url: '',
    item_condition: 'New',
    user_id: '',
  });
  const [error, setError] = useState('');
  const [categories, setCategories] = useState(["Electronics", "Clothing", "Furniture", "Books"]);

  useEffect(() => {
    if (id) {
      fetchItem();
    }
  }, [id]);

  const fetchItem = async () => {
    try {
      const item = await getItemById(id);
      setFormData({
        AddItems_name: item.Items_name,
        description: item.description,
        price: item.price,
        category: item.category,
        image_url: item.image_url,
        item_condition: item.item_condition,
        user_id: item.user_id,
      });
    } catch (err) {
      console.error('Error fetching item:', err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Agar user "Add New Category" select kare to prompt dikhaye
    if (name === "category" && value === "add_new") {
      const newCategory = prompt("Enter new category:");
      if (newCategory && !categories.includes(newCategory)) {
        setCategories([...categories, newCategory]);
        setFormData({ ...formData, category: newCategory });
      }
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.AddItems_name || !formData.price || !formData.user_id) {
      setError('Item name, price, and user ID are required');
      return;
    }

    try {
      if (id) {
        await updateItem(id, formData);
      } else {
        await createItem(formData);
      }
      onSuccess();
      navigate('/item-list');
    } catch (err) {
      console.error('Error saving item:', err);
      setError(err.message);
    }
  };

  return (
    <div className="form-container">
      <form onSubmit={handleSubmit} className="item-form">
        <h2>{id ? 'Edit Item' : 'Add New Item'}</h2>
        {error && <p className="error">{error}</p>}

        <div className="input-group">
          <label>Item Name</label>
          <input
            type="text"
            name="AddItems_name"
            placeholder="Item Name"
            value={formData.AddItems_name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="input-group">
          <label>Description</label>
          <textarea
            name="description"
            placeholder="Description"
            value={formData.description}
            onChange={handleChange}
            required
          />
        </div>

        <div className="input-group">
          <label>Price</label>
          <input
            type="number"
            name="price"
            placeholder="Price"
            value={formData.price}
            onChange={handleChange}
            required
          />
        </div>

        <div className="input-group">
          <label>Category</label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            required
          >
            <option value="">Select Category</option>
            {categories.map((cat, index) => (
              <option key={index} value={cat}>{cat}</option>
            ))}
            <option value="add_new">Add New Category</option> {/* Option for adding new category */}
          </select>
        </div>

        <div className="input-group">
          <label>Image URL</label>
          <input
            type="text"
            name="image_url"
            placeholder="Image URL"
            value={formData.image_url}
            onChange={handleChange}
          />
        </div>

        <div className="input-group">
          <label>Item Condition</label>
          <select
            name="item_condition"
            value={formData.item_condition}
            onChange={handleChange}
          >
            <option value="New">New</option>
            <option value="Used">Used</option>
            <option value="Refurbished">Refurbished</option>
          </select>
        </div>

        <div className="input-group">
          <label>User ID</label>
          <input
            type="number"
            name="user_id"
            placeholder="User ID"
            value={formData.user_id}
            onChange={handleChange}
            required
          />
        </div>

        <button type="submit" className="submit-btn">{id ? 'Update' : 'Create'}</button>
      </form>
    </div>
  );
};

export default ItemForm;
