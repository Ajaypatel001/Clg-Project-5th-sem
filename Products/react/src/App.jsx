import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Register from "./components/Register";
import Login from "./components/Login";
import AddCategory from "./components/AddCategory";
import CategoryList from "./components/CategoryList";
import ItemForm from "./components/ItemForm"; // Import ItemForm component
import ItemList from "./components/ItemList"; // ✅ Import ItemList component
import Footer from "./components/Footer";

function App() {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/add-category" element={<AddCategory />} />
        <Route path="/category-list" element={<CategoryList />} />
        
        {/* Route for AddItem form (Add new item) */}
        <Route path="/add-item" element={<ItemForm />} /> 

        {/* Route for EditItem form (Edit existing item by passing the item id) */}
        <Route path="/edit-item/:id" element={<ItemForm />} /> {/* Edit item route */}

        <Route path="/item-list" element={<ItemList />} /> {/* ✅ Add ItemList Route */}
        <Route path="/" element={<ItemList />} /> {/* Default route to ItemList */}
      </Routes>
      <Footer />
    </Router>
  );
}

export default App;
