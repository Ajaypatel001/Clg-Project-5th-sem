import React, { useEffect, useState } from 'react';
import { getItems } from '../services/api';
import "../css/ItemList.css";

const ItemList = () => {
  const [items, setItems] = useState([]);
  const [filteredItems, setFilteredItems] = useState([]); // State for filtered items based on search
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState(''); // State for search query

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      const data = await getItems();
      setItems(data);
      setFilteredItems(data); // Initially show all items
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  // Filter items based on the search query
  const handleSearch = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    if (query) {
      const filtered = items.filter(item =>
        item.Items_name.toLowerCase().includes(query.toLowerCase())
      );
      setFilteredItems(filtered);
    } else {
      setFilteredItems(items); // Show all items if search is cleared
    }
  };

  const handleBuyNow = (id) => {
    alert(`Item with ID ${id} added to cart! 🛒`);
  };

  if (loading) return <div className="loading">Loading...</div>;
  if (error) return <div className="error">Error: {error}</div>;

  return (
    <div className="container">
      <h2 className="heading">Product List</h2>
      
      {/* Search Bar */}
      <div className="search-bar">
        <input
          type="text"
          value={searchQuery}
          onChange={handleSearch}
          placeholder="Search for products..."
          className="search-input"
        />
      </div>

      <div className="grid-container">
        {filteredItems.map(item => (
          <div key={item.id} className="item">
            <div className="image-container">
              <img src={item.image_url} alt={item.Items_name} className="image" />
            </div>
            <div className="details">
              <h3>{item.Items_name}</h3>
              <p><strong>Description:</strong> {item.description}</p>
              <p><strong>Price:</strong> ₹{item.price}</p>
              <p><strong>Category:</strong> {item.category}</p>
              <p><strong>Condition:</strong> {item.item_condition}</p>
            </div>
            <button onClick={() => handleBuyNow(item.id)} className="buy-button">
              Buy Now 🛍
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ItemList;
