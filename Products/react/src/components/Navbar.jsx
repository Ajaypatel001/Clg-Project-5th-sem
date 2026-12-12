import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCategories } from "../services/api"; // Categories fetch karne ke liye
import "../css/Navbar.css"; // Import the external CSS file

const Navbar = () => {
  const [categories, setCategories] = useState([]); // State for categories
  const [isDropdownOpen, setIsDropdownOpen] = useState(false); // State for dropdown toggle
  const [searchQuery, setSearchQuery] = useState(""); // State for search query
  const [filteredCategories, setFilteredCategories] = useState([]); // State for filtered categories

  // Fetch categories on component mount
  useEffect(() => {
    fetchCategories();
  }, []);

  // Function to fetch categories
  const fetchCategories = async () => {
    try {
      const data = await getCategories();
      setCategories(data);
      setFilteredCategories(data); // Initially show all categories
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  // Function to filter categories based on search input
  const handleSearch = (event) => {
    const query = event.target.value.toLowerCase();
    setSearchQuery(query);
    // Filter categories based on the search query
    const filtered = categories.filter((category) =>
      category.Category_name.toLowerCase().includes(query)
    );
    setFilteredCategories(filtered);
  };

  return (
    <nav className="navbar">
      <h2 className="logo">ShopEase</h2>
      <div className="linksContainer">
        <Link to="/item-list" className="link">
          Home
        </Link>
        <Link to="/register" className="link">
          Add Product
        </Link>
        <Link to="/add-category" className="link">
          Add Category
        </Link>

        {/* Category Dropdown */}
        <div
          className="dropdown"
          onMouseEnter={() => setIsDropdownOpen(true)} // Dropdown open on hover
          onMouseLeave={() => setIsDropdownOpen(false)} // Dropdown close on hover out
        >
          <button className="dropdownButton">Categories</button>
          {isDropdownOpen && (
            <div className="dropdownContent">
              <input
                type="text"
                placeholder="Search Categories..."
                value={searchQuery}
                onChange={handleSearch} // Call handleSearch function on input change
                className="searchInput"
              />
              {filteredCategories.map((category) => (
                <Link
                  to={`/category/${category.id}`} // Link to category details page
                  key={category.id}
                  className="dropdownItem"
                >
                  {category.Category_name}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
