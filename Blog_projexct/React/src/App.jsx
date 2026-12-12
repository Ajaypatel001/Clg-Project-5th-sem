import React, { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Author from "./components/Author";
import Blog from "./components/Blog";
import BlogDetails from "./components/BlogDetails";
import AuthorBlogs from "./components/AuthorBlogs";
import CategoriesBlogs from "./components/CategoriesBlogs";
import Register from "./components/Register"; // Register component
import Login from "./components/Login"; // Login component
import AddBlog from "./components/AddBlog";
import AddCategory from "./components/AddCategory";  // Import AddCategory component

const App = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isRegistered, setIsRegistered] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false); // Login state

  return (
    <BrowserRouter>
      <div className="app-container">
        <Navbar searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
        <div className="content-container">
          <Author />
          <div className="main-content">
            <Routes>
              <Route path="/" element={<Blog searchTerm={searchTerm} />} />
              <Route path="/viewblogs/:blog_id" element={<BlogDetails />} />
              <Route path="/addblog" element={<AddBlog />} />
              <Route path="/viewblogs/authors/:author_id" element={<AuthorBlogs />} />
              <Route path="/viewblogs/categories/:category_id" element={<CategoriesBlogs />} />
              <Route path="/register" element={<Register setIsRegistered={setIsRegistered} />} />
              <Route path="/login" element={<Login setIsLoggedIn={setIsLoggedIn} />} />
              <Route path="/addcategory" element={<AddCategory />} />  {/* Add category route */}
            </Routes>
          </div>
        </div>
      </div>
    </BrowserRouter>
  );
};

export default App;
