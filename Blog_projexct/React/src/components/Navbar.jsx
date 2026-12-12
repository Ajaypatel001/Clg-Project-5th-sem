import React, { useState, useEffect } from "react";
import "./Navbar.css";
import Logo from "./images/life.png";
import { Link } from "react-router-dom";
import axios from "axios";

const Navbar = ({ searchTerm, setSearchTerm }) => {
  const [categories, setCategories] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const categoriesPerPage = 3;
  const [isDropdownOpen, setIsDropdownOpen] = useState(false); // State to handle dropdown visibility

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await axios.get(
        `http://localhost:3000/api/categories/viewcategories`
      );
      setCategories(response.data);
    } catch (error) {
      console.log("error fetching data", error);
    }
  };

  const indexOfLastCategory = currentPage * categoriesPerPage;
  const indexOfFirstCategory = indexOfLastCategory - categoriesPerPage;
  const currentCategories = categories.slice(
    indexOfFirstCategory,
    indexOfLastCategory
  );

  return (
    <header className="navbar">
      <div className="logo">
        <img src={Logo} alt="logo" />
        <span className="logo-name">Life_code</span>
      </div>
      <nav>
        <ul className="nav-links">
          <button
            onClick={() => setCurrentPage(currentPage - 1)}
            disabled={currentPage === 1}
          >
            &lt;
          </button>
          &nbsp;
          <Link to="/">Home</Link>
          {currentCategories.map((category) => (
            <Link
              to={`/viewblogs/categories/${category.category_id}`}
              key={category.category_id}
            >
              {category.category_name}
            </Link>
          ))}
          &nbsp;
          <button
            onClick={() => setCurrentPage(currentPage + 1)}
            disabled={indexOfFirstCategory >= categories.length}
          >
            &gt;
          </button>
          &nbsp;
           <div className="search-bar">
        <input
          type="text"
          placeholder="Search here..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

          {/* Dropdown for Add Blog, Add Category, Register */}
          <div className="dropdown">
            <button
              className="dropdown-btn"
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            >
              ≡ {/* Hamburger icon (three lines) */}
            </button>
            {isDropdownOpen && (
              <div className="dropdown-menu">
                <Link to="/register">Register</Link>
                <Link to="/addcategory">Add Category</Link>
                <Link to="/addblog">Add Blog</Link>
              </div>
            )}
          </div>
        </ul>
      </nav>
     
    </header>
  );
};

export default Navbar;
