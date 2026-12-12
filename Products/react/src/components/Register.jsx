import React, { useState } from "react";
import { registerUser } from "../services/api";
import { Link, useNavigate } from "react-router-dom";
import "../css/register.css";

const Register = () => {
    const [formData, setFormData] = useState({ name: "", email: "", password: "" });
    const navigate = useNavigate(); // Navigation ke liye

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await registerUser(formData);  // Register API call
            alert("Registration Successful!");
            navigate("/login");  // Successfully registered ke baad login page par navigate karna
        } catch (error) {
            alert("Error: " + error.response.data.error);  // Error handling
        }
    };

    return (
        <div className="register-container">
            <h2>Register</h2>
            <form onSubmit={handleSubmit}>
                <input type="text" name="name" placeholder="Name" onChange={handleChange} required />
                <input type="email" name="email" placeholder="Email" onChange={handleChange} required />
                <input type="password" name="password" placeholder="Password" onChange={handleChange} required />
                <button type="submit">Register</button>
            </form>

            {/* Login Link */}
            <p className="login-link">Already have an account? <Link to="/login"><button>Login</button></Link></p>
        </div>
    );
};

export default Register;
